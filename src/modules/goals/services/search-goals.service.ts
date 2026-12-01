import { db, type DbContext } from "@/infrastructure/database/client";
import { escapeSqlLikeTerm } from "@/utils/sql-like";
import {
  findSearchGoalRows,
  type SearchGoalRow,
} from "../repositories/goals.repository";

export type GoalSearchResult = SearchGoalRow;

export function searchGoals(
  searchQuery: string,
  limit: number = 8,
  context: DbContext = db,
): GoalSearchResult[] {
  const trimmed = searchQuery.trim();
  if (!trimmed) return [];
  return findSearchGoalRows(escapeSqlLikeTerm(trimmed), limit, context);
}
