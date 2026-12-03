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
  BiometricPromptOptions,
  SecurityConfig,
} from "../types/security.types";
import { resolveSecurityErrorKey } from "../utils/security-localization";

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
    biometricType: "fingerprint",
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
          setError(
            t(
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
        setError(t("security.passwordSaveFailed"));
        return false;
      } finally {
        setBusy(false);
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
        if (!result.success) {
          setError(
            t(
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
        setError(t("security.passwordSaveFailed"));
        return false;
      } finally {
        setBusy(false);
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
        if (!result.success) {
          setError(
            t(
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
        setError(t("security.passwordRemoveFailed"));
        return false;
      } finally {
        setBusy(false);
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
        setError(t("security.passwordRemoveFailed"));
        return false;
      } finally {
        setBusy(false);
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
        setError(t("security.biometricsUpdateFailed"));
        return false;
      } finally {
        setBusy(false);
      }
    },
    [refresh, t],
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
