import type { TranslationKey } from "@/infrastructure/localization";
import { PRO_BILLING_OPERATION_BUSY_ERROR } from "../services/pro-billing.service";

type TranslationOptions = Record<
  string,
  string | number | boolean | null | undefined
>;

type Translate = (key: TranslationKey, options?: TranslationOptions) => string;

export function resolveProStoreUserMessage(
  error: string | undefined,
  t: Translate,
  kind: "purchase" | "restore",
): string {
  if (!error) {
    return kind === "restore"
      ? t("pro.restoreErrorMsg")
      : t("pro.purchaseErrorMsg");
  }

  if (error === PRO_BILLING_OPERATION_BUSY_ERROR) {
    return t("pro.billingBusyMsg");
  }

  if (error.includes("lifetime offer is not available")) {
    return t("pro.offerUnavailable");
  }

  if (error.includes("Store billing is unavailable")) {
    return t("pro.storeUnavailableMsg");
  }

  if (error.includes("entitlement was not activated")) {
    return t("pro.purchaseEntitlementErrorMsg");
  }

  return kind === "restore" ? t("pro.restoreErrorMsg") : t("pro.purchaseErrorMsg");
}