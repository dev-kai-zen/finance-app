import { useEffect, useRef } from "react";
import { AppState, type AppStateStatus } from "react-native";

import { useWorkspace } from "@/modules/onboarding";
import { appLockLifecycle, useAppLock } from "@/modules/security";
import { useInAppUpdate } from "../hooks/use-in-app-update";
import { InAppUpdateBanner } from "./in-app-update-banner";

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

  useEffect(() => {
    if (!isReady || isLocked || state.status !== "completed") return;

    if (!hasCheckedRef.current) {
      const timer = setTimeout(() => {
        if (appLockLifecycle.getIsLocked()) return;
        hasCheckedRef.current = true;
        void checkAndUpdate();
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [state.status, isLocked, isReady, checkAndUpdate]);

  useEffect(() => {
    if (!isReady || isLocked || state.status !== "completed") return;

    const handleAppStateChange = (nextState: AppStateStatus) => {
      if (
        nextState === "active" &&
        state.status === "completed" &&
        !appLockLifecycle.getIsLocked()
      ) {
        void checkAndUpdate();
      }
    };

    const subscription = AppState.addEventListener("change", handleAppStateChange);
    return () => subscription.remove();
  }, [state.status, isLocked, isReady, checkAndUpdate]);

  return (
    <InAppUpdateBanner
      onDismiss={dismissDownloadedPrompt}
      onRestart={completeUpdate}
      visible={isDownloaded && isReady && !isLocked}
    />
  );
}

