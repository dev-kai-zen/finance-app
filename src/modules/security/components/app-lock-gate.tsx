import { useCallback, useState, type PropsWithChildren } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ShieldAlert } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";
import {
  AppLockActionsContext,
  AppLockStateContext,
  useAppLockController,
} from "../hooks/use-app-lock";
import { ForgotPasswordModal } from "./forgot-password-modal";
import { LockScreen } from "./lock-screen";

function SecureStorageRecoveryScreen({
  onRetry,
}: {
  onRetry: () => Promise<boolean>;
}) {
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const [retrying, setRetrying] = useState(false);
  const [recoveryModalVisible, setRecoveryModalVisible] = useState(false);

  const handleRetry = useCallback(async () => {
    if (retrying) return;
    setRetrying(true);
    try {
      await onRetry();
    } finally {
      setRetrying(false);
    }
  }, [onRetry, retrying]);

  return (
    <View
      style={[
        styles.recoveryContainer,
        {
          paddingTop: insets.top + theme.spacing.xl,
          paddingBottom: insets.bottom + theme.spacing.xl,
        },
      ]}
    >
      <ScrollView
        contentContainerStyle={styles.recoveryScrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.recoveryCard}>
          <View style={styles.recoveryIconCircle}>
            <ShieldAlert color={theme.colors.danger} size={36} />
          </View>
          <Text style={styles.recoveryTitle}>
            {t("security.storageErrorTitle")}
          </Text>
          <Text
            accessibilityLiveRegion="assertive"
            accessibilityRole="alert"
            style={styles.recoveryDescription}
          >
            {t("security.storageErrorDescription")}
          </Text>

          <Pressable
            accessibilityLabel={t("common.retry")}
            accessibilityRole="button"
            disabled={retrying}
            onPress={() => {
              void handleRetry();
            }}
            style={({ pressed }) => [
              styles.retryButton,
              pressed && styles.buttonPressed,
              retrying && styles.buttonDisabled,
            ]}
          >
            {retrying ? (
              <ActivityIndicator color={theme.colors.background} size="small" />
            ) : (
              <Text style={styles.retryButtonText}>{t("common.retry")}</Text>
            )}
          </Pressable>

          <Pressable
            accessibilityLabel={t("security.emergencyResetTitle")}
            accessibilityRole="button"
            disabled={retrying}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            onPress={() => setRecoveryModalVisible(true)}
            style={({ pressed }) => [
              styles.emergencyLinkButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.emergencyLinkText}>
              {t("security.emergencyResetTitle")}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {recoveryModalVisible ? (
        <ForgotPasswordModal
          biometricLabel=""
          canUseBiometrics={false}
          onClose={() => setRecoveryModalVisible(false)}
          onUnlockSuccess={() => setRecoveryModalVisible(false)}
          visible={recoveryModalVisible}
        />
      ) : null}
    </View>
  );
}

export function AppLockGate({ children }: PropsWithChildren) {
  const { state, actions } = useAppLockController();
  const { isLocked, isReady, storageError } = state;
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);

  // If initial security status is still resolving, hold screen background
  if (!isReady) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: theme.colors.background },
        ]}
      />
    );
  }

  return (
    <AppLockActionsContext.Provider value={actions}>
      <AppLockStateContext.Provider value={state}>
        <View style={styles.container}>
          {children}
          {isLocked && (
            <Modal
              animationType="fade"
              hardwareAccelerated
              onRequestClose={() => {
                // Block hardware/gesture back button from dismissing the lock screen
              }}
              presentationStyle="fullScreen"
              statusBarTranslucent
              transparent={false}
              visible={isLocked}
            >
              <View
                style={[
                  styles.container,
                  styles.overlay,
                  { backgroundColor: theme.colors.background },
                ]}
              >
                {storageError ? (
                  <SecureStorageRecoveryScreen
                    onRetry={actions.retryStorageCheck}
                  />
                ) : (
                  <LockScreen />
                )}
              </View>
            </Modal>
          )}
        </View>
      </AppLockStateContext.Provider>
    </AppLockActionsContext.Provider>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    container: {
      flex: 1,
    },
    overlay: {
      zIndex: 99999,
      elevation: 99999,
    },
    recoveryContainer: {
      backgroundColor: theme.colors.background,
      flex: 1,
      paddingHorizontal: theme.spacing.xl,
    },
    recoveryScrollContent: {
      flexGrow: 1,
      justifyContent: "center",
    },
    recoveryCard: {
      alignItems: "center",
      alignSelf: "center",
      gap: theme.spacing.md,
      maxWidth: 400,
      width: "100%",
    },
    recoveryIconCircle: {
      alignItems: "center",
      backgroundColor: `${theme.colors.danger}15`,
      borderRadius: theme.borderRadius.round,
      height: 76,
      justifyContent: "center",
      marginBottom: theme.spacing.xs,
      width: 76,
    },
    recoveryTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.xl,
      fontWeight: theme.typography.fontWeight.bold,
      textAlign: "center",
    },
    recoveryDescription: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      lineHeight: theme.typography.lineHeight.sm,
      textAlign: "center",
    },
    retryButton: {
      alignItems: "center",
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.large,
      justifyContent: "center",
      marginTop: theme.spacing.sm,
      minHeight: 48,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      width: "100%",
    },
    retryButtonText: {
      color: theme.colors.background,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.bold,
      textAlign: "center",
    },
    emergencyLinkButton: {
      alignItems: "center",
      justifyContent: "center",
      minHeight: 44,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
    },
    emergencyLinkText: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
      textAlign: "center",
    },
    buttonPressed: {
      opacity: 0.85,
    },
    buttonDisabled: {
      opacity: 0.6,
    },
  });
}
