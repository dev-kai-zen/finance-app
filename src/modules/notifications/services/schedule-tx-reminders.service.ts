import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import type { SupportedLocale } from "@/infrastructure/localization";
import { getCalendarScheduleOccurrences } from "@/modules/scheduled-transactions";
import {
  AVAILABLE_LEAD_DAYS,
  NOTIFICATION_CHANNELS,
  NOTIFICATION_IDENTIFIERS,
} from "../constants/reminder-settings.constants";
import type {
  NotificationPayloadData,
  ReminderSchedulerResult,
} from "../types/notification.types";

const ALERT_HORIZON_DAYS = 30;
const FALLBACK_MAX_LEAD_DAY = 7;

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function getScheduledTxReminderCopy(
  scheduleName: string,
  offset: number,
  locale?: SupportedLocale,
) {
  try {
    const localization = require("@/infrastructure/localization") as typeof import("@/infrastructure/localization");
    const effectiveLocale = locale ?? localization.getEffectiveAppLocale();
    const dueText =
      offset === 0
        ? localization.translateForLocale(
            effectiveLocale,
            "reminders.notifications.txDueToday",
          )
        : offset === 1
          ? localization.translateForLocale(
              effectiveLocale,
              "reminders.notifications.txDueTomorrow",
            )
          : localization.translateForLocale(
              effectiveLocale,
              "reminders.notifications.txDueInDays",
              { count: offset },
            );

    return {
      title: localization.translateForLocale(
        effectiveLocale,
        "reminders.notifications.scheduledTxTitle",
      ),
      body: localization.translateForLocale(
        effectiveLocale,
        "reminders.notifications.scheduledTxBody",
        { scheduleName, dueText },
      ),
    };
  } catch {
    const dueText =
      offset === 0
        ? "today"
        : offset === 1
          ? "tomorrow"
          : `in ${offset} days`;
    return {
      title: "Scheduled Transaction Reminder",
      body: `${scheduleName} is scheduled for ${dueText}.`,
    };
  }
}

function resolveValidLeadDays(leadDays: number[]): number[] {
  const maxAllowedLeadDay =
    Array.isArray(AVAILABLE_LEAD_DAYS) && AVAILABLE_LEAD_DAYS.length > 0
      ? Math.max(...AVAILABLE_LEAD_DAYS)
      : FALLBACK_MAX_LEAD_DAY;

  const unique = new Set<number>();
  for (const day of leadDays) {
    if (
      typeof day === "number" &&
      Number.isInteger(day) &&
      day >= 0 &&
      day <= maxAllowedLeadDay
    ) {
      unique.add(day);
    }
  }
  return Array.from(unique).sort((a, b) => a - b);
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
  locale?: SupportedLocale,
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
  const validLeadDays = resolveValidLeadDays(leadDays);

  if (enabled && validLeadDays.length > 0) {
    try {
      const parts = timeString.split(":");
      const hour = Number.parseInt(parts[0] || "9", 10);
      const minute = Number.parseInt(parts[1] || "0", 10);

      // Use local calendar day arithmetic so 30-day alert horizon does not drift
      // by +/-1 hour across DST transitions.
      const alertWindowEnd = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + ALERT_HORIZON_DAYS,
        now.getHours(),
        now.getMinutes(),
        now.getSeconds(),
        now.getMilliseconds(),
      );
      const maxLeadDays = validLeadDays[validLeadDays.length - 1] ?? 0;

      // Query from local start-of-day (preserving same-day midnight occurrences for
      // later same-day reminder times) through local end-of-day + maxLeadDays so
      // advance reminders falling inside the 30-day alert horizon are never omitted
      // when their due date falls past day 30.
      const queryStartDate = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        0,
        0,
        0,
        0,
      );
      const queryEndDate = new Date(
        alertWindowEnd.getFullYear(),
        alertWindowEnd.getMonth(),
        alertWindowEnd.getDate() + maxLeadDays,
        23,
        59,
        59,
        999,
      );

      const occurrences = getCalendarScheduleOccurrences({
        startDate: queryStartDate,
        endDate: queryEndDate,
      });

      const activeOccurrences = occurrences.filter(
        (occ) => occ.status === "upcoming" || occ.status === "due",
      );

      const nowMs = now.getTime();
      const alertWindowEndMs = alertWindowEnd.getTime();

      for (const occ of activeOccurrences) {
        const targetDate = occ.effectiveDueAt ?? occ.nominalDueAt;
        const dueYear = targetDate.getFullYear();
        const dueMonth = targetDate.getMonth();
        const dueDay = targetDate.getDate();

        for (const offset of validLeadDays) {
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
          if (alertTimeMs <= nowMs || alertTimeMs > alertWindowEndMs) {
            continue;
          }

          const identifier = `${NOTIFICATION_IDENTIFIERS.SCHED_TX_PREFIX}${occ.scheduleId}_${occ.sequenceNumber}_${offset}`;
          const copy = getScheduledTxReminderCopy(
            occ.scheduleName,
            offset,
            locale,
          );

          const data: NotificationPayloadData = {
            type: "scheduled-transactions",
            url: "/calendar",
          };

          desiredById.set(identifier, {
            identifier,
            content: {
              title: copy.title,
              body: copy.body,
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
