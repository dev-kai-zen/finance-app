export { BackupPassphraseModal } from "./components/backup-passphrase-modal";
export { LocalBackupProcessor } from "./components/local-backup-processor";
export { LocalBackupScreen } from "./screens/local-backup-screen";
export { createBackupArchive } from "./services/create-backup-archive.service";
export { clearLocalBackupStorage } from "./services/clear-local-backup-storage.service";
export {
  inspectDatabaseBackup,
  readDatabaseBackup,
} from "./utils/backup-format";

export { createLocalBackup } from "./services/create-local-backup.service";

export {
  PortableBackupError,
  isRecoverableAttachmentBackupError,
  type BackupAttachmentFailureCode,
  type BackupAttachmentFallbackReason,
  type BackupAttachmentPolicy,
  type PortableBackupErrorCode,
} from "./utils/portable-backup";
export {
  prepareBackupRestore,
  legacyAttachmentNotice,
} from "./services/backup-attachments.service";
