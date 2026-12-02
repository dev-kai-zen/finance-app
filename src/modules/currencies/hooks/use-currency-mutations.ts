import { useCallback, useState } from "react";
import { createCurrency } from "../services/create-currency.service";
import { deleteCurrency } from "../services/delete-currency.service";
import { updateCurrency } from "../services/update-currency.service";
import type {
  CreateCurrencyInput,
  UpdateCurrencyInput,
} from "../types/currency.types";

export function useCurrencyMutations(onSuccess: () => void) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshError, setRefreshError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);
  const clearRefreshError = useCallback(() => setRefreshError(null), []);

  const run = useCallback(
    (action: () => void): boolean => {
      setPending(true);
      setError(null);
      setRefreshError(null);

      try {
        action();
      } catch (cause) {
        setError(
          cause instanceof Error ? cause.message : "Something went wrong.",
        );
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
    error,
    refreshError,
    clearError,
    clearRefreshError,
    create: (input: CreateCurrencyInput) => run(() => createCurrency(input)),
    update: (input: UpdateCurrencyInput) => run(() => updateCurrency(input)),
    remove: (code: string) => run(() => deleteCurrency(code)),
  };
}
