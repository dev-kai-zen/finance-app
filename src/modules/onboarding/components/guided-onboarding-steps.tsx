import { useMemo, useState } from "react";
import {
  AccessibilityInfo,
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocales } from "expo-localization";
import { AlertCircle, Check, Clock, FileSpreadsheet, Layers, Search, Sparkles, Wallet, X } from "lucide-react-native";
import { CURRENCY_SYMBOLS } from "@/utils/currency";

import {
  AmountCalculatorField,
  AmountCalculatorModal,
  ThemedSwitch,
} from "@/components";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import {
  CURRENCY_NAMES,
  SUPPORTED_CURRENCY_CODES,
} from "@/modules/currencies";
import {
  getSupportedLanguage,
  resolveSupportedLocale,
  SUPPORTED_LANGUAGES,
  translateForLocale,
  useLanguageSelection,
  useLocalization,
  type LanguagePreference,
} from "@/infrastructure/localization";
import type { InitialAccountTemplate } from "@/modules/accounts";
import {
  GUIDED_ONBOARDING_PROGRESS_INDEX,
  GUIDED_ONBOARDING_STEP_COUNT,
} from "@/modules/onboarding/constants/guided-onboarding.constants";
import { OnboardingOptionCard } from "@/modules/onboarding/components/onboarding-option-card";
import { OnboardingStepShell } from "@/modules/onboarding/components/onboarding-step-shell";

const ACCOUNT_TEMPLATES: Array<{
  id: InitialAccountTemplate;
  labelKey: string;
}> = [
  { id: "cash", labelKey: "onboarding.accountTemplateCash" },
  { id: "bank", labelKey: "onboarding.accountTemplateBank" },
  { id: "ewallet", labelKey: "onboarding.accountTemplateEwallet" },
  { id: "savings", labelKey: "onboarding.accountTemplateSavings" },
];

const guidedProgress = GUIDED_ONBOARDING_PROGRESS_INDEX;
const guidedTotal = GUIDED_ONBOARDING_STEP_COUNT;

export function GuidedWelcomeStep({
  disabled,
  onGetStarted,
  onRestore,
  onSample,
  onFullSetup,
}: {
  disabled: boolean;
  onGetStarted: () => void;
  onRestore: () => void;
  onSample: () => void;
  onFullSetup?: () => void;
}) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();

  return (
    <OnboardingStepShell
      description={t("onboarding.welcomeDescription")}
      scrollVariant="unified"
      footer={
        <View style={styles.footerStack}>
          <PrimaryButton
            disabled={disabled}
            label={t("onboarding.getStarted")}
            loading={false}
            onPress={onGetStarted}
          />
          <View style={styles.quietLinks}>
            <QuietLink disabled={disabled} label={t("onboarding.restoreBackup")} onPress={onRestore} />
            <QuietLink disabled={disabled} label={t("onboarding.seeExample")} onPress={onSample} />
          </View>
        </View>
      }
      progressIndex={guidedProgress.welcome}
      progressTotal={guidedTotal}
      title={t("onboarding.welcomeTitle")}
    >
      <View style={styles.bulletList}>
        {[1, 2, 3].map((index) => (
          <View key={index} style={styles.bulletRow}>
            <Check color={theme.colors.success} size={18} />
            <Text style={styles.bulletText}>
              {t(`onboarding.welcomePoint${index}` as never)}
            </Text>
          </View>
        ))}
      </View>
    </OnboardingStepShell>
  );
}

