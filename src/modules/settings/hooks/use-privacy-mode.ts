import { useCallback, useEffect, useRef, useState } from "react";
import { scheduleAfterPaint } from "@/utils/schedule-after-paint";
import {
  formatPrivacyAmount,
  getPrivacyModeSetting,
  setPrivacyModeSetting,
  subscribeToPrivacyModeSetting,
} from "../services/privacy-mode.service";

export function usePrivacyMode() {
  const [isPrivate, setIsPrivate] = useState<boolean>(() =>
    getPrivacyModeSetting(),
  );
  const [error, setError] = useState<Error | null>(null);
  const isPrivateRef = useRef(isPrivate);
  isPrivateRef.current = isPrivate;

  useEffect(() => {
    return subscribeToPrivacyModeSetting((nextValue) => {
      isPrivateRef.current = nextValue;
      setIsPrivate(nextValue);
      setError(null);
    });
  }, []);

  const persistPrivacyMode = useCallback(
    (next: boolean, onComplete?: () => void) => {
      const previous = isPrivateRef.current;
      isPrivateRef.current = next;
      setIsPrivate(next);
      setError(null);
      scheduleAfterPaint(() => {
        try {
          setPrivacyModeSetting(next);
        } catch (cause) {
          let fallback = previous;
          try {
            fallback = getPrivacyModeSetting();
          } catch {
            // Keep previous local state if storage cannot be read
          }
          isPrivateRef.current = fallback;
          setIsPrivate(fallback);
          setError(cause instanceof Error ? cause : new Error(String(cause)));
        } finally {
          requestAnimationFrame(() => {
            onComplete?.();
          });
        }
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

