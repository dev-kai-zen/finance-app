import { db, type DbContext } from "@/infrastructure/database/client";
import {
  deleteAllNotes,
  deleteNoteRecord,
  findNoteById,
} from "../repositories/notes.repository";
import {
  deleteAllNoteAttachments,
  deleteNoteAttachmentsByNoteId,
  listAllNoteAttachmentStorageKeys,
  listNoteAttachmentsByNoteId,
} from "../repositories/note-attachments.repository";
import { deleteNoteAttachmentLocalFile } from "./note-attachment-storage.service";
import { invalidateNoteWorkspaceWrites } from "./note-workspace-write-guard.service";

export async function deleteNote(id: string): Promise<void> {
  const existing = findNoteById(id);
  if (!existing) {
    return;
  }

  const attachments = listNoteAttachmentsByNoteId(id);

  db.transaction((tx: DbContext) => {
    deleteNoteAttachmentsByNoteId(id, tx);
    deleteNoteRecord(id, tx);
  });

  // Clean up local disk files
  deleteNoteAttachmentLocalFiles(attachments.map((attachment) => attachment.storageKey));
}

export function clearNoteWorkspace(context: DbContext = db): string[] {
  invalidateNoteWorkspaceWrites();
  const storageKeys = listAllNoteAttachmentStorageKeys(context);
  deleteAllNoteAttachments(context);
  deleteAllNotes(context);
  return storageKeys;
}

export function deleteNoteAttachmentLocalFiles(
  storageKeys: readonly string[],
): void {
  for (const storageKey of storageKeys) {
    try {
      deleteNoteAttachmentLocalFile(storageKey);
    } catch {
      // Best-effort post-commit cleanup; never fail an already-committed transition.
    }
  }
}
