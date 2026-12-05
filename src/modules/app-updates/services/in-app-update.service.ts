import { Platform } from "react-native";
import * as Application from "expo-application";
import SpInAppUpdates, {
  IAUUpdateKind,
  IAUInstallStatus,
  type StatusUpdateEvent,
} from "sp-react-native-in-app-updates";
import { appLockLifecycle } from "@/modules/security";

import type {
  AppUpdateCheckResult,
  AppUpdateDownloadProgress,
  AppUpdateStatus,
} from "../types/app-updates.types";

export interface AppUpdateSessionState {
  status: AppUpdateStatus;
  progress: AppUpdateDownloadProgress | null;
  isPromptDismissed: boolean;
  hasActivated: boolean;
  hasChecked: boolean;
  lastCheckAt: number;
  flexibleDeclined: boolean;
  lastPromptedImmediate: boolean;
}

/**
 * Process-wide in-memory session state for App Updates.
 * Survives `<DatabaseProvider>` subtree remounts (e.g. Local Backup / Drive restore)
 * so an already-downloaded update banner is not lost and redundant startup checks
 * are not re-triggered after database replacement.
 */
export const appUpdateSessionState: AppUpdateSessionState = {
  status: "idle",
  progress: null,
  isPromptDismissed: false,
  hasActivated: false,
  hasChecked: false,
  lastCheckAt: 0,
  flexibleDeclined: false,
  lastPromptedImmediate: false,
};

export function resetAppUpdateSessionState(): void {
  appUpdateSessionState.status = "idle";
  appUpdateSessionState.progress = null;
  appUpdateSessionState.isPromptDismissed = false;
  appUpdateSessionState.hasActivated = false;
  appUpdateSessionState.hasChecked = false;
  appUpdateSessionState.lastCheckAt = 0;
  appUpdateSessionState.flexibleDeclined = false;
  appUpdateSessionState.lastPromptedImmediate = false;
}

let inAppUpdatesInstance: SpInAppUpdates | null = null;

function getInAppUpdatesInstance(): SpInAppUpdates | null {
  if (Platform.OS !== "android") return null;

  if (!inAppUpdatesInstance) {
    try {
      inAppUpdatesInstance = new SpInAppUpdates(false);
    } catch (error) {
      if (__DEV__) {
        console.warn("[InAppUpdates] Failed to initialize in-app updates instance:", error);
      }
      return null;
    }
  }

  return inAppUpdatesInstance;
}

/**
 * Compares Android numeric version codes (`availableVersionCode` vs `nativeBuildVersion`).
 * Fails closed (`0`) if either value is missing or non-numeric so semver strings are never
 * compared against integer version codes.
 */
export function compareAndroidVersionCodes(
  storeVersion: string,
  localVersion: string
): -1 | 0 | 1 {
  const trimmedStore = storeVersion.trim();
  const trimmedLocal = localVersion.trim();
  if (!/^\d+$/.test(trimmedStore) || !/^\d+$/.test(trimmedLocal)) {
    return 0;
  }

  const storeCode = Number(trimmedStore);
  const localCode = Number(trimmedLocal);
  if (!Number.isSafeInteger(storeCode) || !Number.isSafeInteger(localCode)) {
    return 0;
  }

  if (storeCode > localCode) return 1;
  if (storeCode < localCode) return -1;
  return 0;
}

/**
 * Checks Google Play Store for an available update.
 * Gracefully handles non-Play Store and dev builds.
 */
export async function checkAppUpdate(): Promise<AppUpdateCheckResult> {
  if (Platform.OS !== "android") {
    return { shouldUpdate: false };
  }

  const instance = getInAppUpdatesInstance();
  if (!instance) {
    return { shouldUpdate: false };
  }

  try {
    const curVersion = Application.nativeBuildVersion?.trim() || undefined;
    const result = await instance.checkNeedsUpdate({
      ...(curVersion ? { curVersion } : {}),
      customVersionComparator: compareAndroidVersionCodes,
    });

    if (!result?.shouldUpdate) {
      return { shouldUpdate: false, storeVersion: result?.storeVersion };
    }

    const other = result.other as
      | {
          isImmediateUpdateAllowed?: boolean;
          isFlexibleUpdateAllowed?: boolean;
          updatePriority?: number;
        }
      | undefined;

    const isImmediateAllowed = Boolean(other?.isImmediateUpdateAllowed);
    const isFlexibleAllowed = other?.isFlexibleUpdateAllowed !== false;

    const isImmediate =
      isImmediateAllowed && (other?.updatePriority ?? 0) >= 4;

    const isFlexible = isFlexibleAllowed;

    // Skip prompting when neither update type is allowed or when only Immediate
    // is allowed for a low-priority (< 4) release (Q-UPD02 policy).
    if (!isImmediate && !isFlexible) {
      return {
        shouldUpdate: false,
        storeVersion: result.storeVersion,
        isImmediate: false,
        isFlexible: false,
      };
    }

    return {
      shouldUpdate: true,
      storeVersion: result.storeVersion,
      isImmediate,
      isFlexible,
    };
  } catch (error) {
    if (__DEV__) {
      console.log("[InAppUpdates] In-app update check skipped or unavailable:", error);
    }
    return { shouldUpdate: false };
  }
}

export const UPDATE_INTENT_RESULT_TIMEOUT_MS = 60_000;

