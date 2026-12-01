import { Platform } from "react-native";
import { formatCurrency } from "@/utils/currency";
import * as Notifications from "expo-notifications";
import type {
  SupportedLocale,
  TranslationKey,
} from "@/infrastructure/localization";
import {
  calculateCategoryBudgetStatus,
  checkBudgetExceeded,
} from "@/modules/budgets";
import { getCreditCardMonitoring } from "@/modules/credit-cards";
import { getGoalsWithProgress } from "@/modules/goals";
import {
  NOTIFICATION_CHANNELS,
  NOTIFICATION_IDENTIFIERS,
} from "../constants/reminder-settings.constants";
import { getReminderSettings } from "../repositories/reminder-settings.repository";
import { checkNotificationPermissions } from "./notification-permissions.service";
import type { NotificationPayloadData } from "../types/notification.types";

const deliveredAlertKeys = new Set<string>();
const inFlightAlertKeys = new Set<string>();

export function resetDeliveredInstantAlertKeys(): void {
  deliveredAlertKeys.clear();
}

try {
  const dbReplacement = require("@/infrastructure/database/database-replacement") as typeof import("@/infrastructure/database/database-replacement");
  dbReplacement.subscribeToDatabaseReplacement(resetDeliveredInstantAlertKeys);
} catch {
  // Safe fallback for isolated unit tests without database-replacement mock
}

function resolveProEntitlementForInstantAlerts(): boolean {
  let proModule: typeof import("@/modules/pro");
  try {
    proModule = require("@/modules/pro") as typeof import("@/modules/pro");
  } catch {
    return true;
  }
  try {
    return Boolean(proModule.getCurrentProStatus()?.isPro);
  } catch {
    return false;
  }
}

function getInstantAlertTrigger(): Notifications.NotificationTriggerInput {
  if (Platform.OS === "android") {
    return {
      channelId: NOTIFICATION_CHANNELS?.DUE_DATES?.id ?? "due-dates-channel",
    };
  }
  return null;
}

async function ensureInstantAlertChannelSafely(
  locale?: SupportedLocale,
): Promise<void> {
  if (Platform.OS !== "android") return;
  try {
    const channelsModule = require("./notification-channels.service") as typeof import("./notification-channels.service");
    await channelsModule.ensureNotificationChannels(locale);
  } catch {
    // Safe fallback for isolated unit tests without channel service mock
  }
}

function resolveInstantAlertTranslator(locale?: SupportedLocale) {
  try {
    const localization = require("@/infrastructure/localization") as typeof import("@/infrastructure/localization");
    const effectiveLocale = locale ?? localization.getEffectiveAppLocale();
    return (
      key: TranslationKey,
      fallback: string,
      options?: Record<string, string | number | boolean | null | undefined>,
    ): string => {
      try {
        return localization.translateForLocale(effectiveLocale, key, options);
      } catch {
        return fallback;
      }
    };
  } catch {
    return (_key: TranslationKey, fallback: string): string => fallback;
  }
}

async function scheduleInstantAlertOnce(
  alertKey: string,
  request: Notifications.NotificationRequestInput,
  failureLabel: string,
  locale?: SupportedLocale,
): Promise<boolean> {
  if (deliveredAlertKeys.has(alertKey) || inFlightAlertKeys.has(alertKey)) {
    return false;
  }

  inFlightAlertKeys.add(alertKey);
  try {
    await ensureInstantAlertChannelSafely(locale);
    await Notifications.scheduleNotificationAsync(request);
    deliveredAlertKeys.add(alertKey);
    return true;
  } catch (error) {
    console.warn(`[Notifications] Failed to schedule ${failureLabel}:`, error);
    return false;
  } finally {
    inFlightAlertKeys.delete(alertKey);
  }
}

