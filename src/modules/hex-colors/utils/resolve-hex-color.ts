import type { AppTheme } from "@/constants/theme";
import type { HexColor } from "../types/hex-color.types";
import {
  getHexColorLookupIndex,
  lookupHexColorInIndex,
} from "./hex-color-lookup-index";

export interface ResolveHexColorOptions {
  colors?: HexColor[];
  theme?: AppTheme;
  fallback?: string;
}

export function resolveHexColor(
  colorValue: string | null | undefined,
  options: ResolveHexColorOptions = {},
): string {
  const fallback = options.fallback ?? options.theme?.colors.primary ?? "#64748B";

  if (!colorValue) {
    return fallback;
  }

  const normalized = colorValue.trim();
  if (!normalized) {
    return fallback;
  }

  if (/^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/.test(normalized)) {
    return normalized;
  }

  const lookupIndex = getHexColorLookupIndex(options.colors);
  const resolvedFromIndex = lookupHexColorInIndex(lookupIndex, normalized);
  if (resolvedFromIndex) {
    return resolvedFromIndex;
  }

  const categoricalKey = normalized.startsWith("color_")
    ? normalized.replace("color_", "")
    : normalized;

  if (options.theme && categoricalKey in options.theme.colors.categorical) {
    return options.theme.colors.categorical[
      categoricalKey as keyof AppTheme["colors"]["categorical"]
    ];
  }

  if (/^[0-9A-Fa-f]{6}$/.test(normalized)) {
    return `#${normalized}`;
  }

  return fallback;
}
