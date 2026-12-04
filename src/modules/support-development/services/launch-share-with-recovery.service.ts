import { Alert, Share } from "react-native";

import {
  getEffectiveAppLocale,
  translateForLocale,
} from "@/infrastructure/localization";

import type { ShareAppOptions } from "./share-app.service";
import { shareApp } from "./share-app.service";

export async function launchShareWithRecovery(
  options?: ShareAppOptions,
): Promise<void> {
  const result = await shareApp(options);
  if (result.outcome === "shared" || result.outcome === "cancelled") {
    return;
  }

  presentShareLaunchFailure(result.listingUrl, options);
}

function presentShareLaunchFailure(
  listingUrl: string,
  options?: ShareAppOptions,
): void {
  const locale = getEffectiveAppLocale();

  Alert.alert(
    translateForLocale(locale, "supportDevelopment.shareOpenFailedTitle"),
    translateForLocale(locale, "supportDevelopment.shareOpenFailedMessage"),
    [
      {
        text: translateForLocale(locale, "common.cancel"),
        style: "cancel",
      },
      {
        text: translateForLocale(locale, "supportDevelopment.shareCopyLinkAction"),
        onPress: () => {
          void Share.share({
            message: listingUrl,
            title:
              options?.title ??
              translateForLocale(locale, "supportDevelopment.shareTitle"),
          });
        },
      },
      {
        text: translateForLocale(locale, "common.retry"),
        onPress: () => {
          void launchShareWithRecovery(options);
        },
      },
    ],
  );
}