export async function checkAndNotifyBudgetThreshold(options: {
  categoryId: string;
  amountMinorUnits?: number;
  occurredAt?: Date;
  locale?: SupportedLocale;
}): Promise<void> {
  if (Platform.OS === "web") return;
  if (!resolveProEntitlementForInstantAlerts()) return;

  try {
    const settings = getReminderSettings();
    if (!settings.budgetThresholdAlertsEnabled) return;

    const hasPermission = await checkNotificationPermissions();
    if (!hasPermission) return;

    const {
      categoryId,
      amountMinorUnits = 0,
      occurredAt = new Date(),
      locale,
    } = options;
    if (!categoryId) return;

    const result = checkBudgetExceeded({
      categoryId,
      amountMinorUnits,
      occurredAt,
    });

    if (!result.hasBudget || !result.isEnabled) {
      return;
    }

    const tr = resolveInstantAlertTranslator(locale);
    const periodLabel =
      result.periodLabel ||
      tr("reminders.notifications.thisMonthFallback", "this month");
    const zeroLimit = result.effectiveBudgetCents === 0;
    if (zeroLimit && (!result.exceeds || !result.notifyOnExceeded)) return;
    const percent = result.effectiveBudgetCents > 0
      ? (result.newSpentCents / result.effectiveBudgetCents) * 100
      : 0;
    const yearMonth = `${occurredAt.getFullYear()}-${occurredAt.getMonth() + 1}`;
    const periodScope =
      result.periodKey ??
      (result.budgetId
        ? `${result.budgetId}-${yearMonth}`
        : `${categoryId}-${yearMonth}`);

    if (zeroLimit || percent >= 100) {
      const alertKey = `${NOTIFICATION_IDENTIFIERS.BUDGET_ALERT_PREFIX}100-${periodScope}`;
      const data: NotificationPayloadData = {
        type: "budgets",
        url: "/budgets",
      };
      const exceededAmount = formatCurrency(
        result.exceededByCents,
        result.budgetCurrencyCode,
        false,
      );

      await scheduleInstantAlertOnce(
        alertKey,
        {
          identifier: alertKey,
          content: {
            title: zeroLimit
              ? tr(
                  "reminders.notifications.budgetExceededTitle",
                  "Budget Exceeded",
                )
              : tr(
                  "reminders.notifications.budgetExceededLimitTitle",
                  "Budget Exceeded (100% Limit)",
                ),
            body: zeroLimit
              ? tr(
                  "reminders.notifications.budgetExceededZeroBody",
                  `You are ${exceededAmount} over your zero-limit ${result.categoryName} budget for ${periodLabel}.`,
                  {
                    amount: exceededAmount,
                    categoryName: result.categoryName,
                    period: periodLabel,
                  },
                )
              : tr(
                  "reminders.notifications.budgetExceededLimitBody",
                  `You have reached 100% of your ${result.categoryName} budget for ${periodLabel}.`,
                  {
                    categoryName: result.categoryName,
                    period: periodLabel,
                  },
                ),
            sound: true,
            data: data as unknown as Record<string, unknown>,
            categoryIdentifier: "budget",
          },
          trigger: getInstantAlertTrigger(),
        },
        "budget exceeded alert",
        locale,
      );
    } else if (percent >= 80) {
      const alertKey = `${NOTIFICATION_IDENTIFIERS.BUDGET_ALERT_PREFIX}80-${periodScope}`;
      const data: NotificationPayloadData = {
        type: "budgets",
        url: "/budgets",
      };
      const roundedPercent = Math.round(percent);

      await scheduleInstantAlertOnce(
        alertKey,
        {
          identifier: alertKey,
          content: {
            title: tr(
              "reminders.notifications.budgetWarningTitle",
              "Budget Warning (80% Limit)",
            ),
            body: tr(
              "reminders.notifications.budgetWarningBody",
              `You have reached ${roundedPercent}% of your ${result.categoryName} budget for ${periodLabel}.`,
              {
                percent: roundedPercent,
                categoryName: result.categoryName,
                period: periodLabel,
              },
            ),
            sound: true,
            data: data as unknown as Record<string, unknown>,
            categoryIdentifier: "budget",
          },
          trigger: getInstantAlertTrigger(),
        },
        "budget warning alert",
        locale,
      );
    }
  } catch (error) {
    console.warn("[Notifications] Failed to check budget threshold:", error);
  }
}

