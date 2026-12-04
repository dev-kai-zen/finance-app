import { useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Crown, ShieldCheck, Sparkles, X } from "lucide-react-native";
import { BlurView } from "expo-blur";

import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";
import { NotificationModal } from "@/components";

import { ProCardsCarousel } from "../components/pro-cards-carousel";
import { ProLaunchPriceSection } from "../components/pro-launch-price-section";
import { useProStatus } from "../hooks/use-pro-status";
import {
  resolveProPriceText,
  resolveProPurchaseLabelKey,
} from "../utils/pro-offer-display";
import { resolveProStoreUserMessage } from "../utils/pro-store-user-message";

export interface ProPaywallModalProps {
  visible: boolean;
  onClose: () => void;
}

export function ProPaywallModal({ visible, onClose }: ProPaywallModalProps) {
  if (!visible) {
    return null;
  }

  return <ProPaywallModalContent onClose={onClose} />;
}

function ProPaywallModalContent({ onClose }: { onClose: () => void }) {
  const dismiss = () => {
    Keyboard.dismiss();
    onClose();
  };
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const [notificationState, setNotificationState] = useState<{
    visible: boolean;
    title: string;
    message: string;
    variant: "info" | "success" | "warning" | "error";
    closeOnDismiss?: boolean;
  }>({
    visible: false,
    title: "",
    message: "",
    variant: "info",
    closeOnDismiss: false,
  });

  const {
    isPro,
    isPurchasing,
    isRestoring,
    isStoreSubmitting,
    isCheckoutReady,
    offering,
    refreshOffering,
    purchaseLifetime,
    restorePurchases,
  } = useProStatus({ loadOffering: true });

  const priceText = resolveProPriceText(offering);
  const purchaseLabelKey = resolveProPurchaseLabelKey(offering);
  const canPurchase = isCheckoutReady;

  const handlePurchase = async () => {
    if (isPro) {
      setNotificationState({
        visible: true,
        title: t("pro.proActive"),
        message: t("pro.allFeaturesUnlocked"),
        variant: "info",
      });
      return;
    }

    const result = await purchaseLifetime();
    if (result.success && result.isPro) {
      if (result.durableUnlock === false) {
        setNotificationState({
          visible: true,
          title: t("pro.purchasePersistWarningTitle"),
          message: t("pro.purchasePersistWarningMsg"),
          variant: "warning",
        });
        return;
      }

      setNotificationState({
        visible: true,
        title: t("pro.purchaseSuccessTitle"),
        message: t("pro.purchaseSuccessMsg"),
        variant: "success",
        closeOnDismiss: true,
      });
    } else if (!result.success && !result.userCancelled && result.error) {
      setNotificationState({
        visible: true,
        title: t("pro.purchaseErrorTitle"),
        message: resolveProStoreUserMessage(result.error, t, "purchase"),
        variant: "error",
      });
    }
  };

  const handleRestore = async () => {
    const result = await restorePurchases();
    if (result.success && result.restored) {
      setNotificationState({
        visible: true,
        title: t("pro.restoreSuccessTitle"),
        message: t("pro.restoreSuccessMsg"),
        variant: "success",
        closeOnDismiss: true,
      });
    } else if (result.success && !result.restored) {
      setNotificationState({
        visible: true,
        title: t("pro.restoreNotFoundTitle"),
        message: t("pro.restoreNotFoundMsg"),
        variant: "info",
      });
    } else if (!result.success && result.error) {
      setNotificationState({
        visible: true,
        title: t("pro.restoreErrorTitle"),
        message: resolveProStoreUserMessage(result.error, t, "restore"),
        variant: "error",
      });
    }
  };

  return (
    <Modal
      animationType="slide"
      onRequestClose={dismiss}
      transparent
      visible
    >
      <View style={styles.overlay}>
        <BlurView
          intensity={45}
          tint={theme.mode === "dark" ? "dark" : "default"}
          style={StyleSheet.absoluteFill}
        />
        <Pressable
          accessibilityLabel={t("common.close")}
          onPress={dismiss}
          style={styles.backdrop}
        />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, 16) },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerCopy}>
              <View style={styles.badgeRow}>
                <View style={styles.crownContainer}>
                  <Crown color="#D97706" size={14} />
                </View>
                <Text style={styles.badgeText}>
                  {t("pro.paywallLifetimeBadge")}
                </Text>
              </View>
              <Text accessibilityRole="header" style={styles.title}>
                {t("pro.paywallTitle")}
              </Text>
            </View>
            <Pressable
              accessibilityLabel={t("common.close")}
              accessibilityRole="button"
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              onPress={dismiss}
              style={styles.closeBtn}
            >
              <X color={theme.colors.textSecondary} size={22} />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Value Proposition Hero / Feature Lead-In */}
            <View style={styles.heroBanner}>
              <Sparkles color="#D97706" size={18} />
              <Text style={styles.heroTitle}>
                {t("pro.featuresLeadIn")}
              </Text>
            </View>

            {/* Feature Cards Carousel (Swipe Left/Right) */}
            <ProCardsCarousel />

            {/* Launching Price & Conversion Card */}
            <View style={styles.launchCard}>
              <ProLaunchPriceSection offering={offering} priceText={priceText} />

              <Text style={styles.launchSubtext}>
                {t("pro.launchSubtext")}
              </Text>

              {/* Primary Action Button */}
              {isPro ? (
                <View style={styles.proActiveNotice}>
                  <ShieldCheck color={theme.colors.success} size={22} />
                  <Text style={styles.proActiveText}>
                    {t("pro.proActive")}
                  </Text>
                </View>
              ) : (
                <>
                  <Pressable
                    accessibilityRole="button"
                    disabled={isStoreSubmitting || !canPurchase}
                    onPress={handlePurchase}
                    style={({ pressed }) => [
                      styles.purchaseButton,
                      pressed && styles.purchaseButtonPressed,
                      (isPurchasing || !canPurchase) && styles.purchaseButtonDisabled,
                    ]}
                  >
                    {isPurchasing ? (
                      <ActivityIndicator color="#000000" size="small" />
                    ) : (
                      <>
                        <Crown color="#000000" size={18} />
                        <Text style={styles.purchaseButtonText}>
                          {canPurchase
                            ? t(purchaseLabelKey, { price: priceText })
                            : t("pro.paywallUpgradeBtn", { price: "—" })}
                        </Text>
                      </>
                    )}
                  </Pressable>
                  {!canPurchase ? (
                    <Pressable
                      accessibilityRole="button"
                      disabled={isStoreSubmitting}
                      onPress={() => {
                        void refreshOffering();
                      }}
                      style={styles.retryBtn}
                    >
                      <Text style={styles.retryText}>{t("pro.offerRetry")}</Text>
                    </Pressable>
                  ) : null}
                </>
              )}

              {/* Guarantees */}
              <Text style={styles.guaranteeText}>
                {t("pro.guaranteeText")}
              </Text>
            </View>

            {/* Restore Purchases */}
            <Pressable
              accessibilityRole="button"
              disabled={isStoreSubmitting}
              onPress={handleRestore}
              style={styles.restoreBtn}
            >
              {isRestoring ? (
                <ActivityIndicator color={theme.colors.textSecondary} size="small" />
              ) : (
                <Text style={styles.restoreText}>
                  {t("pro.restorePurchases")}
                </Text>
              )}
            </Pressable>

            {/* Disclaimer */}
            <Text style={styles.disclaimerText}>
              {t("pro.disclaimer")}
            </Text>
          </ScrollView>
        </View>
      </View>

      <NotificationModal
        message={notificationState.message}
        onClose={() => {
          const shouldClose = notificationState.closeOnDismiss;
          setNotificationState((prev) => ({ ...prev, visible: false }));
          if (shouldClose) dismiss();
        }}
        title={notificationState.title}
        variant={notificationState.variant}
        visible={notificationState.visible}
      />
    </Modal>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    overlay: {
      backgroundColor: "rgba(0, 0, 0, 0.35)",
      flex: 1,
      justifyContent: "flex-end",
    },
    backdrop: {
      flex: 1,
    },
    sheet: {
      backgroundColor: theme.colors.surface,
      borderTopLeftRadius: theme.borderRadius.large,
      borderTopRightRadius: theme.borderRadius.large,
      maxHeight: "92%",
      minHeight: 520,
    },
    header: {
      alignItems: "flex-start",
      borderBottomColor: theme.colors.border,
      borderBottomWidth: 1,
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.sm,
    },
    headerCopy: {
      flex: 1,
      paddingRight: theme.spacing.md,
    },
    badgeRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginBottom: 4,
    },
    crownContainer: {
      backgroundColor: "rgba(217, 119, 6, 0.15)",
      padding: 4,
      borderRadius: theme.borderRadius.round,
    },
    badgeText: {
      color: "#D97706",
      fontSize: 10,
      fontWeight: theme.typography.fontWeight.bold,
      letterSpacing: 0.8,
    },
    title: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.lg,
      fontWeight: theme.typography.fontWeight.bold,
      letterSpacing: 0.2,
    },
    closeBtn: {
      alignItems: "center",
      borderRadius: theme.borderRadius.round,
      height: 44,
      justifyContent: "center",
      marginTop: 2,
      minHeight: 44,
      minWidth: 44,
      width: 44,
    },
    scrollContent: {
      paddingVertical: theme.spacing.md,
      gap: theme.spacing.md,
    },
    heroBanner: {
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.medium,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      marginHorizontal: theme.spacing.lg,
      alignItems: "center",
      borderWidth: 1,
      borderColor: "rgba(217, 119, 6, 0.25)",
      flexDirection: "row",
      justifyContent: "center",
      gap: 8,
    },
    heroTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
      textAlign: "center",
      lineHeight: 18,
      flexShrink: 1,
    },
    launchCard: {
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.large,
      padding: theme.spacing.md,
      marginHorizontal: theme.spacing.lg,
      borderWidth: 1.5,
      borderColor: "#F59E0B",
      gap: 8,
    },
    launchRibbon: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingBottom: 6,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.colors.border,
    },
    launchRibbonLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
    },
    launchRibbonTitle: {
      color: "#F59E0B",
      fontSize: 10,
      fontWeight: theme.typography.fontWeight.bold,
      letterSpacing: 0.8,
    },
    discountPill: {
      backgroundColor: "rgba(245, 158, 11, 0.18)",
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: theme.borderRadius.round,
      borderWidth: 1,
      borderColor: "rgba(245, 158, 11, 0.4)",
    },
    discountPillText: {
      color: "#D97706",
      fontSize: 10,
      fontWeight: theme.typography.fontWeight.bold,
    },
    priceRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingTop: 2,
    },
    priceLeft: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 8,
    },
    strikeWrapper: {
      position: "relative",
      justifyContent: "center",
    },
    strikePrice: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    strikeLine: {
      position: "absolute",
      height: 1.5,
      backgroundColor: "#EF4444",
      left: 0,
      right: 0,
    },
    promoPrice: {
      color: "#F59E0B",
      fontSize: 26,
      fontWeight: theme.typography.fontWeight.bold,
    },
    savingsPill: {
      backgroundColor: "rgba(16, 185, 129, 0.15)",
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: theme.borderRadius.small,
      borderWidth: 1,
      borderColor: "rgba(16, 185, 129, 0.35)",
    },
    savingsPillText: {
      color: "#10B981",
      fontSize: 10,
      fontWeight: theme.typography.fontWeight.bold,
      letterSpacing: 0.5,
    },
    launchSubtext: {
      color: theme.colors.textSecondary,
      fontSize: 11,
      lineHeight: 15,
    },
    purchaseButton: {
      backgroundColor: "#F59E0B",
      borderRadius: theme.borderRadius.medium,
      paddingVertical: 13,
      paddingHorizontal: theme.spacing.md,
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      marginTop: 2,
    },
    purchaseButtonPressed: {
      opacity: 0.88,
    },
    purchaseButtonDisabled: {
      opacity: 0.6,
    },
    purchaseButtonText: {
      color: "#000000",
      flexShrink: 1,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.bold,
      letterSpacing: 0.3,
      textAlign: "center",
    },
    retryBtn: {
      alignItems: "center",
      marginTop: 10,
      paddingVertical: 8,
    },
    retryText: {
      color: theme.colors.primary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    proActiveNotice: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      paddingVertical: 8,
    },
    proActiveText: {
      color: theme.colors.success,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    guaranteeText: {
      color: theme.colors.textMuted,
      fontSize: 10,
      textAlign: "center",
      marginTop: 2,
    },
    restoreBtn: {
      alignItems: "center",
      paddingVertical: 4,
    },
    restoreText: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.medium,
      textDecorationLine: "underline",
    },
    disclaimerText: {
      color: theme.colors.textMuted,
      fontSize: 10,
      textAlign: "center",
      lineHeight: 14,
      paddingHorizontal: theme.spacing.xl,
    },
  });
}
