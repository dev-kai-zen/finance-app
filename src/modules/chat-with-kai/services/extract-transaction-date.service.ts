export type ChatParseLanguage = "en" | "fil" | "es";

/**
 * Resolves a transaction date from relative day words in the user phrase.
 * Returns the current time when no supported relative day modifier is present.
 */
export function extractOccurredAt(
  text: string,
  _lang: ChatParseLanguage,
): Date {
  const now = new Date();

  if (/\b(yesterday|kahapon|ayer)\b/i.test(text)) {
    const occurredAt = new Date(now);
    occurredAt.setDate(occurredAt.getDate() - 1);
    occurredAt.setHours(12, 0, 0, 0);
    return occurredAt;
  }

  if (/\b(today|ngayon|hoy)\b/i.test(text)) {
    const occurredAt = new Date(now);
    occurredAt.setHours(12, 0, 0, 0);
    return occurredAt;
  }

  return now;
}

export function hasExplicitRelativeDayModifier(text: string): boolean {
  return /\b(yesterday|kahapon|ayer|today|ngayon|hoy)\b/i.test(text);
}