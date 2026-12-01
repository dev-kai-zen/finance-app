import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { subscribeToDatabaseReplacement } from "@/infrastructure/database/database-replacement";
import type { SupportedLocale } from "@/infrastructure/localization";
import { getReminderSettings } from "../repositories/reminder-settings.repository";
import type {
  ReminderSchedulerResult,
  ReminderSettings,
  ReminderSyncStatus,
} from "../types/notification.types";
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

export interface ReminderSyncResult {
  ok: boolean;
  skipped?: "unsupported_platform" | "no_permission" | "stale_generation";
  failedDomains: ReminderSyncDomain[];
  error?: string;
}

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

type ReminderSyncStatusListener = (status: ReminderSyncStatus) => void;

let activeSyncPromise: Promise<ReminderSyncResult> | null = null;
let hasPendingSync = false;
const pendingDomains = new Set<ReminderSyncDomain>();
let pendingProvidedSettings: ReminderSettings | undefined;
let pendingNow: Date | undefined;
let syncGeneration = 0;

let invalidationTimer: ReturnType<typeof setTimeout> | null = null;
const debouncedDomains = new Set<ReminderSyncDomain>();
let debouncedGeneration = 0;

let lastSyncStatus: ReminderSyncStatus = {
  ok: true,
  failedDomains: [],
  updatedAt: 0,
};
const syncStatusListeners = new Set<ReminderSyncStatusListener>();

function emitSyncStatus(next: ReminderSyncStatus): void {
  lastSyncStatus = next;
  syncStatusListeners.forEach((listener) => {
    try {
      listener(next);
    } catch {
      // Ignore subscriber errors
    }
  });
}

export function getLastReminderSyncStatus(): ReminderSyncStatus {
  return lastSyncStatus;
}

export function subscribeToReminderSyncStatus(
  listener: ReminderSyncStatusListener,
): () => void {
  syncStatusListeners.add(listener);
  return () => {
    syncStatusListeners.delete(listener);
  };
}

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
  if (!lastSyncStatus.ok || lastSyncStatus.failedDomains.length > 0) {
    emitSyncStatus({
      ok: true,
      failedDomains: [],
      updatedAt: Date.now(),
    });
  }
}

subscribeToDatabaseReplacement(invalidateReminderSync);

function reconcileSyncStatus(
  attemptedDomains: ReadonlySet<ReminderSyncDomain>,
  passResult: ReminderSyncResult,
): void {
  if (passResult.skipped) {
    return;
  }

  const remainingFailed = new Set<string>(lastSyncStatus.failedDomains);
  for (const domain of attemptedDomains) {
    remainingFailed.delete(domain);
  }
  for (const failed of passResult.failedDomains) {
    remainingFailed.add(failed);
  }

  const failedList = Array.from(remainingFailed);
  const nextOk = failedList.length === 0;
  const nextError = nextOk
    ? undefined
    : (passResult.error ?? lastSyncStatus.error);

  if (
    nextOk !== lastSyncStatus.ok ||
    nextError !== lastSyncStatus.error ||
    failedList.join(",") !== lastSyncStatus.failedDomains.join(",")
  ) {
    emitSyncStatus({
      ok: nextOk,
      failedDomains: failedList,
      error: nextError,
      updatedAt: Date.now(),
    });
  }
}

function resolveEffectiveLocaleSafely(): SupportedLocale | undefined {
  try {
    const localization = require("@/infrastructure/localization") as typeof import("@/infrastructure/localization");
    return localization.getEffectiveAppLocale();
  } catch {
    return undefined;
  }
}

function resolveCurrentProEntitlementForReminders(): boolean {
  let proModule: typeof import("@/modules/pro");
  try {
    proModule = require("@/modules/pro") as typeof import("@/modules/pro");
  } catch {
    // Allow isolated unit test harnesses that do not mock @/modules/pro to exercise schedulers.
    return true;
  }
  try {
    return Boolean(proModule.getCurrentProStatus()?.isPro);
  } catch {
    // Fail closed if entitlement lookup throws at runtime.
    return false;
  }
}

