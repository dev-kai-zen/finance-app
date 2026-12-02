import { useCallback, useState } from "react";
import { createCurrency } from "../services/create-currency.service";
import { deleteCurrency } from "../services/delete-currency.service";
import { updateCurrency } from "../services/update-currency.service";
import type {
  CreateCurrencyInput,
  UpdateCurrencyInput,
} from "../types/currency.types";
import {
  toCurrencyErrorPayload,
  type CurrencyErrorPayload,
} from "../utils/currency-errors";

export function useCurrencyMutations(onSuccess: () => void) {
  const [pending, setPending] = useState(false);
  const [errorPayload, setErrorPayload] = useState<CurrencyErrorPayload | null>(
    null,
  );
  const [refreshError, setRefreshError] = useState<string | null>(null);

  const clearError = useCallback(() => setErrorPayload(null), []);
  const clearRefreshError = useCallback(() => setRefreshError(null), []);

  const run = useCallback(
    (action: () => void): boolean => {
      setPending(true);
      setErrorPayload(null);
      setRefreshError(null);

      try {
        action();
      } catch (cause) {
        setErrorPayload(toCurrencyErrorPayload(cause));
        setPending(false);
        return false;
      }

      try {
        onSuccess();
      } catch (cause) {
        setRefreshError(
          cause instanceof Error
            ? cause.message
            : "Saved, but could not refresh the list.",
        );
      } finally {
        setPending(false);
      }

      return true;
    },
    [onSuccess],
  );

  return {
    pending,
    error: errorPayload?.message ?? null,
    errorPayload,
    refreshError,
    clearError,
    clearRefreshError,
    create: (input: CreateCurrencyInput) => run(() => createCurrency(input)),
    update: (input: UpdateCurrencyInput) => run(() => updateCurrency(input)),
    remove: (code: string) => run(() => deleteCurrency(code)),
  };
}
