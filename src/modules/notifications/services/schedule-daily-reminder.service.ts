import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import {
  NOTIFICATION_CHANNELS,
  NOTIFICATION_IDENTIFIERS,
} from "../constants/reminder-settings.constants";
import type {
  NotificationPayloadData,
  ReminderSchedulerResult,
} from "../types/notification.types";

export async function scheduleDailyReminder(
  enabled: boolean,
  timeString: string,
): Promise<ReminderSchedulerResult> {
  if (Platform.OS === "web") {
    return { ok: true, scheduledCount: 0, cancelledCount: 0, failedCount: 0 };
  }

  try {
    if (!enabled) {
      await Notifications.cancelScheduledNotificationAsync(
        NOTIFICATION_IDENTIFIERS.DAILY_REMINDER,
      );
      return { ok: true, scheduledCount: 0, cancelledCount: 1, failedCount: 0 };
    }

    const parts = timeString.split(":");
    const hour = Number.parseInt(parts[0] || "20", 10);
    const minute = Number.parseInt(parts[1] || "0", 10);

    const data: NotificationPayloadData = {
      type: "new-transaction",
    };

    // Upsert directly by identifier so a native scheduling failure preserves
    // any previously scheduled daily reminder instead of wiping it first.
    await Notifications.scheduleNotificationAsync({
      identifier: NOTIFICATION_IDENTIFIERS.DAILY_REMINDER,
      content: {
        title: "Daily Expense Reminder",
        body: "Take a moment to record your transactions and keep your finances up to date.",
        sound: true,
        data: data as unknown as Record<string, unknown>,
        categoryIdentifier: "reminder",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: Number.isNaN(hour) ? 20 : hour,
        minute: Number.isNaN(minute) ? 0 : minute,
        channelId: NOTIFICATION_CHANNELS.REMINDERS.id,
      },
    });
    return { ok: true, scheduledCount: 1, cancelledCount: 0, failedCount: 0 };
  } catch (error) {
    console.warn("[Notifications] Failed to schedule daily reminder:", error);
    return {
      ok: false,
      scheduledCount: 0,
      cancelledCount: 0,
      failedCount: 1,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
