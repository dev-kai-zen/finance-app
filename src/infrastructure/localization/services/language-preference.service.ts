import type { DbContext } from "@/infrastructure/database/client";
import {
  DEFAULT_LOCALE,
  LANGUAGE_PREFERENCE_SETTING_KEY,
  isLanguagePreference,
  isSupportedLocale,
} from "@/infrastructure/localization/constants/localization.constants";
import {
  readLanguagePreferenceValue,
  writeLanguagePreferenceValue,
} from "@/infrastructure/localization/repositories/language-preference.repository";
import { queueDebouncedQuickSync } from "@/infrastructure/sync";
import type {
  LanguagePreference,
  SupportedLocale,
} from "@/infrastructure/localization/types/localization.types";

type LanguagePreferenceListener = (preference: LanguagePreference) => void;

const languagePreferenceListeners = new Set<LanguagePreferenceListener>();

export function subscribeToLanguagePreference(
  listener: LanguagePreferenceListener,
): () => void {
  languagePreferenceListeners.add(listener);
  return () => {
    languagePreferenceListeners.delete(listener);
  };
}

export function getLanguagePreference(
  context?: DbContext,
): LanguagePreference {
  const stored = readLanguagePreferenceValue(
    LANGUAGE_PREFERENCE_SETTING_KEY,
    context,
  );

  return isLanguagePreference(stored) ? stored : "system";
}

export function setLanguagePreference(
  preference: LanguagePreference,
  context?: DbContext,
): void {
  writeLanguagePreferenceValue(
    LANGUAGE_PREFERENCE_SETTING_KEY,
    preference,
    context,
  );
  try {
    queueDebouncedQuickSync([LANGUAGE_PREFERENCE_SETTING_KEY]);
  } catch {
    // Committed local preference stays authoritative even if background sync queueing fails.
  }
  languagePreferenceListeners.forEach((listener) => {
    try {
      listener(preference);
    } catch {
      // Ignore subscriber errors
    }
  });
}

export function resolveSupportedLocale(
  preference: LanguagePreference,
  deviceLanguageCode: string | null | undefined,
): SupportedLocale {
  if (preference !== "system") return preference;

  const normalizedCode = deviceLanguageCode?.toLowerCase();
  if (normalizedCode === "tl") return "fil";
  if (isSupportedLocale(normalizedCode)) return normalizedCode;

  return DEFAULT_LOCALE;
}
