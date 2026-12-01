import React from "react";
import { Platform } from "react-native";
import { getWidgetInfo, requestWidgetUpdate } from "react-native-android-widget";
import { db, type DbContext } from "@/infrastructure/database/client";
import {
  formatMonthYearForLocale,
  getEffectiveAppLocale,
  type SupportedLocale,
} from "@/infrastructure/localization";
import { getDashboardSummary, getMonthlyCashflow } from "@/modules/dashboard";
import { getBudgetsSummary } from "@/modules/budgets";
import { getCurrencyPreferences } from "@/modules/currencies";
import { isSampleWorkspace } from "@/modules/onboarding";
import { getCurrentProStatus } from "@/modules/pro";
import { formatCurrency, DEFAULT_BASE_CURRENCY } from "@/utils/currency";
import type {
  FinancialWidgetSnapshot,
  WidgetWorkspaceScope,
} from "../types/widget.types";
import {
  DEFAULT_WIDGET_SNAPSHOT,
  DUAL_ACTION_WIDGET_NAME,
  MAX_WIDGET_CACHE_AGE_MS,
  MONTHLY_BUDGET_WIDGET_NAME,
  MONTHLY_CASHFLOW_WIDGET_NAME,
  NET_WORTH_WIDGET_NAME,
  QUICK_EXPENSE_WIDGET_NAME,
  QUICK_INCOME_WIDGET_NAME,
  QUICK_TRANSFER_WIDGET_NAME,
  TRIPLE_ACTION_WIDGET_NAME,
  WIDGET_CACHE_FUTURE_SKEW_MS,
  WIDGET_SNAPSHOT_VERSION,
} from "../constants/widget.constants";
import {
  readCachedWidgetSnapshotRaw,
  saveCachedWidgetSnapshotRaw,
} from "../repositories/widget-snapshot.repository";
import { DualActionWidget } from "../components/dual-action-widget";
import { MonthlyCashflowWidget } from "../components/monthly-cashflow-widget";
import { NetWorthWidget } from "../components/net-worth-widget";
import { MonthlyBudgetWidget } from "../components/monthly-budget-widget";
import { QuickExpenseWidget } from "../components/quick-expense-widget";
import { QuickIncomeWidget } from "../components/quick-income-widget";
import { QuickTransferWidget } from "../components/quick-transfer-widget";
import { TripleActionWidget } from "../components/triple-action-widget";

export { DEFAULT_WIDGET_SNAPSHOT };

const REQUIRED_STRING_FIELDS = [
  "monthLabel",
  "inflowFormatted",
  "outflowFormatted",
  "netSavingsFormatted",
  "netWorthFormatted",
  "totalAssetsFormatted",
  "totalLiabilitiesFormatted",
  "budgetTotalFormatted",
  "budgetSpentFormatted",
  "budgetRemainingFormatted",
  "currencyCode",
] as const;

const REQUIRED_NUMBER_FIELDS = [
  "inflowMinorUnits",
  "outflowMinorUnits",
  "netSavingsMinorUnits",
  "savingsRatePercentage",
  "netWorthMinorUnits",
  "totalAssetsMinorUnits",
  "totalLiabilitiesMinorUnits",
  "budgetTotalMinorUnits",
  "budgetSpentMinorUnits",
  "budgetRemainingMinorUnits",
  "budgetPercentage",
  "updatedAt",
] as const;

const REQUIRED_BOOLEAN_FIELDS = [
  "hasActiveBudgets",
  "isBudgetExceeded",
] as const;

function readCurrentProEntitlement(): boolean {
  try {
    return Boolean(getCurrentProStatus()?.isPro);
  } catch {
    return false;
  }
}

function readExpectedCurrencySafely(context: DbContext): string | null {
  try {
    const code = getCurrencyPreferences(context)?.defaultCurrency;
    return typeof code === "string" && code.length > 0 ? code : null;
  } catch {
    return null;
  }
}

function readWorkspaceScopeSafely(
  context: DbContext,
): WidgetWorkspaceScope | null {
  try {
    return isSampleWorkspace(context) ? "sample" : "personal";
  } catch {
    return null;
  }
}

function readEffectiveLocaleSafely(context: DbContext): SupportedLocale {
  try {
    return getEffectiveAppLocale(context);
  } catch {
    return "en";
  }
}

