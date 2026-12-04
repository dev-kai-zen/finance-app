import { db, type DbContext } from "@/infrastructure/database/client";
import { findRecentDuplicateTransactions } from "../repositories/transactions.repository";
import type { TransactionType } from "../types/transaction.types";

export interface DuplicateCheckInput {
  amountMinorUnits: number;
  signedAmountMinorUnits?: number | null;
  name?: string | null;
  hoursLookback?: number;
  accountId?: string | null;
  currencyCode?: string | null;
  type?: TransactionType | null;
}

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  duplicateCount: number;
  lastOccurredAt: Date | null;
}

/**
 * Checks if a transaction with the same amount and merchant name
 * was recently recorded within the specified lookback window (default: 24h).
 */
export function findRecentDuplicateTransaction(
  input: DuplicateCheckInput,
  context: DbContext = db,
): DuplicateCheckResult {
  const hours = input.hoursLookback ?? 24;
  const sinceDate = new Date(Date.now() - hours * 60 * 60 * 1000);
  const targetAmount = Math.abs(input.amountMinorUnits);
  const cleanName = input.name?.trim().toLowerCase();
  const signedAmountMinorUnits =
    typeof input.signedAmountMinorUnits === "number" &&
    Number.isFinite(input.signedAmountMinorUnits)
      ? input.signedAmountMinorUnits
      : input.type === "expense"
        ? -targetAmount
        : input.type === "income"
          ? targetAmount
          : null;

  const rows = findRecentDuplicateTransactions(
    targetAmount,
    sinceDate,
    cleanName,
    5,
    context,
    {
      accountId: input.accountId ?? null,
      currencyCode: input.currencyCode ?? null,
      type: input.type ?? null,
      signedAmountMinorUnits,
    },
  );

  return {
    isDuplicate: rows.length > 0,
    duplicateCount: rows.length,
    lastOccurredAt: rows[0]?.occurredAt ?? null,
  };
}
