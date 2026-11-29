import { db, type DbContext } from "@/infrastructure/database/client";
import {
  cancelGoalReminder,
  invalidateGoalReminders,
} from "@/modules/notifications";
import {
  deleteAllGoals,
  deleteGoalRecord,
} from "../repositories/goals.repository";

export function deleteGoal(id: string, context: DbContext = db): void {
  deleteGoalRecord(id, context);
  if (context === db) {
    void cancelGoalReminder(id);
    invalidateGoalReminders();
  }
}

export function clearGoalWorkspace(context: DbContext = db): void {
  deleteAllGoals(context);
  if (context === db) {
    invalidateGoalReminders();
  }
}
