import { db, type DbContext } from "@/infrastructure/database/client";
import {
  countSubscriptionsByCurrencyCode as countSubscriptionsByCurrencyCodeRecord,
  listSubscriptionCurrencyCodes,
} from "../repositories/subscriptions.repository";

export function countSubscriptionsByCurrencyCode(
  currencyCode: string,
  context: DbContext = db,
): number {
  return countSubscriptionsByCurrencyCodeRecord(currencyCode, context);
}

export function getSubscriptionCurrencyCodes(
  context: DbContext = db,
): Set<string> {
  return listSubscriptionCurrencyCodes(context);
}
