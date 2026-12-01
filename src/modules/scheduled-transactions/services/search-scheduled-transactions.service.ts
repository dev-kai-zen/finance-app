import { db, type DbContext } from "@/infrastructure/database/client";
import { escapeSqlLikeTerm } from "@/utils/sql-like";
import {
  findSearchScheduledTransactionRows,
  type SearchScheduledTransactionRow,
} from "../repositories/scheduled-transactions.repository";

export type ScheduledTransactionSearchResult = SearchScheduledTransactionRow;

export function searchScheduledTransactions(
  searchQuery: string,
  limit: number = 8,
  context: DbContext = db,
): ScheduledTransactionSearchResult[] {
  const trimmed = searchQuery.trim();
  if (!trimmed) return [];
  return findSearchScheduledTransactionRows(
    escapeSqlLikeTerm(trimmed),
    limit,
    context,
  );
}