export function GuidedNicknameStep({
  nickname,
  onChangeNickname,
  onContinue,
  disabled,
}: {
  nickname: string;
  onChangeNickname: (name: string) => void;
  onContinue: () => void;
  disabled: boolean;
}) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();

  return (
    <OnboardingStepShell
      description={t("onboarding.nicknameDescription")}
      footer={
        <PrimaryButton
          disabled={disabled || !nickname.trim()}
          label={t("onboarding.continue")}
          loading={false}
          onPress={onContinue}
        />
      }
      progressIndex={guidedProgress.nickname}
      progressTotal={guidedTotal}
      title={t("onboarding.nicknameTitle")}
    >
      <Text style={styles.fieldLabel}>{t("onboarding.nicknameLabel")}</Text>
      <TextInput
        autoCapitalize="words"
        autoCorrect={false}
        maxLength={40}
        onChangeText={onChangeNickname}
        placeholder={t("onboarding.nicknamePlaceholder")}
        placeholderTextColor={theme.colors.textMuted}
        style={styles.textInput}
        value={nickname}
      />
      <Text style={styles.helperText}>{t("onboarding.nicknameHint")}</Text>
    </OnboardingStepShell>
  );
}

export function GuidedLanguageStep({
  nickname,
  onContinue,
}: {
  nickname?: string;
  onContinue: () => void;
}) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { preference, t } = useLocalization();
  const deviceLanguageCode = useLocales()[0]?.languageCode;
  const { pendingLanguage, saveError, selectLanguage, retrySave } =
    useLanguageSelection({
      onSuccess: (savedPreference) => {
        const savedLocale = resolveSupportedLocale(
          savedPreference,
          deviceLanguageCode,
        );
        const savedLabel =
          savedPreference === "system"
            ? translateForLocale(savedLocale, "language.systemDefault")
            : getSupportedLanguage(savedLocale).nativeName;
        AccessibilityInfo?.announceForAccessibility?.(
          translateForLocale(savedLocale, "language.selectedAccessibility", {
            language: savedLabel,
          }),
        );
      },
    });

  const title = nickname?.trim()
    ? t("onboarding.languageTitleAssisted", { name: nickname.trim() })
    : t("onboarding.languageTitle");
  const description = nickname?.trim()
    ? t("onboarding.languageDescriptionAssisted")
    : t("onboarding.languageDescription");

  const isSystemPending = pendingLanguage === "system";
  const isSystemSaved = preference === "system";
  const isSystemHighlighted =
    pendingLanguage !== null ? isSystemPending : isSystemSaved;

  return (
    <OnboardingStepShell
      description={description}
      footer={
        <PrimaryButton
          disabled={pendingLanguage !== null}
          label={t("onboarding.continue")}
          loading={false}
          onPress={onContinue}
        />
      }
      progressIndex={guidedProgress.language}
      progressTotal={guidedTotal}
      title={title}
    >
      {saveError ? (
        <View
          accessibilityLiveRegion="assertive"
          accessibilityRole="alert"
          style={styles.languageErrorBanner}
        >
          <View style={styles.languageErrorContent}>
            <AlertCircle color={theme.colors.danger} size={18} />
            <Text style={styles.languageErrorText}>
              {t("language.saveErrorMessage")}
            </Text>
          </View>
          <Pressable
            accessibilityLabel={t("common.retry")}
            accessibilityRole="button"
            onPress={retrySave}
            style={({ pressed }) => [
              styles.languageRetryButton,
              pressed && styles.languageRetryButtonPressed,
            ]}
          >
            <Text style={styles.languageRetryButtonText}>
              {t("common.retry")}
            </Text>
          </Pressable>
        </View>
      ) : null}
      <View style={styles.optionList}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{
            selected: isSystemSaved,
            busy: isSystemPending,
            disabled: pendingLanguage !== null,
          }}
          disabled={pendingLanguage !== null}
          onPress={() => selectLanguage("system")}
          style={({ pressed }) => [
            styles.choiceRow,
            isSystemHighlighted && styles.choiceRowActive,
            pressed && styles.choiceRowPressed,
          ]}
        >
          <View style={styles.choiceCopy}>
            <Text style={styles.choiceLabel}>{t("language.systemDefault")}</Text>
          </View>
          {isSystemPending ? (
            <ActivityIndicator color={theme.colors.primary} size="small" />
          ) : isSystemHighlighted ? (
            <Check color={theme.colors.primary} size={18} />
          ) : null}
        </Pressable>
        {SUPPORTED_LANGUAGES.map((language) => {
          const isPending = pendingLanguage === language.code;
          const isSaved = preference === language.code;
          const isHighlighted =
            pendingLanguage !== null ? isPending : isSaved;

          return (
            <Pressable
              key={language.code}
              accessibilityRole="button"
              accessibilityState={{
                selected: isSaved,
                busy: isPending,
                disabled: pendingLanguage !== null,
              }}
              disabled={pendingLanguage !== null}
              onPress={() => selectLanguage(language.code)}
              style={({ pressed }) => [
                styles.choiceRow,
                isHighlighted && styles.choiceRowActive,
                pressed && styles.choiceRowPressed,
              ]}
            >
              <View style={styles.choiceCopy}>
                <Text style={styles.choiceLabel}>{language.nativeName}</Text>
              </View>
              {isPending ? (
                <ActivityIndicator color={theme.colors.primary} size="small" />
              ) : isHighlighted ? (
                <Check color={theme.colors.primary} size={18} />
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </OnboardingStepShell>
  );
}

export function GuidedCurrencyStep({
  nickname,
  selectedCode,
  onChange,
  onContinue,
}: {
  nickname?: string;
  selectedCode: string;
  onChange: (code: string) => void;
  onContinue: () => void;
}) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const [search, setSearch] = useState("");

  const filteredCodes = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) {
      return SUPPORTED_CURRENCY_CODES;
    }
    return SUPPORTED_CURRENCY_CODES.filter((code) => {
      const name = CURRENCY_NAMES[code]?.toLowerCase() ?? "";
      const symbol = CURRENCY_SYMBOLS[code]?.toLowerCase() ?? "";
      const lowerCode = code.toLowerCase();
      return lowerCode.includes(q) || name.includes(q) || symbol.includes(q);
    });
  }, [search]);

  const title = nickname?.trim()
    ? t("onboarding.currencyTitleAssisted", { name: nickname.trim() })
    : t("onboarding.currencyTitle");
  const description = nickname?.trim()
    ? t("onboarding.currencyDescriptionAssisted")
    : t("onboarding.currencyDescription");

  return (
    <OnboardingStepShell
      description={description}
      footer={
        <PrimaryButton
          disabled={false}
          label={t("onboarding.continue")}
          loading={false}
          onPress={onContinue}
        />
      }
      pinnedHeader={
        <View style={styles.searchBox}>
          <Search color={theme.colors.textMuted} size={18} />
          <TextInput
            accessibilityLabel={t("onboarding.currencySearchPlaceholder")}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder={t("onboarding.currencySearchPlaceholder")}
            placeholderTextColor={theme.colors.textMuted}
            returnKeyType="search"
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 ? (
            <Pressable
              accessibilityLabel={t("onboarding.clearSearch")}
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => setSearch("")}
              style={({ pressed }) => [styles.searchClearBtn, pressed && { opacity: 0.7 }]}
            >
              <X color={theme.colors.textSecondary} size={16} />
            </Pressable>
          ) : null}
        </View>
      }
      progressIndex={guidedProgress.currency}
      progressTotal={guidedTotal}
      showScrollHint
      title={title}
    >
      {filteredCodes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            {t("onboarding.currencyNoResults", { query: search })}
          </Text>
        </View>
      ) : (
        <View style={styles.optionList}>
          {filteredCodes.map((code) => {
            const active = selectedCode === code;
            return (
              <Pressable
                key={code}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => onChange(code)}
                style={({ pressed }) => [
                  styles.choiceRow,
                  active && styles.choiceRowActive,
                  pressed && styles.choiceRowPressed,
                ]}
              >
                <View style={styles.choiceCopy}>
                  <Text style={styles.choiceLabel}>{code}</Text>
                  <Text style={styles.choiceHint}>{CURRENCY_NAMES[code]}</Text>
                </View>
                {active ? <Check color={theme.colors.primary} size={18} /> : null}
              </Pressable>
            );
          })}
        </View>
      )}

      <View style={styles.infoCard}>
        <AlertCircle color={theme.colors.info} size={18} />
        <Text style={styles.infoText}>{t("onboarding.currencyHint")}</Text>
      </View>
    </OnboardingStepShell>
  );
}

