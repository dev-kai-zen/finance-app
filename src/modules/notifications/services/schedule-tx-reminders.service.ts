import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { getCalendarScheduleOccurrences } from "@/modules/scheduled-transactions";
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

export async function cancelScheduledTransactionReminders(
  scheduleId: string,
): Promise<void> {
  if (Platform.OS !== "ios" && Platform.OS !== "android") return;
  try {
    const prefix = `${NOTIFICATION_IDENTIFIERS.SCHED_TX_PREFIX}${scheduleId}_`;
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    const matching = scheduled.filter((item) =>
      item.identifier.startsWith(prefix),
    );
    for (const item of matching) {
      await Notifications.cancelScheduledNotificationAsync(item.identifier);
    }
  } catch (error) {
    console.warn(
      "[Notifications] Failed to cancel scheduled transaction reminders:",
      error,
    );
  }
}

export async function scheduleTxReminders(
  enabled: boolean,
  timeString: string,
  leadDays: number[],
  now = new Date(),
  existingScheduled?: readonly Notifications.NotificationRequest[],
): Promise<ReminderSchedulerResult> {
  if (Platform.OS === "web") {
    return { ok: true, scheduledCount: 0, cancelledCount: 0, failedCount: 0 };
  }

  let scheduledCount = 0;
  let cancelledCount = 0;
  let failedCount = 0;
  let firstError: string | undefined;

  // Step 1: Build desired reminders BEFORE any cancellation so read failures preserve prior alarms.
  const desiredById = new Map<string, Notifications.NotificationRequestInput>();

  if (enabled && leadDays.length > 0) {
    try {
      const parts = timeString.split(":");
      const hour = Number.parseInt(parts[0] || "9", 10);
      const minute = Number.parseInt(parts[1] || "0", 10);

      const windowEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      const occurrences = getCalendarScheduleOccurrences({
        startDate: now,
        endDate: windowEnd,
      });

      const activeOccurrences = occurrences.filter(
        (occ) => occ.status === "upcoming" || occ.status === "due",
      );

      const windowEndMs = windowEnd.getTime();

      for (const occ of activeOccurrences) {
        const targetDate = occ.effectiveDueAt ?? occ.nominalDueAt;
        const dueYear = targetDate.getFullYear();
        const dueMonth = targetDate.getMonth();
        const dueDay = targetDate.getDate();

        for (const offset of leadDays) {
          const alertDate = new Date(
            dueYear,
            dueMonth,
            dueDay - offset,
            hour,
            minute,
            0,
            0,
          );

          const alertTimeMs = alertDate.getTime();
          if (alertTimeMs <= now.getTime() || alertTimeMs > windowEndMs) {
            continue;
          }

          const identifier = `${NOTIFICATION_IDENTIFIERS.SCHED_TX_PREFIX}${occ.scheduleId}_${occ.sequenceNumber}_${offset}`;
          const dueText =
            offset === 0
              ? "today"
              : offset === 1
                ? "tomorrow"
                : `in ${offset} days`;

          const data: NotificationPayloadData = {
            type: "scheduled-transactions",
            url: "/calendar",
          };

          desiredById.set(identifier, {
            identifier,
            content: {
              title: `Scheduled Transaction Reminder`,
              body: `${occ.scheduleName} is scheduled for ${dueText}.`,
              sound: true,
              data: data as unknown as Record<string, unknown>,
              categoryIdentifier: "schedule",
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DATE,
              date: alertDate,
              channelId: NOTIFICATION_CHANNELS.DUE_DATES.id,
            },
          });
        }
      }
    } catch (error) {
      const message = toErrorMessage(error);
      console.warn(
        "[Notifications] Failed to read scheduled transactions for reminders:",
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
      console.warn(
        "[Notifications] Failed to schedule transaction reminder:",
        error,
      );
    }
  }

  // Step 3: Cancel only obsolete prefix reminders no longer in desiredById.
  let existing: readonly Notifications.NotificationRequest[];
  try {
    existing =
      existingScheduled ??
      (await Notifications.getAllScheduledNotificationsAsync());
  } catch (error) {
    failedCount += 1;
    firstError ??= toErrorMessage(error);
    console.warn(
      "[Notifications] Failed to list scheduled transaction reminders:",
      error,
    );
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
      item.identifier.startsWith(NOTIFICATION_IDENTIFIERS.SCHED_TX_PREFIX) &&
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
        "[Notifications] Failed to cancel obsolete transaction reminder:",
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
