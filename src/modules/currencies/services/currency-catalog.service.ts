import { db, type DbContext } from "@/infrastructure/database/client";
import {
  CURRENCY_DECIMALS,
  CURRENCY_SYMBOLS,
  setActiveCurrencyMinorUnitExponents,
  setActiveCurrencySymbols,
} from "@/utils/currency";
import {
  CURRENCY_NAMES,
  SUPPORTED_CURRENCY_CODES,
} from "../constants/currency-preferences.constants";
import { getCurrencyByCode, listCurrencies } from "../repositories/currencies.repository";
import type { CurrencyListItem } from "../types/currency.types";

type CurrencyCatalogListener = () => void;
const catalogListeners = new Set<CurrencyCatalogListener>();

export function subscribeToCurrencyCatalogChanges(
  listener: CurrencyCatalogListener,
): () => void {
  catalogListeners.add(listener);
  return () => {
    catalogListeners.delete(listener);
  };
}

export function notifyCurrencyCatalogChanged(): void {
  for (const listener of [...catalogListeners]) {
    listener();
  }
}

function resolveCatalogDisplaySymbol(
  code: string,
  rawSymbol: string,
  isCustom: boolean,
): string {
  if (!isCustom) {
    return CURRENCY_SYMBOLS[code] ?? rawSymbol;
  }
  const sanitized = rawSymbol.replace(/[\u0000-\u001F\u007F]/g, "").trim();
  if (!sanitized) {
    return `${code} `;
  }
  return /[A-Za-z0-9]$/.test(sanitized) ? `${sanitized} ` : sanitized;
}

export function refreshActiveCurrencyCatalog(context: DbContext): void {
  const rows = listCurrencies(context);
  if (rows.length === 0) {
    setActiveCurrencyMinorUnitExponents(CURRENCY_DECIMALS);
    setActiveCurrencySymbols(CURRENCY_SYMBOLS);
    return;
  }

  const exponentsMap: Record<string, number> = { ...CURRENCY_DECIMALS };
  const symbolsMap: Record<string, string> = { ...CURRENCY_SYMBOLS };
  for (const row of rows) {
    const code = row.code.trim().toUpperCase();
    exponentsMap[code] = row.minorUnitExponent;
    symbolsMap[code] = resolveCatalogDisplaySymbol(
      code,
      row.symbol,
      row.isCustom,
    );
  }
  setActiveCurrencyMinorUnitExponents(exponentsMap);
  setActiveCurrencySymbols(symbolsMap);
}

/**
 * Pure in-memory duplicate check against loaded catalog codes and static built-ins.
 * Safe to call during render (never queries SQLite).
 */
export function isKnownCurrencyCode(
  rawCode: string,
  loadedCodeSet?: ReadonlySet<string>,
): boolean {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) return false;

  if (loadedCodeSet?.has(normalized)) {
    return true;
  }

  return (
    Object.prototype.hasOwnProperty.call(CURRENCY_NAMES, normalized) ||
    SUPPORTED_CURRENCY_CODES.includes(normalized) ||
    Boolean(CURRENCY_NAMES[normalized])
  );
}

export function isCurrencyCodeInUse(
  rawCode: string,
  loadedCurrencies: CurrencyListItem[] = [],
  context: DbContext = db,
): boolean {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) return false;

  // 1. Check in-memory loaded list and standard built-in ISO definitions
  if (
    loadedCurrencies.some((c) => c.code.trim().toUpperCase() === normalized) ||
    isKnownCurrencyCode(normalized)
  ) {
    return true;
  }

  // 2. Check SQLite database (covers inactive, unlisted or custom currencies)
  try {
    const existing = getCurrencyByCode(normalized, context);
    if (existing) return true;
  } catch {
    // Gracefully handle any transient error
  }

  return false;
}

