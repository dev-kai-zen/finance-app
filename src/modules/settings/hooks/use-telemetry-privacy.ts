import { useCallback, useEffect, useRef, useState } from "react";
import {
  getTelemetryPrivacySettings,
  setCrashReportsSetting,
  setUsageAnalyticsSetting,
  subscribeToTelemetrySettings,
} from "../services/telemetry-settings.service";
import { scheduleDeferredPreferenceWrite } from "../utils/deferred-preference-write";
import type { TelemetryPrivacyPreferences } from "@/infrastructure/telemetry";

const USAGE_ANALYTICS_WRITE_KEY = "telemetry.usageAnalytics";
const CRASH_REPORTS_WRITE_KEY = "telemetry.crashReports";

export function useTelemetryPrivacy() {
  const [preferences, setPreferences] = useState<TelemetryPrivacyPreferences>(() =>
    getTelemetryPrivacySettings(),
  );
  const [error, setError] = useState<Error | null>(null);
  const preferencesRef = useRef(preferences);
  preferencesRef.current = preferences;
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    const unsubscribe = subscribeToTelemetrySettings((nextPrefs) => {
      if (!isMountedRef.current) return;
      preferencesRef.current = nextPrefs;
      setPreferences(nextPrefs);
      setError(null);
    });
    return () => {
      isMountedRef.current = false;
      unsubscribe();
    };
  }, []);

  const setUsageAnalytics = useCallback(
    (enabled: boolean, onComplete?: () => void) => {
      const previous = preferencesRef.current;
      const optimistic: TelemetryPrivacyPreferences = {
        ...previous,
        usageAnalyticsEnabled: enabled,
      };
      preferencesRef.current = optimistic;
      setPreferences(optimistic);
      setError(null);
      scheduleDeferredPreferenceWrite({
        key: USAGE_ANALYTICS_WRITE_KEY,
        write: () => {
          setUsageAnalyticsSetting(enabled);
        },
        onSuccess: () => {
          if (!isMountedRef.current) return;
          setError(null);
        },
        onError: (cause) => {
          if (!isMountedRef.current) return;
          let fallback = previous;
          try {
            fallback = getTelemetryPrivacySettings();
          } catch {
            // Keep previous local state if storage cannot be read
          }
          preferencesRef.current = fallback;
          setPreferences(fallback);
          setError(cause);
        },
        onSettled: onComplete,
      });
    },
    [],
  );

  const setCrashReports = useCallback(
    (enabled: boolean, onComplete?: () => void) => {
      const previous = preferencesRef.current;
      const optimistic: TelemetryPrivacyPreferences = {
        ...previous,
        crashReportsEnabled: enabled,
      };
      preferencesRef.current = optimistic;
      setPreferences(optimistic);
      setError(null);
      scheduleDeferredPreferenceWrite({
        key: CRASH_REPORTS_WRITE_KEY,
        write: () => {
          setCrashReportsSetting(enabled);
        },
        onSuccess: () => {
          if (!isMountedRef.current) return;
          setError(null);
        },
        onError: (cause) => {
          if (!isMountedRef.current) return;
          let fallback = previous;
          try {
            fallback = getTelemetryPrivacySettings();
          } catch {
            // Keep previous local state if storage cannot be read
          }
          preferencesRef.current = fallback;
          setPreferences(fallback);
          setError(cause);
        },
        onSettled: onComplete,
      });
    },
    [],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    usageAnalyticsEnabled: preferences.usageAnalyticsEnabled,
    crashReportsEnabled: preferences.crashReportsEnabled,
    error,
    clearError,
    setUsageAnalytics,
    setCrashReports,
  };
}
