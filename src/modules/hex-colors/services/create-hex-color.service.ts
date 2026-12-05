import { getCurrentProStatus } from "@/modules/pro";
import {
  HEX_COLOR_ERROR_CODE,
  HexColorError,
} from "../constants/hex-color-errors";
import {
  findHexColorByHex,
  insertHexColor,
} from "../repositories/hex-colors.repository";
import type { HexColor, HexColorInput } from "../types/hex-color.types";

export {
  CUSTOM_HEX_COLOR_PRO_REQUIRED,
  HEX_COLOR_ERROR_CODE,
} from "../constants/hex-color-errors";

export function assertCanCreateCustomHexColor(): void {
  if (!getCurrentProStatus().isPro) {
    throw new HexColorError(HEX_COLOR_ERROR_CODE.PRO_REQUIRED);
  }
}

const HEX_6_REGEX = /^#([A-Fa-f0-9]{6})$/;
const HEX_8_REGEX = /^#([A-Fa-f0-9]{8})$/;

export interface ValidateHexCodeOptions {
  /** Allows resubmitting an existing stored 8-digit value on edit without widening new entry. */
  unchangedEightDigitHex?: string;
}

export function validateHexCode(
  hex: string,
  options: ValidateHexCodeOptions = {},
): string {
  const trimmed = hex.trim();
  const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
  if (HEX_6_REGEX.test(withHash)) {
    return withHash.toUpperCase();
  }

  const preserved = options.unchangedEightDigitHex?.trim().toUpperCase();
  const preservedWithHash = preserved
    ? preserved.startsWith("#")
      ? preserved
      : `#${preserved}`
    : null;
  if (
    preservedWithHash &&
    HEX_8_REGEX.test(withHash) &&
    withHash.toUpperCase() === preservedWithHash
  ) {
    return preservedWithHash;
  }

  throw new HexColorError(HEX_COLOR_ERROR_CODE.INVALID_FORMAT);
}

export function createHexColor(input: HexColorInput): HexColor {
  assertCanCreateCustomHexColor();

  const name = input.name.trim();
  if (!name) {
    throw new HexColorError(HEX_COLOR_ERROR_CODE.NAME_REQUIRED);
  }
  if (name.length > 50) {
    throw new HexColorError(HEX_COLOR_ERROR_CODE.NAME_TOO_LONG);
  }

  const hex = validateHexCode(input.hex);

  const existing = findHexColorByHex(hex);
  if (existing) {
    throw new HexColorError(HEX_COLOR_ERROR_CODE.DUPLICATE_HEX, {
      hex,
      name: existing.name,
    });
  }

  return insertHexColor({
    name,
    hex,
    isSystem: false,
  });
}