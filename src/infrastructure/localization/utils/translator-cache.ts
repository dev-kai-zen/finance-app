import { I18n } from "i18n-js";

import { DEFAULT_LOCALE } from "@/infrastructure/localization/constants/localization.constants";
import { translations } from "@/infrastructure/localization/translations";
import type { SupportedLocale } from "@/infrastructure/localization/types/localization.types";

const cachedI18nByLocale = new Map<SupportedLocale, I18n>();

/**
 * Returns a cached, fixed-locale `I18n` instance shared across UI and background
 * localization consumers. Assigning `translations` directly bypasses `i18n-js`'s
 * constructor `lodash/merge` deep-clone of all 10,074 catalog entries while
 * keeping each locale's `I18n` shell isolated from `.locale` mutations.
 */
export function getI18nForLocale(locale: SupportedLocale): I18n {
  const existing = cachedI18nByLocale.get(locale);
  if (existing) {
    return existing;
  }

  const instance = new I18n();
  instance.translations = translations;
  instance.defaultLocale = DEFAULT_LOCALE;
  instance.enableFallback = true;
  instance.locale = locale;
  cachedI18nByLocale.set(locale, instance);
  return instance;
}
