import { randomUUID } from "expo-crypto";

import { db, type DbContext } from "@/infrastructure/database/client";
import { noteInputSchema } from "../schemas/note.schema";
import type { CreateNoteInput, Note } from "../types/note.types";
import { getCurrentProStatus, PRO_LIMITS } from "@/modules/pro";
import { countNotes, insertNote } from "../repositories/notes.repository";
import { insertNoteAttachment } from "../repositories/note-attachments.repository";
import {
  discardPreparedNoteAttachments,
  prepareNoteAttachments,
} from "./note-attachment-storage.service";
import {
  assertNoteWriteOriginStillValid,
  captureNoteWriteOrigin,
} from "./note-workspace-write-guard.service";

export async function createNote(input: CreateNoteInput): Promise<Note> {
  const writeOrigin = captureNoteWriteOrigin();
  const validated = noteInputSchema.parse({
    title: input.title,
    content: input.content ?? "",
    color: input.color,
    isPinned: input.isPinned ?? false,
  });

  const preparedAttachments = await prepareNoteAttachments(input.attachments ?? []);

  try {
    assertNoteWriteOriginStillValid(writeOrigin);
    const committed = db.transaction((tx: DbContext) => {
      assertNoteWriteOriginStillValid(writeOrigin);
      if (!getCurrentProStatus().isPro && countNotes(tx) >= PRO_LIMITS.FREE_MAX_NOTES) {
        throw new Error(`The free plan supports up to ${PRO_LIMITS.FREE_MAX_NOTES} notes. Upgrade to Pro to add more.`);
      }
      const now = new Date();
      const noteId = randomUUID();

      insertNote(
        {
          id: noteId,
          title: validated.title,
          content: validated.content,
          color: validated.color ?? null,
          isPinned: validated.isPinned,
          createdAt: now,
          updatedAt: now,
          deletedAt: null,
        },
        tx,
      );

      const savedAttachments = preparedAttachments.map((prepared) =>
        insertNoteAttachment(
          {
            ...prepared.record,
            noteId,
          },
          tx,
        ),
      );

      return {
        id: noteId,
        title: validated.title,
        content: validated.content,
        color: validated.color ?? null,
        isPinned: validated.isPinned,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
        attachments: savedAttachments,
      };
    });

    return committed;
  } catch (error) {
    await discardPreparedNoteAttachments(preparedAttachments);
    throw error;
  }
}
