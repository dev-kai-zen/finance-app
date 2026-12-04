import { asc, eq, inArray } from "drizzle-orm";
import { db, type DbContext } from "@/infrastructure/database/client";
import { labels, transactionLabels } from "@/infrastructure/database/schema";
import type { Label } from "../types/label.types";

export function listLabelsForTransaction(
  transactionId: string,
  context: DbContext = db,
): Label[] {
  const rows = context
    .select({
      id: labels.id,
      name: labels.name,
      color: labels.color,
      sortOrder: labels.sortOrder,
      isArchived: labels.isArchived,
      createdAt: labels.createdAt,
      updatedAt: labels.updatedAt,
    })
    .from(transactionLabels)
    .innerJoin(labels, eq(transactionLabels.labelId, labels.id))
    .where(eq(transactionLabels.transactionId, transactionId))
    .orderBy(asc(labels.sortOrder), asc(labels.name))
    .all();

  return rows;
}

export function getLabelsForTransactionIds(
  transactionIds: string[],
  context: DbContext = db,
): Map<string, Label[]> {
  const result = new Map<string, Label[]>();
  if (transactionIds.length === 0) return result;

  const CHUNK_SIZE = 500;
  for (let i = 0; i < transactionIds.length; i += CHUNK_SIZE) {
    const chunk = transactionIds.slice(i, i + CHUNK_SIZE);
    const rows = context
      .select({
        transactionId: transactionLabels.transactionId,
        id: labels.id,
        name: labels.name,
        color: labels.color,
        sortOrder: labels.sortOrder,
        isArchived: labels.isArchived,
        createdAt: labels.createdAt,
        updatedAt: labels.updatedAt,
      })
      .from(transactionLabels)
      .innerJoin(labels, eq(transactionLabels.labelId, labels.id))
      .where(inArray(transactionLabels.transactionId, chunk))
      .orderBy(asc(labels.sortOrder), asc(labels.name))
      .all();

    for (const row of rows) {
      const list = result.get(row.transactionId) ?? [];
      list.push({
        id: row.id,
        name: row.name,
        color: row.color,
        sortOrder: row.sortOrder,
        isArchived: row.isArchived,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      });
      result.set(row.transactionId, list);
    }
  }

  return result;
}

export function setTransactionLabels(
  transactionId: string,
  labelIds: string[],
  context: DbContext = db,
): void {
  // Delete existing associations for this transaction
  context
    .delete(transactionLabels)
    .where(eq(transactionLabels.transactionId, transactionId))
    .run();

  // Deduplicate labelIds
  const uniqueLabelIds = Array.from(new Set(labelIds.filter(Boolean)));
  if (uniqueLabelIds.length === 0) return;

  const validLabelIds = new Set<string>();
  const LOOKUP_CHUNK_SIZE = 500;
  for (let i = 0; i < uniqueLabelIds.length; i += LOOKUP_CHUNK_SIZE) {
    const chunk = uniqueLabelIds.slice(i, i + LOOKUP_CHUNK_SIZE);
    const existingLabels = context
      .select({ id: labels.id })
      .from(labels)
      .where(inArray(labels.id, chunk))
      .all();
    for (const label of existingLabels) {
      validLabelIds.add(label.id);
    }
  }

  const now = new Date();
  const rowsToInsert = uniqueLabelIds
    .filter((labelId) => validLabelIds.has(labelId))
    .map((labelId) => ({
      transactionId,
      labelId,
      createdAt: now,
    }));
  const INSERT_BATCH_SIZE = 100;
  for (let i = 0; i < rowsToInsert.length; i += INSERT_BATCH_SIZE) {
    const batch = rowsToInsert.slice(i, i + INSERT_BATCH_SIZE);
    context.insert(transactionLabels).values(batch).run();
  }
}

export function deleteTransactionLabels(
  transactionId: string,
  context: DbContext = db,
): void {
  context
    .delete(transactionLabels)
    .where(eq(transactionLabels.transactionId, transactionId))
    .run();
}
