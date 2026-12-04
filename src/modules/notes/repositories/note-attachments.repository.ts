import { and, desc, eq, inArray, isNull } from "drizzle-orm";

import { db, type DbContext } from "@/infrastructure/database/client";
import { noteAttachments } from "@/infrastructure/database/schema";
import type { NoteAttachment } from "../types/note.types";
import {
  getNoteAttachmentLocalUri,
  resolveNoteAttachmentLocalUri,
} from "../services/note-attachment-storage.service";

export type NewNoteAttachmentRecord = {
  id: string;
  noteId: string;
  originalName: string;
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  createdAt: Date;
  updatedAt: Date;
};

export function listNoteAttachmentsByNoteId(
  noteId: string,
  context: DbContext = db,
): NoteAttachment[] {
  return context
    .select()
    .from(noteAttachments)
    .where(
      and(
        eq(noteAttachments.noteId, noteId),
        isNull(noteAttachments.deletedAt),
      ),
    )
    .orderBy(desc(noteAttachments.createdAt))
    .all()
    .map((row) => mapAttachment(row));
}

export function listNoteAttachmentsByNoteIds(
  noteIds: readonly string[],
  context: DbContext = db,
  options?: { resolveUriOnly?: boolean },
): NoteAttachment[] {
  const uniqueIds = Array.from(new Set(noteIds.filter(Boolean)));
  if (uniqueIds.length === 0) return [];

  const CHUNK_SIZE = 500;
  const mapRow = (row: typeof noteAttachments.$inferSelect) =>
    mapAttachment(row, options);

  if (uniqueIds.length <= CHUNK_SIZE) {
    return context
      .select()
      .from(noteAttachments)
      .where(
        and(
          inArray(noteAttachments.noteId, uniqueIds),
          isNull(noteAttachments.deletedAt),
        ),
      )
      .orderBy(desc(noteAttachments.createdAt))
      .all()
      .map(mapRow);
  }

  const all: NoteAttachment[] = [];
  for (let i = 0; i < uniqueIds.length; i += CHUNK_SIZE) {
    const chunk = uniqueIds.slice(i, i + CHUNK_SIZE);
    const rows = context
      .select()
      .from(noteAttachments)
      .where(
        and(
          inArray(noteAttachments.noteId, chunk),
          isNull(noteAttachments.deletedAt),
        ),
      )
      .orderBy(desc(noteAttachments.createdAt))
      .all()
      .map(mapRow);
    all.push(...rows);
  }

  return all.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export function findNoteAttachmentById(
  id: string,
  context: DbContext = db,
): NoteAttachment | null {
  const row = context
    .select()
    .from(noteAttachments)
    .where(eq(noteAttachments.id, id))
    .get();
  return row ? mapAttachment(row) : null;
}

export function findActiveNoteAttachmentForNote(
  attachmentId: string,
  noteId: string,
  context: DbContext = db,
): NoteAttachment | null {
  const row = context
    .select()
    .from(noteAttachments)
    .where(
      and(
        eq(noteAttachments.id, attachmentId),
        eq(noteAttachments.noteId, noteId),
        isNull(noteAttachments.deletedAt),
      ),
    )
    .get();
  return row ? mapAttachment(row) : null;
}

export function insertNoteAttachment(
  attachment: NewNoteAttachmentRecord,
  context: DbContext = db,
): NoteAttachment {
  const record = {
    ...attachment,
    driveFileId: null,
    syncStatus: "pending" as const,
    lastSyncError: null,
    deletedAt: null,
  };
  context.insert(noteAttachments).values(record).run();
  return {
    ...record,
    uri: getNoteAttachmentLocalUri(record.storageKey),
  };
}

export function updateNoteAttachmentSync(
  id: string,
  values: {
    syncStatus: NoteAttachment["syncStatus"];
    driveFileId?: string | null;
    lastSyncError?: string | null;
  },
  context: DbContext = db,
): void {
  context
    .update(noteAttachments)
    .set({ ...values, updatedAt: new Date() })
    .where(eq(noteAttachments.id, id))
    .run();
}

export function softDeleteNoteAttachment(
  id: string,
  deletedAt = new Date(),
  context: DbContext = db,
): void {
  context
    .update(noteAttachments)
    .set({ deletedAt, updatedAt: deletedAt })
    .where(eq(noteAttachments.id, id))
    .run();
}

export function deleteNoteAttachmentRecord(
  id: string,
  context: DbContext = db,
): void {
  context.delete(noteAttachments).where(eq(noteAttachments.id, id)).run();
}

export function deleteNoteAttachmentForNote(
  attachmentId: string,
  noteId: string,
  context: DbContext = db,
): void {
  context
    .delete(noteAttachments)
    .where(
      and(eq(noteAttachments.id, attachmentId), eq(noteAttachments.noteId, noteId)),
    )
    .run();
}

export function deleteNoteAttachmentsByNoteId(
  noteId: string,
  context: DbContext = db,
): void {
  context
    .delete(noteAttachments)
    .where(eq(noteAttachments.noteId, noteId))
    .run();
}

export function listAllNoteAttachmentStorageKeys(
  context: DbContext = db,
): string[] {
  return context
    .select({ storageKey: noteAttachments.storageKey })
    .from(noteAttachments)
    .all()
    .map((row) => row.storageKey)
    .filter(Boolean);
}

export function deleteAllNoteAttachments(context: DbContext = db): void {
  context.delete(noteAttachments).run();
}

function mapAttachment(
  row: typeof noteAttachments.$inferSelect,
  options?: { resolveUriOnly?: boolean },
): NoteAttachment {
  return {
    ...row,
    syncStatus: row.syncStatus as NoteAttachment["syncStatus"],
    uri: options?.resolveUriOnly
      ? resolveNoteAttachmentLocalUri(row.storageKey)
      : getNoteAttachmentLocalUri(row.storageKey),
  };
}

/** Cover attachment + counts for list pages (one bounded attachments query). */
export function summarizeNoteAttachmentsForList(
  noteIds: readonly string[],
  context: DbContext = db,
): Map<string, { cover: NoteAttachment | null; count: number }> {
  const uniqueIds = Array.from(new Set(noteIds.filter(Boolean)));
  const summary = new Map<string, { cover: NoteAttachment | null; count: number }>();
  if (uniqueIds.length === 0) return summary;

  const rows = listNoteAttachmentsByNoteIds(uniqueIds, context, {
    resolveUriOnly: true,
  });
  for (const row of rows) {
    const existing = summary.get(row.noteId);
    if (!existing) {
      summary.set(row.noteId, { cover: row, count: 1 });
      continue;
    }
    existing.count += 1;
  }
  for (const id of uniqueIds) {
    if (!summary.has(id)) {
      summary.set(id, { cover: null, count: 0 });
    }
  }
  return summary;
}
