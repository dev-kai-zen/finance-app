import { db, type DbContext } from "@/infrastructure/database/client";
import { escapeSqlLikeTerm } from "@/utils/sql-like";
import {
  findSearchBudgetRows,
  type SearchBudgetRow,
} from "../repositories/category-budgets.repository";

export type BudgetSearchResult = SearchBudgetRow;

export function searchBudgets(
  searchQuery: string,
  limit: number = 8,
  context: DbContext = db,
): BudgetSearchResult[] {
  const trimmed = searchQuery.trim();
  if (!trimmed) return [];
  return findSearchBudgetRows(escapeSqlLikeTerm(trimmed), limit, context);
}
