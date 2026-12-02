import { useCallback, useEffect, useRef, useState } from "react";
import {
  formatPrivacyAmount,
  getPrivacyModeSetting,
  setPrivacyModeSetting,
  subscribeToPrivacyModeSetting,
} from "../services/privacy-mode.service";
import { scheduleDeferredPreferenceWrite } from "../utils/deferred-preference-write";

const PRIVACY_MODE_WRITE_KEY = "privacy.stealthMode";

export function usePrivacyMode() {
  const [isPrivate, setIsPrivate] = useState<boolean>(() =>
    getPrivacyModeSetting(),
  );
  const [error, setError] = useState<Error | null>(null);
  const isPrivateRef = useRef(isPrivate);
  isPrivateRef.current = isPrivate;
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    const unsubscribe = subscribeToPrivacyModeSetting((nextValue) => {
      if (!isMountedRef.current) return;
      isPrivateRef.current = nextValue;
      setIsPrivate(nextValue);
      setError(null);
    });
    return () => {
      isMountedRef.current = false;
      unsubscribe();
    };
  }, []);

  const persistPrivacyMode = useCallback(
    (next: boolean, onComplete?: () => void) => {
      const previous = isPrivateRef.current;
      isPrivateRef.current = next;
      setIsPrivate(next);
      setError(null);
      scheduleDeferredPreferenceWrite({
        key: PRIVACY_MODE_WRITE_KEY,
        write: () => {
          setPrivacyModeSetting(next);
        },
        onSuccess: () => {
          if (!isMountedRef.current) return;
          setError(null);
        },
        onError: (cause) => {
          if (!isMountedRef.current) return;
          let fallback = previous;
          try {
            fallback = getPrivacyModeSetting();
          } catch {
            // Keep previous local state if storage cannot be read
          }
          isPrivateRef.current = fallback;
          setIsPrivate(fallback);
          setError(cause);
        },
        onSettled: onComplete,
      });
    },
    [],
  );

  const togglePrivacyMode = useCallback(
    (onComplete?: () => void) => {
      persistPrivacyMode(!isPrivateRef.current, onComplete);
    },
    [persistPrivacyMode],
  );

  const setPrivacyMode = useCallback(
    (val: boolean, onComplete?: () => void) => {
      persistPrivacyMode(val, onComplete);
    },
    [persistPrivacyMode],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const formatPrivacy = useCallback(
    (amount: string) => {
      return formatPrivacyAmount(amount, isPrivate);
    },
    [isPrivate],
  );

  return {
    isPrivate,
    error,
    clearError,
    togglePrivacyMode,
    setPrivacyMode,
    formatPrivacy,
  };
}

