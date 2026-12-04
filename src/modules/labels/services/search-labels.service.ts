import { db, type DbContext } from "@/infrastructure/database/client";
import { escapeSqlLikeTerm } from "@/utils/sql-like";
import {
  findSearchLabelRows,
  type SearchLabelRow,
} from "../repositories/labels.repository";
import { normalizeLabelNameKey } from "../utils/label-name";

export type LabelSearchResult = SearchLabelRow;

export function searchLabels(
  searchQuery: string,
  limit: number = 8,
  context: DbContext = db,
): LabelSearchResult[] {
  const trimmed = searchQuery.trim();
  if (!trimmed) return [];
  return findSearchLabelRows(
    escapeSqlLikeTerm(normalizeLabelNameKey(trimmed)),
    limit,
    context,
  );
}
