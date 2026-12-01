import {
  announceDatabaseReplacement,
  replaceDatabaseFromSnapshot,
  setDatabaseReplacing,
  type ReplaceDatabaseResult,
} from "@/infrastructure/database";
import {
  cancelDebouncedQuickSync,
  withQuickSyncReplacement,
  clearQuickSyncRemoteBaselineOnManualRestore,
  clearQuickSyncRemoteConflict,
  downloadGoogleDriveBackupFile,
  getGoogleDriveQuickSyncFileMetadata,
  getQuickSyncConfig,
  getQuickSyncDeviceMetadata,
  getQuickSyncLocalChangeGeneration,
  queueDebouncedQuickSync,
  createQuickSyncRevisionId,
  uploadOrUpdateGoogleDriveQuickSyncBackup,
  evaluateQuickSyncRemoteState,
  setQuickSyncRemoteConflict,
  resolveGoogleDriveQuickSyncBackupFile,
  saveQuickSyncConfig,
  setQuickSyncRuntimeStatus,
  updateQuickSyncDeviceMetadata,
  type GoogleDriveQuickSyncMetadata,
} from "@/infrastructure/sync";
import { finalizeRestoredWorkspace } from "@/modules/onboarding";
import { readDatabaseBackup, prepareBackupRestore, legacyAttachmentNotice } from "@/modules/local-backup";
import type { BackupNotice } from "@/modules/google-drive-backup/types/google-drive-backup.types";
import {
  restoreGoogleDriveSession,
  withGoogleDriveAccessToken,
} from "./google-drive-auth.service";

let restoreNotice: BackupNotice | null = null;

function hasRollbackFailure(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "rollbackFailed" in error &&
    (error as { rollbackFailed?: unknown }).rollbackFailed === true
  );
}

function runPostRestoreQuarantine(): void {
  for (const step of [
    () => saveQuickSyncConfig({ enabled: false, lastSyncedAt: null }),
    () => clearQuickSyncRemoteBaselineOnManualRestore(),
    () => clearQuickSyncRemoteConflict(),
    () => setQuickSyncRuntimeStatus("disabled"),
  ]) {
    try {
      step();
    } catch {
      // Quarantine cleanup must not block remounting the live database.
    }
  }
}

export async function restoreGoogleDriveBackup(
  fileId: string,
  passphrase: string | null,
): Promise<void> {
  return withQuickSyncReplacement(async (assertCurrent) => {
    let databasePublished = false;
    let rollbackFailed = false;
    let rollbackErrorMessage: string | null = null;
    let publishedSummary: { restoredAt: string; attachmentNotice: string } | null = null;
    const postRestoreWarnings: string[] = [];

    try {
      const archive = await withGoogleDriveAccessToken((accessToken) =>
        downloadGoogleDriveBackupFile(accessToken, fileId),
      );
      const backup = await readDatabaseBackup(archive, passphrase);
      const attachmentNotice = legacyAttachmentNotice(backup);
      const snapshot = await prepareBackupRestore(backup, assertCurrent);
      assertCurrent();
      setDatabaseReplacing(true);
      try {
        cancelDebouncedQuickSync();
        let replaceResult: ReplaceDatabaseResult | undefined;
        try {
          replaceResult = await replaceDatabaseFromSnapshot(snapshot);
          databasePublished = true;
          restoreNotice = null;
        } catch (error) {
          if (hasRollbackFailure(error)) {
            rollbackFailed = true;
            rollbackErrorMessage =
              error instanceof Error && error.message
                ? error.message
                : "Restore failed and the original database could not be restored. Recover from the pre-restore safety backup.";
          }
          throw error;
        }

        publishedSummary = {
          restoredAt: backup.createdAt.toLocaleString(),
          attachmentNotice,
        };

        if ((replaceResult?.cleanupErrors?.length ?? 0) > 0) {
          postRestoreWarnings.push("temporary database cleanup could not finish");
        }

        try {
          finalizeRestoredWorkspace();
        } catch {
          postRestoreWarnings.push("workspace setup alignment could not finish");
        }

        assertCurrent();

        let syncResetFailed = false;
        for (const step of [
          () => saveQuickSyncConfig({ lastSyncedAt: null }),
          () => clearQuickSyncRemoteConflict(),
          () => clearQuickSyncRemoteBaselineOnManualRestore(),
          () => cancelDebouncedQuickSync(),
        ]) {
          try {
            step();
          } catch {
            syncResetFailed = true;
          }
        }
        if (syncResetFailed) {
          postRestoreWarnings.push("Quick Sync settings could not be fully reset");
        }
      } finally {
        setDatabaseReplacing(false);
      }

      restoreNotice =
        postRestoreWarnings.length > 0
          ? {
              variant: "warning",
              message:
                `Backup from ${publishedSummary.restoredAt} was restored and is now active.` +
                publishedSummary.attachmentNotice +
                ` Post-restore cleanup reported an issue (${postRestoreWarnings.join("; ")}). Restart the app if anything looks out of date.`,
            }
          : {
              variant: "success",
              message:
                `Backup from ${publishedSummary.restoredAt} restored successfully.` +
                publishedSummary.attachmentNotice,
            };
    } finally {
      if (databasePublished || rollbackFailed) {
        if (databasePublished) {
          try {
            assertCurrent();
          } catch {
            // Do not revive the restored archive's connection settings after sign-out,
            // disable, or a newer replacement request. Still remount the changed DB.
            runPostRestoreQuarantine();
            if (publishedSummary) {
              restoreNotice = {
                variant: "warning",
                message:
                  `Backup from ${publishedSummary.restoredAt} was restored and is now active.` +
                  publishedSummary.attachmentNotice +
                  " Quick Sync was paused because another change happened during restore.",
              };
            }
          }
        } else if (rollbackFailed && rollbackErrorMessage) {
          restoreNotice = {
            variant: "error",
            message: rollbackErrorMessage,
          };
        }
        setTimeout(announceDatabaseReplacement, 0);
      }
    }
  });
}

