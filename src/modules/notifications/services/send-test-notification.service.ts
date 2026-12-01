import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import type { SupportedLocale } from "@/infrastructure/localization";
import { NOTIFICATION_CHANNELS } from "../constants/reminder-settings.constants";
import { ensureNotificationChannels } from "./notification-channels.service";
import {
  checkNotificationPermissions,
  requestNotificationPermissions,
} from "./notification-permissions.service";
import type { NotificationPayloadData } from "../types/notification.types";

function getTestNotificationCopy(locale?: SupportedLocale) {
  try {
    const localization = require("@/infrastructure/localization") as typeof import("@/infrastructure/localization");
    const effectiveLocale = locale ?? localization.getEffectiveAppLocale();
    return {
      effectiveLocale,
      title: localization.translateForLocale(
        effectiveLocale,
        "reminders.notifications.testTitle",
      ),
      body: localization.translateForLocale(
        effectiveLocale,
        "reminders.notifications.testBody",
      ),
    };
  } catch {
    return {
      effectiveLocale: locale,
      title: "Test Reminder Notification",
      body: "Reminders and notifications are working properly on your device!",
    };
  }
}

export async function sendTestNotification(
  locale?: SupportedLocale,
): Promise<boolean> {
  if (Platform.OS === "web") return false;

  try {
    let hasPermission = await checkNotificationPermissions();
    if (!hasPermission) {
      hasPermission = await requestNotificationPermissions();
      if (!hasPermission) return false;
    }

    const copy = getTestNotificationCopy(locale);
    await ensureNotificationChannels(copy.effectiveLocale);

    const data: NotificationPayloadData = {
      type: "test",
    };

    await Notifications.scheduleNotificationAsync({
      content: {
        title: copy.title,
        body: copy.body,
        sound: true,
        data: data as unknown as Record<string, unknown>,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 2,
        repeats: false,
        channelId: NOTIFICATION_CHANNELS.REMINDERS.id,
      },
    });

    return true;
  } catch (error) {
    console.warn("[Notifications] Failed to send test notification:", error);
    return false;
  }
}
