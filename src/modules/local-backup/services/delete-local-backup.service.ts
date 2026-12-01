import { deleteLocalBackupFile } from "@/modules/local-backup/repositories/local-backup-files.repository";
import { emitLocalBackupChanged } from "./local-backup-events";

export function deleteLocalBackup(
  uri: string,
  options?: { sourceId?: string },
): void {
  deleteLocalBackupFile(uri);
  emitLocalBackupChanged({ reason: "deleted", sourceId: options?.sourceId });
}
