import { Platform } from "react-native";
import Purchases, {
  type CustomerInfo,
  LOG_LEVEL,
  type PurchasesPackage,
} from "react-native-purchases";
import { PRO_CONSTANTS } from "../constants/pro.constants";
import type {
  ProPackageInfo,
  ProBillingPurchaseResult,
  ProRestoreResult,
} from "../types/pro.types";
import { logTelemetryEvent } from "@/infrastructure/telemetry";

type StoreOfferSnapshot = {
  info: ProPackageInfo;
  package: PurchasesPackage | null;
};

let isConfigured = false;
let revenueCatConfigurePromise: Promise<boolean> | null = null;
let storeOfferSnapshotPromise: Promise<StoreOfferSnapshot> | null = null;
let currentOfferSnapshot: StoreOfferSnapshot | null = null;

export const PRO_BILLING_OPERATION_BUSY_ERROR =
  "Another billing operation is already in progress.";

type ProStoreOperation = "purchase" | "restore";

let proStoreOperationInFlight: ProStoreOperation | null = null;

export function isProStoreOperationInFlight(): boolean {
  return proStoreOperationInFlight !== null;
}

function beginProStoreOperation(kind: ProStoreOperation): boolean {
  if (proStoreOperationInFlight !== null) {
    return false;
  }
  proStoreOperationInFlight = kind;
  return true;
}

function endProStoreOperation(): void {
  proStoreOperationInFlight = null;
}

function shouldShowPhpLaunchPromo(priceString: string): boolean {
  return priceString.trimStart().startsWith("₱");
}

function buildStorePackageInfo(pkg: PurchasesPackage): ProPackageInfo {
  const product = pkg.product;
  const priceString = product.priceString;
  return {
    identifier: pkg.identifier,
    productId: product.identifier,
    priceString,
    title: product.title || PRO_CONSTANTS.FALLBACK_TITLE,
    description: product.description || PRO_CONSTANTS.FALLBACK_DESCRIPTION,
    isCheckoutReady: true,
    showPhpLaunchPromo: shouldShowPhpLaunchPromo(priceString),
  };
}

function buildDevSandboxPackageInfo(): ProPackageInfo {
  return {
    identifier: "$rc_lifetime",
    productId: PRO_CONSTANTS.LIFETIME_PRODUCT_ID,
    priceString: PRO_CONSTANTS.FALLBACK_PRICE,
    title: PRO_CONSTANTS.FALLBACK_TITLE,
    description: PRO_CONSTANTS.FALLBACK_DESCRIPTION,
    isCheckoutReady: true,
    showPhpLaunchPromo: true,
  };
}

function buildUnavailableStorePackageInfo(): ProPackageInfo {
  return {
    identifier: "",
    productId: PRO_CONSTANTS.LIFETIME_PRODUCT_ID,
    priceString: "",
    title: PRO_CONSTANTS.FALLBACK_TITLE,
    description: PRO_CONSTANTS.FALLBACK_DESCRIPTION,
    isCheckoutReady: false,
    showPhpLaunchPromo: false,
  };
}

function getRevenueCatApiKeyEnvName(): string {
  return Platform.OS === "ios"
    ? "EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY"
    : "EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY";
}

function getApiKey(): string | null {
  const key =
    Platform.OS === "ios"
      ? process.env.EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY
      : process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY;
  if (!key || key.trim() === "" || key.includes("your_api_key_here")) {
    return null;
  }
  return key.trim();
}

export function isRevenueCatAvailable(): boolean {
  if (Platform.OS !== "android" && Platform.OS !== "ios") return false;
  const apiKey = getApiKey();
  if (!apiKey) return false;
  if (typeof __DEV__ !== "undefined" && !__DEV__ && apiKey.startsWith("test_")) {
    return false;
  }
  return true;
}

