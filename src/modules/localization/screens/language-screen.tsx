import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { Check, Languages, Search, Smartphone } from "lucide-react-native";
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
  LANGUAGE_PREFERENCE_SETTING_KEY,
  SUPPORTED_LANGUAGES,
  useLocalization,
} from "@/infrastructure/localization";
import { scheduleDeferredPreferenceWrite } from "@/utils/deferred-preference-write";
import { triggerHaptic } from "@/modules/settings/services/sound-and-haptics.service";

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
  const {
    activeLanguage,
    preference,
    setLanguagePreference,
    t,
  } = useLocalization();
  const horizontalPadding = getResponsiveGutter(width, theme.spacing);

  const isHelpVisible = helpVisible ?? internalHelpVisible;
  const handleCloseHelp = onCloseHelp ?? (() => setInternalHelpVisible(false));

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

  const isMountedRef = useRef(true);
  const pendingLanguageRef = useRef<LanguagePreference | null>(null);
  const pendingWriteIdRef = useRef(0);
  const cancelPendingWriteRef = useRef<(() => void) | null>(null);
  const [pendingLanguage, setPendingLanguage] =
    useState<LanguagePreference | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const selectLanguage = useCallback(
    (next: LanguagePreference) => {
      const effectiveTarget = pendingLanguageRef.current ?? preference;
      if (next === effectiveTarget) return;

      if (next === preference) {
        cancelPendingWriteRef.current?.();
        cancelPendingWriteRef.current = null;
        pendingWriteIdRef.current += 1;
        pendingLanguageRef.current = null;
        setPendingLanguage(null);
        return;
      }

      const writeId = pendingWriteIdRef.current + 1;
      pendingWriteIdRef.current = writeId;
      pendingLanguageRef.current = next;
      setPendingLanguage(next);
      triggerHaptic();

      cancelPendingWriteRef.current = scheduleDeferredPreferenceWrite({
        key: LANGUAGE_PREFERENCE_SETTING_KEY,
        write: () => {
          setLanguagePreference(next);
        },
        onSettled: () => {
          if (pendingWriteIdRef.current !== writeId) return;
          cancelPendingWriteRef.current = null;
          pendingLanguageRef.current = null;
          if (!isMountedRef.current) return;
          setPendingLanguage(null);
        },
      });
    },
    [preference, setLanguagePreference],
  );

  return (
    <View style={styles.screen}>
      <ModalScreenHeader
        backAccessibilityLabel={t("common.goBack")}
        helpAccessibilityHint={t("language.helpTitle")}
        helpAccessibilityLabel={t("language.helpTitle")}
        onPressHelp={() => setInternalHelpVisible(true)}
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
          const selected = pendingLanguage !== null
            ? isPending
            : isSystem
              ? preference === "system"
              : preference === item.language.code;
          const label = isSystem
            ? t("language.systemDefault")
            : item.language.englishName;
          const description = isSystem
            ? t("language.systemDefaultDescription", {
                language: activeLanguage.nativeName,
              })
            : item.language.nativeName === item.language.englishName
              ? item.language.code
              : item.language.nativeName;

          return (
            <Pressable
              accessibilityLabel={
                selected
                  ? t("language.selectedAccessibility", { language: label })
                  : t("language.optionAccessibility", { language: label })
              }
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              disabled={pendingLanguage !== null}
              onPress={() =>
                selectLanguage(itemPref)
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
      paddingBottom: theme.spacing.lg,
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
      height: 42,
      justifyContent: "center",
      width: 42,
    },
    languageCode: {
      color: theme.colors.primary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.bold,
    },
    languageCopy: {
      flex: 1,
      gap: theme.spacing.xxs,
    },
    languageName: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    nativeName: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.sm,
    },
    selectionIndicator: {
      alignItems: "center",
      borderColor: theme.colors.borderStrong,
      borderRadius: theme.borderRadius.round,
      borderWidth: 1.5,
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
