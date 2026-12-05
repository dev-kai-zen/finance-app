import { db, type DbContext } from "@/infrastructure/database/client";

import {
  countReviewMilestoneActivityUnits,
  hasReviewMilestoneActivityThresholdInDb,
} from "../repositories/transactions.repository";

export function getReviewMilestoneActivityUnitCount(
  context: DbContext = db,
): number {
  return countReviewMilestoneActivityUnits(context);
}

export function hasReviewMilestoneActivityThreshold(
  threshold: number,
  context: DbContext = db,
): boolean {
  return hasReviewMilestoneActivityThresholdInDb(threshold, context);
}