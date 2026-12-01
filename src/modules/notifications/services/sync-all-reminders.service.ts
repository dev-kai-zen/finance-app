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

export type ReminderSyncDomain =
  | "daily"
  | "monthly"
  | "creditCards"
  | "scheduledTransactions"
  | "goals"
  | "subscriptions"
  | "instantAlerts";

export const ALL_REMINDER_SYNC_DOMAINS: readonly ReminderSyncDomain[] = [
  "daily",
  "monthly",
  "creditCards",
  "scheduledTransactions",
  "goals",
  "subscriptions",
  "instantAlerts",
];

/**
 * SQLite tables that invalidate scheduled OS reminders.
 * Explicitly excludes `settings` and non-obligation tables so preference writes,
 * widget snapshots, and sync metadata never trigger self-invalidation loops.
 */
export const REMINDER_WATCHED_TABLE_DOMAINS: Readonly<
  Record<string, readonly ReminderSyncDomain[]>
> = {
  transaction_schedules: ["scheduledTransactions"],
  transaction_schedule_occurrences: ["scheduledTransactions"],
  transaction_schedule_postings: ["scheduledTransactions"],
  subscriptions: ["subscriptions"],
  subscription_payments: ["subscriptions"],
  credit_card_statements: ["creditCards"],
  credit_card_statement_entries: ["creditCards"],
  credit_card_details: ["creditCards"],
  credit_card_installment_plans: ["creditCards"],
  credit_card_installments: ["creditCards"],
  goals: ["goals"],
  goal_accounts: ["goals"],
  goal_pockets: ["goals"],
  transactions: ["creditCards", "goals"],
  accounts: ["creditCards", "goals"],
  pockets: ["creditCards", "goals"],
};

export function getReminderDomainsForTable(
  tableName: string,
): readonly ReminderSyncDomain[] | null {
  return REMINDER_WATCHED_TABLE_DOMAINS[tableName] ?? null;
}

function isNativeNotificationPlatform(): boolean {
  return Platform.OS === "ios" || Platform.OS === "android";
}

function isDatabaseClosedError(error: unknown): boolean {
  return (
    error !== null &&
    typeof error === "object" &&
    "message" in error &&
    String((error as { message?: unknown }).message).includes(
      "database is not open",
    )
  );
}

let activeSyncPromise: Promise<void> | null = null;
let hasPendingSync = false;
const pendingDomains = new Set<ReminderSyncDomain>();
let pendingProvidedSettings: ReminderSettings | undefined;
let pendingNow: Date | undefined;
let syncGeneration = 0;

let invalidationTimer: ReturnType<typeof setTimeout> | null = null;
const debouncedDomains = new Set<ReminderSyncDomain>();
let debouncedGeneration = 0;

function clearDebouncedInvalidation(): void {
  if (invalidationTimer) {
    clearTimeout(invalidationTimer);
    invalidationTimer = null;
  }
  debouncedDomains.clear();
}

export function invalidateReminderSync(): void {
  syncGeneration += 1;
  clearDebouncedInvalidation();
  hasPendingSync = false;
  pendingDomains.clear();
  pendingProvidedSettings = undefined;
  pendingNow = undefined;
}

subscribeToDatabaseReplacement(invalidateReminderSync);

