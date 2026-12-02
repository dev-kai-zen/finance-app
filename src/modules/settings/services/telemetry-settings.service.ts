import { db, type DbContext } from "@/infrastructure/database/client";
import { subscribeToDatabaseReplacement } from "@/infrastructure/database/database-replacement";
import {
  syncTelemetryConsent,
  type TelemetryPrivacyPreferences,
} from "@/infrastructure/telemetry";
import {
  CRASH_REPORTS_SETTING_KEY,
  USAGE_ANALYTICS_SETTING_KEY,
} from "../constants/settings.constants";
import {
  getSettingsByKey,
} from "../repositories/settings.repository";
import { persistSettingsEntries } from "./persist-settings.service";

type TelemetrySettingsListener = (prefs: TelemetryPrivacyPreferences) => void;
const listeners = new Set<TelemetrySettingsListener>();

export interface TelemetrySettingsReadResult {
  preferences: TelemetryPrivacyPreferences;
  ok: boolean;
  error: Error | null;
}

const FAIL_CLOSED_TELEMETRY_PREFERENCES: TelemetryPrivacyPreferences = {
  usageAnalyticsEnabled: false,
  crashReportsEnabled: false,
};

let cachedPreferencesDb: unknown = null;
let cachedPreferences: TelemetryPrivacyPreferences | null = null;

export function invalidateTelemetrySettingsCache(): void {
  cachedPreferences = null;
  cachedPreferencesDb = null;
}

subscribeToDatabaseReplacement(invalidateTelemetrySettingsCache);

export function subscribeToTelemetrySettings(
  listener: TelemetrySettingsListener,
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notifyListeners(prefs: TelemetryPrivacyPreferences): void {
  listeners.forEach((listener) => {
    try {
      listener(prefs);
    } catch {
      // Ignore
    }
  });
}

export function readTelemetryPrivacySettings(
  context?: DbContext,
): TelemetrySettingsReadResult {
  if (!context && cachedPreferences !== null && cachedPreferencesDb === db) {
    return {
      preferences: cachedPreferences,
      ok: true,
      error: null,
    };
  }

  try {
    const entries = getSettingsByKey(
      [USAGE_ANALYTICS_SETTING_KEY, CRASH_REPORTS_SETTING_KEY],
      context,
    );

    const usageVal = entries[USAGE_ANALYTICS_SETTING_KEY];
    const crashVal = entries[CRASH_REPORTS_SETTING_KEY];

    const preferences: TelemetryPrivacyPreferences = {
      // Preserve existing first-install defaults when keys are genuinely absent (Q-SET03)
      usageAnalyticsEnabled: usageVal !== undefined ? usageVal === "true" : true,
      crashReportsEnabled: crashVal !== undefined ? crashVal === "true" : true,
    };

    if (!context) {
      cachedPreferencesDb = db;
      cachedPreferences = preferences;
    }

    return {
      preferences,
      ok: true,
      error: null,
    };
  } catch (cause) {
    // Fail closed on read errors without caching so subsequent retries reload SQLite
    return {
      preferences: { ...FAIL_CLOSED_TELEMETRY_PREFERENCES },
      ok: false,
      error: cause instanceof Error ? cause : new Error(String(cause)),
    };
  }
}

export function getTelemetryPrivacySettings(
  context?: DbContext,
): TelemetryPrivacyPreferences {
  return readTelemetryPrivacySettings(context).preferences;
}

export function initializeTelemetrySettings(context?: DbContext): boolean {
  const result = readTelemetryPrivacySettings(context);
  void syncTelemetryConsent(result.preferences);
  if (result.ok) {
    notifyListeners(result.preferences);
  }
  return result.ok;
}

function updateSingleTelemetrySetting(
  field: keyof TelemetryPrivacyPreferences,
  key: string,
  enabled: boolean,
  context?: DbContext,
  now = new Date(),
): void {
  const preRead = readTelemetryPrivacySettings(context);

  persistSettingsEntries(
    { [key]: enabled ? "true" : "false" },
    context,
    now,
  );

  let updated: TelemetryPrivacyPreferences;
  let canCache = false;

  if (preRead.ok) {
    updated = {
      ...preRead.preferences,
      [field]: enabled,
    };
    canCache = true;
  } else {
    const postRead = readTelemetryPrivacySettings(context);
    if (postRead.ok) {
      updated = {
        ...postRead.preferences,
        [field]: enabled,
      };
      canCache = true;
    } else {
      updated = {
        ...FAIL_CLOSED_TELEMETRY_PREFERENCES,
        [field]: enabled,
      };
    }
  }

  if (!context && canCache) {
    cachedPreferencesDb = db;
    cachedPreferences = updated;
  } else {
    invalidateTelemetrySettingsCache();
  }
  void syncTelemetryConsent(updated);
  notifyListeners(updated);
}

export function setUsageAnalyticsSetting(
  enabled: boolean,
  context?: DbContext,
  now = new Date(),
): void {
  updateSingleTelemetrySetting(
    "usageAnalyticsEnabled",
    USAGE_ANALYTICS_SETTING_KEY,
    enabled,
    context,
    now,
  );
}

export function setCrashReportsSetting(
  enabled: boolean,
  context?: DbContext,
  now = new Date(),
): void {
  updateSingleTelemetrySetting(
    "crashReportsEnabled",
    CRASH_REPORTS_SETTING_KEY,
    enabled,
    context,
    now,
  );
}
