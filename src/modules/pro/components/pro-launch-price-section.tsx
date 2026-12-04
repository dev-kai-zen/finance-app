import { StyleSheet, Text, View } from "react-native";
import { Flame } from "lucide-react-native";

import type { AppTheme } from "@/constants/theme";
import { useThemeStyles } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";

import type { ProPackageInfo } from "../types/pro.types";
import { resolveProPriceText } from "../utils/pro-offer-display";

export interface ProLaunchPriceSectionProps {
  offering: ProPackageInfo | null;
  priceText?: string;
  unavailableTextStyle?: object;
  promoPriceStyle?: object;
}

export function ProLaunchPriceSection({
  offering,
  priceText,
  unavailableTextStyle,
  promoPriceStyle,
}: ProLaunchPriceSectionProps) {
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const displayPrice = priceText ?? resolveProPriceText(offering);
  const showPhpPromo = offering?.showPhpLaunchPromo === true;
  const checkoutReady = offering?.isCheckoutReady === true;

  if (!checkoutReady) {
    return (
      <Text style={[styles.unavailableText, unavailableTextStyle]}>
        {t("pro.offerUnavailable")}
      </Text>
    );
  }

  if (!showPhpPromo) {
    return <Text style={[styles.promoPrice, promoPriceStyle]}>{displayPrice}</Text>;
  }

  return (
    <>
      <View style={styles.launchRibbon}>
        <View style={styles.launchRibbonLeft}>
          <Flame color="#F59E0B" size={16} />
          <Text style={styles.launchRibbonTitle}>{t("pro.launchSpecialBadge")}</Text>
        </View>
        <View style={styles.discountPill}>
          <Text style={styles.discountPillText}>{t("pro.launchDiscountBadge")}</Text>
        </View>
      </View>

      <View style={styles.priceRow}>
        <View style={styles.priceLeft}>
          <View style={styles.strikeWrapper}>
            <Text style={styles.strikePrice}>{t("pro.launchRegularPrice")}</Text>
            <View style={styles.strikeLine} />
          </View>
          <Text style={[styles.promoPrice, promoPriceStyle]}>{displayPrice}</Text>
        </View>

        <View style={styles.savingsPill}>
          <Text style={styles.savingsPillText}>{t("pro.launchSavingsText")}</Text>
        </View>
      </View>
    </>
  );
}

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    launchRibbon: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      justifyContent: "space-between",
      marginBottom: 12,
    },
    launchRibbonLeft: {
      alignItems: "center",
      flexDirection: "row",
      gap: 6,
    },
    launchRibbonTitle: {
      color: "#F59E0B",
      fontSize: 11,
      fontWeight: "800",
      letterSpacing: 0.4,
    },
    discountPill: {
      backgroundColor: "rgba(245, 158, 11, 0.15)",
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    discountPillText: {
      color: "#F59E0B",
      fontSize: 11,
      fontWeight: "800",
    },
    priceRow: {
      alignItems: "flex-start",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 12,
      justifyContent: "space-between",
    },
    priceLeft: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
    },
    strikeWrapper: {
      position: "relative",
    },
    strikePrice: {
      color: theme.colors.textSecondary,
      fontSize: 14,
      fontWeight: "600",
    },
    strikeLine: {
      backgroundColor: theme.colors.textSecondary,
      height: 1.5,
      left: 0,
      position: "absolute",
      right: 0,
      top: "50%",
    },
    promoPrice: {
      color: theme.colors.textPrimary,
      fontSize: 32,
      fontWeight: "800",
      marginTop: 2,
    },
    savingsPill: {
      alignSelf: "flex-start",
      backgroundColor: "rgba(16, 185, 129, 0.12)",
      borderRadius: 10,
      flexShrink: 0,
      maxWidth: "100%",
      paddingHorizontal: 10,
      paddingVertical: 6,
    },
    savingsPillText: {
      color: "#10B981",
      flexShrink: 1,
      fontSize: 12,
      fontWeight: "800",
      textAlign: "center",
    },
    unavailableText: {
      color: theme.colors.textSecondary,
      fontSize: 14,
      fontWeight: "600",
      lineHeight: 20,
      textAlign: "center",
    },
  });