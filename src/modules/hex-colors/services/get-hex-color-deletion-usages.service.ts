import { db, type DbContext } from "@/infrastructure/database/client";
import { countGoalsByHexColorId } from "@/modules/goals";
import { countHexColorUsages } from "../repositories/hex-colors.repository";

export type HexColorDeletionUsages = {
  accountTypes: number;
  categories: number;
  goals: number;
  total: number;
};

export function getHexColorDeletionUsages(
  id: string,
  context: DbContext = db,
): HexColorDeletionUsages {
  const usages = countHexColorUsages(id, context);
  const goals = countGoalsByHexColorId(id, context);
  return {
    accountTypes: usages.accountTypes,
    categories: usages.categories,
    goals,
    total: usages.accountTypes + usages.categories + goals,
  };
}