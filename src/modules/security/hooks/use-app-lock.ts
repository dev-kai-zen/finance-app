import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { appLockLifecycle } from "../services/app-lock-lifecycle.service";
import {
  authenticateWithBiometrics,
  getBiometricCapabilities,
} from "../services/biometrics.service";
import {
  clearPasswordLockout,
  getSecurityConfig,
  subscribeSecurityConfigChanged,
  verifyCurrentPassword,
} from "../services/security-state.service";
import type {
  BiometricCapabilities,
  BiometricPromptOptions,
  SecurityConfig,
  SecurityErrorCode,
} from "../types/security.types";

const DEFAULT_CONFIG: SecurityConfig = {
  isPasswordSet: false,
  isBiometricsEnabled: false,
  autoLockTimeoutMs: 0,
};

const DEFAULT_BIOMETRICS: BiometricCapabilities = {
  hasHardware: false,
  isEnrolled: false,
  supportedTypes: [],
  biometricType: "fingerprint",
  biometricLabel: "Fingerprint",
};

export interface AppLockStateValue {
  isLocked: boolean;
  isReady: boolean;
  storageError: boolean;
  config: SecurityConfig;
  biometrics: BiometricCapabilities;
}

export interface AppLockActionsValue {
  unlockWithPassword: (password: string) => Promise<{
    success: boolean;
    errorCode?: SecurityErrorCode;
    retryAfterSeconds?: number;
    error?: string;
  }>;
  unlockWithBiometrics: (promptOptions?: BiometricPromptOptions) => Promise<{
    success: boolean;
    errorCode?: string;
    error?: string;
  }>;
  lockNow: () => void;
  refreshState: () => Promise<boolean>;
  retryStorageCheck: () => Promise<boolean>;
}

export const AppLockStateContext = createContext<AppLockStateValue | null>(
  null,
);
export const AppLockActionsContext =
  createContext<AppLockActionsValue | null>(null);

