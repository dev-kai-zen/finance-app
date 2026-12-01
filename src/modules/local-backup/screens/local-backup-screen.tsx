import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  FlatList,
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
import { useWorkspace } from "@/modules/onboarding";
import { ProFeatureModal, useProStatus } from "@/modules/pro";
import {
  BACKUP_SCHEDULE_WEEKDAY_LABELS,
  formatBackupScheduleTimeDisplay,
} from "@/utils/backup-schedule";

const backupKeyExtractor = (file: LocalBackupFile): string => file.id;

export function LocalBackupScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isDesktop = isTabletOrDesktop(width);
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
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
    () => getOperationLabel(backup.operation),
    [backup.operation],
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
    const frequencyLabel =
      savedConfig.frequency === "daily"
        ? "daily"
        : savedConfig.frequency === "weekly"
          ? "weekly"
          : "monthly";

    if (result.ok) {
      if (patch.frequency !== undefined) {
        setToastState({
          visible: true,
          message: "Backup frequency updated",
          description: `Automatic ${frequencyLabel} backups scheduled.`,
          variant: "success",
        });
      } else if (patch.enabled !== undefined) {
        setToastState({
          visible: true,
          message: savedConfig.enabled
            ? "Automatic backups enabled"
            : "Automatic backups turned off",
          description: savedConfig.enabled
            ? `Set to ${frequencyLabel} backups.`
            : undefined,
          variant: "success",
        });
      } else if (patch.weekday !== undefined) {
        const weekdayLabel =
          BACKUP_SCHEDULE_WEEKDAY_LABELS[savedConfig.weekday] ?? "Sunday";
        setToastState({
          visible: true,
          message: "Backup schedule updated",
          description: `Scheduled weekly on ${weekdayLabel}.`,
          variant: "success",
        });
      } else if (patch.dayOfMonth !== undefined) {
        setToastState({
          visible: true,
          message: "Backup schedule updated",
          description: `Scheduled monthly on day ${savedConfig.dayOfMonth}.`,
          variant: "success",
        });
      } else {
        setToastState({
          visible: true,
          message: "Backup schedule updated",
          description: `Scheduled for ${formatBackupScheduleTimeDisplay(savedConfig.timeOfDay)}.`,
          variant: "success",
        });
      }
    } else {
      setToastState({
        visible: true,
        message: "Backup schedule update failed",
        description: result.error,
        variant: "error",
      });
    }
  };

  return (
    <View style={styles.container}>
      <ModalScreenHeader
        backAccessibilityLabel={t("common.goBack")}
        helpAccessibilityLabel="Storage Info"
        onPressHelp={() => setStorageHelpVisible(true)}
        title={t("navigation.localBackup")}
      />
      <View style={styles.body}>
        <InfoModal
          message="Local backups remain available across normal app updates, but uninstalling the app or clearing its data can remove them. Automatic backups keep the 7 most recent copies. Export a backup to save an independent copy in your device Files, Drive, or cloud storage."
          onClose={() => setStorageHelpVisible(false)}
          title="About Local Storage & Backups"
          visible={storageHelpVisible}
        />
        <PageContainer contentContainerStyle={styles.page} maxWidth={760}>
          <Text style={styles.summaryDescription}>{t("googleDriveBackup.attachmentCoverage")}</Text>
      <View style={styles.summaryCard}>
        <View style={styles.summaryIcon}>
          {backup.summaryError && !latestBackup ? (
            <AlertTriangle color={theme.colors.danger} size={24} />
          ) : (
            <Archive color={theme.colors.primary} size={26} />
          )}
        </View>
        <View style={styles.summaryCopy}>
          <Text accessibilityRole="header" style={styles.summaryTitle}>
            {latestBackup
              ? "Your latest backup is ready"
              : backup.summaryError
                ? "Could not load local backups"
                : backup.isLoadingSummary
                  ? "Checking local backups..."
                  : "No local backup yet"}
          </Text>
          <Text selectable style={styles.summaryDescription}>
            {latestBackup
              ? `${formatDateTime(latestBackup.createdAt)} · ${formatFileSize(latestBackup.size)}`
              : backup.summaryError
                ? backup.summaryError
                : backup.isLoadingSummary
                  ? "Reading your latest local backup"
                  : "No backup created yet"}
          </Text>
        </View>
        {backup.summaryError ? (
          <Pressable
            accessibilityLabel="Retry loading local backups"
            accessibilityRole="button"
            disabled={busy || backup.isLoadingSummary}
            onPress={() => void backup.refresh()}
            style={({ pressed }) => [
              styles.inlineRetryButton,
              pressed && styles.pressed,
            ]}
          >
            <RefreshCw color={theme.colors.primary} size={16} />
            <Text style={styles.inlineRetryText}>Retry</Text>
          </Pressable>
        ) : latestBackup ? (
          <ShieldCheck color={theme.colors.success} size={22} />
        ) : null}
      </View>

      {!personalWorkspace ? (
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Sample workspace</Text>
          <Text selectable style={styles.infoText}>
            Creating and scheduling backups is paused for sample data. You can
            still import or restore a personal backup.
          </Text>
        </View>
      ) : null}

      <Section title="BACKUP ACTIONS">
        <View style={styles.actionGrid}>
          <AppButton
            disabled={!personalWorkspace || busy}
            label="Back up now"
            leading={<FileArchive color={theme.colors.onPrimary} size={18} />}
            onPress={() => setPassphraseMode("create")}
            style={styles.actionButton}
          />
          <AppButton
            disabled={busy}
            label="Import backup"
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
          label="Restore from local backup"
          leading={<RotateCcw color={theme.colors.onControlSecondary} size={18} />}
          onPress={() => setRestoreListVisible(true)}
          style={styles.restoreButton}
          variant="secondary"
        />
      </Section>

      <Section title="AUTOMATIC BACKUPS">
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
                <Text style={styles.rowTitle}>Back up automatically</Text>
                {!isPro && (
                  <View style={styles.proChip}>
                    <Crown color="#D97706" size={8} />
                    <Text style={styles.proChipText}>PRO</Text>
                  </View>
                )}
              </View>
            </View>
            <ThemedSwitch
              accessibilityLabel="Automatic backups"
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
          backup.automaticStatus.message ? (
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
                    ? "Last automatic backup failed"
                    : "Automatic backup needs attention"}
                </Text>
                <Text selectable style={styles.statusBannerText}>
                  {backup.automaticStatus.message}
                  {backup.automaticStatus.updatedAt
                    ? ` (${formatDateTime(backup.automaticStatus.updatedAt)})`
                    : ""}
                </Text>
              </View>
              <Pressable
                accessibilityLabel="Dismiss automatic backup status"
                accessibilityRole="button"
                onPress={backup.dismissAutomaticStatus}
                style={({ pressed }) => [
                  styles.statusDismissButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.statusDismissText}>Dismiss</Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </Section>

      {operationLabel ? (
        <View accessibilityLiveRegion="polite" style={styles.operationBar}>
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
        listError={backup.listError}
        onClose={handleCloseRestoreList}
        onDelete={handleDeleteFromList}
        onExport={handleExportFromList}
        onRestore={handleRestoreFromList}
        onRetry={handleRetryList}
        visible={restoreListVisible}
      />

      <BackupPassphraseModal
        mode={passphraseMode ?? "create"}
        onCancel={() => {
          if (!busy) {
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
        visible={passphraseMode !== null}
      />

      <ConfirmModal
        confirmLabel="Restore"
        message={
          restoreCandidate
            ? `Restore ${formatDateTime(restoreCandidate.createdAt)}? This replaces all current local financial data. A pre-restore safety backup will be created first.`
            : ""
        }
        onCancel={() => {
          if (!busy) {
            setConfirmRestore(false);
            setRestoreCandidate(null);
          }
        }}
        onConfirm={continueRestore}
        pending={busy}
        title="Replace local data?"
        variant="restore"
        visible={confirmRestore}
      />

      <ConfirmModal
        confirmLabel="Delete"
        message="This removes the selected backup from this app. An exported copy is not affected."
        onCancel={() => {
          if (!busy) setDeleteCandidate(null);
        }}
        onConfirm={async () => {
          if (!deleteCandidate || busy) return;
          const ok = await backup.removeBackup(deleteCandidate);
          if (ok) {
            setDeleteCandidate(null);
          }
        }}
        pending={backup.operation === "deleting"}
        title="Delete backup?"
        visible={Boolean(deleteCandidate)}
      />

      <ConfirmModal
        confirmLabel={
          backup.recordsOnlyPrompt?.action === "restore"
            ? "Restore with records-only safety copy"
            : "Save records-only backup"
        }
        message={
          backup.recordsOnlyPrompt?.reason === "portable-size-limit"
            ? "Your database and attachment files exceed the 32 MiB portable backup limit. You can continue with a records-only copy—your financial records will be saved, but receipt and note files will not be bundled in that backup."
            : backup.recordsOnlyPrompt?.reason === "portable-attachment-limit"
              ? "Your workspace has too many receipt or note attachments for one portable backup. You can continue with a records-only copy—your financial records will be saved, and existing files on this device remain untouched, but attachment files will not be bundled in that backup."
              : "One or more receipt or note attachment files are missing or changed on this device. You can continue with a records-only copy—your financial records will be saved, and existing healthy files on this device remain untouched, but attachment files will not be bundled in that backup."
        }
        onCancel={() => {
          if (!busy) backup.clearRecordsOnlyPrompt();
        }}
        onConfirm={() => {
          const prompt = backup.recordsOnlyPrompt;
          if (!prompt || busy) return;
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
        title="Continue without attachment files?"
        variant="primary"
        visible={Boolean(backup.recordsOnlyPrompt)}
      />

      <NotificationModal
        message={backup.notice?.message ?? ""}
        onClose={backup.clearNotice}
        title={
          backup.notice?.variant === "success"
            ? "Local backup updated"
            : backup.notice?.variant === "warning"
              ? "Backup needs attention"
              : "Backup failed"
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
      accessibilityLabel="Loading backups..."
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
          accessibilityLabel="Close local backup list"
          accessibilityRole="button"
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
                Restore from local backup
              </Text>
              <Text selectable style={styles.modalDescription}>
                Choose a backup saved inside this app.
              </Text>
            </View>
            <Pressable
              accessibilityLabel="Close"
              accessibilityRole="button"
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
              {backups.length} backup
              {backups.length === 1 ? "" : "s"}
            </Text>
          </View>

          {isLoading && backups.length === 0 ? (
            <BackupListSkeleton />
          ) : listError && backups.length === 0 ? (
            <View style={styles.emptyCard}>
              <AlertTriangle color={theme.colors.danger} size={28} />
              <Text style={styles.emptyTitle}>
                Could not load saved backups
              </Text>
              <Text selectable style={styles.emptyDescription}>
                {listError}
              </Text>
              <AppButton
                disabled={busy || isLoading}
                label="Retry"
                leading={<RefreshCw color={theme.colors.onPrimary} size={16} />}
                onPress={onRetry}
                style={styles.retryActionButton}
              />
            </View>
          ) : backups.length === 0 ? (
            <View style={styles.emptyCard}>
              <FileArchive color={theme.colors.textMuted} size={28} />
              <Text style={styles.emptyTitle}>No saved backups</Text>
              <Text selectable style={styles.emptyDescription}>
                Create a backup first, or use Import backup to choose an exported
                file.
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
                      Could not refresh backup list
                    </Text>
                    <Text selectable style={styles.statusBannerText}>
                      {listError}
                    </Text>
                  </View>
                  <Pressable
                    accessibilityLabel="Retry loading saved backups"
                    accessibilityRole="button"
                    disabled={busy || isLoading}
                    onPress={onRetry}
                    style={({ pressed }) => [
                      styles.inlineRetryButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <RefreshCw color={theme.colors.primary} size={15} />
                    <Text style={styles.inlineRetryText}>Retry</Text>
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
  const { t } = useLocalization();
  const kindLabel =
    file.kind === "automatic"
      ? "Automatic backup"
      : file.kind === "safety"
        ? "Safety backup"
        : "Manual backup";
  const formattedDate = formatDateTime(file.createdAt);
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
              ? `${formattedDate} · ${formatFileSize(file.size)} · ${file.passwordProtected ? "Protected" : "Unprotected"}`
              : `${file.name} · Invalid or damaged`}
          </Text>
        </View>
      </View>
      <View style={styles.backupActions}>
        <IconAction
          accessibilityLabel={`Export backup from ${formattedDate}`}
          disabled={disabled}
          icon={<Share2 color={theme.colors.primary} size={18} />}
          onPress={handleExport}
        />
        <IconAction
          accessibilityLabel={`Restore backup from ${formattedDate}`}
          disabled={disabled || !file.valid}
          icon={<RotateCcw color={theme.colors.success} size={18} />}
          onPress={handleRestore}
        />
        <IconAction
          accessibilityLabel={`Delete backup from ${formattedDate}`}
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

function getOperationLabel(operation: string): string | null {
  switch (operation) {
    case "creating":
      return "Creating backup…";
    case "importing":
      return "Checking selected file…";
    case "exporting":
      return "Preparing export…";
    case "restoring":
      return "Verifying and restoring…";
    case "deleting":
      return "Deleting backup…";
    case "configuring":
      return "Updating automatic backups…";
    default:
      return null;
  }
}

function formatDateTime(value: Date): string {
  if (value.getTime() === 0) return "Unknown date";
  return value.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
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
    summaryCopy: { flex: 1, gap: theme.spacing.xs },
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
    rowCopy: { flex: 1, gap: theme.spacing.xs },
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
      borderRadius: theme.borderRadius.round,
      borderWidth: 1,
      bottom: theme.spacing.lg,
      flexDirection: "row",
      gap: theme.spacing.sm,
      left: theme.spacing.lg,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
      position: "absolute",
      ...theme.shadows.modal,
    },
    operationText: {
      color: theme.colors.textPrimary,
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
      maxHeight: 460,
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
