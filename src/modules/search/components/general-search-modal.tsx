import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import {
  Keyboard,
  Modal,
  Platform,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  AlertCircle,
  Archive,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  Calendar,
  ChevronRight,
  CircleDollarSign,
  Cloud,
  CreditCard,
  Crown,
  Database,
  Download,
  FileText,
  HardDrive,
  Heart,
  History,
  Languages,
  LayoutGrid,
  Palette,
  PieChart,
  Plus,
  Receipt,
  Repeat,
  RotateCcw,
  Search,
  SearchX,
  Settings,
  ShieldCheck,
  Smile,
  Smartphone,
  Sparkles,
  Tags,
  Target,
  Trash2,
  Vibrate,
  Volume2,
  Wallet,
  X,
} from "lucide-react-native";
import { PageLoadingState } from "@/components/page-container";
import { isTabletOrDesktop } from "@/constants/layout";
import type { AppTheme } from "@/constants/theme";
import { useRegisterActiveModal } from "@/hooks";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";
import { useSearch } from "../context/search-context";
import { useGeneralSearch } from "../hooks/use-general-search";
import type {
  SearchResultItem,
  SearchResultSection,
} from "../types/search.types";

function renderSearchIcon(name: string, color: string, size = 18) {
  switch (name) {
    case "arrow-down-left":
      return <ArrowDownLeft color={color} size={size} />;
    case "arrow-up-right":
      return <ArrowUpRight color={color} size={size} />;
    case "arrow-left-right":
      return <ArrowLeftRight color={color} size={size} />;
    case "wallet":
      return <Wallet color={color} size={size} />;
    case "receipt":
      return <Receipt color={color} size={size} />;
    case "calendar":
      return <Calendar color={color} size={size} />;
    case "credit-card":
      return <CreditCard color={color} size={size} />;
    case "tags":
      return <Tags color={color} size={size} />;
    case "pie-chart":
      return <PieChart color={color} size={size} />;
    case "target":
      return <Target color={color} size={size} />;
    case "bar-chart-3":
      return <BarChart3 color={color} size={size} />;
    case "file-text":
      return <FileText color={color} size={size} />;
    case "settings":
      return <Settings color={color} size={size} />;
    case "shield-check":
      return <ShieldCheck color={color} size={size} />;
    case "palette":
      return <Palette color={color} size={size} />;
    case "circle-dollar-sign":
      return <CircleDollarSign color={color} size={size} />;
    case "languages":
      return <Languages color={color} size={size} />;
    case "bell":
      return <Bell color={color} size={size} />;
    case "hard-drive":
      return <HardDrive color={color} size={size} />;
    case "cloud":
      return <Cloud color={color} size={size} />;
    case "sparkles":
      return <Sparkles color={color} size={size} />;
    case "history":
      return <History color={color} size={size} />;
    case "crown":
      return <Crown color={color} size={size} />;
    case "rotate-ccw":
      return <RotateCcw color={color} size={size} />;
    case "trash-2":
      return <Trash2 color={color} size={size} />;
    case "smile":
      return <Smile color={color} size={size} />;
    case "search":
      return <Search color={color} size={size} />;
    case "heart":
      return <Heart color={color} size={size} />;
    case "database":
      return <Database color={color} size={size} />;
    case "download":
      return <Download color={color} size={size} />;
    case "archive":
      return <Archive color={color} size={size} />;
    case "repeat":
      return <Repeat color={color} size={size} />;
    case "smartphone":
      return <Smartphone color={color} size={size} />;
    case "layout-grid":
      return <LayoutGrid color={color} size={size} />;
    case "vibrate":
      return <Vibrate color={color} size={size} />;
    case "volume-2":
      return <Volume2 color={color} size={size} />;
    default:
      return <Plus color={color} size={size} />;
  }
}

type SearchStyles = ReturnType<typeof createStyles>;

interface SearchResultRowProps {
  chevronColor: string;
  iconColor: string;
  isGuide: boolean;
  item: SearchResultItem;
  onSelect: (item: SearchResultItem) => void;
  styles: SearchStyles;
}