export function useAppLockController(options?: { enabled?: boolean }): {
  state: AppLockStateValue;
  actions: AppLockActionsValue;
} {
  const enabled = options?.enabled ?? true;
  const mountedRef = useRef(false);
  const requestIdRef = useRef(0);
  const [isLocked, setIsLocked] = useState(appLockLifecycle.getIsLocked());
  const [storageError, setStorageError] = useState(
    appLockLifecycle.getHasStorageError(),
  );
  const [isReady, setIsReady] = useState(false);
  const [config, setConfig] = useState<SecurityConfig>(DEFAULT_CONFIG);
  const [biometrics, setBiometrics] =
    useState<BiometricCapabilities>(DEFAULT_BIOMETRICS);

  const configRef = useRef(config);
  configRef.current = config;
  const biometricsRef = useRef(biometrics);
  biometricsRef.current = biometrics;

  const refreshState = useCallback(async (): Promise<boolean> => {
    const requestId = ++requestIdRef.current;
    try {
      const [freshConfig, freshBiometrics] = await Promise.all([
        getSecurityConfig(),
        getBiometricCapabilities(),
      ]);

      if (!mountedRef.current || requestId !== requestIdRef.current) {
        return false;
      }

      setConfig(freshConfig);
      setBiometrics(freshBiometrics);
      setStorageError(false);

      if (!freshConfig.isPasswordSet) {
        appLockLifecycle.unlock();
        setIsLocked(false);
      }
      return true;
    } catch (error) {
      if (!mountedRef.current || requestId !== requestIdRef.current) {
        return false;
      }
      console.warn("[useAppLock] Error reading security configuration:", error);
      appLockLifecycle.markStorageError();
      setStorageError(true);
      setIsLocked(true);
      return false;
    }
  }, []);

  const retryStorageCheck = useCallback(async (): Promise<boolean> => {
    const ok = await refreshState();
    if (!ok || !mountedRef.current) return false;

    try {
      await appLockLifecycle.initialize();
      if (!mountedRef.current) return false;
      setStorageError(appLockLifecycle.getHasStorageError());
      setIsLocked(appLockLifecycle.getIsLocked());
      return true;
    } catch (error) {
      if (!mountedRef.current) return false;
      console.warn("[useAppLock] Retry initialization failed:", error);
      appLockLifecycle.markStorageError();
      setStorageError(true);
      setIsLocked(true);
      return false;
    }
  }, [refreshState]);

  useEffect(() => {
    if (!enabled) return;

    mountedRef.current = true;

    const unsubscribeConfig = subscribeSecurityConfigChanged(() => {
      void refreshState();
    });

    async function init() {
      try {
        const ok = await refreshState();
        if (!mountedRef.current) return;

        if (ok) {
          await appLockLifecycle.initialize();
          if (!mountedRef.current) return;
          setStorageError(appLockLifecycle.getHasStorageError());
          setIsLocked(appLockLifecycle.getIsLocked());
        }
      } catch (error) {
        if (!mountedRef.current) return;
        console.warn(
          "[useAppLock] Initialization failed; failing closed:",
          error,
        );
        appLockLifecycle.markStorageError();
        setStorageError(true);
        setIsLocked(true);
      } finally {
        if (mountedRef.current) {
          setIsReady(true);
        }
      }
    }

    void init();

    const unsubscribe = appLockLifecycle.subscribe((locked) => {
      if (mountedRef.current) {
        setIsLocked(locked);
        setStorageError(appLockLifecycle.getHasStorageError());
      }
    });

    return () => {
      mountedRef.current = false;
      ++requestIdRef.current;
      unsubscribeConfig();
      unsubscribe();
    };
  }, [enabled, refreshState]);

  const unlockWithPassword = useCallback(async (password: string) => {
    const verification = await verifyCurrentPassword(password);
    if (verification.success) {
      appLockLifecycle.unlock();
      return { success: true };
    }
    return {
      success: false,
      errorCode: verification.errorCode,
      retryAfterSeconds: verification.retryAfterSeconds,
      error: verification.error ?? "Incorrect password",
    };
  }, []);

  const unlockWithBiometrics = useCallback(
    async (promptOptions?: BiometricPromptOptions) => {
      const currentConfig = configRef.current;
      const currentBiometrics = biometricsRef.current;
      if (
        !currentConfig.isBiometricsEnabled ||
        !currentBiometrics.hasHardware ||
        !currentBiometrics.isEnrolled
      ) {
        return {
          success: false,
          errorCode: "not_available",
          error: "Biometrics not available",
        };
      }

      const auth = await authenticateWithBiometrics(
        promptOptions?.promptMessage ?? "Unlock Kaizen Finance",
        promptOptions?.fallbackLabel ?? "Use Password",
        promptOptions?.cancelLabel ?? "Cancel",
      );

      if (auth.success) {
        void clearPasswordLockout();
        appLockLifecycle.unlock();
        return { success: true };
      }

      return { success: false, errorCode: auth.errorCode, error: auth.error };
    },
    [],
  );

  const lockNow = useCallback(() => {
    if (configRef.current.isPasswordSet) {
      appLockLifecycle.lock();
    }
  }, []);

  const effectiveIsLocked =
    isReady && (storageError || config.isPasswordSet) ? isLocked : false;

  const state = useMemo<AppLockStateValue>(
    () => ({
      isLocked: effectiveIsLocked,
      isReady,
      storageError,
      config,
      biometrics,
    }),
    [effectiveIsLocked, isReady, storageError, config, biometrics],
  );

  const actions = useMemo<AppLockActionsValue>(
    () => ({
      unlockWithPassword,
      unlockWithBiometrics,
      lockNow,
      refreshState,
      retryStorageCheck,
    }),
    [
      unlockWithPassword,
      unlockWithBiometrics,
      lockNow,
      refreshState,
      retryStorageCheck,
    ],
  );

  return { state, actions };
}

export function useAppLock(): AppLockStateValue & AppLockActionsValue {
  const stateContext = useContext(AppLockStateContext);
  const actionsContext = useContext(AppLockActionsContext);
  const hasProvider = stateContext !== null && actionsContext !== null;
  const standalone = useAppLockController({ enabled: !hasProvider });

  const state = hasProvider ? stateContext : standalone.state;
  const actions = hasProvider ? actionsContext : standalone.actions;

  return useMemo(
    () => ({
      ...state,
      ...actions,
    }),
    [state, actions],
  );
}
