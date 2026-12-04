import { db, type DbContext } from "@/infrastructure/database/client";
import { noteInputSchema } from "../schemas/note.schema";
import type { Note, UpdateNoteInput } from "../types/note.types";
import { findNoteById, updateNoteRecord } from "../repositories/notes.repository";
import {
  deleteNoteAttachmentForNote,
  findActiveNoteAttachmentForNote,
  insertNoteAttachment,
  listNoteAttachmentsByNoteId,
} from "../repositories/note-attachments.repository";
import {
  deleteNoteAttachmentLocalFile,
  discardPreparedNoteAttachments,
  prepareNoteAttachments,
} from "./note-attachment-storage.service";
import {
  assertNoteWriteOriginStillValid,
  captureNoteWriteOrigin,
} from "./note-workspace-write-guard.service";
import { assertCanPublishNewNoteAttachments } from "./note-attachment-entitlement.service";

export async function updateNote(input: UpdateNoteInput): Promise<Note> {
  const writeOrigin = captureNoteWriteOrigin();
  const existing = findNoteById(input.id);
  if (!existing) {
    throw new Error("Note not found.");
  }

  const validated = noteInputSchema.parse({
    title: input.title,
    content: input.content ?? "",
    color: input.color,
    isPinned: input.isPinned ?? false,
  });

  const addedDrafts = input.addedAttachments ?? [];
  assertCanPublishNewNoteAttachments(addedDrafts.length);

  const preparedAttachments = await prepareNoteAttachments(addedDrafts);

  const filesToDeleteLocally: string[] = [];
  let committed: Note;

  try {
    assertNoteWriteOriginStillValid(writeOrigin);
    committed = db.transaction((tx: DbContext) => {
      assertNoteWriteOriginStillValid(writeOrigin);
      if (!findNoteById(input.id, tx)) {
        throw new Error("Note not found.");
      }

      const now = new Date();

      updateNoteRecord(
        input.id,
        {
          title: validated.title,
          content: validated.content,
          color: validated.color ?? null,
          isPinned: validated.isPinned,
          updatedAt: now,
        },
        tx,
      );

      // Handle removed attachments
      if (input.removedAttachmentIds && input.removedAttachmentIds.length > 0) {
        for (const attachmentId of input.removedAttachmentIds) {
          const attachment = findActiveNoteAttachmentForNote(
            attachmentId,
            input.id,
            tx,
          );
          if (attachment) {
            filesToDeleteLocally.push(attachment.storageKey);
            deleteNoteAttachmentForNote(attachmentId, input.id, tx);
          }
        }
      }

      // Handle newly added attachments
      for (const prepared of preparedAttachments) {
        insertNoteAttachment(
          {
            ...prepared.record,
            noteId: input.id,
          },
          tx,
        );
      }

      const attachments = listNoteAttachmentsByNoteId(input.id, tx);
      return {
        id: input.id,
        title: validated.title,
        content: validated.content,
        color: validated.color ?? null,
        isPinned: validated.isPinned,
        createdAt: existing.createdAt,
        updatedAt: now,
        deletedAt: existing.deletedAt ?? null,
        attachments,
      };
    });
  } catch (error) {
    await discardPreparedNoteAttachments(preparedAttachments);
    throw error;
  }

  // Durable note and attachment rows are committed. Post-commit cleanup must not
  // discard newly prepared files or undo the successful save.
  for (const storageKey of filesToDeleteLocally) {
    try {
      deleteNoteAttachmentLocalFile(storageKey);
    } catch {
      // Continue cleaning up remaining files
    }
  }

  return committed;
}