async function configureRevenueCatOnce(): Promise<boolean> {
  if (Platform.OS !== "android" && Platform.OS !== "ios") {
    return false;
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    if (typeof __DEV__ !== "undefined" && __DEV__) {
      console.log(
        `[ProBilling] ${getRevenueCatApiKeyEnvName()} is not set. Pro module is running in local sandbox mode.`,
      );
    }
    return false;
  }

  // RevenueCat's native SDK deliberately shows a blocking 'Wrong API Key' dialog
  // and terminates the app if a test_* key is used in a release build.
  // We guard against this so release APKs stay functional and fall back cleanly.
  if (typeof __DEV__ !== "undefined" && !__DEV__ && apiKey.startsWith("test_")) {
    console.warn(
      "[ProBilling] Cannot configure RevenueCat with a test key (test_*) in release builds. Use a Google Play production key (goog_*) or test with a standalone debug APK.",
    );
    return false;
  }

  try {
    if (typeof __DEV__ !== "undefined" && __DEV__) {
      Purchases.setLogLevel(LOG_LEVEL.DEBUG);
    }
    Purchases.configure({ apiKey });
    isConfigured = true;
    return true;
  } catch (error) {
    console.warn("[ProBilling] Failed to configure Purchases:", error);
    return false;
  }
}

export async function initializeRevenueCat(): Promise<boolean> {
  if (isConfigured) return true;
  if (revenueCatConfigurePromise) {
    return revenueCatConfigurePromise;
  }

  revenueCatConfigurePromise = configureRevenueCatOnce().finally(() => {
    revenueCatConfigurePromise = null;
  });

  return revenueCatConfigurePromise;
}

function isApprovedLifetimeProductId(productId: string): boolean {
  return productId === PRO_CONSTANTS.LIFETIME_PRODUCT_ID;
}

function selectApprovedLifetimePackage(
  offering: NonNullable<Awaited<ReturnType<typeof Purchases.getOfferings>>["current"]>,
): PurchasesPackage | null {
  const seen = new Set<string>();
  const candidates: PurchasesPackage[] = [];

  if (offering.lifetime) {
    candidates.push(offering.lifetime);
  }
  for (const pkg of offering.availablePackages) {
    if (!seen.has(pkg.identifier)) {
      seen.add(pkg.identifier);
      candidates.push(pkg);
    }
  }

  for (const pkg of candidates) {
    if (isApprovedLifetimeProductId(pkg.product.identifier)) {
      return pkg;
    }
  }

  return null;
}

async function fetchStoreOfferSnapshotFromStore(): Promise<StoreOfferSnapshot> {
  const configured = await initializeRevenueCat();
  if (!configured) {
    if (typeof __DEV__ !== "undefined" && __DEV__) {
      const info = buildDevSandboxPackageInfo();
      return { info, package: null };
    }
    const info = buildUnavailableStorePackageInfo();
    return { info, package: null };
  }

  try {
    const offerings = await Purchases.getOfferings();
    const current = offerings.current;
    if (current) {
      const lifetimePkg = selectApprovedLifetimePackage(current);
      if (lifetimePkg) {
        return {
          info: buildStorePackageInfo(lifetimePkg),
          package: lifetimePkg,
        };
      }
    }
  } catch (error) {
    console.warn("[ProBilling] Failed to load offerings:", error);
  }

  return {
    info: buildUnavailableStorePackageInfo(),
    package: null,
  };
}

async function resolveStoreOfferSnapshot(options?: {
  force?: boolean;
}): Promise<StoreOfferSnapshot> {
  if (!options?.force && currentOfferSnapshot) {
    return currentOfferSnapshot;
  }

  if (!options?.force && storeOfferSnapshotPromise) {
    return storeOfferSnapshotPromise;
  }

  storeOfferSnapshotPromise = fetchStoreOfferSnapshotFromStore().finally(() => {
    storeOfferSnapshotPromise = null;
  });

  const snapshot = await storeOfferSnapshotPromise;
  currentOfferSnapshot = snapshot;
  return snapshot;
}

export async function fetchProPackage(options?: {
  force?: boolean;
}): Promise<ProPackageInfo> {
  const snapshot = await resolveStoreOfferSnapshot(options);
  return snapshot.info;
}

function hasProEntitlement(customerInfo: CustomerInfo): boolean {
  const active = customerInfo.entitlements.active;
  return (
    active[PRO_CONSTANTS.ENTITLEMENT_ID] !== undefined ||
    active[PRO_CONSTANTS.LEGACY_ENTITLEMENT_ID] !== undefined
  );
}

