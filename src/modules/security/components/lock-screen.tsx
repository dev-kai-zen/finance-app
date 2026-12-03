import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { Eye, EyeOff, Fingerprint, Lock, ShieldCheck } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";
import { useAppLock } from "../hooks/use-app-lock";
import { getPasswordLockoutStatus } from "../services/security-state.service";
import {
  resolveBiometricErrorKey,
  resolveBiometricLabelKey,
  resolveSecurityErrorKey,
} from "../utils/security-localization";
import { ForgotPasswordModal } from "./forgot-password-modal";

const ICON_HIT_SLOP = { top: 12, bottom: 12, left: 12, right: 12 } as const;

export function LockScreen() {
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();

  const {
    config,
    biometrics,
    unlockWithPassword,
    unlockWithBiometrics,
  } = useAppLock();

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [biometricBusy, setBiometricBusy] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [forgotPasswordVisible, setForgotPasswordVisible] = useState(false);

  const isMountedRef = useRef(true);
  const submittingRef = useRef(false);
  const biometricInFlightRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    void getPasswordLockoutStatus().then((status) => {
      if (isMountedRef.current && status.retryAfterSeconds > 0) {
        setLockoutSeconds(status.retryAfterSeconds);
      }
    });
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockoutSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => {
      clearInterval(timer);
    };
  }, [lockoutSeconds > 0]);

  const localizedBiometricLabel = t(resolveBiometricLabelKey(biometrics));

  // Automatically trigger biometric unlock when lock screen appears
  useEffect(() => {
    let active = true;

    async function promptBiometrics() {
      if (
        biometricInFlightRef.current ||
        !config.isBiometricsEnabled ||
        !biometrics.hasHardware ||
        !biometrics.isEnrolled
      ) {
        return;
      }

      biometricInFlightRef.current = true;
      setBiometricBusy(true);
      try {
        const result = await unlockWithBiometrics({
          promptMessage: t("security.unlockPromptTitle"),
          fallbackLabel: t("security.usePasswordFallback"),
          cancelLabel: t("common.cancel"),
        });
        if (!active || !isMountedRef.current) return;
        if (!result.success) {
          setErrorMessage(
            t(resolveBiometricErrorKey(result.errorCode, result.error)),
          );
        }
      } finally {
        biometricInFlightRef.current = false;
        if (isMountedRef.current) {
          setBiometricBusy(false);
        }
      }
    }

    // Small delay to allow layout to settle
    const timer = setTimeout(() => {
      void promptBiometrics();
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [
    config.isBiometricsEnabled,
    biometrics.hasHardware,
    biometrics.isEnrolled,
    unlockWithBiometrics,
    t,
  ]);

  const handlePasswordSubmit = async () => {
    if (submittingRef.current || lockoutSeconds > 0) return;
    if (!password) {
      setErrorMessage(t("security.enterPassword"));
      return;
    }

    Keyboard.dismiss();
    submittingRef.current = true;
    setSubmitting(true);
    setErrorMessage(null);

    try {
      const result = await unlockWithPassword(password);
      if (!isMountedRef.current) return;
      if (!result.success) {
        if (
          result.errorCode === "too_many_attempts" &&
          result.retryAfterSeconds
        ) {
          setLockoutSeconds(result.retryAfterSeconds);
          setErrorMessage(null);
        } else {
          setErrorMessage(
            t(
              resolveSecurityErrorKey(
                result.errorCode,
                "security.incorrectPassword",
              ),
            ),
          );
        }
      }
    } finally {
      submittingRef.current = false;
      if (isMountedRef.current) {
        setSubmitting(false);
      }
    }
  };

  const handleBiometricPress = async () => {
    if (biometricInFlightRef.current || submittingRef.current) return;
    Keyboard.dismiss();
    biometricInFlightRef.current = true;
    setBiometricBusy(true);
    setErrorMessage(null);

    try {
      const result = await unlockWithBiometrics({
        promptMessage: t("security.unlockPromptTitle"),
        fallbackLabel: t("security.usePasswordFallback"),
        cancelLabel: t("common.cancel"),
      });
      if (!isMountedRef.current) return;
      if (!result.success) {
        setErrorMessage(
          t(resolveBiometricErrorKey(result.errorCode, result.error)),
        );
      }
    } finally {
      biometricInFlightRef.current = false;
      if (isMountedRef.current) {
        setBiometricBusy(false);
      }
    }
  };

  const canUseBiometrics =
    config.isBiometricsEnabled &&
    biometrics.hasHardware &&
    biometrics.isEnrolled;

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + theme.spacing.xl,
          paddingBottom: insets.bottom + theme.spacing.xl,
        },
      ]}
    >
      <KeyboardAvoidingView behavior="padding" style={styles.keyboardAvoid}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <View style={styles.header}>
              <View style={styles.iconCircle}>
                <ShieldCheck color={theme.colors.primary} size={40} />
              </View>
              <Text style={styles.title}>{t("security.appLockedTitle")}</Text>
              <Text style={styles.subtitle}>
                {canUseBiometrics
                  ? t("security.enterPasswordOrBiometrics", {
                      biometric: localizedBiometricLabel,
                    })
                  : t("security.enterPasswordToUnlock")}
              </Text>
            </View>

            {canUseBiometrics ? (
              <View style={styles.biometricSection}>
                <Pressable
                  accessibilityLabel={t("security.unlockWithBiometric", {
                    biometric: localizedBiometricLabel,
                  })}
                  accessibilityRole="button"
                  disabled={biometricBusy || submitting}
                  onPress={handleBiometricPress}
                  style={({ pressed }) => [
                    styles.biometricButton,
                    pressed && styles.biometricButtonPressed,
                    (biometricBusy || submitting) &&
                      styles.unlockButtonDisabled,
                  ]}
                >
                  <Fingerprint color={theme.colors.primary} size={36} />
                  <Text style={styles.biometricButtonText}>
                    {t("security.tapToScan", {
                      biometric: localizedBiometricLabel,
                    })}
                  </Text>
                </Pressable>
              </View>
            ) : null}

            <View style={styles.form}>
              <View style={styles.inputContainer}>
                <Lock
                  color={theme.colors.textMuted}
                  size={20}
                  style={styles.inputLeftIcon}
                />
                <TextInput
                  accessibilityLabel={t("security.passwordPlaceholder")}
                  autoCapitalize="none"
                  autoCorrect={false}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  onSubmitEditing={handlePasswordSubmit}
                  placeholder={t("security.passwordPlaceholder")}
                  placeholderTextColor={theme.colors.textMuted}
                  returnKeyType="done"
                  secureTextEntry={!showPassword}
                  style={styles.input}
                  value={password}
                />
                <Pressable
                  accessibilityLabel={
                    showPassword
                      ? t("security.hidePassword")
                      : t("security.showPassword")
                  }
                  accessibilityRole="button"
                  hitSlop={ICON_HIT_SLOP}
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeButton}
                >
                  {showPassword ? (
                    <EyeOff color={theme.colors.textMuted} size={20} />
                  ) : (
                    <Eye color={theme.colors.textMuted} size={20} />
                  )}
                </Pressable>
              </View>

              {lockoutSeconds > 0 ? (
                <Text
                  accessibilityLiveRegion="assertive"
                  accessibilityRole="alert"
                  style={styles.errorText}
                >
                  {t("security.tooManyAttempts", { seconds: lockoutSeconds })}
                </Text>
              ) : errorMessage ? (
                <Text
                  accessibilityLiveRegion="assertive"
                  accessibilityRole="alert"
                  style={styles.errorText}
                >
                  {errorMessage}
                </Text>
              ) : null}

              <Pressable
                accessibilityLabel={t("security.unlockButton")}
                accessibilityRole="button"
                disabled={submitting || lockoutSeconds > 0}
                onPress={handlePasswordSubmit}
                style={({ pressed }) => [
                  styles.unlockButton,
                  pressed && styles.unlockButtonPressed,
                  (submitting || lockoutSeconds > 0) &&
                    styles.unlockButtonDisabled,
                ]}
              >
                {submitting ? (
                  <ActivityIndicator
                    color={theme.colors.background}
                    size="small"
                  />
                ) : (
                  <Text style={styles.unlockButtonText}>
                    {t("security.unlockButton")}
                  </Text>
                )}
              </Pressable>

              <Pressable
                accessibilityLabel={t("security.forgotPassword")}
                accessibilityRole="button"
                hitSlop={ICON_HIT_SLOP}
                onPress={() => {
                  Keyboard.dismiss();
                  setErrorMessage(null);
                  setForgotPasswordVisible(true);
                }}
                style={({ pressed }) => [
                  styles.forgotPasswordButton,
                  pressed && styles.forgotPasswordButtonPressed,
                ]}
              >
                <Text style={styles.forgotPasswordText}>
                  {t("security.forgotPassword")}
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ForgotPasswordModal
        biometricLabel={localizedBiometricLabel}
        canUseBiometrics={canUseBiometrics}
        onClose={() => setForgotPasswordVisible(false)}
        onUnlockSuccess={() => {
          setPassword("");
          setErrorMessage(null);
        }}
        visible={forgotPasswordVisible}
      />
    </View>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    container: {
      backgroundColor: theme.colors.background,
      flex: 1,
      paddingHorizontal: theme.spacing.xl,
    },
    keyboardAvoid: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: "center",
    },
    content: {
      gap: theme.spacing.xxl,
      maxWidth: 400,
      width: "100%",
      alignSelf: "center",
    },
    header: {
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    iconCircle: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.round,
      height: 80,
      justifyContent: "center",
      width: 80,
      marginBottom: theme.spacing.sm,
    },
    title: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.xl,
      fontWeight: theme.typography.fontWeight.bold,
      textAlign: "center",
    },
    subtitle: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      textAlign: "center",
      paddingHorizontal: theme.spacing.md,
      lineHeight: theme.typography.lineHeight.sm,
    },
    biometricSection: {
      alignItems: "center",
    },
    biometricButton: {
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      gap: theme.spacing.xs,
      justifyContent: "center",
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      width: "100%",
      ...theme.shadows.card,
    },
    biometricButtonPressed: {
      backgroundColor: theme.colors.surfaceMuted,
    },
    biometricButtonText: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
      textAlign: "center",
    },
    form: {
      gap: theme.spacing.md,
    },
    inputContainer: {
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      flexDirection: "row",
      minHeight: 52,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
    },
    inputLeftIcon: {
      marginRight: theme.spacing.sm,
    },
    input: {
      color: theme.colors.textPrimary,
      flex: 1,
      fontSize: theme.typography.fontSize.base,
      minHeight: 44,
      minWidth: 0,
      paddingVertical: theme.spacing.xs,
    },
    eyeButton: {
      alignItems: "center",
      justifyContent: "center",
      marginRight: -theme.spacing.xs,
      minHeight: 44,
      minWidth: 44,
    },
    errorText: {
      color: theme.colors.danger,
      fontSize: theme.typography.fontSize.xs,
      textAlign: "center",
    },
    unlockButton: {
      alignItems: "center",
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.large,
      justifyContent: "center",
      minHeight: 50,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
    },
    unlockButtonPressed: {
      opacity: 0.85,
    },
    unlockButtonDisabled: {
      opacity: 0.6,
    },
    unlockButtonText: {
      color: theme.colors.background,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.bold,
      textAlign: "center",
    },
    forgotPasswordButton: {
      alignItems: "center",
      alignSelf: "center",
      justifyContent: "center",
      marginTop: theme.spacing.xs,
      minHeight: 44,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
    },
    forgotPasswordButtonPressed: {
      opacity: 0.7,
    },
    forgotPasswordText: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
      textAlign: "center",
    },
  });
}