function readPrivacyModeSafely(context: DbContext): boolean {
  try {
    const settingsModule = require("@/modules/settings") as typeof import("@/modules/settings");
    return Boolean(settingsModule.getPrivacyModeSetting(context));
  } catch {
    return false;
  }
}

function buildLockedSnapshot(
  nowMs: number,
  locale: SupportedLocale,
): FinancialWidgetSnapshot {
  return {
    ...DEFAULT_WIDGET_SNAPSHOT,
    locale,
    isPro: false,
    source: "unavailable",
    snapshotVersion: WIDGET_SNAPSHOT_VERSION,
    updatedAt: nowMs,
  };
}

function buildUnavailableSnapshot(
  currencyCode: string,
  workspaceScope: WidgetWorkspaceScope | null,
  locale: SupportedLocale,
): FinancialWidgetSnapshot {
  return {
    ...DEFAULT_WIDGET_SNAPSHOT,
    currencyCode,
    locale,
    isPro: true,
    source: "unavailable",
    snapshotVersion: WIDGET_SNAPSHOT_VERSION,
    workspaceScope: workspaceScope ?? undefined,
    updatedAt: 0,
  };
}

export interface ValidateCachedWidgetSnapshotOptions {
  currentIsPro: boolean;
  expectedCurrency: string | null;
  expectedWorkspaceScope?: WidgetWorkspaceScope | null;
  expectedLocale?: SupportedLocale;
  currentIsPrivacyMasked?: boolean;
  nowMs?: number;
  maxAgeMs?: number;
}

/**
 * Pure validator for cached widget snapshots.
 * Enforces fail-closed Pro entitlement, full schema shape, freshness bounds,
 * currency consistency, and workspace provenance before reusing cached output.
 */
export function validateCachedWidgetSnapshot(
  raw: unknown,
  options: ValidateCachedWidgetSnapshotOptions,
): FinancialWidgetSnapshot | null {
  if (!options.currentIsPro) {
    return null;
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }

  const candidate = raw as Record<string, unknown>;

  for (const field of REQUIRED_STRING_FIELDS) {
    const value = candidate[field];
    if (typeof value !== "string" || value.trim().length === 0) {
      return null;
    }
  }

  for (const field of REQUIRED_NUMBER_FIELDS) {
    const value = candidate[field];
    if (typeof value !== "number" || !Number.isFinite(value)) {
      return null;
    }
  }

  for (const field of REQUIRED_BOOLEAN_FIELDS) {
    if (typeof candidate[field] !== "boolean") {
      return null;
    }
  }

  const changePct = candidate.netWorthChangePercentage;
  if (
    changePct !== null &&
    changePct !== undefined &&
    (typeof changePct !== "number" || !Number.isFinite(changePct))
  ) {
    return null;
  }

  if (
    candidate.snapshotVersion !== undefined &&
    candidate.snapshotVersion !== WIDGET_SNAPSHOT_VERSION
  ) {
    return null;
  }

  const nowMs = options.nowMs ?? Date.now();
  const maxAgeMs = options.maxAgeMs ?? MAX_WIDGET_CACHE_AGE_MS;
  const updatedAt = candidate.updatedAt as number;

  if (
    updatedAt <= 0 ||
    updatedAt > nowMs + WIDGET_CACHE_FUTURE_SKEW_MS ||
    nowMs - updatedAt > maxAgeMs
  ) {
    return null;
  }

  const cachedCurrency = candidate.currencyCode as string;
  if (options.expectedCurrency && cachedCurrency !== options.expectedCurrency) {
    return null;
  }

  const cachedWorkspace = candidate.workspaceScope;
  if (
    cachedWorkspace !== undefined &&
    cachedWorkspace !== "sample" &&
    cachedWorkspace !== "personal"
  ) {
    return null;
  }
  if (
    options.expectedWorkspaceScope &&
    cachedWorkspace &&
    cachedWorkspace !== options.expectedWorkspaceScope
  ) {
    return null;
  }

  const resolvedLocale: SupportedLocale | undefined =
    options.expectedLocale ??
    (candidate.locale === "en" ||
    candidate.locale === "fil" ||
    candidate.locale === "es"
      ? candidate.locale
      : undefined);

  const monthLabel = resolvedLocale
    ? formatMonthYearForLocale(new Date(updatedAt), resolvedLocale)
    : (candidate.monthLabel as string);

  return {
    monthLabel,
    inflowMinorUnits: candidate.inflowMinorUnits as number,
    inflowFormatted: candidate.inflowFormatted as string,
    outflowMinorUnits: candidate.outflowMinorUnits as number,
    outflowFormatted: candidate.outflowFormatted as string,
    netSavingsMinorUnits: candidate.netSavingsMinorUnits as number,
    netSavingsFormatted: candidate.netSavingsFormatted as string,
    savingsRatePercentage: candidate.savingsRatePercentage as number,
    netWorthMinorUnits: candidate.netWorthMinorUnits as number,
    netWorthFormatted: candidate.netWorthFormatted as string,
    totalAssetsMinorUnits: candidate.totalAssetsMinorUnits as number,
    totalAssetsFormatted: candidate.totalAssetsFormatted as string,
    totalLiabilitiesMinorUnits: candidate.totalLiabilitiesMinorUnits as number,
    totalLiabilitiesFormatted: candidate.totalLiabilitiesFormatted as string,
    netWorthChangePercentage:
      changePct === undefined ? null : (changePct as number | null),
    budgetTotalMinorUnits: candidate.budgetTotalMinorUnits as number,
    budgetTotalFormatted: candidate.budgetTotalFormatted as string,
    budgetSpentMinorUnits: candidate.budgetSpentMinorUnits as number,
    budgetSpentFormatted: candidate.budgetSpentFormatted as string,
    budgetRemainingMinorUnits: candidate.budgetRemainingMinorUnits as number,
    budgetRemainingFormatted: candidate.budgetRemainingFormatted as string,
    budgetPercentage: candidate.budgetPercentage as number,
    hasActiveBudgets: candidate.hasActiveBudgets as boolean,
    isBudgetExceeded: candidate.isBudgetExceeded as boolean,
    hasExceededCategory:
      typeof candidate.hasExceededCategory === "boolean"
        ? candidate.hasExceededCategory
        : false,
    exceededCategoryCount:
      typeof candidate.exceededCategoryCount === "number" &&
      Number.isFinite(candidate.exceededCategoryCount)
        ? candidate.exceededCategoryCount
        : 0,
    currencyCode: cachedCurrency,
    locale: resolvedLocale,
    isPrivacyMasked:
      options.currentIsPrivacyMasked ??
      (typeof candidate.isPrivacyMasked === "boolean"
        ? candidate.isPrivacyMasked
        : false),
    isPro: true,
    updatedAt,
    snapshotVersion: WIDGET_SNAPSHOT_VERSION,
    source: "cached",
    workspaceScope:
      (cachedWorkspace as WidgetWorkspaceScope | undefined) ??
      options.expectedWorkspaceScope ??
      undefined,
  };
}

