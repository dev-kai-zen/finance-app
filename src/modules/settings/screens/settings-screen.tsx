import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import * as Application from "expo-application";
import Constants from "expo-constants";
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  Bug,
  ChevronRight,
  CircleDollarSign,
  Cloud,
  Crown,
  Database,
  Eye,
  EyeOff,
  FileText,
  HardDrive,
  Heart,
  Info,
  Languages,
  Layers,
  LayoutGrid,
  Palette,
  Pipette,
  RotateCcw,
  Search,
  Settings as SettingsIcon,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Smile,
  Smartphone,
  Sparkles,
  Star,
  Terminal,
  Trash2,
  Vibrate,
  Volume2,
} from "lucide-react-native";
import { ThemedSwitch } from "@/components/themed-switch";
import { PageContainer } from "@/components/page-container";
import { AppToast, NotificationModal, useHeaderWalkthroughAction } from "@/components";
import type { AppTheme } from "@/constants/theme";
import { useThemeController, useThemeStyles } from "@/hooks/use-app-theme";
import { ProPaywallModal, useProStatus } from "@/modules/pro";
import { AnchoredAdDock, useAdsConsent, useAdsDevMode } from "@/modules/ads";
import { HexColorsModal, useHexColorsState } from "@/modules/hex-colors";
import { SecuritySettingsModal, useSecuritySettings } from "@/modules/security";
import { useLocalization } from "@/infrastructure/localization";
import { useWorkspace } from "@/modules/onboarding";
import { getAllReleaseNotes, VersionHistoryModal } from "@/modules/version-history";
import {
  DEVELOPER_MESSAGE_PAYWALL_HANDOFF_DELAY_MS,
  DeveloperMessageModal,
} from "@/modules/developer-message";
import { ThemePickerModal } from "@/modules/settings/components/theme-picker-modal";
import { ThemeSwatchPreview } from "@/modules/settings/components/theme-preset-card";
import { ResetDataModal } from "@/modules/settings/components/reset-data-modal";
import { SettingsDefaultAccountPickerModal } from "@/modules/settings/components/settings-default-account-picker-modal";
import { EditNicknameModal } from "@/modules/settings/components/edit-nickname-modal";
import { GesturesSettingsModal, useQuickEntry } from "@/modules/gestures";
import { useShakeActionSetting } from "../hooks/use-shake-action-setting";
import { useTelemetryPrivacy } from "../hooks/use-telemetry-privacy";
import {
  SettingsWalkthroughOverlay,
  WalkthroughIntroModal,
  useSettingsWalkthrough,
  useWalkthroughIntro,
  useWalkthroughRegistry,
  useWalkthroughTarget,
  WalkthroughRegistryProvider,
  WALKTHROUGH_SCROLL_TOP_OFFSET,
  type WalkthroughTargetId,
} from "@/modules/walkthrough";
import { useDefaultAccounts } from "../hooks/use-default-accounts";
import { useExperiencePreferences } from "../hooks/use-experience-preferences";
import { useResetData } from "../hooks/use-reset-data";
import { useUserNickname } from "../hooks/use-user-nickname";
import { useSoundAndHaptics } from "../hooks/use-sound-and-haptics";
import { useChatTransactionMode } from "../hooks/use-chat-transaction-mode";
import { KaiChatSettingsModal } from "../components/kai-chat-settings-modal";
import { HapticFeedbackSettingsModal } from "../components/haptic-feedback-settings-modal";
import { SoundEffectsSettingsModal } from "../components/sound-effects-settings-modal";
import { PRIVACY_POLICY_URL, TERMS_URL } from "../constants/settings.constants";
import { useCurrencyPreferences } from "@/modules/currencies";

export function SettingsScreen() {
  return (
    <WalkthroughRegistryProvider>
      <SettingsScreenContent />
    </WalkthroughRegistryProvider>
  );
}

