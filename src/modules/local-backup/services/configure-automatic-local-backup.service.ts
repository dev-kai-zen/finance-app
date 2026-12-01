import { db } from "@/infrastructure/database";
import { queueDebouncedQuickSync } from "@/infrastructure/sync";
import {
  normalizeAutomaticBackupConfig,
  saveAutomaticBackupConfig,
} from "@/modules/local-backup/repositories/local-backup-settings.repository";
import type {
  AutomaticBackupConfig,
  LocalBackupFile,
} from "@/modules/local-backup/types/backup.types";
import { getCurrentProStatus } from "@/modules/pro";
import {
  invalidateAutomaticLocalBackups,
  runAutomaticLocalBackupIfDue,
} from "./automatic-local-backup.service";
import { emitLocalBackupChanged } from "./local-backup-events";

export interface ConfigureAutomaticLocalBackupResult {
  config: AutomaticBackupConfig;
  initialBackupPromise: Promise<LocalBackupFile | null> | null;
}

export function configureAutomaticLocalBackup(
  config: AutomaticBackupConfig,
  options?: { sourceId?: string },
): ConfigureAutomaticLocalBackupResult {
  const isPro = getCurrentProStatus().isPro;
  const effectiveConfig = normalizeAutomaticBackupConfig(
    !isPro ? { ...config, enabled: false } : config,
  );

  const savedConfig = db.transaction((tx) =>
    saveAutomaticBackupConfig(effectiveConfig, tx),
  );

  if (!savedConfig.enabled) {
    invalidateAutomaticLocalBackups();
  }

  emitLocalBackupChanged({
    reason: "config-changed",
    sourceId: options?.sourceId,
  });

  queueDebouncedQuickSync();

  const initialBackupPromise = savedConfig.enabled
    ? runAutomaticLocalBackupIfDue()
    : null;

  return {
    config: savedConfig,
    initialBackupPromise,
  };
}