/**
 * Starts the official Google Play in-app update flow (Flexible by default, or Immediate for high priority).
 * Returns true if the native update flow launched successfully, false otherwise.
 */
export async function startAppUpdate(options?: {
  immediate?: boolean;
}): Promise<boolean> {
  if (Platform.OS !== "android") return false;
  if (appLockLifecycle.getIsLocked()) return false;

  const instance = getInAppUpdatesInstance();
  if (!instance) return false;

  let started = false;

  try {
    const updateType = options?.immediate
      ? IAUUpdateKind.IMMEDIATE
      : IAUUpdateKind.FLEXIBLE;

    await appLockLifecycle.withLockSuspended(async () => {
      if (appLockLifecycle.getIsLocked()) return;

      if (typeof instance.addIntentSelectionListener !== "function") {
        await instance.startUpdate({ updateType });
        started = true;
        return;
      }

      let settled = false;
      let settle!: () => void;
      const intentResultPromise = new Promise<void>((resolve) => {
        settle = () => {
          if (settled) return;
          settled = true;
          resolve();
        };
      });

      const onIntentResult = () => {
        settle();
      };

      let listenerRegistered = false;
      try {
        instance.addIntentSelectionListener(onIntentResult);
        listenerRegistered = true;
      } catch (listenerError) {
        if (__DEV__) {
          console.log(
            "[InAppUpdates] Unable to attach intent result listener:",
            listenerError
          );
        }
      }

      let timeoutId: ReturnType<typeof setTimeout> | null = null;
      try {
        await instance.startUpdate({ updateType });
        started = true;
        if (listenerRegistered && !settled) {
          timeoutId = setTimeout(settle, UPDATE_INTENT_RESULT_TIMEOUT_MS);
          await intentResultPromise;
        }
      } finally {
        if (timeoutId !== null) {
          clearTimeout(timeoutId);
        }
        if (listenerRegistered) {
          try {
            instance.removeIntentSelectionListener?.(onIntentResult);
          } catch {
            // noop
          }
        }
      }
    });

    return started;
  } catch (error) {
    if (__DEV__) {
      console.log("[InAppUpdates] Failed to start in-app update:", error);
    }
    return false;
  }
}

/**
 * Automatically checks for updates and immediately triggers the Google Play prompt if one is available.
 */
export async function checkAndPromptUpdate(): Promise<void> {
  if (Platform.OS !== "android") return;
  if (appLockLifecycle.getIsLocked()) return;

  try {
    const checkResult = await checkAppUpdate();
    if (!checkResult.shouldUpdate) return;

    await startAppUpdate({ immediate: checkResult.isImmediate });
  } catch (error) {
    if (__DEV__) {
      console.log("[InAppUpdates] Automatic prompt failed:", error);
    }
  }
}

/**
 * Completes a flexible update by restarting the application and applying the downloaded files.
 * Returns true if the native install request was dispatched, false otherwise.
 */
export function completeFlexibleUpdate(): boolean {
  if (Platform.OS !== "android") return false;

  const instance = getInAppUpdatesInstance();
  if (!instance) return false;

  try {
    instance.installUpdate();
    return true;
  } catch (error) {
    if (__DEV__) {
      console.error("[InAppUpdates] Failed to complete flexible update:", error);
    }
    return false;
  }
}

/**
 * Subscribes to Google Play download status changes.
 */
export function addUpdateStatusListener(
  onStatusChange: (status: IAUInstallStatus, progress?: AppUpdateDownloadProgress) => void
): () => void {
  if (Platform.OS !== "android") return () => {};

  const instance = getInAppUpdatesInstance();
  if (!instance) return () => {};

  const listener = (event: StatusUpdateEvent) => {
    const progress: AppUpdateDownloadProgress = {
      bytesDownloaded: Number(event.bytesDownloaded ?? 0),
      totalBytesToDownload: Number(event.totalBytesToDownload ?? 0),
    };
    onStatusChange(event.status, progress);
  };

  try {
    instance.addStatusUpdateListener(listener);
  } catch (error) {
    if (__DEV__) {
      console.log("[InAppUpdates] Unable to add status update listener:", error);
    }
    return () => {};
  }

  return () => {
    try {
      instance.removeStatusUpdateListener(listener);
    } catch {
      // noop
    }
  };
}

/**
 * Subscribes to Google Play update consent Activity results (accepted vs canceled).
 */
export function addUpdateResultListener(
  onResult: (result: IAUInstallStatus) => void
): () => void {
  if (Platform.OS !== "android") return () => {};

  const instance = getInAppUpdatesInstance();
  if (!instance || typeof instance.addIntentSelectionListener !== "function") {
    return () => {};
  }

  const listener = (rawResult: IAUInstallStatus | string) => {
    const parsed = Number(rawResult) as IAUInstallStatus;
    if (!Number.isNaN(parsed)) {
      onResult(parsed);
    }
  };

  try {
    instance.addIntentSelectionListener(listener);
  } catch (error) {
    if (__DEV__) {
      console.log("[InAppUpdates] Unable to add update result listener:", error);
    }
    return () => {};
  }

  return () => {
    try {
      instance.removeIntentSelectionListener?.(listener);
    } catch {
      // noop
    }
  };
}

export { IAUInstallStatus, IAUUpdateKind };

