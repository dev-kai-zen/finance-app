import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  getTableColumns,
  inArray,
  isNotNull,
  isNull,
  lte,
  lt,
  or,
  sql,
  type SQL,
} from "drizzle-orm";

import { db, type DbContext } from "@/infrastructure/database/client";
import {
  accounts,
  transactionScheduleOccurrences,
  transactionSchedulePostings,
  transactionSchedules,
} from "@/infrastructure/database/schema";
import type {
  ScheduleOccurrence,
  ScheduledTransaction,
} from "../types/scheduled-transaction.types";

function generateScheduleId(context: DbContext): string {
  return context.get<{ id: string }>(
    sql`SELECT lower(hex(randomblob(16))) AS id`,
  )!.id;
}

function mapSchedule(
  row: typeof transactionSchedules.$inferSelect,
): ScheduledTransaction {
  return row as ScheduledTransaction;
}

function mapOccurrence(
  row: typeof transactionScheduleOccurrences.$inferSelect,
): ScheduleOccurrence {
  return row as ScheduleOccurrence;
}

export function listScheduledTransactions(
  options: { includeArchived?: boolean } = {},
  context: DbContext = db,
): ScheduledTransaction[] {
  const query = context
    .select()
    .from(transactionSchedules)
    .orderBy(
      asc(transactionSchedules.status),
      asc(transactionSchedules.nextEffectiveAt),
      desc(transactionSchedules.updatedAt),
    );
  const rows = options.includeArchived
    ? query.all()
    : query.where(isNull(transactionSchedules.archivedAt)).all();
  return rows
    .map(mapSchedule);
}

export function findScheduledTransaction(
  id: string,
  context: DbContext = db,
): ScheduledTransaction | null {
  const row = context
    .select()
    .from(transactionSchedules)
    .where(eq(transactionSchedules.id, id))
    .get();
  return row ? mapSchedule(row) : null;
}

export function findScheduleBySubscriptionId(
  subscriptionId: string,
  context: DbContext = db,
): ScheduledTransaction | null {
  const row = context
    .select()
    .from(transactionSchedules)
    .where(eq(transactionSchedules.subscriptionId, subscriptionId))
    .get();
  return row ? mapSchedule(row) : null;
}

export function findSchedulesWithSubscription(
  context: DbContext = db,
): ScheduledTransaction[] {
  const rows = context
    .select()
    .from(transactionSchedules)
    .where(isNotNull(transactionSchedules.subscriptionId))
    .all();
  return rows.map(mapSchedule);
}

export function listDueScheduledTransactions(
  now: Date,
  limit = 100,
  context: DbContext = db,
): ScheduledTransaction[] {
  return context
    .select()
    .from(transactionSchedules)
    .where(
      and(
        eq(transactionSchedules.status, "active"),
        lte(transactionSchedules.nextEffectiveAt, now),
      ),
    )
    .orderBy(asc(transactionSchedules.nextEffectiveAt))
    .limit(limit)
    .all()
    .map(mapSchedule);
}

export function insertScheduledTransaction(
  values: Omit<typeof transactionSchedules.$inferInsert, "id"> & {
    id?: string;
  },
  context: DbContext = db,
): ScheduledTransaction {
  const id = values.id ?? generateScheduleId(context);
  const row = { ...values, id };
  context.insert(transactionSchedules).values(row).run();
  return findScheduledTransaction(id, context)!;
}

export function updateScheduledTransactionRecord(
  id: string,
  values: Partial<typeof transactionSchedules.$inferInsert>,
  context: DbContext = db,
): void {
  context
    .update(transactionSchedules)
    .set(values)
    .where(eq(transactionSchedules.id, id))
    .run();
}

export function deleteScheduledTransactionRecord(
  id: string,
  context: DbContext = db,
): void {
  context
    .delete(transactionSchedules)
    .where(eq(transactionSchedules.id, id))
    .run();
}

export function hasSchedulePostings(
  scheduleId: string,
  context: DbContext = db,
): boolean {
  return Boolean(
    context
      .select({ id: transactionSchedulePostings.id })
      .from(transactionSchedulePostings)
      .innerJoin(
        transactionScheduleOccurrences,
        eq(
          transactionSchedulePostings.occurrenceId,
          transactionScheduleOccurrences.id,
        ),
      )
      .where(eq(transactionScheduleOccurrences.scheduleId, scheduleId))
      .limit(1)
      .get(),
  );
}

