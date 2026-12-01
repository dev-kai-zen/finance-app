import { db, type DbContext } from "@/infrastructure/database/client";
import { invalidateReminderDomains } from "@/modules/notifications";
import {
  requireAccount,
  requirePocketForAccount,
} from "@/modules/accounts";
import { requireCategory } from "@/modules/categories";
import {
  findScheduledTransaction,
  insertScheduledTransaction,
  listUnprocessedScheduleOccurrences,
  updateScheduleOccurrenceRecord,
  updateScheduledTransactionRecord,
} from "../repositories/scheduled-transactions.repository";
import { scheduledTransactionInputSchema } from "../schemas/scheduled-transaction.schema";
import type {
  SaveScheduledTransactionInput,
  ScheduledTransaction,
} from "../types/scheduled-transaction.types";
import { calculateScheduleOccurrence } from "../utils/recurrence";
import { serializeScheduleTemplateSnapshot } from "../utils/schedule-template-snapshot";

export function saveScheduledTransaction(
  input: SaveScheduledTransactionInput,
  id?: string,
): ScheduledTransaction {
  const result = db.transaction((tx) =>
    saveScheduledTransactionInContext(input, id, tx),
  );
  invalidateReminderDomains(["scheduledTransactions"]);
  return result;
}

export function saveScheduledTransactionInContext(
  rawInput: SaveScheduledTransactionInput,
  id: string | undefined,
  context: DbContext,
): ScheduledTransaction {
  const parsed = scheduledTransactionInputSchema.parse(rawInput);
  const input: SaveScheduledTransactionInput = {
    ...parsed,
    amountMinorUnits:
      parsed.transactionType === "transfer"
        ? Math.abs(parsed.amountMinorUnits)
        : parsed.amountMinorUnits,
    name: parsed.name?.trim() || null,
    note: parsed.note?.trim() || null,
    intervalCount: parsed.frequency === "once" ? 1 : parsed.intervalCount,
    endMode: parsed.frequency === "once" ? "never" : parsed.endMode,
    maxOccurrences:
      parsed.frequency !== "once" && parsed.endMode === "after_count"
        ? parsed.maxOccurrences
        : null,
    endsOn:
      parsed.frequency !== "once" && parsed.endMode === "on_date"
        ? parsed.endsOn
        : null,
  };

  const account = requireAccount(input.accountId, context);
  if (input.pocketId) {
    requirePocketForAccount(input.pocketId, account.id, context);
  }
  if (input.transactionType === "transfer") {
    const destination = requireAccount(input.toAccountId!, context);
    if (input.toPocketId) {
      requirePocketForAccount(input.toPocketId, destination.id, context);
    }
    if (account.currencyCode !== destination.currencyCode) {
      throw new Error(
        "Cross-currency transfers are not supported yet. Choose accounts with the same currency.",
      );
    }
  } else {
    requireCategory(input.categoryId!, context);
  }

  const existing = id ? findScheduledTransaction(id, context) : null;
  if (id && !existing) {
    throw new Error("Scheduled transaction was not found.");
  }

  const weekendPolicy =
    input.frequency === "once" ? "exact" : input.weekendPolicy;
  const nextOccurrenceNumber = existing?.nextOccurrenceNumber ?? 1;
  const recurrenceChanged = existing
    ? didScheduleRecurrenceChange(existing, input, weekendPolicy)
    : false;
  const anchorOccurrenceNumber = !existing
    ? 1
    : recurrenceChanged
      ? nextOccurrenceNumber
      : existing.anchorOccurrenceNumber;

  let nextNominalAt: Date | null;
  let nextEffectiveAt: Date | null;
  if (existing && !recurrenceChanged) {
    nextNominalAt = existing.nextNominalAt;
    nextEffectiveAt = existing.nextEffectiveAt ?? existing.nextNominalAt;
  } else {
    const next = calculateScheduleOccurrence(
      { ...input, weekendPolicy, anchorOccurrenceNumber },
      nextOccurrenceNumber,
    );
    if (!next) {
      throw new Error("The ending rule must include the schedule's start date.");
    }
    nextNominalAt = next.nominalAt;
    nextEffectiveAt = next.effectiveAt ?? next.nominalAt;
  }

  const now = new Date();
  const values = {
    status:
      existing?.status === "paused" ? ("paused" as const) : ("active" as const),
    transactionType: input.transactionType,
    accountId: input.accountId,
    pocketId: input.pocketId ?? null,
    categoryId:
      input.transactionType === "transfer" ? null : input.categoryId ?? null,
    toAccountId:
      input.transactionType === "transfer" ? input.toAccountId ?? null : null,
    toPocketId:
      input.transactionType === "transfer" ? input.toPocketId ?? null : null,
    amountMinorUnits: input.amountMinorUnits,
    currencyCode: account.currencyCode,
    name: input.name ?? null,
    note: input.note ?? null,
    frequency: input.frequency,
    intervalCount: input.intervalCount,
    startsAt: input.startsAt,
    timeZone: input.timeZone,
    endMode: input.endMode,
    maxOccurrences: input.maxOccurrences ?? null,
    endsOn: input.endsOn ?? null,
    weekendPolicy,
    autoPost: input.autoPost,
    anchorOccurrenceNumber,
    nextOccurrenceNumber,
    nextNominalAt,
    nextEffectiveAt,
    subscriptionId: input.subscriptionId ?? existing?.subscriptionId ?? null,
    updatedAt: now,
  };

  if (existing) {
    updateScheduledTransactionRecord(existing.id, values, context);
    const saved = findScheduledTransaction(existing.id, context)!;
    syncUnprocessedOccurrencesAfterSave(
      saved,
      {
        ...input,
        weekendPolicy,
        anchorOccurrenceNumber: saved.anchorOccurrenceNumber,
      },
      recurrenceChanged,
      now,
      context,
    );
    return saved;
  }

  return insertScheduledTransaction(
    { ...values, createdAt: now },
    context,
  );
}

