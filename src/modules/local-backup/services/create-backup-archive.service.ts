import Constants from "expo-constants";
import { createPortableSnapshot } from "./backup-attachments.service";

import { createDatabaseSnapshot } from "@/infrastructure/database";
import { createDatabaseBackup } from "@/modules/local-backup/utils/backup-format";
import {
  isRecoverableAttachmentBackupError,
  type BackupAttachmentFallbackReason,
  type BackupAttachmentPolicy,
} from "@/modules/local-backup/utils/portable-backup";

export interface CreatedBackupArchive {
  attachmentCoverage: "included" | "legacy-records-only";
  attachmentFallbackReason?: BackupAttachmentFallbackReason;
  bytes: Uint8Array;
  createdAt: Date;
}

export interface CreateBackupArchiveOptions {
  skipAttachments?: boolean;
  attachmentPolicy?: BackupAttachmentPolicy;
}

export async function createBackupArchive(
  passphrase: string | null,
  createdAt = new Date(),
  options?: CreateBackupArchiveOptions,
): Promise<CreatedBackupArchive> {
  const snapshot = await createDatabaseSnapshot();
  const policy: BackupAttachmentPolicy =
    options?.attachmentPolicy ??
    (options?.skipAttachments ? "records-only" : "strict");

  let payload: Uint8Array = snapshot;
  let attachmentCoverage: "included" | "legacy-records-only" =
    "legacy-records-only";
  let attachmentFallbackReason: BackupAttachmentFallbackReason | undefined;

  if (policy === "records-only") {
    payload = snapshot;
    attachmentCoverage = "legacy-records-only";
    attachmentFallbackReason = "skipped";
  } else {
    try {
      payload = await createPortableSnapshot(snapshot);
      attachmentCoverage = "included";
    } catch (error) {
      if (
        policy === "allow-records-only-fallback" &&
        isRecoverableAttachmentBackupError(error)
      ) {
        // Explicit policy for background sync / scheduled backups: fall back to a
        // verified database-only snapshot only for classified attachment coverage
        // errors (missing/changed file or 32 MiB portable size cap), never for
        // corruption, storage, or database failures.
        payload = snapshot;
        attachmentCoverage = "legacy-records-only";
        attachmentFallbackReason = error.code;
      } else {
        throw error;
      }
    }
  }

  const bytes = await createDatabaseBackup(
    payload,
    passphrase,
    Constants.expoConfig?.version ?? "unknown",
    createdAt,
  );

  return { bytes, createdAt, attachmentCoverage, attachmentFallbackReason };
}
