import { db, type DbContext } from "@/infrastructure/database/client";
import { insertCurrency } from "../repositories/currencies.repository";
import type { CreateCurrencyInput, Currency } from "../types/currency.types";
import {
  isCurrencyCodeInUse,
  notifyCurrencyCatalogChanged,
  refreshActiveCurrencyCatalog,
} from "./currency-catalog.service";
import { CurrencyServiceError } from "../utils/currency-errors";

const CODE_PATTERN = /^[A-Z0-9]{3,8}$/;

export function createCurrency(
  input: CreateCurrencyInput,
  context: DbContext = db,
): Currency {
  const code = input.code.trim().toUpperCase();
  const name = input.name.trim();
  const symbol = input.symbol.trim();

  if (!CODE_PATTERN.test(code)) {
    throw new CurrencyServiceError(
      "INVALID_CODE",
      "Currency code must be 3–8 letters or numbers (e.g. CAD, AUD, KWD).",
    );
  }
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
    !Number.isInteger(input.minorUnitExponent) ||
    input.minorUnitExponent < 0 ||
    input.minorUnitExponent > 3
  ) {
    throw new CurrencyServiceError(
      "INVALID_EXPONENT",
      "Decimal places must be a whole number from 0 to 3.",
    );
  }

  const created = context.transaction((tx) => {
    if (isCurrencyCodeInUse(code, [], tx)) {
      throw new CurrencyServiceError(
        "ALREADY_EXISTS",
        `Currency ${code} already exists.`,
        { code },
      );
    }

    return insertCurrency(
      {
        code,
        name,
        symbol,
        minorUnitExponent: input.minorUnitExponent,
        sortOrder: 9000,
        isActive: true,
        isCustom: true,
      },
      tx,
    );
  });

  refreshActiveCurrencyCatalog(context);
  notifyCurrencyCatalogChanged();
  return created;
}
