import type { ProPackageInfo } from "../types/pro.types";
import { PRO_CONSTANTS } from "../constants/pro.constants";

export function resolveProPriceText(offering: ProPackageInfo | null): string {
  if (!offering) {
    return PRO_CONSTANTS.FALLBACK_PRICE;
  }
  if (offering.isCheckoutReady && offering.priceString) {
    return offering.priceString;
  }
  if (!offering.isCheckoutReady) {
    return "";
  }
  return offering.priceString || PRO_CONSTANTS.FALLBACK_PRICE;
}

export function resolveProPurchaseLabelKey(
  offering: ProPackageInfo | null,
): "pro.launchUpgradeBtn" | "pro.paywallUpgradeBtn" | "pro.featureModalUpgradeBtn" {
  if (offering?.showPhpLaunchPromo) {
    return "pro.launchUpgradeBtn";
  }
  return "pro.paywallUpgradeBtn";
}

export function resolveProFeatureModalPurchaseLabelKey(
  offering: ProPackageInfo | null,
): "pro.featureModalUpgradeBtn" | "pro.paywallUpgradeBtn" {
  if (offering?.showPhpLaunchPromo) {
    return "pro.featureModalUpgradeBtn";
  }
  return "pro.paywallUpgradeBtn";
}