/**
 * Retrieves the current financial snapshot for widgets.
 * Applies current Pro entitlement fail-closed before reading financial data or cache.
 * Falls back to a validated, freshness-checked cached snapshot or explicit unavailable state.
 */
export function getFinancialSnapshot(
  context: DbContext = db,
  now = new Date(),
): FinancialWidgetSnapshot {
  return computeAndSaveFinancialSnapshot(context, now);
}

/**
 * Computes live totals from dashboard/currencies modules, saves to settings, and returns the snapshot.
 */
export function computeAndSaveFinancialSnapshot(
  context: DbContext = db,
  now = new Date(),
): FinancialWidgetSnapshot {
  const nowMs = now.getTime();
  const effectiveLocale = readEffectiveLocaleSafely(context);

  // Enforce current entitlement independently of financial reads (fail-closed)
  // and skip financial SQLite computation altogether for non-Pro users.
  const currentIsPro = readCurrentProEntitlement();
  if (!currentIsPro) {
    return buildLockedSnapshot(nowMs, effectiveLocale);
  }

  const expectedCurrency = readExpectedCurrencySafely(context);
  const workspaceScope = readWorkspaceScopeSafely(context);
  const isPrivacyMasked = readPrivacyModeSafely(context);

  try {
    const homeCurrency = expectedCurrency ?? DEFAULT_BASE_CURRENCY;
    const summary = getDashboardSummary(context, now, {
      includeRecentTransactions: false,
      includeCategoryBreakdown: false,
      includeNetWorthHistory: false,
      includeNetWorthTrend: true,
    });
    const cashflow = summary.monthlyCashflow ?? getMonthlyCashflow(context);

    const inflow = cashflow.totalInflowMinorUnits;
    const outflow = cashflow.totalOutflowMinorUnits;
    const netSavings = cashflow.netSavingsMinorUnits;
    const netWorth = summary.netWorthMinorUnits;
    const totalAssets = summary.totalAssetsMinorUnits;
    const totalLiabilities = Math.abs(summary.totalLiabilitiesMinorUnits);

    const budgetSummary = getBudgetsSummary(now, context);
    const hasActiveBudgets = budgetSummary.activeCount > 0;
    const isBudgetExceeded = budgetSummary.totalRemainingCents < 0;
    const hasExceededCategory = budgetSummary.exceededCount > 0;
    const exceededCategoryCount = budgetSummary.exceededCount;
    const budgetTotal = budgetSummary.totalBudgetedCents;
    const budgetSpent = budgetSummary.totalSpentCents;
    const budgetRemaining = Math.abs(budgetSummary.totalRemainingCents);
    const budgetPercentage = budgetSummary.overallPercentage;

    const snapshot: FinancialWidgetSnapshot = {
      monthLabel: formatMonthYearForLocale(now, effectiveLocale),
      inflowMinorUnits: inflow,
      inflowFormatted: formatCurrency(inflow, homeCurrency, false),
      outflowMinorUnits: outflow,
      outflowFormatted: formatCurrency(outflow, homeCurrency, false),
      netSavingsMinorUnits: netSavings,
      netSavingsFormatted: formatCurrency(netSavings, homeCurrency, true),
      savingsRatePercentage: cashflow.savingsRatePercentage,
      netWorthMinorUnits: netWorth,
      netWorthFormatted: formatCurrency(netWorth, homeCurrency, false),
      totalAssetsMinorUnits: totalAssets,
      totalAssetsFormatted: formatCurrency(totalAssets, homeCurrency, false),
      totalLiabilitiesMinorUnits: totalLiabilities,
      totalLiabilitiesFormatted: formatCurrency(totalLiabilities, homeCurrency, false),
      netWorthChangePercentage: summary.netWorthChangePercentage,
      budgetTotalMinorUnits: budgetTotal,
      budgetTotalFormatted: formatCurrency(budgetTotal, homeCurrency, false),
      budgetSpentMinorUnits: budgetSpent,
      budgetSpentFormatted: formatCurrency(budgetSpent, homeCurrency, false),
      budgetRemainingMinorUnits: budgetRemaining,
      budgetRemainingFormatted: formatCurrency(budgetRemaining, homeCurrency, false),
      budgetPercentage,
      hasActiveBudgets,
      isBudgetExceeded,
      hasExceededCategory,
      exceededCategoryCount,
      currencyCode: homeCurrency,
      locale: effectiveLocale,
      isPrivacyMasked,
      isPro: true,
      updatedAt: nowMs,
      snapshotVersion: WIDGET_SNAPSHOT_VERSION,
      source: "live",
      workspaceScope: workspaceScope ?? undefined,
    };

    try {
      saveCachedWidgetSnapshotRaw(JSON.stringify(snapshot), context, now);
    } catch {
      // Ignored if table is temporarily locked
    }

    return snapshot;
  } catch {
    try {
      const rawValue = readCachedWidgetSnapshotRaw(context);
      if (rawValue) {
        const parsed: unknown = JSON.parse(rawValue);
        const validated = validateCachedWidgetSnapshot(parsed, {
          currentIsPro,
          expectedCurrency,
          expectedWorkspaceScope: workspaceScope,
          expectedLocale: effectiveLocale,
          currentIsPrivacyMasked: isPrivacyMasked,
          nowMs,
        });
        if (validated) {
          return validated;
        }
      }
    } catch {
      // Ignored if settings table is inaccessible or JSON is corrupt
    }

    return buildUnavailableSnapshot(
      expectedCurrency ?? DEFAULT_BASE_CURRENCY,
      workspaceScope,
      effectiveLocale,
    );
  }
}

