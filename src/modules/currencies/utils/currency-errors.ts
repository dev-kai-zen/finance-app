export type CurrencyErrorCode =
  | "INVALID_CODE"
  | "NAME_REQUIRED"
  | "SYMBOL_REQUIRED"
  | "INVALID_EXPONENT"
  | "ALREADY_EXISTS"
  | "NOT_FOUND"
  | "BUILTIN_RENAME_FORBIDDEN"
  | "BUILTIN_DELETE_FORBIDDEN"
  | "IN_USE_UPDATE_FORBIDDEN"
  | "IN_USE_DELETE_FORBIDDEN"
  | "UNSUPPORTED_DEFAULT_CURRENCY"
  | "UNSUPPORTED_NEGATIVE_FORMAT"
  | "UNSUPPORTED_DECIMAL_FORMAT"
  | "UNKNOWN";

export interface CurrencyErrorPayload {
  code: CurrencyErrorCode;
  params?: Record<string, string | number>;
  message: string;
}

export class CurrencyServiceError extends Error {
  readonly errorCode: CurrencyErrorCode;
  readonly params?: Record<string, string | number>;

  constructor(
    errorCode: CurrencyErrorCode,
    message: string,
    params?: Record<string, string | number>,
  ) {
    super(message);
    this.name = "CurrencyServiceError";
    this.errorCode = errorCode;
    this.params = params;
  }
}

export function toCurrencyErrorPayload(cause: unknown): CurrencyErrorPayload {
  if (
    cause &&
    typeof cause === "object" &&
    "errorCode" in cause &&
    typeof (cause as { errorCode?: unknown }).errorCode === "string"
  ) {
    const typed = cause as {
      errorCode: CurrencyErrorCode;
      params?: Record<string, string | number>;
      message?: string;
    };
    return {
      code: typed.errorCode,
      params: typed.params,
      message:
        typeof typed.message === "string" && typed.message
          ? typed.message
          : "Something went wrong.",
    };
  }

  return {
    code: "UNKNOWN",
    message:
      cause && typeof cause === "object" && "message" in cause && typeof (cause as { message?: unknown }).message === "string"
        ? (cause as { message: string }).message
        : "Something went wrong.",
  };
}

type ErrorTranslator = (
  key: string,
  params?: Record<string, string | number>,
) => string;

const ERROR_KEY_BY_CODE: Record<CurrencyErrorCode, string> = {
  INVALID_CODE: "currency.errors.invalidCode",
  NAME_REQUIRED: "currency.errors.nameRequired",
  SYMBOL_REQUIRED: "currency.errors.symbolRequired",
  INVALID_EXPONENT: "currency.errors.invalidExponent",
  ALREADY_EXISTS: "currency.errors.alreadyExists",
  NOT_FOUND: "currency.errors.notFound",
  BUILTIN_RENAME_FORBIDDEN: "currency.errors.builtinRenameForbidden",
  BUILTIN_DELETE_FORBIDDEN: "currency.errors.builtinDeleteForbidden",
  IN_USE_UPDATE_FORBIDDEN: "currency.errors.inUseUpdateForbidden",
  IN_USE_DELETE_FORBIDDEN: "currency.errors.inUseDeleteForbidden",
  UNSUPPORTED_DEFAULT_CURRENCY: "currency.errors.unsupportedDefaultCurrency",
  UNSUPPORTED_NEGATIVE_FORMAT: "currency.errors.unsupportedNegativeFormat",
  UNSUPPORTED_DECIMAL_FORMAT: "currency.errors.unsupportedDecimalFormat",
  UNKNOWN: "currency.errors.unknown",
};

export function formatCurrencyError(
  error: CurrencyErrorPayload | null,
  t: ErrorTranslator,
): string {
  if (!error) return "";
  return t(ERROR_KEY_BY_CODE[error.code] ?? "currency.errors.unknown", error.params);
}