export function listScheduleIdsWithPostings(
  context: DbContext = db,
): Set<string> {
  // Probe by schedule instead of scanning and deduplicating the entire posting history.
  const rows = context.select({ scheduleId: transactionSchedules.id }).from(transactionSchedules)
    .where(sql`EXISTS (SELECT 1 FROM transaction_schedule_occurrences occurrence
      INNER JOIN transaction_schedule_postings posting ON posting.occurrence_id = occurrence.id
      WHERE occurrence.schedule_id = "transaction_schedules"."id" LIMIT 1)`).all();
  return new Set(rows.map((row) => row.scheduleId));
}

export function hasProcessedScheduleOccurrences(
  scheduleId: string,
  context: DbContext = db,
): boolean {
  return Boolean(
    context
      .select({ id: transactionScheduleOccurrences.id })
      .from(transactionScheduleOccurrences)
      .where(
        and(
          eq(transactionScheduleOccurrences.scheduleId, scheduleId),
          isNotNull(transactionScheduleOccurrences.processedAt),
        ),
      )
      .limit(1)
      .get(),
  );
}

export function deleteUnprocessedScheduleOccurrences(
  scheduleId: string,
  context: DbContext = db,
): void {
  context
    .delete(transactionScheduleOccurrences)
    .where(
      and(
        eq(transactionScheduleOccurrences.scheduleId, scheduleId),
        isNull(transactionScheduleOccurrences.processedAt),
      ),
    )
    .run();
}

export function findScheduleOccurrence(
  scheduleId: string,
  sequenceNumber: number,
  context: DbContext = db,
): ScheduleOccurrence | null {
  const row = context
    .select()
    .from(transactionScheduleOccurrences)
    .where(
      and(
        eq(transactionScheduleOccurrences.scheduleId, scheduleId),
        eq(transactionScheduleOccurrences.sequenceNumber, sequenceNumber),
      ),
    )
    .get();
  return row ? mapOccurrence(row) : null;
}

export function findScheduleOccurrenceByNominalDueAt(
  scheduleId: string,
  nominalDueAt: Date,
  context: DbContext = db,
): ScheduleOccurrence | null {
  const row = context
    .select()
    .from(transactionScheduleOccurrences)
    .where(
      and(
        eq(transactionScheduleOccurrences.scheduleId, scheduleId),
        eq(transactionScheduleOccurrences.nominalDueAt, nominalDueAt),
      ),
    )
    .get();
  return row ? mapOccurrence(row) : null;
}

export function listUnprocessedScheduleOccurrences(
  scheduleId: string,
  context: DbContext = db,
): ScheduleOccurrence[] {
  return context
    .select()
    .from(transactionScheduleOccurrences)
    .where(
      and(
        eq(transactionScheduleOccurrences.scheduleId, scheduleId),
        isNull(transactionScheduleOccurrences.processedAt),
        or(
          eq(transactionScheduleOccurrences.status, "due"),
          eq(transactionScheduleOccurrences.status, "failed"),
        ),
      ),
    )
    .orderBy(asc(transactionScheduleOccurrences.sequenceNumber))
    .all()
    .map(mapOccurrence);
}

export function findScheduleOccurrenceById(
  id: string,
  context: DbContext = db,
): ScheduleOccurrence | null {
  const row = context
    .select()
    .from(transactionScheduleOccurrences)
    .where(eq(transactionScheduleOccurrences.id, id))
    .get();
  return row ? mapOccurrence(row) : null;
}

export function listScheduleOccurrences(
  scheduleId?: string,
  context: DbContext = db,
): ScheduleOccurrence[] {
  const query = context
    .select()
    .from(transactionScheduleOccurrences)
    .orderBy(desc(transactionScheduleOccurrences.nominalDueAt));
  const rows = scheduleId
    ? query
        .where(eq(transactionScheduleOccurrences.scheduleId, scheduleId))
        .all()
    : query.all();
  return rows.map(mapOccurrence);
}

/** Calendar and reminders: bound reads to the visible due window (COALESCE effective, nominal). */
export function listScheduleOccurrencesInDateWindow(
  startDate: Date,
  endDate: Date,
  context: DbContext = db,
): ScheduleOccurrence[] {
  const startMs = startDate.getTime();
  const endMs = endDate.getTime();
  const calendarDueAt = sql`COALESCE(${transactionScheduleOccurrences.effectiveDueAt}, ${transactionScheduleOccurrences.nominalDueAt})`;
  return context
    .select()
    .from(transactionScheduleOccurrences)
    .where(and(gte(calendarDueAt, startMs), lte(calendarDueAt, endMs)))
    .orderBy(asc(calendarDueAt))
    .all()
    .map(mapOccurrence);
}

