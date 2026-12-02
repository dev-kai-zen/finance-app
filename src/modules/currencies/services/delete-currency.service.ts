import { db, type DbContext } from "@/infrastructure/database/client";
import {
  deleteCurrencyByCode,
  getCurrencyByCode,
} from "../repositories/currencies.repository";
import { deleteExchangeRatesForCurrency } from "../repositories/exchange-rates.repository";
import { isCurrencyReferencedInLedger } from "./currency-usage.service";
import {
  notifyCurrencyCatalogChanged,
  refreshActiveCurrencyCatalog,
} from "./currency-catalog.service";
import { CurrencyServiceError } from "../utils/currency-errors";

export function deleteCurrency(code: string, context: DbContext = db): void {
  const normalized = code.trim().toUpperCase();

  context.transaction((tx) => {
    const existing = getCurrencyByCode(normalized, tx);
    if (!existing) {
      throw new CurrencyServiceError(
        "NOT_FOUND",
        `Currency ${normalized} was not found.`,
        { code: normalized },
      );
    }
    if (!existing.isCustom) {
      throw new CurrencyServiceError(
        "BUILTIN_DELETE_FORBIDDEN",
        "Built-in currencies cannot be deleted.",
      );
    }
    if (isCurrencyReferencedInLedger(normalized, tx)) {
      throw new CurrencyServiceError(
        "IN_USE_DELETE_FORBIDDEN",
        "This currency is referenced by existing financial records or your default currency and cannot be deleted.",
      );
    }

    deleteExchangeRatesForCurrency(normalized, tx);
    deleteCurrencyByCode(normalized, tx);
  });

  refreshActiveCurrencyCatalog(context);
  notifyCurrencyCatalogChanged();
}
