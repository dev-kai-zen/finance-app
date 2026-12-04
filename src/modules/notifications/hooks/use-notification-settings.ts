import { useCallback, useEffect, useRef, useState } from "react";
import { subscribeToDatabaseReplacement } from "@/infrastructure/database/database-replacement";
import { scheduleAfterPaint } from "@/utils/schedule-after-paint";
import { DEFAULT_REMINDER_SETTINGS } from "../constants/reminder-settings.constants";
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

const PERMISSION_GATED_KEYS = new Set<keyof ReminderSettings>([
  "dailyReminderEnabled",
  "monthlySummaryReminderEnabled",
  "creditCardsReminderEnabled",
  "creditLimitAlertsEnabled",
  "scheduledTransactionsReminderEnabled",
  "budgetThresholdAlertsEnabled",
  "savingsGoalAlertsEnabled",
]);

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export type UpdateSettingResult =
  | { ok: true }
  | { ok: false; reason: "permission" | "persist" };

export function useNotificationSettings() {
  const [settings, setSettings] = useState<ReminderSettings>(
    DEFAULT_REMINDER_SETTINGS,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<ReminderSyncStatus>(() =>
    getLastReminderSyncStatus(),
  );
  const [isRetryingSync, setIsRetryingSync] = useState(false);

  const settingsRef = useRef<ReminderSettings>(DEFAULT_REMINDER_SETTINGS);
  const mountedRef = useRef(true);
  const cancelLoadRef = useRef<(() => void) | null>(null);
  const loadRequestIdRef = useRef(0);

  const loadSettings = useCallback(() => {
    cancelLoadRef.current?.();
    cancelLoadRef.current = null;

    const requestId = loadRequestIdRef.current + 1;
    loadRequestIdRef.current = requestId;

    setIsLoading(true);
    setLoadError(null);

    cancelLoadRef.current = scheduleAfterPaint(() => {
      cancelLoadRef.current = null;
      if (!mountedRef.current || requestId !== loadRequestIdRef.current) {
        return;
      }

      try {
        const loaded = getReminderSettings();
        settingsRef.current = loaded;
        setSettings(loaded);
        setLoadError(null);
      } catch (error) {
        setLoadError(toErrorMessage(error));
      } finally {
        setIsLoading(false);
      }
    });
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    loadSettings();
    setSyncStatus(getLastReminderSyncStatus());

    const unsubscribeSync = subscribeToReminderSyncStatus((nextStatus) => {
      if (mountedRef.current) {
        setSyncStatus(nextStatus);
      }
    });

    const unsubscribeDb = subscribeToDatabaseReplacement(() => {
      if (!mountedRef.current) return;
      setSaveError(null);
      loadSettings();
    });

    return () => {
      mountedRef.current = false;
      cancelLoadRef.current?.();
      cancelLoadRef.current = null;
      unsubscribeSync();
      unsubscribeDb();
    };
  }, [loadSettings]);

  const clearSaveError = useCallback(() => {
    setSaveError(null);
  }, []);

  const retryReminderSync = useCallback(async () => {
    setIsRetryingSync(true);
    try {
      const result = await syncAllReminders();
      return result.ok;
    } finally {
      if (mountedRef.current) {
        setIsRetryingSync(false);
      }
    }
  }, []);

  const updateSetting = useCallback(
    async <K extends keyof ReminderSettings>(
      key: K,
      value: ReminderSettings[K],
    ): Promise<UpdateSettingResult> => {
      // If turning on a reminder, ensure permissions are requested first
      if (PERMISSION_GATED_KEYS.has(key) && value === true) {
        const hasPermission = await checkNotificationPermissions();
        if (!hasPermission) {
          const granted = await requestNotificationPermissions();
          if (!granted) {
            return { ok: false, reason: "permission" };
          }
        }
      }

      try {
        const normalized = persistReminderSettings({ [key]: value });
        const committed: ReminderSettings = {
          ...settingsRef.current,
          ...normalized,
        };
        settingsRef.current = committed;
        if (mountedRef.current) {
          setSaveError(null);
          setSettings(committed);
        }
        void syncAllReminders(committed);
        return { ok: true };
      } catch (error) {
        if (mountedRef.current) {
          setSaveError(toErrorMessage(error));
        }
        return { ok: false, reason: "persist" };
      }
    },
    [],
  );

  const toggleLeadDay = useCallback(
    (
      target: "creditCardsLeadDays" | "scheduledTransactionsLeadDays",
      day: number,
    ): boolean => {
      const currentDays = settingsRef.current[target];
      let nextDays: number[];
      if (currentDays.includes(day)) {
        // Keep at least one lead day selected
        if (currentDays.length === 1) return false;
        nextDays = currentDays.filter((d) => d !== day);
      } else {
        nextDays = [...currentDays, day].sort((a, b) => a - b);
      }

      try {
        const normalized = persistReminderSettings({ [target]: nextDays });
        const committed: ReminderSettings = {
          ...settingsRef.current,
          ...normalized,
        };
        settingsRef.current = committed;
        if (mountedRef.current) {
          setSaveError(null);
          setSettings(committed);
        }
        void syncAllReminders(committed);
        return true;
      } catch (error) {
        if (mountedRef.current) {
          setSaveError(toErrorMessage(error));
        }
        return false;
      }
    },
    [],
  );

  return {
    settings,
    isLoading,
    loadError,
    saveError,
    retryLoad: loadSettings,
    clearSaveError,
    updateSetting,
    toggleLeadDay,
    syncStatus,
    syncWarning: !syncStatus.ok,
    isRetryingSync,
    retryReminderSync,
  };
}
