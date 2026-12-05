import { db, type DbContext } from "@/infrastructure/database/client";
import { countGoalsByHexColorId as countGoalsByHexColorIdRecord } from "../repositories/goals.repository";

export function countGoalsByHexColorId(
  hexColorId: string,
  context: DbContext = db,
): number {
  return countGoalsByHexColorIdRecord(hexColorId, context);
}