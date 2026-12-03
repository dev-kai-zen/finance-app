import { useCallback, useEffect, useRef, useState } from "react";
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
  subscribeSecurityConfigChanged,
} from "../services/security-state.service";
import type {
  BiometricCapabilities,
  BiometricPromptOptions,
  SecurityConfig,
} from "../types/security.types";
import { resolveSecurityErrorKey } from "../utils/security-localization";

export interface UseSecuritySettingsOptions {
  /**
   * Whether to query device biometric hardware/enrollment capabilities.
   * Lightweight callers that only display password status (e.g. SettingsScreen)
   * can pass `false` to skip unused LocalAuthentication bridge calls.
   */
  includeBiometrics?: boolean;
}

export function useSecuritySettings(options?: UseSecuritySettingsOptions) {
  const includeBiometrics = options?.includeBiometrics ?? true;
  const { t } = useLocalization();
  const mountedRef = useRef(false);
  const requestIdRef = useRef(0);
  const [config, setConfig] = useState<SecurityConfig>({
    isPasswordSet: false,
    isBiometricsEnabled: false,
    autoLockTimeoutMs: 0,
  });
  const [biometrics, setBiometrics] = useState<BiometricCapabilities>({
    hasHardware: false,
    isEnrolled: false,
    supportedTypes: [],
    biometricType: "fingerprint",
    biometricLabel: "Fingerprint",
  });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    try {
      if (includeBiometrics) {
        const [freshConfig, freshBiometrics] = await Promise.all([
          getSecurityConfig(),
          getBiometricCapabilities(),
        ]);
        if (!mountedRef.current || requestId !== requestIdRef.current) return;
        setConfig(freshConfig);
        setBiometrics(freshBiometrics);
      } else {
        const freshConfig = await getSecurityConfig();
        if (!mountedRef.current || requestId !== requestIdRef.current) return;
        setConfig(freshConfig);
      }
    } catch (e) {
      console.warn("[useSecuritySettings] Error refreshing:", e);
    } finally {
      if (mountedRef.current && requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [includeBiometrics]);

  useEffect(() => {
    mountedRef.current = true;
    void refresh();

    const unsubscribe = subscribeSecurityConfigChanged((patch) => {
      if (!mountedRef.current) return;
      if (patch) {
        setConfig((prev) => ({
          isPasswordSet: patch.isPasswordSet ?? prev.isPasswordSet,
          isBiometricsEnabled:
            patch.isBiometricsEnabled ?? prev.isBiometricsEnabled,
          autoLockTimeoutMs:
            patch.autoLockTimeoutMs ?? prev.autoLockTimeoutMs,
        }));
        return;
      }
      void refresh();
    });

    return () => {
      mountedRef.current = false;
      ++requestIdRef.current;
      unsubscribe();
    };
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
        if (!mountedRef.current) return result.success;
        if (!result.success) {
          setError(
            result.errorCode === "too_many_attempts" &&
              result.retryAfterSeconds
              ? t("security.tooManyAttempts", {
                  seconds: result.retryAfterSeconds,
                })
              : t(
                  resolveSecurityErrorKey(
                    result.errorCode,
                    "security.passwordSaveFailed",
                  ),
                ),
          );
          return false;
        }
        await refresh();
        return true;
      } catch {
        if (mountedRef.current) {
          setError(t("security.passwordSaveFailed"));
        }
        return false;
      } finally {
        if (mountedRef.current) {
          setBusy(false);
        }
      }
    },
    [refresh, t],
  );

  const resetPasswordViaBiometrics = useCallback(
    async (newPassword: string, promptOptions?: BiometricPromptOptions) => {
      setBusy(true);
      setError(null);
      try {
        const result = await resetPasswordWithBiometrics(
          newPassword,
          promptOptions,
        );
        if (!mountedRef.current) return result.success;
        if (!result.success) {
          setError(
            result.errorCode === "too_many_attempts" &&
              result.retryAfterSeconds
              ? t("security.tooManyAttempts", {
                  seconds: result.retryAfterSeconds,
                })
              : t(
                  resolveSecurityErrorKey(
                    result.errorCode,
                    "security.passwordSaveFailed",
                  ),
                ),
          );
          return false;
        }
        await refresh();
        return true;
      } catch {
        if (mountedRef.current) {
          setError(t("security.passwordSaveFailed"));
        }
        return false;
      } finally {
        if (mountedRef.current) {
          setBusy(false);
        }
      }
    },
    [refresh, t],
  );

  const deletePassword = useCallback(
    async (currentPassword: string) => {
      setBusy(true);
      setError(null);
      try {
        const result = await removePassword(currentPassword);
        if (!mountedRef.current) return result.success;
        if (!result.success) {
          setError(
            result.errorCode === "too_many_attempts" &&
              result.retryAfterSeconds
              ? t("security.tooManyAttempts", {
                  seconds: result.retryAfterSeconds,
                })
              : t(
                  resolveSecurityErrorKey(
                    result.errorCode,
                    "security.passwordRemoveFailed",
                  ),
                ),
          );
          return false;
        }
        appLockLifecycle.unlock();
        await refresh();
        return true;
      } catch {
        if (mountedRef.current) {
          setError(t("security.passwordRemoveFailed"));
        }
        return false;
      } finally {
        if (mountedRef.current) {
          setBusy(false);
        }
      }
    },
    [refresh, t],
  );

  const deletePasswordViaBiometrics = useCallback(
    async (prompt?: string | BiometricPromptOptions) => {
      setBusy(true);
      setError(null);
      try {
        const result = await removePasswordWithBiometrics(prompt);
        if (!mountedRef.current) return result.success;
        if (!result.success) {
          setError(
            t(
              resolveSecurityErrorKey(
                result.errorCode,
                "security.biometricFailedFallback",
              ),
            ),
          );
          return false;
        }
        appLockLifecycle.unlock();
        await refresh();
        return true;
      } catch {
        if (mountedRef.current) {
          setError(t("security.passwordRemoveFailed"));
        }
        return false;
      } finally {
        if (mountedRef.current) {
          setBusy(false);
        }
      }
    },
    [refresh, t],
  );

  const toggleBiometrics = useCallback(
    async (enable: boolean, promptOptions?: BiometricPromptOptions) => {
      setBusy(true);
      setError(null);
      try {
        const result = await setBiometricsEnabled(enable, promptOptions);
        if (!mountedRef.current) return result.success;
        if (!result.success) {
          setError(
            t(
              resolveSecurityErrorKey(
                result.errorCode,
                "security.biometricsUpdateFailed",
              ),
            ),
          );
          return false;
        }
        await refresh();
        return true;
      } catch {
        if (mountedRef.current) {
          setError(t("security.biometricsUpdateFailed"));
        }
        return false;
      } finally {
        if (mountedRef.current) {
          setBusy(false);
        }
      }
    },
    [refresh, t],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    config,
    biometrics,
    loading,
    busy,
    error,
    clearError,
    refresh,
    savePassword,
    resetPasswordViaBiometrics,
    deletePassword,
    deletePasswordViaBiometrics,
    toggleBiometrics,
  };
}
