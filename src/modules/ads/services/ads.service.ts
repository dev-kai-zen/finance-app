import { Platform } from "react-native";
import mobileAds, { MaxAdContentRating } from "react-native-google-mobile-ads";
import { ensureAdsConsentReady } from "./ads-consent.service";

let isInitialized = false;

export function isAdsSdkInitialized(): boolean {
  return isInitialized;
}

/** Test-only reset of ads SDK initialization state. */
export function resetAdsSdkStateForTesting(): void {
  isInitialized = false;
}

/**
 * Safely initializes Google Mobile Ads SDK on native platforms.
 * Sets kid-safe content rating and safe defaults.
 * Safe to call multiple times; no-op on Web.
 */
export async function initializeAdsSdk(): Promise<boolean> {
  if (Platform.OS === "web") {
    return false;
  }

  if (isInitialized) {
    return true;
  }

  try {
    const consent = await ensureAdsConsentReady();
    if (!consent.canRequestAds) {
      return false;
    }

    await mobileAds().setRequestConfiguration({
      maxAdContentRating: MaxAdContentRating.G,
      tagForChildDirectedTreatment: false,
      tagForUnderAgeOfConsent: false,
      testDeviceIdentifiers: ["EMULATOR"],
    });

    await mobileAds().initialize();
    isInitialized = true;
    return true;
  } catch (error) {
    console.warn("[AdMob] SDK initialization error (gracefully handled):", error);
    return false;
  }
}
