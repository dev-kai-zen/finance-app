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
  saveQuickSyncConfig,
  setQuickSyncRuntimeStatus,
} from "@/infrastructure/sync";
import { finalizeRestoredWorkspace } from "@/modules/onboarding";
import { readLocalBackupFile } from "@/modules/local-backup/repositories/local-backup-files.repository";
import type { BackupNotice } from "@/modules/local-backup/types/backup.types";
import { readDatabaseBackup } from "@/modules/local-backup/utils/backup-format";
import { prepareBackupRestore, legacyAttachmentNotice } from "./backup-attachments.service";
import { createLocalBackup } from "./create-local-backup.service";
import { clearAutomaticBackupStatus } from "./local-backup-events";

let restoreNotice: BackupNotice | null = null;

function hasRollbackFailure(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "rollbackFailed" in error &&
    (error as { rollbackFailed?: unknown }).rollbackFailed === true
  );
}

export async function restoreLocalBackup(
  uri: string,
  passphrase: string | null,
  options?: { allowRecordsOnlySafetyBackup?: boolean },
): Promise<void> {
  return withQuickSyncReplacement(async (assertCurrent) => {
    let databasePublished = false;
    let rollbackFailed = false;
    let rollbackErrorMessage: string | null = null;
    let publishedSummary: {
      restoredAt: string;
      restoredAtDate: Date;
      safetyRecordsOnly: boolean;
      legacyAttachments: boolean;
      safetyCoverageNote: string;
      attachmentNotice: string;
    } | null = null;
    const postRestoreWarnings: string[] = [];

    try {
      const archive = await readLocalBackupFile(uri);
      const backup = await readDatabaseBackup(archive, passphrase);

      const safetyBackup = await createLocalBackup(null, "safety", {
        attachmentPolicy: options?.allowRecordsOnlySafetyBackup
          ? "records-only"
          : "strict",
      });
      const safetyRecordsOnly = Boolean(
        safetyBackup?.attachmentCoverage === "legacy-records-only" ||
          options?.allowRecordsOnlySafetyBackup,
      );
      const safetyCoverageNote = safetyRecordsOnly
        ? " A records-only pre-restore safety copy was saved (without receipt or note files)."
        : " A pre-restore safety copy was saved.";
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
          clearAutomaticBackupStatus();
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
          restoredAtDate: backup.createdAt,
          safetyRecordsOnly,
          legacyAttachments: backup.attachments === undefined,
          safetyCoverageNote,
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
                publishedSummary.safetyCoverageNote +
                publishedSummary.attachmentNotice +
                ` Post-restore cleanup reported an issue (${postRestoreWarnings.join("; ")}). Restart the app if anything looks out of date.`,
              details: {
                kind: "restored",
                restoredAt: publishedSummary.restoredAtDate,
                safetyRecordsOnly: publishedSummary.safetyRecordsOnly,
                legacyAttachments: publishedSummary.legacyAttachments,
                hasCleanupWarnings: true,
                syncPaused: false,
              },
            }
          : {
              variant: "success",
              message:
                `Backup from ${publishedSummary.restoredAt} restored successfully.` +
                publishedSummary.safetyCoverageNote +
                publishedSummary.attachmentNotice,
              details: {
                kind: "restored",
                restoredAt: publishedSummary.restoredAtDate,
                safetyRecordsOnly: publishedSummary.safetyRecordsOnly,
                legacyAttachments: publishedSummary.legacyAttachments,
                hasCleanupWarnings: false,
                syncPaused: false,
              },
            };
    } finally {
      if (databasePublished || rollbackFailed) {
        if (databasePublished) {
          try {
            assertCurrent();
          } catch {
            // Do not revive the restored archive's connection settings after sign-out,
            // disable, or a newer replacement request. Still remount the changed DB.
            for (const quarantineStep of [
              () => saveQuickSyncConfig({ enabled: false, lastSyncedAt: null }),
              () => clearQuickSyncRemoteBaselineOnManualRestore(),
              () => clearQuickSyncRemoteConflict(),
              () => setQuickSyncRuntimeStatus("disabled"),
            ]) {
              try {
                quarantineStep();
              } catch {
                // Quarantine cleanup must not block remounting the live database.
              }
            }
            if (publishedSummary) {
              restoreNotice = {
                variant: "warning",
                message:
                  `Backup from ${publishedSummary.restoredAt} was restored and is now active.` +
                  publishedSummary.safetyCoverageNote +
                  publishedSummary.attachmentNotice +
                  " Quick Sync was paused because another change happened during restore.",
                details: {
                  kind: "restored",
                  restoredAt: publishedSummary.restoredAtDate,
                  safetyRecordsOnly: publishedSummary.safetyRecordsOnly,
                  legacyAttachments: publishedSummary.legacyAttachments,
                  hasCleanupWarnings: postRestoreWarnings.length > 0,
                  syncPaused: true,
                },
              };
            }
          }
        } else if (rollbackFailed && rollbackErrorMessage) {
          restoreNotice = {
            variant: "error",
            message: rollbackErrorMessage,
            details: {
              kind: "error",
              errorMessage: rollbackErrorMessage,
            },
          };
        }
        setTimeout(announceDatabaseReplacement, 0);
      }
    }
  });
}

export function consumeLocalRestoreNotice(): BackupNotice | null {
  const notice = restoreNotice;
  restoreNotice = null;
  return notice;
}
