import { db, type DbContext } from "@/infrastructure/database/client";
import {
  countGoalsByCurrencyCode as countGoalsByCurrencyCodeRecord,
  listGoalCurrencyCodes,
} from "../repositories/goals.repository";

export function countGoalsByCurrencyCode(
  currencyCode: string,
  context: DbContext = db,
): number {
  return countGoalsByCurrencyCodeRecord(currencyCode, context);
}

export function getGoalCurrencyCodes(context: DbContext = db): Set<string> {
  return listGoalCurrencyCodes(context);
}
