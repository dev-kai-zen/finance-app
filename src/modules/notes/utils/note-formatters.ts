import type { TranslationKey } from "@/infrastructure/localization/translations";
import type { SupportedLocale } from "@/infrastructure/localization/types/localization.types";

const INTL_LOCALE: Record<SupportedLocale, string> = {
  en: "en-US",
  fil: "fil-PH",
  es: "es",
};

type TranslateFn = (
  key: TranslationKey,
  options?: Record<string, string | number | boolean | null | undefined>,
) => string;

export function formatNoteRelativeDate(
  date: Date | number,
  t: TranslateFn,
  locale: SupportedLocale,
): string {
  const d = typeof date === "number" ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();

  if (diffMs < 0) return t("notesDates.justNow");

  const diffSecs = Math.floor(diffMs / 1000);
  if (diffSecs < 60) return t("notesDates.justNow");

  const diffMins = Math.floor(diffSecs / 60);
  if (diffMins < 60) {
    return t("notesDates.minutesAgo", { count: diffMins });
  }

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) {
    return t("notesDates.hoursAgo", { count: diffHours });
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return t("notesDates.yesterday");
  if (diffDays < 7) {
    return t("notesDates.daysAgo", { count: diffDays });
  }

  return d.toLocaleDateString(INTL_LOCALE[locale], {
    month: "short",
    day: "numeric",
    year: d.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

export function formatNoteFullDateTime(
  date: Date | number,
  locale: SupportedLocale,
): string {
  const d = typeof date === "number" ? new Date(date) : date;
  return d.toLocaleString(INTL_LOCALE[locale], {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function extractSnippet(content: string, maxLength = 100): string {
  if (!content) return "";
  const cleaned = content.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength)}…`;
}