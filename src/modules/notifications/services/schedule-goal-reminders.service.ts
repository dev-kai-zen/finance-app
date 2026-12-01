import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import type { SupportedLocale } from "@/infrastructure/localization";
import { getGoalsWithProgress } from "@/modules/goals";
import {
  NOTIFICATION_CHANNELS,
  NOTIFICATION_IDENTIFIERS,
} from "../constants/reminder-settings.constants";
import type {
  NotificationPayloadData,
  ReminderSchedulerResult,
} from "../types/notification.types";

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function getGoalDeadlineCopy(
  goalName: string,
  percent: number,
  locale?: SupportedLocale,
) {
  try {
    const localization = require("@/infrastructure/localization") as typeof import("@/infrastructure/localization");
    const effectiveLocale = locale ?? localization.getEffectiveAppLocale();
    return {
      title: localization.translateForLocale(
        effectiveLocale,
        "reminders.notifications.goalDeadlineTitle",
      ),
      body: localization.translateForLocale(
        effectiveLocale,
        "reminders.notifications.goalDeadlineBody",
        { goalName, percent },
      ),
    };
  } catch {
    return {
      title: "Savings Goal Deadline Approaching",
      body: `${goalName} target deadline is in 7 days! You have reached ${percent}% so far.`,
    };
  }
}

export async function cancelGoalReminder(goalId: string): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    const identifier = `${NOTIFICATION_IDENTIFIERS.GOAL_DEADLINE_PREFIX}${goalId}`;
    await Notifications.cancelScheduledNotificationAsync(identifier);
  } catch (error) {
    console.warn("[Notifications] Failed to cancel goal reminder:", error);
  }
}

export async function rescheduleGoalRemindersNow(now = new Date()): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    const { getReminderSettings } = require("../repositories/reminder-settings.repository");
    const settings = getReminderSettings();
    await scheduleGoalReminders(settings.savingsGoalAlertsEnabled, now);
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "message" in error &&
      String(error.message).includes("database is not open")
    ) {
      return;
    }
    console.warn("[Notifications] Failed to reschedule goal reminders:", error);
  }
}

export function invalidateGoalReminders(delayMs = 300): void {
  if (Platform.OS !== "ios" && Platform.OS !== "android") return;

  const { invalidateReminderDomains } = require("./sync-all-reminders.service") as typeof import("./sync-all-reminders.service");
  invalidateReminderDomains(["goals"], delayMs);
}

export async function scheduleGoalReminders(
  enabled: boolean,
  now = new Date(),
  existingScheduled?: readonly Notifications.NotificationRequest[],
  locale?: SupportedLocale,
): Promise<ReminderSchedulerResult> {
  if (Platform.OS === "web") {
    return { ok: true, scheduledCount: 0, cancelledCount: 0, failedCount: 0 };
  }

  let scheduledCount = 0;
  let cancelledCount = 0;
  let failedCount = 0;
  let firstError: string | undefined;

  // Step 1: Build desired reminders BEFORE any OS cancellation so read errors keep prior alarms.
  const desiredById = new Map<string, Notifications.NotificationRequestInput>();

  if (enabled) {
    try {
      const { goals } = getGoalsWithProgress();
      const windowEndMs = now.getTime() + 30 * 24 * 60 * 60 * 1000;

      for (const goal of goals) {
        if (
          goal.status !== "in_progress" ||
          goal.isCompleted ||
          goal.currentAmountMinorUnits >= goal.targetAmountMinorUnits ||
          !goal.targetDate
        ) {
          continue;
        }

        const targetDate = new Date(goal.targetDate);
        const alertDate = new Date(
          targetDate.getFullYear(),
          targetDate.getMonth(),
          targetDate.getDate() - 7,
          9,
          0,
          0,
          0,
        );

        const alertTimeMs = alertDate.getTime();
        if (alertTimeMs <= now.getTime() || alertTimeMs > windowEndMs) {
          continue;
        }

        const identifier = `${NOTIFICATION_IDENTIFIERS.GOAL_DEADLINE_PREFIX}${goal.id}`;
        const copy = getGoalDeadlineCopy(
          goal.name,
          Math.round(goal.progressPercentage),
          locale,
        );
        const data: NotificationPayloadData = {
          type: "goals",
          url: "/goals",
        };

        desiredById.set(identifier, {
          identifier,
          content: {
            title: copy.title,
            body: copy.body,
            sound: true,
            data: data as unknown as Record<string, unknown>,
            categoryIdentifier: "goal",
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: alertDate,
            channelId: NOTIFICATION_CHANNELS.DUE_DATES.id,
          },
        });
      }
    } catch (error) {
      const message = toErrorMessage(error);
      console.warn(
        "[Notifications] Failed to read goals for deadline reminders:",
        error,
      );
      return {
        ok: false,
        scheduledCount: 0,
        cancelledCount: 0,
        failedCount: 1,
        error: message,
      };
    }
  }

  // Step 2: Schedule/upsert desired reminders with per-item error isolation.
  for (const request of desiredById.values()) {
    try {
      await Notifications.scheduleNotificationAsync(request);
      scheduledCount += 1;
    } catch (error) {
      failedCount += 1;
      firstError ??= toErrorMessage(error);
      console.warn("[Notifications] Failed to schedule goal reminder:", error);
    }
  }

  // Step 3: Cancel only obsolete goal deadline reminders not in desiredById.
  let existing: readonly Notifications.NotificationRequest[];
  try {
    existing =
      existingScheduled ??
      (await Notifications.getAllScheduledNotificationsAsync());
  } catch (error) {
    failedCount += 1;
    firstError ??= toErrorMessage(error);
    console.warn("[Notifications] Failed to list goal reminders:", error);
    return {
      ok: false,
      scheduledCount,
      cancelledCount,
      failedCount,
      error: firstError,
    };
  }

  const obsolete = existing.filter(
    (item) =>
      item.identifier.startsWith(NOTIFICATION_IDENTIFIERS.GOAL_DEADLINE_PREFIX) &&
      !desiredById.has(item.identifier),
  );

  for (const item of obsolete) {
    try {
      await Notifications.cancelScheduledNotificationAsync(item.identifier);
      cancelledCount += 1;
    } catch (error) {
      failedCount += 1;
      firstError ??= toErrorMessage(error);
      console.warn(
        "[Notifications] Failed to cancel obsolete goal reminder:",
        error,
      );
    }
  }

  return {
    ok: failedCount === 0,
    scheduledCount,
    cancelledCount,
    failedCount,
    error: firstError,
  };
}
