import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import type { SupportedLocale } from "@/infrastructure/localization";
import {
  NOTIFICATION_CHANNELS,
  NOTIFICATION_IDENTIFIERS,
} from "../constants/reminder-settings.constants";
import type {
  NotificationPayloadData,
  ReminderSchedulerResult,
} from "../types/notification.types";

function getMonthlySummaryCopy(
  previousMonthDate: Date,
  locale?: SupportedLocale,
) {
  try {
    const localization = require("@/infrastructure/localization") as typeof import("@/infrastructure/localization");
    const effectiveLocale = locale ?? localization.getEffectiveAppLocale();
    const monthName = localization.formatMonthNameForLocale(
      previousMonthDate,
      effectiveLocale,
    );
    return {
      title: localization.translateForLocale(
        effectiveLocale,
        "reminders.notifications.monthlySummaryTitle",
      ),
      body: localization.translateForLocale(
        effectiveLocale,
        "reminders.notifications.monthlySummaryBody",
        { month: monthName },
      ),
    };
  } catch {
    const monthName = previousMonthDate.toLocaleString("en-US", {
      month: "long",
    });
    return {
      title: "Monthly Financial Summary",
      body: `Your ${monthName} Financial Summary is ready. See your savings and top spending categories!`,
    };
  }
}

export async function scheduleMonthlySummary(
  enabled: boolean,
  timeString: string,
  now = new Date(),
  locale?: SupportedLocale,
): Promise<ReminderSchedulerResult> {
  if (Platform.OS === "web") {
    return { ok: true, scheduledCount: 0, cancelledCount: 0, failedCount: 0 };
  }

  try {
    if (!enabled) {
      await Notifications.cancelScheduledNotificationAsync(
        NOTIFICATION_IDENTIFIERS.MONTHLY_SUMMARY,
      );
      return { ok: true, scheduledCount: 0, cancelledCount: 1, failedCount: 0 };
    }

    const parts = timeString.split(":");
    const hour = Number.parseInt(parts[0] || "10", 10);
    const minute = Number.parseInt(parts[1] || "0", 10);

    // Determine the next 1st of the month
    const targetDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      1,
      hour,
      minute,
      0,
      0,
    );

    // If already past 1st of this month at given time, advance to 1st of next month
    if (targetDate.getTime() <= now.getTime()) {
      targetDate.setMonth(targetDate.getMonth() + 1);
    }

    // Compute previous month name for the message in the active app locale
    const previousMonthDate = new Date(
      targetDate.getFullYear(),
      targetDate.getMonth() - 1,
      1,
    );
    const copy = getMonthlySummaryCopy(previousMonthDate, locale);

    const data: NotificationPayloadData = {
      type: "reports",
      url: "/reports",
    };

    // Upsert directly by identifier so scheduling failures keep any prior alarm intact.
    await Notifications.scheduleNotificationAsync({
      identifier: NOTIFICATION_IDENTIFIERS.MONTHLY_SUMMARY,
      content: {
        title: copy.title,
        body: copy.body,
        sound: true,
        data: data as unknown as Record<string, unknown>,
        categoryIdentifier: "summary",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: targetDate,
        channelId: NOTIFICATION_CHANNELS.REMINDERS.id,
      },
    });
    return { ok: true, scheduledCount: 1, cancelledCount: 0, failedCount: 0 };
  } catch (error) {
    console.warn(
      "[Notifications] Failed to schedule monthly summary reminder:",
      error,
    );
    return {
      ok: false,
      scheduledCount: 0,
      cancelledCount: 0,
      failedCount: 1,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
