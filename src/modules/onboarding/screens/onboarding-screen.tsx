import { useEffect, useRef, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  ArrowLeft,
  Check,
  CloudDownload,
  Database,
  FlaskConical,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react-native";

import { KeyboardAwareForm } from "@/components/keyboard-aware-form";
import { NotificationModal } from "@/components/notification-modal";
import { APP_BRAND } from "@/constants/brand";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { GoogleDriveBackupPanel } from "@/modules/google-drive-backup";
import { OnboardingOptionCard } from "@/modules/onboarding/components/onboarding-option-card";
import {
  GuidedAccountChoiceStep,
  GuidedAccountStep,
  GuidedCurrencyStep,
  GuidedLanguageStep,
  GuidedNicknameStep,
  GuidedNotificationsStep,
  GuidedReadyStep,
  GuidedWelcomeStep,
  PrimaryButton,
} from "@/modules/onboarding/components/guided-onboarding-steps";
import { useNotificationSettings } from "@/modules/notifications";
import { useWorkspace } from "@/modules/onboarding/providers/workspace-provider";
import { useCurrencyPreferences } from "@/modules/currencies";
import {
  openingAmountInput,
  type InitialAccountTemplate,
} from "@/modules/accounts";
import { useLocalization } from "@/infrastructure/localization";
import { useRouter } from "expo-router";
import { DataImportScreenContent } from "@/modules/data-import";
import { WalkthroughRegistryProvider } from "@/modules/walkthrough";

type OnboardingStep =
  | "welcome"
  | "nickname"
  | "language"
  | "currency"
  | "accountChoice"
  | "account"
  | "import"
  | "notifications"
  | "ready"
  | "fullSetup"
  | "manual"
  | "recommended"
  | "sample"
  | "restore";

export function OnboardingScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const workspace = useWorkspace();
  const { preferences: currencyPreferences } = useCurrencyPreferences();
  const { t } = useLocalization();
  const {
    settings,
    updateSetting,
    saveError,
    clearSaveError,
    loadError,
    isLoading: isReminderSettingsLoading,
    retryLoad: retryReminderSettingsLoad,
  } = useNotificationSettings();
  const pendingResume = workspace.pendingResume;
  const resumedFromImport =
    !workspace.personalSetupRequested && pendingResume.hasRetainedImport;
  const hasExplicitPendingCurrency =
    !workspace.personalSetupRequested && Boolean(pendingResume.explicitCurrency);
  const userEditedCurrencyRef = useRef(false);

  const [step, setStep] = useState<OnboardingStep>(() =>
    resumedFromImport ? "notifications" : "welcome",
  );
  const [nickname, setNickname] = useState("");
  const [guidedCurrency, setGuidedCurrency] = useState(
    () =>
      (hasExplicitPendingCurrency ? pendingResume.explicitCurrency : null) ??
      currencyPreferences.defaultCurrency,
  );
  const [accountStrategy, setAccountStrategy] = useState<
    "custom" | "recommended" | "manual" | "import"
  >(() => (resumedFromImport ? "import" : "custom"));
  const [accountTemplate, setAccountTemplate] =
    useState<InitialAccountTemplate>("cash");
  const [accountName, setAccountName] = useState("");
  const [openingAmountMinor, setOpeningAmountMinor] = useState(0);
  const [importedAccountCount, setImportedAccountCount] = useState(() =>
    resumedFromImport ? pendingResume.importedAccountCount : 0,
  );
  const [sampleExitHubOpen, setSampleExitHubOpen] = useState(false);
  const [isReminderUpdating, setIsReminderUpdating] = useState(false);
  const [reminderPermissionDenied, setReminderPermissionDenied] = useState(false);

  useEffect(() => {
    if (!hasExplicitPendingCurrency && !userEditedCurrencyRef.current) {
      setGuidedCurrency(currencyPreferences.defaultCurrency);
    }
  }, [currencyPreferences.defaultCurrency, hasExplicitPendingCurrency]);

  const handleChangeGuidedCurrency = (code: string) => {
    userEditedCurrencyRef.current = true;
    setGuidedCurrency(code);
  };

  const handleToggleDailyReminder = async (val: boolean) => {
    if (isReminderUpdating || workspace.busy) {
      return;
    }
    setIsReminderUpdating(true);
    setReminderPermissionDenied(false);
    clearSaveError();
    try {
      const result = await updateSetting("dailyReminderEnabled", val);
      if (!result.ok && result.reason === "permission") {
        setReminderPermissionDenied(true);
      }
    } finally {
      setIsReminderUpdating(false);
    }
  };

  const reminderStepBusy =
    workspace.busy || isReminderUpdating || isReminderSettingsLoading;

  useEffect(() => {
    if (!workspace.personalSetupRequested) {
      setSampleExitHubOpen(false);
    }
  }, [workspace.personalSetupRequested]);

  const isGuidedFlexStep =
    step === "welcome" ||
    step === "nickname" ||
    step === "language" ||
    step === "currency" ||
    step === "accountChoice" ||
    step === "account" ||
    step === "notifications" ||
    step === "ready";

  const goBack = () => {
    workspace.clearError();
    if (
      workspace.personalSetupRequested &&
      step === "welcome" &&
      sampleExitHubOpen
    ) {
      setSampleExitHubOpen(false);
      return;
    }
    if (workspace.personalSetupRequested && step === "welcome") {
      workspace.cancelPersonalSetup();
      return;
    }
    if (step === "nickname") {
      setStep("welcome");
      return;
    }
    if (step === "language") {
      setStep("nickname");
      return;
    }
    if (step === "currency") {
      setStep("language");
      return;
    }
    if (step === "accountChoice") {
      setStep("currency");
      return;
    }
    if (step === "account") {
      setStep("accountChoice");
      return;
    }
    if (step === "import") {
      setStep("accountChoice");
      return;
    }
    if (step === "notifications") {
      setStep(
        accountStrategy === "custom"
          ? "account"
          : accountStrategy === "import" && importedAccountCount === 0
            ? "import"
            : "accountChoice",
      );
      return;
    }
    if (step === "ready") {
      setStep("notifications");
      return;
    }
    if (step === "fullSetup" || step === "manual" || step === "recommended" || step === "sample" || step === "restore") {
      setStep(workspace.personalSetupRequested ? "welcome" : "welcome");
      return;
    }
    setStep("welcome");
  };

  const backAccessibilityLabel =
    workspace.personalSetupRequested && step === "welcome"
      ? sampleExitHubOpen
        ? t("onboarding.backToPersonalSetupChoices")
        : t("onboarding.returnToSampleWorkspace")
      : step === "nickname" ||
          step === "fullSetup" ||
          step === "manual" ||
          step === "recommended" ||
          step === "sample" ||
          step === "restore"
        ? t("onboarding.backToWelcome")
        : t("onboarding.backToPreviousStep");

  const localizedWorkspaceError = workspace.errorKey
    ? t(workspace.errorKey)
    : workspace.error ?? "";

  const stepBody = (
        <View style={[styles.container, isGuidedFlexStep && styles.guidedContainer]}>
          {(step !== "welcome" || workspace.personalSetupRequested) ? (
            <Pressable
              accessibilityLabel={backAccessibilityLabel}
              accessibilityRole="button"
              disabled={workspace.busy}
              onPress={goBack}
              style={({ pressed }) => [
                styles.backButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <ArrowLeft color={theme.colors.textSecondary} size={18} />
              <Text style={styles.backText}>
                {workspace.personalSetupRequested && step === "welcome"
                  ? sampleExitHubOpen
                    ? t("onboarding.backToSetupChoices")
                    : t("onboarding.backToSample")
                  : t("onboarding.back")}
              </Text>
            </Pressable>
          ) : null}

          <View style={styles.brandRow}>
            <Image
              accessibilityLabel={t("onboarding.logoAccessibilityLabel", {
                name: APP_BRAND.name,
              })}
              source={APP_BRAND.logo}
              style={styles.logo}
            />
            <View style={styles.brandCopy}>
              <Text style={styles.brandName}>{APP_BRAND.name}</Text>
              <Text style={styles.brandTagline}>{APP_BRAND.tagline}</Text>
            </View>
          </View>

          {step === "welcome" ? (
            workspace.personalSetupRequested ? (
              sampleExitHubOpen ? (
                <View style={styles.guidedStepHost}>
                  <GuidedWelcomeStep
                    disabled={workspace.busy}
                    onGetStarted={() => {
                      workspace.clearError();
                      setStep("nickname");
                    }}
                    onRestore={() => {
                      workspace.clearError();
                      setStep("restore");
                    }}
                    onSample={() => {
                      workspace.clearError();
                      setStep("sample");
                    }}
                  />
                </View>
              ) : (
                <View style={styles.guidedStepHost}>
                  <ScrollView
                    contentContainerStyle={styles.sampleExitScrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    style={styles.sampleExitScroll}
                  >
                    <WelcomeStep
                      disabled={workspace.busy}
                      personalOnly
                      onBrowseAllSetupOptions={() => {
                        workspace.clearError();
                        setSampleExitHubOpen(true);
                      }}
                      onChoose={(nextStep) => {
                        workspace.clearError();
                        setStep(nextStep);
                      }}
                    />
                  </ScrollView>
                </View>
              )
            ) : (
              <View style={styles.guidedStepHost}>
                <GuidedWelcomeStep
                  disabled={workspace.busy}
                  onGetStarted={() => {
                    workspace.clearError();
                    setStep("nickname");
                  }}
                  onRestore={() => {
                    workspace.clearError();
                    setStep("restore");
                  }}
                  onSample={() => {
                    workspace.clearError();
                    setStep("sample");
                  }}
                />
              </View>
            )
          ) : null}

          {step === "nickname" ? (
            <View style={styles.guidedStepHost}>
              <GuidedNicknameStep
                disabled={workspace.busy}
                nickname={nickname}
                onChangeNickname={setNickname}
                onContinue={() => {
                  workspace.clearError();
                  setStep("language");
                }}
              />
            </View>
          ) : null}

          {step === "language" ? (
            <View style={styles.guidedStepHost}>
              <GuidedLanguageStep
                nickname={nickname}
                onContinue={() => {
                  workspace.clearError();
                  setStep("currency");
                }}
              />
            </View>
          ) : null}

          {step === "currency" ? (
            <View style={styles.guidedStepHost}>
              <GuidedCurrencyStep
                nickname={nickname}
                onChange={handleChangeGuidedCurrency}
                onContinue={() => {
                  workspace.clearError();
                  setStep("accountChoice");
                }}
                selectedCode={guidedCurrency}
              />
            </View>
          ) : null}

          {step === "accountChoice" ? (
            <View style={styles.guidedStepHost}>
              <GuidedAccountChoiceStep
                busy={workspace.busy}
                importedAccountCount={importedAccountCount}
                nickname={nickname}
                onChooseStrategy={(chosenStrategy) => {
                  workspace.clearError();
                  setAccountStrategy(chosenStrategy);
                  if (chosenStrategy === "custom") {
                    setStep("account");
                  } else if (chosenStrategy === "import") {
                    setStep("import");
                  } else {
                    setStep("notifications");
                  }
                }}
                onContinueWithImported={() => {
                  workspace.clearError();
                  setAccountStrategy("import");
                  setStep("notifications");
                }}
              />
            </View>
          ) : null}

          {step === "account" ? (
            <View style={styles.guidedStepHost}>
              <GuidedAccountStep
                accountName={accountName}
                busy={workspace.busy}
                currencyCode={guidedCurrency}
                nickname={nickname}
                onChangeName={setAccountName}
                onChangeOpeningAmountMinor={setOpeningAmountMinor}
                onChangeTemplate={setAccountTemplate}
                onContinue={() => {
                  workspace.clearError();
                  setStep("notifications");
                }}
                openingAmountMinor={openingAmountMinor}
                template={accountTemplate}
              />
            </View>
          ) : null}

          {step === "notifications" ? (
            <View style={styles.guidedStepHost}>
              <GuidedNotificationsStep
                busy={reminderStepBusy}
                currencyCode={pendingResume.explicitCurrency ?? guidedCurrency}
                dailyReminderEnabled={settings.dailyReminderEnabled}
                nickname={nickname}
                onClearReminderFeedback={() => {
                  setReminderPermissionDenied(false);
                  clearSaveError();
                }}
                onContinue={() => {
                  if (isReminderUpdating) return;
                  workspace.clearError();
                  setStep("ready");
                }}
                onRetryReminderSettingsLoad={retryReminderSettingsLoad}
                onToggleDailyReminder={handleToggleDailyReminder}
                reminderLoadError={loadError}
                reminderPermissionDenied={reminderPermissionDenied}
                reminderSaveError={saveError}
                resumedImportedAccountCount={
                  resumedFromImport ? importedAccountCount : 0
                }
              />
            </View>
          ) : null}

          {step === "ready" ? (
            <View style={styles.guidedStepHost}>
              <GuidedReadyStep
                accountName={accountName}
                accountStrategy={accountStrategy}
                busy={workspace.busy}
                currencyCode={guidedCurrency}
                dailyReminderEnabled={settings.dailyReminderEnabled}
                importedAccountCount={importedAccountCount}
                nickname={nickname}
                onFinish={async () => {
                  await workspace.completeGuidedSetup({
                    currencyCode: guidedCurrency,
                    nickname,
                    accountStrategy,
                    account:
                      accountStrategy === "custom"
                        ? {
                            name: accountName,
                            openingAmount: openingAmountInput(
                              openingAmountMinor,
                              guidedCurrency,
                            ),
                            template: accountTemplate,
                          }
                        : undefined,
                  });
                }}
              />
            </View>
          ) : null}

          {step === "fullSetup" ? (
            <View style={styles.stepContent}>
              <StepHeading
                description={t("onboarding.fullSetupDescription")}
                title={t("onboarding.fullSetupTitle")}
              />
              <View style={styles.optionList}>
                <OnboardingOptionCard
                  badge={t("onboarding.recommendedBadge")}
                  description={t("onboarding.recommendedSetupDescription")}
                  disabled={workspace.busy}
                  icon={<Sparkles color={theme.colors.primary} size={23} />}
                  onPress={() => setStep("recommended")}
                  title={t("onboarding.recommendedSetupTitle")}
                />
                <OnboardingOptionCard
                  description={t("onboarding.manualSetupDescription")}
                  disabled={workspace.busy}
                  icon={<Wallet color={theme.colors.textSecondary} size={23} />}
                  onPress={() => setStep("manual")}
                  title={t("onboarding.manualSetupTitle")}
                />
              </View>
            </View>
          ) : null}

          {step === "manual" ? (
            <View style={styles.stepContent}>
              <StepHeading
                description={t("onboarding.manualConfirmDescription")}
                title={t("onboarding.manualSetupTitle")}
              />

              {workspace.state.mode === "sample" ? (
                <View style={styles.infoCard}>
                  <ShieldCheck color={theme.colors.info} size={20} />
                  <Text style={styles.infoText}>
                    {t("onboarding.manualSampleReplaceWarning")}
                  </Text>
                </View>
              ) : null}

              <View style={styles.samplePreview}>
                {[
                  t("onboarding.manualBullet1"),
                  t("onboarding.manualBullet2"),
                  t("onboarding.manualBullet3"),
                  t("onboarding.manualBullet4"),
                ].map((item) => (
                  <View key={item} style={styles.bulletRow}>
                    <Check color={theme.colors.success} size={18} />
                    <Text style={styles.bulletText}>{item}</Text>
                  </View>
                ))}
              </View>

              <Text style={styles.helperText}>
                {t("onboarding.manualHelperText")}
              </Text>
              <PrimaryButton
                disabled={workspace.busy}
                label={t("onboarding.manualConfirmCta")}
                loading={workspace.busy}
                onPress={() => void workspace.completeManualSetup()}
              />
            </View>
          ) : null}

          {step === "recommended" ? (
            <View style={styles.stepContent}>
              <StepHeading
                description={t("onboarding.recommendedConfirmDescription")}
                title={t("onboarding.recommendedSetupTitle")}
              />

              {workspace.state.mode === "sample" ? (
                <View style={styles.infoCard}>
                  <ShieldCheck color={theme.colors.info} size={20} />
                  <Text style={styles.infoText}>
                    {t("onboarding.recommendedSampleReplaceWarning")}
                  </Text>
                </View>
              ) : null}

              <View style={styles.samplePreview}>
                <Sparkles color={theme.colors.primary} size={20} />
                {[
                  t("onboarding.recommendedBullet1"),
                  t("onboarding.recommendedBullet2"),
                  t("onboarding.recommendedBullet3"),
                  t("onboarding.recommendedBullet4"),
                ].map((item) => (
                  <View key={item} style={styles.bulletRow}>
                    <Check color={theme.colors.success} size={18} />
                    <Text style={styles.bulletText}>{item}</Text>
                  </View>
                ))}
              </View>

              <PrimaryButton
                disabled={workspace.busy}
                label={t("onboarding.recommendedConfirmCta")}
                loading={workspace.busy}
                onPress={() => void workspace.completeRecommendedSetup()}
              />
            </View>
          ) : null}

          {step === "sample" ? (
            <View style={styles.stepContent}>
              <StepHeading
                description={t("onboarding.samplePreviewDescription")}
                title={t("onboarding.welcomeSampleTitle")}
              />

              <View style={styles.samplePreview}>
                <View style={styles.samplePreviewHeader}>
                  <View style={styles.sampleIcon}>
                    <FlaskConical color={theme.colors.info} size={25} />
                  </View>
                  <View style={styles.samplePreviewCopy}>
                    <Text style={styles.samplePreviewTitle}>
                      {t("onboarding.samplePreviewWhatsIncluded")}
                    </Text>
                    <Text style={styles.samplePreviewDescription}>
                      {t("onboarding.samplePreviewDatesNote")}
                    </Text>
                  </View>
                </View>

                {[
                  t("onboarding.samplePreviewBullet1"),
                  t("onboarding.samplePreviewBullet2"),
                  t("onboarding.samplePreviewBullet3"),
                  t("onboarding.samplePreviewBullet4"),
                ].map((item) => (
                  <View key={item} style={styles.bulletRow}>
                    <View style={styles.bulletDot} />
                    <Text style={styles.bulletText}>{item}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.infoCard}>
                <ShieldCheck color={theme.colors.success} size={20} />
                <Text style={styles.infoText}>
                  {t("onboarding.samplePreviewPrivacyNote")}
                </Text>
              </View>

              <PrimaryButton
                disabled={workspace.busy}
                label={t("onboarding.samplePreviewCta")}
                loading={workspace.busy}
                onPress={() => void workspace.loadSampleWorkspace()}
              />
            </View>
          ) : null}

          {step === "restore" ? (
            <View style={styles.stepContent}>
              <StepHeading
                description={t("onboarding.restoreDescription")}
                title={t("onboarding.restoreTitle")}
              />
              <GoogleDriveBackupPanel mode="restore-only" />
              <Text style={styles.restoreFootnote}>
                {t("onboarding.restoreFootnote")}
              </Text>
            </View>
          ) : null}
        </View>
  );

  if (step === "import") {
    return (
      <View style={styles.screen}>
        <WalkthroughRegistryProvider>
          <DataImportScreenContent
            allowOnboarding
            defaultCurrency={guidedCurrency}
            initialKind="accounts"
            lockKind
            onCancel={() => {
              workspace.clearError();
              setStep("accountChoice");
            }}
            onComplete={(result) => {
              workspace.clearError();
              setImportedAccountCount((prev) => prev + result.imported);
              setStep("notifications");
            }}
          />
        </WalkthroughRegistryProvider>

        <NotificationModal
          message={localizedWorkspaceError}
          onClose={workspace.clearError}
          title={t("onboarding.workspaceErrorTitle")}
          variant="error"
          visible={Boolean(workspace.error)}
        />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {isGuidedFlexStep ? (
        <View style={[styles.guidedScreen, styles.scrollContent]}>
          {stepBody}
        </View>
      ) : (
        <KeyboardAwareForm
          contentContainerStyle={styles.scrollContent}
          contentInsetAdjustmentBehavior="automatic"
        >
          {stepBody}
        </KeyboardAwareForm>
      )}

      <NotificationModal
        message={localizedWorkspaceError}
        onClose={workspace.clearError}
        title={t("onboarding.workspaceErrorTitle")}
        variant="error"
        visible={Boolean(workspace.error)}
      />
    </View>
  );
}

function WelcomeStep({
  disabled,
  onBrowseAllSetupOptions,
  onChoose,
  personalOnly,
}: {
  disabled: boolean;
  onBrowseAllSetupOptions?: () => void;
  onChoose: (step: Exclude<OnboardingStep, "welcome">) => void;
  personalOnly: boolean;
}) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();

  return (
    <View style={styles.stepContent}>
      <StepHeading
        description={
          personalOnly
            ? t("onboarding.sampleExitDescription")
            : t("onboarding.welcomeChoicesDescription")
        }
        title={
          personalOnly
            ? t("onboarding.sampleExitTitle")
            : t("onboarding.welcomeChoicesTitle")
        }
      />
      <View style={styles.optionList}>
        <OnboardingOptionCard
          badge={t("onboarding.recommendedBadge")}
          description={t("onboarding.welcomeRecommendedDesc")}
          disabled={disabled}
          icon={<Sparkles color={theme.colors.primary} size={23} />}
          onPress={() => onChoose("recommended")}
          title={t("onboarding.recommendedSetupTitle")}
        />
        <OnboardingOptionCard
          description={t("onboarding.welcomeManualDesc")}
          disabled={disabled}
          icon={<Wallet color={theme.colors.textSecondary} size={23} />}
          onPress={() => onChoose("manual")}
          title={t("onboarding.manualSetupTitle")}
        />
        {!personalOnly ? (
          <>
            <OnboardingOptionCard
              description={t("onboarding.welcomeSampleDesc")}
              disabled={disabled}
              icon={<Database color={theme.colors.info} size={23} />}
              onPress={() => onChoose("sample")}
              title={t("onboarding.welcomeSampleTitle")}
            />
            <OnboardingOptionCard
              description={t("onboarding.welcomeRestoreDesc")}
              disabled={disabled}
              icon={<CloudDownload color={theme.colors.success} size={23} />}
              onPress={() => onChoose("restore")}
              title={t("onboarding.restoreBackup")}
            />
          </>
        ) : null}
      </View>
      {personalOnly && onBrowseAllSetupOptions ? (
        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          onPress={onBrowseAllSetupOptions}
          style={({ pressed }) => [
            styles.allSetupOptionsLink,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.allSetupOptionsLinkText}>
            {t("onboarding.allSetupOptions")}
          </Text>
        </Pressable>
      ) : null}
      <View style={styles.privacyRow}>
        <ShieldCheck color={theme.colors.textMuted} size={16} />
        <Text style={styles.privacyText}>
          {t("onboarding.privacyOfflineNote")}
        </Text>
      </View>
    </View>
  );
}

function StepHeading({ title, description }: { title: string; description: string }) {
  const styles = useThemeStyles(createStyles);
  return (
    <View style={styles.heading}>
      <Text accessibilityRole="header" style={styles.headingTitle}>
        {title}
      </Text>
      <Text style={styles.headingDescription}>{description}</Text>
    </View>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    screen: {
      backgroundColor: theme.colors.background,
      flex: 1,
    },
    scrollContent: {
      alignItems: "center",
      flexGrow: 1,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.xxl,
    },
    guidedStepHost: {
      flex: 1,
      minHeight: 0,
      width: "100%",
    },
    sampleExitScroll: {
      flex: 1,
    },
    sampleExitScrollContent: {
      flexGrow: 1,
      paddingBottom: theme.spacing.md,
    },
    container: {
      gap: theme.spacing.xl,
      maxWidth: 720,
      width: "100%",
    },
    guidedScreen: {
      flex: 1,
    },
    guidedContainer: {
      flex: 1,
    },
    backButton: {
      alignItems: "center",
      alignSelf: "flex-start",
      flexDirection: "row",
      gap: theme.spacing.sm,
      minHeight: 44,
      paddingHorizontal: theme.spacing.sm,
    },
    backText: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    brandRow: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.md,
    },
    logo: {
      borderRadius: theme.borderRadius.large,
      height: 56,
      width: 56,
    },
    brandCopy: {
      flex: 1,
      gap: theme.spacing.xs,
    },
    brandName: {
      color: theme.colors.primary,
      fontSize: theme.typography.fontSize.xl,
      fontWeight: theme.typography.fontWeight.bold,
    },
    brandTagline: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.sm,
    },
    stepContent: {
      gap: theme.spacing.xl,
    },
    heading: {
      gap: theme.spacing.sm,
    },
    headingTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.display,
      fontWeight: theme.typography.fontWeight.bold,
      letterSpacing: -0.7,
      lineHeight: theme.typography.lineHeight.display,
    },
    headingDescription: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.base,
      lineHeight: theme.typography.lineHeight.base,
      maxWidth: 620,
    },
    optionList: {
      gap: theme.spacing.md,
    },
    allSetupOptionsLink: {
      alignSelf: "center",
      minHeight: 44,
      justifyContent: "center",
      paddingHorizontal: theme.spacing.md,
    },
    allSetupOptionsLinkText: {
      color: theme.colors.primary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
      textAlign: "center",
    },
    privacyRow: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.sm,
      justifyContent: "center",
      paddingHorizontal: theme.spacing.lg,
    },
    privacyText: {
      color: theme.colors.textMuted,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.xs,
      lineHeight: theme.typography.lineHeight.xs,
      textAlign: "center",
    },
    infoCard: {
      alignItems: "flex-start",
      backgroundColor: `${theme.colors.info}10`,
      borderColor: `${theme.colors.info}35`,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      flexDirection: "row",
      gap: theme.spacing.md,
      padding: theme.spacing.lg,
    },
    infoText: {
      color: theme.colors.textSecondary,
      flex: 1,
      fontSize: theme.typography.fontSize.sm,
      lineHeight: theme.typography.lineHeight.sm,
    },
    helperText: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      lineHeight: theme.typography.lineHeight.xs,
    },
    samplePreview: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      gap: theme.spacing.md,
      padding: theme.spacing.xl,
      ...theme.shadows.card,
    },
    samplePreviewHeader: {
      alignItems: "flex-start",
      flexDirection: "row",
      gap: theme.spacing.md,
    },
    sampleIcon: {
      alignItems: "center",
      backgroundColor: `${theme.colors.info}14`,
      borderRadius: theme.borderRadius.medium,
      height: 48,
      justifyContent: "center",
      width: 48,
    },
    samplePreviewCopy: {
      flex: 1,
      gap: theme.spacing.xs,
    },
    samplePreviewTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.lg,
      fontWeight: theme.typography.fontWeight.bold,
    },
    samplePreviewDescription: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      lineHeight: theme.typography.lineHeight.sm,
    },
    bulletRow: {
      alignItems: "flex-start",
      flexDirection: "row",
      gap: theme.spacing.md,
    },
    bulletDot: {
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.round,
      height: 7,
      marginTop: 7,
      width: 7,
    },
    bulletText: {
      color: theme.colors.textSecondary,
      flex: 1,
      fontSize: theme.typography.fontSize.sm,
      lineHeight: theme.typography.lineHeight.sm,
    },
    primaryButton: {
      alignItems: "center",
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.medium,
      flexDirection: "row",
      gap: theme.spacing.sm,
      justifyContent: "center",
      minHeight: 52,
      paddingHorizontal: theme.spacing.xl,
      paddingVertical: theme.spacing.md,
    },
    primaryButtonPressed: {
      opacity: 0.85,
    },
    primaryButtonDisabled: {
      opacity: 0.6,
    },
    primaryButtonText: {
      color: theme.colors.onPrimary,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.bold,
    },
    buttonPressed: {
      opacity: 0.7,
    },
    restoreFootnote: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      lineHeight: theme.typography.lineHeight.xs,
      textAlign: "center",
    },
  });
}
