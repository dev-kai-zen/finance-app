import React, { useState } from "react";
import {
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Pencil, Plus, Trash2, X } from "lucide-react-native";
import { ConfirmModal } from "@/components/confirm-modal";
import { NotificationModal } from "@/components/notification-modal";
import { isTabletOrDesktop } from "@/constants/layout";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";
import { ProFeatureModal, useProStatus } from "@/modules/pro";
import { HEX_COLOR_ERROR_CODE } from "../constants/hex-color-errors";
import { useHexColors } from "../hooks/use-hex-colors";
import { getHexColorDeletionUsages } from "../services/get-hex-color-deletion-usages.service";
import type { HexColor, HexColorInput } from "../types/hex-color.types";
import {
  hexColorErrorFromUnknown,
  resolveHexColorErrorMessage,
} from "../utils/resolve-hex-color-error-message";
import { HexColorFormModal } from "./hex-color-form-modal";

const HEADER_CLOSE_HIT_SLOP = { top: 12, bottom: 12, left: 12, right: 12 } as const;
const ROW_ACTION_HIT_SLOP = { top: 12, bottom: 12, left: 12, right: 12 } as const;

export interface HexColorsModalProps {
  visible: boolean;
  onClose: () => void;
}

export function HexColorsModal(props: HexColorsModalProps) {
  if (!props.visible) {
    return null;
  }
  return <HexColorsModalContent {...props} />;
}

