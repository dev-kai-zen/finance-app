import type { SupportedLocale } from "@/infrastructure/localization";

export type WidgetActionType =
  | "WIDGET_ADDED"
  | "WIDGET_UPDATE"
  | "WIDGET_RESIZED"
  | "WIDGET_DELETED"
  | "WIDGET_CLICK";

export interface WidgetRouteParams {
  action?: "new";
  type?: "expense" | "income" | "transfer";
  source?: "widget";
}

export type WidgetSnapshotSource = "live" | "cached" | "unavailable";

export type WidgetWorkspaceScope = "sample" | "personal";

export interface FinancialWidgetSnapshot {
  monthLabel: string;
  inflowMinorUnits: number;
  inflowFormatted: string;
  outflowMinorUnits: number;
  outflowFormatted: string;
  netSavingsMinorUnits: number;
  netSavingsFormatted: string;
  savingsRatePercentage: number;
  netWorthMinorUnits: number;
  netWorthFormatted: string;
  totalAssetsMinorUnits: number;
  totalAssetsFormatted: string;
  totalLiabilitiesMinorUnits: number;
  totalLiabilitiesFormatted: string;
  netWorthChangePercentage: number | null;
  budgetTotalMinorUnits: number;
  budgetTotalFormatted: string;
  budgetSpentMinorUnits: number;
  budgetSpentFormatted: string;
  budgetRemainingMinorUnits: number;
  budgetRemainingFormatted: string;
  budgetPercentage: number;
  hasActiveBudgets: boolean;
  isBudgetExceeded: boolean;
  hasExceededCategory?: boolean;
  exceededCategoryCount?: number;
  currencyCode: string;
  locale?: SupportedLocale;
  isPrivacyMasked?: boolean;
  isPro?: boolean;
  updatedAt: number;
  snapshotVersion?: number;
  source?: WidgetSnapshotSource;
  workspaceScope?: WidgetWorkspaceScope;
}