async function runSingleReminderSyncPass(
  domains: ReadonlySet<ReminderSyncDomain>,
  providedSettings: ReminderSettings | undefined,
  now: Date | undefined,
  runGeneration: number,
): Promise<void> {
  if (domains.size === 0) {
    return;
  }

  configureNotificationHandler();
  await ensureNotificationChannels();
  if (runGeneration !== syncGeneration) {
    return;
  }

  const hasPermission = await checkNotificationPermissions();
  if (runGeneration !== syncGeneration || !hasPermission) {
    return;
  }

  const needsSettings =
    domains.has("daily") ||
    domains.has("monthly") ||
    domains.has("creditCards") ||
    domains.has("scheduledTransactions") ||
    domains.has("goals");

  const currentSettings = needsSettings
    ? (providedSettings ?? getReminderSettings())
    : undefined;
  const effectiveNow = now ?? new Date();

  const tasks: Promise<void>[] = [];

  if (domains.has("daily") && currentSettings) {
    tasks.push(
      scheduleDailyReminder(
        currentSettings.dailyReminderEnabled,
        currentSettings.dailyReminderTime,
      ),
    );
  }
  if (domains.has("monthly") && currentSettings) {
    tasks.push(
      scheduleMonthlySummary(
        currentSettings.monthlySummaryReminderEnabled,
        currentSettings.monthlySummaryReminderTime,
        effectiveNow,
      ),
    );
  }
  if (domains.has("creditCards") && currentSettings) {
    tasks.push(
      scheduleBillReminders(
        currentSettings.creditCardsReminderEnabled,
        currentSettings.creditCardsReminderTime,
        currentSettings.creditCardsLeadDays,
        effectiveNow,
      ),
    );
  }
  if (domains.has("scheduledTransactions") && currentSettings) {
    tasks.push(
      scheduleTxReminders(
        currentSettings.scheduledTransactionsReminderEnabled,
        currentSettings.scheduledTransactionsReminderTime,
        currentSettings.scheduledTransactionsLeadDays,
        effectiveNow,
      ),
    );
  }
  if (domains.has("goals") && currentSettings) {
    tasks.push(
      scheduleGoalReminders(
        currentSettings.savingsGoalAlertsEnabled,
        effectiveNow,
      ),
    );
  }
  if (domains.has("subscriptions")) {
    tasks.push(scheduleSubscriptionReminders(effectiveNow));
  }
  if (domains.has("instantAlerts")) {
    tasks.push(checkAndNotifyCreditLimit(), checkAndNotifyGoalMilestones());
  }

  await Promise.all(tasks);
}

async function drainReminderSyncQueue(): Promise<void> {
  try {
    while (hasPendingSync) {
      const domains = new Set(pendingDomains);
      const providedSettings = pendingProvidedSettings;
      const now = pendingNow;

      pendingDomains.clear();
      pendingProvidedSettings = undefined;
      pendingNow = undefined;
      hasPendingSync = false;

      const runGeneration = syncGeneration;

      try {
        await runSingleReminderSyncPass(
          domains,
          providedSettings,
          now,
          runGeneration,
        );
      } catch (error) {
        if (!isDatabaseClosedError(error)) {
          console.warn("[Notifications] Failed to sync all reminders:", error);
        }
      }
    }
  } finally {
    activeSyncPromise = null;
  }
}

export async function syncReminderDomains(
  domains: readonly ReminderSyncDomain[],
  options?: {
    providedSettings?: ReminderSettings;
    now?: Date;
  },
): Promise<void> {
  if (!isNativeNotificationPlatform() || domains.length === 0) return;

  for (const domain of domains) {
    pendingDomains.add(domain);
    debouncedDomains.delete(domain);
  }
  if (debouncedDomains.size === 0 && invalidationTimer) {
    clearTimeout(invalidationTimer);
    invalidationTimer = null;
  }

  hasPendingSync = true;
  pendingProvidedSettings = options?.providedSettings;
  pendingNow = options?.now;

  if (!activeSyncPromise) {
    activeSyncPromise = drainReminderSyncQueue();
  }

  return activeSyncPromise;
}

export function invalidateReminderDomains(
  domains: readonly ReminderSyncDomain[],
  delayMs = 400,
): void {
  if (!isNativeNotificationPlatform() || domains.length === 0) return;

  for (const domain of domains) {
    debouncedDomains.add(domain);
  }
  debouncedGeneration = syncGeneration;

  if (invalidationTimer) {
    clearTimeout(invalidationTimer);
  }

  invalidationTimer = setTimeout(() => {
    invalidationTimer = null;
    if (debouncedGeneration !== syncGeneration || debouncedDomains.size === 0) {
      debouncedDomains.clear();
      return;
    }
    const domainsToSync = Array.from(debouncedDomains);
    debouncedDomains.clear();
    void syncReminderDomains(domainsToSync);
  }, delayMs);
}

export async function syncAllReminders(
  providedSettings?: ReminderSettings,
  now?: Date,
): Promise<void> {
  if (!isNativeNotificationPlatform()) return;

  clearDebouncedInvalidation();
  return syncReminderDomains(ALL_REMINDER_SYNC_DOMAINS, {
    providedSettings,
    now,
  });
}
