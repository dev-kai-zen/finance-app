import type { BackupAttachmentFallbackReason } from "@/modules/local-backup/utils/portable-backup";

export interface BackupNotice {
  variant: "success" | "warning" | "error";
  message: string;
}

export type LocalBackupKind = "manual" | "automatic" | "safety";

export interface LocalBackupFile {
  id: string;
  uri: string;
  name: string;
  createdAt: Date;
  size: number;
  kind: LocalBackupKind;
  passwordProtected: boolean | null;
  attachmentCoverage?: "included" | "legacy-records-only";
  attachmentFallbackReason?: BackupAttachmentFallbackReason;
  valid: boolean;
}

import type {
  BackupScheduleFields,
  BackupScheduleFrequency,
} from "@/utils/backup-schedule";

export type AutomaticBackupFrequency = BackupScheduleFrequency;

export interface AutomaticBackupConfig extends BackupScheduleFields {
  enabled: boolean;
}

export type LocalBackupOperation =
  | "idle"
  | "loading"
  | "creating"
  | "importing"
  | "exporting"
  | "restoring"
  | "deleting"
  | "configuring";

export interface LocalRestoreCandidate {
  name: string;
  uri: string;
  createdAt: Date;
  passwordProtected: boolean;
  attachmentCoverage?: "included" | "legacy-records-only";
}
