import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  FlatList,
  Keyboard,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  AlertTriangle,
  Archive,
  CalendarClock,
  Crown,
  Download,
  FileArchive,
  RefreshCw,
  RotateCcw,
  Share2,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react-native";

import {
  AppButton,
  AppToast,
  BackupScheduleOptions,
  ConfirmModal,
  InfoModal,
  ModalScreenHeader,
  NotificationModal,
  ThemedSwitch,
} from "@/components";
import { PageContainer } from "@/components/page-container";
import { isTabletOrDesktop } from "@/constants/layout";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";
import { BackupPassphraseModal } from "@/modules/local-backup/components/backup-passphrase-modal";
import { useLocalBackup } from "@/modules/local-backup/hooks/use-local-backup";
import type {
  AutomaticBackupConfig,
  LocalBackupFile,
  LocalRestoreCandidate,
} from "@/modules/local-backup/types/backup.types";
import {
  formatBackupDateTime,
  localizeBackupError,
  localizeBackupNotice,
} from "@/modules/local-backup/utils/localize-backup-copy";
import { useWorkspace } from "@/modules/onboarding";
import { ProFeatureModal, useProStatus } from "@/modules/pro";
import { formatBackupScheduleTimeDisplay } from "@/utils/backup-schedule";

const WEEKDAY_KEYS = [
  "backupSchedule.weekdays.sun",
  "backupSchedule.weekdays.mon",
  "backupSchedule.weekdays.tue",
  "backupSchedule.weekdays.wed",
  "backupSchedule.weekdays.thu",
  "backupSchedule.weekdays.fri",
  "backupSchedule.weekdays.sat",
] as const;

const backupKeyExtractor = (file: LocalBackupFile): string => file.id;

