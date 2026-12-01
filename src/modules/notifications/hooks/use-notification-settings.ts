import { useCallback, useEffect, useState } from "react";
import { getReminderSettings } from "../repositories/reminder-settings.repository";
import { persistReminderSettings } from "../services/persist-reminder-settings.service";
import {
  getLastReminderSyncStatus,
  subscribeToReminderSyncStatus,
  syncAllReminders,
} from "../services/sync-all-reminders.service";
import {
  checkNotificationPermissions,
  requestNotificationPermissions,
} from "../services/notification-permissions.service";
import type {
  ReminderSettings,
  ReminderSyncStatus,
} from "../types/notification.types";

export function useNotificationSettings() {
  const [settings, setSettings] = useState<ReminderSettings>(() =>
    getReminderSettings(),
  );
  const [syncStatus, setSyncStatus] = useState<ReminderSyncStatus>(() =>
    getLastReminderSyncStatus(),
  );
  const [isRetryingSync, setIsRetryingSync] = useState(false);

  useEffect(() => {
    setSettings(getReminderSettings());
    setSyncStatus(getLastReminderSyncStatus());
    return subscribeToReminderSyncStatus((nextStatus) => {
      setSyncStatus(nextStatus);
    });
  }, []);

  const retryReminderSync = useCallback(async () => {
    setIsRetryingSync(true);
    try {
      const result = await syncAllReminders();
      return result.ok;
    } finally {
      setIsRetryingSync(false);
    }
  }, []);

  const updateSetting = useCallback(
    async <K extends keyof ReminderSettings>(
      key: K,
      value: ReminderSettings[K],
    ) => {
      // If turning on a reminder, ensure permissions are requested
      if (
        (key === "dailyReminderEnabled" ||
          key === "monthlySummaryReminderEnabled" ||
          key === "creditCardsReminderEnabled" ||
          key === "creditLimitAlertsEnabled" ||
          key === "scheduledTransactionsReminderEnabled" ||
          key === "budgetThresholdAlertsEnabled" ||
          key === "savingsGoalAlertsEnabled") &&
        value === true
      ) {
        const hasPermission = await checkNotificationPermissions();
        if (!hasPermission) {
          const granted = await requestNotificationPermissions();
          if (!granted) {
            // Permission denied, do not enable
            return false;
          }
        }
      }

      setSettings((prev) => {
        const next = { ...prev, [key]: value };
        persistReminderSettings({ [key]: value });
        syncAllReminders(next);
        return next;
      });

      return true;
    },
    [],
  );

  const toggleLeadDay = useCallback(
    (
      target: "creditCardsLeadDays" | "scheduledTransactionsLeadDays",
      day: number,
    ) => {
      setSettings((prev) => {
        const currentDays = prev[target];
        let nextDays: number[];
        if (currentDays.includes(day)) {
          // Keep at least one lead day selected
          if (currentDays.length === 1) return prev;
          nextDays = currentDays.filter((d) => d !== day);
        } else {
          nextDays = [...currentDays, day].sort((a, b) => a - b);
        }

        const next = { ...prev, [target]: nextDays };
        persistReminderSettings({ [target]: nextDays });
        syncAllReminders(next);
        return next;
      });
    },
    [],
  );

  return {
    settings,
    updateSetting,
    toggleLeadDay,
    syncStatus,
    syncWarning: !syncStatus.ok,
    isRetryingSync,
    retryReminderSync,
  };
}
