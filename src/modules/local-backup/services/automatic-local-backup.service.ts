import { isDatabaseReplacing } from "@/infrastructure/database";
import {
  getReplacementOperationGeneration,
  isQuickSyncReplacementPending,
  isReplacementOperationCurrent,
  trackQuickSyncOperation,
} from "@/infrastructure/sync";
import { isPersonalWorkspace } from "@/modules/onboarding";
import type { LocalBackupFile } from "@/modules/local-backup/types/backup.types";
import {
  listLocalBackupFiles,
  pruneAutomaticLocalBackups,
} from "@/modules/local-backup/repositories/local-backup-files.repository";
import { getAutomaticBackupConfig } from "@/modules/local-backup/repositories/local-backup-settings.repository";
import { isAutomaticBackupDue } from "@/modules/local-backup/utils/automatic-backup-schedule";
import { getCurrentProStatus } from "@/modules/pro";
import { createLocalBackup } from "./create-local-backup.service";
import {
  clearAutomaticBackupStatus,
  recordAutomaticBackupStatus,
} from "./local-backup-events";

const AUTOMATIC_BACKUP_RETENTION = 7;

class AutomaticBackupCancelledError extends Error {
  constructor() {
    super("Automatic local backup was cancelled.");
    this.name = "AutomaticBackupCancelledError";
  }
}

interface ActiveAutomaticBackup {
  promise: Promise<LocalBackupFile | null>;
  replacementToken: number;
  sessionVersion: number;
}

let automaticSessionVersion = 0;
let activeAutomaticBackup: ActiveAutomaticBackup | null = null;

export function invalidateAutomaticLocalBackups(): void {
  automaticSessionVersion += 1;
  clearAutomaticBackupStatus();
}

export function runAutomaticLocalBackupIfDue(): Promise<LocalBackupFile | null> {
  const replacementToken = getReplacementOperationGeneration();
  const sessionVersion = automaticSessionVersion;

  if (
    activeAutomaticBackup &&
    activeAutomaticBackup.replacementToken === replacementToken &&
    activeAutomaticBackup.sessionVersion === sessionVersion
  ) {
    return activeAutomaticBackup.promise;
  }

  const previous = activeAutomaticBackup?.promise ?? null;
  let entry!: ActiveAutomaticBackup;
  const run = async (): Promise<LocalBackupFile | null> => {
    if (previous) {
      await previous.catch(() => null);
    }
    return performAutomaticBackup(replacementToken, sessionVersion);
  };

  const promise = trackQuickSyncOperation(
    run().finally(() => {
      if (activeAutomaticBackup === entry) {
        activeAutomaticBackup = null;
      }
    }),
  );

  entry = { promise, replacementToken, sessionVersion };
  activeAutomaticBackup = entry;
  return promise;
}

async function performAutomaticBackup(
  replacementToken: number,
  sessionVersion: number,
): Promise<LocalBackupFile | null> {
  const isInMemoryCurrent = (): boolean =>
    isReplacementOperationCurrent(replacementToken) &&
    !isQuickSyncReplacementPending() &&
    !isDatabaseReplacing() &&
    sessionVersion === automaticSessionVersion &&
    getCurrentProStatus().isPro;

  const assertInMemoryCurrent = (): void => {
    if (!isInMemoryCurrent()) {
      throw new AutomaticBackupCancelledError();
    }
  };

  const assertPublishable = (): void => {
    assertInMemoryCurrent();
    if (!isPersonalWorkspace() || !getAutomaticBackupConfig().enabled) {
      throw new AutomaticBackupCancelledError();
    }
  };

  if (!isInMemoryCurrent()) return null;
  if (!isPersonalWorkspace()) return null;

  const config = getAutomaticBackupConfig();
  if (!config.enabled) return null;

  try {
    const backups = await listLocalBackupFiles();
    assertInMemoryCurrent();

    const latestAutomatic = backups.find(
      ({ kind, valid }) => kind === "automatic" && valid,
    );
    if (
      latestAutomatic &&
      !isAutomaticBackupDue(latestAutomatic.createdAt, config)
    ) {
      return null;
    }

    const backup = await createLocalBackup(null, "automatic", {
      attachmentPolicy: "allow-records-only-fallback",
      assertCurrent: assertInMemoryCurrent,
      assertBeforeSave: assertPublishable,
    });

    assertPublishable();
    try {
      await pruneAutomaticLocalBackups(AUTOMATIC_BACKUP_RETENTION);
      recordAutomaticBackupStatus({
        status: "succeeded",
        message: null,
        updatedAt: new Date(),
      });
    } catch {
      // Pruning older automatic copies must never misreport a newly saved backup as failed.
      recordAutomaticBackupStatus({
        status: "warning",
        message:
          "Your latest automatic backup was saved, but older automatic copies could not be cleaned up.",
        updatedAt: new Date(),
      });
    }
    return backup;
  } catch (error) {
    if (error instanceof AutomaticBackupCancelledError) {
      return null;
    }
    if (isInMemoryCurrent()) {
      recordAutomaticBackupStatus({
        status: "failed",
        message:
          error instanceof Error && error.message
            ? error.message
            : "The automatic local backup failed.",
        updatedAt: new Date(),
      });
    }
    throw error;
  }
}