export function GuidedAccountChoiceStep({
  nickname,
  onChooseStrategy,
  onContinueWithImported,
  importedAccountCount = 0,
  busy,
}: {
  nickname?: string;
  onChooseStrategy: (strategy: "custom" | "recommended" | "manual" | "import") => void;
  onContinueWithImported?: () => void;
  importedAccountCount?: number;
  busy: boolean;
}) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();

  const title = nickname?.trim()
    ? t("onboarding.accountSetupChoiceTitleAssisted", { name: nickname.trim() })
    : t("onboarding.accountSetupChoiceTitle");
  const description = nickname?.trim()
    ? t("onboarding.accountSetupChoiceDescriptionAssisted")
    : t("onboarding.accountSetupChoiceDescription");

  return (
    <OnboardingStepShell
      description={description}
      progressIndex={guidedProgress.account}
      progressTotal={guidedTotal}
      showScrollHint
      title={title}
    >
      <View style={styles.cardsList}>
        {importedAccountCount > 0 && onContinueWithImported ? (
          <OnboardingOptionCard
            badge={t("onboarding.accountChoiceResumeImportBadge")}
            description={t("onboarding.accountChoiceResumeImportDesc", {
              count: importedAccountCount,
            })}
            disabled={busy}
            icon={<Check color={theme.colors.success} size={23} />}
            onPress={onContinueWithImported}
            title={t("onboarding.accountChoiceResumeImportTitle")}
          />
        ) : null}
        <OnboardingOptionCard
          description={t("onboarding.accountChoiceSingleDesc")}
          disabled={busy}
          icon={<Wallet color={theme.colors.textSecondary} size={23} />}
          onPress={() => onChooseStrategy("custom")}
          title={t("onboarding.accountChoiceSingleTitle")}
        />
        <OnboardingOptionCard
          badge={t("onboarding.accountChoiceRecommendedBadge")}
          description={t("onboarding.accountChoiceRecommendedDesc")}
          disabled={busy}
          icon={<Sparkles color={theme.colors.primary} size={23} />}
          onPress={() => onChooseStrategy("recommended")}
          title={t("onboarding.accountChoiceRecommendedTitle")}
        />
        <OnboardingOptionCard
          description={t("onboarding.accountChoiceImportDesc")}
          disabled={busy}
          icon={<FileSpreadsheet color={theme.colors.textSecondary} size={23} />}
          onPress={() => onChooseStrategy("import")}
          title={t("onboarding.accountChoiceImportTitle")}
        />
        <OnboardingOptionCard
          description={t("onboarding.accountChoiceManualDesc")}
          disabled={busy}
          icon={<Layers color={theme.colors.textSecondary} size={23} />}
          onPress={() => onChooseStrategy("manual")}
          title={t("onboarding.accountChoiceManualTitle")}
        />
      </View>
    </OnboardingStepShell>
  );
}

