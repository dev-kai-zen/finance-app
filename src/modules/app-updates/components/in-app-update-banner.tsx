import { useCallback, useRef, useState } from "react";
import { Keyboard, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Download, RefreshCw, X } from "lucide-react-native";

import { useIsTopSafeAreaApplied } from "@/components/route-aware-safe-area-boundary";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";

const CLOSE_BUTTON_HIT_SLOP = { top: 12, bottom: 12, left: 12, right: 12 };

export interface InAppUpdateBannerProps {
  visible: boolean;
  onRestart: () => void;
  onDismiss: () => void;
}

export function InAppUpdateBanner(props: InAppUpdateBannerProps) {
  if (!props.visible) return null;
  return (
    <InAppUpdateBannerContent
      onDismiss={props.onDismiss}
      onRestart={props.onRestart}
    />
  );
}

function InAppUpdateBannerContent({
  onRestart,
  onDismiss,
}: Omit<InAppUpdateBannerProps, "visible">) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const insets = useSafeAreaInsets();
  const topSafeAreaApplied = useIsTopSafeAreaApplied();
  const [isRestarting, setIsRestarting] = useState(false);
  const isRestartingRef = useRef(false);

  const handleDismiss = useCallback(() => {
    Keyboard.dismiss();
    onDismiss();
  }, [onDismiss]);

  const handleRestart = useCallback(() => {
    if (isRestartingRef.current) return;
    isRestartingRef.current = true;
    setIsRestarting(true);
    Keyboard.dismiss();
    try {
      onRestart();
    } catch (error) {
      isRestartingRef.current = false;
      setIsRestarting(false);
      throw error;
    }
  }, [onRestart]);

  const extraTopMargin = topSafeAreaApplied ? 0 : insets.top;

  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={[
        styles.container,
        extraTopMargin > 0 && { marginTop: theme.spacing.sm + extraTopMargin },
        insets.left > 0 && { marginLeft: theme.spacing.md + insets.left },
        insets.right > 0 && { marginRight: theme.spacing.md + insets.right },
      ]}
    >
      <View style={styles.contentRow}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={styles.iconContainer}
        >
          <Download color={theme.colors.primary} size={20} />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.title}>{t("appUpdates.updateDownloadedTitle")}</Text>
          <Text style={styles.description}>
            {t("appUpdates.updateDownloadedDescription")}
          </Text>
        </View>

        <Pressable
          accessibilityLabel={t("common.close")}
          accessibilityRole="button"
          hitSlop={CLOSE_BUTTON_HIT_SLOP}
          onPress={handleDismiss}
          style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
        >
          <X color={theme.colors.textSecondary} size={18} />
        </Pressable>
      </View>

      <View style={styles.actionsRow}>
        <Pressable
          accessibilityRole="button"
          onPress={handleDismiss}
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
        >
          <Text style={styles.secondaryButtonText}>{t("appUpdates.later")}</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isRestarting }}
          disabled={isRestarting}
          onPress={handleRestart}
          style={({ pressed }) => [
            styles.primaryButton,
            (pressed || isRestarting) && styles.pressed,
          ]}
        >
          <RefreshCw color={theme.colors.onPrimary} size={14} />
          <Text style={styles.primaryButtonText}>{t("appUpdates.restartToApply")}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    container: {
      backgroundColor: theme.colors.surface,
      borderColor: `${theme.colors.primary}40`,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      elevation: 4,
      gap: theme.spacing.sm,
      marginHorizontal: theme.spacing.md,
      marginVertical: theme.spacing.sm,
      padding: theme.spacing.md,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.12,
      shadowRadius: 6,
    },
    contentRow: {
      alignItems: "flex-start",
      flexDirection: "row",
      gap: theme.spacing.sm,
    },
    iconContainer: {
      alignItems: "center",
      backgroundColor: `${theme.colors.primary}18`,
      borderRadius: theme.borderRadius.round,
      height: 36,
      justifyContent: "center",
      width: 36,
    },
    textContainer: {
      flex: 1,
      minWidth: 0,
    },
    title: {
      color: theme.colors.textPrimary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.bold,
    },
    description: {
      color: theme.colors.textSecondary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.xs,
      marginTop: 2,
    },
    closeButton: {
      alignItems: "center",
      justifyContent: "center",
      minHeight: 44,
      minWidth: 44,
    },
    actionsRow: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      justifyContent: "flex-end",
      marginTop: 2,
    },
    secondaryButton: {
      alignItems: "center",
      borderRadius: theme.borderRadius.medium,
      flexShrink: 1,
      justifyContent: "center",
      maxWidth: "100%",
      minHeight: 44,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    secondaryButtonText: {
      color: theme.colors.textSecondary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.medium,
    },
    primaryButton: {
      alignItems: "center",
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.medium,
      flexDirection: "row",
      flexShrink: 1,
      gap: theme.spacing.xs,
      justifyContent: "center",
      maxWidth: "100%",
      minHeight: 44,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    primaryButtonText: {
      color: theme.colors.onPrimary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.bold,
    },
    pressed: {
      opacity: 0.7,
    },
  });
}
