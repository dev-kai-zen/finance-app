import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { useLocales } from "expo-localization";
import { subscribeToDatabaseReplacement } from "@/infrastructure/database/database-replacement";
import {
  DEFAULT_CURRENCY_PREFERENCES,
  setActiveCurrencyFormattingPreferences,
  type CurrencyPreferences,
} from "@/utils/currency";
import {
  getCurrencyPreferences,
  saveCurrencyPreferences,
  subscribeToCurrencyPreferences,
} from "../services/currency-preferences.service";
import { ensureCurrenciesSeededForCurrentWorkspace } from "../services/seed-currencies.service";

export type CurrencyPreferencesUpdateResult =
  | { ok: true; preferences: CurrencyPreferences }
  | { ok: false; error: string };

interface CurrencyPreferencesContextValue {
  preferences: CurrencyPreferences;
  updatePreferences: (
    update: Partial<CurrencyPreferences> | CurrencyPreferences,
  ) => CurrencyPreferencesUpdateResult;
}

export const CurrencyPreferencesContext =
  createContext<CurrencyPreferencesContextValue>({
    preferences: DEFAULT_CURRENCY_PREFERENCES,
    updatePreferences: () => ({
      ok: true,
      preferences: DEFAULT_CURRENCY_PREFERENCES,
    }),
  });

export function CurrencyPreferencesProvider({ children }: PropsWithChildren) {
  const locale = useLocales()[0]?.languageTag ?? "en-PH";
  const [preferences, setPreferences] = useState<CurrencyPreferences>(() => {
    try {
      return getCurrencyPreferences();
    } catch {
      return DEFAULT_CURRENCY_PREFERENCES;
    }
  });

  setActiveCurrencyFormattingPreferences(preferences, locale);

  useEffect(
    () => subscribeToCurrencyPreferences(setPreferences),
    [],
  );

  useEffect(() => {
    try {
      ensureCurrenciesSeededForCurrentWorkspace();
    } catch {
      // Database may not be ready during early boot.
    }
  }, []);

  useEffect(
    () =>
      subscribeToDatabaseReplacement(() => {
        try {
          ensureCurrenciesSeededForCurrentWorkspace();
        } catch {
          // Database may not be ready during replacement.
        }
        try {
          setPreferences(getCurrencyPreferences());
        } catch {
          setPreferences(DEFAULT_CURRENCY_PREFERENCES);
        }
      }),
    [],
  );

  const updatePreferences = useCallback(
    (
      update: Partial<CurrencyPreferences> | CurrencyPreferences,
    ): CurrencyPreferencesUpdateResult => {
      const next = { ...preferences, ...update };
      try {
        const saved = saveCurrencyPreferences(next);
        setPreferences(saved);
        return { ok: true, preferences: saved };
      } catch (cause) {
        return {
          ok: false,
          error:
            cause instanceof Error
              ? cause.message
              : "Could not save currency preferences.",
        };
      }
    },
    [preferences],
  );

  const value = useMemo(
    () => ({ preferences, updatePreferences }),
    [preferences, updatePreferences],
  );

  return (
    <CurrencyPreferencesContext.Provider value={value}>
      {children}
    </CurrencyPreferencesContext.Provider>
  );
}

