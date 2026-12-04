import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Check,
  ChevronLeft,
  Pin,
  Plus,
  Slash,
  Trash2,
} from "lucide-react-native";

import {
  ConfirmModal,
  HorizontalScrollView,
  NotificationModal,
  UnsavedChangesModal,
} from "@/components";
import {
  NoteEditorWalkthroughOverlay,
  useNoteEditorWalkthrough,
  WalkthroughRegistryProvider,
  WalkthroughTarget,
} from "@/modules/walkthrough";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useRegisterActiveModal } from "@/hooks";
import type { AppTheme } from "@/constants/theme";
import {
  HexColorFormModal,
  useHexColors,
  type HexColorInput,
} from "@/modules/hex-colors";
import { useLocalization } from "@/infrastructure/localization";
import { isLightColor } from "@/utils/color-contrast";
import { useNoteAttachments } from "../hooks/use-note-attachments";
import type { Note, NoteAttachmentDraft } from "../types/note.types";
import { NOTE_ATTACHMENTS_PRO_REQUIRED } from "../services/note-attachment-entitlement.service";
import { NoteAttachmentsGrid } from "./note-attachments-grid";

export interface NoteEditorModalProps {
  visible: boolean;
  note: Note | null;
  saving?: boolean;
  onClose: () => void;
  onSave: (payload: {
    title: string;
    content: string;
    color: string | null;
    isPinned: boolean;
    drafts: NoteAttachmentDraft[];
    removedAttachmentIds: string[];
  }) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

export function NoteEditorModal(props: NoteEditorModalProps) {
  useRegisterActiveModal(props.visible);
  if (!props.visible) return null;
  return (
    <WalkthroughRegistryProvider>
      <NoteEditorModalContent {...props} />
    </WalkthroughRegistryProvider>
  );
}

function NoteEditorModalContent({
  visible,
  note,
  saving = false,
  onClose,
  onSave,
  onDelete,
}: NoteEditorModalProps) {
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const walkthrough = useNoteEditorWalkthrough();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [color, setColor] = useState<string | null>(null);
  const [isPinned, setIsPinned] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isColorFormOpen, setIsColorFormOpen] = useState(false);
  const initialSnapshotRef = useRef<string>("");
  const [showUnsavedPrompt, setShowUnsavedPrompt] = useState(false);
  const saveInFlightRef = useRef(false);
  const [editorSessionId, setEditorSessionId] = useState(0);

  useEffect(() => {
    if (!visible) {
      setShowUnsavedPrompt(false);
      saveInFlightRef.current = false;
    } else {
      setEditorSessionId((current) => current + 1);
    }
  }, [visible, note?.id]);

  const { colors: hexColorsList, addColor } = useHexColors();

  const {
    existingAttachments,
    drafts,
    removedAttachmentIds,
    picking,
    error: attachmentError,
    pickFromCamera,
    pickFromLibrary,
    removeDraft,
    markExistingAttachmentForRemoval,
    reset: resetAttachments,
    clearError: clearAttachmentError,
    cancelInFlightPick,
    recoverPendingPickerResults,
  } = useNoteAttachments(note?.attachments ?? [], editorSessionId);

  useEffect(() => {
    if (!visible) {
      cancelInFlightPick();
      return;
    }
    void recoverPendingPickerResults();
  }, [visible, editorSessionId, cancelInFlightPick, recoverPendingPickerResults]);

  useEffect(() => {
    if (visible) {
      setIsColorFormOpen(false);
      if (note) {
        setTitle(note.title);
        setContent(note.content);
        setColor(note.color ?? null);
        setIsPinned(note.isPinned);
        resetAttachments(note.attachments);
      } else {
        setTitle("");
        setContent("");
        setColor(null);
        setIsPinned(false);
        resetAttachments([]);
      }
      initialSnapshotRef.current = JSON.stringify({
        title: note ? note.title : "",
        content: note ? note.content : "",
        color: note ? (note.color ?? null) : null,
        isPinned: note ? note.isPinned : false,
      });
      setValidationError(null);
    }
  }, [visible, note, resetAttachments]);

