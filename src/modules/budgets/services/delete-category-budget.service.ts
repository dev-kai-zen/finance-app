import { db, type DbContext } from "@/infrastructure/database/client";
import {
  deleteAllCategoryBudgets,
  deleteCategoryBudgetInContext,
} from "../repositories/category-budgets.repository";

export function deleteCategoryBudget(
  id: string,
  context: DbContext = db,
): void {
  deleteCategoryBudgetInContext(id, context);
}

export function clearBudgetWorkspace(context: DbContext = db): void {
  deleteAllCategoryBudgets(context);
}
