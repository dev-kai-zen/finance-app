import { useCallback, useEffect, useRef, useState } from "react";

import { LANGUAGE_PREFERENCE_SETTING_KEY } from "@/infrastructure/localization/constants/localization.constants";
import { useLocalization } from "@/infrastructure/localization/localization-provider";
import type { LanguagePreference } from "@/infrastructure/localization/types/localization.types";
import { scheduleDeferredPreferenceWrite } from "@/utils/deferred-preference-write";

export interface LanguageSaveError {
  target: LanguagePreference;
  error: Error;
}

export interface UseLanguageSelectionOptions {
  onSuccess?: (preference: LanguagePreference) => void;
}

export function useLanguageSelection(options?: UseLanguageSelectionOptions) {
  const { preference, setLanguagePreference } = useLocalization();
  const isMountedRef = useRef(true);
  const pendingLanguageRef = useRef<LanguagePreference | null>(null);
  const pendingWriteIdRef = useRef(0);
  const cancelPendingWriteRef = useRef<(() => void) | null>(null);
  const onSuccessRef = useRef(options?.onSuccess);
  onSuccessRef.current = options?.onSuccess;

  const [pendingLanguage, setPendingLanguage] =
    useState<LanguagePreference | null>(null);
  const [saveError, setSaveError] = useState<LanguageSaveError | null>(null);
  const saveErrorRef = useRef<LanguageSaveError | null>(null);
  saveErrorRef.current = saveError;

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const clearError = useCallback(() => {
    saveErrorRef.current = null;
    setSaveError(null);
  }, []);

  const selectLanguage = useCallback(
    (next: LanguagePreference) => {
      const effectiveTarget = pendingLanguageRef.current ?? preference;
      if (next === effectiveTarget) {
        if (pendingLanguageRef.current === null && saveErrorRef.current !== null) {
          saveErrorRef.current = null;
          setSaveError(null);
        }
        return;
      }

      if (next === preference) {
        cancelPendingWriteRef.current?.();
        cancelPendingWriteRef.current = null;
        pendingWriteIdRef.current += 1;
        pendingLanguageRef.current = null;
        saveErrorRef.current = null;
        setPendingLanguage(null);
        setSaveError(null);
        return;
      }

      const writeId = pendingWriteIdRef.current + 1;
      pendingWriteIdRef.current = writeId;
      pendingLanguageRef.current = next;
      saveErrorRef.current = null;
      setSaveError(null);
      setPendingLanguage(next);

      cancelPendingWriteRef.current = scheduleDeferredPreferenceWrite({
        key: LANGUAGE_PREFERENCE_SETTING_KEY,
        write: () => {
          setLanguagePreference(next);
        },
        onSuccess: () => {
          if (pendingWriteIdRef.current !== writeId) return;
          if (!isMountedRef.current) return;
          onSuccessRef.current?.(next);
        },
        onError: (error) => {
          if (pendingWriteIdRef.current !== writeId) return;
          cancelPendingWriteRef.current = null;
          pendingLanguageRef.current = null;
          if (!isMountedRef.current) return;
          const nextError: LanguageSaveError = { target: next, error };
          saveErrorRef.current = nextError;
          setPendingLanguage(null);
          setSaveError(nextError);
        },
        onSettled: () => {
          if (pendingWriteIdRef.current !== writeId) return;
          cancelPendingWriteRef.current = null;
          pendingLanguageRef.current = null;
          if (!isMountedRef.current) return;
          setPendingLanguage(null);
        },
      });
    },
    [preference, setLanguagePreference],
  );

  const retrySave = useCallback(() => {
    const failedTarget = saveErrorRef.current?.target;
    if (!failedTarget) return;
    selectLanguage(failedTarget);
  }, [selectLanguage]);

  return {
    pendingLanguage,
    saveError,
    selectLanguage,
    retrySave,
    clearError,
  };
}