/** Test-only reset of module-level RevenueCat configuration and cached package. */
export function resetProBillingStateForTesting(): void {
  isConfigured = false;
  revenueCatConfigurePromise = null;
  storeOfferSnapshotPromise = null;
  currentOfferSnapshot = null;
  proStoreOperationInFlight = null;
}

export async function purchaseLifetimePackage(): Promise<ProBillingPurchaseResult> {
  if (!beginProStoreOperation("purchase")) {
    return {
      success: false,
      userCancelled: false,
      error: PRO_BILLING_OPERATION_BUSY_ERROR,
    };
  }

  try {
    return await executePurchaseLifetimePackage();
  } finally {
    endProStoreOperation();
  }
}

async function executePurchaseLifetimePackage(): Promise<ProBillingPurchaseResult> {
  const configured = await initializeRevenueCat();
  if (!configured) {
    // Sandbox / Mock Mode is ONLY permitted in development
    if (typeof __DEV__ !== "undefined" && __DEV__) {
      console.log(
        "[ProBilling] Sandbox mode purchase: simulating successful Lifetime Pro purchase.",
      );
      return { success: true, isPro: true };
    }
    return {
      success: false,
      userCancelled: false,
      error:
        "Store billing is unavailable. Please verify Google Play Services and internet connectivity.",
    };
  }

  try {
    const snapshot = await resolveStoreOfferSnapshot();
    currentOfferSnapshot = snapshot;

    if (!snapshot.info.isCheckoutReady || !snapshot.package) {
      return {
        success: false,
        userCancelled: false,
        error: "The lifetime offer is not available right now. Please try again.",
      };
    }

    const checkoutPackage = snapshot.package;
    const { customerInfo } = await Purchases.purchasePackage(checkoutPackage);

    const hasEntitlement = hasProEntitlement(customerInfo);

    if (hasEntitlement) {
      logTelemetryEvent("pro_purchase_completed", {
        product_id: checkoutPackage.product.identifier ?? "lifetime",
      });
      return { success: true, isPro: true };
    }

    return {
      success: false,
      userCancelled: false,
      error: "Purchase completed, but entitlement was not activated.",
    };
  } catch (error: any) {
    if (error?.userCancelled) {
      return { success: false, userCancelled: true };
    }
    console.warn("[ProBilling] Purchase error:", error);
    return {
      success: false,
      userCancelled: false,
      error: error?.message || "Payment could not be completed.",
    };
  }
}

export async function restorePurchasesFromStore(): Promise<ProRestoreResult> {
  if (!beginProStoreOperation("restore")) {
    return {
      success: false,
      error: PRO_BILLING_OPERATION_BUSY_ERROR,
    };
  }

  try {
    return await executeRestorePurchasesFromStore();
  } finally {
    endProStoreOperation();
  }
}

async function executeRestorePurchasesFromStore(): Promise<ProRestoreResult> {
  const configured = await initializeRevenueCat();
  if (!configured) {
    if (typeof __DEV__ !== "undefined" && __DEV__) {
      return {
        success: true,
        isPro: false,
        restored: false,
      };
    }
    return {
      success: false,
      error:
        "Store billing is unavailable. Please verify Google Play Services and internet connectivity.",
    };
  }

  try {
    const customerInfo: CustomerInfo = await Purchases.restorePurchases();
    const hasEntitlement = hasProEntitlement(customerInfo);

    logTelemetryEvent("pro_purchase_restored", {
      success: hasEntitlement,
    });

    return {
      success: true,
      isPro: hasEntitlement,
      restored: hasEntitlement,
    };
  } catch (error: any) {
    console.warn("[ProBilling] Restore purchases error:", error);
    return {
      success: false,
      error: error?.message || "Could not restore purchases from store.",
    };
  }
}

export async function queryStoreEntitlementStatus(): Promise<boolean | null> {
  const configured = await initializeRevenueCat();
  if (!configured) return null;

  try {
    const customerInfo: CustomerInfo = await Purchases.getCustomerInfo();
    return hasProEntitlement(customerInfo);
  } catch {
    return null; // Network error or offline - keep local status
  }
}
