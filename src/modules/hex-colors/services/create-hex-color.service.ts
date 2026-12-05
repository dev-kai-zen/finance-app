import { getCurrentProStatus } from "@/modules/pro";
import {
  findHexColorByHex,
  insertHexColor,
} from "../repositories/hex-colors.repository";
import type { HexColor, HexColorInput } from "../types/hex-color.types";

export const CUSTOM_HEX_COLOR_PRO_REQUIRED =
  "CUSTOM_HEX_COLOR_PRO_REQUIRED";

export function assertCanCreateCustomHexColor(): void {
  if (!getCurrentProStatus().isPro) {
    throw new Error(CUSTOM_HEX_COLOR_PRO_REQUIRED);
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

  throw new Error("Invalid hex color format. Use #RRGGBB (e.g. #2563EB).");
}

export function createHexColor(input: HexColorInput): HexColor {
  assertCanCreateCustomHexColor();

  const name = input.name.trim();
  if (!name) {
    throw new Error("Color name is required.");
  }
  if (name.length > 50) {
    throw new Error("Color name must be at most 50 characters.");
  }

  const hex = validateHexCode(input.hex);

  const existing = findHexColorByHex(hex);
  if (existing) {
    throw new Error(`Color ${hex} already exists as "${existing.name}".`);
  }

  return insertHexColor({
    name,
    hex,
    isSystem: false,
  });
}