export async function checkAndNotifyCreditLimit(
  targetAccountId?: string,
  locale?: SupportedLocale,
): Promise<void> {
  if (Platform.OS === "web") return;
  if (!resolveProEntitlementForInstantAlerts()) return;

  try {
    const settings = getReminderSettings();
    if (!settings.creditLimitAlertsEnabled) return;

    const hasPermission = await checkNotificationPermissions();
    if (!hasPermission) return;

    const tr = resolveInstantAlertTranslator(locale);
    const monitoring = getCreditCardMonitoring();
    for (const card of monitoring.cards) {
      if (targetAccountId && card.accountId !== targetAccountId) continue;

      const util = card.utilizationPercent;
      const roundedUtil = Math.round(util);
      const data: NotificationPayloadData = {
        type: "credit-cards",
        url: "/credit-cards",
      };

      if (util >= 100) {
        const alertKey = `${NOTIFICATION_IDENTIFIERS.CC_LIMIT_PREFIX}100-${card.accountId}`;
        await scheduleInstantAlertOnce(
          alertKey,
          {
            identifier: alertKey,
            content: {
              title: tr(
                "reminders.notifications.creditLimitReachedTitle",
                "Credit Limit Reached",
              ),
              body: tr(
                "reminders.notifications.creditLimitReachedBody",
                `${card.accountName} is at ${roundedUtil}% utilization, reaching its credit limit.`,
                {
                  cardName: card.accountName,
                  percent: roundedUtil,
                },
              ),
              sound: true,
              data: data as unknown as Record<string, unknown>,
              categoryIdentifier: "credit-limit",
            },
            trigger: getInstantAlertTrigger(),
          },
          "credit limit alert",
          locale,
        );
      } else if (util >= 80) {
        const alertKey = `${NOTIFICATION_IDENTIFIERS.CC_LIMIT_PREFIX}80-${card.accountId}`;
        await scheduleInstantAlertOnce(
          alertKey,
          {
            identifier: alertKey,
            content: {
              title: tr(
                "reminders.notifications.creditUtilizationWarningTitle",
                "High Credit Utilization Warning",
              ),
              body: tr(
                "reminders.notifications.creditUtilizationWarningBody",
                `${card.accountName} is at ${roundedUtil}% credit utilization. Consider making a payment.`,
                {
                  cardName: card.accountName,
                  percent: roundedUtil,
                },
              ),
              sound: true,
              data: data as unknown as Record<string, unknown>,
              categoryIdentifier: "credit-limit",
            },
            trigger: getInstantAlertTrigger(),
          },
          "credit utilization alert",
          locale,
        );
      }
    }
  } catch (error) {
    console.warn("[Notifications] Failed to check credit limit:", error);
  }
}

export async function checkAndNotifyGoalMilestones(
  locale?: SupportedLocale,
): Promise<void> {
  if (Platform.OS === "web") return;
  if (!resolveProEntitlementForInstantAlerts()) return;

  try {
    const settings = getReminderSettings();
    if (!settings.savingsGoalAlertsEnabled) return;

    const hasPermission = await checkNotificationPermissions();
    if (!hasPermission) return;

    const tr = resolveInstantAlertTranslator(locale);
    const { goals } = getGoalsWithProgress();
    for (const goal of goals) {
      if (goal.status !== "in_progress") {
        continue;
      }

      const data: NotificationPayloadData = {
        type: "goals",
        url: "/goals",
      };

      if (goal.progressPercentage >= 100) {
        const alertKey = `${NOTIFICATION_IDENTIFIERS.GOAL_MILESTONE_PREFIX}100-${goal.id}`;
        await scheduleInstantAlertOnce(
          alertKey,
          {
            identifier: alertKey,
            content: {
              title: tr(
                "reminders.notifications.goalAchievedTitle",
                "🎉 Goal Achieved!",
              ),
              body: tr(
                "reminders.notifications.goalAchievedBody",
                `Congratulations! You've reached 100% of your savings goal: ${goal.name}!`,
                { goalName: goal.name },
              ),
              sound: true,
              data: data as unknown as Record<string, unknown>,
              categoryIdentifier: "goal",
            },
            trigger: getInstantAlertTrigger(),
          },
          "goal achieved alert",
          locale,
        );
      } else if (goal.progressPercentage >= 75) {
        const alertKey = `${NOTIFICATION_IDENTIFIERS.GOAL_MILESTONE_PREFIX}75-${goal.id}`;
        await scheduleInstantAlertOnce(
          alertKey,
          {
            identifier: alertKey,
            content: {
              title: tr(
                "reminders.notifications.goal75Title",
                "🎯 Savings Goal: 75% Reached!",
              ),
              body: tr(
                "reminders.notifications.goal75Body",
                `Great job! You have saved 75% of your ${goal.name} goal!`,
                { goalName: goal.name },
              ),
              sound: true,
              data: data as unknown as Record<string, unknown>,
              categoryIdentifier: "goal",
            },
            trigger: getInstantAlertTrigger(),
          },
          "goal 75% milestone alert",
          locale,
        );
      } else if (goal.progressPercentage >= 50) {
        const alertKey = `${NOTIFICATION_IDENTIFIERS.GOAL_MILESTONE_PREFIX}50-${goal.id}`;
        await scheduleInstantAlertOnce(
          alertKey,
          {
            identifier: alertKey,
            content: {
              title: tr(
                "reminders.notifications.goal50Title",
                "🎯 Savings Goal: 50% Reached!",
              ),
              body: tr(
                "reminders.notifications.goal50Body",
                `Halfway there! You've reached 50% of your ${goal.name} goal!`,
                { goalName: goal.name },
              ),
              sound: true,
              data: data as unknown as Record<string, unknown>,
              categoryIdentifier: "goal",
            },
            trigger: getInstantAlertTrigger(),
          },
          "goal 50% milestone alert",
          locale,
        );
      }
    }
  } catch (error) {
    console.warn("[Notifications] Failed to check goal milestones:", error);
  }
}
