import {
  HEX_COLOR_ERROR_CODE,
  HexColorError,
} from "../constants/hex-color-errors";
import {
  findHexColorById,
  findHexColorByHex,
  updateHexColorRecord,
} from "../repositories/hex-colors.repository";
import { validateHexCode } from "./create-hex-color.service";
import type { HexColorInput } from "../types/hex-color.types";

export function updateHexColor(id: string, input: Partial<HexColorInput>): void {
  const existing = findHexColorById(id);
  if (!existing) {
    throw new HexColorError(HEX_COLOR_ERROR_CODE.NOT_FOUND);
  }

  if (existing.isSystem) {
    throw new HexColorError(HEX_COLOR_ERROR_CODE.SYSTEM_IMMUTABLE);
  }

  const patch: Partial<HexColorInput> = {};

  if (input.name !== undefined) {
    const trimmedName = input.name.trim();
    if (!trimmedName) {
      throw new HexColorError(HEX_COLOR_ERROR_CODE.NAME_EMPTY);
    }
    if (trimmedName.length > 50) {
      throw new HexColorError(HEX_COLOR_ERROR_CODE.NAME_TOO_LONG);
    }
    patch.name = trimmedName;
  }

  if (input.hex !== undefined) {
    const validatedHex = validateHexCode(input.hex, {
      unchangedEightDigitHex: existing.hex,
    });
    const hexConflict = findHexColorByHex(validatedHex);
    if (hexConflict && hexConflict.id !== id) {
      throw new HexColorError(HEX_COLOR_ERROR_CODE.HEX_CONFLICT, {
        hex: validatedHex,
        name: hexConflict.name,
      });
    }
    patch.hex = validatedHex;
  }

  updateHexColorRecord(id, patch);
}