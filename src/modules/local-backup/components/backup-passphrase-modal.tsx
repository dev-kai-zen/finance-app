import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AlertCircle, Check, KeyRound, ShieldOff, X } from "lucide-react-native";

import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";
import { validateBackupPassphrase } from "@/modules/local-backup/utils/backup-format";

interface BackupPassphraseModalProps {
  visible: boolean;
  mode: "create" | "restore";
  pending: boolean;
  onCancel: () => void;
  onSubmit: (passphrase: string | null) => Promise<boolean>;
}

export function BackupPassphraseModal(props: BackupPassphraseModalProps) {
  if (!props.visible) return null;
  return <BackupPassphraseModalContent {...props} />;
}

function BackupPassphraseModalContent({
  mode,
  pending,
  onCancel,
  onSubmit,
}: BackupPassphraseModalProps) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const insets = useSafeAreaInsets();
  const [passphrase, setPassphrase] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [protection, setProtection] = useState<"password" | "none">("none");
  const [error, setError] = useState<string | null>(null);
  const submittingRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      submittingRef.current = false;
    };
  }, []);

  const handleCancel = () => {
    if (pending || submittingRef.current) return;
    Keyboard.dismiss();
    onCancel();
  };

  const handleSubmit = async () => {
    if (pending || submittingRef.current) return;

    if (mode === "create" && protection === "none") {
      Keyboard.dismiss();
      setError(null);
      submittingRef.current = true;
      try {
        const succeeded = await onSubmit(null);
        if (succeeded && mountedRef.current) onCancel();
      } finally {
        submittingRef.current = false;
      }
      return;
    }

    const validationError = validateBackupPassphrase(passphrase);
    if (validationError) {
      if (passphrase.length < 12) {
        setError(t("localBackup.passphrase.errorTooShort"));
      } else if (passphrase.length > 128) {
        setError(t("localBackup.passphrase.errorTooLong"));
      } else {
        setError(validationError);
      }
      return;
    }
    if (mode === "create" && passphrase !== confirmation) {
      setError(t("localBackup.passphrase.errorMismatch"));
      return;
    }

    Keyboard.dismiss();
    setError(null);
    submittingRef.current = true;
    try {
      const succeeded = await onSubmit(passphrase);
      if (succeeded && mountedRef.current) onCancel();
    } finally {
      submittingRef.current = false;
    }
  };

  return (
    <>
      <Modal
        animationType="fade"
        onRequestClose={handleCancel}
        transparent
        visible
      >
        <KeyboardAvoidingView
          behavior={process.env.EXPO_OS === "ios" ? "padding" : "height"}
          style={[
            styles.overlay,
            {
              paddingTop: Math.max(insets.top, theme.spacing.lg),
              paddingBottom: Math.max(insets.bottom, theme.spacing.lg),
              paddingLeft: Math.max(insets.left, theme.spacing.lg),
              paddingRight: Math.max(insets.right, theme.spacing.lg),
            },
          ]}
        >
          <Pressable
            accessibilityLabel={t("localBackup.passphrase.dismissAccessibility")}
            accessibilityRole="button"
            accessibilityState={{ disabled: pending }}
            disabled={pending}
            onPress={handleCancel}
            style={styles.backdrop}
          />

          <View style={styles.card}>
            <View style={styles.header}>
              <View style={styles.titleRow}>
                <View style={styles.iconCircle}>
                  <KeyRound color={theme.colors.primary} size={20} />
                </View>
                <View style={styles.titleCopy}>
                  <Text style={styles.title}>
                    {mode === "create"
                      ? t("localBackup.passphrase.createTitle")
                      : t("localBackup.passphrase.restoreTitle")}
                  </Text>
                  <Text style={styles.subtitle}>
                    {mode === "create"
                      ? t("localBackup.passphrase.createSubtitle")
                      : t("localBackup.passphrase.restoreSubtitle")}
                  </Text>
                </View>
              </View>
              <Pressable
                accessibilityLabel={t("localBackup.passphrase.closeAccessibility")}
                accessibilityRole="button"
                accessibilityState={{ disabled: pending }}
                disabled={pending}
                hitSlop={8}
                onPress={handleCancel}
                style={({ pressed }) => [
                  styles.closeButton,
                  pressed && styles.disabled,
                ]}
              >
                <X color={theme.colors.textMuted} size={20} />
              </Pressable>
            </View>

            <ScrollView
              bounces={false}
              contentContainerStyle={styles.bodyContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator
              style={styles.bodyScroll}
            >
              {mode === "create" ? (
                <View style={styles.protectionChoices}>
                  <ProtectionChoice
                    description={t("localBackup.passphrase.noPasswordDescription")}
                    disabled={pending}
                    icon="none"
                    label={t("localBackup.passphrase.noPasswordLabel")}
                    onPress={() => {
                      setProtection("none");
                      setError(null);
                    }}
                    selected={protection === "none"}
                  />
                  <ProtectionChoice
                    description={t("localBackup.passphrase.usePasswordDescription")}
                    disabled={pending}
                    icon="password"
                    label={t("localBackup.passphrase.usePasswordLabel")}
                    onPress={() => {
                      setProtection("password");
                      setError(null);
                    }}
                    selected={protection === "password"}
                  />
                </View>
              ) : null}

              {mode === "restore" || protection === "password" ? (
                <TextInput
                  accessibilityLabel={t("localBackup.passphrase.passwordAccessibility")}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!pending}
                  onChangeText={(next) => {
                    setPassphrase(next);
                    if (error) setError(null);
                  }}
                  onSubmitEditing={mode === "restore" ? handleSubmit : undefined}
                  placeholder={t("localBackup.passphrase.passwordPlaceholder")}
                  placeholderTextColor={theme.colors.textMuted}
                  returnKeyType={mode === "restore" ? "done" : "next"}
                  secureTextEntry
                  style={styles.input}
                  value={passphrase}
                />
              ) : null}

              {mode === "create" && protection === "password" ? (
                <TextInput
                  accessibilityLabel={t("localBackup.passphrase.confirmAccessibility")}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!pending}
                  onChangeText={(next) => {
                    setConfirmation(next);
                    if (error) setError(null);
                  }}
                  onSubmitEditing={handleSubmit}
                  placeholder={t("localBackup.passphrase.confirmPlaceholder")}
                  placeholderTextColor={theme.colors.textMuted}
                  returnKeyType="done"
                  secureTextEntry
                  style={styles.input}
                  value={confirmation}
                />
              ) : null}

              {error ? (
                <View
                  accessibilityLiveRegion="polite"
                  accessibilityRole="alert"
                  style={styles.errorBanner}
                >
                  <AlertCircle color={theme.colors.danger} size={16} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <Text style={styles.warning}>
                {mode === "create" && protection === "none"
                  ? t("localBackup.passphrase.warningUnencrypted")
                  : t("localBackup.passphrase.warningPassword")}
              </Text>
            </ScrollView>

            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: pending }}
                disabled={pending}
                onPress={handleCancel}
                style={[styles.button, styles.cancelButton]}
              >
                <Text style={styles.cancelText}>
                  {t("localBackup.passphrase.cancel")}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: pending }}
                disabled={pending}
                onPress={handleSubmit}
                style={[styles.button, styles.submitButton, pending && styles.disabled]}
              >
                {pending ? (
                  <ActivityIndicator color={theme.colors.onPrimary} size="small" />
                ) : (
                  <Text style={styles.submitText}>
                    {mode === "create"
                      ? t("localBackup.passphrase.createAction")
                      : t("localBackup.passphrase.restoreAction")}
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

function ProtectionChoice({
  description,
  disabled,
  icon,
  label,
  onPress,
  selected,
}: {
  description: string;
  disabled: boolean;
  icon: "password" | "none";
  label: string;
  onPress: () => void;
  selected: boolean;
}) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const Icon = icon === "password" ? KeyRound : ShieldOff;

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.protectionChoice,
        selected && styles.protectionChoiceSelected,
        disabled && styles.disabled,
      ]}
    >
      <Icon
        color={selected ? theme.colors.primary : theme.colors.textMuted}
        size={19}
      />
      <View style={styles.protectionCopy}>
        <Text style={styles.protectionLabel}>{label}</Text>
        <Text style={styles.protectionDescription}>{description}</Text>
      </View>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected ? <Check color={theme.colors.onPrimary} size={13} /> : null}
      </View>
    </Pressable>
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
      gap: theme.spacing.md,
      maxHeight: "100%",
      maxWidth: 440,
      overflow: "hidden",
      padding: theme.spacing.xl,
      width: "100%",
      ...theme.shadows.modal,
    },
    bodyScroll: {
      flexGrow: 0,
      flexShrink: 1,
    },
    bodyContent: {
      gap: theme.spacing.md,
    },
    header: {
      alignItems: "flex-start",
      flexDirection: "row",
      gap: theme.spacing.md,
      justifyContent: "space-between",
    },
    closeButton: {
      alignItems: "center",
      justifyContent: "center",
      marginRight: -theme.spacing.xs,
      marginTop: -theme.spacing.xs,
      minHeight: 44,
      minWidth: 44,
    },
    titleRow: {
      alignItems: "center",
      flex: 1,
      flexDirection: "row",
      gap: theme.spacing.md,
      minWidth: 0,
    },
    iconCircle: {
      alignItems: "center",
      backgroundColor: `${theme.colors.primary}18`,
      borderRadius: 999,
      height: 42,
      justifyContent: "center",
      width: 42,
    },
    titleCopy: {
      flex: 1,
      gap: 2,
      minWidth: 0,
    },
    title: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.bold,
    },
    subtitle: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.xs,
      lineHeight: theme.typography.lineHeight.xs,
    },
    input: {
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.base,
      minHeight: 48,
      paddingHorizontal: theme.spacing.md,
    },
    protectionChoices: {
      gap: theme.spacing.sm,
    },
    protectionChoice: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flexDirection: "row",
      gap: theme.spacing.md,
      minHeight: 68,
      padding: theme.spacing.md,
    },
    protectionChoiceSelected: {
      backgroundColor: `${theme.colors.primary}10`,
      borderColor: theme.colors.primary,
    },
    protectionCopy: {
      flex: 1,
      gap: 2,
      minWidth: 0,
    },
    protectionLabel: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    protectionDescription: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      lineHeight: theme.typography.lineHeight.xs,
    },
    radio: {
      alignItems: "center",
      borderColor: theme.colors.border,
      borderRadius: 999,
      borderWidth: 1,
      height: 22,
      justifyContent: "center",
      width: 22,
    },
    radioSelected: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    errorBanner: {
      alignItems: "flex-start",
      backgroundColor: `${theme.colors.danger}12`,
      borderColor: `${theme.colors.danger}35`,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flexDirection: "row",
      gap: theme.spacing.sm,
      padding: theme.spacing.sm,
    },
    errorText: {
      color: theme.colors.danger,
      flex: 1,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
      lineHeight: theme.typography.lineHeight.xs,
    },
    warning: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
    },
    actions: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      paddingTop: theme.spacing.xs,
    },
    button: {
      alignItems: "center",
      borderRadius: theme.borderRadius.medium,
      flexGrow: 1,
      justifyContent: "center",
      minHeight: 46,
      minWidth: 110,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    cancelButton: {
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderWidth: 1,
    },
    submitButton: {
      backgroundColor: theme.colors.primary,
    },
    cancelText: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    submitText: {
      color: theme.colors.onPrimary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.bold,
    },
    disabled: {
      opacity: 0.6,
    },
  });
}
