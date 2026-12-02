import { useCallback, useEffect, useRef, useState } from "react";
import { subscribeToDatabaseReplacement } from "@/infrastructure/database/database-replacement";
import { runDeferredSyncQuery } from "@/utils/run-deferred-sync-query";
import { subscribeToCurrencyCatalogChanges } from "../services/currency-catalog.service";
import { subscribeToCurrencyPreferences } from "../services/currency-preferences.service";
import { listCurrenciesWithUsage } from "../services/list-currencies-with-usage.service";
import type { CurrencyListItem } from "../types/currency.types";

export function useCurrencies(): {
  currencies: CurrencyListItem[];
  loading: boolean;
  error: string | null;
  clearError: () => void;
  refresh: () => void;
} {
  const [currencies, setCurrencies] = useState<CurrencyListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasLoadedRef = useRef(false);
  const cancelPendingRef = useRef<(() => void) | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const scheduleRefresh = useCallback((resetCache: boolean) => {
    if (resetCache) {
      hasLoadedRef.current = false;
      setCurrencies([]);
    }
    cancelPendingRef.current?.();
    cancelPendingRef.current = runDeferredSyncQuery(
      {
        hasCachedResult: hasLoadedRef.current,
        setLoading,
      },
      () => {
        try {
          const next = listCurrenciesWithUsage();
          hasLoadedRef.current = true;
          setCurrencies(next);
          setError(null);
        } catch (cause) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not load currencies.",
          );
        }
      },
    );
  }, []);

  const refresh = useCallback(() => {
    scheduleRefresh(false);
  }, [scheduleRefresh]);

  useEffect(() => {
    scheduleRefresh(false);
    const unsubscribeCatalog = subscribeToCurrencyCatalogChanges(() => {
      scheduleRefresh(false);
    });
    const unsubscribePreferences = subscribeToCurrencyPreferences(() => {
      scheduleRefresh(false);
    });
    const unsubscribeReplacement = subscribeToDatabaseReplacement(() => {
      scheduleRefresh(true);
    });
    return () => {
      unsubscribeCatalog();
      unsubscribePreferences();
      unsubscribeReplacement();
      cancelPendingRef.current?.();
      cancelPendingRef.current = null;
    };
  }, [scheduleRefresh]);

  return { currencies, loading, error, clearError, refresh };
}
