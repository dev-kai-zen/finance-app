import { db, type DbContext } from "@/infrastructure/database/client";
import { escapeSqlLikeTerm } from "@/utils/sql-like";
import {
  findSearchSubscriptionRows,
  type SearchSubscriptionRow,
} from "../repositories/subscriptions.repository";

export type SubscriptionSearchResult = SearchSubscriptionRow;

export function searchSubscriptions(
  searchQuery: string,
  limit: number = 8,
  context: DbContext = db,
): SubscriptionSearchResult[] {
  const trimmed = searchQuery.trim();
  if (!trimmed) return [];
  return findSearchSubscriptionRows(escapeSqlLikeTerm(trimmed), limit, context);
}
