import { useCallback, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { BannerAd, BannerAdSize } from "react-native-google-mobile-ads";
import type { AppTheme } from "@/constants/theme";
import { useThemeStyles } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";
import { useProStatus } from "@/modules/pro";
import { scheduleAfterPaint } from "@/utils/schedule-after-paint";
import { getBannerAdUnitId } from "../constants/ads.constants";
import { useAdsDevMode } from "../hooks/use-ads-dev-mode";
import { initializeAdsSdk } from "../services/ads.service";
import type { AdBannerProps } from "../types/ads.types";
import { isBannerAdEligible } from "../utils/ad-eligibility";

export function AdBanner({
  placement = "dashboard",
  variant = "card",
  style,
  onAdLoaded,
  onAdFailedToLoad,
}: AdBannerProps) {
  const { isPro, isLoading: isProStatusLoading } = useProStatus();
  const { isForceTestAds } = useAdsDevMode();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const [hasError, setHasError] = useState(false);
  const [isScreenFocused, setIsScreenFocused] = useState(false);
  const canShowBanner = isBannerAdEligible({
    isPro,
    isProStatusLoading,
    platformOs: Platform.OS,
  });

  // Only keep native AdView / WebView mounted while this screen is actively focused.
  // Deferring mount until after paint keeps navigation transitions at 60-120fps, and
  // unmounting on blur prevents background stack screens from accumulating WebView memory.
  useFocusEffect(
    useCallback(() => {
      if (!canShowBanner) {
        setIsScreenFocused(false);
        return;
      }

      setHasError(false);
      let cancelled = false;
      const cancelSchedule = scheduleAfterPaint(() => {
        void initializeAdsSdk().then((ready) => {
          if (!cancelled && ready) {
            setIsScreenFocused(true);
          }
        });
      });

      return () => {
        cancelled = true;
        cancelSchedule();
        setIsScreenFocused(false);
      };
    }, [canShowBanner]),
  );

  if (!canShowBanner) {
    return null;
  }

  // 3. Do not keep native AdView/WebView mounted while off-screen in Stack
  if (!isScreenFocused) {
    return null;
  }

  // 4. If an ad failed to load (offline or no fill), collapse cleanly without showing an empty gap
  if (hasError) {
    return null;
  }

  const adUnitId = getBannerAdUnitId(placement, isForceTestAds);

  const bannerContent = (
    <View style={styles.adWrapper}>
      <BannerAd
        unitId={adUnitId}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{
          requestNonPersonalizedAdsOnly: true,
        }}
        onAdLoaded={() => {
          setHasError(false);
          onAdLoaded?.();
        }}
        onAdFailedToLoad={(error) => {
          console.warn(`[AdMob] Banner (${placement}) failed to load:`, error.message);
          setHasError(true);
          onAdFailedToLoad?.(error);
        }}
      />
    </View>
  );

  if (variant === "plain") {
    return (
      <View style={[styles.plainContainer, style]}>
        {bannerContent}
      </View>
    );
  }

  // Option A: Native Card Style
  return (
    <View style={[styles.cardContainer, style]}>
      <View style={styles.cardHeader}>
        <Text style={styles.sponsoredBadge}>{t("common.sponsoredAdLabel")}</Text>
      </View>
      {bannerContent}
    </View>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    cardContainer: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      marginVertical: theme.spacing.sm,
      overflow: "hidden",
      paddingBottom: theme.spacing.sm,
      paddingHorizontal: theme.spacing.xs,
      paddingTop: theme.spacing.xs,
      width: "100%",
    },
    cardHeader: {
      alignItems: "flex-end",
      marginBottom: 2,
      paddingHorizontal: theme.spacing.xs,
    },
    sponsoredBadge: {
      color: theme.colors.textMuted,
      fontSize: 9,
      fontWeight: theme.typography.fontWeight.bold,
      letterSpacing: 0.5,
    },
    adWrapper: {
      alignItems: "center",
      justifyContent: "center",
      width: "100%",
    },
    plainContainer: {
      alignItems: "center",
      justifyContent: "center",
      marginVertical: theme.spacing.xs,
      width: "100%",
    },
  });
}
