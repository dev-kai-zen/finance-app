import { useRef } from "react";
import {
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Compass,
  Crown,
  Heart,
  Mail,
  Palette,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react-native";

import { AppButton } from "@/components/app-button";
import { isTabletOrDesktop, LAYOUT_DIMENSIONS } from "@/constants/layout";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useRegisterActiveModal } from "@/hooks/use-active-modal-tracker";
import { useLocalization } from "@/infrastructure/localization";
import { appLockLifecycle } from "@/modules/security";
import { sendFeedback } from "@/utils/send-feedback";

interface DeveloperMessageModalProps {
  visible: boolean;
  onClose: () => void;
  onOpenPro?: () => void;
  isPro?: boolean;
}

export function DeveloperMessageModal(props: DeveloperMessageModalProps) {
  if (!props.visible) {
    return null;
  }

  return <DeveloperMessageModalContent {...props} />;
}

function DeveloperMessageModalContent({
  visible,
  onClose,
  onOpenPro,
  isPro = false,
}: DeveloperMessageModalProps) {
  const { width, height, fontScale = 1 } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const isSendingFeedbackRef = useRef(false);

  useRegisterActiveModal(true);

  const handleDismiss = () => {
    Keyboard.dismiss();
    onClose();
  };

  const handleFeedback = () => {
    if (isSendingFeedbackRef.current || appLockLifecycle.getIsLocked()) {
      return;
    }
    isSendingFeedbackRef.current = true;
    void appLockLifecycle
      .withLockSuspended(() =>
        sendFeedback({
          subject: t("feedbackHandoff.developerSubject"),
        }),
      )
      .finally(() => {
        isSendingFeedbackRef.current = false;
      });
  };

  const overlayTop = Math.max(theme.spacing.md, insets.top + theme.spacing.sm);
  const overlayBottom = Math.max(
    theme.spacing.md,
    insets.bottom + theme.spacing.sm,
  );
  const overlayLeft = Math.max(
    theme.spacing.md,
    insets.left + theme.spacing.sm,
  );
  const overlayRight = Math.max(
    theme.spacing.md,
    insets.right + theme.spacing.sm,
  );
  const maxCardHeight = Math.max(240, height - overlayTop - overlayBottom);
  const isCompactWidth = width < 360;
  const shouldStackSecondaryActions = width < 480 || fontScale > 1.1;

  return (
    <Modal
      animationType="fade"
      onRequestClose={handleDismiss}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View
        style={[
          styles.overlay,
          {
            paddingTop: overlayTop,
            paddingBottom: overlayBottom,
            paddingLeft: overlayLeft,
            paddingRight: overlayRight,
          },
        ]}
      >
        <Pressable
          accessibilityElementsHidden
          importantForAccessibility="no"
          onPress={handleDismiss}
          style={styles.backdrop}
        />

        <View
          accessibilityViewIsModal
          style={[
            styles.card,
            isTabletOrDesktop(width) && styles.cardDesktop,
            { maxHeight: maxCardHeight },
          ]}
        >
          <View style={styles.topBar}>
            <Pressable
              accessibilityLabel={t("common.close")}
              accessibilityRole="button"
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              onPress={handleDismiss}
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <X color={theme.colors.textSecondary} size={20} />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={[
              styles.scrollContent,
              isCompactWidth && styles.scrollContentCompact,
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator
            style={styles.scrollView}
          >
            {/* Header Icon & Badge */}
            <View style={styles.header}>
              <View
                accessible={false}
                importantForAccessibility="no-hide-descendants"
                style={styles.iconCircle}
              >
                <Heart
                  color={theme.colors.primary}
                  fill={`${theme.colors.primary}33`}
                  size={28}
                />
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {t("developerMessage.badge")}
                </Text>
              </View>
              <Text accessibilityRole="header" style={styles.heading}>
                {t("developerMessage.title")}
              </Text>
              <Text style={styles.subheading}>
                {t("developerMessage.subtitle")}
              </Text>
            </View>

            {/* Inspirational Body Sections */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <View
                  accessible={false}
                  importantForAccessibility="no-hide-descendants"
                  style={[
                    styles.sectionIcon,
                    { backgroundColor: `${theme.colors.primary}15` },
                  ]}
                >
                  <Compass color={theme.colors.primary} size={18} />
                </View>
                <Text accessibilityRole="header" style={styles.sectionTitle}>
                  {t("developerMessage.missionTitle")}
                </Text>
              </View>
              <Text style={styles.sectionBody}>
                {t("developerMessage.missionBody")}
              </Text>
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <View
                  accessible={false}
                  importantForAccessibility="no-hide-descendants"
                  style={[
                    styles.sectionIcon,
                    { backgroundColor: `${theme.colors.success}18` },
                  ]}
                >
                  <TrendingUp color={theme.colors.success} size={18} />
                </View>
                <Text accessibilityRole="header" style={styles.sectionTitle}>
                  {t("developerMessage.kaizenTitle")}
                </Text>
              </View>
              <Text style={styles.sectionBody}>
                {t("developerMessage.kaizenBody")}
              </Text>
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <View
                  accessible={false}
                  importantForAccessibility="no-hide-descendants"
                  style={[
                    styles.sectionIcon,
                    { backgroundColor: `${theme.colors.accent}18` },
                  ]}
                >
                  <Palette color={theme.colors.accent} size={18} />
                </View>
                <Text accessibilityRole="header" style={styles.sectionTitle}>
                  {t("developerMessage.logoTitle")}
                </Text>
              </View>
              <Text style={styles.sectionBody}>
                {t("developerMessage.logoBody")}
              </Text>
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <View
                  accessible={false}
                  importantForAccessibility="no-hide-descendants"
                  style={[
                    styles.sectionIcon,
                    { backgroundColor: `${theme.colors.warning}1A` },
                  ]}
                >
                  <Crown color={theme.colors.warning} size={18} />
                </View>
                <Text accessibilityRole="header" style={styles.sectionTitle}>
                  {t("developerMessage.supportTitle")}
                </Text>
              </View>
              <Text style={styles.sectionBody}>
                {t("developerMessage.supportBody")}
              </Text>
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <View
                  accessible={false}
                  importantForAccessibility="no-hide-descendants"
                  style={[
                    styles.sectionIcon,
                    { backgroundColor: `${theme.colors.info}18` },
                  ]}
                >
                  <Sparkles color={theme.colors.info} size={18} />
                </View>
                <Text accessibilityRole="header" style={styles.sectionTitle}>
                  {t("developerMessage.feedbackTitle")}
                </Text>
              </View>
              <Text style={styles.sectionBody}>
                {t("developerMessage.feedbackBody")}
              </Text>
            </View>

            {/* Signature Box */}
            <View style={styles.signatureBox}>
              <Text style={styles.signaturePre}>
                {t("developerMessage.signaturePre")}
              </Text>
              <Text style={styles.signatureName}>
                {t("developerMessage.signatureName")}
              </Text>
            </View>

            {/* Primary Action Button */}
            <AppButton
              label={t("developerMessage.actionBegin")}
              onPress={handleDismiss}
              style={styles.primaryActionButton}
            />

            {/* Secondary Action Buttons */}
            <View
              style={[
                styles.secondaryActionsRow,
                shouldStackSecondaryActions && styles.secondaryActionsColumn,
              ]}
            >
              <Pressable
                accessibilityLabel={t("developerMessage.actionFeedback")}
                accessibilityRole="button"
                onPress={handleFeedback}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  !shouldStackSecondaryActions && styles.secondaryButtonRowItem,
                  pressed && styles.buttonPressed,
                ]}
              >
                <View
                  accessible={false}
                  importantForAccessibility="no-hide-descendants"
                  style={styles.secondaryButtonIcon}
                >
                  <Mail color={theme.colors.primary} size={16} />
                </View>
                <Text style={styles.secondaryButtonText}>
                  {t("developerMessage.actionFeedback")}
                </Text>
              </Pressable>

              {!isPro && onOpenPro ? (
                <Pressable
                  accessibilityLabel={t("developerMessage.actionSupport")}
                  accessibilityRole="button"
                  onPress={() => {
                    handleDismiss();
                    onOpenPro();
                  }}
                  style={({ pressed }) => [
                    styles.secondaryButton,
                    !shouldStackSecondaryActions &&
                      styles.secondaryButtonRowItem,
                    styles.supportButton,
                    pressed && styles.buttonPressed,
                  ]}
                >
                  <View
                    accessible={false}
                    importantForAccessibility="no-hide-descendants"
                    style={styles.secondaryButtonIcon}
                  >
                    <Crown color={theme.colors.warning} size={16} />
                  </View>
                  <Text style={[styles.secondaryButtonText, styles.supportButtonText]}>
                    {t("developerMessage.actionSupport")}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    overlay: {
      alignItems: "center",
      backgroundColor: "rgba(0, 0, 0, 0.65)",
      flex: 1,
      justifyContent: "center",
    },
    backdrop: {
      ...StyleSheet.absoluteFill,
    },
    card: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      maxWidth: 560,
      overflow: "hidden",
      width: "100%",
    },
    cardDesktop: {
      maxWidth: 620,
    },
    topBar: {
      alignItems: "flex-end",
      paddingHorizontal: theme.spacing.sm,
      paddingTop: theme.spacing.sm,
    },
    closeButton: {
      alignItems: "center",
      borderRadius: theme.borderRadius.round,
      justifyContent: "center",
      minHeight: LAYOUT_DIMENSIONS.minTouchTarget,
      minWidth: LAYOUT_DIMENSIONS.minTouchTarget,
    },
    scrollView: {
      width: "100%",
    },
    scrollContent: {
      paddingBottom: theme.spacing.xl,
      paddingHorizontal: theme.spacing.xl,
      paddingTop: theme.spacing.xs,
    },
    scrollContentCompact: {
      paddingHorizontal: theme.spacing.md,
    },
    header: {
      alignItems: "center",
      marginBottom: theme.spacing.lg,
    },
    iconCircle: {
      alignItems: "center",
      backgroundColor: `${theme.colors.primary}14`,
      borderRadius: 30,
      height: 60,
      justifyContent: "center",
      marginBottom: theme.spacing.md,
      width: 60,
    },
    badge: {
      backgroundColor: `${theme.colors.primary}18`,
      borderRadius: theme.borderRadius.round,
      marginBottom: theme.spacing.sm,
      maxWidth: "100%",
      paddingHorizontal: theme.spacing.md,
      paddingVertical: 4,
    },
    badgeText: {
      color: theme.colors.primary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.bold,
      letterSpacing: 0.8,
      textAlign: "center",
    },
    heading: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.xl,
      fontWeight: theme.typography.fontWeight.bold,
      textAlign: "center",
    },
    subheading: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      marginTop: 4,
      textAlign: "center",
    },
    sectionCard: {
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: StyleSheet.hairlineWidth,
      marginBottom: theme.spacing.md,
      padding: theme.spacing.md,
    },
    sectionHeader: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.sm,
      marginBottom: 6,
    },
    sectionIcon: {
      alignItems: "center",
      borderRadius: theme.borderRadius.small,
      flexShrink: 0,
      height: 28,
      justifyContent: "center",
      width: 28,
    },
    sectionTitle: {
      color: theme.colors.textPrimary,
      flex: 1,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.bold,
      lineHeight: theme.typography.lineHeight.base,
    },
    sectionBody: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      lineHeight: theme.typography.lineHeight.base,
    },
    signatureBox: {
      alignItems: "center",
      backgroundColor: `${theme.colors.primary}08`,
      borderColor: `${theme.colors.primary}20`,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      marginVertical: theme.spacing.md,
      padding: theme.spacing.md,
    },
    signaturePre: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      fontStyle: "italic",
      textAlign: "center",
    },
    signatureName: {
      color: theme.colors.primary,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.bold,
      marginTop: 2,
      textAlign: "center",
    },
    primaryActionButton: {
      marginTop: theme.spacing.sm,
      width: "100%",
    },
    secondaryActionsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      marginTop: theme.spacing.md,
    },
    secondaryActionsColumn: {
      flexDirection: "column",
    },
    secondaryButton: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flexDirection: "row",
      gap: theme.spacing.xs,
      justifyContent: "center",
      minHeight: LAYOUT_DIMENSIONS.minTouchTarget,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      width: "100%",
    },
    secondaryButtonRowItem: {
      flex: 1,
      minWidth: 160,
      width: undefined,
    },
    secondaryButtonIcon: {
      flexShrink: 0,
    },
    supportButton: {
      borderColor: `${theme.colors.warning}44`,
      backgroundColor: `${theme.colors.warning}12`,
    },
    secondaryButtonText: {
      color: theme.colors.textPrimary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
      textAlign: "center",
    },
    supportButtonText: {
      color: theme.colors.warning,
    },
    buttonPressed: {
      opacity: 0.75,
    },
  });
}