/**
 * Triggers an immediate re-render of pinned financial widgets on the home screen.
 */
export async function updateDataWidgets(): Promise<void> {
  if (Platform.OS !== "android") {
    return;
  }

  try {
    const [cashflowWidgets, netWorthWidgets, budgetWidgets] = await Promise.all([
      getWidgetInfo(MONTHLY_CASHFLOW_WIDGET_NAME).catch(() => []),
      getWidgetInfo(NET_WORTH_WIDGET_NAME).catch(() => []),
      getWidgetInfo(MONTHLY_BUDGET_WIDGET_NAME).catch(() => []),
    ]);

    const hasActiveWidgets =
      cashflowWidgets.length > 0 ||
      netWorthWidgets.length > 0 ||
      budgetWidgets.length > 0;

    if (!hasActiveWidgets) {
      return;
    }

    const snapshot = computeAndSaveFinancialSnapshot();
    const updates: Promise<unknown>[] = [];
    if (cashflowWidgets.length > 0) {
      updates.push(
        requestWidgetUpdate({
          widgetName: MONTHLY_CASHFLOW_WIDGET_NAME,
          renderWidget: () => <MonthlyCashflowWidget snapshot={snapshot} />,
        }),
      );
    }
    if (netWorthWidgets.length > 0) {
      updates.push(
        requestWidgetUpdate({
          widgetName: NET_WORTH_WIDGET_NAME,
          renderWidget: () => <NetWorthWidget snapshot={snapshot} />,
        }),
      );
    }
    if (budgetWidgets.length > 0) {
      updates.push(
        requestWidgetUpdate({
          widgetName: MONTHLY_BUDGET_WIDGET_NAME,
          renderWidget: () => <MonthlyBudgetWidget snapshot={snapshot} />,
        }),
      );
    }

    await Promise.allSettled(updates);
  } catch {
    // Graceful error handling for missing widgets
  }
}

