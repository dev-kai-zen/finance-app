import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { AlertTriangle, ArrowDownAZ, RotateCcw, Trash2 } from "lucide-react-native";
import { isTabletOrDesktop } from "@/constants/layout";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";

export type ConfirmModalVariant = "destructive" | "restore" | "primary";

export interface ConfirmModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: ConfirmModalVariant;
  pending?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal(props: ConfirmModalProps) {
  if (!props.visible) return null;
  return <ConfirmModalContent {...props} />;
}

function ConfirmModalContent({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel,
  variant = "destructive",
  pending = false,
  error,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const { width, fontScale } = useWindowDimensions();
  const safeFontScale = fontScale || 1;
  const isDesktop = isTabletOrDesktop(width);
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const resolvedCancelLabel = cancelLabel ?? t("common.cancel");
  const stackActions =
    safeFontScale >= 1.3 ||
    width < 360 ||
    confirmLabel.length > 18 ||
    resolvedCancelLabel.length > 18;

  const iconColor =
    variant === "restore"
      ? theme.colors.success
      : variant === "primary"
        ? theme.colors.primary
        : theme.colors.danger;
  const iconBg =
    variant === "restore"
      ? `${theme.colors.success}18`
      : variant === "primary"
        ? `${theme.colors.primary}18`
        : `${theme.colors.danger}18`;
  const iconBorder =
    variant === "restore"
      ? `${theme.colors.success}40`
      : variant === "primary"
        ? `${theme.colors.primary}40`
        : `${theme.colors.danger}40`;

  return (
    <Modal
      animationType="fade"
      onRequestClose={() => {
        if (!pending) onCancel();
      }}
      transparent
      visible={visible}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityLabel={t("common.close")}
          accessibilityRole="button"
          disabled={pending}
          onPress={onCancel}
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
                { backgroundColor: iconBg, borderColor: iconBorder },
              ]}
            >
              {variant === "restore" ? (
                <RotateCcw color={iconColor} size={24} />
              ) : variant === "primary" ? (
                <ArrowDownAZ color={iconColor} size={24} />
              ) : (
                <Trash2 color={iconColor} size={24} />
              )}
            </View>

            <Text style={styles.title}>{title}</Text>
            <Text style={styles.message}>{message}</Text>

            {error ? (
              <View style={styles.errorBanner}>
                <AlertTriangle color={theme.colors.danger} size={14} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}
          </ScrollView>

          <View style={[styles.actions, stackActions && styles.actionsStacked]}>
            <Pressable
              accessibilityLabel={resolvedCancelLabel}
              accessibilityRole="button"
              disabled={pending}
              onPress={onCancel}
              style={[
                styles.cancelBtn,
                stackActions ? styles.btnStacked : styles.btnRow,
                pending && styles.btnDisabled,
              ]}
            >
              <Text style={styles.cancelBtnText}>{resolvedCancelLabel}</Text>
            </Pressable>

            <Pressable
              accessibilityLabel={confirmLabel}
              accessibilityRole="button"
              disabled={pending}
              onPress={onConfirm}
              style={[
                styles.confirmBtn,
                stackActions ? styles.btnStacked : styles.btnRow,
                variant === "restore"
                  ? styles.confirmBtnRestore
                  : variant === "primary"
                    ? styles.confirmBtnPrimary
                    : styles.confirmBtnDestructive,
                pending && styles.btnDisabled,
              ]}
            >
              {pending ? (
                <ActivityIndicator color={theme.colors.onPrimary} size="small" />
              ) : (
                <>
                  {variant === "destructive" ? (
                    <AlertTriangle color={theme.colors.onPrimary} size={16} />
                  ) : null}
                  <Text style={styles.confirmBtnText}>{confirmLabel}</Text>
                </>
              )}
            </Pressable>
          </View>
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
      paddingHorizontal: theme.spacing.xl,
      paddingTop: theme.spacing.xl,
      paddingBottom: theme.spacing.lg,
      width: "100%",
      ...theme.shadows.modal,
    },
    cardDesktop: {
      maxWidth: 440,
    },
    bodyScroll: {
      flexGrow: 0,
      flexShrink: 1,
    },
    bodyContent: {
      paddingBottom: theme.spacing.lg,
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
      marginBottom: theme.spacing.sm,
      textAlign: "center",
    },
    actions: {
      flexDirection: "row",
      gap: theme.spacing.sm,
      paddingTop: theme.spacing.xs,
    },
    actionsStacked: {
      flexDirection: "column-reverse",
    },
    btnRow: {
      flex: 1,
      minWidth: 0,
    },
    btnStacked: {
      width: "100%",
    },
    errorBanner: {
      alignItems: "center",
      backgroundColor: `${theme.colors.danger}15`,
      borderColor: `${theme.colors.danger}35`,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flexDirection: "row",
      gap: theme.spacing.xs,
      marginTop: theme.spacing.sm,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
    },
    errorText: {
      color: theme.colors.danger,
      flex: 1,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.medium,
      textAlign: "center",
    },
    cancelBtn: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      justifyContent: "center",
      minHeight: 46,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    cancelBtnText: {
      color: theme.colors.textPrimary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
      textAlign: "center",
    },
    confirmBtn: {
      alignItems: "center",
      borderRadius: theme.borderRadius.medium,
      flexDirection: "row",
      gap: theme.spacing.xs,
      justifyContent: "center",
      minHeight: 46,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    confirmBtnDestructive: {
      backgroundColor: theme.colors.danger,
    },
    confirmBtnRestore: {
      backgroundColor: theme.colors.success,
    },
    confirmBtnPrimary: {
      backgroundColor: theme.colors.primary,
    },
    confirmBtnText: {
      color: theme.colors.onPrimary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.bold,
      textAlign: "center",
    },
    btnDisabled: {
      opacity: 0.6,
    },
  });
}
