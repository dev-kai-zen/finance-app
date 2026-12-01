import type { DbContext } from "@/infrastructure/database/client";
import { listBackupAttachments, rebindBackupAttachment } from "../repositories/backup-attachments.repository";
import { getTransactionAttachmentLocalUri } from "./transaction-attachment-storage.service";

const MAX_BACKUP_ATTACHMENTS = 5000;
const BACKUP_ATTACHMENT_PAGE_SIZE = 500;

function createAttachmentCountLimitError(): Error & {
  code: "attachment-count-limit";
} {
  const error = new Error(
    "There are too many attachments for one portable backup.",
  ) as Error & { code: "attachment-count-limit" };
  error.code = "attachment-count-limit";
  return error;
}

export async function getTransactionBackupAttachments(context: DbContext) {
  const result: Array<ReturnType<typeof listBackupAttachments>[number] & { kind: "transaction" }> = [];
  let afterId: string | undefined;
  for (;;) {
    const remaining = MAX_BACKUP_ATTACHMENTS - result.length;
    const rows = listBackupAttachments(
      context,
      afterId,
      Math.min(BACKUP_ATTACHMENT_PAGE_SIZE, remaining + 1),
    );
    if (!rows.length) break;
    if (result.length + rows.length > MAX_BACKUP_ATTACHMENTS) {
      throw createAttachmentCountLimitError();
    }
    result.push(...rows.map(entry => ({ ...entry, kind: "transaction" as const })));
    afterId = rows[rows.length - 1].id;
    await new Promise<void>(resolve => setTimeout(resolve, 0));
  }
  return result;
}

export async function rebindTransactionBackupAttachments(context: DbContext, keys: ReadonlyMap<string, string>): Promise<void> {
  for (const [id, storageKey] of keys) {
    rebindBackupAttachment(context, id, storageKey);
    await new Promise<void>(resolve => setTimeout(resolve, 0));
  }
}

export { getTransactionAttachmentLocalUri as getTransactionBackupAttachmentUri };
