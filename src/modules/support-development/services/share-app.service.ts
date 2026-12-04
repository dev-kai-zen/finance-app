import { Platform, Share } from "react-native";

import {
  getEffectiveAppLocale,
  translateForLocale,
} from "@/infrastructure/localization";

import { appLockLifecycle } from "@/modules/security";
import { STORE_URL_WEB } from "../constants/support-development.constants";
import type { ShareAppOutcome, ShareAppResult } from "../types/share-app.types";

export interface ShareAppOptions {
  title?: string;
  message?: string;
}

export interface ShareAppPayload {
  dialogTitle: string;
  listingUrl: string;
  nativeShareContent: {
    title: string;
    message: string;
    url?: string;
  };
}

export function buildShareAppPayload(options?: ShareAppOptions): ShareAppPayload {
  const locale = getEffectiveAppLocale();
  const listingUrl = STORE_URL_WEB;
  const title = options?.title ?? "Kaizen Finance";
  const baseMessage =
    options?.message ??
    translateForLocale(locale, "supportDevelopment.shareMessage");
  const dialogTitle =
    options?.title ??
    translateForLocale(locale, "supportDevelopment.shareTitle");

  if (Platform.OS === "ios") {
    return {
      dialogTitle,
      listingUrl,
      nativeShareContent: {
        title,
        message: baseMessage,
        url: listingUrl,
      },
    };
  }

  return {
    dialogTitle,
    listingUrl,
    nativeShareContent: {
      title,
      message: `${baseMessage}\n${listingUrl}`,
    },
  };
}

export function interpretShareAction(action: string | null | undefined): ShareAppOutcome {
  if (action === Share.sharedAction) {
    return "shared";
  }
  if (action === Share.dismissedAction) {
    return "cancelled";
  }
  if (action == null) {
    return "shared";
  }
  return "failed";
}

export async function shareApp(options?: ShareAppOptions): Promise<ShareAppResult> {
  const payload = buildShareAppPayload(options);

  try {
    const outcome = await appLockLifecycle.withLockSuspended(async () => {
      const result = await Share.share(payload.nativeShareContent, {
        dialogTitle: payload.dialogTitle,
      });
      return interpretShareAction(result.action);
    });

    return {
      outcome,
      listingUrl: payload.listingUrl,
    };
  } catch {
    return {
      outcome: "unavailable",
      listingUrl: payload.listingUrl,
    };
  }
}