import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import type { SupportedLocale } from "@/infrastructure/localization";
import { NOTIFICATION_CHANNELS } from "../constants/reminder-settings.constants";

function getChannelCopy(locale?: SupportedLocale) {
  try {
    const localization = require("@/infrastructure/localization") as typeof import("@/infrastructure/localization");
    const effectiveLocale = locale ?? localization.getEffectiveAppLocale();
    return {
      remindersName: localization.translateForLocale(
        effectiveLocale,
        "reminders.channels.remindersName",
      ),
      remindersDesc: localization.translateForLocale(
        effectiveLocale,
        "reminders.channels.remindersDesc",
      ),
      dueDatesName: localization.translateForLocale(
        effectiveLocale,
        "reminders.channels.dueDatesName",
      ),
      dueDatesDesc: localization.translateForLocale(
        effectiveLocale,
        "reminders.channels.dueDatesDesc",
      ),
    };
  } catch {
    return {
      remindersName: NOTIFICATION_CHANNELS.REMINDERS.name,
      remindersDesc: NOTIFICATION_CHANNELS.REMINDERS.description,
      dueDatesName: NOTIFICATION_CHANNELS.DUE_DATES.name,
      dueDatesDesc: NOTIFICATION_CHANNELS.DUE_DATES.description,
    };
  }
}

export async function ensureNotificationChannels(
  locale?: SupportedLocale,
): Promise<void> {
  if (Platform.OS !== "android") return;

  try {
    const copy = getChannelCopy(locale);

    await Notifications.setNotificationChannelAsync(
      NOTIFICATION_CHANNELS.REMINDERS.id,
      {
        name: copy.remindersName,
        description: copy.remindersDesc,
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#11231E",
      },
    );

    await Notifications.setNotificationChannelAsync(
      NOTIFICATION_CHANNELS.DUE_DATES.id,
      {
        name: copy.dueDatesName,
        description: copy.dueDatesDesc,
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#11231E",
      },
    );
  } catch (error) {
    console.warn("[Notifications] Failed to set up notification channels:", error);
  }
}
