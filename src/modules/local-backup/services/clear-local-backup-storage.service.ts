import { deleteAllLocalBackupFiles } from "../repositories/local-backup-files.repository";
import { invalidateAutomaticLocalBackups } from "./automatic-local-backup.service";
import {
  clearAutomaticBackupStatus,
  emitLocalBackupChanged,
} from "./local-backup-events";

export function clearLocalBackupStorage(): void {
  invalidateAutomaticLocalBackups();
  clearAutomaticBackupStatus();
  deleteAllLocalBackupFiles();
  emitLocalBackupChanged({ reason: "cleared" });
}
