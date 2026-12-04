import { Platform } from "react-native";
import {
  AdsConsent,
  AdsConsentPrivacyOptionsRequirementStatus,
} from "react-native-google-mobile-ads";

export interface AdsConsentSnapshot {
  resolved: boolean;
  canRequestAds: boolean;
  privacyOptionsRequired: boolean;
}

type AdsConsentListener = (snapshot: AdsConsentSnapshot) => void;

const listeners = new Set<AdsConsentListener>();

const UNRESOLVED_SNAPSHOT: AdsConsentSnapshot = {
  resolved: false,
  canRequestAds: false,
  privacyOptionsRequired: false,
};

let snapshot: AdsConsentSnapshot = { ...UNRESOLVED_SNAPSHOT };
let consentRefreshPromise: Promise<AdsConsentSnapshot> | null = null;

function notifyConsentListeners(): void {
  for (const listener of listeners) {
    try {
      listener(snapshot);
    } catch (error) {
      console.warn("[AdsConsent] Listener notification error:", error);
    }
  }
}

function applyConsentInfo(info: {
  canRequestAds: boolean;
  privacyOptionsRequirementStatus: AdsConsentPrivacyOptionsRequirementStatus;
}): AdsConsentSnapshot {
  snapshot = {
    resolved: true,
    canRequestAds: info.canRequestAds,
    privacyOptionsRequired:
      info.privacyOptionsRequirementStatus ===
      AdsConsentPrivacyOptionsRequirementStatus.REQUIRED,
  };
  notifyConsentListeners();
  return snapshot;
}

async function syncConsentInfoFromStore(): Promise<AdsConsentSnapshot> {
  if (Platform.OS === "web") {
    snapshot = { resolved: true, canRequestAds: false, privacyOptionsRequired: false };
    notifyConsentListeners();
    return snapshot;
  }

  try {
    await AdsConsent.requestInfoUpdate({});
    const info = await AdsConsent.getConsentInfo();
    return applyConsentInfo(info);
  } catch (error) {
    console.warn("[AdsConsent] Failed to refresh consent info:", error);
    snapshot = { resolved: true, canRequestAds: false, privacyOptionsRequired: false };
    notifyConsentListeners();
    return snapshot;
  }
}

/**
 * Gathers UMP consent (showing the form when required) and returns whether ads may be requested.
 * Call only when the user can see ads (post gates, focused free-tier surface).
 */
export async function ensureAdsConsentReady(): Promise<AdsConsentSnapshot> {
  if (Platform.OS === "web") {
    return { resolved: true, canRequestAds: false, privacyOptionsRequired: false };
  }

  if (snapshot.resolved) {
    return snapshot;
  }

  if (consentRefreshPromise) {
    return consentRefreshPromise;
  }

  consentRefreshPromise = (async () => {
    try {
      await AdsConsent.gatherConsent({});
      const info = await AdsConsent.getConsentInfo();
      return applyConsentInfo(info);
    } catch (error) {
      console.warn("[AdsConsent] Consent gathering failed:", error);
      snapshot = { resolved: true, canRequestAds: false, privacyOptionsRequired: false };
      notifyConsentListeners();
      return snapshot;
    } finally {
      consentRefreshPromise = null;
    }
  })();

  return consentRefreshPromise;
}

/** Refreshes consent metadata without showing a form (for settings entry visibility). */
export async function refreshAdsConsentInfo(): Promise<AdsConsentSnapshot> {
  return syncConsentInfoFromStore();
}

export function getAdsConsentSnapshot(): AdsConsentSnapshot {
  return snapshot;
}

export function subscribeToAdsConsent(listener: AdsConsentListener): () => void {
  listeners.add(listener);
  listener(snapshot);
  return () => {
    listeners.delete(listener);
  };
}

export async function showAdsPrivacyOptions(): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }

  try {
    await AdsConsent.showPrivacyOptionsForm();
    const info = await AdsConsent.getConsentInfo();
    applyConsentInfo(info);
  } catch (error) {
    console.warn("[AdsConsent] Failed to show privacy options:", error);
  }
}

/** Test-only reset of in-memory consent snapshot. */
export function resetAdsConsentStateForTesting(): void {
  snapshot = { ...UNRESOLVED_SNAPSHOT };
  consentRefreshPromise = null;
  notifyConsentListeners();
}