  const handleSaveCustomColor = (input: HexColorInput) => {
    const created = addColor(input);
    setColor(created.hex);
    return true;
  };

  const hasLegacyColor =
    Boolean(color) &&
    !hexColorsList.some(
      (c) => c.hex.toUpperCase() === color!.toUpperCase() || c.id === color,
    );

  const isDirty = useMemo(() => {
    if (!visible || !initialSnapshotRef.current) return false;
    const currentSnapshot = JSON.stringify({
      title,
      content,
      color,
      isPinned,
    });
    return (
      currentSnapshot !== initialSnapshotRef.current ||
      drafts.length > 0 ||
      removedAttachmentIds.length > 0
    );
  }, [
    visible,
    title,
    content,
    color,
    isPinned,
    drafts.length,
    removedAttachmentIds.length,
  ]);

  const closeEditor = useCallback(() => {
    Keyboard.dismiss();
    onClose();
  }, [onClose]);

  const handleRequestClose = useCallback(() => {
    if (saving || picking) return;
    if (isDirty) {
      setShowUnsavedPrompt(true);
    } else {
      closeEditor();
    }
  }, [closeEditor, isDirty, picking, saving]);

  const handleSave = useCallback(async () => {
    if (saving || picking || saveInFlightRef.current) {
      return;
    }
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setValidationError(t("notesEditor.titleRequired"));
      return;
    }

    saveInFlightRef.current = true;
    try {
      await onSave({
        title: trimmedTitle,
        content,
        color,
        isPinned,
        drafts,
        removedAttachmentIds,
      });
      closeEditor();
    } catch (err) {
      if (
        err instanceof Error &&
        err.message === NOTE_ATTACHMENTS_PRO_REQUIRED
      ) {
        setValidationError(t("notesEditor.attachmentsRequirePro"));
      } else {
        setValidationError(
          err instanceof Error && err.message
            ? err.message
            : t("notesEditor.saveFailed"),
        );
      }
    } finally {
      saveInFlightRef.current = false;
    }
  }, [
    color,
    content,
    drafts,
    isPinned,
    closeEditor,
    onSave,
    picking,
    removedAttachmentIds,
    saving,
    t,
    title,
  ]);

  const handleDelete = async () => {
    if (!note || !onDelete) return;
    try {
      setDeleteConfirmOpen(false);
      await onDelete(note.id);
      closeEditor();
    } catch (err) {
      setValidationError(
        err instanceof Error && err.message
          ? err.message
          : t("notesEditor.deleteFailed"),
      );
    }
  };

  return (
    <>
      <Modal
        animationType="slide"
        hardwareAccelerated
        onRequestClose={handleRequestClose}
        presentationStyle="fullScreen"
        visible={visible}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={[
            styles.container,
            {
              paddingTop: Math.max(insets.top, theme.spacing.sm),
              paddingBottom: Math.max(insets.bottom, theme.spacing.md),
            },
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <Pressable
              accessibilityLabel={t("notesEditor.goBackA11y")}
              accessibilityRole="button"
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              onPress={handleRequestClose}
              style={styles.headerButton}
            >
              <ChevronLeft color={theme.colors.textPrimary} size={24} />
            </Pressable>

            <View style={styles.titleCol}>
              <Text numberOfLines={1} style={styles.headerTitle}>
                {note ? t("notesEditor.editTitle") : t("notesEditor.newTitle")}
              </Text>
            </View>

            <View style={styles.headerRight}>
              {/* Pin Toggle */}
              <WalkthroughTarget id="noteEditorPin">
                <Pressable
                  accessibilityLabel={
                    isPinned
                      ? t("notesEditor.pinNoteSelectedA11y")
                      : t("notesEditor.pinNoteA11y")
                  }
                  accessibilityRole="button"
                  accessibilityState={{ selected: isPinned }}
                  hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                  onPress={() => setIsPinned((prev) => !prev)}
                  style={[styles.pinButton, isPinned && styles.pinButtonActive]}
                >
                  <Pin
                    color={
                      isPinned
                        ? theme.colors.primary
                        : theme.colors.textSecondary
                    }
                    fill={isPinned ? theme.colors.primary : "none"}
                    size={18}
                  />
                </Pressable>
              </WalkthroughTarget>

              {note && onDelete ? (
                <Pressable
                  accessibilityLabel={t("notesEditor.deleteNoteA11y")}
                  accessibilityRole="button"
                  disabled={saving || picking}
                  hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                  onPress={() => setDeleteConfirmOpen(true)}
                  style={[
                    styles.deleteHeaderButton,
                    (saving || picking) && styles.disabledButton,
                  ]}
                >
                  <Trash2 color={theme.colors.danger} size={18} />
                </Pressable>
              ) : null}

              {/* Save Button */}
              <WalkthroughTarget id="noteEditorSave">
                <Pressable
                  accessibilityLabel={t("notesEditor.saveNoteA11y")}
                  accessibilityRole="button"
                  disabled={saving || picking}
                  onPress={handleSave}
                  style={[
                    styles.saveButton,
                    (saving || picking) && styles.disabledButton,
                  ]}
                >
                  {saving ? (
                    <ActivityIndicator
                      color={theme.colors.onPrimary}
                      size="small"
                    />
                  ) : (
                    <>
                      <Check color={theme.colors.onPrimary} size={16} />
                      <Text style={styles.saveButtonText}>
                        {t("notesEditor.saveButton")}
                      </Text>
                    </>
                  )}
                </Pressable>
              </WalkthroughTarget>
            </View>
          </View>

          {/* Editor Body */}
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Color Palette (Placed above Note Title so it's always visible) */}
            <WalkthroughTarget id="noteEditorColor">
              <View style={styles.topPaletteContainer}>
                <HorizontalScrollView
                  contentContainerStyle={styles.paletteScrollContent}
                  keyboardShouldPersistTaps="handled"
                >
                  {/* Default (no accent) */}
                  <Pressable
                    accessibilityLabel={
                      color === null
                        ? t("notesEditor.defaultColorSelectedA11y")
                        : t("notesEditor.defaultColorA11y")
                    }
                    accessibilityRole="button"
                    accessibilityState={{ selected: color === null }}
                    onPress={() => setColor(null)}
                    style={[
                      styles.colorChip,
                      {
                        backgroundColor: theme.colors.surfaceMuted,
                        borderColor:
                          color === null
                            ? theme.colors.textPrimary
                            : "rgba(255,255,255,0.25)",
                        borderWidth: color === null ? 2.5 : 1.5,
                        transform:
                          color === null ? [{ scale: 1.06 }] : undefined,
                      },
                    ]}
                  >
                    {color === null ? (
                      <Check
                        color={theme.colors.textPrimary}
                        size={14}
                        strokeWidth={3}
                      />
                    ) : (
                      <Slash color={theme.colors.textMuted} size={12} />
                    )}
                  </Pressable>

                  {/* Hex colors from hex-colors repository */}
                  {hexColorsList.map((c) => {
                    const isSelected =
                      Boolean(color) &&
                      (color === c.hex ||
                        color === c.id ||
                        color?.toUpperCase() === c.hex.toUpperCase());
                    const light = isLightColor(c.hex);
                    const checkColor = light ? "#0F172A" : "#FFFFFF";

                    return (
                      <Pressable
                        key={c.id}
                        accessibilityLabel={
                          isSelected
                            ? t("notesEditor.accentColorSelectedA11y")
                            : t("notesEditor.colorOptionA11y", {
                                name: c.name,
                                hex: c.hex,
                              })
                        }
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                        onPress={() => setColor(c.hex)}
                        style={[
                          styles.colorChip,
                          {
                            backgroundColor: c.hex,
                            borderColor: isSelected
                              ? theme.colors.textPrimary
                              : "rgba(255,255,255,0.25)",
                            borderWidth: isSelected ? 2.5 : 1.5,
                            transform: isSelected
                              ? [{ scale: 1.06 }]
                              : undefined,
                          },
                        ]}
                      >
                        {isSelected ? (
                          <Check color={checkColor} size={14} strokeWidth={3} />
                        ) : null}
                      </Pressable>
                    );
                  })}

                  {/* Legacy Note Color if not in the hexColorsList */}
                  {hasLegacyColor && color ? (
                    <Pressable
                      accessibilityLabel={t("notesEditor.legacyColorSelectedA11y", {
                        color,
                      })}
                      accessibilityRole="button"
                      accessibilityState={{ selected: true }}
                      onPress={() => setColor(color)}
                      style={[
                        styles.colorChip,
                        {
                          backgroundColor: color,
                          borderColor: theme.colors.textPrimary,
                          borderWidth: 2.5,
                          transform: [{ scale: 1.06 }],
                        },
                      ]}
                    >
                      <Check
                        color={isLightColor(color) ? "#0F172A" : "#FFFFFF"}
                        size={14}
                        strokeWidth={3}
                      />
                    </Pressable>
                  ) : null}

                  {/* Add Custom Color (+) button */}
                  <Pressable
                    accessibilityLabel={t("notesEditor.customColorA11y")}
                    accessibilityRole="button"
                    onPress={() => setIsColorFormOpen(true)}
                    style={({ pressed }) => [
                      styles.addColorChip,
                      pressed && styles.buttonPressed,
                    ]}
                  >
                    <Plus
                      color={theme.colors.primary}
                      size={16}
                      strokeWidth={2.5}
                    />
                  </Pressable>
                </HorizontalScrollView>
              </View>
            </WalkthroughTarget>

            {/* Title Input */}
            <WalkthroughTarget id="noteEditorTitle">
              <TextInput
                accessibilityLabel={t("notesEditor.titleA11y")}
                onChangeText={setTitle}
                placeholder={t("notesEditor.titlePlaceholder")}
                placeholderTextColor={theme.colors.textMuted}
                style={styles.titleInput}
                value={title}
              />
            </WalkthroughTarget>

            {/* Content Input */}
            <WalkthroughTarget id="noteEditorContent">
              <TextInput
                accessibilityLabel={t("notesEditor.contentA11y")}
                multiline
                onChangeText={setContent}
                placeholder={t("notesEditor.contentPlaceholder")}
                placeholderTextColor={theme.colors.textMuted}
                scrollEnabled={false}
                style={styles.contentInput}
                textAlignVertical="top"
                value={content}
              />
            </WalkthroughTarget>

            {/* Photo Attachments Grid */}
            <WalkthroughTarget id="noteEditorAttachments">
              <NoteAttachmentsGrid
                drafts={drafts}
                existingAttachments={existingAttachments}
                onPickCamera={pickFromCamera}
                onPickLibrary={pickFromLibrary}
                onRemoveDraft={removeDraft}
                onRemoveExisting={markExistingAttachmentForRemoval}
                picking={picking}
              />
            </WalkthroughTarget>
          </ScrollView>

          <NoteEditorWalkthroughOverlay
            onNext={walkthrough.nextStep}
            onPrev={walkthrough.prevStep}
            onSkip={walkthrough.skipWalkthrough}
            step={walkthrough.currentStep}
            stepIndex={walkthrough.activeStepIndex}
            targetLayout={walkthrough.activeTargetLayout}
            totalSteps={walkthrough.totalSteps}
            visible={walkthrough.isWalkthroughActive}
          />
        </KeyboardAvoidingView>
      </Modal>

      {/* Delete Confirmation Modal */}
      {deleteConfirmOpen ? (
        <ConfirmModal
          cancelLabel={t("common.cancel")}
          confirmLabel={t("common.delete")}
          message={t("notesEditor.deleteConfirmMessage")}
          onCancel={() => setDeleteConfirmOpen(false)}
          onConfirm={handleDelete}
          title={t("notesEditor.deleteConfirmTitle")}
          variant="destructive"
          visible={deleteConfirmOpen}
        />
      ) : null}

      {/* Validation / Error Notification Modal */}
      {Boolean(validationError || attachmentError) ? (
        <NotificationModal
          message={validationError ?? attachmentError ?? ""}
          onClose={() => {
            setValidationError(null);
            clearAttachmentError();
          }}
          title={t("notesEditor.noticeTitle")}
          variant="error"
          visible={Boolean(validationError || attachmentError)}
        />
      ) : null}

      {isColorFormOpen ? (
        <HexColorFormModal
          initialColor={null}
          onClose={() => setIsColorFormOpen(false)}
          onSave={handleSaveCustomColor}
          visible={isColorFormOpen}
        />
      ) : null}

      {showUnsavedPrompt ? (
        <UnsavedChangesModal
          visible={showUnsavedPrompt}
          pending={saving}
          onSave={() => {
            setShowUnsavedPrompt(false);
            void handleSave();
          }}
          onDiscard={() => {
            setShowUnsavedPrompt(false);
            closeEditor();
          }}
          onKeepEditing={() => {
            setShowUnsavedPrompt(false);
          }}
        />
      ) : null}
    </>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    container: {
      backgroundColor: theme.colors.background,
      flex: 1,
    },
    header: {
      alignItems: "center",
      borderBottomColor: theme.colors.border,
      borderBottomWidth: 1,
      flexDirection: "row",
      gap: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    headerButton: {
      alignItems: "center",
      height: 44,
      justifyContent: "center",
      width: 44,
    },
    titleCol: {
      alignItems: "center",
      flex: 1,
      flexDirection: "row",
      justifyContent: "flex-start",
      marginLeft: theme.spacing.xs,
      minWidth: 0,
    },
    headerTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.lg,
      fontWeight: theme.typography.fontWeight.bold,
      textAlign: "left",
    },
    headerRight: {
      alignItems: "center",
      flexDirection: "row",
      flexShrink: 0,
      gap: theme.spacing.xs,
    },
    pinButton: {
      alignItems: "center",
      borderRadius: theme.borderRadius.round,
      height: 44,
      justifyContent: "center",
      width: 44,
    },
    pinButtonActive: {
      backgroundColor: theme.colors.surfaceMuted,
    },
    deleteHeaderButton: {
      alignItems: "center",
      backgroundColor: `${theme.colors.danger}18`,
      borderColor: `${theme.colors.danger}40`,
      borderRadius: theme.borderRadius.round,
      borderWidth: 1,
      height: 44,
      justifyContent: "center",
      width: 44,
    },
    saveButton: {
      alignItems: "center",
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.medium,
      flexDirection: "row",
      gap: 4,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: 7,
    },
    saveButtonText: {
      color: theme.colors.onPrimary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.bold,
    },
    disabledButton: {
      opacity: 0.6,
    },
    scrollContent: {
      gap: theme.spacing.md,
      padding: theme.spacing.lg,
    },
    buttonPressed: {
      opacity: 0.7,
    },
    topPaletteContainer: {
      paddingBottom: theme.spacing.xs,
    },
    paletteScrollContent: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.sm,
      paddingVertical: 2,
    },
    colorPalette: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
    },
    colorChip: {
      alignItems: "center",
      borderRadius: theme.borderRadius.round,
      height: 34,
      justifyContent: "center",
      width: 34,
    },
    addColorChip: {
      alignItems: "center",
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.round,
      borderStyle: "dashed",
      borderWidth: 1.5,
      height: 34,
      justifyContent: "center",
      width: 34,
    },
    addColorChipPressed: {
      opacity: 0.7,
    },
    titleInput: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.xl,
      fontWeight: theme.typography.fontWeight.bold,
      paddingVertical: theme.spacing.xs,
    },
    contentInput: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.md,
      lineHeight: 24,
      minHeight: 180,
      paddingVertical: theme.spacing.xs,
    },
  });
}
