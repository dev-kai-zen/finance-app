import { count, eq, or } from "drizzle-orm";
import { db, type DbContext } from "@/infrastructure/database/client";
import { exchangeRates, settings } from "@/infrastructure/database/schema";
import { CURRENCY_PREFERENCE_KEYS } from "../constants/currency-preferences.constants";

export function countExchangeRatesByCurrencyCode(
  currencyCode: string,
  context: DbContext = db,
): number {
  const normalized = currencyCode.trim().toUpperCase();
  const row = context
    .select({ total: count() })
    .from(exchangeRates)
    .where(
      or(
        eq(exchangeRates.baseCurrency, normalized),
        eq(exchangeRates.quoteCurrency, normalized),
      ),
    )
    .get();
  return Number(row?.total ?? 0);
}

export function getDefaultCurrencySettingCode(
  context: DbContext = db,
): string | null {
  const row = context
    .select({ value: settings.value })
    .from(settings)
    .where(eq(settings.key, CURRENCY_PREFERENCE_KEYS.defaultCurrency))
    .get();
  const normalized = row?.value?.trim().toUpperCase();
  return normalized || null;
}