export function GuidedAccountStep({
  nickname,
  accountName,
  currencyCode,
  openingAmountMinor,
  template,
  onChangeName,
  onChangeOpeningAmountMinor,
  onChangeTemplate,
  onContinue,
  busy,
}: {
  nickname?: string;
  accountName: string;
  currencyCode: string;
  openingAmountMinor: number;
  template: InitialAccountTemplate;
  onChangeName: (value: string) => void;
  onChangeOpeningAmountMinor: (minorUnits: number) => void;
  onChangeTemplate: (value: InitialAccountTemplate) => void;
  onContinue: () => void;
  busy: boolean;
}) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const [calculatorOpen, setCalculatorOpen] = useState(false);

  const title = nickname?.trim()
    ? t("onboarding.accountTitleAssisted", { name: nickname.trim() })
    : t("onboarding.accountTitle");
  const description = nickname?.trim()
    ? t("onboarding.accountDescriptionAssisted")
    : t("onboarding.accountDescription");

  return (
    <OnboardingStepShell
      description={description}
      footer={
        <PrimaryButton
          disabled={busy || !accountName.trim()}
          label={t("onboarding.continue")}
          loading={busy}
          onPress={onContinue}
        />
      }
      progressIndex={guidedProgress.account}
      progressTotal={guidedTotal}
      title={title}
    >
      {/* 1. Account Name First */}
      <Text style={styles.fieldLabel}>{t("onboarding.accountNameLabel")}</Text>
      <TextInput
        maxLength={100}
        onChangeText={onChangeName}
        placeholder={t("onboarding.accountNamePlaceholder")}
        placeholderTextColor={theme.colors.textMuted}
        style={styles.textInput}
        value={accountName}
      />

      {/* 2. Account Type Second */}
      <Text style={styles.fieldLabel}>{t("onboarding.accountTypeLabel")}</Text>
      <View style={styles.chipRow}>
        {ACCOUNT_TEMPLATES.map((item) => {
          const active = template === item.id;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => onChangeTemplate(item.id)}
              style={[
                styles.chip,
                active && {
                  backgroundColor: `${theme.colors.primary}18`,
                  borderColor: theme.colors.primary,
                },
              ]}
            >
              <Text style={[styles.chipText, active && { color: theme.colors.primary }]}>
                {t(item.labelKey as never)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* 3. How Much is in now? Third */}
      <AmountCalculatorField
        amountMinorUnits={openingAmountMinor}
        currencyCode={currencyCode}
        label={t("onboarding.openingBalanceLabel")}
        onOpenCalculator={() => setCalculatorOpen(true)}
        showCurrencyPill={false}
        showSignToggle={false}
      />
      <Text style={styles.helperText}>{t("onboarding.openingBalanceHint")}</Text>
      <AmountCalculatorModal
        currencyCode={currencyCode}
        initialMinorUnits={openingAmountMinor}
        onClose={() => setCalculatorOpen(false)}
        onConfirm={(minorUnits) => {
          onChangeOpeningAmountMinor(Math.abs(minorUnits));
          setCalculatorOpen(false);
        }}
        title={t("onboarding.openingBalanceLabel")}
        visible={calculatorOpen}
      />
    </OnboardingStepShell>
  );
}

export function GuidedNotificationsStep({
  nickname,
  dailyReminderEnabled,
  onToggleDailyReminder,
  onContinue,
  onClearReminderFeedback,
  onRetryReminderSettingsLoad,
  reminderLoadError,
  reminderPermissionDenied,
  reminderSaveError,
  resumedImportedAccountCount = 0,
  currencyCode,
  busy = false,
}: {
  nickname?: string;
  dailyReminderEnabled: boolean;
  onToggleDailyReminder: (val: boolean) => void | Promise<void>;
  onContinue: () => void;
  onClearReminderFeedback: () => void;
  onRetryReminderSettingsLoad: () => void;
  reminderLoadError?: string | null;
  reminderPermissionDenied?: boolean;
  reminderSaveError?: string | null;
  resumedImportedAccountCount?: number;
  currencyCode?: string;
  busy?: boolean;
}) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();

  const title = nickname?.trim()
    ? t("onboarding.notificationsTitleAssisted", { name: nickname.trim() })
    : t("onboarding.notificationsTitle");
  const description = nickname?.trim()
    ? t("onboarding.notificationsDescriptionAssisted")
    : t("onboarding.notificationsDescription");

  return (
    <OnboardingStepShell
      description={description}
      footer={
        <PrimaryButton
          disabled={busy}
          label={t("onboarding.continue")}
          loading={busy}
          onPress={onContinue}
        />
      }
      progressIndex={guidedProgress.notifications}
      progressTotal={guidedTotal}
      title={title}
    >
      <View style={styles.toggleCardList}>
        {reminderLoadError ? (
          <View style={styles.languageErrorBanner}>
            <View style={styles.languageErrorContent}>
              <AlertCircle color={theme.colors.danger} size={18} />
              <Text style={styles.languageErrorText}>
                {t("settings.remindersLoadFailedSubtitle")}
              </Text>
            </View>
            <Pressable
              accessibilityLabel={t("common.retry")}
              accessibilityRole="button"
              disabled={busy}
              onPress={onRetryReminderSettingsLoad}
              style={({ pressed }) => [
                styles.languageRetryButton,
                pressed && styles.languageRetryButtonPressed,
              ]}
            >
              <Text style={styles.languageRetryButtonText}>{t("common.retry")}</Text>
            </Pressable>
          </View>
        ) : null}

        {reminderSaveError ? (
          <View style={styles.languageErrorBanner}>
            <View style={styles.languageErrorContent}>
              <AlertCircle color={theme.colors.danger} size={18} />
              <Text style={styles.languageErrorText}>
                {t("settings.remindersSaveFailedSubtitle")}
              </Text>
            </View>
            <Pressable
              accessibilityLabel={t("common.ok")}
              accessibilityRole="button"
              disabled={busy}
              onPress={onClearReminderFeedback}
              style={({ pressed }) => [
                styles.languageRetryButton,
                pressed && styles.languageRetryButtonPressed,
              ]}
            >
              <Text style={styles.languageRetryButtonText}>{t("common.ok")}</Text>
            </Pressable>
          </View>
        ) : null}

        {reminderPermissionDenied ? (
          <View style={styles.infoCard}>
            <AlertCircle color={theme.colors.warning} size={18} />
            <Text style={styles.infoText}>
              {t("reminders.settings.permissionRequiredMessage")}
            </Text>
          </View>
        ) : null}

        {resumedImportedAccountCount > 0 && currencyCode ? (
          <View style={styles.infoCard}>
            <Check color={theme.colors.success} size={18} />
            <Text style={styles.infoText}>
              {t("onboarding.resumedImportNotice", {
                count: resumedImportedAccountCount,
                currency: currencyCode,
              })}
            </Text>
          </View>
        ) : null}

        <Pressable
          accessible
          accessibilityHint={t("onboarding.dailyReminderDesc")}
          accessibilityLabel={t("onboarding.dailyReminderTitle")}
          accessibilityRole="switch"
          accessibilityState={{ checked: dailyReminderEnabled, disabled: busy }}
          disabled={busy}
          onPress={() => onToggleDailyReminder(!dailyReminderEnabled)}
          style={({ pressed }) => [
            styles.toggleCard,
            dailyReminderEnabled && styles.toggleCardActive,
            pressed && styles.choiceRowPressed,
          ]}
        >
          <View style={styles.toggleCardIconContainer}>
            <Clock
              color={
                dailyReminderEnabled
                  ? theme.colors.primary
                  : theme.colors.textSecondary
              }
              size={20}
            />
          </View>
          <View style={styles.toggleCardContent}>
            <Text style={styles.toggleCardTitle}>
              {t("onboarding.dailyReminderTitle")}
            </Text>
            <Text style={styles.toggleCardDescription}>
              {t("onboarding.dailyReminderDesc")}
            </Text>
          </View>
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            pointerEvents="none"
          >
            <ThemedSwitch
              disabled={busy}
              onValueChange={onToggleDailyReminder}
              value={dailyReminderEnabled}
            />
          </View>
        </Pressable>

        <View style={styles.infoCard}>
          <Sparkles color={theme.colors.info} size={18} />
          <Text style={styles.infoText}>{t("onboarding.notificationsTip")}</Text>
        </View>
      </View>
    </OnboardingStepShell>
  );
}

