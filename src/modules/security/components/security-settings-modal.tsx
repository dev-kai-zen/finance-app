import { useState } from "react";
import {
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  ChevronRight,
  Crown,
  Fingerprint,
  KeyRound,
  ShieldCheck,
  X,
} from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HelpIconButton, InfoModal } from "@/components";
import { ThemedSwitch } from "@/components/themed-switch";
import type { AppTheme } from "@/constants/theme";
import { useRegisterActiveModal } from "@/hooks/use-active-modal-tracker";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";
import { ProFeatureModal, useProStatus } from "@/modules/pro";
import { useSecuritySettings } from "../hooks/use-security-settings";
import { resolveBiometricLabelKey } from "../utils/security-localization";
import {
  PasswordFormModal,
  type PasswordModalMode,
} from "./password-form-modal";

const ICON_HIT_SLOP = { top: 12, bottom: 12, left: 12, right: 12 } as const;

export interface SecuritySettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

export function SecuritySettingsModal(props: SecuritySettingsModalProps) {
  if (!props.visible) return null;
  return <SecuritySettingsModalContent {...props} />;
}

function SecuritySettingsModalContent({
  visible,
  onClose,
}: SecuritySettingsModalProps) {
  useRegisterActiveModal(visible);
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();

  const {
    config,
    biometrics,
    busy,
    error,
    clearError,
    savePassword,
    deletePassword,
    deletePasswordViaBiometrics,
    toggleBiometrics,
  } = useSecuritySettings();

  const { isPro } = useProStatus();
  const [proModalVisible, setProModalVisible] = useState(false);
  const [proMeta, setProMeta] = useState<{
    title: string;
    description: string;
  } | null>(null);

  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [passwordModalMode, setPasswordModalMode] =
    useState<PasswordModalMode>("set");
  const [pendingBiometricEnable, setPendingBiometricEnable] = useState(false);
  const [infoModalVisible, setInfoModalVisible] = useState(false);

  const openPasswordModal = (
    mode: PasswordModalMode,
    options?: { enableBiometricsAfter?: boolean },
  ) => {
    if (mode === "set" && !isPro) {
      setProMeta({
        title: t("pro.locked.securityTitle"),
        description: t("pro.locked.securityDesc"),
      });
      setProModalVisible(true);
      return;
    }
    clearError();
    setPendingBiometricEnable(options?.enableBiometricsAfter ?? false);
    setPasswordModalMode(mode);
    setPasswordModalVisible(true);
  };

  const localizedBiometricLabel = t(resolveBiometricLabelKey(biometrics));

  const handlePasswordSubmit = async (data: {
    currentPassword?: string;
    newPassword?: string;
    biometricsVerified?: boolean;
  }) => {
    if (passwordModalMode === "remove") {
      if (data.biometricsVerified) {
        return await deletePasswordViaBiometrics({
          promptMessage: t("security.verifyBiometricToRemove", {
            biometric: localizedBiometricLabel,
          }),
          fallbackLabel: t("security.usePasswordFallback"),
          cancelLabel: t("common.cancel"),
        });
      }
      if (data.currentPassword) {
        return await deletePassword(data.currentPassword);
      }
    }
    if (data.newPassword) {
      const saved = await savePassword(
        data.newPassword,
        data.currentPassword,
        data.biometricsVerified
          ? { skipCurrentPasswordVerification: true }
          : undefined,
      );
      if (saved && passwordModalMode === "set" && pendingBiometricEnable) {
        setPendingBiometricEnable(false);
        await toggleBiometrics(true, {
          promptMessage: t("security.verifyBiometricToEnable", {
            biometric: localizedBiometricLabel,
          }),
          fallbackLabel: t("security.usePasswordFallback"),
          cancelLabel: t("common.cancel"),
        });
      }
      return saved;
    }
    return false;
  };

  const handleToggleBiometrics = async (value: boolean) => {
    clearError();
    if (value && !isPro) {
      setProMeta({
        title: t("pro.locked.securityTitle"),
        description: t("pro.locked.securityDesc"),
      });
      setProModalVisible(true);
      return;
    }
    if (value && !config.isPasswordSet) {
      openPasswordModal("set", { enableBiometricsAfter: true });
      return;
    }
    await toggleBiometrics(
      value,
      value
        ? {
            promptMessage: t("security.verifyBiometricToEnable", {
              biometric: localizedBiometricLabel,
            }),
            fallbackLabel: t("security.usePasswordFallback"),
            cancelLabel: t("common.cancel"),
          }
        : undefined,
    );
  };

  const isBiometricEligible =
    config.isPasswordSet &&
    biometrics.hasHardware &&
    biometrics.isEnrolled;

  const getBiometricSubtitle = () => {
    if (!biometrics.hasHardware) {
      return t("security.biometricNoHardware");
    }
    if (!biometrics.isEnrolled) {
      return t("security.biometricNotEnrolled");
    }
    if (!config.isPasswordSet) {
      return t("security.biometricRequiresPassword");
    }
    return null;
  };

  const handleClose = () => {
    Keyboard.dismiss();
    onClose();
  };

  return (
    <>
      <Modal
        animationType="slide"
        onRequestClose={handleClose}
        transparent
        visible={visible}
      >
        <View style={styles.overlay}>
          <Pressable
            accessibilityLabel={t("common.close")}
            accessibilityRole="button"
            onPress={handleClose}
            style={styles.backdrop}
          />
          <View
            style={[
              styles.modalCard,
              { paddingBottom: Math.max(insets.bottom, theme.spacing.lg) },
            ]}
          >
            <View style={styles.header}>
              <View style={styles.headerTitleRow}>
                <View style={styles.iconCircle}>
                  <ShieldCheck color={theme.colors.primary} size={22} />
                </View>
                <Text style={styles.headerTitle}>
                  {t("security.menuTitle")}
                </Text>
                <HelpIconButton
                  accessibilityLabel={t("security.securityHelpLabel")}
                  color={theme.colors.textMuted}
                  onPress={() => setInfoModalVisible(true)}
                  size={18}
                />
              </View>
              <Pressable
                accessibilityLabel={t("common.close")}
                accessibilityRole="button"
                hitSlop={ICON_HIT_SLOP}
                onPress={handleClose}
                style={styles.closeButton}
              >
                <X color={theme.colors.textMuted} size={20} />
              </Pressable>
            </View>

            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              {error ? (
                <View style={styles.errorBanner}>
                  <Text
                    accessibilityLiveRegion="assertive"
                    accessibilityRole="alert"
                    style={styles.errorBannerText}
                  >
                    {error}
                  </Text>
                </View>
              ) : null}

              {/* Password Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  {t("security.passwordSection")}
                </Text>
                <View style={styles.card}>
                  <View style={styles.row}>
                    <View style={styles.rowIconContainer}>
                      <KeyRound color={theme.colors.primary} size={20} />
                    </View>
                    <View style={styles.rowCopy}>
                      <View style={styles.titleRow}>
                        <Text style={styles.rowTitle}>
                          {t("security.appPassword")}
                        </Text>
                        {!isPro && (
                          <View style={styles.proChip}>
                            <Crown color="#D97706" size={8} />
                            <Text style={styles.proChipText}>PRO</Text>
                          </View>
                        )}
                      </View>
                    </View>
                    <View style={styles.badgeContainer}>
                      <View
                        style={[
                          styles.statusBadge,
                          config.isPasswordSet
                            ? styles.statusBadgeActive
                            : styles.statusBadgeInactive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusBadgeText,
                            config.isPasswordSet
                              ? styles.statusBadgeTextActive
                              : styles.statusBadgeTextInactive,
                          ]}
                        >
                          {config.isPasswordSet
                            ? t("security.badgeActive")
                            : t("security.badgeOff")}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.rowDivider} />

                  <View style={styles.buttonActionRow}>
                    {config.isPasswordSet ? (
                      <>
                        <Pressable
                          accessibilityLabel={t("security.changePasswordButton")}
                          accessibilityRole="button"
                          onPress={() => openPasswordModal("change")}
                          style={({ pressed }) => [
                            styles.actionBtn,
                            pressed && styles.actionBtnPressed,
                          ]}
                        >
                          <Text style={styles.actionBtnText}>
                            {t("security.changePasswordButton")}
                          </Text>
                        </Pressable>
                        <Pressable
                          accessibilityLabel={t("security.removePasswordButton")}
                          accessibilityRole="button"
                          onPress={() => openPasswordModal("remove")}
                          style={({ pressed }) => [
                            styles.actionBtn,
                            styles.removeBtn,
                            pressed && styles.actionBtnPressed,
                          ]}
                        >
                          <Text
                            style={[styles.actionBtnText, styles.removeBtnText]}
                          >
                            {t("security.removePasswordButton")}
                          </Text>
                        </Pressable>
                      </>
                    ) : (
                      <Pressable
                        accessibilityLabel={t("security.setPasswordButton")}
                        accessibilityRole="button"
                        onPress={() => openPasswordModal("set")}
                        style={({ pressed }) => [
                          styles.actionBtnPrimary,
                          pressed && styles.actionBtnPressed,
                        ]}
                      >
                        <Text style={styles.actionBtnPrimaryText}>
                          {t("security.setPasswordButton")}
                        </Text>
                        {!isPro && (
                          <View style={styles.buttonProBadge}>
                            <Crown color="#D97706" size={10} />
                            <Text style={styles.buttonProBadgeText}>PRO</Text>
                          </View>
                        )}
                      </Pressable>
                    )}
                  </View>
                </View>
              </View>

              {/* Biometrics Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  {t("security.biometricSection")}
                </Text>
                <View style={styles.card}>
                  <View style={styles.row}>
                    <View style={styles.rowIconContainer}>
                      <Fingerprint color={theme.colors.info} size={20} />
                    </View>
                    <View style={styles.rowCopy}>
                      <View style={styles.titleRow}>
                        <Text style={styles.rowTitle}>
                          {t("security.biometricTitle", {
                            biometric: localizedBiometricLabel,
                          })}
                        </Text>
                        {!isPro && (
                          <View style={styles.proChip}>
                            <Crown color="#D97706" size={8} />
                            <Text style={styles.proChipText}>PRO</Text>
                          </View>
                        )}
                      </View>
                      {getBiometricSubtitle() ? (
                        <Text style={styles.rowSubtitle}>
                          {getBiometricSubtitle()}
                        </Text>
                      ) : null}
                    </View>
                    <ThemedSwitch
                      accessibilityLabel={t("security.biometricTitle", {
                        biometric: localizedBiometricLabel,
                      })}
                      disabled={
                        busy ||
                        (config.isPasswordSet &&
                          !isBiometricEligible &&
                          !config.isBiometricsEnabled)
                      }
                      onValueChange={(value) => void handleToggleBiometrics(value)}
                      value={config.isBiometricsEnabled}
                    />
                  </View>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <InfoModal
        message={t("security.securityNote")}
        onClose={() => setInfoModalVisible(false)}
        title={t("security.menuTitle")}
        visible={infoModalVisible}
      />

      <PasswordFormModal
        biometricLabel={localizedBiometricLabel}
        biometricsAvailable={
          config.isBiometricsEnabled &&
          biometrics.hasHardware &&
          biometrics.isEnrolled
        }
        busy={busy}
        error={error}
        mode={passwordModalMode}
        onClose={() => {
          setPasswordModalVisible(false);
          setPendingBiometricEnable(false);
        }}
        onSubmit={handlePasswordSubmit}
        visible={passwordModalVisible}
      />

      <ProFeatureModal
        featureDescription={
          proMeta?.description ?? t("pro.locked.securityDesc")
        }
        featureTitle={proMeta?.title ?? t("pro.locked.securityTitle")}
        onClose={() => setProModalVisible(false)}
        visible={proModalVisible}
      />
    </>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    overlay: {
      backgroundColor: theme.colors.overlay,
      flex: 1,
      justifyContent: "flex-end",
    },
    backdrop: {
      ...StyleSheet.absoluteFill,
    },
    modalCard: {
      backgroundColor: theme.colors.surface,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      maxHeight: "85%",
      paddingTop: theme.spacing.lg,
      paddingHorizontal: theme.spacing.lg,
      ...theme.shadows.card,
    },
    header: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.sm,
      justifyContent: "space-between",
      paddingBottom: theme.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    headerTitleRow: {
      alignItems: "center",
      flex: 1,
      flexDirection: "row",
      gap: theme.spacing.sm,
      minWidth: 0,
    },
    iconCircle: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.round,
      height: 36,
      justifyContent: "center",
      width: 36,
    },
    headerTitle: {
      color: theme.colors.textPrimary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.lg,
      fontWeight: theme.typography.fontWeight.bold,
      minWidth: 0,
    },
    infoButton: {
      alignItems: "center",
      justifyContent: "center",
      padding: theme.spacing.xs,
    },
    closeButton: {
      alignItems: "center",
      justifyContent: "center",
      minHeight: 44,
      minWidth: 44,
    },
    scrollContent: {
      paddingVertical: theme.spacing.lg,
      gap: theme.spacing.xl,
    },
    errorBanner: {
      backgroundColor: `${theme.colors.danger}15`,
      borderColor: theme.colors.danger,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      padding: theme.spacing.md,
    },
    errorBannerText: {
      color: theme.colors.danger,
      fontSize: theme.typography.fontSize.xs,
    },
    section: {
      gap: theme.spacing.xs,
    },
    sectionTitle: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.bold,
      letterSpacing: 0.8,
      paddingHorizontal: theme.spacing.xs,
    },
    card: {
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      overflow: "hidden",
    },
    row: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.md,
      padding: theme.spacing.md,
    },
    rowIconContainer: {
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.medium,
      height: 38,
      justifyContent: "center",
      width: 38,
    },
    rowCopy: {
      flex: 1,
      gap: 2,
      minWidth: 0,
    },
    rowTitle: {
      color: theme.colors.textPrimary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    rowSubtitle: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      lineHeight: theme.typography.lineHeight.xs,
    },
    badgeContainer: {
      flexShrink: 0,
      justifyContent: "center",
    },
    statusBadge: {
      borderRadius: theme.borderRadius.round,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 2,
    },
    statusBadgeActive: {
      backgroundColor: `${theme.colors.success}20`,
    },
    statusBadgeInactive: {
      backgroundColor: `${theme.colors.textMuted}20`,
    },
    statusBadgeText: {
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.bold,
    },
    statusBadgeTextActive: {
      color: theme.colors.success,
    },
    statusBadgeTextInactive: {
      color: theme.colors.textMuted,
    },
    rowDivider: {
      backgroundColor: theme.colors.border,
      height: 1,
    },
    buttonActionRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      padding: theme.spacing.md,
      backgroundColor: theme.colors.surface,
    },
    actionBtn: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flex: 1,
      justifyContent: "center",
      minHeight: 44,
      minWidth: 110,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    actionBtnPressed: {
      opacity: 0.8,
    },
    actionBtnText: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
      textAlign: "center",
    },
    removeBtn: {
      borderColor: `${theme.colors.danger}40`,
      backgroundColor: `${theme.colors.danger}10`,
    },
    removeBtnText: {
      color: theme.colors.danger,
    },
    actionBtnPrimary: {
      alignItems: "center",
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.medium,
      flex: 1,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.xs,
      justifyContent: "center",
      minHeight: 44,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    actionBtnPrimaryText: {
      color: theme.colors.background,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.bold,
      textAlign: "center",
    },
    titleRow: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
    },
    proChip: {
      alignItems: "center",
      backgroundColor: "rgba(217, 119, 6, 0.15)",
      borderColor: "rgba(217, 119, 6, 0.4)",
      borderRadius: 4,
      borderWidth: StyleSheet.hairlineWidth,
      flexDirection: "row",
      gap: 3,
      paddingHorizontal: 4,
      paddingVertical: 1,
    },
    proChipText: {
      color: "#D97706",
      fontSize: 8,
      fontWeight: "800",
      letterSpacing: 0.3,
    },
    buttonProBadge: {
      alignItems: "center",
      backgroundColor: "#FFFFFF",
      borderRadius: 4,
      flexDirection: "row",
      gap: 3,
      marginLeft: 4,
      paddingHorizontal: 6,
      paddingVertical: 2,
    },
    buttonProBadgeText: {
      color: "#D97706",
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 0.4,
    },
    infoBox: {
      alignItems: "flex-start",
      flexDirection: "row",
      gap: theme.spacing.sm,
      paddingHorizontal: theme.spacing.xs,
    },
    infoText: {
      color: theme.colors.textMuted,
      flex: 1,
      fontSize: theme.typography.fontSize.xs,
      lineHeight: theme.typography.lineHeight.xs,
    },
  });
}