export function listDueManualOccurrences(
  now: Date,
  context: DbContext = db,
): ScheduleOccurrence[] {
  return context
    .select()
    .from(transactionScheduleOccurrences)
    .where(
      and(
        eq(transactionScheduleOccurrences.status, "due"),
        lte(transactionScheduleOccurrences.effectiveDueAt, now),
      ),
    )
    .orderBy(asc(transactionScheduleOccurrences.effectiveDueAt))
    .all()
    .map(mapOccurrence);
}

export function insertScheduleOccurrence(
  values: Omit<typeof transactionScheduleOccurrences.$inferInsert, "id">,
  context: DbContext = db,
): ScheduleOccurrence {
  const id = generateScheduleId(context);
  context
    .insert(transactionScheduleOccurrences)
    .values({ ...values, id })
    .run();
  return findScheduleOccurrence(
    values.scheduleId,
    values.sequenceNumber,
    context,
  )!;
}

export function updateScheduleOccurrenceRecord(
  id: string,
  values: Partial<typeof transactionScheduleOccurrences.$inferInsert>,
  context: DbContext = db,
): void {
  context
    .update(transactionScheduleOccurrences)
    .set(values)
    .where(eq(transactionScheduleOccurrences.id, id))
    .run();
}

export function findSchedulePostingByTransactionId(
  transactionId: string,
  context: DbContext = db,
): { id: string; occurrenceId: string } | null {
  const row = context
    .select({
      id: transactionSchedulePostings.id,
      occurrenceId: transactionSchedulePostings.occurrenceId,
    })
    .from(transactionSchedulePostings)
    .where(eq(transactionSchedulePostings.transactionId, transactionId))
    .get();
  return row ?? null;
}

export function insertSchedulePosting(
  occurrenceId: string,
  transactionId: string,
  now: Date,
  context: DbContext = db,
): void {
  context
    .insert(transactionSchedulePostings)
    .values({
      id: generateScheduleId(context),
      occurrenceId,
      transactionId,
      createdAt: now,
    })
    .run();
}

export function deleteAllScheduledTransactionRecords(
  context: DbContext = db,
): void {
  context.delete(transactionSchedules).run();
}

export function hasSchedulesForAccount(
  accountId: string,
  context: DbContext = db,
): boolean {
  return Boolean(
    context
      .select({ id: transactionSchedules.id })
      .from(transactionSchedules)
      .where(
        or(
          eq(transactionSchedules.accountId, accountId),
          eq(transactionSchedules.toAccountId, accountId),
        ),
      )
      .limit(1)
      .get(),
  );
}

export function getAccountIdsWithSchedules(
  context: DbContext = db,
): Set<string> {
  const rows = context
    .select({
      accountId: transactionSchedules.accountId,
      toAccountId: transactionSchedules.toAccountId,
    })
    .from(transactionSchedules)
    .all();

  const set = new Set<string>();
  for (const row of rows) {
    if (row.accountId) set.add(row.accountId);
    if (row.toAccountId) set.add(row.toAccountId);
  }
  return set;
}

export function hasSchedulesForPocket(
  pocketId: string,
  context: DbContext = db,
): boolean {
  return Boolean(
    context
      .select({ id: transactionSchedules.id })
      .from(transactionSchedules)
      .where(
        or(
          eq(transactionSchedules.pocketId, pocketId),
          eq(transactionSchedules.toPocketId, pocketId),
        ),
      )
      .limit(1)
      .get(),
  );
}

export function getPocketIdsWithSchedules(
  context: DbContext = db,
): Set<string> {
  const rows = context
    .select({
      pocketId: transactionSchedules.pocketId,
      toPocketId: transactionSchedules.toPocketId,
    })
    .from(transactionSchedules)
    .all();

  const set = new Set<string>();
  for (const row of rows) {
    if (row.pocketId) set.add(row.pocketId);
    if (row.toPocketId) set.add(row.toPocketId);
  }
  return set;
}