export function GuidedReadyStep({
  nickname,
  accountName,
  accountStrategy = "custom",
  importedAccountCount = 0,
  currencyCode,
  dailyReminderEnabled,
  busy,
  onFinish,
}: {
  nickname?: string;
  accountName: string;
  accountStrategy?: "custom" | "recommended" | "manual" | "import";
  importedAccountCount?: number;
  currencyCode: string;
  dailyReminderEnabled?: boolean;
  busy: boolean;
  onFinish: () => void;
}) {
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();

  const title = nickname?.trim()
    ? t("onboarding.readyTitleAssisted", { name: nickname.trim() })
    : t("onboarding.readyTitle");
  const description = nickname?.trim()
    ? t("onboarding.readyDescriptionAssisted")
    : t("onboarding.readyDescription");

  return (
    <OnboardingStepShell
      description={description}
      footer={
        <PrimaryButton
          disabled={busy}
          label={t("onboarding.finishSetup")}
          loading={busy}
          onPress={onFinish}
        />
      }
      progressIndex={guidedProgress.ready}
      progressTotal={guidedTotal}
      title={title}
    >
      <View style={styles.summaryCard}>
        {nickname?.trim() ? (
          <Text style={styles.summaryLine}>
            {t("onboarding.readyNickname", { name: nickname.trim() })}
          </Text>
        ) : null}
        <Text style={styles.summaryLine}>
          {t("onboarding.readyCurrency", { currency: currencyCode })}
        </Text>
        <Text style={styles.summaryLine}>
          {accountStrategy === "recommended"
            ? t("onboarding.readyAccountRecommended")
            : accountStrategy === "manual"
              ? t("onboarding.readyAccountManual")
              : accountStrategy === "import"
                ? importedAccountCount > 0
                  ? t("onboarding.readyAccountImported", { count: importedAccountCount })
                  : t("onboarding.readyAccountImport")
                : t("onboarding.readyAccount", {
                    name: accountName.trim() || t("onboarding.accountTemplateCash"),
                  })}
        </Text>
        {dailyReminderEnabled ? (
          <Text style={styles.summaryLine}>
            {t("onboarding.readyDailyReminder")}
          </Text>
        ) : null}
      </View>

      <View style={styles.tourTipCard}>
        <Sparkles color="#00A3FF" size={18} />
        <View style={styles.tourTipCopy}>
          <Text style={styles.tourTipTitle}>
            {t("onboarding.readyTourTipTitle")}
          </Text>
          <Text style={styles.tourTipMessage}>
            {t("onboarding.readyTourTipMessage")}
          </Text>
        </View>
      </View>
    </OnboardingStepShell>
  );
}


