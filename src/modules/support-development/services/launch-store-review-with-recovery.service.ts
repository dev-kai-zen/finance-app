import { Alert, Share } from "react-native";

import {
  getEffectiveAppLocale,
  translateForLocale,
} from "@/infrastructure/localization";

import { openStoreReviewPage } from "./open-store-review.service";

export async function launchStoreReviewWithRecovery(): Promise<void> {
  const result = await openStoreReviewPage();
  if (result.success) {
    return;
  }

  presentStoreReviewLaunchFailure(result.listingUrl);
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