export async function restoreQuickSyncBackup(
  explicitFileId?: string,
): Promise<void> {
  return withQuickSyncReplacement(async (assertCurrent) => {
    let databasePublished = false;
    let rollbackFailed = false;
    let rollbackErrorMessage: string | null = null;
    let publishedSummary: { restoredAt: string; attachmentNotice: string } | null = null;
    const postRestoreWarnings: string[] = [];

    try {
      const config = getQuickSyncConfig();
      const currentUser = await restoreGoogleDriveSession().catch(() => null);
      let resolvedMetadata: GoogleDriveQuickSyncMetadata | null = null;

      const archive = await withGoogleDriveAccessToken(async (accessToken) => {
        const preferredFileId = explicitFileId;

        resolvedMetadata =
          (await getGoogleDriveQuickSyncFileMetadata(accessToken, preferredFileId, true)) ??
          (await resolveGoogleDriveQuickSyncBackupFile(accessToken));

        if (!resolvedMetadata) {
          throw new Error("No Quick Sync backup found on Google Drive.");
        }

        return downloadGoogleDriveBackupFile(accessToken, resolvedMetadata.id);
      });

      const backup = await readDatabaseBackup(archive, null);
      const attachmentNotice = legacyAttachmentNotice(backup);
      const snapshot = await prepareBackupRestore(backup, assertCurrent);
      assertCurrent();
      setDatabaseReplacing(true);
      try {
        cancelDebouncedQuickSync();
        let replaceResult: ReplaceDatabaseResult | undefined;
        try {
          replaceResult = await replaceDatabaseFromSnapshot(snapshot);
          databasePublished = true;
          restoreNotice = null;
        } catch (error) {
          if (hasRollbackFailure(error)) {
            rollbackFailed = true;
            rollbackErrorMessage =
              error instanceof Error && error.message
                ? error.message
                : "Restore failed and the original database could not be restored. Recover from the pre-restore safety backup.";
          }
          throw error;
        }

        publishedSummary = {
          restoredAt: backup.createdAt.toLocaleString(),
          attachmentNotice,
        };

        if ((replaceResult?.cleanupErrors?.length ?? 0) > 0) {
          postRestoreWarnings.push("temporary database cleanup could not finish");
        }

        try {
          finalizeRestoredWorkspace();
        } catch {
          postRestoreWarnings.push("workspace setup alignment could not finish");
        }

        assertCurrent();
      } finally {
        setDatabaseReplacing(false);
      }

      const restoredGeneration = getQuickSyncLocalChangeGeneration();
      {
        let restoredFile = resolvedMetadata as GoogleDriveQuickSyncMetadata | null;
        let publicationError: string | null = null;
        // Restoring a branch resolves only the tips observed when the user chose it.
        // A later concurrent branch remains a conflict, and all source bytes survive.
        if (restoredFile?.hasConcurrentRevisions) {
          const device = getQuickSyncDeviceMetadata();
          const parents = restoredFile.tipTokens;
          const revisionId = createQuickSyncRevisionId();
          try {
            restoredFile = await withGoogleDriveAccessToken(token => {
              assertCurrent();
              return uploadOrUpdateGoogleDriveQuickSyncBackup(token, archive, null, {
                deviceId: device.deviceId, syncRevisionId: revisionId, parentTokens: parents, assertCurrent,
                attachmentCoverage: backup.attachments === undefined ? "legacy-records-only" : "included",
              });
            });
          } catch (error) {
            publicationError = error instanceof Error ? error.message : 'Could not publish the restored Quick Sync revision.';
          }
        }
        assertCurrent();
        try {
          if (restoredFile) {
            saveQuickSyncConfig({
              enabled: true,
              network: config.network,
              fileId: restoredFile.id,
              accountEmail: currentUser?.email ?? null,
              lastSyncedAt: restoredFile.modifiedTime ?? new Date().toISOString(),
            });
            updateQuickSyncDeviceMetadata({
              lastKnownRemoteSyncId: restoredFile.syncRevisionId,
              lastKnownRemoteHeadRevisionId: restoredFile.headRevisionId,
              lastKnownRemoteVersion: restoredFile.version,
              lastKnownRemoteModifiedTime: restoredFile.modifiedTime,
              lastKnownRemoteFileId: restoredFile.id,
              hasUnsyncedLocalChanges: getQuickSyncLocalChangeGeneration() !== restoredGeneration,
            });
          }

          clearQuickSyncRemoteConflict();
          if (publicationError) {
            clearQuickSyncRemoteBaselineOnManualRestore();
            setQuickSyncRuntimeStatus("error", publicationError);
          } else if (restoredFile?.hasConcurrentRevisions) {
            const evaluation = evaluateQuickSyncRemoteState(restoredFile.concurrentFile ?? restoredFile, {
              ...getQuickSyncDeviceMetadata(), fileId: restoredFile.id,
              lastSyncedAt: restoredFile.modifiedTime,
            });
            if (evaluation.status === "remote_ahead") setQuickSyncRemoteConflict(evaluation.conflict, { openPrompt: true });
          } else {
            setQuickSyncRuntimeStatus("synced");
          }
          cancelDebouncedQuickSync();
          if (getQuickSyncLocalChangeGeneration() !== restoredGeneration) {
            queueDebouncedQuickSync();
            if (!publicationError && !restoredFile?.hasConcurrentRevisions) setQuickSyncRuntimeStatus("idle");
          }
        } catch {
          postRestoreWarnings.push("Quick Sync settings could not be fully updated");
        }
      }

      restoreNotice =
        postRestoreWarnings.length > 0
          ? {
              variant: "warning",
              message:
                `Quick Sync backup from ${publishedSummary.restoredAt} was restored and is now active.` +
                publishedSummary.attachmentNotice +
                ` Post-restore cleanup reported an issue (${postRestoreWarnings.join("; ")}). Restart the app if anything looks out of date.`,
            }
          : {
              variant: "success",
              message:
                `Quick Sync backup from ${publishedSummary.restoredAt} restored successfully.` +
                publishedSummary.attachmentNotice,
            };
    } finally {
      if (databasePublished || rollbackFailed) {
        if (databasePublished) {
          try {
            assertCurrent();
          } catch {
            // Do not revive the restored archive's connection settings after sign-out,
            // disable, or a newer replacement request. Still remount the changed DB.
            runPostRestoreQuarantine();
            if (publishedSummary) {
              restoreNotice = {
                variant: "warning",
                message:
                  `Quick Sync backup from ${publishedSummary.restoredAt} was restored and is now active.` +
                  publishedSummary.attachmentNotice +
                  " Quick Sync was paused because another change happened during restore.",
              };
            }
          }
        } else if (rollbackFailed && rollbackErrorMessage) {
          restoreNotice = {
            variant: "error",
            message: rollbackErrorMessage,
          };
        }
        setTimeout(announceDatabaseReplacement, 0);
      }
    }
  });
}

export function consumeRestoreNotice(): BackupNotice | null {
  const notice = restoreNotice;
  restoreNotice = null;
  return notice;
}