const SearchResultRow = memo(function SearchResultRow({
  chevronColor,
  iconColor,
  isGuide,
  item,
  onSelect,
  styles,
}: SearchResultRowProps) {
  const handlePress = useCallback(() => {
    onSelect(item);
  }, [item, onSelect]);

  const normalizedDescription = item.description?.trim() ?? "";
  const showDescription =
    Boolean(normalizedDescription) && normalizedDescription !== item.badge;
  const spokenDescription = (
    item.accessibilityDescription ?? normalizedDescription
  ).trim();
  const accessibilityLabel =
    spokenDescription && spokenDescription !== item.title
      ? `${item.title}, ${spokenDescription}`
      : item.badge
        ? `${item.title}, ${item.badge}`
        : item.title;

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      onPress={handlePress}
      style={({ pressed }) => [
        styles.resultRow,
        pressed && styles.resultRowPressed,
      ]}
    >
      <View
        style={[
          styles.iconWrapper,
          { backgroundColor: iconColor + "1A" },
        ]}
      >
        {renderSearchIcon(item.iconName, iconColor, 18)}
      </View>

      <View style={styles.rowContent}>
        <View style={styles.titleRow}>
          <Text numberOfLines={2} style={styles.itemTitle}>
            {item.title}
          </Text>
          {item.badge ? (
            <View
              style={[
                styles.badgeChip,
                isGuide && styles.badgeChipGuide,
              ]}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.badgeText,
                  isGuide && styles.badgeTextGuide,
                ]}
              >
                {item.badge}
              </Text>
            </View>
          ) : null}
        </View>
        {showDescription ? (
          <Text
            ellipsizeMode="tail"
            numberOfLines={2}
            style={styles.itemDescription}
          >
            {normalizedDescription}
          </Text>
        ) : null}
      </View>

      <ChevronRight color={chevronColor} size={16} />
    </Pressable>
  );
});

export const GeneralSearchModal = memo(function GeneralSearchModal() {
  const { isSearchOpen, closeSearch } = useSearch();
  useRegisterActiveModal(isSearchOpen);
  const pendingNavTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelPendingNavigation = useCallback(() => {
    if (pendingNavTimerRef.current !== null) {
      clearTimeout(pendingNavTimerRef.current);
      pendingNavTimerRef.current = null;
    }
  }, []);

  const scheduleNavigation = useCallback(
    (navigateFn: () => void) => {
      cancelPendingNavigation();
      pendingNavTimerRef.current = setTimeout(() => {
        pendingNavTimerRef.current = null;
        navigateFn();
      }, 50);
    },
    [cancelPendingNavigation],
  );

  useEffect(() => {
    if (isSearchOpen) {
      cancelPendingNavigation();
    }
  }, [isSearchOpen, cancelPendingNavigation]);

  useEffect(() => {
    return () => {
      cancelPendingNavigation();
    };
  }, [cancelPendingNavigation]);

  if (!isSearchOpen) {
    return null;
  }

  return (
    <GeneralSearchModalContent
      cancelPendingNavigation={cancelPendingNavigation}
      closeSearch={closeSearch}
      scheduleNavigation={scheduleNavigation}
    />
  );
});