async function runSingleReminderSyncPass(
  domains: ReadonlySet<ReminderSyncDomain>,
  providedSettings: ReminderSettings | undefined,
  now: Date | undefined,
  runGeneration: number,
): Promise<ReminderSyncResult> {
  if (domains.size === 0) {
    return { ok: true, failedDomains: [] };
  }

  const effectiveLocale = resolveEffectiveLocaleSafely();
  const isPro = resolveCurrentProEntitlementForReminders();

  configureNotificationHandler();
  await ensureNotificationChannels(effectiveLocale);
  if (runGeneration !== syncGeneration) {
    return { ok: true, skipped: "stale_generation", failedDomains: [] };
  }

  const hasPermission = await checkNotificationPermissions();
  if (runGeneration !== syncGeneration) {
    return { ok: true, skipped: "stale_generation", failedDomains: [] };
  }
  if (!hasPermission) {
    return { ok: true, skipped: "no_permission", failedDomains: [] };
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

  const needsInventory =
    domains.has("creditCards") ||
    domains.has("scheduledTransactions") ||
    domains.has("goals") ||
    domains.has("subscriptions");

  // Fetch the OS scheduled notification inventory once per sync pass and share
  // it across prefix-based schedulers to avoid repeated bridge enumeration.
  let sharedExistingScheduled:
    | readonly Notifications.NotificationRequest[]
    | undefined;
  if (
    needsInventory &&
    typeof Notifications.getAllScheduledNotificationsAsync === "function"
  ) {
    try {
      sharedExistingScheduled =
        await Notifications.getAllScheduledNotificationsAsync();
    } catch {
      // Leave undefined so individual schedulers attempt/report list failures truthfully.
      sharedExistingScheduled = undefined;
    }
    if (runGeneration !== syncGeneration) {
      return { ok: true, skipped: "stale_generation", failedDomains: [] };
    }
  }

  const taskEntries: {
    domain: ReminderSyncDomain;
    promise: Promise<ReminderSchedulerResult | void>;
  }[] = [];

  if (domains.has("daily") && currentSettings) {
    taskEntries.push({
      domain: "daily",
      promise: scheduleDailyReminder(
        currentSettings.dailyReminderEnabled,
        currentSettings.dailyReminderTime,
        effectiveLocale,
      ),
    });
  }
  if (domains.has("monthly") && currentSettings) {
    taskEntries.push({
      domain: "monthly",
      promise: scheduleMonthlySummary(
        isPro && currentSettings.monthlySummaryReminderEnabled,
        currentSettings.monthlySummaryReminderTime,
        effectiveNow,
        effectiveLocale,
      ),
    });
  }
  if (domains.has("creditCards") && currentSettings) {
    taskEntries.push({
      domain: "creditCards",
      promise: scheduleBillReminders(
        isPro && currentSettings.creditCardsReminderEnabled,
        currentSettings.creditCardsReminderTime,
        currentSettings.creditCardsLeadDays,
        effectiveNow,
        sharedExistingScheduled,
        effectiveLocale,
      ),
    });
  }
  if (domains.has("scheduledTransactions") && currentSettings) {
    taskEntries.push({
      domain: "scheduledTransactions",
      promise: scheduleTxReminders(
        isPro && currentSettings.scheduledTransactionsReminderEnabled,
        currentSettings.scheduledTransactionsReminderTime,
        currentSettings.scheduledTransactionsLeadDays,
        effectiveNow,
        sharedExistingScheduled,
        effectiveLocale,
      ),
    });
  }
  if (domains.has("goals") && currentSettings) {
    taskEntries.push({
      domain: "goals",
      promise: scheduleGoalReminders(
        isPro && currentSettings.savingsGoalAlertsEnabled,
        effectiveNow,
        sharedExistingScheduled,
        effectiveLocale,
      ),
    });
  }
  if (domains.has("subscriptions")) {
    taskEntries.push({
      domain: "subscriptions",
      promise: scheduleSubscriptionReminders(
        effectiveNow,
        undefined,
        effectiveLocale,
        sharedExistingScheduled,
      ),
    });
  }
  if (domains.has("instantAlerts") && isPro) {
    taskEntries.push(
      {
        domain: "instantAlerts",
        promise: checkAndNotifyCreditLimit(undefined, effectiveLocale),
      },
      {
        domain: "instantAlerts",
        promise: checkAndNotifyGoalMilestones(effectiveLocale),
      },
    );
  }

  const settled = await Promise.allSettled(taskEntries.map((entry) => entry.promise));
  const failedDomainsSet = new Set<ReminderSyncDomain>();
  let firstError: string | undefined;

  settled.forEach((outcome, index) => {
    const domain = taskEntries[index].domain;
    if (outcome.status === "rejected") {
      failedDomainsSet.add(domain);
      firstError ??=
        outcome.reason instanceof Error
          ? outcome.reason.message
          : String(outcome.reason);
      console.warn(`[Notifications] Reminder domain "${domain}" failed:`, outcome.reason);
      return;
    }

    const value = outcome.value;
    if (value && typeof value === "object" && value.ok === false) {
      failedDomainsSet.add(domain);
      firstError ??= value.error;
    }
  });

  const failedDomains = Array.from(failedDomainsSet);
  return {
    ok: failedDomains.length === 0,
    failedDomains,
    error: firstError,
  };
}

async function drainReminderSyncQueue(): Promise<ReminderSyncResult> {
  let latestResult: ReminderSyncResult = { ok: true, failedDomains: [] };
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
        latestResult = await runSingleReminderSyncPass(
          domains,
          providedSettings,
          now,
          runGeneration,
        );
        if (runGeneration === syncGeneration) {
          reconcileSyncStatus(domains, latestResult);
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (!isDatabaseClosedError(error)) {
          console.warn("[Notifications] Failed to sync all reminders:", error);
          latestResult = {
            ok: false,
            failedDomains: Array.from(domains),
            error: message,
          };
          if (runGeneration === syncGeneration) {
            reconcileSyncStatus(domains, latestResult);
          }
        }
      }
    }
  } finally {
    activeSyncPromise = null;
  }
  return latestResult;
}

export async function syncReminderDomains(
  domains: readonly ReminderSyncDomain[],
  options?: {
    providedSettings?: ReminderSettings;
    now?: Date;
  },
): Promise<ReminderSyncResult> {
  if (!isNativeNotificationPlatform()) {
    return { ok: true, skipped: "unsupported_platform", failedDomains: [] };
  }
  if (domains.length === 0) {
    return { ok: true, failedDomains: [] };
  }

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
): Promise<ReminderSyncResult> {
  if (!isNativeNotificationPlatform()) {
    return { ok: true, skipped: "unsupported_platform", failedDomains: [] };
  }

  clearDebouncedInvalidation();
  return syncReminderDomains(ALL_REMINDER_SYNC_DOMAINS, {
    providedSettings,
    now,
  });
}
