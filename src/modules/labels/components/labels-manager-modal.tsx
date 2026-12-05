import React, { useCallback, useState } from "react";
import {
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Archive, ArchiveRestore, Check, Edit2, Plus, Trash2, X } from "lucide-react-native";
import { PageLoadingState } from "@/components/page-container";
import { ConfirmModal } from "@/components/confirm-modal";
import { useLocalization } from "@/infrastructure/localization";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { LabelBadge } from "./label-badge";
import { LabelFormModal } from "./label-form-modal";
import { useLabels } from "../hooks/use-labels";
import { useLabelMutations } from "../hooks/use-label-mutations";
import type { CreateLabelInput, Label, UpdateLabelInput } from "../types/label.types";

const HEADER_CLOSE_HIT_SLOP = { top: 12, bottom: 12, left: 12, right: 12 } as const;
const ROW_ACTION_HIT_SLOP = { top: 12, bottom: 12, left: 12, right: 12 } as const;

export interface LabelsManagerModalProps {
  visible: boolean;
  onClose: () => void;
  onCatalogChange?: () => void;
}

export function LabelsManagerModal(props: LabelsManagerModalProps) {
  if (!props.visible) return null;
  return <LabelsManagerModalContent {...props} />;
}

function LabelsManagerModalContent({
  visible,
  onClose,
  onCatalogChange,
}: LabelsManagerModalProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();

  const { labels, activeLabels, archivedLabels, refresh, loading, error: loadError } =
    useLabels({
      includeArchived: true,
    });
  const refreshCatalog = useCallback(() => {
    refresh();
    onCatalogChange?.();
  }, [onCatalogChange, refresh]);
  const {
    createLabel,
    updateLabel,
    deleteLabel,
    error: mutationError,
    clearError,
  } = useLabelMutations(refreshCatalog);

  const [formVisible, setFormVisible] = useState(false);
  const [editingLabel, setEditingLabel] = useState<Label | null>(null);
  const [pendingDeleteLabel, setPendingDeleteLabel] = useState<Label | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [showArchived, setShowArchived] = useState(false);

  React.useEffect(() => {
    if (visible) {
      setShowArchived(false);
    }
  }, [visible]);

  const handleEdit = (lbl: Label) => {
    setEditingLabel(lbl);
    setFormVisible(true);
  };

  const handleNew = () => {
    setEditingLabel(null);
    setFormVisible(true);
  };

  const [pendingArchiveLabel, setPendingArchiveLabel] = useState<Label | null>(null);
  const [pendingRestoreLabel, setPendingRestoreLabel] = useState<Label | null>(null);
  const [archivePending, setArchivePending] = useState(false);

  const handleConfirmArchive = async () => {
    if (!pendingArchiveLabel) return;
    setArchivePending(true);
    try {
      await updateLabel(pendingArchiveLabel.id, { isArchived: true });
      setPendingArchiveLabel(null);
      clearError();
    } catch {
      // mutationError is shown on the confirmation modal
    } finally {
      setArchivePending(false);
    }
  };

  const handleConfirmRestore = async () => {
    if (!pendingRestoreLabel) return;
    setArchivePending(true);
    try {
      await updateLabel(pendingRestoreLabel.id, { isArchived: false });
      setPendingRestoreLabel(null);
      clearError();
    } catch {
      // mutationError is shown on the confirmation modal
    } finally {
      setArchivePending(false);
    }
  };

  const handleDelete = (lbl: Label) => {
    if ((lbl.usageCount ?? 0) > 0) return;
    setPendingDeleteLabel(lbl);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDeleteLabel) return;
    setDeletePending(true);
    try {
      await deleteLabel(pendingDeleteLabel.id);
      setPendingDeleteLabel(null);
      clearError();
    } catch {
      // mutationError is shown on the confirmation modal
    } finally {
      setDeletePending(false);
    }
  };

  const handleClose = () => {
    Keyboard.dismiss();
    clearError();
    onClose();
  };

  const handleSaveForm = async (input: CreateLabelInput | UpdateLabelInput) => {
    if (editingLabel) {
      await updateLabel(editingLabel.id, input);
    } else {
      await createLabel(input as CreateLabelInput);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.scrim} onPress={handleClose} />
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text numberOfLines={2} style={styles.title}>
              {t("labels.managerTitle")}
            </Text>
            <Pressable
              accessibilityLabel={t("labels.closeManager")}
              accessibilityRole="button"
              hitSlop={HEADER_CLOSE_HIT_SLOP}
              onPress={handleClose}
              style={({ pressed }) => [
                styles.closeBtn,
                pressed && { opacity: 0.7 },
              ]}
            >
              <X color={theme.colors.textSecondary} size={18} />
            </Pressable>
          </View>

          {loading ? (
            <PageLoadingState message={t("labels.loading")} variant="list" />
          ) : loadError && labels.length === 0 ? (
            <View style={styles.errorState}>
              <Text style={styles.errorText}>{loadError}</Text>
              <Pressable
                accessibilityLabel={t("common.retry")}
                accessibilityRole="button"
                onPress={refresh}
                style={({ pressed }) => [
                  styles.retryBtn,
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Text style={styles.retryBtnText}>{t("common.retry")}</Text>
              </Pressable>
            </View>
          ) : (
          <>
          {loadError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{loadError}</Text>
              <Pressable
                accessibilityLabel={t("common.retry")}
                accessibilityRole="button"
                hitSlop={8}
                onPress={refresh}
              >
                <Text style={styles.retryInlineText}>{t("common.retry")}</Text>
              </Pressable>
            </View>
          ) : null}

          {/* Filter Bar with Checkbox */}
          {labels.length > 0 && (
            <View style={styles.filterBar}>
              <Pressable
                accessibilityLabel={t("labels.showArchived")}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: showArchived }}
                onPress={() => setShowArchived((prev) => !prev)}
                style={styles.checkboxRow}
              >
                <View
                  style={[
                    styles.checkboxBox,
                    showArchived ? styles.checkboxBoxChecked : null,
                  ]}
                >
                  {showArchived && (
                    <Check size={12} color="#FFFFFF" strokeWidth={3} />
                  )}
                </View>
                <Text style={styles.checkboxLabel}>{t("labels.showArchived")}</Text>
                {archivedLabels.length > 0 && (
                  <Text style={styles.archivedCountBadge}>
                    ({archivedLabels.length})
                  </Text>
                )}
              </Pressable>
            </View>
          )}

          {/* List */}
          <ScrollView
            style={styles.list}
            contentContainerStyle={[
              styles.listContent,
              {
                paddingBottom: Math.max(
                  insets.bottom + theme.spacing.lg,
                  theme.spacing.xxl,
                ),
              },
            ]}
          >
            {labels.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyTitle}>{t("labels.emptyTitle")}</Text>
                <Text style={styles.emptySubtitle}>
                  {t("labels.emptySubtitle")}
                </Text>
                <Pressable
                  accessibilityLabel={t("labels.createNewLabel")}
                  accessibilityRole="button"
                  onPress={handleNew}
                  style={({ pressed }) => [
                    styles.addBtn,
                    { marginTop: theme.spacing.md },
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Plus color={theme.colors.onPrimary} size={14} />
                  <Text style={styles.addBtnText}>{t("labels.newLabel")}</Text>
                </Pressable>
              </View>
            ) : (
              <>
                {/* Active Section */}
                {activeLabels.length > 0 ? (
                  <View style={styles.section}>
                    <View style={styles.sectionHeaderRow}>
                      <Text style={styles.sectionHeader}>
                        {t("labels.activeSection", { count: activeLabels.length })}
                      </Text>
                      <Pressable
                        accessibilityLabel={t("labels.createNewLabel")}
                        accessibilityRole="button"
                        onPress={handleNew}
                        style={({ pressed }) => [
                          styles.addBtn,
                          pressed && { opacity: 0.8 },
                        ]}
                      >
                        <Plus color={theme.colors.onPrimary} size={14} />
                        <Text style={styles.addBtnText}>{t("labels.newLabelShort")}</Text>
                      </Pressable>
                    </View>
                    {activeLabels.map((lbl) => (
                      <View key={lbl.id} style={styles.row}>
                        <View style={styles.rowLeft}>
                          <View style={styles.badgeWrap}>
                            <LabelBadge label={lbl} size="md" />
                          </View>
                          <Text style={styles.usageText}>
                            {t("labels.usageCount", { count: lbl.usageCount ?? 0 })}
                          </Text>
                        </View>
                        <View style={styles.rowActions}>
                          <Pressable
                            onPress={() => handleEdit(lbl)}
                            hitSlop={ROW_ACTION_HIT_SLOP}
                            style={styles.actionBtn}
                            accessibilityLabel={t("labels.editLabel", { name: lbl.name })}
                            accessibilityRole="button"
                          >
                            <Edit2 size={16} color={theme.colors.textMuted} />
                          </Pressable>
                          <Pressable
                            onPress={() => setPendingArchiveLabel(lbl)}
                            hitSlop={ROW_ACTION_HIT_SLOP}
                            style={styles.actionBtn}
                            accessibilityLabel={t("labels.archiveLabel", { name: lbl.name })}
                            accessibilityRole="button"
                          >
                            <Archive size={16} color={theme.colors.textMuted} />
                          </Pressable>
                          {(lbl.usageCount ?? 0) === 0 ? (
                            <Pressable
                              onPress={() => handleDelete(lbl)}
                              hitSlop={ROW_ACTION_HIT_SLOP}
                              style={styles.actionBtn}
                              accessibilityLabel={t("labels.deleteLabel", { name: lbl.name })}
                              accessibilityRole="button"
                            >
                              <Trash2 size={16} color={theme.colors.danger} />
                            </Pressable>
                          ) : null}
                        </View>
                      </View>
                    ))}
                  </View>
                ) : !showArchived ? (
                  <View style={styles.emptyContainer}>
                    <Text style={styles.emptyTitle}>{t("labels.allArchivedTitle")}</Text>
                    <Text style={styles.emptySubtitle}>
                      {t("labels.allArchivedSubtitle")}
                    </Text>
                    <Pressable
                      accessibilityLabel={t("labels.createNewLabel")}
                      accessibilityRole="button"
                      onPress={handleNew}
                      style={({ pressed }) => [
                        styles.addBtn,
                        { marginTop: theme.spacing.md },
                        pressed && { opacity: 0.8 },
                      ]}
                    >
                      <Plus color={theme.colors.onPrimary} size={14} />
                      <Text style={styles.addBtnText}>{t("labels.newLabel")}</Text>
                    </Pressable>
                  </View>
                ) : (
                  <View style={styles.section}>
                    <View style={styles.sectionHeaderRow}>
                      <Text style={styles.sectionHeader}>
                        {t("labels.activeSectionZero")}
                      </Text>
                      <Pressable
                        accessibilityLabel={t("labels.createNewLabel")}
                        accessibilityRole="button"
                        onPress={handleNew}
                        style={({ pressed }) => [
                          styles.addBtn,
                          pressed && { opacity: 0.8 },
                        ]}
                      >
                        <Plus color={theme.colors.onPrimary} size={14} />
                        <Text style={styles.addBtnText}>{t("labels.newLabelShort")}</Text>
                      </Pressable>
                    </View>
                  </View>
                )}

                {/* Archived Section */}
                {showArchived && (
                  <View style={styles.section}>
                    <Text style={styles.sectionHeader}>
                      {t("labels.archivedSection", { count: archivedLabels.length })}
                    </Text>
                    {archivedLabels.length === 0 ? (
                      <View style={styles.emptyArchivedContainer}>
                        <Text style={styles.emptyArchivedText}>
                          {t("labels.noArchived")}
                        </Text>
                      </View>
                    ) : (
                      archivedLabels.map((lbl) => (
                        <View key={lbl.id} style={[styles.row, styles.archivedRow]}>
                          <View style={styles.rowLeft}>
                            <View style={styles.badgeWrap}>
                              <LabelBadge label={lbl} size="md" />
                            </View>
                            <Text style={styles.usageText}>
                              {t("labels.usageCount", { count: lbl.usageCount ?? 0 })}
                            </Text>
                          </View>
                          <View style={styles.rowActions}>
                            <Pressable
                              onPress={() => setPendingRestoreLabel(lbl)}
                              hitSlop={ROW_ACTION_HIT_SLOP}
                              style={styles.actionBtn}
                              accessibilityLabel={t("labels.restoreLabel", { name: lbl.name })}
                              accessibilityRole="button"
                            >
                              <ArchiveRestore size={16} color={theme.colors.primary} />
                            </Pressable>
                            {(lbl.usageCount ?? 0) === 0 ? (
                              <Pressable
                                onPress={() => handleDelete(lbl)}
                                hitSlop={ROW_ACTION_HIT_SLOP}
                                style={styles.actionBtn}
                                accessibilityLabel={t("labels.deleteLabel", { name: lbl.name })}
                                accessibilityRole="button"
                              >
                                <Trash2 size={16} color={theme.colors.danger} />
                              </Pressable>
                            ) : null}
                          </View>
                        </View>
                      ))
                    )}
                  </View>
                )}
              </>
            )}
          </ScrollView>
          </>
          )}
        </View>
      </View>

      <LabelFormModal
        visible={formVisible}
        onClose={() => setFormVisible(false)}
        label={editingLabel}
        onSave={handleSaveForm}
      />

      <ConfirmModal
        visible={!!pendingArchiveLabel}
        title={t("labels.archiveTitle")}
        message={t("labels.archiveMessage", {
          name: pendingArchiveLabel?.name ?? "",
        })}
        confirmLabel={t("labels.archive")}
        cancelLabel={t("common.cancel")}
        variant="destructive"
        pending={archivePending}
        error={pendingArchiveLabel ? mutationError : null}
        onConfirm={handleConfirmArchive}
        onCancel={() => {
          setPendingArchiveLabel(null);
          clearError();
        }}
      />

      <ConfirmModal
        visible={!!pendingRestoreLabel}
        title={t("labels.restoreTitle")}
        message={t("labels.restoreMessage", {
          name: pendingRestoreLabel?.name ?? "",
        })}
        confirmLabel={t("labels.unarchive")}
        cancelLabel={t("common.cancel")}
        variant="restore"
        pending={archivePending}
        error={pendingRestoreLabel ? mutationError : null}
        onConfirm={handleConfirmRestore}
        onCancel={() => {
          setPendingRestoreLabel(null);
          clearError();
        }}
      />

      <ConfirmModal
        visible={!!pendingDeleteLabel}
        title={t("labels.deleteTitle")}
        message={t("labels.deleteMessage", {
          name: pendingDeleteLabel?.name ?? "",
        })}
        confirmLabel={t("labels.delete")}
        cancelLabel={t("common.cancel")}
        variant="destructive"
        pending={deletePending}
        error={pendingDeleteLabel ? mutationError : null}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setPendingDeleteLabel(null);
          clearError();
        }}
      />
    </Modal>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    filterBar: {
      borderBottomColor: theme.colors.border,
      borderBottomWidth: StyleSheet.hairlineWidth,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.sm + 2,
    },
    checkboxRow: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.sm,
    },
    checkboxBox: {
      alignItems: "center",
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.small,
      borderWidth: 1.5,
      height: 18,
      justifyContent: "center",
      width: 18,
    },
    checkboxBoxChecked: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    checkboxLabel: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.medium,
    },
    archivedCountBadge: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    emptyArchivedContainer: {
      alignItems: "center",
      paddingVertical: theme.spacing.md,
    },
    emptyArchivedText: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      fontStyle: "italic",
    },
    errorState: {
      alignItems: "center",
      flex: 1,
      justifyContent: "center",
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.xl,
    },
    errorText: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      marginBottom: theme.spacing.md,
      textAlign: "center",
    },
    retryBtn: {
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
    },
    retryBtnText: {
      color: theme.colors.primary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    errorBanner: {
      backgroundColor: `${theme.colors.danger}12`,
      borderColor: `${theme.colors.danger}35`,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      marginBottom: theme.spacing.sm,
      marginHorizontal: theme.spacing.lg,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    errorBannerText: {
      color: theme.colors.danger,
      fontSize: theme.typography.fontSize.sm,
    },
    retryInlineText: {
      color: theme.colors.primary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
      marginTop: 4,
    },
    backdrop: {
      flex: 1,
      justifyContent: "flex-end",
    },
    scrim: {
      backgroundColor: theme.colors.overlay,
      bottom: 0,
      left: 0,
      position: "absolute",
      right: 0,
      top: 0,
    },
    container: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderTopLeftRadius: theme.borderRadius.large,
      borderTopRightRadius: theme.borderRadius.large,
      borderTopWidth: 1,
      height: "75%",
      maxHeight: "75%",
      width: "100%",
      ...theme.shadows.modal,
    },
    header: {
      alignItems: "center",
      borderBottomColor: theme.colors.border,
      borderBottomWidth: 1,
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
    },
    title: {
      color: theme.colors.textPrimary,
      flex: 1,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.lg,
      fontWeight: theme.typography.fontWeight.semibold,
      marginRight: theme.spacing.sm,
      minWidth: 0,
    },
    sectionHeaderRow: {
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "space-between",
    },
    addBtn: {
      alignItems: "center",
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.round,
      flexDirection: "row",
      gap: 4,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: 5,
    },
    addBtnText: {
      color: theme.colors.onPrimary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    closeBtn: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.round,
      height: 36,
      justifyContent: "center",
      width: 36,
    },
    list: {
      flex: 1,
    },
    listContent: {
      flexGrow: 1,
      gap: theme.spacing.lg,
      padding: theme.spacing.lg,
    },
    emptyContainer: {
      alignItems: "center",
      paddingVertical: theme.spacing.xxl,
    },
    emptyTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    emptySubtitle: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.sm,
      marginTop: 4,
      textAlign: "center",
    },
    section: {
      gap: theme.spacing.sm,
    },
    sectionHeader: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
      textTransform: "uppercase",
    },
    row: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.medium,
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm + 2,
    },
    archivedRow: {
      opacity: 0.7,
    },
    rowLeft: {
      alignItems: "center",
      flex: 1,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      minWidth: 0,
    },
    badgeWrap: {
      flexShrink: 1,
      maxWidth: "58%",
      minWidth: 0,
    },
    usageText: {
      color: theme.colors.textMuted,
      flexShrink: 0,
      fontSize: theme.typography.fontSize.xs,
    },
    rowActions: {
      alignItems: "center",
      flexDirection: "row",
      flexShrink: 0,
      gap: theme.spacing.md,
    },
    actionBtn: {
      alignItems: "center",
      justifyContent: "center",
      minHeight: 44,
      minWidth: 44,
      padding: 4,
    },
  });
}
