import { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  CalendarClock,
  ChevronRight,
  Clock,
  CreditCard,
  Crown,
  PieChart,
  Send,
  ShieldAlert,
  Sparkles,
  Target,
} from "lucide-react-native";

import { AppButton, ModalScreenHeader, NotificationModal, ThemedSwitch } from "@/components";
import { PageContainer } from "@/components/page-container";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import {
  toIntlLocaleTag,
  useLocalization,
} from "@/infrastructure/localization";
import { ProFeatureModal, useProGuard } from "@/modules/pro";
import { TransactionDateTimePickerModal } from "@/modules/transactions";
import { ReminderLeadDaysSelector } from "../components/reminder-lead-days-selector";
import { useNotificationPermission } from "../hooks/use-notification-permission";
import { useNotificationSettings } from "../hooks/use-notification-settings";
import { sendTestNotification } from "../services/send-test-notification.service";
import type { ReminderSettings } from "../types/notification.types";

type ActivePickerTarget =
  | "dailyReminderTime"
  | "monthlySummaryReminderTime"
  | "creditCardsReminderTime"
  | "scheduledTransactionsReminderTime"
  | null;

export function ReminderSettingsScreen() {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { locale, t } = useLocalization();
  const { hasPermission, openSettings, requestPermission } =
    useNotificationPermission();
  const {
    settings,
    isLoading,
    loadError,
    saveError,
    retryLoad,
    clearSaveError,
    toggleLeadDay,
    updateSetting,
    syncWarning,
    isRetryingSync,
    retryReminderSync,
  } = useNotificationSettings();
  const { isPro, guardAction, paywallVisible, closePaywall, guardMeta } =
    useProGuard();

  const [activePicker, setActivePicker] = useState<ActivePickerTarget>(null);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [noticeModal, setNoticeModal] = useState<{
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

  const handleToggleProSetting = (
    key: keyof ReminderSettings,
    val: boolean,
    title: string,
    description: string,
  ) => {
    if (val && !isPro) {
      guardAction(
        () => {
          void updateSetting(key, true);
        },
        {
          featureTitle: title,
          featureDescription: description,
        },
      );
      return;
    }
    void updateSetting(key, val);
  };

  const formatTimeDisplay = (timeStr: string): string => {
    const parts = timeStr.split(":");
    const h = Number.parseInt(parts[0] || "0", 10);
    const m = Number.parseInt(parts[1] || "0", 10);
    if (!Number.isNaN(h) && !Number.isNaN(m)) {
      try {
        const sampleDate = new Date(2026, 0, 1, h, m, 0, 0);
        return new Intl.DateTimeFormat(toIntlLocaleTag(locale), {
          hour: "numeric",
          minute: "2-digit",
        }).format(sampleDate);
      } catch {
        // Fall back to standard 12-hour format if Intl is unavailable
      }
    }
    const period = h >= 12 ? "PM" : "AM";
    const displayH = h % 12 === 0 ? 12 : h % 12;
    const displayM = m < 10 ? `0${m}` : `${m}`;
    return `${displayH}:${displayM} ${period}`;
  };

  const getPickerInitialDate = (target: ActivePickerTarget): Date => {
    const date = new Date();
    let timeStr = "09:00";
    if (target === "dailyReminderTime") {
      timeStr = settings.dailyReminderTime;
    } else if (target === "monthlySummaryReminderTime") {
      timeStr = settings.monthlySummaryReminderTime;
    } else if (target === "creditCardsReminderTime") {
      timeStr = settings.creditCardsReminderTime;
    } else if (target === "scheduledTransactionsReminderTime") {
      timeStr = settings.scheduledTransactionsReminderTime;
    }
    const [h, m] = timeStr.split(":");
    date.setHours(Number.parseInt(h || "9", 10), Number.parseInt(m || "0", 10), 0, 0);
    return date;
  };

  const handleTimeConfirm = (date: Date) => {
    if (!activePicker) return;
    const h = date.getHours().toString().padStart(2, "0");
    const m = date.getMinutes().toString().padStart(2, "0");
    const timeStr = `${h}:${m}`;

    void updateSetting(activePicker, timeStr);
    setActivePicker(null);
  };

  const handleSendTest = async () => {
    if (Platform.OS === "web") {
      setNoticeModal({
        visible: true,
        title: t("reminders.settings.webNoticeTitle"),
        message: t("reminders.settings.webNoticeMessage"),
        variant: "info",
      });
      return;
    }

    setIsSendingTest(true);
    try {
      const result = await sendTestNotification(locale);
      if (result === "sent") {
        setNoticeModal({
          visible: true,
          title: t("reminders.settings.testSentTitle"),
          message: t("reminders.settings.testSentMessage"),
          variant: "success",
        });
      } else if (result === "permission_denied") {
        setNoticeModal({
          visible: true,
          title: t("reminders.settings.permissionRequiredTitle"),
          message: t("reminders.settings.permissionRequiredMessage"),
          variant: "warning",
        });
      } else {
        setNoticeModal({
          visible: true,
          title: t("reminders.settings.testFailedTitle"),
          message: t("reminders.settings.testFailedMessage"),
          variant: "error",
        });
      }
    } finally {
      setIsSendingTest(false);
    }
  };

  return (
    <View style={styles.screenWrapper}>
      <ModalScreenHeader
        backAccessibilityLabel={t("common.goBack")}
        title={t("reminders.settings.screenTitle")}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
      >
        <PageContainer>
          {isLoading ? (
            <View style={styles.loadingState}>
              <ActivityIndicator color={theme.colors.primary} size="large" />
            </View>
          ) : loadError ? (
            <View style={styles.errorCard}>
              <View style={styles.permissionHeader}>
                <View style={styles.errorIconBadge}>
                  <AlertTriangle color={theme.colors.danger} size={20} />
                </View>
                <View style={styles.permissionTextContainer}>
                  <Text style={styles.permissionTitle}>
                    {t("settings.remindersLoadFailedTitle")}
                  </Text>
                  <Text style={styles.permissionSubtitle}>
                    {t("settings.remindersLoadFailedSubtitle")}
                  </Text>
                </View>
              </View>
              <View style={styles.permissionButtonRow}>
                <AppButton
                  label={t("common.retry")}
                  onPress={retryLoad}
                  size="medium"
                  variant="secondary"
                />
              </View>
            </View>
          ) : (
            <>
          {/* Save Failure Error Banner */}
          {saveError ? (
            <View style={styles.errorCard}>
              <View style={styles.permissionHeader}>
                <View style={styles.errorIconBadge}>
                  <AlertTriangle color={theme.colors.danger} size={20} />
                </View>
                <View style={styles.permissionTextContainer}>
                  <Text style={styles.permissionTitle}>
                    {t("settings.remindersSaveFailedTitle")}
                  </Text>
                  <Text style={styles.permissionSubtitle}>
                    {t("settings.remindersSaveFailedSubtitle")}
                  </Text>
                </View>
              </View>
              <View style={styles.permissionButtonRow}>
                <AppButton
                  label={t("common.ok")}
                  onPress={clearSaveError}
                  size="medium"
                  variant="secondary"
                />
              </View>
            </View>
          ) : null}

          {/* Permission Warning Banner */}
          {hasPermission === false ? (
            <View style={styles.permissionCard}>
              <View style={styles.permissionHeader}>
                <View style={styles.permissionIconBadge}>
                  <AlertTriangle color={theme.colors.warning} size={20} />
                </View>
                <View style={styles.permissionTextContainer}>
                  <Text style={styles.permissionTitle}>
                    {t("reminders.settings.notificationsDisabledTitle")}
                  </Text>
                  <Text style={styles.permissionSubtitle}>
                    {t("reminders.settings.notificationsDisabledSubtitle")}
                  </Text>
                </View>
              </View>
              <View style={styles.permissionButtonRow}>
                <AppButton
                  label={t("reminders.settings.enableNotifications")}
                  onPress={async () => {
                    const granted = await requestPermission();
                    if (!granted) {
                      await openSettings();
                    }
                  }}
                  size="medium"
                  variant="secondary"
                />
              </View>
            </View>
          ) : null}

          {/* Sync Failure Warning Banner */}
          {syncWarning && hasPermission !== false ? (
            <View style={styles.permissionCard}>
              <View style={styles.permissionHeader}>
                <View style={styles.permissionIconBadge}>
                  <AlertTriangle color={theme.colors.warning} size={20} />
                </View>
                <View style={styles.permissionTextContainer}>
                  <Text style={styles.permissionTitle}>
                    {t("settings.remindersSyncFailedTitle")}
                  </Text>
                  <Text style={styles.permissionSubtitle}>
                    {t("settings.remindersSyncFailedSubtitle")}
                  </Text>
                </View>
              </View>
              <View style={styles.permissionButtonRow}>
                <AppButton
                  label={t("common.retry")}
                  loading={isRetryingSync}
                  onPress={() => {
                    void retryReminderSync();
                  }}
                  size="medium"
                  variant="secondary"
                />
              </View>
            </View>
          ) : null}

          {/* Section: Periodic Reminders */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {t("reminders.settings.sectionPeriodic")}
            </Text>
            <View style={styles.card}>
              {/* Daily Reminder */}
              <View style={styles.row}>
                <View style={[styles.iconContainer, styles.dailyIconContainer]}>
                  <Bell color={theme.colors.primary} size={20} />
                </View>
                <View style={styles.settingCopy}>
                  <Text style={styles.rowTitle}>
                    {t("reminders.settings.dailyTitle")}
                  </Text>
                  <Text style={styles.rowSubtitle}>
                    {t("reminders.settings.dailySubtitle")}
                  </Text>
                </View>
                <ThemedSwitch
                  accessibilityLabel={t("reminders.settings.dailySwitchA11y")}
                  onValueChange={(val) => {
                    void updateSetting("dailyReminderEnabled", val);
                  }}
                  value={settings.dailyReminderEnabled}
                />
              </View>

              {settings.dailyReminderEnabled ? (
                <>
                  <View style={styles.divider} />
                  <Pressable
                    accessibilityLabel={t("reminders.settings.dailyTimeA11y", {
                      time: formatTimeDisplay(settings.dailyReminderTime),
                    })}
                    accessibilityRole="button"
                    onPress={() => setActivePicker("dailyReminderTime")}
                    style={({ pressed }) => [
                      styles.selectableRow,
                      pressed && styles.selectableRowPressed,
                    ]}
                  >
                    <View style={styles.iconContainer}>
                      <Clock color={theme.colors.textSecondary} size={18} />
                    </View>
                    <View style={styles.settingCopy}>
                      <Text style={styles.rowTitle}>
                        {t("reminders.settings.dailyTimeTitle")}
                      </Text>
                      <Text style={styles.rowSubtitle}>
                        {t("reminders.settings.dailyTimeSubtitle")}
                      </Text>
                    </View>
                    <View style={styles.timeBadge}>
                      <Text style={styles.timeBadgeText}>
                        {formatTimeDisplay(settings.dailyReminderTime)}
                      </Text>
                      <ChevronRight color={theme.colors.textMuted} size={18} />
                    </View>
                  </Pressable>
                </>
              ) : null}

              <View style={styles.rowDivider} />

              {/* Monthly Financial Summary */}
              <View style={styles.row}>
                <View
                  style={[styles.iconContainer, styles.monthlyIconContainer]}
                >
                  <BarChart3 color={theme.colors.accent} size={20} />
                </View>
                <View style={styles.settingCopy}>
                  <View style={styles.titleRow}>
                    <Text style={styles.rowTitle}>
                      {t("reminders.settings.monthlyTitle")}
                    </Text>
                    {!isPro && (
                      <View style={styles.proChip}>
                        <Crown color="#D97706" size={10} />
                        <Text style={styles.proChipText}>
                          {t("reminders.settings.proBadge")}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.rowSubtitle}>
                    {t("reminders.settings.monthlySubtitle")}
                  </Text>
                </View>
                <ThemedSwitch
                  accessibilityLabel={t("reminders.settings.monthlySwitchA11y")}
                  onValueChange={(val) => {
                    handleToggleProSetting(
                      "monthlySummaryReminderEnabled",
                      val,
                      t("pro.locked.remindersMonthlyTitle"),
                      t("pro.locked.remindersMonthlyDesc"),
                    );
                  }}
                  value={settings.monthlySummaryReminderEnabled}
                />
              </View>

              {settings.monthlySummaryReminderEnabled ? (
                <>
                  <View style={styles.divider} />
                  <Pressable
                    accessibilityLabel={t("reminders.settings.monthlyTimeA11y", {
                      time: formatTimeDisplay(
                        settings.monthlySummaryReminderTime,
                      ),
                    })}
                    accessibilityRole="button"
                    onPress={() =>
                      setActivePicker("monthlySummaryReminderTime")
                    }
                    style={({ pressed }) => [
                      styles.selectableRow,
                      pressed && styles.selectableRowPressed,
                    ]}
                  >
                    <View style={styles.iconContainer}>
                      <Clock color={theme.colors.textSecondary} size={18} />
                    </View>
                    <View style={styles.settingCopy}>
                      <Text style={styles.rowTitle}>
                        {t("reminders.settings.monthlyTimeTitle")}
                      </Text>
                      <Text style={styles.rowSubtitle}>
                        {t("reminders.settings.monthlyTimeSubtitle")}
                      </Text>
                    </View>
                    <View style={styles.timeBadge}>
                      <Text style={styles.timeBadgeText}>
                        {formatTimeDisplay(
                          settings.monthlySummaryReminderTime,
                        )}
                      </Text>
                      <ChevronRight color={theme.colors.textMuted} size={18} />
                    </View>
                  </Pressable>
                </>
              ) : null}
            </View>
          </View>

          {/* Section: Credit Card Bills & Limits */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {t("reminders.settings.sectionCreditCards")}
            </Text>
            <View style={styles.card}>
              <View style={styles.row}>
                <View style={[styles.iconContainer, styles.ccIconContainer]}>
                  <CreditCard color={theme.colors.info} size={20} />
                </View>
                <View style={styles.settingCopy}>
                  <View style={styles.titleRow}>
                    <Text style={styles.rowTitle}>
                      {t("reminders.settings.ccBillsTitle")}
                    </Text>
                    {!isPro && (
                      <View style={styles.proChip}>
                        <Crown color="#D97706" size={10} />
                        <Text style={styles.proChipText}>
                          {t("reminders.settings.proBadge")}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.rowSubtitle}>
                    {t("reminders.settings.ccBillsSubtitle")}
                  </Text>
                </View>
                <ThemedSwitch
                  accessibilityLabel={t("reminders.settings.ccBillsSwitchA11y")}
                  onValueChange={(val) => {
                    handleToggleProSetting(
                      "creditCardsReminderEnabled",
                      val,
                      t("pro.locked.remindersCreditCardsTitle"),
                      t("pro.locked.remindersCreditCardsDesc"),
                    );
                  }}
                  value={settings.creditCardsReminderEnabled}
                />
              </View>

              {settings.creditCardsReminderEnabled ? (
                <>
                  <View style={styles.divider} />
                  <Pressable
                    accessibilityLabel={t("reminders.settings.alertTimeA11y", {
                      time: formatTimeDisplay(
                        settings.creditCardsReminderTime,
                      ),
                    })}
                    accessibilityRole="button"
                    onPress={() => setActivePicker("creditCardsReminderTime")}
                    style={({ pressed }) => [
                      styles.selectableRow,
                      pressed && styles.selectableRowPressed,
                    ]}
                  >
                    <View style={styles.iconContainer}>
                      <Clock color={theme.colors.textSecondary} size={18} />
                    </View>
                    <View style={styles.settingCopy}>
                      <Text style={styles.rowTitle}>
                        {t("reminders.settings.alertTimeTitle")}
                      </Text>
                      <Text style={styles.rowSubtitle}>
                        {t("reminders.settings.ccAlertTimeSubtitle")}
                      </Text>
                    </View>
                    <View style={styles.timeBadge}>
                      <Text style={styles.timeBadgeText}>
                        {formatTimeDisplay(settings.creditCardsReminderTime)}
                      </Text>
                      <ChevronRight color={theme.colors.textMuted} size={18} />
                    </View>
                  </Pressable>

                  <View style={styles.nestedSection}>
                    <ReminderLeadDaysSelector
                      onToggleDay={(day) =>
                        toggleLeadDay("creditCardsLeadDays", day)
                      }
                      selectedDays={settings.creditCardsLeadDays}
                    />
                  </View>
                </>
              ) : null}

              <View style={styles.rowDivider} />

              {/* Credit Limit Alert */}
              <View style={styles.row}>
                <View style={[styles.iconContainer, styles.alertIconContainer]}>
                  <ShieldAlert color={theme.colors.warning} size={20} />
                </View>
                <View style={styles.settingCopy}>
                  <View style={styles.titleRow}>
                    <Text style={styles.rowTitle}>
                      {t("reminders.settings.ccLimitTitle")}
                    </Text>
                    {!isPro && (
                      <View style={styles.proChip}>
                        <Crown color="#D97706" size={10} />
                        <Text style={styles.proChipText}>
                          {t("reminders.settings.proBadge")}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.rowSubtitle}>
                    {t("reminders.settings.ccLimitSubtitle")}
                  </Text>
                </View>
                <ThemedSwitch
                  accessibilityLabel={t("reminders.settings.ccLimitSwitchA11y")}
                  onValueChange={(val) => {
                    handleToggleProSetting(
                      "creditLimitAlertsEnabled",
                      val,
                      t("pro.locked.remindersCreditLimitTitle"),
                      t("pro.locked.remindersCreditLimitDesc"),
                    );
                  }}
                  value={settings.creditLimitAlertsEnabled}
                />
              </View>
            </View>
          </View>

          {/* Section: Due Scheduled Transactions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {t("reminders.settings.sectionRecurring")}
            </Text>
            <View style={styles.card}>
              <View style={styles.row}>
                <View
                  style={[styles.iconContainer, styles.schedTxIconContainer]}
                >
                  <CalendarClock color={theme.colors.success} size={20} />
                </View>
                <View style={styles.settingCopy}>
                  <View style={styles.titleRow}>
                    <Text style={styles.rowTitle}>
                      {t("reminders.settings.scheduledTxTitle")}
                    </Text>
                    {!isPro && (
                      <View style={styles.proChip}>
                        <Crown color="#D97706" size={10} />
                        <Text style={styles.proChipText}>
                          {t("reminders.settings.proBadge")}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.rowSubtitle}>
                    {t("reminders.settings.scheduledTxSubtitle")}
                  </Text>
                </View>
                <ThemedSwitch
                  accessibilityLabel={t(
                    "reminders.settings.scheduledTxSwitchA11y",
                  )}
                  onValueChange={(val) => {
                    handleToggleProSetting(
                      "scheduledTransactionsReminderEnabled",
                      val,
                      t("pro.locked.remindersScheduledTitle"),
                      t("pro.locked.remindersScheduledDesc"),
                    );
                  }}
                  value={settings.scheduledTransactionsReminderEnabled}
                />
              </View>

              {settings.scheduledTransactionsReminderEnabled ? (
                <>
                  <View style={styles.divider} />
                  <Pressable
                    accessibilityLabel={t("reminders.settings.alertTimeA11y", {
                      time: formatTimeDisplay(
                        settings.scheduledTransactionsReminderTime,
                      ),
                    })}
                    accessibilityRole="button"
                    onPress={() =>
                      setActivePicker("scheduledTransactionsReminderTime")
                    }
                    style={({ pressed }) => [
                      styles.selectableRow,
                      pressed && styles.selectableRowPressed,
                    ]}
                  >
                    <View style={styles.iconContainer}>
                      <Clock color={theme.colors.textSecondary} size={18} />
                    </View>
                    <View style={styles.settingCopy}>
                      <Text style={styles.rowTitle}>
                        {t("reminders.settings.alertTimeTitle")}
                      </Text>
                      <Text style={styles.rowSubtitle}>
                        {t("reminders.settings.scheduledTxAlertTimeSubtitle")}
                      </Text>
                    </View>
                    <View style={styles.timeBadge}>
                      <Text style={styles.timeBadgeText}>
                        {formatTimeDisplay(
                          settings.scheduledTransactionsReminderTime,
                        )}
                      </Text>
                      <ChevronRight color={theme.colors.textMuted} size={18} />
                    </View>
                  </Pressable>

                  <View style={styles.nestedSection}>
                    <ReminderLeadDaysSelector
                      onToggleDay={(day) =>
                        toggleLeadDay("scheduledTransactionsLeadDays", day)
                      }
                      selectedDays={settings.scheduledTransactionsLeadDays}
                    />
                  </View>
                </>
              ) : null}
            </View>
          </View>

          {/* Section: Budgets & Goals Alerts */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {t("reminders.settings.sectionBudgetsGoals")}
            </Text>
            <View style={styles.card}>
              {/* Budget Threshold Warnings */}
              <View style={styles.row}>
                <View style={[styles.iconContainer, styles.budgetIconContainer]}>
                  <PieChart color={theme.colors.danger} size={20} />
                </View>
                <View style={styles.settingCopy}>
                  <View style={styles.titleRow}>
                    <Text style={styles.rowTitle}>
                      {t("reminders.settings.budgetThresholdTitle")}
                    </Text>
                    {!isPro && (
                      <View style={styles.proChip}>
                        <Crown color="#D97706" size={10} />
                        <Text style={styles.proChipText}>
                          {t("reminders.settings.proBadge")}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.rowSubtitle}>
                    {t("reminders.settings.budgetThresholdSubtitle")}
                  </Text>
                </View>
                <ThemedSwitch
                  accessibilityLabel={t(
                    "reminders.settings.budgetThresholdSwitchA11y",
                  )}
                  onValueChange={(val) => {
                    handleToggleProSetting(
                      "budgetThresholdAlertsEnabled",
                      val,
                      t("pro.locked.remindersBudgetTitle"),
                      t("pro.locked.remindersBudgetDesc"),
                    );
                  }}
                  value={settings.budgetThresholdAlertsEnabled}
                />
              </View>

              <View style={styles.rowDivider} />

              {/* Savings Goal Alerts */}
              <View style={styles.row}>
                <View style={[styles.iconContainer, styles.goalIconContainer]}>
                  <Target color={theme.colors.primary} size={20} />
                </View>
                <View style={styles.settingCopy}>
                  <View style={styles.titleRow}>
                    <Text style={styles.rowTitle}>
                      {t("reminders.settings.goalsTitle")}
                    </Text>
                    {!isPro && (
                      <View style={styles.proChip}>
                        <Crown color="#D97706" size={10} />
                        <Text style={styles.proChipText}>
                          {t("reminders.settings.proBadge")}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.rowSubtitle}>
                    {t("reminders.settings.goalsSubtitle")}
                  </Text>
                </View>
                <ThemedSwitch
                  accessibilityLabel={t("reminders.settings.goalsSwitchA11y")}
                  onValueChange={(val) => {
                    handleToggleProSetting(
                      "savingsGoalAlertsEnabled",
                      val,
                      t("pro.locked.remindersGoalsTitle"),
                      t("pro.locked.remindersGoalsDesc"),
                    );
                  }}
                  value={settings.savingsGoalAlertsEnabled}
                />
              </View>
            </View>
          </View>

          {/* Section: Diagnostic Test Notification */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {t("reminders.settings.sectionDiagnostics")}
            </Text>
            <View style={styles.card}>
              <View style={styles.row}>
                <View style={styles.iconContainer}>
                  <Sparkles color={theme.colors.accent} size={20} />
                </View>
                <View style={styles.settingCopy}>
                  <Text style={styles.rowTitle}>
                    {t("reminders.settings.testTitle")}
                  </Text>
                  <Text style={styles.rowSubtitle}>
                    {t("reminders.settings.testSubtitle")}
                  </Text>
                </View>
              </View>
              <View style={styles.testButtonWrapper}>
                <AppButton
                  disabled={isSendingTest}
                  label={
                    isSendingTest
                      ? t("reminders.settings.sendingTest")
                      : t("reminders.settings.testTitle")
                  }
                  leading={
                    <Send color={theme.colors.onControlSecondary} size={16} />
                  }
                  loading={isSendingTest}
                  onPress={handleSendTest}
                  size="medium"
                  variant="secondary"
                />
              </View>
            </View>
          </View>
            </>
          )}
        </PageContainer>
      </ScrollView>

      {/* Reusable Time Picker Modal */}
      {activePicker ? (
        <TransactionDateTimePickerModal
          mode="time"
          onClose={() => setActivePicker(null)}
          onConfirm={handleTimeConfirm}
          title={t("reminders.settings.selectReminderTime")}
          value={getPickerInitialDate(activePicker)}
          visible={Boolean(activePicker)}
        />
      ) : null}

      <ProFeatureModal
        featureDescription={guardMeta?.featureDescription}
        featureTitle={guardMeta?.featureTitle}
        onClose={closePaywall}
        visible={paywallVisible}
      />

      <NotificationModal
        message={noticeModal.message}
        onClose={() => setNoticeModal((prev) => ({ ...prev, visible: false }))}
        title={noticeModal.title}
        variant={noticeModal.variant}
        visible={noticeModal.visible}
      />
    </View>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    screenWrapper: {
      backgroundColor: theme.colors.background,
      flex: 1,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 40,
    },
    loadingState: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 48,
    },
    errorCard: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.danger,
      borderRadius: 16,
      borderWidth: 1,
      marginTop: 16,
      padding: 16,
    },
    errorIconBadge: {
      alignItems: "center",
      backgroundColor: `${theme.colors.danger}18`,
      borderRadius: 12,
      height: 36,
      justifyContent: "center",
      width: 36,
    },
    section: {
      marginTop: 20,
    },
    sectionTitle: {
      color: theme.colors.textSecondary,
      fontSize: 13,
      fontWeight: "600",
      letterSpacing: 0.5,
      marginBottom: 8,
      paddingHorizontal: 4,
      textTransform: "uppercase",
    },
    card: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: 16,
      borderWidth: 1,
      overflow: "hidden",
    },
    row: {
      alignItems: "center",
      flexDirection: "row",
      gap: 12,
      minHeight: 56,
      paddingHorizontal: 16,
      paddingVertical: 14,
    },
    selectableRow: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 12,
      minHeight: 56,
      paddingHorizontal: 16,
      paddingVertical: 14,
      rowGap: 8,
    },
    selectableRowPressed: {
      backgroundColor: theme.colors.surfaceMuted,
    },
    settingCopy: {
      flex: 1,
      gap: 3,
      minWidth: 0,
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
      flexShrink: 0,
      gap: 3,
      paddingHorizontal: 5,
      paddingVertical: 1.5,
    },
    proChipText: {
      color: "#D97706",
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 0.4,
    },
    rowTitle: {
      color: theme.colors.textPrimary,
      flexShrink: 1,
      fontSize: 15,
      fontWeight: "600",
    },
    rowSubtitle: {
      color: theme.colors.textSecondary,
      fontSize: 13,
      lineHeight: 18,
    },
    iconContainer: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: 10,
      height: 38,
      justifyContent: "center",
      width: 38,
    },
    dailyIconContainer: {
      backgroundColor: `${theme.colors.primary}1A`,
    },
    monthlyIconContainer: {
      backgroundColor: `${theme.colors.accent}1A`,
    },
    ccIconContainer: {
      backgroundColor: `${theme.colors.info}1A`,
    },
    alertIconContainer: {
      backgroundColor: `${theme.colors.warning}1A`,
    },
    schedTxIconContainer: {
      backgroundColor: `${theme.colors.success}1A`,
    },
    budgetIconContainer: {
      backgroundColor: `${theme.colors.danger}1A`,
    },
    goalIconContainer: {
      backgroundColor: `${theme.colors.primary}1A`,
    },
    divider: {
      backgroundColor: theme.colors.border,
      height: 1,
      marginLeft: 66,
    },
    rowDivider: {
      backgroundColor: theme.colors.border,
      height: 1,
    },
    timeBadge: {
      alignItems: "center",
      flexDirection: "row",
      flexShrink: 0,
      gap: 4,
      marginLeft: "auto",
    },
    timeBadgeText: {
      color: theme.colors.primary,
      fontSize: 14,
      fontWeight: "600",
    },
    nestedSection: {
      backgroundColor: theme.colors.surfaceMuted,
      borderBottomLeftRadius: 16,
      borderBottomRightRadius: 16,
      borderTopColor: theme.colors.border,
      borderTopWidth: 1,
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    permissionCard: {
      backgroundColor: `${theme.colors.warning}14`,
      borderColor: `${theme.colors.warning}40`,
      borderRadius: 16,
      borderWidth: 1,
      marginTop: 16,
      padding: 16,
    },
    permissionHeader: {
      flexDirection: "row",
      gap: 12,
    },
    permissionIconBadge: {
      alignItems: "center",
      backgroundColor: `${theme.colors.warning}26`,
      borderRadius: 8,
      height: 36,
      justifyContent: "center",
      width: 36,
    },
    permissionTextContainer: {
      flex: 1,
      gap: 4,
    },
    permissionTitle: {
      color: theme.colors.textPrimary,
      fontSize: 15,
      fontWeight: "600",
    },
    permissionSubtitle: {
      color: theme.colors.textSecondary,
      fontSize: 13,
      lineHeight: 18,
    },
    permissionButtonRow: {
      marginTop: 12,
    },
    testButtonWrapper: {
      paddingBottom: 16,
      paddingHorizontal: 16,
      paddingTop: 4,
    },
  });
}
