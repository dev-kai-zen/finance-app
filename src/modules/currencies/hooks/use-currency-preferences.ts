import { useContext, useMemo } from "react";
import {
  CurrencyPreferencesDispatchContext,
  CurrencyPreferencesStateContext,
} from "../providers/currency-preferences-provider";

export function useCurrencyPreferencesState() {
  return useContext(CurrencyPreferencesStateContext);
}

export function useCurrencyPreferencesDispatch() {
  return useContext(CurrencyPreferencesDispatchContext);
}

export function useCurrencyPreferences() {
  const preferences = useContext(CurrencyPreferencesStateContext);
  const updatePreferences = useContext(CurrencyPreferencesDispatchContext);

  return useMemo(
    () => ({ preferences, updatePreferences }),
    [preferences, updatePreferences],
  );
}

