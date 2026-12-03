import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import {
  CheckCircle2,
  CircleX,
  Info,
  TriangleAlert,
} from "lucide-react-native";
import { isTabletOrDesktop } from "@/constants/layout";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";

export type NotificationModalVariant =
  | "success"
  | "error"
  | "warning"
  | "info";

export interface NotificationModalProps {
  visible: boolean;
  title: string;
  message: string;
  buttonLabel?: string;
  dismissAccessibilityLabel?: string;
  variant: NotificationModalVariant;
  onClose: () => void;
}

export function NotificationModal(props: NotificationModalProps) {
  if (!props.visible) return null;
  return <NotificationModalContent {...props} />;
}

function NotificationModalContent({
  visible,
  title,
  message,
  buttonLabel,
  dismissAccessibilityLabel,
  variant,
  onClose,
}: NotificationModalProps) {
  const { width } = useWindowDimensions();
  const isDesktop = isTabletOrDesktop(width);
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const resolvedButtonLabel = buttonLabel ?? t("common.ok");
  const resolvedDismissLabel = dismissAccessibilityLabel ?? t("common.close");
  const accentColor =
    variant === "success"
      ? theme.colors.success
      : variant === "error"
        ? theme.colors.danger
        : variant === "warning"
          ? theme.colors.warning
          : theme.colors.primary;

  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      transparent
      visible={visible}
    >
      <View
        accessibilityLiveRegion="assertive"
        accessibilityRole="alert"
        accessibilityViewIsModal
        style={styles.overlay}
      >
        <Pressable
          accessibilityLabel={resolvedDismissLabel}
          accessibilityRole="button"
          onPress={onClose}
          style={styles.backdrop}
        />

        <View style={[styles.card, isDesktop && styles.cardDesktop]}>
          <ScrollView
            bounces={false}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
            style={styles.bodyScroll}
          >
            <View
              style={[
                styles.iconCircle,
                {
                  backgroundColor: `${accentColor}18`,
                  borderColor: `${accentColor}40`,
                },
              ]}
            >
              {variant === "success" ? (
                <CheckCircle2 color={accentColor} size={26} />
              ) : variant === "error" ? (
                <CircleX color={accentColor} size={26} />
              ) : variant === "warning" ? (
                <TriangleAlert color={accentColor} size={26} />
              ) : (
                <Info color={accentColor} size={26} />
              )}
            </View>

            <Text style={styles.title}>{title}</Text>
            <Text style={styles.message}>{message}</Text>
          </ScrollView>

          <Pressable
            accessibilityLabel={resolvedButtonLabel}
            accessibilityRole="button"
            onPress={onClose}
            style={[styles.confirmButton, { backgroundColor: accentColor }]}
          >
            <Text style={styles.confirmButtonText}>{resolvedButtonLabel}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    overlay: {
      alignItems: "center",
      backgroundColor: theme.colors.overlay,
      flex: 1,
      justifyContent: "center",
      padding: theme.spacing.lg,
    },
    backdrop: {
      bottom: 0,
      left: 0,
      position: "absolute",
      right: 0,
      top: 0,
    },
    card: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      maxHeight: "90%",
      maxWidth: 420,
      paddingBottom: theme.spacing.lg,
      paddingHorizontal: theme.spacing.xl,
      paddingTop: theme.spacing.xl,
      width: "100%",
      ...theme.shadows.modal,
    },
    cardDesktop: { maxWidth: 440 },
    bodyScroll: {
      flexGrow: 0,
      flexShrink: 1,
    },
    bodyContent: {
      paddingBottom: theme.spacing.xl,
    },
    iconCircle: {
      alignItems: "center",
      alignSelf: "center",
      borderRadius: 999,
      borderWidth: 1,
      height: 56,
      justifyContent: "center",
      marginBottom: theme.spacing.md,
      width: 56,
    },
    title: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.lg,
      fontWeight: theme.typography.fontWeight.bold,
      marginBottom: theme.spacing.sm,
      textAlign: "center",
    },
    message: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      lineHeight: theme.typography.lineHeight.sm,
      textAlign: "center",
    },
    confirmButton: {
      alignItems: "center",
      borderRadius: theme.borderRadius.medium,
      justifyContent: "center",
      minHeight: 46,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    confirmButtonText: {
      color: theme.colors.onPrimary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.bold,
    },
  });
}
