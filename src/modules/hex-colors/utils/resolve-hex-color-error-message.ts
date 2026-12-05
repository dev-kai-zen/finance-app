import type { TranslationKey } from "@/infrastructure/localization";
import {
  HEX_COLOR_ERROR_CODE,
  HexColorError,
  isHexColorError,
  type HexColorErrorPayload,
} from "../constants/hex-color-errors";

type TranslateFn = (
  key: TranslationKey,
  options?: Record<string, string | number>,
) => string;

function formatUsageList(payload: HexColorErrorPayload, t: TranslateFn): string {
  const parts: string[] = [];
  if (payload.accountTypes && payload.accountTypes > 0) {
    parts.push(
      t("hexColors.usage.accountTypes", { count: payload.accountTypes }),
    );
  }
  if (payload.categories && payload.categories > 0) {
    parts.push(
      t("hexColors.usage.categories", { count: payload.categories }),
    );
  }
  if (payload.goals && payload.goals > 0) {
    parts.push(t("hexColors.usage.goals", { count: payload.goals }));
  }
  return parts.join(t("hexColors.usage.joinAnd"));
}

export function resolveHexColorErrorMessage(error: unknown, t: TranslateFn): string {
  if (isHexColorError(error)) {
    switch (error.code) {
      case HEX_COLOR_ERROR_CODE.PRO_REQUIRED:
        return t("hexColors.errors.proRequired");
      case HEX_COLOR_ERROR_CODE.INVALID_FORMAT:
        return t("hexColors.errors.invalidFormat");
      case HEX_COLOR_ERROR_CODE.NAME_REQUIRED:
        return t("hexColors.errors.nameRequired");
      case HEX_COLOR_ERROR_CODE.NAME_EMPTY:
        return t("hexColors.errors.nameEmpty");
      case HEX_COLOR_ERROR_CODE.NAME_TOO_LONG:
        return t("hexColors.errors.nameTooLong");
      case HEX_COLOR_ERROR_CODE.NOT_FOUND:
        return t("hexColors.errors.notFound");
      case HEX_COLOR_ERROR_CODE.SYSTEM_IMMUTABLE:
        return t("hexColors.errors.systemImmutable");
      case HEX_COLOR_ERROR_CODE.DUPLICATE_HEX:
        return t("hexColors.errors.duplicateHex", {
          hex: error.payload.hex ?? "",
          name: error.payload.name ?? "",
        });
      case HEX_COLOR_ERROR_CODE.HEX_CONFLICT:
        return t("hexColors.errors.hexConflict", {
          hex: error.payload.hex ?? "",
          name: error.payload.name ?? "",
        });
      case HEX_COLOR_ERROR_CODE.IN_USE:
        return t("hexColors.errors.inUse", {
          name: error.payload.name ?? "",
          usageList: formatUsageList(error.payload, t),
        });
      case HEX_COLOR_ERROR_CODE.IN_USE_FALLBACK:
        return t("hexColors.errors.inUseFallback", {
          name: error.payload.name ?? "",
        });
      default:
        break;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return t("hexColors.errors.saveFailed");
}

export function hexColorErrorFromUnknown(
  code: HexColorError["code"],
  payload: HexColorErrorPayload = {},
): HexColorError {
  return new HexColorError(code, payload);
}