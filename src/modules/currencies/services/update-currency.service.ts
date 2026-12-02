import { db, type DbContext } from "@/infrastructure/database/client";
import {
  getCurrencyByCode,
  updateCurrencyRecord,
} from "../repositories/currencies.repository";
import { isCurrencyReferencedInLedger } from "./currency-usage.service";
import type { Currency, UpdateCurrencyInput } from "../types/currency.types";
import {
  notifyCurrencyCatalogChanged,
  refreshActiveCurrencyCatalog,
} from "./currency-catalog.service";
import { CurrencyServiceError } from "../utils/currency-errors";

export function updateCurrency(
  input: UpdateCurrencyInput,
  context: DbContext = db,
): Currency {
  const code = input.code.trim().toUpperCase();

  const updated = context.transaction((tx) => {
    const existing = getCurrencyByCode(code, tx);
    if (!existing) {
      throw new CurrencyServiceError(
        "NOT_FOUND",
        `Currency ${code} was not found.`,
        { code },
      );
    }
    if (isCurrencyReferencedInLedger(code, tx)) {
      throw new CurrencyServiceError(
        "IN_USE_UPDATE_FORBIDDEN",
        "This currency is referenced by existing financial records or your default currency and cannot be changed.",
      );
    }

    const name = input.name !== undefined ? input.name.trim() : existing.name;
    const symbol =
      input.symbol !== undefined ? input.symbol.trim() : existing.symbol;
    const minorUnitExponent =
      input.minorUnitExponent !== undefined
        ? input.minorUnitExponent
        : existing.minorUnitExponent;

    if (!name) {
      throw new CurrencyServiceError(
        "NAME_REQUIRED",
        "Currency name is required.",
      );
    }
    if (!symbol) {
      throw new CurrencyServiceError(
        "SYMBOL_REQUIRED",
        "Currency symbol is required.",
      );
    }
    if (
      !Number.isInteger(minorUnitExponent) ||
      minorUnitExponent < 0 ||
      minorUnitExponent > 3
    ) {
      throw new CurrencyServiceError(
        "INVALID_EXPONENT",
        "Decimal places must be a whole number from 0 to 3.",
      );
    }

    if (
      !existing.isCustom &&
      (name !== existing.name || symbol !== existing.symbol)
    ) {
      throw new CurrencyServiceError(
        "BUILTIN_RENAME_FORBIDDEN",
        "Built-in currencies cannot be renamed.",
      );
    }

    return updateCurrencyRecord(
      code,
      { name, symbol, minorUnitExponent },
      tx,
    );
  });

  refreshActiveCurrencyCatalog(context);
  notifyCurrencyCatalogChanged();
  return updated;
}
