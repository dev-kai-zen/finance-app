import type { DbContext } from "@/infrastructure/database/client";
import { DEFAULT_LOCALE } from "@/infrastructure/localization/constants/localization.constants";
import {
  getLanguagePreference,
  resolveSupportedLocale,
} from "@/infrastructure/localization/services/language-preference.service";
import type { TranslationKey } from "@/infrastructure/localization/translations";
import type { SupportedLocale } from "@/infrastructure/localization/types/localization.types";
import { getI18nForLocale } from "@/infrastructure/localization/utils/translator-cache";

type TranslationOptions = Record<
  string,
  string | number | boolean | null | undefined
>;

const MONTH_TRANSLATION_KEYS = [
  "budgets.months.january",
  "budgets.months.february",
  "budgets.months.march",
  "budgets.months.april",
  "budgets.months.may",
  "budgets.months.june",
  "budgets.months.july",
  "budgets.months.august",
  "budgets.months.september",
  "budgets.months.october",
  "budgets.months.november",
  "budgets.months.december",
] as const satisfies readonly TranslationKey[];

function readDeviceLanguageCodeSafely(): string | null {
  try {
    const expoLocalization = require("expo-localization") as {
      getLocales?: () => readonly { languageCode?: string | null }[];
    };
    const locales = expoLocalization?.getLocales?.();
    return locales?.[0]?.languageCode ?? null;
  } catch {
    return null;
  }
}

export function getEffectiveAppLocale(context?: DbContext): SupportedLocale {
  let preference: ReturnType<typeof getLanguagePreference> = "system";
  try {
    preference = getLanguagePreference(context);
  } catch {
    preference = "system";
  }

  const deviceLanguageCode =
    preference === "system" ? readDeviceLanguageCodeSafely() : null;
  return resolveSupportedLocale(preference, deviceLanguageCode);
}

export function translateForLocale(
  locale: SupportedLocale | undefined,
  key: TranslationKey,
  options?: TranslationOptions,
): string {
  const resolvedLocale = locale ?? DEFAULT_LOCALE;
  return getI18nForLocale(resolvedLocale).t(key, options);
}

export function toIntlLocaleTag(locale: SupportedLocale): string {
  if (locale === "fil") return "fil-PH";
  if (locale === "es") return "es-ES";
  return "en-US";
}

export function formatMonthNameForLocale(
  date: Date,
  locale: SupportedLocale = DEFAULT_LOCALE,
): string {
  const monthKey = MONTH_TRANSLATION_KEYS[date.getMonth()];
  if (!monthKey) {
    return date.toLocaleString(toIntlLocaleTag(locale), { month: "long" });
  }
  return translateForLocale(locale, monthKey);
}

export function formatMonthYearForLocale(
  date: Date,
  locale: SupportedLocale = DEFAULT_LOCALE,
): string {
  return `${formatMonthNameForLocale(date, locale)} ${date.getFullYear()}`;
}
