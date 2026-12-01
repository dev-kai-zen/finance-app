import { Platform } from "react-native";
import { subscribeToDatabaseReplacement } from "@/infrastructure/database/database-replacement";
import { getReminderSettings } from "../repositories/reminder-settings.repository";
import type { ReminderSettings } from "../types/notification.types";
import {
  checkAndNotifyCreditLimit,
  checkAndNotifyGoalMilestones,
} from "./check-instant-alerts.service";
import { ensureNotificationChannels } from "./notification-channels.service";
import {
  checkNotificationPermissions,
  configureNotificationHandler,
} from "./notification-permissions.service";
import { scheduleBillReminders } from "./schedule-bill-reminders.service";
import { scheduleDailyReminder } from "./schedule-daily-reminder.service";
import { scheduleGoalReminders } from "./schedule-goal-reminders.service";
import { scheduleMonthlySummary } from "./schedule-monthly-summary.service";
import { scheduleTxReminders } from "./schedule-tx-reminders.service";
import { scheduleSubscriptionReminders } from "@/modules/subscriptions";

type PendingSyncRequest = {
  providedSettings?: ReminderSettings;
  now?: Date;
};

let activeSyncPromise: Promise<void> | null = null;
let hasPendingSync = false;
let pendingRequest: PendingSyncRequest | null = null;
let syncGeneration = 0;

export function invalidateReminderSync(): void {
  syncGeneration += 1;
  hasPendingSync = false;
  pendingRequest = null;
}

subscribeToDatabaseReplacement(invalidateReminderSync);

async function runSingleReminderSyncPass(
  request: PendingSyncRequest | null,
  runGeneration: number,
): Promise<void> {
  configureNotificationHandler();
  await ensureNotificationChannels();
  if (runGeneration !== syncGeneration) {
    return;
  }

  const hasPermission = await checkNotificationPermissions();
  if (runGeneration !== syncGeneration || !hasPermission) {
    return;
  }

  const currentSettings = request?.providedSettings ?? getReminderSettings();
  const effectiveNow = request?.now ?? new Date();

  await Promise.all([
    scheduleDailyReminder(
      currentSettings.dailyReminderEnabled,
      currentSettings.dailyReminderTime,
    ),
    scheduleMonthlySummary(
      currentSettings.monthlySummaryReminderEnabled,
      currentSettings.monthlySummaryReminderTime,
      effectiveNow,
    ),
    scheduleBillReminders(
      currentSettings.creditCardsReminderEnabled,
      currentSettings.creditCardsReminderTime,
      currentSettings.creditCardsLeadDays,
      effectiveNow,
    ),
    scheduleTxReminders(
      currentSettings.scheduledTransactionsReminderEnabled,
      currentSettings.scheduledTransactionsReminderTime,
      currentSettings.scheduledTransactionsLeadDays,
      effectiveNow,
    ),
    scheduleGoalReminders(
      currentSettings.savingsGoalAlertsEnabled,
      effectiveNow,
    ),
    scheduleSubscriptionReminders(effectiveNow),
    checkAndNotifyCreditLimit(),
    checkAndNotifyGoalMilestones(),
  ]);
}

async function drainReminderSyncQueue(): Promise<void> {
  try {
    while (hasPendingSync) {
      const request = pendingRequest;
      pendingRequest = null;
      hasPendingSync = false;

      const runGeneration = syncGeneration;

      try {
        await runSingleReminderSyncPass(request, runGeneration);
      } catch (error) {
        console.warn("[Notifications] Failed to sync all reminders:", error);
      }
    }
  } finally {
    activeSyncPromise = null;
  }
}

export async function syncAllReminders(
  providedSettings?: ReminderSettings,
  now?: Date,
): Promise<void> {
  if (Platform.OS === "web") return;

  hasPendingSync = true;
  pendingRequest = { providedSettings, now };

  if (!activeSyncPromise) {
    activeSyncPromise = drainReminderSyncQueue();
  }

  return activeSyncPromise;
}
