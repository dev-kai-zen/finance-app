import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Image } from "expo-image";
import {
  Camera,
  Crown,
  Image as ImageIcon,
  Plus,
  Trash2,
} from "lucide-react-native";
import { ActionBottomSheet, HorizontalScrollView } from "@/components";
import { ProFeatureModal, useProStatus } from "@/modules/pro";
import { useLocalization } from "@/infrastructure/localization";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import type { AppTheme } from "@/constants/theme";
import type { NoteAttachment, NoteAttachmentDraft } from "../types/note.types";
import { NoteImageViewerModal } from "./note-image-viewer-modal";

export interface NoteAttachmentsGridProps {
  existingAttachments: NoteAttachment[];
  drafts: NoteAttachmentDraft[];
  picking?: boolean;
  onPickCamera: () => void;
  onPickLibrary: () => void;
  onRemoveDraft: (index: number) => void;
  onRemoveExisting: (attachmentId: string) => void;
}

export function NoteAttachmentsGrid({
  existingAttachments,
  drafts,
  picking = false,
  onPickCamera,
  onPickLibrary,
  onRemoveDraft,
  onRemoveExisting,
}: NoteAttachmentsGridProps) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const { isPro } = useProStatus();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [proModalVisible, setProModalVisible] = useState(false);
  const [activeViewer, setActiveViewer] = useState<{
    uri: string;
    name: string;
    onDelete?: () => void;
  } | null>(null);
  const pickDelayRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (pickDelayRef.current) {
        clearTimeout(pickDelayRef.current);
        pickDelayRef.current = null;
      }
    },
    [],
  );

  const totalCount = existingAttachments.length + drafts.length;

  const clearPickDelay = () => {
    if (pickDelayRef.current) {
      clearTimeout(pickDelayRef.current);
      pickDelayRef.current = null;
    }
  };

  const schedulePick = (pick: () => void) => {
    clearPickDelay();
    setSheetOpen(false);
    pickDelayRef.current = setTimeout(() => {
      pickDelayRef.current = null;
      pick();
    }, 200);
  };

  const handleOpenPickSheet = () => {
    if (picking) {
      return;
    }
    if (!isPro) {
      setProModalVisible(true);
      return;
    }
    setSheetOpen(true);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.label}>{t("notesAttachments.sectionTitle")}</Text>
          {!isPro && (
            <View style={styles.proChip}>
              <Crown color="#D97706" size={10} />
              <Text style={styles.proChipText}>{t("notesAttachments.proBadge")}</Text>
            </View>
          )}
          {totalCount > 0 ? (
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{totalCount}</Text>
            </View>
          ) : null}
        </View>

        <Pressable
          accessibilityLabel={t("notesAttachments.addPhotosA11y")}
          accessibilityRole="button"
          disabled={picking}
          onPress={handleOpenPickSheet}
          style={styles.addButton}
        >
          {picking ? (
            <ActivityIndicator color={theme.colors.primary} size="small" />
          ) : (
            <>
              <Plus color={theme.colors.primary} size={16} />
              <Text style={styles.addButtonText}>
                {t("notesAttachments.addPhotoButton")}
              </Text>
            </>
          )}
        </Pressable>
      </View>

      {totalCount === 0 ? (
        <Pressable
          accessibilityLabel={t("notesAttachments.addEmptyA11y")}
          accessibilityRole="button"
          disabled={picking}
          onPress={handleOpenPickSheet}
          style={[styles.emptyContainer, picking && styles.disabledPickTarget]}
        >
          <ImageIcon color={theme.colors.textMuted} size={28} />
          <Text style={styles.emptyText}>
            {t("notesAttachments.emptyHint")}
          </Text>
        </Pressable>
      ) : (
        <HorizontalScrollView contentContainerStyle={styles.scrollList}>
          {/* Existing attachments */}
          {existingAttachments.map((attachment) => (
            <View key={attachment.id} style={styles.thumbnailWrapper}>
              <Pressable
                accessibilityLabel={t("notesAttachments.viewPhotoA11y", {
                  name: attachment.originalName,
                })}
                onPress={() =>
                  setActiveViewer({
                    uri: attachment.uri ?? "",
                    name: attachment.originalName,
                    onDelete: () => {
                      onRemoveExisting(attachment.id);
                      setActiveViewer(null);
                    },
                  })
                }
                style={styles.thumbnailPressable}
              >
                <Image
                  contentFit="cover"
                  source={{ uri: attachment.uri }}
                  style={styles.thumbnailImage}
                />
              </Pressable>
              <Pressable
                accessibilityLabel={t("notesAttachments.removePhotoA11y")}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                onPress={() => onRemoveExisting(attachment.id)}
                style={styles.removeBadge}
              >
                <Trash2 color="#ffffff" size={13} />
              </Pressable>
            </View>
          ))}

          {/* Draft attachments */}
          {drafts.map((draft, idx) => (
            <View key={`${draft.uri}-${idx}`} style={styles.thumbnailWrapper}>
              <Pressable
                accessibilityLabel={t("notesAttachments.viewPhotoA11y", {
                  name: draft.name,
                })}
                onPress={() =>
                  setActiveViewer({
                    uri: draft.uri,
                    name: draft.name,
                    onDelete: () => {
                      onRemoveDraft(idx);
                      setActiveViewer(null);
                    },
                  })
                }
                style={styles.thumbnailPressable}
              >
                <Image
                  contentFit="cover"
                  source={{ uri: draft.uri }}
                  style={styles.thumbnailImage}
                />
              </Pressable>
              <Pressable
                accessibilityLabel={t("notesAttachments.removePhotoA11y")}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                onPress={() => onRemoveDraft(idx)}
                style={styles.removeBadge}
              >
                <Trash2 color="#ffffff" size={13} />
              </Pressable>
            </View>
          ))}
        </HorizontalScrollView>
      )}

      {/* Action bottom sheet for Camera / Gallery */}
      {sheetOpen ? (
        <ActionBottomSheet
          items={[
            {
              id: "camera",
              label: t("notesAttachments.takePhoto"),
              icon: <Camera color={theme.colors.primary} size={20} />,
              onPress: () => {
                schedulePick(onPickCamera);
              },
            },
            {
              id: "library",
              label: t("notesAttachments.chooseFromLibrary"),
              icon: <ImageIcon color={theme.colors.primary} size={20} />,
              onPress: () => {
                schedulePick(onPickLibrary);
              },
            },
          ]}
          onClose={() => {
            clearPickDelay();
            setSheetOpen(false);
          }}
          title={t("notesAttachments.sheetTitle")}
          visible={sheetOpen}
        />
      ) : null}

      {/* Image viewer modal */}
      {Boolean(activeViewer) ? (
        <NoteImageViewerModal
          imageName={activeViewer?.name}
          imageUri={activeViewer?.uri ?? null}
          onClose={() => setActiveViewer(null)}
          onDelete={activeViewer?.onDelete}
          visible={Boolean(activeViewer)}
        />
      ) : null}

      {proModalVisible ? (
        <ProFeatureModal
          featureDescription={t("pro.locked.receiptsDesc")}
          featureTitle={t("pro.locked.receiptsTitle")}
          onClose={() => setProModalVisible(false)}
          visible={proModalVisible}
        />
      ) : null}
    </View>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    container: {
      gap: theme.spacing.sm,
      marginTop: theme.spacing.md,
    },
    header: {
      alignItems: "flex-start",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      justifyContent: "space-between",
    },
    titleRow: {
      alignItems: "center",
      flex: 1,
      flexDirection: "row",
      flexShrink: 1,
      flexWrap: "wrap",
      gap: theme.spacing.xs,
      minWidth: 0,
    },
    proChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 3,
      paddingHorizontal: 5,
      paddingVertical: 1.5,
      borderRadius: 4,
      backgroundColor: "rgba(217, 119, 6, 0.15)",
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: "rgba(217, 119, 6, 0.4)",
    },
    proChipText: {
      fontSize: 9,
      fontWeight: "800",
      color: "#D97706",
      letterSpacing: 0.4,
    },
    label: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    countBadge: {
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.round,
      paddingHorizontal: 6,
      paddingVertical: 1,
    },
    countText: {
      color: theme.colors.textPrimary,
      fontSize: 10,
      fontWeight: theme.typography.fontWeight.bold,
    },
    addButton: {
      alignItems: "center",
      flexDirection: "row",
      flexShrink: 0,
      gap: 4,
      paddingHorizontal: theme.spacing.xs,
      paddingVertical: 4,
    },
    addButtonText: {
      color: theme.colors.primary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    emptyContainer: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderStyle: "dashed",
      borderWidth: 1.5,
      gap: theme.spacing.xs,
      justifyContent: "center",
      paddingVertical: theme.spacing.lg,
    },
    emptyText: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      textAlign: "center",
    },
    disabledPickTarget: {
      opacity: 0.6,
    },
    scrollList: {
      flexDirection: "row",
      gap: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
    },
    thumbnailWrapper: {
      borderRadius: theme.borderRadius.medium,
      height: 80,
      position: "relative",
      width: 80,
    },
    thumbnailPressable: {
      borderRadius: theme.borderRadius.medium,
      flex: 1,
      overflow: "hidden",
    },
    thumbnailImage: {
      height: "100%",
      width: "100%",
    },
    removeBadge: {
      alignItems: "center",
      backgroundColor: theme.colors.danger,
      borderRadius: theme.borderRadius.round,
      elevation: 2,
      height: 22,
      justifyContent: "center",
      position: "absolute",
      right: -4,
      top: -4,
      width: 22,
    },
  });
}
