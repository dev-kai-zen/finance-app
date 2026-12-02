import type { CurrencyUsageReason } from "../types/currency.types";

type UsageTranslator = (
  key: string,
  params?: Record<string, string | number>,
) => string;

export function formatCurrencyUsageMessage(
  code: string,
  reasons: CurrencyUsageReason[],
  t: UsageTranslator,
): string {
  const displayReasons = reasons.filter((reason) => reason.kind !== "exchange_rates");

  if (displayReasons.length === 0) {
    return t("currency.usageModalEmpty", { code });
  }

  const lines = displayReasons.map((reason) => {
    switch (reason.kind) {
      case "accounts":
        return t("currency.usageReasonAccounts", { count: reason.count });
      case "goals":
        return t("currency.usageReasonGoals", { count: reason.count });
      case "transactions":
        return t("currency.usageReasonTransactions", { count: reason.count });
      case "budgets":
        return t("currency.usageReasonBudgets", { count: reason.count });
      case "subscriptions":
        return t("currency.usageReasonSubscriptions", { count: reason.count });
      case "transaction_presets":
        return t("currency.usageReasonTransactionPresets", {
          count: reason.count,
        });
      case "scheduled_transactions":
        return t("currency.usageReasonScheduledTransactions", {
          count: reason.count,
        });
      case "default_currency":
        return t("currency.usageReasonDefault");
      default:
        return "";
    }
  });

  return [t("currency.usageModalIntro", { code }), "", ...lines.map((line) => `• ${line}`)].join(
    "\n",
  );
}
