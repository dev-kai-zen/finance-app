import { db } from "@/infrastructure/database/client";
import {
  HEX_COLOR_ERROR_CODE,
  HexColorError,
} from "../constants/hex-color-errors";
import {
  deleteHexColorRecord,
  findHexColorById,
} from "../repositories/hex-colors.repository";
import { getHexColorDeletionUsages } from "./get-hex-color-deletion-usages.service";

export function deleteHexColor(id: string): void {
  const existing = findHexColorById(id);
  if (!existing) {
    throw new HexColorError(HEX_COLOR_ERROR_CODE.NOT_FOUND);
  }

  if (existing.isSystem) {
    throw new HexColorError(HEX_COLOR_ERROR_CODE.SYSTEM_IMMUTABLE);
  }

  const usages = getHexColorDeletionUsages(id);
  if (usages.total > 0) {
    throw new HexColorError(HEX_COLOR_ERROR_CODE.IN_USE, {
      name: existing.name,
      accountTypes: usages.accountTypes,
      categories: usages.categories,
      goals: usages.goals,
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