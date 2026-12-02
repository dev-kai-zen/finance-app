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

export function deleteCurrency(code: string, context: DbContext = db): void {
  const normalized = code.trim().toUpperCase();

  context.transaction((tx) => {
    const existing = getCurrencyByCode(normalized, tx);
    if (!existing) {
      throw new Error(`Currency ${normalized} was not found.`);
    }
    if (!existing.isCustom) {
      throw new Error("Built-in currencies cannot be deleted.");
    }
    if (isCurrencyReferencedInLedger(normalized, tx)) {
      throw new Error(
        "This currency is referenced by existing financial records or your default currency and cannot be deleted.",
      );
    }

    deleteExchangeRatesForCurrency(normalized, tx);
    deleteCurrencyByCode(normalized, tx);
  });

  refreshActiveCurrencyCatalog(context);
  notifyCurrencyCatalogChanged();
}
