import type { ChatParseLanguage } from "./extract-transaction-date.service";

export interface ExtractedAmount {
  rawAmount: number;
  amountMinorUnits: number;
  currencySymbol?: string | null;
  explicitCurrencyCode?: string | null;
  isExplicitlyNegative?: boolean;
  matchedText: string;
}

export interface ExtractAmountsResult {
  primaryAmount: ExtractedAmount | null;
  allAmounts: ExtractedAmount[];
  hasMultipleAmounts: boolean;
}

export interface ExtractAmountsOptions {
  language?: ChatParseLanguage;
}

export function normalizeCurrencyMarker(
  marker: string | null | undefined,
): string | null {
  if (!marker) return null;
  const normalized = marker.trim().toUpperCase();
  if (normalized === "₱" || normalized === "PHP") return "PHP";
  if (normalized === "$" || normalized === "USD") return "USD";
  if (normalized === "€" || normalized === "EUR") return "EUR";
  if (normalized === "£" || normalized === "GBP") return "GBP";
  if (normalized === "¥" || normalized === "JPY") return "JPY";
  if (/^[A-Z]{3}$/.test(normalized)) return normalized;
  return null;
}

function rangesOverlap(
  consumed: Array<{ start: number; end: number }>,
  start: number,
  end: number,
): boolean {
  return consumed.some((range) => start < range.end && end > range.start);
}

function pushAmount(
  validAmounts: ExtractedAmount[],
  consumed: Array<{ start: number; end: number }>,
  params: {
    text: string;
    matchIndex: number;
    matchedText: string;
    symbol: string | null;
    parsedNum: number;
    isExplicitlyNegative: boolean;
  },
): void {
  const { text, matchIndex, matchedText, symbol, parsedNum, isExplicitlyNegative } =
    params;
  if (isNaN(parsedNum) || parsedNum <= 0) {
    return;
  }

  const afterMatch = text.slice(matchIndex + matchedText.length);
  if (/^(?:st|nd|rd|th)\b/i.test(afterMatch)) {
    return;
  }

  consumed.push({ start: matchIndex, end: matchIndex + matchedText.length });
  validAmounts.push({
    rawAmount: parsedNum,
    amountMinorUnits: Math.round(parsedNum * 100),
    currencySymbol: symbol,
    explicitCurrencyCode: normalizeCurrencyMarker(symbol),
    isExplicitlyNegative,
    matchedText: matchedText.trim(),
  });
}

/**
 * Extracts numeric transaction amounts from natural language text.
 */
export function extractAmounts(
  text: string,
  options?: ExtractAmountsOptions,
): ExtractAmountsResult {
  const lang = options?.language ?? "en";
  const validAmounts: ExtractedAmount[] = [];
  const consumed: Array<{ start: number; end: number }> = [];

  if (lang === "es") {
    const europeanRegex =
      /(?:(₱|\$|€|£|¥|PHP|USD|EUR)\s*)?(-)?(\d{1,3}(?:\.\d{3})*|\d+),(\d{1,4})\b/gi;
    for (const match of text.matchAll(europeanRegex)) {
      const matchIndex = match.index ?? 0;
      if (rangesOverlap(consumed, matchIndex, matchIndex + match[0].length)) {
        continue;
      }
      const symbol = match[1] ?? null;
      const isExplicitlyNegative = match[2] === "-";
      const wholePart = match[3].replace(/\./g, "");
      const fractionPart = match[4];
      const parsedNum = parseFloat(`${wholePart}.${fractionPart}`);
      pushAmount(validAmounts, consumed, {
        text,
        matchIndex,
        matchedText: match[0],
        symbol,
        parsedNum,
        isExplicitlyNegative,
      });
    }
  }

  const regex =
    /(?:(₱|\$|€|£|¥|PHP|USD|EUR)\s*)?(-)?([0-9]{1,3}(?:,[0-9]{3})+(?:\.[0-9]+)?|[0-9]+(?:\.[0-9]+)?)\s*(k|m|million|thousand)?(?:\s*(?:pesos|dollars|euros|cents|bucks|php|usd))?(?![a-zA-Z0-9_-])/gi;

  for (const match of text.matchAll(regex)) {
    const matchIndex = match.index ?? 0;
    const matchedText = match[0];
    if (rangesOverlap(consumed, matchIndex, matchIndex + matchedText.length)) {
      continue;
    }

    const symbol = match[1] ?? null;
    const isExplicitlyNegative = match[2] === "-";
    const numString = match[3].replace(/,/g, "");
    let parsedNum = parseFloat(numString);
    if (isNaN(parsedNum) || parsedNum <= 0) {
      continue;
    }

    const multiplierStr = match[4]?.toLowerCase();
    if (multiplierStr === "k" || multiplierStr === "thousand") {
      parsedNum *= 1000;
    } else if (multiplierStr === "m" || multiplierStr === "million") {
      parsedNum *= 1000000;
    }

    pushAmount(validAmounts, consumed, {
      text,
      matchIndex,
      matchedText,
      symbol,
      parsedNum,
      isExplicitlyNegative,
    });
  }

  const uniqueAmounts: ExtractedAmount[] = [];
  const seenKeys = new Set<string>();
  for (const item of validAmounts) {
    const key = `${item.amountMinorUnits}:${item.isExplicitlyNegative ? "neg" : "pos"}:${item.explicitCurrencyCode ?? ""}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      uniqueAmounts.push(item);
    }
  }

  return {
    primaryAmount: uniqueAmounts[0] ?? null,
    allAmounts: uniqueAmounts,
    hasMultipleAmounts: uniqueAmounts.length > 1,
  };
}

export function extractAmount(
  text: string,
  options?: ExtractAmountsOptions,
): ExtractedAmount | null {
  return extractAmounts(text, options).primaryAmount;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * When the user picks one amount from a multiple-amount prompt, rebuild the original
 * phrase with only that amount so parsers keep merchant, account, and intent context.
 */
export function applySelectedAmountToUserText(
  sourceText: string,
  selectedAmount: number,
  options?: ExtractAmountsOptions,
): string {
  const { allAmounts, hasMultipleAmounts } = extractAmounts(sourceText, options);
  if (!hasMultipleAmounts) {
    return sourceText;
  }
  if (!allAmounts.some((amount) => amount.rawAmount === selectedAmount)) {
    return sourceText;
  }

  let text = sourceText;
  for (const amount of allAmounts) {
    if (amount.rawAmount === selectedAmount) {
      continue;
    }
    text = text.replace(new RegExp(escapeRegExp(amount.matchedText), "i"), " ");
  }
  return text.replace(/\s+/g, " ").trim();
}