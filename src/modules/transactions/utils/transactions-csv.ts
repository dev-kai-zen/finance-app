import {
  EXCHANGE_RATE_SNAPSHOT_SCALE,
  getCurrencyMinorUnitExponent,
  normalizeExchangeRateScaled,
} from "@/utils/currency";
import type { TransactionListItem } from "../types/transaction.types";

export const TRANSACTION_CSV_HEADERS = [
  "Date",
  "Time",
  "Type",
  "Name",
  "Amount",
  "Currency",
  "Account",
  "Pocket",
  "Category",
  "Labels",
  "Note",
  "Transfer Account",
  "Transfer Pocket",
  "Transfer Fee",
  "Fee Account",
  "Original Amount",
  "Original Currency",
  "Exchange Rate",
  "Transaction ID",
  "CSV Text Encoding",
] as const;

function protectCsvText(value: string): string {
  return /^[\s\x00-\x1f]*[=+@-]/.test(value) || value.startsWith("'") ? "'" + value : value;
}

function escapeTransactionLabelNameForCsv(name: string): string {
  let escaped = "";
  for (let index = 0; index < name.length; index++) {
    const char = name[index];
    if (char === "\\" || char === ";") {
      escaped += `\\${char}`;
    } else {
      escaped += char;
    }
  }
  return escaped;
}

export function encodeTransactionLabelsForCsv(
  names: readonly string[],
): string {
  return names.map(escapeTransactionLabelNameForCsv).join("; ");
}

export function parseTransactionLabelsFromCsv(
  value: string,
  escapedLists: boolean,
): string[] {
  if (!value) {
    return [];
  }
  if (!escapedLists) {
    return [
      ...new Set(
        value
          .split(";")
          .map((segment) => segment.trim())
          .filter(Boolean),
      ),
    ];
  }
  const parsed: string[] = [];
  let current = "";
  for (let index = 0; index < value.length; index++) {
    const char = value[index];
    if (char === "\\") {
      const next = value[index + 1];
      if (next === "\\" || next === ";") {
        current += next;
        index++;
        continue;
      }
      current += char;
      continue;
    }
    if (char === ";") {
      const trimmed = current.trim();
      if (trimmed) {
        parsed.push(trimmed);
      }
      current = "";
      continue;
    }
    current += char;
  }
  const trimmed = current.trim();
  if (trimmed) {
    parsed.push(trimmed);
  }
  return [...new Set(parsed)];
}

export function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function formatMinorUnitsForCsv(
  minorUnits: number,
  currencyCode: string,
): string {
  const exponent = getCurrencyMinorUnitExponent(currencyCode);
  const divisor = 10 ** exponent;
  const abs = Math.abs(minorUnits);
  const sign = minorUnits < 0 ? "-" : "";
  const whole = Math.floor(abs / divisor);
  if (exponent === 0) {
    return `${sign}${whole}`;
  }
  const fraction = String(abs % divisor).padStart(exponent, "0");
  return `${sign}${whole}.${fraction}`;
}

function formatLocalDate(date: Date): string {
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function formatLocalTime(date: Date): string {
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function exportAmountMinorUnits(transaction: TransactionListItem): number {
  if (transaction.type === "transfer") {
    return Math.abs(transaction.amountMinorUnits);
  }
  return transaction.amountMinorUnits;
}

function exportAmountCurrency(transaction: TransactionListItem): string {
  return transaction.accountCurrency?.trim().toUpperCase() || transaction.currencyCode;
}

function formatExchangeRateForCsv(rateScaled: number | null | undefined): string {
  const normalized = normalizeExchangeRateScaled(rateScaled ?? null);
  if (normalized === null) {
    return "";
  }
  return String(normalized / EXCHANGE_RATE_SNAPSHOT_SCALE);
}

function originalAmountColumns(
  transaction: TransactionListItem,
): [string, string] {
  if (
    transaction.originalAmountMinorUnits === null ||
    transaction.originalAmountMinorUnits === undefined
  ) {
    return ["", ""];
  }
  const typedCurrency = transaction.currencyCode.trim().toUpperCase();
  const accountCurrency = exportAmountCurrency(transaction);
  if (typedCurrency === accountCurrency) {
    return ["", ""];
  }
  return [
    formatMinorUnitsForCsv(
      transaction.originalAmountMinorUnits,
      typedCurrency,
    ),
    typedCurrency,
  ];
}

export function transactionToCsvRow(transaction: TransactionListItem): string[] {
  const occurredAt = new Date(transaction.occurredAt);
  const amountCurrency = exportAmountCurrency(transaction);
  const [originalAmount, originalCurrency] =
    originalAmountColumns(transaction);
  const labels = encodeTransactionLabelsForCsv(
    transaction.labels?.map((label) => label.name) ?? [],
  );

  const categoryCell =
    transaction.isSplit && transaction.splitEntries?.length
      ? transaction.splitEntries
          .map((entry) => {
            const label = entry.categoryName ?? "Category";
            const amount = formatMinorUnitsForCsv(
              entry.amountMinorUnits,
              amountCurrency,
            );
            return `${label} (${amount})`;
          })
          .join(" | ")
      : (transaction.categoryName ?? "");

  const feeCurrency =
    transaction.transferFeeCurrencyCode ??
    transaction.currencyCode ??
    transaction.accountCurrency;

  const transferFee =
    transaction.transferFeeAmountMinorUnits != null
      ? formatMinorUnitsForCsv(
          Math.abs(transaction.transferFeeAmountMinorUnits),
          feeCurrency,
        )
      : "";

  const row = [
    formatLocalDate(occurredAt),
    formatLocalTime(occurredAt),
    transaction.type,
    transaction.name ?? "",
    formatMinorUnitsForCsv(exportAmountMinorUnits(transaction), amountCurrency),
    amountCurrency,
    transaction.accountName,
    transaction.pocketName ?? "",
    categoryCell,
    labels,
    transaction.note ?? "",
    transaction.transferAccountName ?? "",
    transaction.transferPocketName ?? "",
    transferFee,
    transaction.transferFeeAccountName ?? "",
    originalAmount,
    originalCurrency,
    formatExchangeRateForCsv(transaction.exchangeRateScaled),
    transaction.id,
    "apostrophe-v1",
  ];
  // Only text cells are protected: signed amounts must remain numeric.
  for (const index of [2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 18]) {
    row[index] = protectCsvText(row[index]);
  }
  return row;
}

export function buildTransactionsCsv(rows: readonly TransactionListItem[]): string {
  const scoped = rows.some((row) => row.categoryAmountMinorUnits !== undefined);
  const lines = [
    [...TRANSACTION_CSV_HEADERS, ...(scoped ? ["Selected Category Amount"] : [])].join(","),
    ...rows.map((row) => {
      const cells = transactionToCsvRow(row);
      if (scoped) cells.push(row.categoryAmountMinorUnits === undefined ? "" : formatMinorUnitsForCsv(row.categoryAmountMinorUnits, exportAmountCurrency(row)));
      return cells.map((cell) => escapeCsvCell(cell)).join(",");
    }),
  ];
  return lines.join("\r\n");
}

export function createTransactionsCsvFileName(now = new Date()): string {
  const pad = (part: number) => String(part).padStart(2, "0");
  const stamp = [
    now.getFullYear(),
    pad(now.getMonth() + 1),
    pad(now.getDate()),
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`,
  ].join("-");
  return `transactions-${stamp}.csv`;
}
