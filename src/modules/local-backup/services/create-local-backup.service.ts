import type {
  LocalBackupFile,
  LocalBackupKind,
} from "@/modules/local-backup/types/backup.types";
import {
  pruneSafetyLocalBackups,
  saveLocalBackupFile,
} from "@/modules/local-backup/repositories/local-backup-files.repository";
import {
  createBackupArchive,
  type CreateBackupArchiveOptions,
} from "./create-backup-archive.service";
import { logTelemetryEvent } from "@/infrastructure/telemetry";
import { emitLocalBackupChanged } from "./local-backup-events";

const SAFETY_BACKUP_RETENTION = 10;

export interface CreateLocalBackupOptions extends CreateBackupArchiveOptions {
  assertBeforeSave?: () => void;
  sourceId?: string;
}

export async function createLocalBackup(
  passphrase: string | null,
  kind: LocalBackupKind = "manual",
  options?: CreateLocalBackupOptions,
): Promise<LocalBackupFile> {
  options?.assertCurrent?.();
  const archive = await createBackupArchive(passphrase, undefined, options);
  options?.assertCurrent?.();
  options?.assertBeforeSave?.();
  const result = await saveLocalBackupFile(archive.bytes, archive.createdAt, kind);
  if (kind === "safety") {
    try {
      await pruneSafetyLocalBackups(SAFETY_BACKUP_RETENTION, result.uri);
    } catch {
      // Pruning older safety copies must never fail a newly saved safety backup.
    }
  }
  logTelemetryEvent("backup_performed", {
    destination: "local",
    success: true,
    is_scheduled: kind === "automatic",
  });
  emitLocalBackupChanged({
    reason: kind === "automatic" ? "automatic-completed" : "created",
    sourceId: options?.sourceId,
  });
  return {
    ...result,
    attachmentCoverage: archive.attachmentCoverage,
    attachmentFallbackReason: archive.attachmentFallbackReason,
  };
}
