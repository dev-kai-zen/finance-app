import { isDevModeAllowed } from "@/utils/dev-mode";
import {
  clearCachedProUnlock,
  readCachedProState,
  writeCachedProUnlock,
  writeDevSimulatedPro,
} from "../repositories/pro-storage.repository";
import {
  fetchProPackage,
  isProStoreOperationInFlight,
  PRO_BILLING_OPERATION_BUSY_ERROR,
  purchaseLifetimePackage,
  queryStoreEntitlementStatus,
  restorePurchasesFromStore,
} from "./pro-billing.service";
import type {
  ProEntitlementState,
  ProPackageInfo,
  ProPurchaseResult,
  ProRestoreResult,
} from "../types/pro.types";

type ProStatusListener = (state: ProEntitlementState) => void;

const listeners = new Set<ProStatusListener>();

let currentState: ProEntitlementState = {
  isPro: false,
  unlockedAt: null,
  productId: null,
  isLifetime: true,
  source: "none",
};

let isInitialized = false;
/** Bumps when purchase/restore starts so stale startup store reads cannot revoke newer unlocks. */
let reconciliationEpoch = 0;

async function grantLifetimeProFromStore(): Promise<boolean> {
  const productId = "kaizen_pro_lifetime";
  const unlockedAt = new Date().toISOString();
  const { durable } = await writeCachedProUnlock(productId);
  currentState = {
    isPro: true,
    unlockedAt,
    productId,
    isLifetime: true,
    source: "revenuecat",
  };
  notifyListeners();
  return durable;
}

async function revokeLifetimeProFromVerifiedStore(): Promise<void> {
  await clearCachedProUnlock();
  currentState = {
    isPro: false,
    unlockedAt: null,
    productId: null,
    isLifetime: true,
    source: "none",
  };
  notifyListeners();
}

function notifyListeners(): void {
  for (const listener of listeners) {
    try {
      listener(currentState);
    } catch (err) {
      console.warn("[ProStatusService] Listener notification error:", err);
    }
  }
}

export function subscribeToProStatus(
  listener: ProStatusListener,
): () => void {
  listeners.add(listener);
  // Emit current state immediately
  listener(currentState);
  return () => {
    listeners.delete(listener);
  };
}

export function getCurrentProStatus(): ProEntitlementState {
  return currentState;
}

export async function initializeProStatus(): Promise<ProEntitlementState> {
  if (isInitialized) {
    return currentState;
  }

  // 1. Immediately read offline cached state from SecureStore (0ms)
  const cached = await readCachedProState();

  if (cached.isDevSimulated) {
    currentState = {
      isPro: true,
      unlockedAt: cached.unlockedAt ?? new Date().toISOString(),
      productId: "dev_simulation",
      isLifetime: true,
      source: "dev_simulation",
    };
  } else if (cached.isPro) {
    currentState = {
      isPro: true,
      unlockedAt: cached.unlockedAt,
      productId: cached.productId,
      isLifetime: true,
      source: "secure_store",
    };
  } else {
    currentState = {
      isPro: false,
      unlockedAt: null,
      productId: null,
      isLifetime: true,
      source: "none",
    };
  }

  isInitialized = true;
  notifyListeners();

  // 2. Perform background verification with store if online
  if (!cached.isDevSimulated) {
    const epochAtQueryStart = reconciliationEpoch;
    queryStoreEntitlementStatus()
      .then(async (remoteStatus) => {
        if (remoteStatus === null) {
          // Offline or not configured - keep local cached status
          return;
        }
        if (epochAtQueryStart !== reconciliationEpoch) {
          return;
        }

        if (remoteStatus) {
          if (!currentState.isPro) {
            await grantLifetimeProFromStore();
          }
          return;
        }

        if (currentState.isPro) {
          reconciliationEpoch++;
          await revokeLifetimeProFromVerifiedStore();
        }
      })
      .catch(() => {
        // Silently preserve offline state
      });
  }

  return currentState;
}

export async function purchasePro(): Promise<ProPurchaseResult> {
  if (isProStoreOperationInFlight()) {
    return {
      success: false,
      userCancelled: false,
      error: PRO_BILLING_OPERATION_BUSY_ERROR,
    };
  }

  reconciliationEpoch++;
  const result = await purchaseLifetimePackage();

  if (result.success && result.isPro) {
    const durableUnlock = await grantLifetimeProFromStore();
    return { success: true, isPro: true, durableUnlock };
  }

  if (!result.success) {
    return result;
  }

  return {
    success: false,
    userCancelled: false,
    error: "Purchase completed, but entitlement was not activated.",
  };
}

export async function restorePro(): Promise<ProRestoreResult> {
  if (isProStoreOperationInFlight()) {
    return {
      success: false,
      error: PRO_BILLING_OPERATION_BUSY_ERROR,
    };
  }

  reconciliationEpoch++;
  const result = await restorePurchasesFromStore();

  if (result.success && result.isPro) {
    const durableUnlock = await grantLifetimeProFromStore();
    return { success: true, isPro: true, restored: true, durableUnlock };
  }

  if (result.success && !result.isPro) {
    const cached = await readCachedProState();
    if (cached.isDevSimulated) {
      return { success: true, isPro: true, restored: true };
    }

    const hadUnlock = currentState.isPro || cached.isPro;
    if (hadUnlock) {
      await revokeLifetimeProFromVerifiedStore();
    }

    return {
      success: true,
      isPro: getCurrentProStatus().isPro,
      restored: false,
    };
  }

  return result;
}

export async function setDevSimulationMode(enabled: boolean): Promise<void> {
  if (!isDevModeAllowed()) {
    return;
  }
  await writeDevSimulatedPro(enabled);

  if (enabled) {
    currentState = {
      isPro: true,
      unlockedAt: new Date().toISOString(),
      productId: "dev_simulation",
      isLifetime: true,
      source: "dev_simulation",
    };
  } else {
    const cached = await readCachedProState();
    currentState = {
      isPro: cached.isPro && !cached.isDevSimulated,
      unlockedAt: cached.unlockedAt,
      productId: cached.productId,
      isLifetime: true,
      source: cached.isPro ? "secure_store" : "none",
    };
  }

  notifyListeners();
}

export async function resetProStatusForTesting(): Promise<void> {
  await clearCachedProUnlock();
  await writeDevSimulatedPro(false);

  isInitialized = false;
  reconciliationEpoch = 0;

  currentState = {
    isPro: false,
    unlockedAt: null,
    productId: null,
    isLifetime: true,
    source: "none",
  };

  notifyListeners();
}

export async function getProPackage(): Promise<ProPackageInfo> {
  return await fetchProPackage();
}
