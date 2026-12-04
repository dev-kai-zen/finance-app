import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import {
  ArrowUpDown,
  Check,
  LayoutGrid,
  List,
  Search,
  X,
} from "lucide-react-native";

import { ActionBottomSheet } from "@/components";
import { useLocalization } from "@/infrastructure/localization";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import type { AppTheme } from "@/constants/theme";
import type { NoteSortOption, NoteViewMode } from "../types/note.types";

export interface NoteSortFilterBarProps {
  search: string;
  onSearchChange: (text: string) => void;
  viewMode: NoteViewMode;
  onViewModeChange: (mode: NoteViewMode) => void;
  sortBy: NoteSortOption;
  onSortByChange: (sort: NoteSortOption) => void;
  searchRef?: React.Ref<View>;
  viewModeRef?: React.Ref<View>;
  sortFilterRef?: React.Ref<View>;
}

export function NoteSortFilterBar({
  search,
  onSearchChange,
  viewMode,
  onViewModeChange,
  sortBy,
  onSortByChange,
  searchRef,
  viewModeRef,
  sortFilterRef,
}: NoteSortFilterBarProps) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const [sortSheetOpen, setSortSheetOpen] = useState(false);

  const sortOptions = useMemo(
    () =>
      [
        { id: "last_modified_desc" as const, labelKey: "notesSort.sortModifiedNewest" as const },
        { id: "last_modified_asc" as const, labelKey: "notesSort.sortModifiedOldest" as const },
        { id: "title_asc" as const, labelKey: "notesSort.sortTitleAsc" as const },
        { id: "title_desc" as const, labelKey: "notesSort.sortTitleDesc" as const },
      ].map((option) => ({
        id: option.id,
        label: t(option.labelKey),
      })),
    [t],
  );

  const currentSortLabel =
    sortBy === "title_asc" || sortBy === "title_desc"
      ? t("notesSort.chipTitle")
      : t("notesSort.chipModified");

  return (
    <View style={styles.container}>
      {/* Search Input */}
      <View
        collapsable={false}
        ref={searchRef}
        style={styles.searchContainer}
      >
        <Search color={theme.colors.textMuted} size={16} />
        <TextInput
          accessibilityLabel={t("notesSort.searchA11y")}
          clearButtonMode="while-editing"
          onChangeText={onSearchChange}
          placeholder={t("notesSort.searchPlaceholder")}
          placeholderTextColor={theme.colors.textMuted}
          style={styles.searchInput}
          value={search}
        />
        {search.length > 0 ? (
          <Pressable
            accessibilityLabel={t("notesSort.clearSearchA11y")}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            onPress={() => onSearchChange("")}
          >
            <X color={theme.colors.textMuted} size={16} />
          </Pressable>
        ) : null}
      </View>

      {/* Action Controls: View Switch + Sort Trigger */}
      <View style={styles.controlsRow}>
        {/* View Mode Toggle */}
        <View
          collapsable={false}
          ref={viewModeRef}
          style={styles.segmentedControl}
        >
          <Pressable
            accessibilityLabel={
              viewMode === "tiles"
                ? t("notesSort.tilesViewSelectedA11y")
                : t("notesSort.tilesViewA11y")
            }
            accessibilityRole="button"
            accessibilityState={{ selected: viewMode === "tiles" }}
            hitSlop={{ top: 6, bottom: 6, left: 2, right: 2 }}
            onPress={() => onViewModeChange("tiles")}
            style={[
              styles.segmentButton,
              viewMode === "tiles" && styles.segmentButtonActive,
            ]}
          >
            <LayoutGrid
              color={
                viewMode === "tiles"
                  ? theme.colors.primary
                  : theme.colors.textMuted
              }
              size={17}
            />
          </Pressable>
          <Pressable
            accessibilityLabel={
              viewMode === "table"
                ? t("notesSort.tableViewSelectedA11y")
                : t("notesSort.tableViewA11y")
            }
            accessibilityRole="button"
            accessibilityState={{ selected: viewMode === "table" }}
            hitSlop={{ top: 6, bottom: 6, left: 2, right: 2 }}
            onPress={() => onViewModeChange("table")}
            style={[
              styles.segmentButton,
              viewMode === "table" && styles.segmentButtonActive,
            ]}
          >
            <List
              color={
                viewMode === "table"
                  ? theme.colors.primary
                  : theme.colors.textMuted
              }
              size={17}
            />
          </Pressable>
        </View>

        {/* Sort Button */}
        <View collapsable={false} ref={sortFilterRef}>
          <Pressable
            accessibilityLabel={t("notesSort.sortOptionsA11y")}
            accessibilityRole="button"
            onPress={() => setSortSheetOpen(true)}
            style={styles.sortButton}
          >
            <ArrowUpDown color={theme.colors.textSecondary} size={15} />
            <Text style={styles.sortButtonText}>{currentSortLabel}</Text>
          </Pressable>
        </View>
      </View>

      {/* Sort selection action bottom sheet */}
      <ActionBottomSheet
        items={sortOptions.map((opt) => ({
          id: opt.id,
          label: opt.label,
          icon:
            sortBy === opt.id ? (
              <Check color={theme.colors.primary} size={18} />
            ) : (
              <View style={{ width: 18 }} />
            ),
          onPress: () => {
            onSortByChange(opt.id);
            setSortSheetOpen(false);
          },
          selected: sortBy === opt.id,
        }))}
        onClose={() => setSortSheetOpen(false)}
        title={t("notesSort.sortSheetTitle")}
        visible={sortSheetOpen}
      />
    </View>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    container: {
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.md,
    },
    searchContainer: {
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flexDirection: "row",
      gap: theme.spacing.xs,
      minHeight: 42,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
    },
    searchInput: {
      color: theme.colors.textPrimary,
      flex: 1,
      fontSize: theme.typography.fontSize.sm,
      minHeight: 28,
      paddingVertical: 0,
    },
    controlsRow: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      justifyContent: "space-between",
    },
    segmentedControl: {
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.medium,
      flexDirection: "row",
      padding: 2,
    },
    segmentButton: {
      alignItems: "center",
      borderRadius: theme.borderRadius.medium - 2,
      height: 36,
      justifyContent: "center",
      width: 44,
    },
    segmentButtonActive: {
      backgroundColor: theme.colors.surface,
      elevation: 1,
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 1,
    },
    sortButton: {
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flexDirection: "row",
      gap: 6,
      height: 34,
      paddingHorizontal: theme.spacing.md,
    },
    sortButtonText: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
    },
  });
}
