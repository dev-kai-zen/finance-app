import { useEffect, useRef } from "react";
import { AppState, type AppStateStatus } from "react-native";

import { useWorkspace } from "@/modules/onboarding";
import { appLockLifecycle, useAppLock } from "@/modules/security";
import {
  isVersionHistoryPending,
  subscribeToVersionHistory,
} from "@/modules/version-history";
import { useInAppUpdate } from "../hooks/use-in-app-update";
import { appUpdateSessionState } from "../services/in-app-update.service";
import { InAppUpdateBanner } from "./in-app-update-banner";

export const INITIAL_CHECK_DELAY_MS = 1500;
export const RESUME_CHECK_DELAY_MS = 1500;
export const RESUME_CHECK_COOLDOWN_MS = 15 * 60 * 1000;

function safeIsVersionHistoryPending(): boolean {
  try {
    return isVersionHistoryPending();
  } catch {
    return false;
  }
}

export function InAppUpdateProcessor() {
  const { state } = useWorkspace();
  const { isLocked, isReady } = useAppLock();
  const isEligible = isReady && !isLocked && state.status === "completed";
  if (isEligible) {
    appUpdateSessionState.hasActivated = true;
  }

  const {
    isDownloaded,
    checkAndUpdate,
    completeUpdate,
    dismissDownloadedPrompt,
  } = useInAppUpdate({
    enabled: isEligible || appUpdateSessionState.hasActivated,
    trackProgress: false,
  });

  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isReady || isLocked || state.status !== "completed") return;
    if (appUpdateSessionState.hasChecked) return;

    let initialTimer: ReturnType<typeof setTimeout> | null = null;
    let unsubscribeVersionHistory: (() => void) | null = null;

    const clearInitialTimer = () => {
      if (initialTimer !== null) {
        clearTimeout(initialTimer);
        initialTimer = null;
      }
    };

    const scheduleInitialCheck = () => {
      if (appUpdateSessionState.hasChecked) return;
      if (safeIsVersionHistoryPending()) return;
      clearInitialTimer();
      initialTimer = setTimeout(() => {
        initialTimer = null;
        if (appLockLifecycle.getIsLocked()) return;
        if (safeIsVersionHistoryPending()) return;
        appUpdateSessionState.hasChecked = true;
        appUpdateSessionState.lastCheckAt = Date.now();
        void checkAndUpdate();
      }, INITIAL_CHECK_DELAY_MS);
    };

    if (safeIsVersionHistoryPending()) {
      unsubscribeVersionHistory = subscribeToVersionHistory(() => {
        if (!safeIsVersionHistoryPending()) {
          unsubscribeVersionHistory?.();
          unsubscribeVersionHistory = null;
          scheduleInitialCheck();
        }
      });
    } else {
      scheduleInitialCheck();
    }

    return () => {
      clearInitialTimer();
      unsubscribeVersionHistory?.();
    };
  }, [state.status, isLocked, isReady, checkAndUpdate]);

  useEffect(() => {
    if (!isReady || isLocked || state.status !== "completed") return;

    const clearResumeTimer = () => {
      if (resumeTimerRef.current !== null) {
        clearTimeout(resumeTimerRef.current);
        resumeTimerRef.current = null;
      }
    };

    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (nextState !== "active") {
        clearResumeTimer();
        return;
      }

      if (
        state.status !== "completed" ||
        appLockLifecycle.getIsLocked() ||
        !appUpdateSessionState.hasChecked
      ) {
        return;
      }

      if (
        Date.now() - appUpdateSessionState.lastCheckAt <
        RESUME_CHECK_COOLDOWN_MS
      ) {
        return;
      }

      clearResumeTimer();
      resumeTimerRef.current = setTimeout(() => {
        resumeTimerRef.current = null;
        if (appLockLifecycle.getIsLocked()) return;
        if (safeIsVersionHistoryPending()) return;
        if (
          Date.now() - appUpdateSessionState.lastCheckAt <
          RESUME_CHECK_COOLDOWN_MS
        ) {
          return;
        }
        appUpdateSessionState.lastCheckAt = Date.now();
        void checkAndUpdate();
      }, RESUME_CHECK_DELAY_MS);
    };

    const subscription = AppState.addEventListener("change", handleAppStateChange);
    return () => {
      clearResumeTimer();
      subscription.remove();
    };
  }, [state.status, isLocked, isReady, checkAndUpdate]);

  return (
    <InAppUpdateBanner
      onDismiss={dismissDownloadedPrompt}
      onRestart={completeUpdate}
      visible={isDownloaded && isReady && !isLocked}
    />
  );
}

