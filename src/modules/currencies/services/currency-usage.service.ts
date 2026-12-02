import { db, type DbContext } from "@/infrastructure/database/client";
import {
  countAccountsByCurrencyCode,
  getAccountCurrencyCodes,
} from "@/modules/accounts";
import {
  countBudgetsByCurrencyCode,
  getBudgetCurrencyCodes,
} from "@/modules/budgets";
import {
  countGoalsByCurrencyCode,
  getGoalCurrencyCodes,
} from "@/modules/goals";
import {
  countScheduledTransactionsByCurrencyCode,
  getScheduledTransactionCurrencyCodes,
} from "@/modules/scheduled-transactions";
import {
  countSubscriptionsByCurrencyCode,
  getSubscriptionCurrencyCodes,
} from "@/modules/subscriptions";
import {
  countTransactionPresetsByCurrencyCode,
  countTransactionsByCurrencyCode,
  getTransactionCurrencyCodes,
  getTransactionPresetCurrencyCodes,
} from "@/modules/transactions";
import {
  countExchangeRatesByCurrencyCode,
  getDefaultCurrencySettingCode,
} from "../repositories/currency-usage.repository";
import type {
  CurrencyUsageReason,
  CurrencyUsageReasonKind,
} from "../types/currency.types";

/**
 * Durable-money reference kinds that lock currency decimal-place edits and deletion.
 * Conversion-rate rows alone remain non-locking (cleaned up atomically on delete).
 */
const LOCKING_USAGE_REASON_KINDS: ReadonlySet<CurrencyUsageReasonKind> =
  new Set([
    "accounts",
    "goals",
    "transactions",
    "budgets",
    "subscriptions",
    "transaction_presets",
    "scheduled_transactions",
    "default_currency",
  ]);

export function getCurrencyUsageReasons(
  code: string,
  context: DbContext = db,
): CurrencyUsageReason[] {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return [];

  const reasons: CurrencyUsageReason[] = [];

  const accountCount = countAccountsByCurrencyCode(normalized, context);
  if (accountCount > 0) {
    reasons.push({ kind: "accounts", count: accountCount });
  }

  const goalCount = countGoalsByCurrencyCode(normalized, context);
  if (goalCount > 0) {
    reasons.push({ kind: "goals", count: goalCount });
  }

  const transactionCount = countTransactionsByCurrencyCode(normalized, context);
  if (transactionCount > 0) {
    reasons.push({ kind: "transactions", count: transactionCount });
  }

  const budgetCount = countBudgetsByCurrencyCode(normalized, context);
  if (budgetCount > 0) {
    reasons.push({ kind: "budgets", count: budgetCount });
  }

  const subscriptionCount = countSubscriptionsByCurrencyCode(
    normalized,
    context,
  );
  if (subscriptionCount > 0) {
    reasons.push({ kind: "subscriptions", count: subscriptionCount });
  }

  const presetCount = countTransactionPresetsByCurrencyCode(
    normalized,
    context,
  );
  if (presetCount > 0) {
    reasons.push({ kind: "transaction_presets", count: presetCount });
  }

  const scheduleCount = countScheduledTransactionsByCurrencyCode(
    normalized,
    context,
  );
  if (scheduleCount > 0) {
    reasons.push({ kind: "scheduled_transactions", count: scheduleCount });
  }

  const rateCount = countExchangeRatesByCurrencyCode(normalized, context);
  if (rateCount > 0) {
    reasons.push({ kind: "exchange_rates", count: rateCount });
  }

  const defaultCurrency = getDefaultCurrencySettingCode(context);
  if (defaultCurrency === normalized) {
    reasons.push({ kind: "default_currency", count: 1 });
  }

  return reasons;
}

/** Durable financial references or app default — excludes conversion-rate rows alone. */
export function isCurrencyReferencedInLedger(
  code: string,
  context: DbContext = db,
): boolean {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return false;
  const reasons = getCurrencyUsageReasons(normalized, context);
  return reasons.some((reason) => LOCKING_USAGE_REASON_KINDS.has(reason.kind));
}

/** Alias for durable financial references or app default — excludes conversion-rate rows alone. */
export function isCurrencyInUse(
  code: string,
  context: DbContext = db,
): boolean {
  return isCurrencyReferencedInLedger(code, context);
}

/**
 * Batched O(1)-statement lookup of all currency codes locked by durable financial
 * records or the app default currency (excludes conversion-rate rows alone).
 */
export function listReferencedCurrencyCodes(
  context: DbContext = db,
): Set<string> {
  const referenced = new Set<string>();

  const domainSets = [
    getAccountCurrencyCodes(context),
    getGoalCurrencyCodes(context),
    getTransactionCurrencyCodes(context),
    getBudgetCurrencyCodes(context),
    getSubscriptionCurrencyCodes(context),
    getTransactionPresetCurrencyCodes(context),
    getScheduledTransactionCurrencyCodes(context),
  ];

  for (const set of domainSets) {
    for (const code of set) {
      referenced.add(code);
    }
  }

  const defaultCurrency = getDefaultCurrencySettingCode(context);
  if (defaultCurrency) {
    referenced.add(defaultCurrency);
  }

  return referenced;
}
