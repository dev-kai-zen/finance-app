import { useCallback, useEffect, useRef, useState } from "react";
import { appLockLifecycle } from "@/modules/security";
import {
  addUpdateResultListener,
  addUpdateStatusListener,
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
  const [status, setStatus] = useState<AppUpdateStatus>("idle");
  const [progress, setProgress] = useState<AppUpdateDownloadProgress | null>(null);
  const [isPromptDismissed, setIsPromptDismissed] = useState(false);

  const statusRef = useRef<AppUpdateStatus>("idle");
  const inFlightRef = useRef(false);
  const isMountedRef = useRef(true);
  const lastPromptedImmediateRef = useRef(false);
  const flexibleDeclinedRef = useRef(false);

  const updateStatus = useCallback((next: AppUpdateStatus) => {
    statusRef.current = next;
    setStatus(next);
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
          setProgress(downloadProgress);
        }

        switch (installStatus) {
          case IAUInstallStatus.PENDING:
          case IAUInstallStatus.DOWNLOADING:
            updateStatus("downloading");
            break;
          case IAUInstallStatus.DOWNLOADED:
            updateStatus("downloaded");
            setIsPromptDismissed(false);
            break;
          case IAUInstallStatus.INSTALLING:
            // Keep current status until Play finishes (INSTALLED) or reports FAILED.
            break;
          case IAUInstallStatus.CANCELED:
            setProgress(null);
            updateStatus("idle");
            break;
          case IAUInstallStatus.FAILED:
            setProgress(null);
            updateStatus("failed");
            break;
          case IAUInstallStatus.INSTALLED:
            setProgress(null);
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
        if (!lastPromptedImmediateRef.current) {
          flexibleDeclinedRef.current = true;
        }
        if (statusRef.current === "available") {
          updateStatus("idle");
        }
      }
    });

    return () => {
      unsubscribeStatus();
      unsubscribeResult();
    };
  }, [updateStatus]);

  const checkAndUpdate = useCallback(
    async (options?: { immediate?: boolean }) => {
      if (appLockLifecycle.getIsLocked()) return;
      if (inFlightRef.current) return;
      if (
        statusRef.current === "checking" ||
        statusRef.current === "downloading" ||
        statusRef.current === "downloaded"
      ) {
        return;
      }

      const isChecking = (): boolean => statusRef.current === "checking";

      inFlightRef.current = true;
      updateStatus("checking");
      try {
        const result = await checkAppUpdate();
        if (!isMountedRef.current) return;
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
          if (!isImmediate && flexibleDeclinedRef.current) {
            if (isChecking()) {
              updateStatus("idle");
            }
            return;
          }

          lastPromptedImmediateRef.current = isImmediate;
          updateStatus("available");
          const started = await startAppUpdate({ immediate: isImmediate });
          if (!isMountedRef.current) return;
          if (!started && statusRef.current === "available") {
            updateStatus(appLockLifecycle.getIsLocked() ? "idle" : "failed");
          }
        } else if (isChecking()) {
          updateStatus("idle");
        }
      } catch {
        if (isMountedRef.current && isChecking()) {
          updateStatus("failed");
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
    setIsPromptDismissed(true);
  }, []);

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

