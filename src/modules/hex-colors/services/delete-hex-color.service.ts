import { db } from "@/infrastructure/database/client";
import { countGoalsByHexColorId } from "@/modules/goals";
import {
  HEX_COLOR_ERROR_CODE,
  HexColorError,
} from "../constants/hex-color-errors";
import {
  countHexColorUsages,
  deleteHexColorRecord,
  findHexColorById,
} from "../repositories/hex-colors.repository";

export function deleteHexColor(id: string): void {
  const existing = findHexColorById(id);
  if (!existing) {
    throw new HexColorError(HEX_COLOR_ERROR_CODE.NOT_FOUND);
  }

  if (existing.isSystem) {
    throw new HexColorError(HEX_COLOR_ERROR_CODE.SYSTEM_IMMUTABLE);
  }

  const usages = countHexColorUsages(id);
  const goalsCount = countGoalsByHexColorId(id);
  const totalUsages = usages.total + goalsCount;
  if (totalUsages > 0) {
    throw new HexColorError(HEX_COLOR_ERROR_CODE.IN_USE, {
      name: existing.name,
      accountTypes: usages.accountTypes,
      categories: usages.categories,
      goals: goalsCount,
    });
  }

  try {
    db.transaction((tx) => {
      deleteHexColorRecord(id, tx);
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes("FOREIGN KEY") || error.message.includes("RESTRICT"))
    ) {
      throw new HexColorError(HEX_COLOR_ERROR_CODE.IN_USE_FALLBACK, {
        name: existing.name,
      });
    }
    throw error;
  }
}