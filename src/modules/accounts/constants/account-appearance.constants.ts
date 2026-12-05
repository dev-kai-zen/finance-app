import type { AppTheme } from "@/constants/theme";
import {
  listHexColors,
  resolveHexColor,
  type HexColor,
} from "@/modules/hex-colors";
import type { AccountGroup } from "@/modules/accounts/types/account.types";

export interface AccountColorOptions {
  colors?: HexColor[];
}

function accountColorNeedsCatalog(theme: AppTheme, key: string | null): boolean {
  if (!key?.trim()) {
    return false;
  }

  const normalized = key.trim();
  if (/^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/.test(normalized)) {
    return false;
  }
  if (/^[0-9A-Fa-f]{6}$/.test(normalized)) {
    return false;
  }

  const categoricalKey = normalized.startsWith("color_")
    ? normalized.replace("color_", "")
    : normalized;

  return !(categoricalKey in theme.colors.categorical);
}

export const ACCOUNT_ICON_KEYS = ["landmark", "wallet", "credit-card", "banknote", "building", "circle"] as const;
export const ACCOUNT_COLOR_KEYS = ["blue", "teal", "green", "lime", "amber", "orange", "red", "purple", "indigo", "pink", "slate"] as const;
export const ACCOUNT_DEFAULT_COLOR_IDS: Record<AccountGroup, string> = {
  asset: "color_green",
  liability: "color_red",
};
export const ACCOUNT_ICONS: Record<(typeof ACCOUNT_ICON_KEYS)[number], string> = {
  landmark: "▥", wallet: "▣", "credit-card": "▰", banknote: "¤", building: "▦", circle: "●",
};
export function accountIcon(key: string | null) {
  return ACCOUNT_ICONS[key as keyof typeof ACCOUNT_ICONS] ?? ACCOUNT_ICONS.landmark;
}
export function accountColor(
  theme: AppTheme,
  key: string | null,
  options: AccountColorOptions = {},
) {
  const catalogColors = accountColorNeedsCatalog(theme, key)
    ? (options.colors ?? listHexColors())
    : options.colors;

  return resolveHexColor(key, {
    colors: catalogColors,
    theme,
    fallback: theme.colors.categorical.slate,
  });
}
