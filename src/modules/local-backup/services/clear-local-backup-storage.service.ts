import { deleteAllLocalBackupFiles } from "../repositories/local-backup-files.repository";
import { invalidateAutomaticLocalBackups } from "./automatic-local-backup.service";

export function clearLocalBackupStorage(): void {
  invalidateAutomaticLocalBackups();
  deleteAllLocalBackupFiles();
}
