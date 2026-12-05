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

export interface UseInAppUpdateOptions {
  /**
   * When false, defers native Play Core status/result listener initialization until enabled.
   * Defaults to true.
   */
  enabled?: boolean;
  /**
   * When false, suppresses React `setProgress` state updates on native byte-progress events
   * when the caller renders no progress UI. Defaults to true.
   */
  trackProgress?: boolean;
}

export function useInAppUpdate(options?: UseInAppUpdateOptions) {
  const enabled = options?.enabled ?? true;
  const trackProgress = options?.trackProgress ?? true;

  const [status, setStatus] = useState<AppUpdateStatus>(
    () => appUpdateSessionState.status
  );
  const [progress, setProgress] = useState<AppUpdateDownloadProgress | null>(
    () => (trackProgress ? appUpdateSessionState.progress : null)
  );
  const [isPromptDismissed, setIsPromptDismissed] = useState(
    () => appUpdateSessionState.isPromptDismissed
  );

  const inFlightRef = useRef(false);
  const isMountedRef = useRef(true);

  const updateStatus = useCallback((next: AppUpdateStatus) => {
    const prev = appUpdateSessionState.status;
    appUpdateSessionState.status = next;
    if (prev !== next) {
      setStatus(next);
    }
  }, []);

  const updateProgress = useCallback(
    (next: AppUpdateDownloadProgress | null) => {
      appUpdateSessionState.progress = next;
      if (trackProgress) {
        setProgress(next);
      }
    },
    [trackProgress]
  );

  const updatePromptDismissed = useCallback((dismissed: boolean) => {
    const prev = appUpdateSessionState.isPromptDismissed;
    appUpdateSessionState.isPromptDismissed = dismissed;
    if (prev !== dismissed) {
      setIsPromptDismissed(dismissed);
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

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
  }, [enabled, updateProgress, updatePromptDismissed, updateStatus]);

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

