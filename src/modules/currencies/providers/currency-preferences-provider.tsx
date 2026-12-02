import React, {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { useLocales } from "expo-localization";
import { subscribeToDatabaseReplacement } from "@/infrastructure/database/database-replacement";
import {
  DEFAULT_CURRENCY_PREFERENCES,
  getActiveCurrencyFormattingPreferences,
  getActiveCurrencyLocale,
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

export type UpdateCurrencyPreferences = (
  update: Partial<CurrencyPreferences> | CurrencyPreferences,
) => CurrencyPreferencesUpdateResult;

export const CurrencyPreferencesStateContext =
  createContext<CurrencyPreferences>(DEFAULT_CURRENCY_PREFERENCES);

export const CurrencyPreferencesDispatchContext =
  createContext<UpdateCurrencyPreferences>(() => ({
    ok: true,
    preferences: DEFAULT_CURRENCY_PREFERENCES,
  }));

function areCurrencyPreferencesEqual(
  a: CurrencyPreferences,
  b: CurrencyPreferences,
): boolean {
  return (
    a.defaultCurrency === b.defaultCurrency &&
    a.displayCurrency === b.displayCurrency &&
    a.colorAmounts === b.colorAmounts &&
    a.negativeFormat === b.negativeFormat &&
    a.decimalFormat === b.decimalFormat
  );
}

export function CurrencyPreferencesProvider({ children }: PropsWithChildren) {
  const locale = useLocales()[0]?.languageTag ?? "en-PH";
  const [preferences, setPreferences] = useState<CurrencyPreferences>(() => {
    try {
      return getCurrencyPreferences();
    } catch {
      return DEFAULT_CURRENCY_PREFERENCES;
    }
  });
  const preferencesRef = useRef<CurrencyPreferences>(preferences);
  const localeRef = useRef<string>(locale);

  useEffect(() => {
    preferencesRef.current = preferences;
    localeRef.current = locale;
    const prevActive = getActiveCurrencyFormattingPreferences();
    const prevLocale = getActiveCurrencyLocale();
    const formattingChanged =
      !areCurrencyPreferencesEqual(prevActive, preferences) ||
      (preferences.decimalFormat === "automatic" && prevLocale !== locale);
    setActiveCurrencyFormattingPreferences(preferences, locale);
    if (formattingChanged) {
      setPreferences((current) =>
        areCurrencyPreferencesEqual(current, preferences)
          ? { ...current }
          : current,
      );
    }
  }, [preferences, locale]);

  useEffect(
    () =>
      subscribeToCurrencyPreferences((next) => {
        preferencesRef.current = next;
        setPreferences(next);
      }),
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
        let reloaded: CurrencyPreferences;
        try {
          reloaded = getCurrencyPreferences();
        } catch {
          reloaded = DEFAULT_CURRENCY_PREFERENCES;
        }
        preferencesRef.current = reloaded;
        setActiveCurrencyFormattingPreferences(reloaded, localeRef.current);
        setPreferences(reloaded);
      }),
    [],
  );

  const updatePreferences = useCallback<UpdateCurrencyPreferences>(
    (update) => {
      const next = { ...preferencesRef.current, ...update };
      try {
        const saved = saveCurrencyPreferences(next);
        preferencesRef.current = saved;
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
    [],
  );

  return (
    <CurrencyPreferencesDispatchContext.Provider value={updatePreferences}>
      <CurrencyPreferencesStateContext.Provider value={preferences}>
        {children}
      </CurrencyPreferencesStateContext.Provider>
    </CurrencyPreferencesDispatchContext.Provider>
  );
}

