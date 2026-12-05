import { Alert, Platform } from "react-native";
import * as Linking from "expo-linking";
import * as Application from "expo-application";
import Constants from "expo-constants";

import {
  getEffectiveAppLocale,
  translateForLocale,
} from "@/infrastructure/localization";
import type { SupportedLocale } from "@/infrastructure/localization";

export const FEEDBACK_EMAIL = "support@kaizenfinanceapp.com";

export interface FeedbackOptions {
  subject?: string;
  body?: string;
}

export interface FeedbackLaunchUrls {
  gmailAppUrl: string;
  mailtoUrl: string;
  webGmailUrl: string;
}

export function getAppVersionInfo(): string {
  const marketingVersion =
    Application.nativeApplicationVersion ??
    Constants.expoConfig?.version ??
    "1.0.0";
  const buildVersion =
    Application.nativeBuildVersion ??
    Constants.expoConfig?.android?.versionCode ??
    Constants.expoConfig?.ios?.buildNumber ??
    "";

  return buildVersion ? `${marketingVersion} (${buildVersion})` : marketingVersion;
}

export function buildDefaultFeedbackBody(
  locale: SupportedLocale = getEffectiveAppLocale(),
): string {
  const version = getAppVersionInfo();
  const platform = Platform.OS;

  return [
    translateForLocale(locale, "feedbackHandoff.bodyGreeting"),
    "",
    translateForLocale(locale, "feedbackHandoff.bodyPrompt"),
    "",
    "---",
    translateForLocale(locale, "feedbackHandoff.bodyAppLine", { version }),
    translateForLocale(locale, "feedbackHandoff.bodyPlatformLine", { platform }),
    "---",
  ].join("\n");
}

export function buildFeedbackLaunchUrls(
  subject: string,
  body: string,
): FeedbackLaunchUrls {
  const encodedSubject = encodeURIComponent(subject);
  const encodedBody = encodeURIComponent(body);

  return {
    gmailAppUrl: `googlegmail:///co?to=${FEEDBACK_EMAIL}&subject=${encodedSubject}&body=${encodedBody}`,
    mailtoUrl: `mailto:${FEEDBACK_EMAIL}?subject=${encodedSubject}&body=${encodedBody}`,
    webGmailUrl: `https://mail.google.com/mail/?view=cm&fs=1&to=${FEEDBACK_EMAIL}&su=${encodedSubject}&body=${encodedBody}`,
  };
}

async function tryLaunchFeedbackUrl(url: string): Promise<boolean> {
  const canOpen = await Linking.canOpenURL(url).catch(() => false);
  if (!canOpen) {
    return false;
  }

  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}

let activeFeedbackRequest: Promise<void> | null = null;

/**
 * Opens Gmail or default email client with pre-filled feedback information.
 * Coalesces concurrent invocations so rapid double-taps cannot launch duplicate
 * external mail intents or stack fallback alerts.
 */
export function sendFeedback(options?: FeedbackOptions): Promise<void> {
  if (activeFeedbackRequest) {
    return activeFeedbackRequest;
  }

  const run = (async (): Promise<void> => {
    const locale = getEffectiveAppLocale();
    const subject =
      options?.subject ??
      translateForLocale(locale, "feedbackHandoff.defaultSubject");
    const body = options?.body ?? buildDefaultFeedbackBody(locale);
    const { gmailAppUrl, mailtoUrl, webGmailUrl } = buildFeedbackLaunchUrls(
      subject,
      body,
    );

    const candidates = [gmailAppUrl, mailtoUrl, webGmailUrl];
    for (const url of candidates) {
      const launched = await tryLaunchFeedbackUrl(url);
      if (launched) {
        return;
      }
    }

    Alert.alert(
      translateForLocale(locale, "feedbackHandoff.unavailableTitle"),
      translateForLocale(locale, "feedbackHandoff.unavailableMessage", {
        email: FEEDBACK_EMAIL,
      }),
    );
  })().finally(() => {
    if (activeFeedbackRequest === run) {
      activeFeedbackRequest = null;
    }
  });

  activeFeedbackRequest = run;
  return run;
}