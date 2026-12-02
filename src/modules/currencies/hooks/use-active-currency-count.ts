import { useCallback, useEffect, useRef, useState } from "react";
import { subscribeToDatabaseReplacement } from "@/infrastructure/database/database-replacement";
import { runDeferredSyncQuery } from "@/utils/run-deferred-sync-query";
import { countActiveCurrencies } from "../repositories/currencies.repository";
import { subscribeToCurrencyCatalogChanges } from "../services/currency-catalog.service";

/** Lightweight count-only hook for Currency Setup (avoids hydrating catalog rows or usage). */
export function useActiveCurrencyCount(): {
  count: number;
  loading: boolean;
  error: string | null;
  refresh: () => void;
} {
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasLoadedRef = useRef(false);
  const cancelPendingRef = useRef<(() => void) | null>(null);

  const scheduleRefresh = useCallback((resetCache: boolean) => {
    if (resetCache) {
      hasLoadedRef.current = false;
      setCount(0);
    }
    cancelPendingRef.current?.();
    cancelPendingRef.current = runDeferredSyncQuery(
      {
        hasCachedResult: hasLoadedRef.current,
        setLoading,
      },
      () => {
        try {
          const next = countActiveCurrencies();
          hasLoadedRef.current = true;
          setCount(next);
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

  return { count, loading, error, refresh };
}
