import { db, type DbContext } from "@/infrastructure/database/client";
import { escapeSqlLikeTerm } from "@/utils/sql-like";
import {
  findSearchCategoryRows,
  type SearchCategoryRow,
} from "../repositories/categories.repository";

export type CategorySearchResult = SearchCategoryRow;

export function searchCategories(
  searchQuery: string,
  limit: number = 8,
  context: DbContext = db,
): CategorySearchResult[] {
  const trimmed = searchQuery.trim();
  if (!trimmed) return [];
  return findSearchCategoryRows(escapeSqlLikeTerm(trimmed), limit, context);
}
