import { Platform } from "react-native";
import * as Linking from "expo-linking";

import { STORE_URL_MARKET, STORE_URL_WEB } from "../constants/support-development.constants";
import type { StoreReviewLaunchResult } from "../types/store-review-launch.types";

async function tryOpenUrl(url: string): Promise<boolean> {
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}

export async function openStoreReviewPage(): Promise<StoreReviewLaunchResult> {
  if (Platform.OS === "android") {
    try {
      const canOpenMarket = await Linking.canOpenURL(STORE_URL_MARKET);
      if (canOpenMarket) {
        const openedMarket = await tryOpenUrl(STORE_URL_MARKET);
        if (openedMarket) {
          return {
            success: true,
            listingUrl: STORE_URL_WEB,
            openedUrl: STORE_URL_MARKET,
          };
        }
      }
    } catch {
      // Continue to HTTPS listing
    }
  }

  const openedWeb = await tryOpenUrl(STORE_URL_WEB);
  if (openedWeb) {
    return {
      success: true,
      listingUrl: STORE_URL_WEB,
      openedUrl: STORE_URL_WEB,
    };
  }

  return {
    success: false,
    listingUrl: STORE_URL_WEB,
  };
}