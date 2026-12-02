import { db, type DbContext } from "@/infrastructure/database/client";
import {
  countScheduledTransactionsByCurrencyCode as countScheduledTransactionsByCurrencyCodeRecord,
  listScheduledTransactionCurrencyCodes,
} from "../repositories/scheduled-transactions.repository";

export function countScheduledTransactionsByCurrencyCode(
  currencyCode: string,
  context: DbContext = db,
): number {
  return countScheduledTransactionsByCurrencyCodeRecord(currencyCode, context);
}

export function getScheduledTransactionCurrencyCodes(
  context: DbContext = db,
): Set<string> {
  return listScheduledTransactionCurrencyCodes(context);
}
