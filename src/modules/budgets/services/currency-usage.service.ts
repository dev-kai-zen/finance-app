import { db, type DbContext } from "@/infrastructure/database/client";
import {
  countBudgetsByCurrencyCode as countBudgetsByCurrencyCodeRecord,
  listBudgetCurrencyCodes,
} from "../repositories/category-budgets.repository";

export function countBudgetsByCurrencyCode(
  currencyCode: string,
  context: DbContext = db,
): number {
  return countBudgetsByCurrencyCodeRecord(currencyCode, context);
}

export function getBudgetCurrencyCodes(context: DbContext = db): Set<string> {
  return listBudgetCurrencyCodes(context);
}
