import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db, type DbContext } from "@/infrastructure/database/client";
import { labels, transactionLabels } from "@/infrastructure/database/schema";
import type { Label, NewLabel } from "../types/label.types";
import { normalizeLabelNameKey } from "../utils/label-name";

export function generateLabelId(context: DbContext = db): string {
  return context.get<{ id: string }>(
    sql`SELECT 'lbl_' || lower(hex(randomblob(8))) AS id`,
  )!.id;
}

const labelUsageCountSql = sql<number>`(
  SELECT count(*) FROM transaction_labels tl WHERE tl.label_id = ${labels.id}
)`;

export function listLabels(
  options: { includeArchived?: boolean; includeUsageCount?: boolean } = {},
  context: DbContext = db,
): Label[] {
  const includeUsageCount = options.includeUsageCount ?? true;
  const query = context
    .select({
      id: labels.id,
      name: labels.name,
      color: labels.color,
      sortOrder: labels.sortOrder,
      isArchived: labels.isArchived,
      createdAt: labels.createdAt,
      updatedAt: labels.updatedAt,
      ...(includeUsageCount ? { usageCount: labelUsageCountSql } : {}),
    })
    .from(labels)
    .orderBy(asc(labels.sortOrder), asc(labels.name));

  if (!options.includeArchived) {
    return query.where(eq(labels.isArchived, false)).all();
  }

  return query.all();
}

export function findLabelById(
  id: string,
  context: DbContext = db,
): Label | null {
  return (
    context
      .select({
        id: labels.id,
        name: labels.name,
        color: labels.color,
        sortOrder: labels.sortOrder,
        isArchived: labels.isArchived,
        createdAt: labels.createdAt,
        updatedAt: labels.updatedAt,
        usageCount: sql<number>`(
          SELECT count(*) FROM transaction_labels tl WHERE tl.label_id = ${labels.id}
        )`,
      })
      .from(labels)
      .where(eq(labels.id, id))
      .get() ?? null
  );
}

export function findLabelsByIds(
  ids: readonly string[],
  context: DbContext = db,
): Label[] {
  const uniqueIds = Array.from(new Set(ids.filter(Boolean)));
  if (uniqueIds.length === 0) return [];

  const results: Label[] = [];
  const CHUNK_SIZE = 500;
  for (let i = 0; i < uniqueIds.length; i += CHUNK_SIZE) {
    const chunk = uniqueIds.slice(i, i + CHUNK_SIZE);
    const rows = context
      .select({
        id: labels.id,
        name: labels.name,
        color: labels.color,
        sortOrder: labels.sortOrder,
        isArchived: labels.isArchived,
        createdAt: labels.createdAt,
        updatedAt: labels.updatedAt,
        usageCount: sql<number>`(
          SELECT count(*) FROM transaction_labels tl WHERE tl.label_id = ${labels.id}
        )`,
      })
      .from(labels)
      .where(inArray(labels.id, chunk))
      .all();
    results.push(...rows);
  }
  return results;
}

export function findLabelByName(
  name: string,
  context: DbContext = db,
): Label | null {
  const compareKey = normalizeLabelNameKey(name);
  if (!compareKey) {
    return null;
  }
  return (
    context
      .select({
        id: labels.id,
        name: labels.name,
        color: labels.color,
        sortOrder: labels.sortOrder,
        isArchived: labels.isArchived,
        createdAt: labels.createdAt,
        updatedAt: labels.updatedAt,
        usageCount: sql<number>`(
          SELECT count(*) FROM transaction_labels tl WHERE tl.label_id = ${labels.id}
        )`,
      })
      .from(labels)
      .where(eq(labels.nameCompareKey, compareKey))
      .get() ?? null
  );
}

export function getMaxSortOrder(context: DbContext = db): number {
  const row = context
    .select({ maxOrder: sql<number>`max(${labels.sortOrder})` })
    .from(labels)
    .get();
  return row?.maxOrder ?? 0;
}

export function insertLabel(
  data: NewLabel,
  context: DbContext = db,
): Label {
  const now = new Date();
  const id = data.id ?? generateLabelId(context);
  const name = data.name.trim();
  const record = {
    id,
    name,
    nameCompareKey: normalizeLabelNameKey(name),
    color: data.color?.trim() || null,
    sortOrder: data.sortOrder ?? 0,
    isArchived: Boolean(data.isArchived),
    createdAt: data.createdAt ?? now,
    updatedAt: data.updatedAt ?? now,
  };

  context.insert(labels).values(record).run();
  return { ...record, usageCount: 0 };
}

export function updateLabelRecord(
  id: string,
  values: Partial<Pick<NewLabel, "name" | "color" | "sortOrder" | "isArchived">>,
  context: DbContext = db,
): void {
  const patch: Partial<typeof labels.$inferInsert> = {
    updatedAt: new Date(),
  };

  if (values.name !== undefined) {
    const name = values.name.trim();
    patch.name = name;
    patch.nameCompareKey = normalizeLabelNameKey(name);
  }
  if (values.color !== undefined) {
    patch.color = values.color?.trim() || null;
  }
  if (values.sortOrder !== undefined) {
    patch.sortOrder = values.sortOrder;
  }
  if (values.isArchived !== undefined) {
    patch.isArchived = values.isArchived;
  }

  context.update(labels).set(patch).where(eq(labels.id, id)).run();
}

export function deleteLabelRecord(
  id: string,
  context: DbContext = db,
): void {
  context.delete(labels).where(eq(labels.id, id)).run();
}

export function countLabelUsage(
  id: string,
  context: DbContext = db,
): number {
  const row = context
    .select({ count: sql<number>`count(*)` })
    .from(transactionLabels)
    .where(eq(transactionLabels.labelId, id))
    .get();
  return row?.count ?? 0;
}

export function deleteAllLabelRecords(context: DbContext = db): void {
  context.delete(labels).run();
}

export interface SearchLabelRow {
  id: string;
  name: string;
  color: string | null;
}

/** Bounded read-only search projection for Global Search (skips usage-count subqueries). */
export function findSearchLabelRows(
  term: string,
  limit: number = 8,
  context: DbContext = db,
): SearchLabelRow[] {
  return context
    .select({
      id: labels.id,
      name: labels.name,
      color: labels.color,
    })
    .from(labels)
    .where(
      and(
        eq(labels.isArchived, false),
        sql`${labels.nameCompareKey} LIKE ${term} ESCAPE '\\'`,
      ),
    )
    .orderBy(asc(labels.sortOrder), asc(labels.name), asc(labels.id))
    .limit(limit)
    .all();
}
