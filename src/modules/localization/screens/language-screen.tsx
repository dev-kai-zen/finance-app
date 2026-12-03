import { useMemo, useState } from "react";
import {
  AccessibilityInfo,
  ActivityIndicator,
  FlatList,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useLocales } from "expo-localization";
import {
  AlertCircle,
  Check,
  Languages,
  Search,
  Smartphone,
} from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { InfoModal, ModalScreenHeader } from "@/components";
import { getResponsiveGutter, LAYOUT_DIMENSIONS } from "@/constants/layout";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import type {
  LanguagePreference,
  SupportedLanguage,
} from "@/infrastructure/localization";
import {
  filterLanguages,
  getSupportedLanguage,
  resolveSupportedLocale,
  SUPPORTED_LANGUAGES,
  translateForLocale,
  useLanguageSelection,
  useLocalization,
} from "@/infrastructure/localization";
import { triggerHaptic } from "@/modules/settings";

type LanguageListItem =
  | { kind: "system"; key: "system" }
  | { kind: "language"; key: string; language: SupportedLanguage };

export function LanguageScreen({
  helpVisible,
  onCloseHelp,
}: {
  helpVisible?: boolean;
  onCloseHelp?: () => void;
} = {}) {
  const [internalHelpVisible, setInternalHelpVisible] = useState(false);
  const [query, setQuery] = useState("");
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { preference, t } = useLocalization();
  const deviceLanguageCode = useLocales()[0]?.languageCode;
  const systemLanguage = useMemo(
    () =>
      getSupportedLanguage(
        resolveSupportedLocale("system", deviceLanguageCode),
      ),
    [deviceLanguageCode],
  );
  const { pendingLanguage, saveError, selectLanguage, retrySave } =
    useLanguageSelection({
      onSuccess: (savedPreference) => {
        triggerHaptic();
        const savedLocale = resolveSupportedLocale(
          savedPreference,
          deviceLanguageCode,
        );
        const savedLabel =
          savedPreference === "system"
            ? translateForLocale(savedLocale, "language.systemDefault")
            : getSupportedLanguage(savedLocale).nativeName;
        AccessibilityInfo?.announceForAccessibility?.(
          translateForLocale(savedLocale, "language.selectedAccessibility", {
            language: savedLabel,
          }),
        );
      },
    });
  const horizontalPadding = getResponsiveGutter(width, theme.spacing);

  const isHelpVisible = helpVisible ?? internalHelpVisible;
  const handleOpenHelp = () => {
    Keyboard.dismiss();
    setInternalHelpVisible(true);
  };
  const handleCloseHelp = () => {
    Keyboard.dismiss();
    if (onCloseHelp) {
      onCloseHelp();
    } else {
      setInternalHelpVisible(false);
    }
  };
  const handleSelectLanguage = (next: LanguagePreference) => {
    Keyboard.dismiss();
    selectLanguage(next);
  };

  const data = useMemo<LanguageListItem[]>(() => {
    const languages = filterLanguages(SUPPORTED_LANGUAGES, query).map(
      (language) => ({
        kind: "language" as const,
        key: language.code,
        language,
      }),
    );
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const systemMatches =
      !normalizedQuery ||
      t("language.systemDefault").toLocaleLowerCase().includes(normalizedQuery) ||
      "system".includes(normalizedQuery);

    return systemMatches
      ? [{ kind: "system", key: "system" }, ...languages]
      : languages;
  }, [query, t]);

  return (
    <View style={styles.screen}>
      <ModalScreenHeader
        backAccessibilityLabel={t("common.goBack")}
        helpAccessibilityHint={t("language.helpTitle")}
        helpAccessibilityLabel={t("language.helpTitle")}
        onPressHelp={handleOpenHelp}
        title={t("navigation.language")}
      />
      <InfoModal
        message={t("language.helpMessage")}
        onClose={handleCloseHelp}
        title={t("language.helpTitle")}
        visible={isHelpVisible}
      />
      <FlatList
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Languages color={theme.colors.textMuted} size={30} />
            <Text style={styles.emptyTitle}>{t("language.noResultsTitle")}</Text>
            <Text style={styles.emptyDescription}>
              {t("language.noResultsDescription")}
            </Text>
          </View>
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.searchContainer}>
              <Search color={theme.colors.textMuted} size={20} />
              <TextInput
                accessibilityLabel={t("language.searchAccessibility")}
                autoCapitalize="none"
                autoCorrect={false}
                clearButtonMode="while-editing"
                onChangeText={setQuery}
                placeholder={t("language.searchPlaceholder")}
                placeholderTextColor={theme.colors.textMuted}
                returnKeyType="search"
                style={styles.searchInput}
                value={query}
              />
            </View>
            {saveError ? (
              <View
                accessibilityLiveRegion="assertive"
                accessibilityRole="alert"
                style={styles.errorBanner}
              >
                <View style={styles.errorContent}>
                  <AlertCircle color={theme.colors.danger} size={18} />
                  <Text style={styles.errorText}>
                    {t("language.saveErrorMessage")}
                  </Text>
                </View>
                <Pressable
                  accessibilityLabel={t("common.retry")}
                  accessibilityRole="button"
                  onPress={retrySave}
                  style={({ pressed }) => [
                    styles.retryButton,
                    pressed && styles.retryButtonPressed,
                  ]}
                >
                  <Text style={styles.retryButtonText}>
                    {t("common.retry")}
                  </Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        }
        ListFooterComponent={
          data.length > 0 ? (
            <Text style={styles.footerText}>
              {t("language.moreComingSoon")}
            </Text>
          ) : null
        }
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom: Math.max(insets.bottom, theme.spacing.xl),
            paddingHorizontal: horizontalPadding,
          },
        ]}
        contentInsetAdjustmentBehavior="automatic"
        data={data}
        keyExtractor={(item) => item.key}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => {
          const isSystem = item.kind === "system";
          const itemPref: LanguagePreference = isSystem ? "system" : item.language.code;
          const isPending = pendingLanguage === itemPref;
          const isSavedSelected = isSystem
            ? preference === "system"
            : preference === item.language.code;
          const selected = pendingLanguage !== null ? isPending : isSavedSelected;
          const label = isSystem
            ? t("language.systemDefault")
            : item.language.englishName;
          const description = isSystem
            ? t("language.systemDefaultDescription", {
                language: systemLanguage.nativeName,
              })
            : item.language.nativeName === item.language.englishName
              ? item.language.code
              : item.language.nativeName;

          return (
            <Pressable
              accessibilityLabel={
                isSavedSelected
                  ? t("language.selectedAccessibility", { language: label })
                  : t("language.optionAccessibility", { language: label })
              }
              accessibilityRole="radio"
              accessibilityState={{
                checked: isSavedSelected,
                busy: isPending,
                disabled: pendingLanguage !== null,
              }}
              disabled={pendingLanguage !== null}
              onPress={() =>
                handleSelectLanguage(itemPref)
              }
              style={({ pressed }) => [
                styles.languageRow,
                selected && styles.languageRowSelected,
                pressed && styles.languageRowPressed,
              ]}
            >
              <View style={styles.languageIcon}>
                {isSystem ? (
                  <Smartphone color={theme.colors.primary} size={20} />
                ) : (
                  <Text style={styles.languageCode}>
                    {item.language.code.toLocaleUpperCase()}
                  </Text>
                )}
              </View>
              <View style={styles.languageCopy}>
                <Text style={styles.languageName}>{label}</Text>
                <Text style={styles.nativeName}>{description}</Text>
              </View>
              <View
                style={[
                  styles.selectionIndicator,
                  selected && styles.selectionIndicatorSelected,
                ]}
              >
                {isPending ? (
                  <ActivityIndicator color={theme.colors.onPrimary} size="small" />
                ) : selected ? (
                  <Check
                    color={theme.colors.onPrimary}
                    size={15}
                    strokeWidth={3}
                  />
                ) : null}
              </View>
            </Pressable>
          );
        }}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        showsVerticalScrollIndicator
      />
    </View>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    screen: {
      backgroundColor: theme.colors.background,
      flex: 1,
    },
    content: {
      alignSelf: "center",
      flexGrow: 1,
      maxWidth: LAYOUT_DIMENSIONS.maxContentWidth,
      paddingTop: theme.spacing.lg,
      width: "100%",
    },
    header: {
      gap: theme.spacing.md,
      paddingBottom: theme.spacing.lg,
    },
    errorBanner: {
      alignItems: "center",
      backgroundColor: `${theme.colors.danger}12`,
      borderColor: `${theme.colors.danger}40`,
      borderCurve: "continuous",
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      justifyContent: "space-between",
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    errorContent: {
      alignItems: "center",
      flex: 1,
      flexDirection: "row",
      gap: theme.spacing.sm,
      minWidth: 160,
    },
    errorText: {
      color: theme.colors.danger,
      flex: 1,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.medium,
      minWidth: 0,
    },
    retryButton: {
      alignItems: "center",
      backgroundColor: theme.colors.danger,
      borderRadius: theme.borderRadius.medium,
      justifyContent: "center",
      minHeight: 44,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
    },
    retryButtonPressed: {
      opacity: 0.82,
    },
    retryButtonText: {
      color: theme.colors.onPrimary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    searchContainer: {
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderCurve: "continuous",
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      flexDirection: "row",
      gap: theme.spacing.sm,
      minHeight: 50,
      paddingHorizontal: theme.spacing.md,
    },
    searchInput: {
      color: theme.colors.textPrimary,
      flex: 1,
      fontSize: theme.typography.fontSize.base,
      minHeight: 48,
      minWidth: 0,
      paddingVertical: theme.spacing.sm,
    },
    languageRow: {
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      flexDirection: "row",
      gap: theme.spacing.md,
      minHeight: 76,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
    },
    languageRowSelected: {
      backgroundColor: theme.colors.surfaceElevated,
    },
    languageRowPressed: {
      opacity: 0.76,
    },
    languageIcon: {
      alignItems: "center",
      backgroundColor: `${theme.colors.primary}14`,
      borderRadius: theme.borderRadius.medium,
      flexShrink: 0,
      justifyContent: "center",
      minHeight: 42,
      minWidth: 42,
      paddingHorizontal: theme.spacing.xs,
      paddingVertical: theme.spacing.xs,
    },
    languageCode: {
      color: theme.colors.primary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.bold,
    },
    languageCopy: {
      flex: 1,
      gap: theme.spacing.xxs,
      minWidth: 0,
    },
    languageName: {
      color: theme.colors.textPrimary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    nativeName: {
      color: theme.colors.textMuted,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.sm,
    },
    selectionIndicator: {
      alignItems: "center",
      borderColor: theme.colors.borderStrong,
      borderRadius: theme.borderRadius.round,
      borderWidth: 1.5,
      flexShrink: 0,
      height: 26,
      justifyContent: "center",
      width: 26,
    },
    selectionIndicatorSelected: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    separator: {
      backgroundColor: theme.colors.border,
      height: StyleSheet.hairlineWidth,
      marginLeft: theme.spacing.lg + 42 + theme.spacing.md,
    },
    footerText: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.sm,
      paddingTop: theme.spacing.xl,
      textAlign: "center",
    },
    emptyState: {
      alignItems: "center",
      gap: theme.spacing.xs,
      paddingHorizontal: theme.spacing.xl,
      paddingVertical: theme.spacing.xxxl,
    },
    emptyTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    emptyDescription: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.sm,
      textAlign: "center",
    },
  });
}
