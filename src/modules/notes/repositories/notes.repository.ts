import { and, asc, count, desc, eq, isNull, sql } from "drizzle-orm";

import { db, type DbContext } from "@/infrastructure/database/client";
import { escapeSqlLikeTerm } from "@/utils/sql-like";
import { notes, type NewNoteRecord, type NoteRecord } from "@/infrastructure/database/schema";
import type { Note, NoteSortOption } from "../types/note.types";
import { listNoteAttachmentsByNoteIds } from "./note-attachments.repository";

export interface ListNotesOptions {
  search?: string;
  sortBy?: NoteSortOption;
  includeDeleted?: boolean;
}

export function listNotes(
  options: ListNotesOptions = {},
  context: DbContext = db,
): Note[] {
  const { search, sortBy = "last_modified_desc", includeDeleted = false } = options;

  const conditions = [];

  if (!includeDeleted) {
    conditions.push(isNull(notes.deletedAt));
  }

  if (search && search.trim().length > 0) {
    const term = escapeSqlLikeTerm(search);
    conditions.push(
      sql`(
        lower(coalesce(${notes.title}, '')) LIKE ${term} ESCAPE '\\'
        OR lower(coalesce(${notes.content}, '')) LIKE ${term} ESCAPE '\\'
      )`,
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const orderClauses = [desc(notes.isPinned)];

  switch (sortBy) {
    case "last_modified_asc":
      orderClauses.push(asc(notes.updatedAt));
      break;
    case "title_asc":
      orderClauses.push(asc(notes.title));
      break;
    case "title_desc":
      orderClauses.push(desc(notes.title));
      break;
    case "last_modified_desc":
    default:
      orderClauses.push(desc(notes.updatedAt));
      break;
  }

  const query = context.select().from(notes);
  const rows = whereClause
    ? query.where(whereClause).orderBy(...orderClauses).all()
    : query.orderBy(...orderClauses).all();

  if (rows.length === 0) return [];

  const noteIds = rows.map((r) => r.id);
  const allAttachments = listNoteAttachmentsByNoteIds(noteIds, context);

  const attachmentsByNoteId = new Map<string, typeof allAttachments>();
  for (const attachment of allAttachments) {
    const existing = attachmentsByNoteId.get(attachment.noteId) ?? [];
    existing.push(attachment);
    attachmentsByNoteId.set(attachment.noteId, existing);
  }

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    content: row.content,
    color: row.color,
    isPinned: Boolean(row.isPinned),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    deletedAt: row.deletedAt,
    attachments: attachmentsByNoteId.get(row.id) ?? [],
  }));
}

export function findNoteById(
  id: string,
  context: DbContext = db,
): Note | null {
  const row = context
    .select()
    .from(notes)
    .where(and(eq(notes.id, id), isNull(notes.deletedAt)))
    .get();

  if (!row) return null;

  const attachments = listNoteAttachmentsByNoteIds([id], context);

  return {
    id: row.id,
    title: row.title,
    content: row.content,
    color: row.color,
    isPinned: Boolean(row.isPinned),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    deletedAt: row.deletedAt,
    attachments,
  };
}

export function insertNote(
  record: NewNoteRecord,
  context: DbContext = db,
): NoteRecord {
  const fullRecord: NoteRecord = {
    id: record.id,
    title: record.title,
    content: record.content ?? "",
    color: record.color ?? null,
    isPinned: Boolean(record.isPinned),
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    deletedAt: record.deletedAt ?? null,
  };
  context.insert(notes).values(fullRecord).run();
  return fullRecord;
}

export function updateNoteRecord(
  id: string,
  values: Partial<NewNoteRecord>,
  context: DbContext = db,
): void {
  context
    .update(notes)
    .set({ ...values, updatedAt: values.updatedAt ?? new Date() })
    .where(eq(notes.id, id))
    .run();
}

export function softDeleteNoteRecord(
  id: string,
  deletedAt = new Date(),
  context: DbContext = db,
): void {
  context
    .update(notes)
    .set({ deletedAt, updatedAt: deletedAt })
    .where(eq(notes.id, id))
    .run();
}

export function deleteNoteRecord(
  id: string,
  context: DbContext = db,
): void {
  context.delete(notes).where(eq(notes.id, id)).run();
}

export function hasNotes(context: DbContext = db): boolean {
  return Boolean(
    context
      .select({ id: notes.id })
      .from(notes)
      .where(isNull(notes.deletedAt))
      .limit(1)
      .get(),
  );
}

/** Counts active notes without hydrating note bodies or attachments. */
export function countNotes(context: DbContext = db): number {
  return context.select({ total: count() }).from(notes)
    .where(isNull(notes.deletedAt)).get()?.total ?? 0;
}

export function deleteAllNotes(context: DbContext = db): void {
  context.delete(notes).run();
}

export interface SearchNoteRow {
  id: string;
  title: string;
  contentPreview: string;
  color: string | null;
}

/** Bounded read-only search projection for Global Search (no full bodies or attachments). */
export function findSearchNoteRows(
  term: string,
  limit: number = 8,
  context: DbContext = db,
): SearchNoteRow[] {
  return context
    .select({
      id: notes.id,
      title: notes.title,
      contentPreview: sql<string>`substr(coalesce(${notes.content}, ''), 1, 80)`,
      color: notes.color,
    })
    .from(notes)
    .where(
      and(
        isNull(notes.deletedAt),
        sql`(
          lower(coalesce(${notes.title}, '')) LIKE ${term} ESCAPE '\\'
          OR lower(coalesce(${notes.content}, '')) LIKE ${term} ESCAPE '\\'
        )`,
      ),
    )
    .orderBy(desc(notes.isPinned), desc(notes.updatedAt), asc(notes.id))
    .limit(limit)
    .all();
}