function GeneralSearchModalContent({
  cancelPendingNavigation,
  closeSearch,
  scheduleNavigation,
}: {
  cancelPendingNavigation: () => void;
  closeSearch: () => void;
  scheduleNavigation: (navigateFn: () => void) => void;
}) {
  const router = useRouter();
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isDesktop = isTabletOrDesktop(width);
  const { t } = useLocalization();

  const [searchQuery, setSearchQuery] = useState("");
  const hasSelectedRef = useRef(false);
  const { sections, hasQuery, loading, error, failedSections, retry } =
    useGeneralSearch(searchQuery, true);

  const handleClose = useCallback(() => {
    cancelPendingNavigation();
    Keyboard.dismiss();
    setSearchQuery("");
    closeSearch();
  }, [cancelPendingNavigation, closeSearch]);

  const handleSelectItem = useCallback(
    (item: SearchResultItem) => {
      if (hasSelectedRef.current) return;
      hasSelectedRef.current = true;
      Keyboard.dismiss();
      setSearchQuery("");
      closeSearch();
      // Allow modal dismiss animation before navigating
      scheduleNavigation(() => {
        router.navigate(item.route as any);
      });
    },
    [closeSearch, router, scheduleNavigation],
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: SearchResultSection }) => (
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionHeaderText}>{section.title}</Text>
      </View>
    ),
    [styles],
  );

  const renderItem = useCallback(
    ({ item }: { item: SearchResultItem }) => {
      const iconColor = item.iconColor || theme.colors.primary;
      const isGuide = Boolean(item.openModal && item.category === "setting");

      return (
        <SearchResultRow
          chevronColor={theme.colors.textMuted}
          iconColor={iconColor}
          isGuide={isGuide}
          item={item}
          onSelect={handleSelectItem}
          styles={styles}
        />
      );
    },
    [handleSelectItem, styles, theme.colors.primary, theme.colors.textMuted],
  );

  return (
    <Modal
      animationType={isDesktop ? "fade" : "slide"}
      hardwareAccelerated
      onRequestClose={handleClose}
      statusBarTranslucent
      transparent
      visible
    >
      <View style={styles.modalBackdrop}>
        {/* Background tap to dismiss */}
        <Pressable
          accessibilityLabel={t("common.close")}
          onPress={handleClose}
          style={styles.backdropTouchTarget}
        />

        {/* Modal Window Container */}
        <View
          style={[
            styles.modalCard,
            isDesktop ? styles.desktopCard : styles.mobileCard,
            !isDesktop && {
              paddingTop: Math.max(insets.top, 12),
              paddingBottom: Math.max(insets.bottom, 12),
            },
          ]}
        >
          {/* Header Search Box */}
          <View style={styles.searchBarContainer}>
            <View style={styles.searchInputGroup}>
              <View style={styles.searchIconContainer}>
                <Search color={theme.colors.primary} size={20} />
              </View>
              <TextInput
                accessibilityLabel={t("search.searchPlaceholder")}
                autoCapitalize="none"
                autoCorrect={false}
                autoFocus
                clearButtonMode="while-editing"
                multiline={false}
                numberOfLines={1}
                onChangeText={setSearchQuery}
                placeholder={t("search.searchPlaceholder")}
                placeholderTextColor={theme.colors.textMuted}
                returnKeyType="search"
                style={styles.searchInput}
                value={searchQuery}
              />
              {searchQuery.length > 0 ? (
                <Pressable
                  accessibilityLabel={t("search.clearSearch")}
                  accessibilityRole="button"
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  onPress={() => setSearchQuery("")}
                  style={({ pressed }) => [
                    styles.clearButton,
                    pressed && styles.clearButtonPressed,
                  ]}
                >
                  <X color={theme.colors.textMuted} size={16} />
                </Pressable>
              ) : null}
            </View>

            <Pressable
              accessibilityLabel={t("common.cancel")}
              accessibilityRole="button"
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              onPress={handleClose}
              style={({ pressed }) => [
                styles.cancelButton,
                pressed && styles.cancelButtonPressed,
              ]}
            >
              <Text numberOfLines={1} style={styles.cancelButtonText}>
                {t("common.cancel")}
              </Text>
            </Pressable>
          </View>

          {/* Results List */}
          <SectionList
            contentContainerStyle={styles.listContent}
            initialNumToRender={12}
            keyboardDismissMode="on-drag"
            keyboardShouldPersistTaps="handled"
            keyExtractor={(item) => item.id}
            ListHeaderComponent={
              !loading && hasQuery && error && sections.length > 0 ? (
                <View accessibilityRole="alert" style={styles.partialErrorBanner}>
                  <View style={styles.partialErrorBody}>
                    <AlertCircle color={theme.colors.danger} size={18} />
                    <View style={styles.partialErrorCopy}>
                      <Text style={styles.partialErrorTitle}>
                        {t("search.partialErrorTitle")}
                      </Text>
                      {failedSections.length > 0 ? (
                        <Text style={styles.partialErrorSubtitle}>
                          {t("search.partialErrorSections", {
                            sections: failedSections.join(", "),
                          })}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                  <Pressable
                    accessibilityLabel={t("common.retry")}
                    accessibilityRole="button"
                    onPress={retry}
                    style={({ pressed }) => [
                      styles.retryButtonSmall,
                      pressed && styles.retryButtonPressed,
                    ]}
                  >
                    <RotateCcw color={theme.colors.primary} size={14} />
                    <Text style={styles.retryButtonSmallText}>
                      {t("common.retry")}
                    </Text>
                  </Pressable>
                </View>
              ) : null
            }
            ListEmptyComponent={
              sections.length > 0 ? null : loading ? (
                <PageLoadingState variant="list" />
              ) : hasQuery && error ? (
                <View accessibilityRole="alert" style={styles.emptyContainer}>
                  <View style={styles.errorIconCircle}>
                    <AlertCircle color={theme.colors.danger} size={32} />
                  </View>
                  <Text style={styles.emptyTitle}>
                    {t("search.errorTitle")}
                  </Text>
                  <Text style={styles.emptySubtitle}>
                    {failedSections.length > 0
                      ? t("search.partialErrorSections", {
                          sections: failedSections.join(", "),
                        })
                      : error}
                  </Text>
                  <Pressable
                    accessibilityLabel={t("common.retry")}
                    accessibilityRole="button"
                    onPress={retry}
                    style={({ pressed }) => [
                      styles.retryButton,
                      pressed && styles.retryButtonPressed,
                    ]}
                  >
                    <RotateCcw color={theme.colors.onPrimary} size={16} />
                    <Text style={styles.retryButtonText}>
                      {t("common.retry")}
                    </Text>
                  </Pressable>
                </View>
              ) : hasQuery ? (
                <View style={styles.emptyContainer}>
                  <View style={styles.emptyIconCircle}>
                    <SearchX color={theme.colors.textMuted} size={32} />
                  </View>
                  <Text style={styles.emptyTitle}>
                    {t("search.noResultsTitle")}
                  </Text>
                  <Text style={styles.emptySubtitle}>
                    {t("search.noResultsSubtitle")}
                  </Text>
                </View>
              ) : null
            }
            maxToRenderPerBatch={10}
            renderItem={renderItem}
            renderSectionHeader={renderSectionHeader}
            sections={sections}
            showsVerticalScrollIndicator={false}
            stickySectionHeadersEnabled={false}
            style={styles.resultsList}
          />
        </View>
      </View>
    </Modal>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    modalBackdrop: {
      backgroundColor: "rgba(0, 0, 0, 0.65)",
      flex: 1,
      justifyContent: "flex-start",
    },
    backdropTouchTarget: {
      ...StyleSheet.absoluteFill,
    },
    modalCard: {
      backgroundColor: theme.colors.background,
      overflow: "hidden",
    },
    desktopCard: {
      alignSelf: "center",
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      marginTop: 80,
      maxHeight: 640,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.3,
      shadowRadius: 24,
      width: 580,
    },
    mobileCard: {
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0,
      borderTopLeftRadius: theme.borderRadius.large,
      borderTopRightRadius: theme.borderRadius.large,
      flex: 1,
      marginTop: Platform.OS === "android" ? 0 : 4,
    },
    searchBarContainer: {
      alignItems: "center",
      borderBottomColor: theme.colors.border,
      borderBottomWidth: 1,
      columnGap: theme.spacing.xs,
      flexDirection: "row",
      flexWrap: "wrap",
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      rowGap: theme.spacing.xs,
    },
    searchInputGroup: {
      alignItems: "center",
      flex: 1,
      flexDirection: "row",
      minWidth: 160,
    },
    searchIconContainer: {
      alignItems: "center",
      justifyContent: "center",
      paddingLeft: theme.spacing.xs,
      paddingRight: theme.spacing.xs,
    },
    searchInput: {
      color: theme.colors.textPrimary,
      flex: 1,
      fontSize: 16,
      minHeight: 44,
      minWidth: 0,
      paddingHorizontal: theme.spacing.xs,
      paddingVertical: 8,
    },
    clearButton: {
      alignItems: "center",
      borderRadius: theme.borderRadius.round,
      flexShrink: 0,
      height: 28,
      justifyContent: "center",
      marginLeft: theme.spacing.xs,
      width: 28,
    },
    clearButtonPressed: {
      backgroundColor: theme.colors.surfaceMuted,
    },
    cancelButton: {
      alignItems: "center",
      borderRadius: theme.borderRadius.small,
      flexShrink: 0,
      justifyContent: "center",
      minHeight: 44,
      minWidth: 44,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 8,
    },
    cancelButtonPressed: {
      opacity: 0.7,
    },
    cancelButtonText: {
      color: theme.colors.primary,
      fontSize: 14,
      fontWeight: "600",
    },
    resultsList: {
      flex: 1,
    },
    listContent: {
      paddingBottom: theme.spacing.xl,
      paddingTop: theme.spacing.xs,
    },
    sectionHeader: {
      paddingBottom: theme.spacing.xs,
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.md,
    },
    sectionHeaderText: {
      color: theme.colors.textMuted,
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 0.6,
      textTransform: "uppercase",
    },
    resultRow: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.md,
      minHeight: 52,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: 10,
    },
    resultRowPressed: {
      backgroundColor: theme.colors.surfaceMuted,
    },
    iconWrapper: {
      alignItems: "center",
      borderRadius: 8,
      height: 36,
      justifyContent: "center",
      width: 36,
    },
    rowContent: {
      flex: 1,
      gap: 2,
      justifyContent: "center",
      minWidth: 0,
    },
    titleRow: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.xs,
    },
    itemTitle: {
      color: theme.colors.textPrimary,
      flexShrink: 1,
      fontSize: 15,
      fontWeight: "600",
      letterSpacing: -0.1,
    },
    itemDescription: {
      color: theme.colors.textSecondary,
      fontSize: 13,
      lineHeight: 18,
    },
    badgeChip: {
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.small,
      flexShrink: 1,
      maxWidth: "100%",
      paddingHorizontal: 6,
      paddingVertical: 2,
    },
    badgeChipGuide: {
      backgroundColor: theme.colors.primary + "18",
    },
    badgeText: {
      color: theme.colors.textSecondary,
      fontSize: 10,
      fontWeight: "600",
    },
    badgeTextGuide: {
      color: theme.colors.primary,
    },
    emptyContainer: {
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: theme.spacing.xl,
      paddingTop: 60,
    },
    emptyIconCircle: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.round,
      height: 64,
      justifyContent: "center",
      marginBottom: theme.spacing.md,
      width: 64,
    },
    emptyTitle: {
      color: theme.colors.textPrimary,
      fontSize: 16,
      fontWeight: "700",
      marginBottom: theme.spacing.xs,
      textAlign: "center",
    },
    emptySubtitle: {
      color: theme.colors.textMuted,
      fontSize: 13,
      lineHeight: 18,
      textAlign: "center",
    },
    errorIconCircle: {
      alignItems: "center",
      backgroundColor: theme.colors.danger + "1A",
      borderRadius: theme.borderRadius.round,
      height: 64,
      justifyContent: "center",
      marginBottom: theme.spacing.md,
      width: 64,
    },
    retryButton: {
      alignItems: "center",
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.medium,
      flexDirection: "row",
      gap: theme.spacing.xs,
      justifyContent: "center",
      marginTop: theme.spacing.md,
      minHeight: 44,
      minWidth: 120,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
    },
    retryButtonText: {
      color: theme.colors.onPrimary,
      fontSize: 14,
      fontWeight: "600",
    },
    retryButtonPressed: {
      opacity: 0.75,
    },
    partialErrorBanner: {
      alignItems: "center",
      backgroundColor: theme.colors.danger + "12",
      borderColor: theme.colors.danger + "38",
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      justifyContent: "space-between",
      marginHorizontal: theme.spacing.md,
      marginTop: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    partialErrorBody: {
      alignItems: "flex-start",
      flex: 1,
      flexDirection: "row",
      gap: theme.spacing.sm,
      minWidth: 180,
    },
    partialErrorCopy: {
      flex: 1,
      minWidth: 0,
    },
    partialErrorTitle: {
      color: theme.colors.textPrimary,
      fontSize: 13,
      fontWeight: "600",
    },
    partialErrorSubtitle: {
      color: theme.colors.textSecondary,
      fontSize: 12,
      lineHeight: 16,
      marginTop: 2,
    },
    retryButtonSmall: {
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.small,
      borderWidth: 1,
      flexDirection: "row",
      gap: 6,
      justifyContent: "center",
      minHeight: 44,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
    },
    retryButtonSmallText: {
      color: theme.colors.primary,
      fontSize: 13,
      fontWeight: "600",
    },
  });
}
