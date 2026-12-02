import { useCallback, useEffect, useRef, useState } from "react";
import { scheduleAfterPaint } from "@/utils/schedule-after-paint";
import {
  getTelemetryPrivacySettings,
  setCrashReportsSetting,
  setUsageAnalyticsSetting,
  subscribeToTelemetrySettings,
} from "../services/telemetry-settings.service";
import type { TelemetryPrivacyPreferences } from "@/infrastructure/telemetry";

export function useTelemetryPrivacy() {
  const [preferences, setPreferences] = useState<TelemetryPrivacyPreferences>(() =>
    getTelemetryPrivacySettings(),
  );
  const [error, setError] = useState<Error | null>(null);
  const preferencesRef = useRef(preferences);
  preferencesRef.current = preferences;

  useEffect(() => {
    return subscribeToTelemetrySettings((nextPrefs) => {
      preferencesRef.current = nextPrefs;
      setPreferences(nextPrefs);
      setError(null);
    });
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
      scheduleAfterPaint(() => {
        try {
          setUsageAnalyticsSetting(enabled);
        } catch (cause) {
          let fallback = previous;
          try {
            fallback = getTelemetryPrivacySettings();
          } catch {
            // Keep previous local state if storage cannot be read
          }
          preferencesRef.current = fallback;
          setPreferences(fallback);
          setError(cause instanceof Error ? cause : new Error(String(cause)));
        } finally {
          requestAnimationFrame(() => {
            onComplete?.();
          });
        }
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
      scheduleAfterPaint(() => {
        try {
          setCrashReportsSetting(enabled);
        } catch (cause) {
          let fallback = previous;
          try {
            fallback = getTelemetryPrivacySettings();
          } catch {
            // Keep previous local state if storage cannot be read
          }
          preferencesRef.current = fallback;
          setPreferences(fallback);
          setError(cause instanceof Error ? cause : new Error(String(cause)));
        } finally {
          requestAnimationFrame(() => {
            onComplete?.();
          });
        }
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