function SettingsScreenContent() {
  const router = useRouter();
  const styles = useThemeStyles(createStyles);
  const {
    theme,
    themeId,
    setThemeId,
    isFollowingSystem,
    setFollowSystem,
    availableThemes,
  } = useThemeController();
  const { activeLanguage, preference, t } = useLocalization();
  const { preferences: currencyPrefs } = useCurrencyPreferences();
  const { colors } = useHexColorsState();
  const workspace = useWorkspace();
  const {
    defaultExpenseAccountId,
    defaultExpensePocketId,
    defaultIncomeAccountId,
    defaultIncomePocketId,
    expenseLocation,
    incomeLocation,
    setExpenseAccount,
    setIncomeAccount,
  } = useDefaultAccounts({ resolveLocations: true });

  const { nickname, setNickname } = useUserNickname();
  const { mode: chatMode, setMode: setChatMode } = useChatTransactionMode();
  const [isChatSettingsOpen, setIsChatSettingsOpen] = useState(false);
  const { shakeAction, setShakeAction } = useShakeActionSetting();
  const soundAndHaptics = useSoundAndHaptics();
  const { triggerShakeAction } = useQuickEntry();
  const [isGesturesModalOpen, setIsGesturesModalOpen] = useState(false);
  const [isHapticsModalOpen, setIsHapticsModalOpen] = useState(false);
  const [isSoundModalOpen, setIsSoundModalOpen] = useState(false);
  const [isNicknameModalOpen, setIsNicknameModalOpen] = useState(false);
  const [isThemePickerOpen, setIsThemePickerOpen] = useState(false);
  const [isHexColorsOpen, setIsHexColorsOpen] = useState(false);
  const [isExpensePickerOpen, setIsExpensePickerOpen] = useState(false);
  const [notificationModal, setNotificationModal] = useState<{
    visible: boolean;
    title: string;
    message: string;
    variant: "info" | "success" | "warning" | "error";
  }>({
    visible: false,
    title: "",
    message: "",
    variant: "info",
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"info" | "success" | "warning" | "error">("info");
  const [isIncomePickerOpen, setIsIncomePickerOpen] = useState(false);
  const [isResetDataOpen, setIsResetDataOpen] = useState(false);
  const [isVersionHistoryOpen, setIsVersionHistoryOpen] = useState(false);
  const [isDeveloperMessageOpen, setIsDeveloperMessageOpen] = useState(false);
  const developerMessagePaywallTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isSecurityOpen, setIsSecurityOpen] = useState(false);
  const { openPro, target, openModal } = useLocalSearchParams<{
    openPro?: string;
    target?: string;
    openModal?: string;
  }>();
  const [isPaywallOpen, setIsPaywallOpen] = useState(false);
  const [highlightedTarget, setHighlightedTarget] = useState<string | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const scrollContentRef = useRef<View>(null);
  const { measureTargetInAncestor } = useWalkthroughRegistry();
  const sectionOffsets = useRef<Record<string, number>>({});
  const itemScrollY = useRef<Record<string, number>>({});
  const handledTargetRef = useRef<string | null>(null);
  const targetRequestIdRef = useRef(0);

  const clearDeveloperMessagePaywallTimer = useCallback(() => {
    if (developerMessagePaywallTimerRef.current) {
      clearTimeout(developerMessagePaywallTimerRef.current);
      developerMessagePaywallTimerRef.current = null;
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      return clearDeveloperMessagePaywallTimer;
    }, [clearDeveloperMessagePaywallTimer]),
  );

  const handleOpenProFromDeveloperMessage = useCallback(() => {
    clearDeveloperMessagePaywallTimer();
    developerMessagePaywallTimerRef.current = setTimeout(() => {
      developerMessagePaywallTimerRef.current = null;
      setIsPaywallOpen(true);
    }, DEVELOPER_MESSAGE_PAYWALL_HANDOFF_DELAY_MS);
  }, [clearDeveloperMessagePaywallTimer]);

  useEffect(() => {
    if (openPro === "true" || openPro === "1") {
      setIsPaywallOpen(true);
    }
  }, [openPro]);

  useFocusEffect(
    useCallback(() => {
      if (!target) {
        handledTargetRef.current = null;
        return;
      }
      const targetKey = `${target}-${openModal ?? "false"}`;
      if (handledTargetRef.current === targetKey) return;
      handledTargetRef.current = targetKey;

      let disposed = false;
      const requestId = ++targetRequestIdRef.current;
      let modalTimer: ReturnType<typeof setTimeout> | null = null;

      setHighlightedTarget(target);

      const scrollTimer = setTimeout(() => {
        void (async () => {
          let layout = null;
          try {
            layout = await measureTargetInAncestor(
              target as WalkthroughTargetId,
              scrollContentRef,
            );
          } catch {
            layout = null;
          }
          if (disposed || requestId !== targetRequestIdRef.current) {
            return;
          }

          const offset = layout ? layout.y : itemScrollY.current[target];
          if (offset !== undefined) {
            scrollRef.current?.scrollTo({
              y: Math.max(0, offset - WALKTHROUGH_SCROLL_TOP_OFFSET),
              animated: true,
            });
          }

          if (openModal === "true") {
            modalTimer = setTimeout(() => {
              modalTimer = null;
              if (disposed || requestId !== targetRequestIdRef.current) {
                return;
              }
              if (target === "settingsSecurity") {
                setIsSecurityOpen(true);
              } else if (target === "settingsTheme") {
                setIsThemePickerOpen(true);
              } else if (target === "settingsHexColors") {
                setIsHexColorsOpen(true);
              } else if (target === "settingsNickname") {
                setIsNicknameModalOpen(true);
              } else if (target === "settingsDefaultExpense") {
                setIsExpensePickerOpen(true);
              } else if (target === "settingsDefaultIncome") {
                setIsIncomePickerOpen(true);
              } else if (target === "settingsResetData") {
                setIsResetDataOpen(true);
              } else if (target === "settingsVersionHistory") {
                setIsVersionHistoryOpen(true);
              } else if (target === "settingsDeveloperMessage") {
                setIsDeveloperMessageOpen(true);
              } else if (target === "settingsSupportDevelopment") {
                router.navigate("/support" as any);
              } else if (target === "settingsHaptics") {
                setIsHapticsModalOpen(true);
              } else if (target === "settingsSound") {
                setIsSoundModalOpen(true);
              } else if (target === "settingsGestures") {
                setIsGesturesModalOpen(true);
              } else if (target === "settingsKaiChatMode") {
                setIsChatSettingsOpen(true);
              } else if (target === "settingsPro") {
                setIsPaywallOpen(true);
              }
            }, 350);
          }
        })();
      }, 250);

      const clearHighlightTimer = setTimeout(() => {
        if (disposed || requestId !== targetRequestIdRef.current) {
          return;
        }
        setHighlightedTarget(null);
      }, 3500);

      return () => {
        disposed = true;
        targetRequestIdRef.current += 1;
        clearTimeout(scrollTimer);
        if (modalTimer !== null) {
          clearTimeout(modalTimer);
          modalTimer = null;
        }
        clearTimeout(clearHighlightTimer);
      };
    }, [measureTargetInAncestor, openModal, router, target]),
  );

  const {
    isPro,
    isDevSimulated,
    toggleDevSimulation,
    resetProStatus,
    restorePurchases,
    isRestoring,
  } = useProStatus();
  const rawAppVersion =
    Application.nativeApplicationVersion ??
    Constants.expoConfig?.version ??
    "1.3.0";
  const appVersion = rawAppVersion.startsWith("v")
    ? rawAppVersion
    : `v${rawAppVersion}`;
  const tierLabel = isPro ? t("settings.tierPro") : t("settings.tierFree");
  const appVersionSummary = `${appVersion} | ${tierLabel}`;
  const { isForceTestAds, toggleForceTestAds } = useAdsDevMode();
  const security = useSecuritySettings({ includeBiometrics: false });
  const resetData = useResetData();
  const experience = useExperiencePreferences();
  const telemetry = useTelemetryPrivacy();
  const adsConsent = useAdsConsent({
    enabled: Platform.OS !== "web" && !isPro,
  });
  const showAdPrivacyChoicesRow =
    Platform.OS !== "web" && !isPro && adsConsent.showPrivacyOptionsEntry;

  useEffect(() => {
    if (!experience.error && !telemetry.error && !soundAndHaptics.error) {
      return;
    }
    setToastType("error");
    setToastMessage(t("settings.preferenceSaveError"));
    if (experience.error) experience.clearError();
    if (telemetry.error) telemetry.clearError();
    if (soundAndHaptics.error) soundAndHaptics.clearError();
  }, [
    experience.clearError,
    experience.error,
    soundAndHaptics.clearError,
    soundAndHaptics.error,
    t,
    telemetry.clearError,
    telemetry.error,
  ]);

  // Walkthrough targets & coordination
  const languageRef = useWalkthroughTarget("settingsLanguage");
  const currencyRef = useWalkthroughTarget("settingsCurrency");
  const dataImportRef = useWalkthroughTarget("settingsDataImport");
  const localBackupRef = useWalkthroughTarget("settingsLocalBackup");
  const googleDriveRef = useWalkthroughTarget("settingsGoogleDrive");
  const resetDataRef = useWalkthroughTarget("settingsResetData");
  const nicknameRef = useWalkthroughTarget("settingsNickname");
  const themeRef = useWalkthroughTarget("settingsTheme");
  const hexColorsRef = useWalkthroughTarget("settingsHexColors");
  const gesturesRef = useWalkthroughTarget("settingsGestures");
  const quickSearchRef = useWalkthroughTarget("settingsQuickSearch");
  const guideHelperRef = useWalkthroughTarget("settingsGuideHelper");
  const hapticsRef = useWalkthroughTarget("settingsHaptics");
  const soundRef = useWalkthroughTarget("settingsSound");
  const kaiChatModeRef = useWalkthroughTarget("settingsKaiChatMode");
  const kaiKnowledgeRef = useWalkthroughTarget("settingsKaiKnowledge");
  const defaultExpenseRef = useWalkthroughTarget("settingsDefaultExpense");
  const defaultIncomeRef = useWalkthroughTarget("settingsDefaultIncome");
  const remindersRef = useWalkthroughTarget("settingsReminders");
  const widgetsRef = useWalkthroughTarget("settingsWidgets");
  const securityRef = useWalkthroughTarget("settingsSecurity");
  const proRef = useWalkthroughTarget("settingsPro");
  const restorePurchasesRef = useWalkthroughTarget("settingsRestorePurchases");
  const versionHistoryRef = useWalkthroughTarget("settingsVersionHistory");
  const developerMessageRef = useWalkthroughTarget("settingsDeveloperMessage");
  const supportDevelopmentRef = useWalkthroughTarget("settingsSupportDevelopment");
  const privacyRef = useWalkthroughTarget("settingsPrivacy");
  const termsRef = useWalkthroughTarget("settingsTerms");
  const appVersionRef = useWalkthroughTarget("settingsAppVersion");

  const handleScrollToTarget = useCallback(
    (targetId: WalkthroughTargetId) => {
      void (async () => {
        const layout = await measureTargetInAncestor(
          targetId,
          scrollContentRef,
        );
        const y = layout ? layout.y : itemScrollY.current[targetId];
        if (y !== undefined) {
          scrollRef.current?.scrollTo({
            y: Math.max(0, y - WALKTHROUGH_SCROLL_TOP_OFFSET),
            animated: true,
          });
        }
      })();
    },
    [measureTargetInAncestor],
  );

  const walkthrough = useSettingsWalkthrough({
    onScrollToTarget: handleScrollToTarget,
  });

  const walkthroughIntro = useWalkthroughIntro({
    promptKey: "settingsWalkthroughDismissed",
    onStart: walkthrough.startWalkthrough,
  });

  useHeaderWalkthroughAction(
    useMemo(
      () => ({
        onStart: walkthrough.startWalkthrough,
        isActive: walkthrough.isWalkthroughActive,
      }),
      [walkthrough.startWalkthrough, walkthrough.isWalkthroughActive],
    ),
  );

  useEffect(() => {
    if (walkthroughIntro.canTrigger) {
      const timer = setTimeout(() => {
        walkthroughIntro.triggerIfFirstTime();
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [walkthroughIntro.canTrigger, walkthroughIntro.triggerIfFirstTime]);

  const languageValue =
    preference === "system"
      ? t("settings.languageSystemValue", {
          language: activeLanguage.nativeName,
        })
      : activeLanguage.nativeName;

  const formatDefaultAccountName = (
    location: typeof expenseLocation,
  ): string => {
    if (!location) return t("settings.defaultAccountNone");
    const { account, pocket } = location;
    if (pocket) {
      return `${account.name} · ${pocket.name}`;
    }
    if (account.pocketEnabled) {
      return `${account.name} · ${t("settings.availablePocket")}`;
    }
    return account.name;
  };

  const expenseAccountName = formatDefaultAccountName(expenseLocation);
  const incomeAccountName = formatDefaultAccountName(incomeLocation);
  const themeValue = isFollowingSystem
    ? t("settings.followingAppearance")
    : `${theme.name} · ${t("settings.paletteSaved", {
        mode: t(theme.mode === "light" ? "settings.light" : "settings.dark"),
      })}`;

  return (
    <View style={styles.screenWrapper}>
      {walkthroughIntro.isWaitingForIntro ? (
        <View pointerEvents="auto" style={styles.interactionBlocker} />
      ) : null}
      <PageContainer
        scrollRef={scrollRef}
        scrollContentRef={scrollContentRef}
        scrollEnabled={
          walkthroughIntro.scrollEnabled && !walkthrough.isWalkthroughActive
        }
      >
      <View style={styles.container}>
        {/* 1. Localization */}
        <View
          onLayout={(e) => {
            sectionOffsets.current["localization"] = e.nativeEvent.layout.y;
          }}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>
            {t("settings.localizationSection")}
          </Text>
          <View style={styles.card}>
            <Pressable
              ref={languageRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsLanguage"] =
                  (sectionOffsets.current["localization"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.languageAccessibility", {
                language: languageValue,
              })}
              accessibilityRole="button"
              onPress={() => router.push("/language")}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsLanguage" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <Languages color={theme.colors.primary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.languageTitle")}
                </Text>
                <Text style={styles.settingDescription}>{languageValue}</Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              ref={currencyRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsCurrency"] =
                  (sectionOffsets.current["localization"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settingsWalkthrough.stepCurrencyTitle")}
              accessibilityRole="button"
              onPress={() => router.push("/currency-setup")}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsCurrency" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <CircleDollarSign color={theme.colors.primary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.currencySetup")}
                </Text>
                <Text style={styles.settingDescription}>
                  {currencyPrefs.defaultCurrency}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>
          </View>
        </View>

        {/* 2. Backup & Data */}
        <View
          onLayout={(e) => {
            sectionOffsets.current["backup"] = e.nativeEvent.layout.y;
          }}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>{t("settings.backupDataSection")}</Text>
          <View style={styles.card}>
            <Pressable
              ref={dataImportRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsDataImport"] =
                  (sectionOffsets.current["backup"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("dataImport.title")}
              accessibilityRole="button"
              onPress={() => router.push("/data-import")}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsDataImport" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <Database color={theme.colors.textSecondary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>{t("dataImport.title")}</Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>
            <View style={styles.rowDivider} />
            <Pressable
              ref={localBackupRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsLocalBackup"] =
                  (sectionOffsets.current["backup"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.localBackupAccessibility")}
              accessibilityRole="button"
              onPress={() => router.push("/local-backup")}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsLocalBackup" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <HardDrive color={theme.colors.textSecondary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("navigation.localBackup")}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              ref={googleDriveRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsGoogleDrive"] =
                  (sectionOffsets.current["backup"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.googleDriveAccessibility")}
              accessibilityRole="button"
              onPress={() => router.push("/google-drive-backup")}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsGoogleDrive" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <Cloud color={theme.colors.primary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <View style={styles.titleRow}>
                  <Text style={styles.settingLabel}>
                    {t("settings.googleDrive")}
                  </Text>
                  {!isPro && (
                    <View style={styles.proChip}>
                      <Crown color={theme.colors.accent} size={8} />
                      <Text style={styles.proChipText}>PRO</Text>
                    </View>
                  )}
                </View>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              ref={resetDataRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsResetData"] =
                  (sectionOffsets.current["backup"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.resetDataAccessibility")}
              accessibilityRole="button"
              onPress={() => {
                resetData.clearError();
                setIsResetDataOpen(true);
              }}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsResetData" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={[styles.iconContainer, styles.dangerIconContainer]}>
                <Trash2 color={theme.colors.danger} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={[styles.settingLabel, styles.dangerLabel]}>
                  {t("settings.resetData")}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>
          </View>
          {workspace.state.mode === "sample" ? (
            <View style={styles.card}>
              <View style={styles.settingRow}>
                <View style={styles.iconContainer}>
                  <Info color={theme.colors.textMuted} size={20} />
                </View>
                <View style={styles.settingCopy}>
                  <Text style={styles.settingLabel}>
                    {t("settings.backupPaused")}
                  </Text>
                  <Text style={styles.settingDescription}>
                    {t("settings.backupPausedDescription")}
                  </Text>
                </View>
              </View>
            </View>
          ) : null}
        </View>

        {/* 3. Appearance & Profile */}
        <View
          onLayout={(e) => {
            sectionOffsets.current["appearance"] = e.nativeEvent.layout.y;
          }}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>
            {t("settings.appearanceProfileSection")}
          </Text>
          <View style={styles.card}>
            <Pressable
              ref={nicknameRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsNickname"] =
                  (sectionOffsets.current["appearance"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.nicknameTitle")}
              accessibilityRole="button"
              onPress={() => setIsNicknameModalOpen(true)}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsNickname" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <Smile color={theme.colors.primary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.nicknameTitle")}
                </Text>
                <Text style={styles.settingDescription}>
                  {nickname?.trim() || t("settings.nicknameNotSet")}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              ref={themeRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsTheme"] =
                  (sectionOffsets.current["appearance"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.themeAccessibility", {
                theme: theme.name,
              })}
              accessibilityRole="button"
              onPress={() => setIsThemePickerOpen(true)}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsTheme" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <Palette color={theme.colors.primary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.themeTitle")}
                </Text>
                <Text style={styles.settingDescription}>{themeValue}</Text>
              </View>
              <View style={styles.rowAccessory}>
                <ThemeSwatchPreview preset={theme} />
                <ChevronRight color={theme.colors.textMuted} size={18} />
              </View>
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              ref={hexColorsRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsHexColors"] =
                  (sectionOffsets.current["appearance"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.hexColorsAccessibility", {
                count: colors.length,
              })}
              accessibilityRole="button"
              onPress={() => setIsHexColorsOpen(true)}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsHexColors" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <Pipette color={theme.colors.primary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.hexColors")}
                </Text>
              </View>
              <View style={styles.rowAccessory}>
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>{colors.length}</Text>
                </View>
                <ChevronRight color={theme.colors.textMuted} size={18} />
              </View>
            </Pressable>
          </View>
        </View>

        {/* 4. Interactions & Feedback */}
        <View
          onLayout={(e) => {
            sectionOffsets.current["interactions"] = e.nativeEvent.layout.y;
          }}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>
            {t("settings.interactionsSection")}
          </Text>
          <View style={styles.card}>
            <Pressable
              ref={gesturesRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsGestures"] =
                  (sectionOffsets.current["interactions"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.gesturesAccessibility", {
                action:
                  shakeAction === "chat_with_kai"
                    ? t("settings.shakeActionChatWithKai")
                    : shakeAction === "manual_entry"
                      ? t("settings.shakeActionManualEntry")
                      : t("settings.shakeActionDisabled"),
              })}
              accessibilityRole="button"
              onPress={() => setIsGesturesModalOpen(true)}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsGestures" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <Smartphone color={theme.colors.primary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.gesturesTitle")}
                </Text>
                <Text style={styles.settingDescription}>
                  {shakeAction === "chat_with_kai"
                    ? `${t("settings.shakeGestureTitle")}: ${t("settings.shakeActionChatWithKai")}`
                    : shakeAction === "manual_entry"
                      ? `${t("settings.shakeGestureTitle")}: ${t("settings.shakeActionManualEntry")}`
                      : `${t("settings.shakeGestureTitle")}: ${t("settings.shakeActionDisabled")}`}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>

            <View style={styles.rowDivider} />

            <View
              ref={quickSearchRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsQuickSearch"] =
                  (sectionOffsets.current["interactions"] || 0) + e.nativeEvent.layout.y;
              }}
              style={[
                styles.toggleRow,
                highlightedTarget === "settingsQuickSearch" && styles.settingRowHighlighted,
              ]}
            >
              <View style={styles.iconContainer}>
                <Search color={theme.colors.primary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.quickSearchTitle")}
                </Text>
              </View>
              <ThemedSwitch
                accessibilityLabel={t("settings.quickSearchTitle")}
                onValueChange={(value) => experience.setGeneralSearch(value)}
                value={experience.generalSearchEnabled}
              />
            </View>

            <View style={styles.rowDivider} />

            <View
              ref={guideHelperRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsGuideHelper"] =
                  (sectionOffsets.current["interactions"] || 0) + e.nativeEvent.layout.y;
              }}
              style={[
                styles.toggleRow,
                highlightedTarget === "settingsGuideHelper" && styles.settingRowHighlighted,
              ]}
            >
              <View style={styles.iconContainer}>
                <Sparkles color={theme.colors.accent} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.guideHelperTitle")}
                </Text>
              </View>
              <ThemedSwitch
                accessibilityLabel={t("settings.guideHelperTitle")}
                onValueChange={(value) => experience.setGuideHelper(value)}
                value={experience.guideHelperEnabled}
              />
            </View>

            <View style={styles.rowDivider} />

            {/* Haptic Feedback Row -> opens modal */}
            <Pressable
              ref={hapticsRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsHaptics"] =
                  (sectionOffsets.current["interactions"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.hapticsMaster")}
              accessibilityRole="button"
              onPress={() => setIsHapticsModalOpen(true)}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsHaptics" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <Vibrate color={theme.colors.primary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.hapticsMaster")}
                </Text>
                <Text style={styles.settingDescription}>
                  {soundAndHaptics.preferences.hapticsEnabled
                    ? t("common.enabled")
                    : t("common.disabled")}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>

            <View style={styles.rowDivider} />

            {/* Sound Effects Row -> opens modal */}
            <Pressable
              ref={soundRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsSound"] =
                  (sectionOffsets.current["interactions"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.soundMaster")}
              accessibilityRole="button"
              onPress={() => setIsSoundModalOpen(true)}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsSound" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <Volume2 color={theme.colors.primary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.soundMaster")}
                </Text>
                <Text style={styles.settingDescription}>
                  {soundAndHaptics.preferences.soundEnabled
                    ? t("common.enabled")
                    : t("common.disabled")}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              ref={kaiChatModeRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsKaiChatMode"] =
                  (sectionOffsets.current["interactions"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.kaiChatModeTitle")}
              accessibilityRole="button"
              onPress={() => setIsChatSettingsOpen(true)}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsKaiChatMode" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <SlidersHorizontal color={theme.colors.accent} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.kaiChatModeTitle")}
                </Text>
                <Text style={styles.settingDescription}>
                  {chatMode === "auto"
                    ? t("chatWithKai.modeAutoTitle")
                    : t("chatWithKai.modeReviewTitle")}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              ref={kaiKnowledgeRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsKaiKnowledge"] =
                  (sectionOffsets.current["interactions"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.kaiKnowledgeTitle")}
              accessibilityRole="button"
              onPress={() => router.push("/kai-knowledge")}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsKaiKnowledge" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <Sparkles color={theme.colors.primary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.kaiKnowledgeTitle")}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>
          </View>
        </View>

        {/* 5. Defaults & Preferences */}
        <View
          onLayout={(e) => {
            sectionOffsets.current["defaults"] = e.nativeEvent.layout.y;
          }}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>
            {t("settings.defaultsSection")}
          </Text>
          <View style={styles.card}>
            <Pressable
              ref={defaultExpenseRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsDefaultExpense"] =
                  (sectionOffsets.current["defaults"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.defaultExpenseAccessibility", {
                account: expenseAccountName,
              })}
              accessibilityRole="button"
              onPress={() => setIsExpensePickerOpen(true)}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsDefaultExpense" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <ArrowUpRight color={theme.colors.danger} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.defaultAccountExpenseLabel")}
                </Text>
                <Text style={styles.settingDescription}>
                  {expenseAccountName}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              ref={defaultIncomeRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsDefaultIncome"] =
                  (sectionOffsets.current["defaults"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.defaultIncomeAccessibility", {
                account: incomeAccountName,
              })}
              accessibilityRole="button"
              onPress={() => setIsIncomePickerOpen(true)}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsDefaultIncome" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <ArrowDownLeft color={theme.colors.success} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.defaultAccountIncomeLabel")}
                </Text>
                <Text style={styles.settingDescription}>
                  {incomeAccountName}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>
          </View>
        </View>

        {/* 6. Notifications & Widgets */}
        <View
          onLayout={(e) => {
            sectionOffsets.current["notifications"] = e.nativeEvent.layout.y;
          }}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>
            {t("settings.notificationsSection")}
          </Text>
          <View style={styles.card}>
            <Pressable
              ref={remindersRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsReminders"] =
                  (sectionOffsets.current["notifications"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.remindersAccessibility")}
              accessibilityRole="button"
              onPress={() => router.push("/reminder-settings")}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsReminders" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <Bell color={theme.colors.primary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.remindersTitle")}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>

            {Platform.OS === "android" ? (
              <>
                <View style={styles.rowDivider} />

                <Pressable
                  ref={widgetsRef as any}
                  collapsable={false}
                  onLayout={(e) => {
                    itemScrollY.current["settingsWidgets"] =
                      (sectionOffsets.current["notifications"] || 0) + e.nativeEvent.layout.y;
                  }}
                  accessibilityLabel={t("settings.widgetsAccessibility")}
                  accessibilityRole="button"
                  onPress={() => router.push("/widgets")}
                  style={({ pressed }) => [
                    styles.settingRow,
                    highlightedTarget === "settingsWidgets" && styles.settingRowHighlighted,
                    pressed && styles.settingRowPressed,
                  ]}
                >
                  <View style={styles.iconContainer}>
                    <LayoutGrid color={theme.colors.primary} size={20} />
                  </View>
                  <View style={styles.settingCopy}>
                    <Text style={styles.settingLabel}>
                      {t("settings.widgetsTitle")}
                    </Text>
                  </View>
                  <ChevronRight color={theme.colors.textMuted} size={18} />
                </Pressable>
              </>
            ) : null}
          </View>
        </View>

        {/* 7. Security & Privacy */}
        <View
          onLayout={(e) => {
            sectionOffsets.current["security"] = e.nativeEvent.layout.y;
          }}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>{t("settings.securitySection")}</Text>
          <View style={styles.card}>
            <Pressable
              ref={securityRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsSecurity"] =
                  (sectionOffsets.current["security"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.securityMenuAccessibility")}
              accessibilityRole="button"
              onPress={() => setIsSecurityOpen(true)}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsSecurity" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <ShieldCheck color={theme.colors.primary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <View style={styles.titleRow}>
                  <Text style={styles.settingLabel}>
                    {t("settings.securityMenuTitle")}
                  </Text>
                  {!isPro && (
                    <View style={styles.proChip}>
                      <Crown color={theme.colors.accent} size={8} />
                      <Text style={styles.proChipText}>PRO</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.settingDescription}>
                  {security.config.isPasswordSet
                    ? t("settings.securityMenuSubtitleConfigured")
                    : t("settings.securityMenuSubtitleNotConfigured")}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>

            <View style={styles.rowDivider} />

            <View style={styles.settingRow}>
              <View style={styles.iconContainer}>
                <Activity color={theme.colors.primary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.usageAnalytics")}
                </Text>
                <Text style={styles.settingDescription}>
                  {t("settings.usageAnalyticsDescription")}
                </Text>
              </View>
              <ThemedSwitch
                accessibilityLabel={t("settings.usageAnalytics")}
                onValueChange={(val) => telemetry.setUsageAnalytics(val)}
                value={telemetry.usageAnalyticsEnabled}
              />
            </View>

            <View style={styles.rowDivider} />

            <View style={styles.settingRow}>
              <View style={styles.iconContainer}>
                <Bug color={theme.colors.primary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.crashReports")}
                </Text>
                <Text style={styles.settingDescription}>
                  {t("settings.crashReportsDescription")}
                </Text>
              </View>
              <ThemedSwitch
                accessibilityLabel={t("settings.crashReports")}
                onValueChange={(val) => telemetry.setCrashReports(val)}
                value={telemetry.crashReportsEnabled}
              />
            </View>
          </View>
        </View>

        {/* 8. Kaizen Pro */}
        <View
          onLayout={(e) => {
            sectionOffsets.current["pro"] = e.nativeEvent.layout.y;
          }}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>{t("pro.paywallTitle")}</Text>
          <View style={styles.card}>
            <Pressable
              ref={proRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsPro"] =
                  (sectionOffsets.current["pro"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={isPro ? t("pro.proActive") : t("pro.sidebarTitle")}
              accessibilityRole="button"
              onPress={() => setIsPaywallOpen(true)}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsPro" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <Crown color={theme.colors.accent} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {isPro ? t("pro.proActive") : t("pro.sidebarTitle")}
                </Text>
                <Text style={styles.settingDescription}>
                  {isPro
                    ? t("pro.allFeaturesUnlocked")
                    : t("pro.sidebarSubtitle")}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              ref={restorePurchasesRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsRestorePurchases"] =
                  (sectionOffsets.current["pro"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityRole="button"
              disabled={isRestoring}
              onPress={async () => {
                const res = await restorePurchases();
                if (res.success && res.restored) {
                  setNotificationModal({
                    visible: true,
                    title: t("pro.restoreSuccessTitle"),
                    message: t("pro.restoreSuccessMsg"),
                    variant: "success",
                  });
                } else if (res.success && !res.restored) {
                  setNotificationModal({
                    visible: true,
                    title: t("pro.restoreNotFoundTitle"),
                    message: t("pro.restoreNotFoundMsg"),
                    variant: "info",
                  });
                } else if (!res.success && res.error) {
                  setNotificationModal({
                    visible: true,
                    title: t("pro.restoreErrorTitle"),
                    message: res.error,
                    variant: "error",
                  });
                }
              }}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsRestorePurchases" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <Sparkles color={theme.colors.accent} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("pro.restorePurchases")}
                </Text>
              </View>
              {isRestoring ? (
                <ActivityIndicator
                  color={theme.colors.textSecondary}
                  size="small"
                />
              ) : (
                <ChevronRight color={theme.colors.textMuted} size={18} />
              )}
            </Pressable>
          </View>
        </View>

        {experience.isDevModeAllowed && experience.developerMode ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t("settings.developerSection")}</Text>
            <View style={styles.card}>
              <View style={styles.toggleRow}>
                <View style={styles.iconContainer}>
                  <Terminal color={theme.colors.textSecondary} size={20} />
                </View>
                <View style={styles.settingCopy}>
                  <Text style={styles.settingLabel}>{t("settings.developerMode")}</Text>
                </View>
                <ThemedSwitch
                  accessibilityLabel={t("settings.developerMode")}
                  onValueChange={(value) => experience.setDeveloperMode(value)}
                  value={experience.developerMode}
                />
              </View>
              <View style={styles.rowDivider} />
              <View style={styles.toggleRow}>
                <View style={styles.iconContainer}>
                  <Crown color={theme.colors.accent} size={20} />
                </View>
                <View style={styles.settingCopy}>
                  <Text style={styles.settingLabel}>Simulate Pro Version</Text>
                </View>
                <ThemedSwitch
                  accessibilityLabel="Simulate Pro Version"
                  onValueChange={(value) => toggleDevSimulation(value)}
                  value={isDevSimulated}
                />
              </View>
              <View style={styles.rowDivider} />
              <View style={styles.toggleRow}>
                <View style={styles.iconContainer}>
                  <Sparkles color={theme.colors.textSecondary} size={20} />
                </View>
                <View style={styles.settingCopy}>
                  <Text style={styles.settingLabel}>Force Google Test Ads</Text>
                </View>
                <ThemedSwitch
                  accessibilityLabel="Force Google Test Ads"
                  onValueChange={(value) => void toggleForceTestAds(value)}
                  value={isForceTestAds}
                />
              </View>
              <View style={styles.rowDivider} />
              <Pressable
                accessibilityLabel="Reset Pro Status (Dev)"
                accessibilityRole="button"
                onPress={() => {
                  void resetProStatus().then(() => {
                    setToastType("success");
                    setToastMessage("Pro status has been cleared back to the Free tier for testing.");
                  });
                }}
                style={({ pressed }) => [
                  styles.settingRow,
                  pressed && styles.settingRowPressed,
                ]}
              >
                <View style={styles.iconContainer}>
                  <RotateCcw color={theme.colors.warning} size={20} />
                </View>
                <View style={styles.settingCopy}>
                  <Text style={styles.settingLabel}>Reset Pro Status (Dev)</Text>
                </View>
                <ChevronRight color={theme.colors.textMuted} size={18} />
              </Pressable>
              <View style={styles.rowDivider} />
              <Pressable
                accessibilityLabel={t("settings.testShakeGestureDev")}
                accessibilityRole="button"
                onPress={() => {
                  if (shakeAction === "disabled") {
                    setNotificationModal({
                      visible: true,
                      title: t("settings.gesturesTitle"),
                      message: t("settings.shakeDisabledAlert"),
                      variant: "info",
                    });
                  } else {
                    triggerShakeAction();
                  }
                }}
                style={({ pressed }) => [
                  styles.settingRow,
                  pressed && styles.settingRowPressed,
                ]}
              >
                <View style={styles.iconContainer}>
                  <Smartphone color={theme.colors.warning} size={20} />
                </View>
                <View style={styles.settingCopy}>
                  <Text style={styles.settingLabel}>
                    {t("settings.testShakeGestureDev")}
                  </Text>
                </View>
                <ChevronRight color={theme.colors.textMuted} size={18} />
              </Pressable>
              <View style={styles.rowDivider} />
              <Pressable
                accessibilityLabel={t("settings.sqliteMonitor")}
                accessibilityRole="button"
                onPress={() => router.push("/monitor")}
                style={({ pressed }) => [
                  styles.settingRow,
                  pressed && styles.settingRowPressed,
                ]}
              >
                <View style={styles.iconContainer}>
                  <Database color={theme.colors.info} size={20} />
                </View>
                <View style={styles.settingCopy}>
                  <Text style={styles.settingLabel}>
                    {t("settings.sqliteMonitor")}
                  </Text>
                </View>
                <ChevronRight color={theme.colors.textMuted} size={18} />
              </Pressable>
            </View>
          </View>
        ) : null}

        {/* 9. About & Support */}
        <View
          onLayout={(e) => {
            sectionOffsets.current["about"] = e.nativeEvent.layout.y;
          }}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>{t("settings.aboutSupportSection")}</Text>
          <View style={styles.card}>
            <Pressable
              ref={versionHistoryRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsVersionHistory"] =
                  (sectionOffsets.current["about"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.versionHistoryAccessibility")}
              accessibilityRole="button"
              onPress={() => setIsVersionHistoryOpen(true)}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsVersionHistory" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <Sparkles color={theme.colors.accent} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.versionHistory")}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              ref={developerMessageRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsDeveloperMessage"] =
                  (sectionOffsets.current["about"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.developerMessageAccessibility")}
              accessibilityRole="button"
              onPress={() => setIsDeveloperMessageOpen(true)}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsDeveloperMessage" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <Heart color={theme.colors.primary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.developerMessage")}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              ref={supportDevelopmentRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsSupportDevelopment"] =
                  (sectionOffsets.current["about"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.supportDevelopmentAccessibility")}
              accessibilityRole="button"
              onPress={() => router.navigate("/support" as any)}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsSupportDevelopment" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <Star color="#F59E0B" size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.supportDevelopment")}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              ref={privacyRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsPrivacy"] =
                  (sectionOffsets.current["about"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.privacyAccessibility")}
              accessibilityRole="link"
              onPress={() => {
                void Linking.openURL(PRIVACY_POLICY_URL).catch(() => {
                  setToastType("error");
                  setToastMessage(t("settings.privacyOpenError"));
                });
              }}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsPrivacy" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <Shield color={theme.colors.primary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.privacy")}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>

            {showAdPrivacyChoicesRow ? (
              <>
                <View style={styles.rowDivider} />

                <Pressable
                  accessibilityLabel={t("settings.adPrivacyChoicesAccessibility")}
                  accessibilityRole="button"
                  onPress={() => {
                    void adsConsent.openPrivacyOptions();
                  }}
                  style={({ pressed }) => [
                    styles.settingRow,
                    pressed && styles.settingRowPressed,
                  ]}
                >
                  <View style={styles.iconContainer}>
                    <ShieldCheck color={theme.colors.primary} size={20} />
                  </View>
                  <View style={styles.settingCopy}>
                    <Text style={styles.settingLabel}>
                      {t("settings.adPrivacyChoices")}
                    </Text>
                    <Text style={styles.settingDescription}>
                      {t("settings.adPrivacyChoicesDescription")}
                    </Text>
                  </View>
                  <ChevronRight color={theme.colors.textMuted} size={18} />
                </Pressable>
              </>
            ) : null}

            <View style={styles.rowDivider} />

            <Pressable
              ref={termsRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsTerms"] =
                  (sectionOffsets.current["about"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={t("settings.termsAccessibility")}
              accessibilityRole="link"
              onPress={() => {
                void Linking.openURL(TERMS_URL).catch(() => {
                  setToastType("error");
                  setToastMessage(t("settings.termsOpenError"));
                });
              }}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsTerms" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <FileText color={theme.colors.primary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.terms")}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>

            <View style={styles.rowDivider} />

            <Pressable
              ref={appVersionRef as any}
              collapsable={false}
              onLayout={(e) => {
                itemScrollY.current["settingsAppVersion"] =
                  (sectionOffsets.current["about"] || 0) + e.nativeEvent.layout.y;
              }}
              accessibilityLabel={`${t("settings.appVersion")}: ${appVersionSummary}`}
              accessibilityRole="button"
              onPress={() => setIsVersionHistoryOpen(true)}
              style={({ pressed }) => [
                styles.settingRow,
                highlightedTarget === "settingsAppVersion" && styles.settingRowHighlighted,
                pressed && styles.settingRowPressed,
              ]}
            >
              <View style={styles.iconContainer}>
                <Info color={theme.colors.primary} size={20} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={styles.settingLabel}>
                  {t("settings.appVersion")}
                </Text>
                <Text style={styles.settingDescription}>
                  {appVersionSummary}
                </Text>
              </View>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Settings Walkthrough Overlay */}
      <SettingsWalkthroughOverlay
        onNext={walkthrough.nextStep}
        onPrev={walkthrough.prevStep}
        onSkip={walkthrough.skipWalkthrough}
        step={walkthrough.currentStep}
        stepIndex={walkthrough.activeStepIndex}
        targetLayout={walkthrough.activeTargetLayout}
        totalSteps={walkthrough.totalSteps}
        visible={walkthrough.isWalkthroughActive}
      />

      <VersionHistoryModal
        blocks={getAllReleaseNotes()}
        visible={isVersionHistoryOpen}
        onClose={() => setIsVersionHistoryOpen(false)}
      />

      <DeveloperMessageModal
        isPro={isPro}
        onClose={() => setIsDeveloperMessageOpen(false)}
        onOpenPro={handleOpenProFromDeveloperMessage}
        visible={isDeveloperMessageOpen}
      />

      <ResetDataModal
        error={resetData.error}
        pending={resetData.pending}
        visible={isResetDataOpen}
        onCancel={() => {
          if (resetData.pending) return;
          resetData.clearError();
          setIsResetDataOpen(false);
        }}
        onConfirm={() => {
          void resetData.resetData().then((completed) => {
            if (completed) setIsResetDataOpen(false);
          });
        }}
      />

      <ThemePickerModal
        isFollowingSystem={isFollowingSystem}
        selectedThemeId={themeId}
        themes={availableThemes}
        visible={isThemePickerOpen}
        onClose={() => setIsThemePickerOpen(false)}
        onFollowSystem={() => setFollowSystem(true)}
        onSelectTheme={setThemeId}
      />

      <HexColorsModal
        visible={isHexColorsOpen}
        onClose={() => setIsHexColorsOpen(false)}
      />

      <KaiChatSettingsModal
        mode={chatMode}
        onClose={() => setIsChatSettingsOpen(false)}
        onOpenKnowledge={() => router.push("/kai-knowledge")}
        onSelectMode={setChatMode}
        visible={isChatSettingsOpen}
      />

      <GesturesSettingsModal
        onClose={() => setIsGesturesModalOpen(false)}
        onSelectShakeAction={setShakeAction}
        onTestShake={() => triggerShakeAction()}
        shakeAction={shakeAction}
        visible={isGesturesModalOpen}
      />

      <HapticFeedbackSettingsModal
        onClose={() => setIsHapticsModalOpen(false)}
        visible={isHapticsModalOpen}
      />

      <SoundEffectsSettingsModal
        onClose={() => setIsSoundModalOpen(false)}
        visible={isSoundModalOpen}
      />

      {isExpensePickerOpen ? (
        <SettingsDefaultAccountPickerModal
          allowNoneLabel={t("settings.defaultAccountPickerNone")}
          onClose={() => setIsExpensePickerOpen(false)}
          onSelect={(accountId, pocketId) => {
            try {
              setExpenseAccount(accountId, pocketId);
              setIsExpensePickerOpen(false);
            } catch {
              setToastType("error");
              setToastMessage(t("settings.preferenceSaveError"));
            }
          }}
          selectedAccountId={defaultExpenseAccountId}
          selectedPocketId={defaultExpensePocketId}
          title={t("settings.defaultExpenseTitle")}
        />
      ) : null}

      {isIncomePickerOpen ? (
        <SettingsDefaultAccountPickerModal
          allowNoneLabel={t("settings.defaultAccountPickerNone")}
          onClose={() => setIsIncomePickerOpen(false)}
          onSelect={(accountId, pocketId) => {
            try {
              setIncomeAccount(accountId, pocketId);
              setIsIncomePickerOpen(false);
            } catch {
              setToastType("error");
              setToastMessage(t("settings.preferenceSaveError"));
            }
          }}
          selectedAccountId={defaultIncomeAccountId}
          selectedPocketId={defaultIncomePocketId}
          title={t("settings.defaultIncomeTitle")}
        />
      ) : null}

      <SecuritySettingsModal
        onClose={() => {
          setIsSecurityOpen(false);
        }}
        visible={isSecurityOpen}
      />

      <ProPaywallModal
        onClose={() => setIsPaywallOpen(false)}
        visible={isPaywallOpen}
      />

      <EditNicknameModal
        currentNickname={nickname}
        onCancel={() => setIsNicknameModalOpen(false)}
        onSave={setNickname}
        visible={isNicknameModalOpen}
      />

      <WalkthroughIntroModal
        visible={walkthroughIntro.isIntroVisible}
        title={t("settingsWalkthrough.introTitle")}
        subtitle={t("settingsWalkthrough.introSubtitle")}
        message={t("settingsWalkthrough.introMessage")}
        icon={<SettingsIcon color={theme.colors.primary} size={32} />}
        onStart={walkthroughIntro.handleStart}
        onSkip={walkthroughIntro.handleSkip}
      />

      <NotificationModal
        message={notificationModal.message}
        onClose={() => setNotificationModal((prev) => ({ ...prev, visible: false }))}
        title={notificationModal.title}
        variant={notificationModal.variant}
        visible={notificationModal.visible}
      />

      </PageContainer>

      <AnchoredAdDock placement="settings" />

      <AppToast
        includeSafeArea
        message={toastMessage ?? ""}
        onClose={() => setToastMessage(null)}
        variant={toastType}
        visible={Boolean(toastMessage)}
      />
    </View>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    screenWrapper: {
      flex: 1,
    },
    interactionBlocker: {
      ...StyleSheet.absoluteFill,
      backgroundColor: "transparent",
      zIndex: 99999,
    },
    container: {
      gap: theme.spacing.xl,
      paddingTop: theme.spacing.lg,
    },
    section: {
      gap: theme.spacing.sm,
    },
    sectionTitle: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.bold,
      letterSpacing: 0.8,
      paddingHorizontal: theme.spacing.xs,
    },
    sectionHint: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      lineHeight: theme.typography.lineHeight.xs,
      paddingHorizontal: theme.spacing.xs,
    },
    toggleRow: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.md,
      justifyContent: "space-between",
      minHeight: 56,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
    },
    card: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      overflow: "hidden",
      ...theme.shadows.card,
    },
    settingRow: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.md,
      minHeight: 68,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
    },
    settingRowHighlighted: {
      backgroundColor: theme.colors.primary + "18",
      borderColor: theme.colors.primary,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1.5,
    },
    settingRowPressed: {
      backgroundColor: theme.colors.surfaceMuted,
    },
    iconContainer: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.medium,
      flexShrink: 0,
      height: 40,
      justifyContent: "center",
      width: 40,
    },
    dangerIconContainer: {
      backgroundColor: `${theme.colors.danger}18`,
    },
    rowDivider: {
      backgroundColor: theme.colors.border,
      height: 1,
      marginLeft: theme.spacing.lg + 40 + theme.spacing.md,
    },
    settingCopy: {
      flex: 1,
      gap: 2,
      minWidth: 0,
    },
    settingLabel: {
      flexShrink: 1,
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    settingDescription: {
      color: theme.colors.textMuted,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.xs,
    },
    rowAccessory: {
      alignItems: "center",
      flexDirection: "row",
      flexShrink: 0,
      gap: theme.spacing.xs,
    },
    countBadge: {
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.round,
      minWidth: 28,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
    },
    countBadgeText: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.xs,
      fontVariant: ["tabular-nums"],
      fontWeight: theme.typography.fontWeight.semibold,
      textAlign: "center",
    },
    dangerLabel: {
      color: theme.colors.danger,
    },
    titleRow: {
      flexWrap: "wrap",
      rowGap: 4,
      alignItems: "center",
      flexDirection: "row",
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
  });
}
