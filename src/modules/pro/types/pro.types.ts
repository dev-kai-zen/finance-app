export interface ProEntitlementState {
  isPro: boolean;
  unlockedAt: string | null;
  productId: string | null;
  isLifetime: boolean;
  source: "revenuecat" | "secure_store" | "dev_simulation" | "none";
}

export interface ProPackageInfo {
  identifier: string;
  productId: string;
  priceString: string;
  title: string;
  description: string;
  /** Store-backed package is bound to `priceString` and checkout may proceed. */
  isCheckoutReady: boolean;
  /** Show catalog PHP launch strike/savings only when price is verified PHP. */
  showPhpLaunchPromo: boolean;
}

export type ProBillingPurchaseResult =
  | { success: true; isPro: true }
  | { success: false; userCancelled: boolean; error?: string };

export type ProPurchaseResult =
  | { success: true; isPro: true; durableUnlock: boolean }
  | { success: false; userCancelled: boolean; error?: string };

export type ProRestoreResult =
  | { success: true; isPro: boolean; restored: boolean; durableUnlock?: boolean }
  | { success: false; error?: string };