export function LocalBackupScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isDesktop = isTabletOrDesktop(width);
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t, locale } = useLocalization();
  const workspace = useWorkspace();
  const [restoreListVisible, setRestoreListVisible] = useState(false);
  const backup = useLocalBackup({ listVisible: restoreListVisible });
  const { isPro } = useProStatus();
  const [proModalVisible, setProModalVisible] = useState(false);
  const [passphraseMode, setPassphraseMode] = useState<
    "create" | "restore" | null
  >(null);
  const [restoreCandidate, setRestoreCandidate] =
    useState<LocalRestoreCandidate | null>(null);
  const [confirmRestore, setConfirmRestore] = useState(false);
  const [deleteCandidate, setDeleteCandidate] =
    useState<LocalBackupFile | null>(null);
  const [storageHelpVisible, setStorageHelpVisible] = useState(false);
  const [toastState, setToastState] = useState<{
    visible: boolean;
    message: string;
    description?: string;
    variant?: "success" | "error" | "info" | "warning";
  }>({
    visible: false,
    message: "",
  });

  const handleCloseToast = useCallback(() => {
    setToastState((prev) => ({ ...prev, visible: false }));
  }, []);

  const busy = backup.operation !== "idle" && backup.operation !== "loading";
  const personalWorkspace = workspace.state.mode === "personal";
  const latestBackup = backup.latestBackup;
  const operationLabel = useMemo(
    () => getOperationLabel(backup.operation, t),
    [backup.operation, t],
  );

  const beginRestore = useCallback((file: LocalBackupFile) => {
    if (!file.valid || file.passwordProtected === null) return;
    setRestoreCandidate({
      name: file.name,
      uri: file.uri,
      createdAt: file.createdAt,
      passwordProtected: file.passwordProtected,
    });
    setConfirmRestore(true);
  }, []);

  const handleCloseRestoreList = useCallback(() => {
    if (!busy) setRestoreListVisible(false);
  }, [busy]);

  const handleDeleteFromList = useCallback((file: LocalBackupFile) => {
    setRestoreListVisible(false);
    setDeleteCandidate(file);
  }, []);

  const handleExportFromList = useCallback(
    (file: LocalBackupFile) => {
      setRestoreListVisible(false);
      void backup.exportBackup(file);
    },
    [backup.exportBackup],
  );

  const handleRestoreFromList = useCallback(
    (file: LocalBackupFile) => {
      setRestoreListVisible(false);
      beginRestore(file);
    },
    [beginRestore],
  );

  const handleRetryList = useCallback(() => {
    void backup.refreshList();
  }, [backup.refreshList]);

  const importBackup = async () => {
    const candidate = await backup.pickBackup();
    if (!candidate) return;
    setRestoreCandidate(candidate);
    setConfirmRestore(true);
  };

  const continueRestore = () => {
    if (busy) return;
    setConfirmRestore(false);
    if (!restoreCandidate) return;
    if (restoreCandidate.passwordProtected) {
      setPassphraseMode("restore");
      return;
    }
    void backup.restoreBackup(restoreCandidate, null);
  };

  const updateAutomaticSchedule = (
    patch: Partial<AutomaticBackupConfig>,
  ) => {
    if (!isPro) {
      setProModalVisible(true);
      return;
    }
    const result = backup.updateAutomaticConfig(patch);
    const savedConfig = result.config;
    const frequencyLabel = t(`localBackup.frequencyWord.${savedConfig.frequency}`);

    if (result.ok) {
      if (patch.frequency !== undefined) {
        setToastState({
          visible: true,
          message: t("localBackup.toast.frequencyUpdated"),
          description: t("localBackup.toast.frequencyUpdatedDesc", {
            frequency: frequencyLabel,
          }),
          variant: "success",
        });
      } else if (patch.enabled !== undefined) {
        setToastState({
          visible: true,
          message: savedConfig.enabled
            ? t("localBackup.toast.automaticEnabled")
            : t("localBackup.toast.automaticDisabled"),
          description: savedConfig.enabled
            ? t("localBackup.toast.automaticEnabledDesc", {
                frequency: frequencyLabel,
              })
            : undefined,
          variant: "success",
        });
      } else if (patch.weekday !== undefined) {
        const weekdayKey = WEEKDAY_KEYS[savedConfig.weekday] ?? WEEKDAY_KEYS[0];
        setToastState({
          visible: true,
          message: t("localBackup.toast.scheduleUpdated"),
          description: t("localBackup.toast.scheduleWeeklyDesc", {
            weekday: t(weekdayKey),
          }),
          variant: "success",
        });
      } else if (patch.dayOfMonth !== undefined) {
        setToastState({
          visible: true,
          message: t("localBackup.toast.scheduleUpdated"),
          description: t("localBackup.toast.scheduleMonthlyDesc", {
            day: savedConfig.dayOfMonth,
          }),
          variant: "success",
        });
      } else {
        setToastState({
          visible: true,
          message: t("localBackup.toast.scheduleUpdated"),
          description: t("localBackup.toast.scheduleTimeDesc", {
            time: formatBackupScheduleTimeDisplay(savedConfig.timeOfDay, locale),
          }),
          variant: "success",
        });
      }
    } else {
      setToastState({
        visible: true,
        message: t("localBackup.toast.scheduleUpdateFailed"),
        description: result.error ? localizeBackupError(result.error, t) : undefined,
        variant: "error",
      });
    }
  };

  const localizedSummaryError = backup.summaryError
    ? localizeBackupError(backup.summaryError, t)
    : null;
  const localizedListError = backup.listError
    ? localizeBackupError(backup.listError, t)
    : null;
  const localizedAutomaticMessage = backup.automaticStatus.message
    ? localizeBackupError(backup.automaticStatus.message, t)
    : null;

  return (
    <View style={styles.container}>
      <ModalScreenHeader
        backAccessibilityLabel={t("common.goBack")}
        helpAccessibilityLabel={t("localBackup.helpAccessibility")}
        onPressHelp={() => setStorageHelpVisible(true)}
        title={t("navigation.localBackup")}
      />
      <View style={styles.body}>
        <InfoModal
          message={t("localBackup.helpMessage")}
          onClose={() => setStorageHelpVisible(false)}
          title={t("localBackup.helpTitle")}
          visible={storageHelpVisible}
        />
        <PageContainer contentContainerStyle={styles.page} maxWidth={760}>
          <Text style={styles.summaryDescription}>{t("googleDriveBackup.attachmentCoverage")}</Text>
      <View style={styles.summaryCard}>
        <View style={styles.summaryIcon}>
          {localizedSummaryError && !latestBackup ? (
            <AlertTriangle color={theme.colors.danger} size={24} />
          ) : (
            <Archive color={theme.colors.primary} size={26} />
          )}
        </View>
        <View style={styles.summaryCopy}>
          <Text accessibilityRole="header" style={styles.summaryTitle}>
            {latestBackup
              ? t("localBackup.summaryReadyTitle")
              : localizedSummaryError
                ? t("localBackup.summaryErrorTitle")
                : backup.isLoadingSummary
                  ? t("localBackup.summaryCheckingTitle")
                  : t("localBackup.summaryEmptyTitle")}
          </Text>
          <Text selectable style={styles.summaryDescription}>
            {latestBackup
              ? `${formatBackupDateTime(latestBackup.createdAt, locale, t)} · ${formatFileSize(latestBackup.size)}`
              : localizedSummaryError
                ? localizedSummaryError
                : backup.isLoadingSummary
                  ? t("localBackup.summaryCheckingDescription")
                  : t("localBackup.summaryEmptyDescription")}
          </Text>
        </View>
        {localizedSummaryError ? (
          <Pressable
            accessibilityLabel={t("localBackup.retryLoadingAccessibility")}
            accessibilityRole="button"
            accessibilityState={{ disabled: busy || backup.isLoadingSummary }}
            disabled={busy || backup.isLoadingSummary}
            onPress={() => void backup.refresh()}
            style={({ pressed }) => [
              styles.inlineRetryButton,
              pressed && styles.pressed,
            ]}
          >
            <RefreshCw color={theme.colors.primary} size={16} />
            <Text style={styles.inlineRetryText}>{t("localBackup.retry")}</Text>
          </Pressable>
        ) : latestBackup ? (
          <ShieldCheck color={theme.colors.success} size={22} />
        ) : null}
      </View>

      {!personalWorkspace ? (
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>{t("localBackup.sampleTitle")}</Text>
          <Text selectable style={styles.infoText}>
            {t("localBackup.sampleBody")}
          </Text>
        </View>
      ) : null}

      <Section title={t("localBackup.sectionActions")}>
        <View style={styles.actionGrid}>
          <AppButton
            disabled={!personalWorkspace || busy}
            label={t("localBackup.backUpNow")}
            leading={<FileArchive color={theme.colors.onPrimary} size={18} />}
            onPress={() => setPassphraseMode("create")}
            style={styles.actionButton}
          />
          <AppButton
            disabled={busy}
            label={t("localBackup.importBackup")}
            leading={
              <Download color={theme.colors.onControlSecondary} size={18} />
            }
            onPress={() => void importBackup()}
            style={styles.actionButton}
            variant="secondary"
          />
        </View>
        <AppButton
          disabled={busy}
          label={t("localBackup.restoreFromLocal")}
          leading={<RotateCcw color={theme.colors.onControlSecondary} size={18} />}
          onPress={() => setRestoreListVisible(true)}
          style={styles.restoreButton}
          variant="secondary"
        />
      </Section>

      <Section title={t("localBackup.sectionAutomatic")}>
        <View style={styles.card}>
          <Pressable
            accessibilityRole="button"
            disabled={isPro}
            onPress={() => {
              if (!isPro) setProModalVisible(true);
            }}
            style={styles.settingRow}
          >
            <View style={styles.rowIcon}>
              <CalendarClock color={theme.colors.primary} size={21} />
            </View>
            <View style={styles.rowCopy}>
              <View style={styles.titleRow}>
                <Text style={styles.rowTitle}>
                  {t("localBackup.backUpAutomatically")}
                </Text>
                {!isPro && (
                  <View style={styles.proChip}>
                    <Crown color="#D97706" size={8} />
                    <Text style={styles.proChipText}>
                      {t("localBackup.proChip")}
                    </Text>
                  </View>
                )}
              </View>
            </View>
            <ThemedSwitch
              accessibilityLabel={t("localBackup.automaticSwitchAccessibility")}
              disabled={!personalWorkspace || busy || !backup.isConfigLoaded}
              onValueChange={(enabled) => {
                if (enabled && !isPro) {
                  setProModalVisible(true);
                  return;
                }
                updateAutomaticSchedule({ enabled });
              }}
              value={Boolean(isPro && backup.config.enabled)}
            />
          </Pressable>

          {isPro && backup.isConfigLoaded && backup.config.enabled ? (
            <BackupScheduleOptions
              disabled={busy}
              onChange={(schedule) => updateAutomaticSchedule(schedule)}
              schedule={backup.config}
            />
          ) : null}

          {(backup.automaticStatus.status === "failed" ||
            backup.automaticStatus.status === "warning") &&
          localizedAutomaticMessage ? (
            <View
              accessibilityLiveRegion="polite"
              style={[
                styles.statusBanner,
                backup.automaticStatus.status === "failed"
                  ? styles.statusBannerError
                  : styles.statusBannerWarning,
              ]}
            >
              <AlertTriangle
                color={
                  backup.automaticStatus.status === "failed"
                    ? theme.colors.danger
                    : theme.colors.warning
                }
                size={18}
              />
              <View style={styles.statusBannerCopy}>
                <Text style={styles.statusBannerTitle}>
                  {backup.automaticStatus.status === "failed"
                    ? t("localBackup.automaticFailedTitle")
                    : t("localBackup.automaticWarningTitle")}
                </Text>
                <Text selectable style={styles.statusBannerText}>
                  {localizedAutomaticMessage}
                  {backup.automaticStatus.updatedAt
                    ? ` (${formatBackupDateTime(backup.automaticStatus.updatedAt, locale, t)})`
                    : ""}
                </Text>
              </View>
              <Pressable
                accessibilityLabel={t("localBackup.dismissStatusAccessibility")}
                accessibilityRole="button"
                onPress={backup.dismissAutomaticStatus}
                style={({ pressed }) => [
                  styles.statusDismissButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.statusDismissText}>
                  {t("localBackup.dismiss")}
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </Section>

      {operationLabel ? (
        <View
          accessibilityLiveRegion="polite"
          style={[
            styles.operationBar,
            { bottom: Math.max(insets.bottom, theme.spacing.lg) },
          ]}
        >
          <ActivityIndicator color={theme.colors.primary} size="small" />
          <Text style={styles.operationText}>{operationLabel}</Text>
        </View>
      ) : null}

      <LocalBackupListModal
        backups={backup.backups}
        busy={busy}
        insetBottom={insets.bottom}
        isDesktop={isDesktop}
        isLoading={backup.isLoadingList}
        listError={localizedListError}
        onClose={handleCloseRestoreList}
        onDelete={handleDeleteFromList}
        onExport={handleExportFromList}
        onRestore={handleRestoreFromList}
        onRetry={handleRetryList}
        visible={
          restoreListVisible &&
          !backup.notice &&
          !backup.recordsOnlyPrompt &&
          !confirmRestore &&
          !deleteCandidate &&
          passphraseMode === null
        }
      />

      <BackupPassphraseModal
        mode={passphraseMode ?? "create"}
        onCancel={() => {
          if (!busy) {
            Keyboard.dismiss();
            setPassphraseMode(null);
            if (passphraseMode === "restore") setRestoreCandidate(null);
          }
        }}
        onSubmit={(passphrase) =>
          passphraseMode === "restore" && restoreCandidate
            ? backup.restoreBackup(restoreCandidate, passphrase)
            : backup.createBackup(passphrase)
        }
        pending={
          backup.operation === "creating" || backup.operation === "restoring"
        }
        visible={
          passphraseMode !== null &&
          !backup.notice &&
          !backup.recordsOnlyPrompt
        }
      />

      <ConfirmModal
        confirmLabel={t("localBackup.confirmRestore.confirm")}
        message={
          restoreCandidate
            ? t("localBackup.confirmRestore.message", {
                date: formatBackupDateTime(restoreCandidate.createdAt, locale, t),
              })
            : ""
        }
        onCancel={() => {
          if (!busy) {
            Keyboard.dismiss();
            setConfirmRestore(false);
            setRestoreCandidate(null);
          }
        }}
        onConfirm={continueRestore}
        pending={busy}
        title={t("localBackup.confirmRestore.title")}
        variant="restore"
        visible={confirmRestore && !backup.notice && !backup.recordsOnlyPrompt}
      />

      <ConfirmModal
        confirmLabel={t("localBackup.confirmDelete.confirm")}
        message={t("localBackup.confirmDelete.message")}
        onCancel={() => {
          if (!busy) {
            Keyboard.dismiss();
            setDeleteCandidate(null);
          }
        }}
        onConfirm={async () => {
          if (!deleteCandidate || busy) return;
          const ok = await backup.removeBackup(deleteCandidate);
          if (ok) {
            setDeleteCandidate(null);
          }
        }}
        pending={backup.operation === "deleting"}
        title={t("localBackup.confirmDelete.title")}
        visible={
          Boolean(deleteCandidate) &&
          !backup.notice &&
          !backup.recordsOnlyPrompt
        }
      />

      <ConfirmModal
        confirmLabel={
          backup.recordsOnlyPrompt?.action === "restore"
            ? t("localBackup.recordsOnly.confirmRestore")
            : t("localBackup.recordsOnly.confirmCreate")
        }
        message={
          backup.recordsOnlyPrompt?.reason === "portable-size-limit"
            ? t("localBackup.recordsOnly.messageSizeLimit")
            : backup.recordsOnlyPrompt?.reason === "portable-attachment-limit"
              ? t("localBackup.recordsOnly.messageAttachmentLimit")
              : t("localBackup.recordsOnly.messageMissingOrChanged")
        }
        onCancel={() => {
          if (!busy) {
            Keyboard.dismiss();
            setPassphraseMode(null);
            setRestoreCandidate(null);
            backup.clearRecordsOnlyPrompt();
          }
        }}
        onConfirm={() => {
          const prompt = backup.recordsOnlyPrompt;
          if (!prompt || busy) return;
          setPassphraseMode(null);
          if (prompt.action === "create") {
            void backup.createBackup(prompt.passphrase, {
              allowRecordsOnly: true,
            });
          } else if (prompt.candidate) {
            void backup.restoreBackup(prompt.candidate, prompt.passphrase, {
              allowRecordsOnlySafetyBackup: true,
            });
          }
        }}
        pending={busy}
        title={t("localBackup.recordsOnly.title")}
        variant="primary"
        visible={Boolean(backup.recordsOnlyPrompt) && !backup.notice}
      />

      <NotificationModal
        message={localizeBackupNotice(backup.notice, t, locale)}
        onClose={backup.clearNotice}
        title={
          backup.notice?.variant === "success"
            ? t("localBackup.noticeTitle.success")
            : backup.notice?.variant === "warning"
              ? t("localBackup.noticeTitle.warning")
              : t("localBackup.noticeTitle.error")
        }
        variant={backup.notice?.variant ?? "error"}
        visible={Boolean(backup.notice)}
      />

      <ProFeatureModal
        featureDescription={t("pro.locked.localBackupDesc")}
        featureTitle={t("pro.locked.localBackupTitle")}
        onClose={() => setProModalVisible(false)}
        visible={proModalVisible}
      />
    </PageContainer>
        <AppToast
          description={toastState.description}
          duration={2500}
          message={toastState.message}
          onClose={handleCloseToast}
          position="top"
          variant={toastState.variant ?? "success"}
          visible={toastState.visible}
        />
      </View>
    </View>
  );
}

function BackupListSkeleton() {
  const styles = useThemeStyles(createSkeletonStyles);
  const { t } = useLocalization();
  const pulseAnim = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.85,
          duration: 650,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.45,
          duration: 650,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim]);

  return (
    <Animated.View
      accessibilityLabel={t("localBackup.listModal.loadingAccessibility")}
      accessibilityRole="progressbar"
      style={[styles.skeletonList, { opacity: pulseAnim }]}
    >
      {[0, 1, 2].map((idx) => (
        <View key={idx} style={styles.skeletonRow}>
          <View style={styles.skeletonMain}>
            <View style={[styles.bone, styles.boneIcon]} />
            <View style={styles.skeletonCopy}>
              <View style={[styles.bone, styles.boneTitle]} />
              <View style={[styles.bone, styles.boneSubtitle]} />
            </View>
          </View>
          <View style={styles.skeletonActions}>
            <View style={[styles.bone, styles.boneAction]} />
            <View style={[styles.bone, styles.boneAction]} />
          </View>
        </View>
      ))}
    </Animated.View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const styles = useThemeStyles(createStyles);
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

interface LocalBackupListModalProps {
  visible: boolean;
  backups: LocalBackupFile[];
  busy: boolean;
  isLoading: boolean;
  listError: string | null;
  isDesktop: boolean;
  insetBottom: number;
  onClose: () => void;
  onDelete: (file: LocalBackupFile) => void;
  onExport: (file: LocalBackupFile) => void;
  onRestore: (file: LocalBackupFile) => void;
  onRetry: () => void;
}

function LocalBackupListModal(props: LocalBackupListModalProps) {
  if (!props.visible) return null;
  return <LocalBackupListModalContent {...props} />;
}

function LocalBackupListModalContent({
  backups,
  busy,
  isLoading,
  listError,
  isDesktop,
  insetBottom,
  onClose,
  onDelete,
  onExport,
  onRestore,
  onRetry,
}: LocalBackupListModalProps) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();

  const renderItem = useCallback(
    ({ item }: { item: LocalBackupFile }) => (
      <BackupRow
        disabled={busy}
        file={item}
        onDelete={onDelete}
        onExport={onExport}
        onRestore={onRestore}
      />
    ),
    [busy, onDelete, onExport, onRestore],
  );

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      transparent
      visible
    >
      <View style={styles.modalOverlay}>
        <Pressable
          accessibilityLabel={t("localBackup.listModal.closeBackdropAccessibility")}
          accessibilityRole="button"
          accessibilityState={{ disabled: busy }}
          disabled={busy}
          onPress={onClose}
          style={styles.modalBackdrop}
        />
        <View
          style={[
            styles.backupListModal,
            isDesktop && styles.backupListModalDesktop,
            { paddingBottom: Math.max(insetBottom, theme.spacing.lg) },
          ]}
        >
          <View style={styles.modalHeader}>
            <View style={styles.modalTitleCopy}>
              <Text accessibilityRole="header" style={styles.modalTitle}>
                {t("localBackup.listModal.title")}
              </Text>
              <Text selectable style={styles.modalDescription}>
                {t("localBackup.listModal.description")}
              </Text>
            </View>
            <Pressable
              accessibilityLabel={t("localBackup.listModal.closeAccessibility")}
              accessibilityRole="button"
              accessibilityState={{ disabled: busy }}
              disabled={busy}
              hitSlop={10}
              onPress={onClose}
              style={({ pressed }) => [
                styles.modalClose,
                pressed && styles.pressed,
              ]}
            >
              <X color={theme.colors.textMuted} size={22} />
            </Pressable>
          </View>

          <View style={styles.modalToolbar}>
            <Text style={styles.backupCount}>
              {backups.length === 1
                ? t("localBackup.listModal.countSingular")
                : t("localBackup.listModal.countPlural", {
                    count: backups.length,
                  })}
            </Text>
          </View>

          {isLoading && backups.length === 0 ? (
            <BackupListSkeleton />
          ) : listError && backups.length === 0 ? (
            <View style={styles.emptyCard}>
              <AlertTriangle color={theme.colors.danger} size={28} />
              <Text style={styles.emptyTitle}>
                {t("localBackup.listModal.errorTitle")}
              </Text>
              <Text selectable style={styles.emptyDescription}>
                {listError}
              </Text>
              <AppButton
                disabled={busy || isLoading}
                label={t("localBackup.retry")}
                leading={<RefreshCw color={theme.colors.onPrimary} size={16} />}
                onPress={onRetry}
                style={styles.retryActionButton}
              />
            </View>
          ) : backups.length === 0 ? (
            <View style={styles.emptyCard}>
              <FileArchive color={theme.colors.textMuted} size={28} />
              <Text style={styles.emptyTitle}>
                {t("localBackup.listModal.emptyTitle")}
              </Text>
              <Text selectable style={styles.emptyDescription}>
                {t("localBackup.listModal.emptyDescription")}
              </Text>
            </View>
          ) : (
            <>
              {listError ? (
                <View
                  accessibilityLiveRegion="polite"
                  style={[styles.statusBanner, styles.statusBannerError]}
                >
                  <AlertTriangle color={theme.colors.danger} size={18} />
                  <View style={styles.statusBannerCopy}>
                    <Text style={styles.statusBannerTitle}>
                      {t("localBackup.listModal.refreshErrorTitle")}
                    </Text>
                    <Text selectable style={styles.statusBannerText}>
                      {listError}
                    </Text>
                  </View>
                  <Pressable
                    accessibilityLabel={t("localBackup.retrySavedAccessibility")}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: busy || isLoading }}
                    disabled={busy || isLoading}
                    onPress={onRetry}
                    style={({ pressed }) => [
                      styles.inlineRetryButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <RefreshCw color={theme.colors.primary} size={15} />
                    <Text style={styles.inlineRetryText}>
                      {t("localBackup.retry")}
                    </Text>
                  </Pressable>
                </View>
              ) : null}
              <FlatList
                contentContainerStyle={styles.backupListContent}
                data={backups}
                initialNumToRender={10}
                keyExtractor={backupKeyExtractor}
                maxToRenderPerBatch={10}
                removeClippedSubviews={process.env.EXPO_OS === "android"}
                renderItem={renderItem}
                showsVerticalScrollIndicator
                style={styles.backupList}
                windowSize={5}
              />
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const BackupRow = memo(function BackupRow({
  file,
  disabled,
  onDelete,
  onExport,
  onRestore,
}: {
  file: LocalBackupFile;
  disabled: boolean;
  onDelete: (file: LocalBackupFile) => void;
  onExport: (file: LocalBackupFile) => void;
  onRestore: (file: LocalBackupFile) => void;
}) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t, locale } = useLocalization();
  const kindLabel =
    file.kind === "automatic"
      ? t("localBackup.row.kindAutomatic")
      : file.kind === "safety"
        ? t("localBackup.row.kindSafety")
        : t("localBackup.row.kindManual");
  const formattedDate = formatBackupDateTime(file.createdAt, locale, t);
  const handleExport = useCallback(() => onExport(file), [file, onExport]);
  const handleRestore = useCallback(() => onRestore(file), [file, onRestore]);
  const handleDelete = useCallback(() => onDelete(file), [file, onDelete]);

  return (
    <View style={styles.backupRow}>
      <View style={styles.backupMain}>
        <View style={styles.backupIcon}>
          <FileArchive
            color={file.valid ? theme.colors.primary : theme.colors.danger}
            size={20}
          />
        </View>
        <View style={styles.backupCopy}>
          <Text style={styles.rowTitle}>{kindLabel}</Text>
          {file.valid && (
            <Text style={styles.rowDescription}>
              {t(
                file.attachmentCoverage === "included"
                  ? "googleDriveBackup.attachmentsIncluded"
                  : "googleDriveBackup.attachmentRecordsOnly",
              )}
            </Text>
          )}
          <Text selectable style={styles.rowDescription}>
            {file.valid
              ? `${formattedDate} · ${formatFileSize(file.size)} · ${file.passwordProtected ? t("localBackup.row.protected") : t("localBackup.row.unprotected")}`
              : t("localBackup.row.invalidDamaged", { name: file.name })}
          </Text>
        </View>
      </View>
      <View style={styles.backupActions}>
        <IconAction
          accessibilityLabel={t("localBackup.row.exportAccessibility", {
            date: formattedDate,
          })}
          disabled={disabled}
          icon={<Share2 color={theme.colors.primary} size={18} />}
          onPress={handleExport}
        />
        <IconAction
          accessibilityLabel={t("localBackup.row.restoreAccessibility", {
            date: formattedDate,
          })}
          disabled={disabled || !file.valid}
          icon={<RotateCcw color={theme.colors.success} size={18} />}
          onPress={handleRestore}
        />
        <IconAction
          accessibilityLabel={t("localBackup.row.deleteAccessibility", {
            date: formattedDate,
          })}
          disabled={disabled}
          icon={<Trash2 color={theme.colors.danger} size={18} />}
          onPress={handleDelete}
        />
      </View>
    </View>
  );
});

function IconAction({
  accessibilityLabel,
  disabled,
  icon,
  onPress,
}: {
  accessibilityLabel: string;
  disabled: boolean;
  icon: React.ReactNode;
  onPress: () => void;
}) {
  const styles = useThemeStyles(createStyles);
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconAction,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {icon}
    </Pressable>
  );
}

function getOperationLabel(
  operation: string,
  t: ReturnType<typeof useLocalization>["t"],
): string | null {
  switch (operation) {
    case "creating":
      return t("localBackup.operations.creating");
    case "importing":
      return t("localBackup.operations.importing");
    case "exporting":
      return t("localBackup.operations.exporting");
    case "restoring":
      return t("localBackup.operations.restoring");
    case "deleting":
      return t("localBackup.operations.deleting");
    case "configuring":
      return t("localBackup.operations.configuring");
    default:
      return null;
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    container: {
      backgroundColor: theme.colors.background,
      flex: 1,
    },
    body: {
      flex: 1,
      position: "relative",
    },
    page: {
      gap: theme.spacing.xl,
      paddingTop: theme.spacing.lg,
    },
    summaryCard: {
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderCurve: "continuous",
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.md,
      padding: theme.spacing.lg,
      ...theme.shadows.card,
    },
    summaryIcon: {
      alignItems: "center",
      backgroundColor: `${theme.colors.primary}18`,
      borderRadius: theme.borderRadius.round,
      height: 48,
      justifyContent: "center",
      width: 48,
    },
    summaryCopy: { flex: 1, gap: theme.spacing.xs, minWidth: 0 },
    summaryTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.bold,
    },
    summaryDescription: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      lineHeight: theme.typography.lineHeight.sm,
    },
    inlineRetryButton: {
      alignItems: "center",
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flexDirection: "row",
      gap: theme.spacing.xs,
      justifyContent: "center",
      minHeight: 44,
      paddingHorizontal: theme.spacing.md,
    },
    inlineRetryText: {
      color: theme.colors.primary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    retryActionButton: {
      marginTop: theme.spacing.sm,
      minWidth: 140,
    },
    statusBanner: {
      alignItems: "flex-start",
      borderTopWidth: 1,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      padding: theme.spacing.md,
    },
    statusBannerError: {
      backgroundColor: `${theme.colors.danger}10`,
      borderColor: `${theme.colors.danger}30`,
    },
    statusBannerWarning: {
      backgroundColor: `${theme.colors.warning}12`,
      borderColor: `${theme.colors.warning}35`,
    },
    statusBannerCopy: {
      flex: 1,
      gap: 2,
      minWidth: 0,
    },
    statusBannerTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.bold,
    },
    statusBannerText: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.xs,
      lineHeight: theme.typography.lineHeight.xs,
    },
    statusDismissButton: {
      alignItems: "center",
      justifyContent: "center",
      minHeight: 44,
      paddingHorizontal: theme.spacing.sm,
    },
    statusDismissText: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    infoCard: {
      backgroundColor: `${theme.colors.warning}12`,
      borderColor: `${theme.colors.warning}40`,
      borderCurve: "continuous",
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      gap: theme.spacing.xs,
      padding: theme.spacing.lg,
    },
    infoTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.bold,
    },
    infoText: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      lineHeight: theme.typography.lineHeight.sm,
    },
    section: { gap: theme.spacing.sm },
    sectionTitle: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.bold,
      letterSpacing: 0.8,
      paddingHorizontal: theme.spacing.xs,
    },
    sectionHelp: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      lineHeight: theme.typography.lineHeight.xs,
      paddingHorizontal: theme.spacing.xs,
    },
    actionGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
    },
    actionButton: { flexGrow: 1, minWidth: 180 },
    restoreButton: { width: "100%" },
    card: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderCurve: "continuous",
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      overflow: "hidden",
      ...theme.shadows.card,
    },
    settingRow: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.md,
      minHeight: 76,
      padding: theme.spacing.lg,
    },
    rowIcon: {
      alignItems: "center",
      backgroundColor: `${theme.colors.primary}14`,
      borderRadius: theme.borderRadius.round,
      height: 40,
      justifyContent: "center",
      width: 40,
    },
    rowCopy: { flex: 1, gap: theme.spacing.xs, minWidth: 0 },
    rowTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    rowDescription: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      lineHeight: theme.typography.lineHeight.xs,
    },
    divider: { backgroundColor: theme.colors.border, height: 1 },
    frequencyRow: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.md,
      justifyContent: "space-between",
      padding: theme.spacing.lg,
    },
    frequencyLabel: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.medium,
    },
    frequencyOptions: {
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.medium,
      flexDirection: "row",
      padding: theme.spacing.xxs,
    },
    frequencyOption: {
      borderRadius: theme.borderRadius.small,
      minWidth: 76,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    frequencyOptionSelected: { backgroundColor: theme.colors.primary },
    frequencyOptionText: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
      textAlign: "center",
    },
    frequencyOptionTextSelected: { color: theme.colors.onPrimary },
    backupRow: {
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderCurve: "continuous",
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      gap: theme.spacing.md,
      minHeight: 76,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
    },
    backupMain: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.md,
    },
    backupIcon: {
      alignItems: "center",
      backgroundColor: `${theme.colors.primary}18`,
      borderRadius: theme.borderRadius.medium,
      height: 40,
      justifyContent: "center",
      width: 40,
    },
    backupCopy: { flex: 1, gap: theme.spacing.xs, minWidth: 0 },
    backupActions: {
      alignSelf: "flex-end",
      flexDirection: "row",
      gap: theme.spacing.xs,
    },
    iconAction: {
      alignItems: "center",
      borderRadius: theme.borderRadius.medium,
      height: 44,
      justifyContent: "center",
      width: 44,
    },
    pressed: { backgroundColor: theme.colors.surfaceMuted, opacity: 0.78 },
    disabled: { opacity: 0.4 },
    emptyCard: {
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      gap: theme.spacing.xs,
      padding: theme.spacing.xxl,
    },
    emptyTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    emptyDescription: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      textAlign: "center",
    },
    storageNotice: {
      backgroundColor: theme.colors.surfaceMuted,
      borderCurve: "continuous",
      borderRadius: theme.borderRadius.large,
      gap: theme.spacing.xs,
      padding: theme.spacing.lg,
    },
    storageNoticeTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    storageNoticeText: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.xs,
      lineHeight: theme.typography.lineHeight.xs,
    },
    operationBar: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceElevated,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      bottom: theme.spacing.lg,
      flexDirection: "row",
      gap: theme.spacing.sm,
      left: theme.spacing.lg,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
      position: "absolute",
      right: theme.spacing.lg,
      ...theme.shadows.modal,
    },
    operationText: {
      color: theme.colors.textPrimary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.medium,
    },
    modalOverlay: {
      backgroundColor: theme.colors.overlay,
      flex: 1,
      justifyContent: "flex-end",
    },
    modalBackdrop: {
      bottom: 0,
      left: 0,
      position: "absolute",
      right: 0,
      top: 0,
    },
    backupListModal: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      borderWidth: 1,
      maxHeight: "88%",
      overflow: "hidden",
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.md,
      width: "100%",
      ...theme.shadows.modal,
    },
    backupListModalDesktop: {
      alignSelf: "center",
      borderRadius: 24,
      marginBottom: "auto",
      marginTop: "auto",
      maxWidth: 620,
    },
    modalHeader: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.md,
      justifyContent: "space-between",
      marginBottom: theme.spacing.md,
    },
    modalTitleCopy: {
      flex: 1,
      gap: theme.spacing.xs,
      minWidth: 0,
    },
    modalTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.lg,
      fontWeight: theme.typography.fontWeight.bold,
    },
    modalDescription: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      lineHeight: theme.typography.lineHeight.sm,
    },
    modalClose: {
      alignItems: "center",
      borderRadius: theme.borderRadius.round,
      height: 44,
      justifyContent: "center",
      width: 44,
    },
    backupList: {
      flexGrow: 0,
      flexShrink: 1,
    },
    backupListContent: {
      gap: theme.spacing.sm,
      paddingTop: theme.spacing.md,
    },
    modalToolbar: {
      borderBottomColor: theme.colors.border,
      borderBottomWidth: StyleSheet.hairlineWidth,
      paddingBottom: theme.spacing.md,
    },
    backupCount: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      fontVariant: ["tabular-nums"],
      fontWeight: theme.typography.fontWeight.semibold,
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
  });
}

function createSkeletonStyles(theme: AppTheme) {
  return StyleSheet.create({
    skeletonList: {
      gap: theme.spacing.sm,
      width: "100%",
    },
    skeletonRow: {
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderCurve: "continuous",
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      gap: theme.spacing.md,
      minHeight: 76,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
    },
    skeletonMain: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.md,
    },
    skeletonCopy: {
      flex: 1,
      gap: theme.spacing.xs,
    },
    skeletonActions: {
      alignSelf: "flex-end",
      flexDirection: "row",
      gap: theme.spacing.xs,
    },
    bone: {
      backgroundColor: theme.colors.borderStrong ?? theme.colors.border,
      borderRadius: theme.borderRadius.small,
    },
    boneIcon: {
      borderRadius: theme.borderRadius.medium,
      height: 40,
      width: 40,
    },
    boneTitle: {
      height: 14,
      width: "65%",
    },
    boneSubtitle: {
      height: 11,
      width: "40%",
    },
    boneAction: {
      borderRadius: theme.borderRadius.medium,
      height: 36,
      width: 36,
    },
  });
}