function QuietLink({
  disabled,
  label,
  onPress,
}: {
  disabled: boolean;
  label: string;
  onPress: () => void;
}) {
  const styles = useThemeStyles(createStyles);
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.quietLink, pressed && { opacity: 0.7 }]}
    >
      <Text style={styles.quietLinkText}>{label}</Text>
    </Pressable>
  );
}

export function PrimaryButton({
  disabled,
  label,
  loading,
  onPress,
}: {
  disabled: boolean;
  label: string;
  loading: boolean;
  onPress: () => void;
}) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ busy: loading, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryButton,
        pressed && styles.primaryButtonPressed,
        disabled && styles.primaryButtonDisabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={theme.colors.onPrimary} size="small" />
      ) : null}
      <Text style={styles.primaryButtonText}>{label}</Text>
    </Pressable>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    footerStack: { gap: theme.spacing.md },
    bulletList: { gap: theme.spacing.sm },
    bulletRow: {
      alignItems: "flex-start",
      flexDirection: "row",
      gap: theme.spacing.md,
    },
    bulletText: {
      color: theme.colors.textSecondary,
      flex: 1,
      fontSize: theme.typography.fontSize.sm,
      lineHeight: theme.typography.lineHeight.sm,
    },
    quietLinks: {
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    quietLink: { minHeight: 44, justifyContent: "center" },
    quietLinkText: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    optionList: { gap: theme.spacing.xs },
    cardsList: { gap: theme.spacing.md },
    choiceRow: {
      alignItems: "center",
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flexDirection: "row",
      gap: theme.spacing.sm,
      justifyContent: "space-between",
      minHeight: 52,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
    },
    choiceRowActive: {
      borderColor: `${theme.colors.primary}55`,
      backgroundColor: `${theme.colors.primary}0D`,
    },
    choiceRowPressed: { opacity: 0.85 },
    choiceCopy: { flex: 1, gap: 2, minWidth: 0 },
    choiceLabel: {
      color: theme.colors.textPrimary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    choiceHint: {
      color: theme.colors.textMuted,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.xs,
    },
    fieldLabel: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.bold,
      letterSpacing: 0.6,
    },
    chipRow: { flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm },
    chip: {
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.round,
      borderWidth: 1,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    chipText: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.medium,
    },
    textInput: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.base,
      minHeight: 48,
      paddingHorizontal: theme.spacing.md,
    },
    helperText: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
    },
    infoCard: {
      alignItems: "flex-start",
      backgroundColor: `${theme.colors.info}10`,
      borderColor: `${theme.colors.info}35`,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flexDirection: "row",
      gap: theme.spacing.md,
      marginTop: theme.spacing.sm,
      padding: theme.spacing.md,
    },
    infoText: {
      color: theme.colors.textSecondary,
      flex: 1,
      fontSize: theme.typography.fontSize.sm,
      lineHeight: theme.typography.lineHeight.sm,
    },
    languageErrorBanner: {
      alignItems: "center",
      backgroundColor: `${theme.colors.danger}12`,
      borderColor: `${theme.colors.danger}40`,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      justifyContent: "space-between",
      marginBottom: theme.spacing.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    languageErrorContent: {
      alignItems: "center",
      flex: 1,
      flexDirection: "row",
      gap: theme.spacing.sm,
      minWidth: 160,
    },
    languageErrorText: {
      color: theme.colors.danger,
      flex: 1,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.medium,
      minWidth: 0,
    },
    languageRetryButton: {
      alignItems: "center",
      backgroundColor: theme.colors.danger,
      borderRadius: theme.borderRadius.medium,
      justifyContent: "center",
      minHeight: 44,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
    },
    languageRetryButtonPressed: {
      opacity: 0.82,
    },
    languageRetryButtonText: {
      color: theme.colors.onPrimary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    summaryCard: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      gap: theme.spacing.sm,
      padding: theme.spacing.lg,
    },
    summaryLine: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
    },
    tourTipCard: {
      alignItems: "flex-start",
      backgroundColor: `${theme.colors.primary}10`,
      borderColor: `${theme.colors.primary}30`,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      flexDirection: "row",
      gap: theme.spacing.sm,
      marginTop: theme.spacing.md,
      padding: theme.spacing.md,
    },
    tourTipCopy: {
      flex: 1,
      gap: 2,
    },
    tourTipTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.bold,
    },
    tourTipMessage: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.xs,
      lineHeight: theme.typography.lineHeight.sm,
    },
    toggleCardList: {
      gap: theme.spacing.md,
    },
    toggleCard: {
      alignItems: "flex-start",
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flexDirection: "row",
      gap: theme.spacing.md,
      minHeight: 64,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
    },
    toggleCardActive: {
      borderColor: `${theme.colors.primary}55`,
      backgroundColor: `${theme.colors.primary}08`,
    },
    toggleCardIconContainer: {
      alignItems: "center",
      backgroundColor: `${theme.colors.primary}14`,
      borderRadius: theme.borderRadius.round,
      height: 40,
      justifyContent: "center",
      marginTop: 2,
      width: 40,
    },
    toggleCardContent: {
      flex: 1,
      gap: 2,
      minWidth: 0,
    },
    toggleCardTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    toggleCardDescription: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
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
    primaryButtonPressed: { opacity: 0.85 },
    primaryButtonDisabled: { opacity: 0.6 },
    primaryButtonText: {
      color: theme.colors.onPrimary,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.bold,
    },
    searchBox: {
      alignItems: "center",
      alignSelf: "stretch",
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flexDirection: "row",
      flexShrink: 1,
      gap: theme.spacing.sm,
      minHeight: 46,
      minWidth: 0,
      paddingHorizontal: theme.spacing.md,
      marginBottom: theme.spacing.sm,
    },
    searchInput: {
      color: theme.colors.textPrimary,
      flex: 1,
      fontSize: theme.typography.fontSize.sm,
      paddingVertical: theme.spacing.sm,
    },
    searchClearBtn: {
      padding: theme.spacing.xs,
    },
    emptyContainer: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: theme.spacing.xl,
    },
    emptyText: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.sm,
      textAlign: "center",
    },
  });
}