function didScheduleRecurrenceChange(
  existing: ScheduledTransaction,
  input: SaveScheduledTransactionInput,
  weekendPolicy: SaveScheduledTransactionInput["weekendPolicy"],
): boolean {
  if (existing.frequency !== input.frequency) return true;
  if (existing.intervalCount !== input.intervalCount) return true;
  if (existing.startsAt.getTime() !== input.startsAt.getTime()) return true;
  if (existing.timeZone !== input.timeZone) return true;
  if (existing.endMode !== input.endMode) return true;

  const maxOccurrences =
    input.frequency !== "once" && input.endMode === "after_count"
      ? input.maxOccurrences ?? null
      : null;
  if (existing.maxOccurrences !== maxOccurrences) return true;

  const endsOn =
    input.frequency !== "once" && input.endMode === "on_date"
      ? input.endsOn ?? null
      : null;
  if (existing.endsOn !== endsOn) return true;

  const existingWeekendPolicy =
    existing.frequency === "once" ? "exact" : existing.weekendPolicy;
  const inputWeekendPolicy =
    input.frequency === "once" ? "exact" : weekendPolicy;
  return existingWeekendPolicy !== inputWeekendPolicy;
}

function syncUnprocessedOccurrencesAfterSave(
  schedule: ScheduledTransaction,
  recurrenceRule: SaveScheduledTransactionInput & {
    weekendPolicy: NonNullable<SaveScheduledTransactionInput["weekendPolicy"]>;
    anchorOccurrenceNumber: number;
  },
  recurrenceChanged: boolean,
  now: Date,
  context: DbContext,
): void {
  const templateSnapshot = serializeScheduleTemplateSnapshot(schedule);
  for (const occurrence of listUnprocessedScheduleOccurrences(
    schedule.id,
    context,
  )) {
    const updates: {
      templateSnapshot: string;
      updatedAt: Date;
      effectiveDueAt?: Date | null;
    } = { templateSnapshot, updatedAt: now };

    if (recurrenceChanged) {
      const recalculated = calculateScheduleOccurrence(
        recurrenceRule,
        occurrence.sequenceNumber,
      );
      if (
        recalculated &&
        recalculated.nominalAt.getTime() === occurrence.nominalDueAt.getTime()
      ) {
        updates.effectiveDueAt = recalculated.effectiveAt;
      }
    }

    updateScheduleOccurrenceRecord(occurrence.id, updates, context);
  }
}

