import { useCallback, useEffect, useRef, useState } from "react";
import { subscribeToDatabaseReplacement } from "@/infrastructure/database/database-replacement";
import { runDeferredSyncQuery } from "@/utils/run-deferred-sync-query";
import { listCurrencies } from "../repositories/currencies.repository";
import { subscribeToCurrencyCatalogChanges } from "../services/currency-catalog.service";
import type { Currency } from "../types/currency.types";

/** Picker-only snapshot; usage/management checks are unnecessary for selection. */
export function useCurrencyOptions(): {
  currencies: Currency[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
} {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasLoadedRef = useRef(false);
  const cancelPendingRef = useRef<(() => void) | null>(null);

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
          const next = listCurrencies();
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
    const unsubscribeReplacement = subscribeToDatabaseReplacement(() => {
      scheduleRefresh(true);
    });
    return () => {
      unsubscribeCatalog();
      unsubscribeReplacement();
      cancelPendingRef.current?.();
      cancelPendingRef.current = null;
    };
  }, [scheduleRefresh]);

  return { currencies, loading, error, refresh };
}
