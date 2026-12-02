import { db, type DbContext } from "@/infrastructure/database/client";
import {
  countTransactionsByCurrencyCode as countTransactionsByCurrencyCodeRecord,
  listTransactionCurrencyCodes,
} from "../repositories/transactions.repository";
import {
  countTransactionPresetsByCurrencyCode as countTransactionPresetsByCurrencyCodeRecord,
  listTransactionPresetCurrencyCodes,
} from "../repositories/transaction-presets.repository";

export function countTransactionsByCurrencyCode(
  currencyCode: string,
  context: DbContext = db,
): number {
  return countTransactionsByCurrencyCodeRecord(currencyCode, context);
}

export function getTransactionCurrencyCodes(
  context: DbContext = db,
): Set<string> {
  return listTransactionCurrencyCodes(context);
}

export function countTransactionPresetsByCurrencyCode(
  currencyCode: string,
  context: DbContext = db,
): number {
  return countTransactionPresetsByCurrencyCodeRecord(currencyCode, context);
}

export function getTransactionPresetCurrencyCodes(
  context: DbContext = db,
): Set<string> {
  return listTransactionPresetCurrencyCodes(context);
}
