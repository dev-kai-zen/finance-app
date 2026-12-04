import { useEffect, useState } from "react";
import {
  getAdsConsentSnapshot,
  refreshAdsConsentInfo,
  showAdsPrivacyOptions,
  subscribeToAdsConsent,
  type AdsConsentSnapshot,
} from "../services/ads-consent.service";

export interface UseAdsConsentOptions {
  /** When false, skips background consent-info refresh (e.g. Pro users). */
  enabled?: boolean;
}

export function useAdsConsent(options: UseAdsConsentOptions = {}) {
  const enabled = options.enabled !== false;
  const [snapshot, setSnapshot] = useState<AdsConsentSnapshot>(getAdsConsentSnapshot());

  useEffect(() => {
    return subscribeToAdsConsent(setSnapshot);
  }, []);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    void refreshAdsConsentInfo();
  }, [enabled]);

  return {
    canRequestAds: snapshot.canRequestAds,
    showPrivacyOptionsEntry:
      snapshot.resolved && snapshot.privacyOptionsRequired,
    openPrivacyOptions: showAdsPrivacyOptions,
    refreshConsentInfo: refreshAdsConsentInfo,
  };
}