function HexColorsModalContent({ visible, onClose }: HexColorsModalProps) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isDesktop = isTabletOrDesktop(width);
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const { isPro } = useProStatus();

  const {
    colors,
    loading,
    error,
    reloadWarning,
    clearError,
    clearReloadWarning,
    refresh,
    addColor,
    editColor,
    removeColor,
  } = useHexColors();

  const [proModalVisible, setProModalVisible] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingColor, setEditingColor] = useState<HexColor | null>(null);
  const [deletingColor, setDeletingColor] = useState<HexColor | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionErrorTitle, setActionErrorTitle] = useState<string | null>(
    null,
  );

  const handleOpenCreate = () => {
    if (!isPro) {
      setProModalVisible(true);
      return;
    }
    setEditingColor(null);
    setIsFormOpen(true);
    setActionError(null);
    setActionErrorTitle(null);
  };

  const handleOpenEdit = (color: HexColor) => {
    if (color.isSystem) return;
    setEditingColor(color);
    setIsFormOpen(true);
    setActionError(null);
    setActionErrorTitle(null);
  };

  const handleRequestDelete = (color: HexColor) => {
    const usages = getHexColorDeletionUsages(color.id);
    if (usages.total > 0) {
      setActionErrorTitle(t("hexColors.deleteBlockedTitle"));
      setActionError(
        resolveHexColorErrorMessage(
          hexColorErrorFromUnknown(HEX_COLOR_ERROR_CODE.IN_USE, {
            name: color.name,
            accountTypes: usages.accountTypes,
            categories: usages.categories,
            goals: usages.goals,
          }),
          t,
        ),
      );
      return;
    }
    setActionError(null);
    setActionErrorTitle(null);
    setDeletingColor(color);
  };

  const handleSaveColor = (input: HexColorInput, id?: string) => {
    try {
      setActionError(null);
      if (id) {
        editColor(id, input);
      } else {
        addColor(input);
      }
      return true;
    } catch (err) {
      setActionErrorTitle(t("hexColors.saveFailedTitle"));
      setActionError(resolveHexColorErrorMessage(err, t));
      return false;
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingColor) return;
    try {
      setActionError(null);
      setActionErrorTitle(null);
      removeColor(deletingColor.id);
      setDeletingColor(null);
    } catch (err) {
      setActionErrorTitle(t("hexColors.deleteBlockedTitle"));
      setActionError(resolveHexColorErrorMessage(err, t));
    }
  };

  const handleRetryCatalogLoad = () => {
    refresh({ showLoading: true });
  };

  const handleDismissReloadWarning = () => {
    clearReloadWarning();
    refresh({ showLoading: true });
  };

  const handleClose = () => {
    Keyboard.dismiss();
    onClose();
  };

  return (
    <>
      <Modal animationType="slide" onRequestClose={handleClose} transparent visible={visible}>
        <View style={styles.overlay}>
          <Pressable
            accessibilityLabel={t("hexColors.closeModal")}
            onPress={handleClose}
            style={styles.backdrop}
          />

          <View
            style={[
              styles.sheet,
              isDesktop && styles.sheetDesktop,
              { paddingBottom: Math.max(insets.bottom, 20) },
            ]}
          >
            {/* Header */}
            <View style={styles.headerRow}>
              <View style={styles.headerTextGroup}>
                <Text numberOfLines={2} style={styles.modalTitle}>
                  {t("hexColors.managerTitle")}
                </Text>
                <Text numberOfLines={2} style={styles.modalSubtitle}>
                  {t("hexColors.managerSubtitle", { count: colors.length })}
                </Text>
              </View>
              <Pressable
                accessibilityLabel={t("hexColors.closeManager")}
                accessibilityRole="button"
                hitSlop={HEADER_CLOSE_HIT_SLOP}
                onPress={handleClose}
                style={styles.closeBtn}
              >
                <X color={theme.colors.textSecondary} size={18} />
              </Pressable>
            </View>

            {/* Top Toolbar Action */}
            <View style={styles.toolbarRow}>
              <Pressable
                accessibilityLabel={t("hexColors.addCustomAccessibility")}
                accessibilityRole="button"
                onPress={handleOpenCreate}
                style={styles.addBtn}
              >
                <Plus color={theme.colors.onPrimary} size={16} />
                <Text numberOfLines={2} style={styles.addBtnText}>
                  {t("hexColors.addCustom")}
                </Text>
                {!isPro ? (
                  <View style={styles.proChip}>
                    <Text style={styles.proChipText}>PRO</Text>
                  </View>
                ) : null}
              </Pressable>
            </View>

            {/* Colors List */}
            <ScrollView showsVerticalScrollIndicator={false} style={styles.colorsList}>
              {loading ? (
                <Text style={styles.emptyText}>{t("hexColors.loading")}</Text>
              ) : error && colors.length === 0 ? (
                <View style={styles.catalogErrorBlock}>
                  <Text style={styles.catalogErrorText}>{error}</Text>
                  <Pressable
                    accessibilityLabel={t("hexColors.retryLoadAccessibility")}
                    onPress={handleRetryCatalogLoad}
                    style={styles.catalogRetryBtn}
                  >
                    <Text style={styles.catalogRetryText}>{t("hexColors.retry")}</Text>
                  </Pressable>
                </View>
              ) : colors.length === 0 ? (
                <Text numberOfLines={4} style={styles.emptyText}>
                  {t("hexColors.empty")}
                </Text>
              ) : (
                <>
                  {error ? (
                    <View style={styles.catalogStaleBanner}>
                      <Text numberOfLines={4} style={styles.catalogStaleText}>
                        {error}
                      </Text>
                      <Pressable
                        accessibilityLabel={t("hexColors.retryLoadAccessibility")}
                        onPress={handleRetryCatalogLoad}
                        style={styles.catalogRetryBtnInline}
                      >
                        <Text style={styles.catalogRetryText}>{t("hexColors.retry")}</Text>
                      </Pressable>
                    </View>
                  ) : null}
                  {colors.map((color) => {
                  const isSystem = color.isSystem;

                  return (
                    <View key={color.id} style={styles.colorCard}>
                      <View style={styles.colorCardLeft}>
                        <View
                          style={[
                            styles.swatchCircle,
                            { backgroundColor: color.hex },
                          ]}
                        />
                        <View style={styles.colorMeta}>
                          <View style={styles.colorTitleRow}>
                            <Text numberOfLines={2} style={styles.colorName}>
                              {color.name}
                            </Text>
                            <View
                              style={[
                                styles.typeBadge,
                                isSystem ? styles.typeBadgeSystem : styles.typeBadgeCustom,
                              ]}
                            >
                              <Text
                                numberOfLines={1}
                                style={[
                                  styles.typeBadgeText,
                                  isSystem ? styles.typeBadgeTextSystem : styles.typeBadgeTextCustom,
                                ]}
                              >
                                {isSystem
                                  ? t("hexColors.badgeSystem")
                                  : t("hexColors.badgeCustom")}
                              </Text>
                            </View>
                          </View>
                          <Text numberOfLines={1} style={styles.colorHex}>
                            {color.hex.toUpperCase()}
                          </Text>
                        </View>
                      </View>

                      {!isSystem ? (
                        <View style={styles.actionRow}>
                          <Pressable
                            accessibilityLabel={t("hexColors.editColor", {
                              name: color.name,
                            })}
                            accessibilityRole="button"
                            hitSlop={ROW_ACTION_HIT_SLOP}
                            onPress={() => handleOpenEdit(color)}
                            style={styles.iconActionBtn}
                          >
                            <Pencil color={theme.colors.textSecondary} size={16} />
                          </Pressable>
                          <Pressable
                            accessibilityLabel={t("hexColors.deleteColor", {
                              name: color.name,
                            })}
                            accessibilityRole="button"
                            hitSlop={ROW_ACTION_HIT_SLOP}
                            onPress={() => handleRequestDelete(color)}
                            style={styles.iconActionBtn}
                          >
                            <Trash2 color={theme.colors.danger} size={16} />
                          </Pressable>
                        </View>
                      ) : null}
                    </View>
                  );
                  })}
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Sub-Modal: Add / Edit Custom Color Form */}
      <HexColorFormModal
        initialColor={editingColor}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveColor}
        visible={isFormOpen}
      />

      {/* Confirmation Modal for Deleting Custom Color */}
      <ConfirmModal
        confirmLabel={t("hexColors.deleteConfirm")}
        message={
          deletingColor
            ? t("hexColors.deleteMessage", {
                name: deletingColor.name,
                hex: deletingColor.hex,
              })
            : ""
        }
        title={t("hexColors.deleteTitle")}
        variant="destructive"
        visible={deletingColor !== null}
        onCancel={() => setDeletingColor(null)}
        onConfirm={handleConfirmDelete}
      />

      <NotificationModal
        message={actionError ?? ""}
        onClose={() => {
          setActionError(null);
          setActionErrorTitle(null);
        }}
        title={actionErrorTitle ?? t("hexColors.saveFailedTitle")}
        variant="error"
        visible={visible && Boolean(actionError)}
      />

      <NotificationModal
        message={t("hexColors.warnings.reloadAfterSave")}
        buttonLabel={t("hexColors.retry")}
        onClose={handleDismissReloadWarning}
        title={t("hexColors.changeSavedTitle")}
        variant="warning"
        visible={visible && reloadWarning}
      />

      <ProFeatureModal
        featureDescription={t("pro.locked.hexColorsDesc")}
        featureTitle={t("pro.locked.hexColorsTitle")}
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
    sheet: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      borderWidth: 1,
      maxHeight: "88%",
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.md,
      width: "100%",
      ...theme.shadows.modal,
    },
    sheetDesktop: {
      alignSelf: "center",
      borderRadius: 24,
      marginBottom: "auto",
      marginTop: "auto",
      maxWidth: 520,
    },
    headerRow: {
      alignItems: "flex-start",
      borderBottomColor: theme.colors.border,
      borderBottomWidth: 1,
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: theme.spacing.md,
      paddingBottom: theme.spacing.md,
    },
    headerTextGroup: {
      flex: 1,
      gap: 2,
      minWidth: 0,
      paddingRight: theme.spacing.sm,
    },
    modalTitle: {
      color: theme.colors.textPrimary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.lg,
      fontWeight: theme.typography.fontWeight.bold,
    },
    modalSubtitle: {
      color: theme.colors.textSecondary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.xs,
    },
    closeBtn: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: 16,
      flexShrink: 0,
      height: 36,
      justifyContent: "center",
      minHeight: 44,
      minWidth: 44,
      width: 36,
    },
    toolbarRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      justifyContent: "flex-end",
      marginBottom: theme.spacing.md,
    },
    addBtn: {
      alignItems: "center",
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.medium,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
      justifyContent: "center",
      maxWidth: "100%",
      minHeight: 44,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    addBtnText: {
      color: theme.colors.onPrimary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.bold,
      textAlign: "center",
    },
    proChip: {
      backgroundColor: "rgba(217, 119, 6, 0.25)",
      borderColor: "rgba(217, 119, 6, 0.6)",
      borderRadius: 4,
      borderWidth: StyleSheet.hairlineWidth,
      flexShrink: 0,
      marginLeft: 4,
      paddingHorizontal: 5,
      paddingVertical: 1,
    },
    proChipText: {
      color: "#D97706",
      fontSize: 9,
      fontWeight: "800",
      letterSpacing: 0.3,
    },
    colorsList: {
      maxHeight: 460,
    },
    emptyText: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.sm,
      paddingVertical: theme.spacing.xl,
      textAlign: "center",
    },
    catalogErrorBlock: {
      alignItems: "center",
      gap: theme.spacing.md,
      paddingVertical: theme.spacing.xl,
    },
    catalogErrorText: {
      color: theme.colors.danger,
      fontSize: theme.typography.fontSize.sm,
      textAlign: "center",
    },
    catalogStaleBanner: {
      alignItems: "center",
      backgroundColor: `${theme.colors.warning}14`,
      borderColor: `${theme.colors.warning}40`,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      justifyContent: "space-between",
      marginBottom: theme.spacing.sm,
      padding: theme.spacing.md,
    },
    catalogStaleText: {
      color: theme.colors.textSecondary,
      flex: 1,
      fontSize: theme.typography.fontSize.xs,
      minWidth: 0,
    },
    catalogRetryBtn: {
      alignItems: "center",
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.medium,
      justifyContent: "center",
      minHeight: 44,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
    },
    catalogRetryBtnInline: {
      alignItems: "center",
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.small,
      justifyContent: "center",
      minHeight: 44,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
    },
    catalogRetryText: {
      color: theme.colors.onPrimary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.bold,
    },
    colorCard: {
      alignItems: "flex-start",
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: theme.spacing.sm,
      padding: theme.spacing.md,
    },
    colorCardLeft: {
      alignItems: "flex-start",
      flex: 1,
      flexDirection: "row",
      gap: theme.spacing.md,
      minWidth: 0,
    },
    swatchCircle: {
      borderColor: theme.colors.borderStrong,
      borderRadius: 999,
      borderWidth: 2,
      flexShrink: 0,
      height: 36,
      marginTop: 2,
      width: 36,
      ...theme.shadows.card,
    },
    colorMeta: {
      flex: 1,
      gap: 2,
      minWidth: 0,
    },
    colorTitleRow: {
      alignItems: "flex-start",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    colorName: {
      color: theme.colors.textPrimary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.bold,
      minWidth: 0,
    },
    colorHex: {
      color: theme.colors.textSecondary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.xs,
      fontVariant: ["tabular-nums"],
      minWidth: 0,
    },
    typeBadge: {
      borderRadius: 999,
      flexShrink: 0,
      paddingHorizontal: 8,
      paddingVertical: 2,
    },
    typeBadgeSystem: {
      backgroundColor: `${theme.colors.borderStrong}20`,
    },
    typeBadgeCustom: {
      backgroundColor: `${theme.colors.primary}20`,
    },
    typeBadgeText: {
      fontSize: 10,
      fontWeight: theme.typography.fontWeight.bold,
    },
    typeBadgeTextSystem: {
      color: theme.colors.textMuted,
    },
    typeBadgeTextCustom: {
      color: theme.colors.primary,
    },
    actionRow: {
      alignSelf: "center",
      flexDirection: "row",
      flexShrink: 0,
      gap: theme.spacing.xs,
      marginTop: 2,
    },
    iconActionBtn: {
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.small,
      borderWidth: 1,
      height: 36,
      justifyContent: "center",
      minHeight: 44,
      minWidth: 44,
      width: 36,
    },
  });
}
