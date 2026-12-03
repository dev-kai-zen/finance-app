import { resetAppData } from "@/modules/settings";
import { SecureStorageError } from "../repositories/secure-storage.repository";
import { appLockLifecycle } from "./app-lock-lifecycle.service";
import { clearAllSecurityCredentials } from "./security-state.service";

export interface EmergencyResetResult {
  success: boolean;
  errorCode?: "storage_error" | "reset_failed";
  error?: string;
}

let inFlightEmergencyReset: Promise<EmergencyResetResult> | null = null;

/**
 * Performs an irreversible emergency reset from the lock screen.
 *
 * Execution order:
 * 1. Wipe financial data and app-managed files via `resetAppData()`.
 * 2. Inside `beforeAnnounceReplacement` (after the wipe succeeds, but BEFORE
 *    `announceDatabaseReplacement()` schedules a `DatabaseProvider` remount),
 *    clear all App Lock credentials and unlock `appLockLifecycle`.
 *
 * This guarantees:
 * - A failed data wipe never clears credentials or unlocks intact data.
 * - The remounted `AppLockGate` always observes `isPasswordSet: false` and
 *   `isLocked: false` without racing `SecureStore.deleteItemAsync`.
 */
export function performEmergencyReset(): Promise<EmergencyResetResult> {
  if (inFlightEmergencyReset) {
    return inFlightEmergencyReset;
  }

  const run = (async (): Promise<EmergencyResetResult> => {
    try {
      await resetAppData({
        beforeAnnounceReplacement: async () => {
          await clearAllSecurityCredentials();
          appLockLifecycle.unlock();
        },
      });
      return { success: true };
    } catch (error) {
      if (error instanceof SecureStorageError) {
        return {
          success: false,
          errorCode: "storage_error",
          error: "Could not access device secure storage. Please try again.",
        };
      }
      return {
        success: false,
        errorCode: "reset_failed",
        error:
          error instanceof Error ? error.message : "Emergency reset failed.",
      };
    }
  })().finally(() => {
    if (inFlightEmergencyReset === run) {
      inFlightEmergencyReset = null;
    }
  });

  inFlightEmergencyReset = run;
  return run;
}
