import { db, type DbContext } from "@/infrastructure/database/client";
import { queueDebouncedQuickSync } from "@/infrastructure/sync";
import {
  DEFAULT_CURRENCY_PREFERENCES,
  setActiveCurrencyFormattingPreferences,
  type CurrencyPreferences,
  type DecimalFormat,
  type NegativeNumberFormat,
} from "@/utils/currency";
import {
  CURRENCY_PREFERENCE_KEYS,
  SUPPORTED_CURRENCY_CODES,
} from "../constants/currency-preferences.constants";
import {
  getCurrencyPreferenceEntries,
  saveCurrencyPreferenceEntries,
} from "../repositories/currency-preferences.repository";
import { CurrencyServiceError } from "../utils/currency-errors";

type CurrencyPreferencesListener = (preferences: CurrencyPreferences) => void;
const listeners = new Set<CurrencyPreferencesListener>();

const DECIMAL_FORMATS: DecimalFormat[] = [
  "automatic",
  "comma-dot",
  "dot-comma",
  "space-dot",
  "space-comma",
];
const NEGATIVE_FORMATS: NegativeNumberFormat[] = ["minus", "parentheses"];

export function getCurrencyPreferences(
  context: DbContext = db,
): CurrencyPreferences {
  const entries = getCurrencyPreferenceEntries(
    Object.values(CURRENCY_PREFERENCE_KEYS),
    context,
  );
  const defaultCurrency = entries[CURRENCY_PREFERENCE_KEYS.defaultCurrency];
  const negativeFormat = entries[CURRENCY_PREFERENCE_KEYS.negativeFormat];
  const decimalFormat = entries[CURRENCY_PREFERENCE_KEYS.decimalFormat];

  return {
    defaultCurrency: SUPPORTED_CURRENCY_CODES.includes(defaultCurrency)
      ? defaultCurrency
      : DEFAULT_CURRENCY_PREFERENCES.defaultCurrency,
    displayCurrency: parseBoolean(
      entries[CURRENCY_PREFERENCE_KEYS.displayCurrency],
      DEFAULT_CURRENCY_PREFERENCES.displayCurrency,
    ),
    colorAmounts: parseBoolean(
      entries[CURRENCY_PREFERENCE_KEYS.colorAmounts],
      DEFAULT_CURRENCY_PREFERENCES.colorAmounts,
    ),
    negativeFormat: NEGATIVE_FORMATS.includes(
      negativeFormat as NegativeNumberFormat,
    )
      ? (negativeFormat as NegativeNumberFormat)
      : DEFAULT_CURRENCY_PREFERENCES.negativeFormat,
    decimalFormat: DECIMAL_FORMATS.includes(decimalFormat as DecimalFormat)
      ? (decimalFormat as DecimalFormat)
      : DEFAULT_CURRENCY_PREFERENCES.decimalFormat,
  };
}

export function saveDefaultCurrencyCode(
  currencyCode: string,
  context: DbContext = db,
  now = new Date(),
  options?: { queueSync?: boolean },
): void {
  if (!SUPPORTED_CURRENCY_CODES.includes(currencyCode)) {
    throw new CurrencyServiceError(
      "UNSUPPORTED_DEFAULT_CURRENCY",
      "Choose a supported currency.",
    );
  }
  const entries = {
    [CURRENCY_PREFERENCE_KEYS.defaultCurrency]: currencyCode,
  };
  saveCurrencyPreferenceEntries(entries, context, now);
  if (options?.queueSync !== false) {
    queueDebouncedQuickSync(Object.keys(entries));
  }
}

export function publishCurrencyPreferences(
  preferences: CurrencyPreferences,
  options?: { queueSyncKeys?: readonly string[] },
): void {
  if (options?.queueSyncKeys && options.queueSyncKeys.length > 0) {
    try {
      queueDebouncedQuickSync(options.queueSyncKeys);
    } catch {
      // Non-fatal: local currency persistence already committed.
    }
  }
  try {
    setActiveCurrencyFormattingPreferences(preferences);
  } catch {
    // Non-fatal: keep committed currency settings authoritative.
  }
  listeners.forEach((listener) => {
    try {
      listener(preferences);
    } catch {
      // Post-commit listener failures must not reject already-committed writes
      // or prevent remaining currency subscribers from updating.
    }
  });
}

export function saveCurrencyPreferences(
  preferences: CurrencyPreferences,
  context: DbContext = db,
): CurrencyPreferences {
  const validated = validateCurrencyPreferences(preferences);

  const entries = {
    [CURRENCY_PREFERENCE_KEYS.defaultCurrency]: validated.defaultCurrency,
    [CURRENCY_PREFERENCE_KEYS.displayCurrency]: String(validated.displayCurrency),
    [CURRENCY_PREFERENCE_KEYS.colorAmounts]: String(validated.colorAmounts),
    [CURRENCY_PREFERENCE_KEYS.negativeFormat]: validated.negativeFormat,
    [CURRENCY_PREFERENCE_KEYS.decimalFormat]: validated.decimalFormat,
  };

  context.transaction((tx) => {
    saveCurrencyPreferenceEntries(entries, tx);
  });

  publishCurrencyPreferences(validated, { queueSyncKeys: Object.keys(entries) });
  return validated;
}

export function subscribeToCurrencyPreferences(
  listener: CurrencyPreferencesListener,
): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function validateCurrencyPreferences(
  preferences: CurrencyPreferences,
): CurrencyPreferences {
  if (!SUPPORTED_CURRENCY_CODES.includes(preferences.defaultCurrency)) {
    throw new CurrencyServiceError(
      "UNSUPPORTED_DEFAULT_CURRENCY",
      "Choose a supported currency.",
    );
  }
  if (!NEGATIVE_FORMATS.includes(preferences.negativeFormat)) {
    throw new CurrencyServiceError(
      "UNSUPPORTED_NEGATIVE_FORMAT",
      "Choose a supported negative number format.",
    );
  }
  if (!DECIMAL_FORMATS.includes(preferences.decimalFormat)) {
    throw new CurrencyServiceError(
      "UNSUPPORTED_DECIMAL_FORMAT",
      "Choose a supported decimal format.",
    );
  }
  return { ...preferences };
}

function parseBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === "true") return true;
  if (value === "false") return false;
  return fallback;
}

