import { db, type DbContext } from "@/infrastructure/database/client";
import { escapeSqlLikeTerm } from "@/utils/sql-like";
import {
  findSearchNoteRows,
  type SearchNoteRow,
} from "../repositories/notes.repository";

export type NoteSearchResult = SearchNoteRow;

export function searchNotes(
  searchQuery: string,
  limit: number = 8,
  context: DbContext = db,
): NoteSearchResult[] {
  const trimmed = searchQuery.trim();
  if (!trimmed) return [];
  return findSearchNoteRows(escapeSqlLikeTerm(trimmed), limit, context);
}
