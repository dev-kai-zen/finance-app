import { useEffect } from "react";
import { AppState } from "react-native";
import Constants from "expo-constants";
import { logTelemetryEvent } from "@/infrastructure/telemetry";
import { scheduleAfterInteractions } from "@/utils/schedule-after-interactions";
import { initializeTelemetrySettings } from "../services/telemetry-settings.service";

const RETRY_DELAY_MS = 1500;

export function TelemetryProcessor(): null {
  useEffect(() => {
    let disposed = false;
    let initialized = false;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    let appStateSub: { remove?: () => void } | null = null;

    const clearRetryTimer = () => {
      if (retryTimer !== null) {
        clearTimeout(retryTimer);
        retryTimer = null;
      }
    };

    const cleanupRetryListeners = () => {
      clearRetryTimer();
      appStateSub?.remove?.();
      appStateSub = null;
    };

    const attemptInitialize = () => {
      if (disposed || initialized) return;
      const ok = initializeTelemetrySettings();
      if (ok) {
        initialized = true;
        cleanupRetryListeners();
        logTelemetryEvent("app_launched", {
          is_first_launch: false,
          app_version: Constants.expoConfig?.version ?? "1.6.2",
        });
        return;
      }

      if (!appStateSub && typeof AppState?.addEventListener === "function") {
        appStateSub = AppState.addEventListener("change", (nextState) => {
          if (disposed || initialized) return;
          if (nextState === "active") {
            clearRetryTimer();
            retryTimer = setTimeout(attemptInitialize, RETRY_DELAY_MS);
          } else {
            clearRetryTimer();
          }
        });
      }

      if (retryTimer === null) {
        retryTimer = setTimeout(() => {
          retryTimer = null;
          attemptInitialize();
        }, RETRY_DELAY_MS);
      }
    };

    const cancel = scheduleAfterInteractions(attemptInitialize);

    return () => {
      disposed = true;
      cancel();
      cleanupRetryListeners();
    };
  }, []);

  return null;
}
