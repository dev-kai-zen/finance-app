import { useCallback, useEffect, useState } from "react";
import { useLocalization } from "@/infrastructure/localization";
import { appLockLifecycle } from "../services/app-lock-lifecycle.service";
import { getBiometricCapabilities } from "../services/biometrics.service";
import {
  getSecurityConfig,
  removePassword,
  removePasswordWithBiometrics,
  resetPasswordWithBiometrics,
  setBiometricsEnabled,
  setPassword,
} from "../services/security-state.service";
import type {
  BiometricCapabilities,
  SecurityConfig,
} from "../types/security.types";

export function useSecuritySettings() {
  const { t } = useLocalization();
  const [config, setConfig] = useState<SecurityConfig>({
    isPasswordSet: false,
    isBiometricsEnabled: false,
    autoLockTimeoutMs: 0,
  });
  const [biometrics, setBiometrics] = useState<BiometricCapabilities>({
    hasHardware: false,
    isEnrolled: false,
    supportedTypes: [],
    biometricLabel: "Fingerprint",
  });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [freshConfig, freshBiometrics] = await Promise.all([
        getSecurityConfig(),
        getBiometricCapabilities(),
      ]);
      setConfig(freshConfig);
      setBiometrics(freshBiometrics);
    } catch (e) {
      console.warn("[useSecuritySettings] Error refreshing:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const savePassword = useCallback(
    async (
      newPassword: string,
      currentPassword?: string,
      options?: { skipCurrentPasswordVerification?: boolean },
    ) => {
      setBusy(true);
      setError(null);
      try {
        const result = await setPassword(
          newPassword,
          currentPassword,
          options,
        );
        if (!result.success) {
          setError(result.error ?? "Failed to save password.");
          return false;
        }
        await refresh();
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unexpected error.");
        return false;
      } finally {
        setBusy(false);
      }
    },
    [refresh],
  );

  const resetPasswordViaBiometrics = useCallback(
    async (newPassword: string) => {
      setBusy(true);
      setError(null);
      try {
        const result = await resetPasswordWithBiometrics(newPassword);
        if (!result.success) {
          setError(result.error ?? "Failed to reset password.");
          return false;
        }
        await refresh();
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unexpected error.");
        return false;
      } finally {
        setBusy(false);
      }
    },
    [refresh],
  );

  const deletePassword = useCallback(
    async (currentPassword: string) => {
      setBusy(true);
      setError(null);
      try {
        const result = await removePassword(currentPassword);
        if (!result.success) {
          setError(result.error ?? "Failed to remove password.");
          return false;
        }
        appLockLifecycle.unlock();
        await refresh();
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unexpected error.");
        return false;
      } finally {
        setBusy(false);
      }
    },
    [refresh],
  );

  const deletePasswordViaBiometrics = useCallback(
    async (promptMessage?: string) => {
      setBusy(true);
      setError(null);
      try {
        const result = await removePasswordWithBiometrics(promptMessage);
        if (!result.success) {
          if (result.errorCode === "storage_error") {
            setError(t("security.secureStorageError"));
          } else if (result.errorCode) {
            const code = result.errorCode.toLowerCase();
            if (
              code === "user_cancel" ||
              code === "user_fallback" ||
              code === "system_cancel" ||
              code === "app_cancel" ||
              code === "cancel" ||
              code.includes("cancel") ||
              code.includes("fallback")
            ) {
              setError(t("security.biometricCancelledFallback"));
            } else if (code === "lockout" || code.includes("lockout")) {
              setError(t("security.biometricLockoutFallback"));
            } else {
              setError(t("security.biometricFailedFallback"));
            }
          } else {
            setError(result.error ?? t("security.biometricFailedFallback"));
          }
          return false;
        }
        appLockLifecycle.unlock();
        await refresh();
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unexpected error.");
        return false;
      } finally {
        setBusy(false);
      }
    },
    [refresh, t],
  );

  const toggleBiometrics = useCallback(
    async (enable: boolean) => {
      setBusy(true);
      setError(null);
      try {
        const result = await setBiometricsEnabled(enable);
        if (!result.success) {
          setError(result.error ?? "Failed to update fingerprint settings.");
          return false;
        }
        await refresh();
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unexpected error.");
        return false;
      } finally {
        setBusy(false);
      }
    },
    [refresh],
  );

  return {
    config,
    biometrics,
    loading,
    busy,
    error,
    clearError: () => setError(null),
    refresh,
    savePassword,
    resetPasswordViaBiometrics,
    deletePassword,
    deletePasswordViaBiometrics,
    toggleBiometrics,
  };
}
