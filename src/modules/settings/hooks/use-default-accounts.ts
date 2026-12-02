import { useCallback, useEffect, useRef, useState } from "react";
import { addDatabaseChangeListener } from "expo-sqlite";
import { useFocusEffect } from "expo-router";
import { subscribeToDatabaseReplacement } from "@/infrastructure/database/database-replacement";
import {
  resolveAccountLocation,
  type ResolvedAccountLocation,
} from "@/modules/accounts";
import { scheduleAfterPaint } from "@/utils/schedule-after-paint";
import {
  getDefaultAccounts,
  setDefaultExpenseAccount,
  setDefaultIncomeAccount,
  subscribeToDefaultAccounts,
  type DefaultAccountsConfig,
} from "../services/default-accounts.service";

export interface UseDefaultAccountsOptions {
  resolveLocations?: boolean;
}

const EMPTY_DEFAULTS: DefaultAccountsConfig = {
  defaultExpenseAccountId: null,
  defaultExpensePocketId: null,
  defaultIncomeAccountId: null,
  defaultIncomePocketId: null,
};

function isSameDefaults(
  a: DefaultAccountsConfig,
  b: DefaultAccountsConfig,
): boolean {
  return (
    a.defaultExpenseAccountId === b.defaultExpenseAccountId &&
    a.defaultExpensePocketId === b.defaultExpensePocketId &&
    a.defaultIncomeAccountId === b.defaultIncomeAccountId &&
    a.defaultIncomePocketId === b.defaultIncomePocketId
  );
}

export function useDefaultAccounts(options?: UseDefaultAccountsOptions) {
  const resolveLocations = options?.resolveLocations ?? false;

  const [defaults, setDefaults] = useState<DefaultAccountsConfig>(() => {
    try {
      return getDefaultAccounts();
    } catch {
      return EMPTY_DEFAULTS;
    }
  });
  const [expenseLocation, setExpenseLocation] =
    useState<ResolvedAccountLocation | null>(null);
  const [incomeLocation, setIncomeLocation] =
    useState<ResolvedAccountLocation | null>(null);
  const [locationsLoading, setLocationsLoading] =
    useState<boolean>(resolveLocations);
  const [locationsError, setLocationsError] = useState<Error | null>(null);

  const isMountedRef = useRef(true);
  const isFocusedRef = useRef(false);
  const requestIdRef = useRef(0);
  const cancelDeferredRef = useRef<(() => void) | null>(null);

  const cancelPendingResolution = useCallback(() => {
    cancelDeferredRef.current?.();
    cancelDeferredRef.current = null;
    requestIdRef.current += 1;
  }, []);

  const refreshDefaultsOnly = useCallback(() => {
    try {
      const next = getDefaultAccounts();
      if (!isMountedRef.current) return;
      setDefaults((prev) => (isSameDefaults(prev, next) ? prev : next));
    } catch {
      // Ignore read errors during DB transitions
    }
  }, []);

  const scheduleLocationsRefresh = useCallback(() => {
    if (!resolveLocations) {
      refreshDefaultsOnly();
      return;
    }

    cancelPendingResolution();
    const requestId = requestIdRef.current;

    if (isMountedRef.current) {
      setLocationsLoading(true);
      setLocationsError(null);
    }

    const execute = () => {
      cancelDeferredRef.current = null;
      if (!isMountedRef.current || requestId !== requestIdRef.current) {
        return;
      }

      try {
        const nextDefaults = getDefaultAccounts();
        const nextExpense = nextDefaults.defaultExpenseAccountId
          ? resolveAccountLocation(
              nextDefaults.defaultExpenseAccountId,
              nextDefaults.defaultExpensePocketId,
            )
          : null;
        const nextIncome = nextDefaults.defaultIncomeAccountId
          ? resolveAccountLocation(
              nextDefaults.defaultIncomeAccountId,
              nextDefaults.defaultIncomePocketId,
            )
          : null;

        if (!isMountedRef.current || requestId !== requestIdRef.current) {
          return;
        }

        setDefaults((prev) =>
          isSameDefaults(prev, nextDefaults) ? prev : nextDefaults,
        );
        setExpenseLocation(nextExpense);
        setIncomeLocation(nextIncome);
        setLocationsError(null);
        setLocationsLoading(false);
      } catch (cause) {
        if (!isMountedRef.current || requestId !== requestIdRef.current) {
          return;
        }
        setLocationsError(
          cause instanceof Error ? cause : new Error(String(cause)),
        );
        setLocationsLoading(false);
      }
    };

    try {
      cancelDeferredRef.current = scheduleAfterPaint(execute);
    } catch {
      execute();
    }
  }, [cancelPendingResolution, refreshDefaultsOnly, resolveLocations]);

  useEffect(() => {
    isMountedRef.current = true;
    const unsubscribeDefaults = subscribeToDefaultAccounts(() => {
      scheduleLocationsRefresh();
    });
    const unsubscribeReplacement = subscribeToDatabaseReplacement(() => {
      cancelPendingResolution();
      if (isMountedRef.current && (!resolveLocations || isFocusedRef.current)) {
        scheduleLocationsRefresh();
      }
    });

    const dbSubscription =
      resolveLocations && typeof addDatabaseChangeListener === "function"
        ? addDatabaseChangeListener((event) => {
            if (
              !isMountedRef.current ||
              !isFocusedRef.current ||
              (event?.tableName !== "accounts" && event?.tableName !== "pockets")
            ) {
              return;
            }
            scheduleLocationsRefresh();
          })
        : null;

    return () => {
      isMountedRef.current = false;
      cancelPendingResolution();
      unsubscribeDefaults();
      unsubscribeReplacement();
      dbSubscription?.remove?.();
    };
  }, [cancelPendingResolution, resolveLocations, scheduleLocationsRefresh]);

  useFocusEffect(
    useCallback(() => {
      isFocusedRef.current = true;
      scheduleLocationsRefresh();

      return () => {
        isFocusedRef.current = false;
        cancelPendingResolution();
      };
    }, [cancelPendingResolution, scheduleLocationsRefresh]),
  );

  const setExpenseAccount = useCallback(
    (accountId: string | null, pocketId: string | null = null) => {
      setDefaultExpenseAccount(accountId, pocketId);
      setDefaults((prev) => ({
        ...prev,
        defaultExpenseAccountId: accountId,
        defaultExpensePocketId: accountId ? pocketId : null,
      }));
    },
    [],
  );

  const setIncomeAccount = useCallback(
    (accountId: string | null, pocketId: string | null = null) => {
      setDefaultIncomeAccount(accountId, pocketId);
      setDefaults((prev) => ({
        ...prev,
        defaultIncomeAccountId: accountId,
        defaultIncomePocketId: accountId ? pocketId : null,
      }));
    },
    [],
  );

  return {
    defaultExpenseAccountId: defaults.defaultExpenseAccountId,
    defaultExpensePocketId: defaults.defaultExpensePocketId,
    defaultIncomeAccountId: defaults.defaultIncomeAccountId,
    defaultIncomePocketId: defaults.defaultIncomePocketId,
    expenseLocation,
    incomeLocation,
    locationsLoading,
    locationsError,
    setExpenseAccount,
    setIncomeAccount,
    refresh: scheduleLocationsRefresh,
  };
}
