import { db, type DbContext } from "@/infrastructure/database/client";
import { escapeSqlLikeTerm } from "@/utils/sql-like";
import {
  findSearchAccountRows,
  type SearchAccountRow,
} from "../repositories/accounts.repository";
import {
  findSearchPocketRows,
  type SearchPocketRow,
} from "../repositories/pockets.repository";

export type AccountSearchResult = SearchAccountRow;
export type PocketSearchResult = SearchPocketRow;

export function searchAccounts(
  searchQuery: string,
  limit: number = 8,
  context: DbContext = db,
): AccountSearchResult[] {
  const trimmed = searchQuery.trim();
  if (!trimmed) return [];
  return findSearchAccountRows(escapeSqlLikeTerm(trimmed), limit, context);
}

export function searchPockets(
  searchQuery: string,
  limit: number = 8,
  context: DbContext = db,
): PocketSearchResult[] {
  const trimmed = searchQuery.trim();
  if (!trimmed) return [];
  return findSearchPocketRows(escapeSqlLikeTerm(trimmed), limit, context);
}
