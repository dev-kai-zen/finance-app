import { Alert, Share } from "react-native";

import {
  getEffectiveAppLocale,
  translateForLocale,
} from "@/infrastructure/localization";

import type { StoreReviewLaunchResult } from "../types/store-review-launch.types";
import { openStoreReviewPage } from "./open-store-review.service";

export async function launchStoreReviewWithRecovery(): Promise<StoreReviewLaunchResult> {
  const result = await openStoreReviewPage();
  if (!result.success) {
    presentStoreReviewLaunchFailure(result.listingUrl);
  }
  return result;
}

function presentStoreReviewLaunchFailure(listingUrl: string): void {
  const locale = getEffectiveAppLocale();

  Alert.alert(
    translateForLocale(locale, "supportDevelopment.rateOpenFailedTitle"),
    translateForLocale(locale, "supportDevelopment.rateOpenFailedMessage"),
    [
      {
        text: translateForLocale(locale, "common.cancel"),
        style: "cancel",
      },
      {
        text: translateForLocale(locale, "supportDevelopment.rateCopyLinkAction"),
        onPress: () => {
          void Share.share({
            message: listingUrl,
            title: translateForLocale(locale, "supportDevelopment.rateTitle"),
          });
        },
      },
      {
        text: translateForLocale(locale, "common.retry"),
        onPress: () => {
          void launchStoreReviewWithRecovery();
        },
      },
    ],
  );
}