/**
 * Repaints pinned quick-action launcher widgets in the active app locale.
 */
export async function updatePinnedActionWidgets(): Promise<void> {
  if (Platform.OS !== "android") {
    return;
  }

  try {
    const [
      quickExpenseWidgets,
      quickIncomeWidgets,
      quickTransferWidgets,
      dualActionWidgets,
      tripleActionWidgets,
    ] = await Promise.all([
      getWidgetInfo(QUICK_EXPENSE_WIDGET_NAME).catch(() => []),
      getWidgetInfo(QUICK_INCOME_WIDGET_NAME).catch(() => []),
      getWidgetInfo(QUICK_TRANSFER_WIDGET_NAME).catch(() => []),
      getWidgetInfo(DUAL_ACTION_WIDGET_NAME).catch(() => []),
      getWidgetInfo(TRIPLE_ACTION_WIDGET_NAME).catch(() => []),
    ]);

    const hasActiveActionWidgets =
      quickExpenseWidgets.length > 0 ||
      quickIncomeWidgets.length > 0 ||
      quickTransferWidgets.length > 0 ||
      dualActionWidgets.length > 0 ||
      tripleActionWidgets.length > 0;

    if (!hasActiveActionWidgets) {
      return;
    }

    const locale = readEffectiveLocaleSafely(db);
    const updates: Promise<unknown>[] = [];

    if (quickExpenseWidgets.length > 0) {
      updates.push(
        requestWidgetUpdate({
          widgetName: QUICK_EXPENSE_WIDGET_NAME,
          renderWidget: () => <QuickExpenseWidget locale={locale} />,
        }),
      );
    }
    if (quickIncomeWidgets.length > 0) {
      updates.push(
        requestWidgetUpdate({
          widgetName: QUICK_INCOME_WIDGET_NAME,
          renderWidget: () => <QuickIncomeWidget locale={locale} />,
        }),
      );
    }
    if (quickTransferWidgets.length > 0) {
      updates.push(
        requestWidgetUpdate({
          widgetName: QUICK_TRANSFER_WIDGET_NAME,
          renderWidget: () => <QuickTransferWidget locale={locale} />,
        }),
      );
    }
    if (dualActionWidgets.length > 0) {
      updates.push(
        requestWidgetUpdate({
          widgetName: DUAL_ACTION_WIDGET_NAME,
          renderWidget: () => <DualActionWidget locale={locale} />,
        }),
      );
    }
    if (tripleActionWidgets.length > 0) {
      updates.push(
        requestWidgetUpdate({
          widgetName: TRIPLE_ACTION_WIDGET_NAME,
          renderWidget: () => <TripleActionWidget locale={locale} />,
        }),
      );
    }

    await Promise.allSettled(updates);
  } catch {
    // Graceful error handling for missing widgets
  }
}

/**
 * Triggers an immediate re-render of all pinned financial and quick-action widgets.
 */
export async function updateAllWidgets(): Promise<void> {
  if (Platform.OS !== "android") {
    return;
  }
  await Promise.allSettled([updateDataWidgets(), updatePinnedActionWidgets()]);
}
