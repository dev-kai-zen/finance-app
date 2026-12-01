import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import type { SupportedLocale } from "@/infrastructure/localization";
import { getCreditCardMonitoring } from "@/modules/credit-cards";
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

function getBillReminderCopy(
  cardName: string,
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
            "reminders.notifications.billDueToday",
          )
        : offset === 1
          ? localization.translateForLocale(
              effectiveLocale,
              "reminders.notifications.billDueTomorrow",
            )
          : localization.translateForLocale(
              effectiveLocale,
              "reminders.notifications.billDueInDays",
              { count: offset },
            );

    return {
      title: localization.translateForLocale(
        effectiveLocale,
        "reminders.notifications.creditCardBillTitle",
      ),
      body: localization.translateForLocale(
        effectiveLocale,
        "reminders.notifications.creditCardBillBody",
        { cardName, dueText },
      ),
    };
  } catch {
    const dueText =
      offset === 0
        ? "due today"
        : offset === 1
          ? "due tomorrow"
          : `due in ${offset} days`;
    return {
      title: "Credit Card Bill Reminder",
      body: `${cardName} payment is ${dueText}.`,
    };
  }
}

export async function scheduleBillReminders(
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

  // Step 1: Build desired reminders BEFORE mutating the OS queue so a read failure
  // never destroys previously valid reminders.
  const desiredById = new Map<string, Notifications.NotificationRequestInput>();

  if (enabled && leadDays.length > 0) {
    try {
      const parts = timeString.split(":");
      const hour = Number.parseInt(parts[0] || "9", 10);
      const minute = Number.parseInt(parts[1] || "0", 10);

      const monitoring = getCreditCardMonitoring(now);
      const windowEndMs = now.getTime() + 30 * 24 * 60 * 60 * 1000; // 30-day scheduling horizon

      for (const card of monitoring.cards) {
        for (const statement of card.statements) {
          if (statement.remainingAmountMinorUnits <= 0) continue;
          if (!statement.dueOn) continue;

          // Parse dueOn "YYYY-MM-DD" in local time
          const [yearStr, monthStr, dayStr] = statement.dueOn.split("-");
          const dueYear = Number.parseInt(yearStr, 10);
          const dueMonth = Number.parseInt(monthStr, 10) - 1;
          const dueDay = Number.parseInt(dayStr, 10);

          if (
            Number.isNaN(dueYear) ||
            Number.isNaN(dueMonth) ||
            Number.isNaN(dueDay)
          ) {
            continue;
          }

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

            const identifier = `${NOTIFICATION_IDENTIFIERS.CC_PREFIX}${card.accountId}_${statement.id}_${offset}`;
            const copy = getBillReminderCopy(card.accountName, offset, locale);

            const data: NotificationPayloadData = {
              type: "credit-cards",
              url: "/credit-cards",
            };

            desiredById.set(identifier, {
              identifier,
              content: {
                title: copy.title,
                body: copy.body,
                sound: true,
                data: data as unknown as Record<string, unknown>,
                categoryIdentifier: "bill",
              },
              trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: alertDate,
                channelId: NOTIFICATION_CHANNELS.DUE_DATES.id,
              },
            });
          }
        }
      }
    } catch (error) {
      const message = toErrorMessage(error);
      console.warn(
        "[Notifications] Failed to read credit card bills for reminders:",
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
        "[Notifications] Failed to schedule credit card bill reminder:",
        error,
      );
    }
  }

  // Step 3: Cancel only obsolete prefix reminders that are no longer desired.
  let existing: readonly Notifications.NotificationRequest[];
  try {
    existing =
      existingScheduled ??
      (await Notifications.getAllScheduledNotificationsAsync());
  } catch (error) {
    failedCount += 1;
    firstError ??= toErrorMessage(error);
    console.warn(
      "[Notifications] Failed to list scheduled credit card reminders:",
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
      item.identifier.startsWith(NOTIFICATION_IDENTIFIERS.CC_PREFIX) &&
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
        "[Notifications] Failed to cancel obsolete credit card reminder:",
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
