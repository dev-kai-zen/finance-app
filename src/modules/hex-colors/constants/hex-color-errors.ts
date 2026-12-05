export const HEX_COLOR_ERROR_CODE = {
  PRO_REQUIRED: "CUSTOM_HEX_COLOR_PRO_REQUIRED",
  INVALID_FORMAT: "HEX_COLOR_INVALID_FORMAT",
  NAME_REQUIRED: "HEX_COLOR_NAME_REQUIRED",
  NAME_EMPTY: "HEX_COLOR_NAME_EMPTY",
  NAME_TOO_LONG: "HEX_COLOR_NAME_TOO_LONG",
  NOT_FOUND: "HEX_COLOR_NOT_FOUND",
  SYSTEM_IMMUTABLE: "HEX_COLOR_SYSTEM_IMMUTABLE",
  DUPLICATE_HEX: "HEX_COLOR_DUPLICATE_HEX",
  HEX_CONFLICT: "HEX_COLOR_HEX_CONFLICT",
  IN_USE: "HEX_COLOR_IN_USE",
  IN_USE_FALLBACK: "HEX_COLOR_IN_USE_FALLBACK",
} as const;

export type HexColorErrorCode =
  (typeof HEX_COLOR_ERROR_CODE)[keyof typeof HEX_COLOR_ERROR_CODE];

export interface HexColorErrorPayload {
  name?: string;
  hex?: string;
  accountTypes?: number;
  categories?: number;
  goals?: number;
}

export class HexColorError extends Error {
  readonly code: HexColorErrorCode | string;

  readonly payload: HexColorErrorPayload;

  constructor(code: HexColorErrorCode | string, payload: HexColorErrorPayload = {}) {
    super(code);
    this.name = "HexColorError";
    this.code = code;
    this.payload = payload;
  }
}

export function isHexColorError(error: unknown): error is HexColorError {
  return error instanceof HexColorError;
}

/** @deprecated Use {@link HEX_COLOR_ERROR_CODE.PRO_REQUIRED}. */
export const CUSTOM_HEX_COLOR_PRO_REQUIRED = HEX_COLOR_ERROR_CODE.PRO_REQUIRED;