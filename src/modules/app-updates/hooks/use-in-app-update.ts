import { useCallback, useEffect, useRef, useState } from "react";
import { appLockLifecycle } from "@/modules/security";
import {
  addUpdateResultListener,
  addUpdateStatusListener,
  appUpdateSessionState,
  checkAppUpdate,
  completeFlexibleUpdate,
  IAUInstallStatus,
  startAppUpdate,
} from "../services/in-app-update.service";
import type {
  AppUpdateDownloadProgress,
  AppUpdateStatus,
} from "../types/app-updates.types";

export function useInAppUpdate() {
  const [status, setStatus] = useState<AppUpdateStatus>(
    () => appUpdateSessionState.status
  );
  const [progress, setProgress] = useState<AppUpdateDownloadProgress | null>(
    () => appUpdateSessionState.progress
  );
  const [isPromptDismissed, setIsPromptDismissed] = useState(
    () => appUpdateSessionState.isPromptDismissed
  );

  const inFlightRef = useRef(false);
  const isMountedRef = useRef(true);

  const updateStatus = useCallback((next: AppUpdateStatus) => {
    appUpdateSessionState.status = next;
    setStatus(next);
  }, []);

  const updateProgress = useCallback(
    (next: AppUpdateDownloadProgress | null) => {
      appUpdateSessionState.progress = next;
      setProgress(next);
    },
    []
  );

  const updatePromptDismissed = useCallback((dismissed: boolean) => {
    appUpdateSessionState.isPromptDismissed = dismissed;
    setIsPromptDismissed(dismissed);
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const unsubscribeStatus = addUpdateStatusListener(
      (installStatus, downloadProgress) => {
        if (!isMountedRef.current || typeof installStatus !== "number") return;
        if (downloadProgress) {
          updateProgress(downloadProgress);
        }

        switch (installStatus) {
          case IAUInstallStatus.PENDING:
          case IAUInstallStatus.DOWNLOADING:
            updateStatus("downloading");
            break;
          case IAUInstallStatus.DOWNLOADED:
            updateStatus("downloaded");
            updatePromptDismissed(false);
            break;
          case IAUInstallStatus.INSTALLING:
            // Keep current status until Play finishes (INSTALLED) or reports FAILED.
            break;
          case IAUInstallStatus.CANCELED:
            updateProgress(null);
            updateStatus("idle");
            break;
          case IAUInstallStatus.FAILED:
            updateProgress(null);
            updateStatus("failed");
            break;
          case IAUInstallStatus.INSTALLED:
            updateProgress(null);
            updateStatus("idle");
            break;
          default:
            break;
        }
      }
    );

    const unsubscribeResult = addUpdateResultListener((result) => {
      if (!isMountedRef.current) return;
      if (result === IAUInstallStatus.CANCELED) {
        if (!appUpdateSessionState.lastPromptedImmediate) {
          appUpdateSessionState.flexibleDeclined = true;
        }
        if (appUpdateSessionState.status === "available") {
          updateStatus("idle");
        }
      }
    });

    return () => {
      unsubscribeStatus();
      unsubscribeResult();
    };
  }, [updateProgress, updatePromptDismissed, updateStatus]);

  const checkAndUpdate = useCallback(
    async (options?: { immediate?: boolean }) => {
      if (appLockLifecycle.getIsLocked()) return;
      if (inFlightRef.current) return;
      if (
        appUpdateSessionState.status === "checking" ||
        appUpdateSessionState.status === "downloading" ||
        appUpdateSessionState.status === "downloaded"
      ) {
        return;
      }

      const isChecking = (): boolean =>
        appUpdateSessionState.status === "checking";

      inFlightRef.current = true;
      updateStatus("checking");
      try {
        const result = await checkAppUpdate();
        if (!isMountedRef.current) {
          if (isChecking()) {
            appUpdateSessionState.status = "idle";
          }
          return;
        }
        if (appLockLifecycle.getIsLocked()) {
          if (isChecking()) {
            updateStatus("idle");
          }
          return;
        }
        if (!isChecking()) {
          return;
        }

        if (result.shouldUpdate) {
          const isImmediate = Boolean(options?.immediate ?? result.isImmediate);
          if (!isImmediate && result.isFlexible === false) {
            if (isChecking()) {
              updateStatus("idle");
            }
            return;
          }
          if (!isImmediate && appUpdateSessionState.flexibleDeclined) {
            if (isChecking()) {
              updateStatus("idle");
            }
            return;
          }

          appUpdateSessionState.lastPromptedImmediate = isImmediate;
          updateStatus("available");
          const started = await startAppUpdate({ immediate: isImmediate });
          if (!isMountedRef.current) return;
          if (!started && appUpdateSessionState.status === "available") {
            updateStatus(appLockLifecycle.getIsLocked() ? "idle" : "failed");
          }
        } else if (isChecking()) {
          updateStatus("idle");
        }
      } catch {
        if (isMountedRef.current && isChecking()) {
          updateStatus("failed");
        } else if (!isMountedRef.current && isChecking()) {
          appUpdateSessionState.status = "idle";
        }
      } finally {
        inFlightRef.current = false;
      }
    },
    [updateStatus]
  );

  const completeUpdate = useCallback(() => {
    completeFlexibleUpdate();
  }, []);

  const dismissDownloadedPrompt = useCallback(() => {
    updatePromptDismissed(true);
  }, [updatePromptDismissed]);

  return {
    status,
    progress,
    isDownloaded: status === "downloaded" && !isPromptDismissed,
    isDownloading: status === "downloading",
    checkAndUpdate,
    completeUpdate,
    dismissDownloadedPrompt,
  };
}

