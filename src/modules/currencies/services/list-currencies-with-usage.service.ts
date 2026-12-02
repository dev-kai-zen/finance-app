import { db, type DbContext } from "@/infrastructure/database/client";
import { listCurrencies } from "../repositories/currencies.repository";
import { listReferencedCurrencyCodes } from "./currency-usage.service";
import type { CurrencyListItem } from "../types/currency.types";

export function listCurrenciesWithUsage(
  context: DbContext = db,
): CurrencyListItem[] {
  const referencedCodes = listReferencedCurrencyCodes(context);
  return listCurrencies(context).map((currency) => {
    const isReferenced = referencedCodes.has(currency.code.trim().toUpperCase());
    return {
      ...currency,
      isUsed: isReferenced,
      isLocked: isReferenced,
    };
  });
}
