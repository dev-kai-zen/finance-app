import { useEffect, useRef } from "react";
import { AppState, type AppStateStatus } from "react-native";

import { useWorkspace } from "@/modules/onboarding";
import { appLockLifecycle, useAppLock } from "@/modules/security";
import { useInAppUpdate } from "../hooks/use-in-app-update";
import { InAppUpdateBanner } from "./in-app-update-banner";

export const INITIAL_CHECK_DELAY_MS = 1500;
export const RESUME_CHECK_DELAY_MS = 1500;
export const RESUME_CHECK_COOLDOWN_MS = 15 * 60 * 1000;

export function InAppUpdateProcessor() {
  const { state } = useWorkspace();
  const { isLocked, isReady } = useAppLock();
  const {
    isDownloaded,
    checkAndUpdate,
    completeUpdate,
    dismissDownloadedPrompt,
  } = useInAppUpdate();

  const hasCheckedRef = useRef(false);
  const lastCheckAtRef = useRef(0);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isReady || isLocked || state.status !== "completed") return;

    if (!hasCheckedRef.current) {
      const timer = setTimeout(() => {
        if (appLockLifecycle.getIsLocked()) return;
        hasCheckedRef.current = true;
        lastCheckAtRef.current = Date.now();
        void checkAndUpdate();
      }, INITIAL_CHECK_DELAY_MS);

      return () => clearTimeout(timer);
    }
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
        !hasCheckedRef.current
      ) {
        return;
      }

      if (Date.now() - lastCheckAtRef.current < RESUME_CHECK_COOLDOWN_MS) {
        return;
      }

      clearResumeTimer();
      resumeTimerRef.current = setTimeout(() => {
        resumeTimerRef.current = null;
        if (appLockLifecycle.getIsLocked()) return;
        if (Date.now() - lastCheckAtRef.current < RESUME_CHECK_COOLDOWN_MS) {
          return;
        }
        lastCheckAtRef.current = Date.now();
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

