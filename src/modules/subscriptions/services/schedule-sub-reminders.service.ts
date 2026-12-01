import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { formatCurrency } from "@/utils/currency";
import {
  getLanguagePreference,
  resolveSupportedLocale,
} from "@/infrastructure/localization";
import type { SupportedLocale } from "@/infrastructure/localization";
import { listSubscriptions } from "../repositories/subscriptions.repository";

export const NOTIFICATION_SUB_PREFIX = "reminder-sub-";

export interface SubscriptionReminderCopy {
  title: string;
  body: string;
}

export function getSubscriptionReminderCopy(
  subName: string,
  isTrial: boolean,
  costStr: string,
  offset: number,
  locale: SupportedLocale = "en",
): SubscriptionReminderCopy {
  let dueText: string;
  if (locale === "fil") {
    dueText =
      offset === 0
        ? "ngayong araw"
        : offset === 1
          ? "bukas"
          : `sa loob ng ${offset} araw`;
  } else if (locale === "es") {
    dueText =
      offset === 0
        ? "hoy"
        : offset === 1
          ? "mañana"
          : `en ${offset} días`;
  } else {
    dueText =
      offset === 0
        ? "today"
        : offset === 1
          ? "tomorrow"
          : `in ${offset} days`;
  }

  let title: string;
  let body: string;

  if (locale === "fil") {
    title = isTrial
      ? `Matatapos na ang Libreng Pagsubok: ${subName}`
      : `Pag-renew ng Suskrisyon: ${subName}`;
    body = isTrial
      ? `Matatapos ang pagsubok sa ${subName} ${dueText}. Magre-renew sa halagang ${costStr}.`
      : `Magre-renew ang ${subName} ${dueText} (${costStr}).`;
  } else if (locale === "es") {
    title = isTrial
      ? `Fin de prueba gratuita: ${subName}`
      : `Renovación de suscripción: ${subName}`;
    body = isTrial
      ? `La prueba de ${subName} finaliza ${dueText}. Se renovará por ${costStr}.`
      : `${subName} se renueva ${dueText} (${costStr}).`;
  } else {
    title = isTrial
      ? `Free Trial Ending: ${subName}`
      : `Subscription Renewal: ${subName}`;
    body = isTrial
      ? `${subName} trial ends ${dueText}. Renewing at ${costStr}.`
      : `${subName} renews ${dueText} (${costStr}).`;
  }

  return { title, body };
}

export async function cancelSubscriptionReminders(
  subscriptionId: string,
): Promise<void> {
  if (Platform.OS !== "ios" && Platform.OS !== "android") return;
  try {
    const prefix = `${NOTIFICATION_SUB_PREFIX}${subscriptionId}_`;
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    const matching = scheduled.filter((item) =>
      item.identifier.startsWith(prefix),
    );
    for (const item of matching) {
      await Notifications.cancelScheduledNotificationAsync(item.identifier);
    }
  } catch (error) {
    console.warn("[Subscriptions] Failed to cancel reminders:", error);
  }
}

export interface SubscriptionReminderScheduleResult {
  ok: boolean;
  scheduledCount: number;
  cancelledCount: number;
  failedCount: number;
  error?: string;
}

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export async function scheduleSubscriptionReminders(
  now = new Date(),
  timeString = "09:00",
  localeOverride?: SupportedLocale,
  existingScheduled?: readonly Notifications.NotificationRequest[],
): Promise<SubscriptionReminderScheduleResult> {
  if (Platform.OS === "web") {
    return { ok: true, scheduledCount: 0, cancelledCount: 0, failedCount: 0 };
  }

  let scheduledCount = 0;
  let cancelledCount = 0;
  let failedCount = 0;
  let firstError: string | undefined;

  // Step 1: Build desired reminders BEFORE any OS cancellation so read failures keep prior alarms.
  const desiredById = new Map<string, Notifications.NotificationRequestInput>();

  try {
    const subs = listSubscriptions();
    const activeSubs = subs.filter(
      (s) => s.status === "active" || s.status === "trial",
    );

    if (activeSubs.length > 0) {
      const pref = getLanguagePreference();
      const effectiveLocale =
        localeOverride ?? resolveSupportedLocale(pref, undefined);

      const parts = timeString.split(":");
      const hour = Number.parseInt(parts[0] || "9", 10);
      const minute = Number.parseInt(parts[1] || "0", 10);

      const windowEndMs = now.getTime() + 30 * 24 * 60 * 60 * 1000; // 30 days ahead

      for (const sub of activeSubs) {
        const targetDate =
          sub.status === "trial" && sub.trialEndsAt
            ? sub.trialEndsAt
            : sub.nextRenewalDate;
        const dueYear = targetDate.getFullYear();
        const dueMonth = targetDate.getMonth();
        const dueDay = targetDate.getDate();

        const leadDays =
          sub.reminderLeadDays.length > 0 ? sub.reminderLeadDays : [1];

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

          const identifier = `${NOTIFICATION_SUB_PREFIX}${sub.id}_${offset}`;
          const isTrial = sub.status === "trial";
          const costStr = formatCurrency(
            sub.amountMinorUnits,
            sub.currencyCode,
          );

          const { title, body } = getSubscriptionReminderCopy(
            sub.name,
            isTrial,
            costStr,
            offset,
            effectiveLocale,
          );

          desiredById.set(identifier, {
            identifier,
            content: {
              title,
              body,
              sound: true,
              data: {
                type: "subscriptions",
                url: "/subscriptions",
              },
              categoryIdentifier: "bill",
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DATE,
              date: alertDate,
              channelId: "due-dates-channel",
            },
          });
        }
      }
    }
  } catch (error) {
    const message = toErrorMessage(error);
    console.warn("[Subscriptions] Failed to read subscriptions for reminders:", error);
    return {
      ok: false,
      scheduledCount: 0,
      cancelledCount: 0,
      failedCount: 1,
      error: message,
    };
  }

  // Step 2: Schedule/upsert desired subscription reminders with per-item error isolation.
  for (const request of desiredById.values()) {
    try {
      await Notifications.scheduleNotificationAsync(request);
      scheduledCount += 1;
    } catch (error) {
      failedCount += 1;
      firstError ??= toErrorMessage(error);
      console.warn("[Subscriptions] Failed to schedule reminder:", error);
    }
  }

  // Step 3: Cancel only obsolete subscription reminders no longer in desiredById.
  let existing: readonly Notifications.NotificationRequest[];
  try {
    existing =
      existingScheduled ??
      (await Notifications.getAllScheduledNotificationsAsync());
  } catch (error) {
    failedCount += 1;
    firstError ??= toErrorMessage(error);
    console.warn("[Subscriptions] Failed to list scheduled reminders:", error);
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
      item.identifier.startsWith(NOTIFICATION_SUB_PREFIX) &&
      !desiredById.has(item.identifier),
  );

  for (const item of obsolete) {
    try {
      await Notifications.cancelScheduledNotificationAsync(item.identifier);
      cancelledCount += 1;
    } catch (error) {
      failedCount += 1;
      firstError ??= toErrorMessage(error);
      console.warn("[Subscriptions] Failed to cancel obsolete reminder:", error);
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
