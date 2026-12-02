import { useCallback, useEffect, useRef, useState } from "react";
import { subscribeToDatabaseReplacement } from "@/infrastructure/database/database-replacement";
import { runDeferredSyncQuery } from "@/utils/run-deferred-sync-query";
import { listCurrenciesWithUsage } from "../services/list-currencies-with-usage.service";
import type { CurrencyListItem } from "../types/currency.types";

export function useCurrencies(): {
  currencies: CurrencyListItem[];
  loading: boolean;
  refresh: () => void;
} {
  const [currencies, setCurrencies] = useState<CurrencyListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const hasLoadedRef = useRef(false);
  const cancelPendingRef = useRef<(() => void) | null>(null);

  const scheduleRefresh = useCallback((resetCache: boolean) => {
    if (resetCache) {
      hasLoadedRef.current = false;
    }
    cancelPendingRef.current?.();
    cancelPendingRef.current = runDeferredSyncQuery(
      {
        hasCachedResult: hasLoadedRef.current,
        setLoading,
        onMarkLoaded: () => {
          hasLoadedRef.current = true;
        },
      },
      () => setCurrencies(listCurrenciesWithUsage()),
    );
  }, []);

  const refresh = useCallback(() => {
    scheduleRefresh(false);
  }, [scheduleRefresh]);

  useEffect(() => {
    scheduleRefresh(false);
    const unsubscribe = subscribeToDatabaseReplacement(() => {
      scheduleRefresh(true);
    });
    return () => {
      unsubscribe();
      cancelPendingRef.current?.();
      cancelPendingRef.current = null;
    };
  }, [scheduleRefresh]);

  return { currencies, loading, refresh };
}
