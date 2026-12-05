import React, { useEffect, useState } from "react";
import {
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Check, Plus, X } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import {
  HexColorFormModal,
  type HexColorInput,
  useHexColors,
} from "@/modules/hex-colors";
import { useLocalization } from "@/infrastructure/localization";
import type { CreateLabelInput, Label, UpdateLabelInput } from "../types/label.types";

const HEADER_CLOSE_HIT_SLOP = { top: 12, bottom: 12, left: 12, right: 12 } as const;

export interface LabelFormModalProps {
  visible: boolean;
  onClose: () => void;
  label?: Label | null;
  onSave: (input: CreateLabelInput | UpdateLabelInput) => Promise<unknown>;
}

export function LabelFormModal(props: LabelFormModalProps) {
  if (!props.visible) return null;
  return <LabelFormModalContent {...props} />;
}

function LabelFormModalContent({
  visible,
  onClose,
  label,
  onSave,
}: LabelFormModalProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();

  const {
    colors: hexColorsList,
    refresh: refreshHexColors,
    addColor,
  } = useHexColors();

  const [name, setName] = useState("");
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [isColorFormOpen, setIsColorFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setName(label?.name ?? "");
      setSelectedColor(label?.color ?? null);
      setError(null);
      setIsColorFormOpen(false);
      refreshHexColors();
    }
  }, [visible, label, refreshHexColors]);

  const handleSaveCustomColor = async (colorInput: HexColorInput): Promise<boolean> => {
    const created = await addColor(colorInput);
    if (created) {
      setSelectedColor(created.hex);
      setIsColorFormOpen(false);
      return true;
    }
    return false;
  };

  const handleClose = () => {
    Keyboard.dismiss();
    onClose();
  };

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError(t("labels.errors.nameEmpty"));
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave({
        name: trimmed,
        color: selectedColor,
      });
      handleClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : t("labels.errors.saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        automaticOffset
        behavior="height"
        style={styles.backdrop}
      >
        <Pressable style={styles.scrim} onPress={handleClose} />
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text numberOfLines={2} style={styles.title}>
              {label ? t("labels.formEditTitle") : t("labels.formNewTitle")}
            </Text>
            <Pressable
              onPress={handleClose}
              hitSlop={HEADER_CLOSE_HIT_SLOP}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel={t("labels.closeForm")}
            >
              <X size={20} color={theme.colors.textMuted} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.body}
            contentContainerStyle={styles.bodyContent}
            keyboardShouldPersistTaps="handled"
          >
            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Name Input */}
            <View style={styles.field}>
              <Text style={styles.label}>{t("labels.nameField")}</Text>
              <View style={styles.inputWrapper}>
                <Text style={styles.hashPrefix}>#</Text>
                <TextInput
                  accessibilityLabel={t("labels.nameAccessibility")}
                  style={styles.input}
                  placeholder={t("labels.namePlaceholder")}
                  placeholderTextColor={theme.colors.textMuted}
                  value={name}
                  onChangeText={(text) => {
                    setName(text.replace(/^#+/, ""));
                    if (error) setError(null);
                  }}
                  autoCapitalize="none"
                  autoCorrect={false}
                  maxLength={40}
                />
              </View>
            </View>

            {/* Badge Color Selector */}
            <View style={styles.field}>
              <View style={styles.fieldHeader}>
                <View style={styles.fieldTitleRow}>
                  <Text style={styles.label}>{t("labels.badgeColor")}</Text>
                  {selectedColor && (
                    <View style={styles.selectedColorBadge}>
                      <View
                        style={[
                          styles.selectedColorDot,
                          { backgroundColor: selectedColor },
                        ]}
                      />
                      <Text style={styles.selectedColorText}>
                        {selectedColor.toUpperCase()}
                      </Text>
                    </View>
                  )}
                </View>
                {selectedColor && (
                  <Pressable
                    onPress={() => setSelectedColor(null)}
                    hitSlop={8}
                  >
                    <Text style={styles.clearColorText}>{t("labels.clearColor")}</Text>
                  </Pressable>
                )}
              </View>
              <Text style={styles.colorHelperText}>{t("labels.colorHelper")}</Text>
              <View style={styles.colorsGrid}>
                {hexColorsList.map((entry) => {
                  const isSelected =
                    selectedColor?.toLowerCase() === entry.hex.toLowerCase();
                  return (
                    <Pressable
                      key={entry.id}
                      accessibilityLabel={t("labels.colorOption", {
                        name: entry.name,
                        hex: entry.hex,
                      })}
                      accessibilityRole="button"
                      onPress={() =>
                        setSelectedColor(isSelected ? null : entry.hex)
                      }
                      style={[
                        styles.colorSwatch,
                        { backgroundColor: entry.hex },
                        isSelected && styles.colorSwatchSelected,
                      ]}
                    >
                      {isSelected && (
                        <Check size={14} color="#FFFFFF" strokeWidth={3} />
                      )}
                    </Pressable>
                  );
                })}
                <Pressable
                  accessibilityLabel={t("labels.addCustomColor")}
                  accessibilityRole="button"
                  onPress={() => setIsColorFormOpen(true)}
                  style={({ pressed }) => [
                    styles.addColorSwatch,
                    { borderColor: theme.colors.primary },
                    pressed && styles.addColorSwatchPressed,
                  ]}
                >
                  <Plus color={theme.colors.primary} size={16} strokeWidth={2.5} />
                </Pressable>
              </View>
            </View>

          </ScrollView>

          {/* Footer */}
          <View
            style={[
              styles.footer,
              { paddingBottom: Math.max(insets.bottom, theme.spacing.lg) },
            ]}
          >
            <Pressable
              accessibilityLabel={t("common.cancel")}
              accessibilityRole="button"
              onPress={handleClose}
              style={[styles.btn, styles.cancelBtn]}
            >
              <Text style={styles.cancelBtnText}>{t("common.cancel")}</Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              disabled={saving || !name.trim()}
              style={[
                styles.btn,
                styles.saveBtn,
                (!name.trim() || saving) ? styles.btnDisabled : null,
              ]}
              accessibilityRole="button"
            >
              <Text style={styles.saveBtnText}>
                {saving
                  ? t("labels.saving")
                  : label
                    ? t("labels.saveChanges")
                    : t("labels.createLabel")}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>

      <HexColorFormModal
        onClose={() => setIsColorFormOpen(false)}
        onSave={handleSaveCustomColor}
        visible={isColorFormOpen}
      />
    </Modal>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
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
      maxHeight: "85%",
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
    closeBtn: {
      padding: theme.spacing.xs,
    },
    body: {
      maxHeight: 400,
    },
    bodyContent: {
      gap: theme.spacing.lg,
      padding: theme.spacing.lg,
    },
    errorContainer: {
      backgroundColor: `${theme.colors.danger}15`,
      borderColor: `${theme.colors.danger}40`,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      padding: theme.spacing.sm,
    },
    errorText: {
      color: theme.colors.danger,
      fontSize: theme.typography.fontSize.sm,
    },
    field: {
      gap: theme.spacing.xs,
    },
    fieldHeader: {
      alignItems: "flex-start",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      justifyContent: "space-between",
    },
    fieldTitleRow: {
      alignItems: "center",
      flexDirection: "row",
      flexShrink: 1,
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      minWidth: 0,
    },
    selectedColorBadge: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.round,
      borderWidth: 1,
      flexDirection: "row",
      gap: 6,
      paddingHorizontal: 8,
      paddingVertical: 3,
    },
    selectedColorDot: {
      borderRadius: theme.borderRadius.round,
      height: 10,
      width: 10,
    },
    selectedColorText: {
      color: theme.colors.textPrimary,
      fontSize: 10,
      fontWeight: "700",
      letterSpacing: 0.4,
    },
    colorHelperText: {
      color: theme.colors.textMuted,
      fontSize: 11,
      marginTop: -2,
    },
    clearColorText: {
      color: theme.colors.primary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.medium,
    },
    label: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.medium,
    },
    inputWrapper: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flexDirection: "row",
      paddingHorizontal: theme.spacing.md,
    },
    hashPrefix: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.bold,
      marginRight: theme.spacing.xs,
    },
    input: {
      color: theme.colors.textPrimary,
      flex: 1,
      fontSize: theme.typography.fontSize.base,
      paddingVertical: theme.spacing.sm + 2,
    },
    colorsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      marginTop: theme.spacing.xs,
    },
    colorSwatch: {
      alignItems: "center",
      borderColor: "rgba(255,255,255,0.25)",
      borderRadius: theme.borderRadius.round,
      borderWidth: 1.5,
      height: 34,
      justifyContent: "center",
      width: 34,
    },
    colorSwatchSelected: {
      borderColor: theme.colors.textPrimary,
      borderWidth: 2.5,
      transform: [{ scale: 1.06 }],
    },
    colorCheckMark: {
      color: "#FFFFFF",
      fontSize: 14,
      fontWeight: "bold",
    },
    addColorSwatch: {
      alignItems: "center",
      borderRadius: theme.borderRadius.round,
      borderStyle: "dashed",
      borderWidth: 1.5,
      height: 34,
      justifyContent: "center",
      width: 34,
    },
    addColorSwatchPressed: {
      opacity: 0.65,
      transform: [{ scale: 0.95 }],
    },
    footer: {
      borderTopColor: theme.colors.border,
      borderTopWidth: 1,
      flexDirection: "row",
      gap: theme.spacing.md,
      padding: theme.spacing.lg,
    },
    btn: {
      alignItems: "center",
      borderRadius: theme.borderRadius.medium,
      flex: 1,
      justifyContent: "center",
      paddingVertical: theme.spacing.md,
    },
    cancelBtn: {
      backgroundColor: theme.colors.surfaceMuted,
    },
    cancelBtnText: {
      color: theme.colors.textPrimary,
      fontWeight: theme.typography.fontWeight.medium,
    },
    saveBtn: {
      backgroundColor: theme.colors.primary,
    },
    saveBtnText: {
      color: theme.colors.onPrimary,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    btnDisabled: {
      opacity: 0.5,
    },
  });
}
