import { db, type DbContext } from "@/infrastructure/database/client";
import {
  countAccountsByCurrencyCode as countAccountsByCurrencyCodeRecord,
  listAccountCurrencyCodes,
} from "../repositories/accounts.repository";

export function countAccountsByCurrencyCode(
  currencyCode: string,
  context: DbContext = db,
): number {
  return countAccountsByCurrencyCodeRecord(currencyCode, context);
}

export function getAccountCurrencyCodes(context: DbContext = db): Set<string> {
  return listAccountCurrencyCodes(context);
}