/** Management only needs actionable records; posted history stays out of focus reads. */
export function listActionableScheduleOccurrences(limit: number, context: DbContext = db, cursor?: { date: Date; id: string }): ScheduleOccurrence[] {
  const columns = getTableColumns(transactionScheduleOccurrences);
  const selection = Object.fromEntries(Object.entries(columns).map(([key, column]) => [key, sql`${column}`.mapWith(column)])) as {
    [K in keyof typeof columns]: SQL<(typeof transactionScheduleOccurrences.$inferSelect)[K]>
  };
  return context.select(selection)
    .from(sql`${transactionScheduleOccurrences} INDEXED BY schedule_occurrences_actionable_index`).where(
    and(sql`${transactionScheduleOccurrences.status} IN ('due', 'failed')`,
      cursor ? or(lt(transactionScheduleOccurrences.nominalDueAt, cursor.date), and(eq(transactionScheduleOccurrences.nominalDueAt, cursor.date), lt(transactionScheduleOccurrences.id, cursor.id))) : undefined),
  ).orderBy(desc(transactionScheduleOccurrences.nominalDueAt), desc(transactionScheduleOccurrences.id)).limit(limit).all().map(mapOccurrence);
}

export function reassignScheduledTransactionCategoryRecords(
  fromCategoryId: string,
  toCategoryId: string,
  context: DbContext = db,
): void {
  const now = new Date();
  context
    .update(transactionSchedules)
    .set({
      categoryId: toCategoryId,
      updatedAt: now,
    })
    .where(eq(transactionSchedules.categoryId, fromCategoryId))
    .run();

  const actionableOccurrences = context
    .select({
      id: transactionScheduleOccurrences.id,
      templateSnapshot: transactionScheduleOccurrences.templateSnapshot,
    })
    .from(transactionScheduleOccurrences)
    .where(
      inArray(transactionScheduleOccurrences.status, ["due", "failed"]),
    )
    .all();

  for (const occ of actionableOccurrences) {
    try {
      const parsed = JSON.parse(occ.templateSnapshot);
      if (parsed.categoryId === fromCategoryId) {
        parsed.categoryId = toCategoryId;
        context
          .update(transactionScheduleOccurrences)
          .set({
            templateSnapshot: JSON.stringify(parsed),
            updatedAt: now,
          })
          .where(eq(transactionScheduleOccurrences.id, occ.id))
          .run();
      }
    } catch {
      // Ignore malformed snapshot
    }
  }
}

export interface SearchScheduledTransactionRow {
  id: string;
  name: string | null;
  note: string | null;
  frequency: string;
  intervalCount?: number;
  amountMinorUnits: number;
  currencyCode: string;
}

/** Bounded read-only search projection for Global Search (never posts or catches up schedules). */
export function findSearchScheduledTransactionRows(
  term: string,
  limit: number = 8,
  context: DbContext = db,
): SearchScheduledTransactionRow[] {
  return context
    .select({
      id: transactionSchedules.id,
      name: transactionSchedules.name,
      note: transactionSchedules.note,
      frequency: transactionSchedules.frequency,
      intervalCount: transactionSchedules.intervalCount,
      amountMinorUnits: transactionSchedules.amountMinorUnits,
      currencyCode: sql<string>`coalesce(${accounts.currencyCode}, ${transactionSchedules.currencyCode})`,
    })
    .from(transactionSchedules)
    .leftJoin(accounts, eq(transactionSchedules.accountId, accounts.id))
    .where(
      sql`(
        lower(coalesce(${transactionSchedules.name}, '')) LIKE ${term} ESCAPE '\\'
        OR lower(coalesce(${transactionSchedules.note}, '')) LIKE ${term} ESCAPE '\\'
      )`,
    )
    .orderBy(
      sql`CASE WHEN ${transactionSchedules.archivedAt} IS NULL THEN 0 ELSE 1 END`,
      desc(transactionSchedules.updatedAt),
      asc(transactionSchedules.id),
    )
    .limit(limit)
    .all();
}

export function countScheduledTransactionsByCurrencyCode(
  currencyCode: string,
  context: DbContext = db,
): number {
  const normalized = currencyCode.trim().toUpperCase();
  const row = context
    .select({ total: count() })
    .from(transactionSchedules)
    .where(eq(transactionSchedules.currencyCode, normalized))
    .get();
  return Number(row?.total ?? 0);
}

export function listScheduledTransactionCurrencyCodes(
  context: DbContext = db,
): Set<string> {
  const rows = context
    .selectDistinct({ code: transactionSchedules.currencyCode })
    .from(transactionSchedules)
    .all();
  const codes = new Set<string>();
  for (const row of rows) {
    const normalized = row.code.trim().toUpperCase();
    if (normalized) codes.add(normalized);
  }
  return codes;
}

