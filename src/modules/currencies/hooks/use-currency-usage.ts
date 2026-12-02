import { useCallback, useEffect, useRef, useState } from "react";
import { subscribeToDatabaseReplacement } from "@/infrastructure/database/database-replacement";
import { runDeferredSyncQuery } from "@/utils/run-deferred-sync-query";
import { subscribeToCurrencyCatalogChanges } from "../services/currency-catalog.service";
import { subscribeToCurrencyPreferences } from "../services/currency-preferences.service";
import { getCurrencyUsageReasons } from "../services/currency-usage.service";
import type { CurrencyUsageReason } from "../types/currency.types";

/**
 * Deferred, cancellable hook for loading where a currency is referenced.
 * Runs zero SQLite queries while `code` is null or during render.
 */
export function useCurrencyUsage(code: string | null): {
  reasons: CurrencyUsageReason[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
} {
  const [reasons, setReasons] = useState<CurrencyUsageReason[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancelPendingRef = useRef<(() => void) | null>(null);

  const loadForCode = useCallback((targetCode: string) => {
    cancelPendingRef.current?.();
    setError(null);
    cancelPendingRef.current = runDeferredSyncQuery(
      {
        hasCachedResult: false,
        setLoading,
      },
      () => {
        try {
          const next = getCurrencyUsageReasons(targetCode);
          setReasons(next);
          setError(null);
        } catch (cause) {
          setReasons([]);
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not load currency usage.",
          );
        }
      },
    );
  }, []);

  const refresh = useCallback(() => {
    if (!code) return;
    loadForCode(code);
  }, [code, loadForCode]);

  useEffect(() => {
    if (!code) {
      cancelPendingRef.current?.();
      cancelPendingRef.current = null;
      setReasons([]);
      setLoading(false);
      setError(null);
      return;
    }

    loadForCode(code);
    const unsubscribeCatalog = subscribeToCurrencyCatalogChanges(() => {
      loadForCode(code);
    });
    const unsubscribePreferences = subscribeToCurrencyPreferences(() => {
      loadForCode(code);
    });
    const unsubscribeReplacement = subscribeToDatabaseReplacement(() => {
      loadForCode(code);
    });
    return () => {
      unsubscribeCatalog();
      unsubscribePreferences();
      unsubscribeReplacement();
      cancelPendingRef.current?.();
      cancelPendingRef.current = null;
    };
  }, [code, loadForCode]);

  return { reasons, loading, error, refresh };
}
