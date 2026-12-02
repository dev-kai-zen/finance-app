import { ChevronRight, Plus } from "lucide-react-native";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  type ListRenderItemInfo,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  ConfirmModal,
  FullScreenFormModal,
  InfoModal,
  NotificationModal,
  ScreenTitleWithHelp,
} from "@/components";
import { PageLoadingState } from "@/components/page-container";
import { AccountSearchBox } from "@/modules/accounts";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { subscribeToDatabaseReplacement } from "@/infrastructure/database/database-replacement";
import { useLocalization } from "@/infrastructure/localization";
import { useCurrencies } from "../hooks/use-currencies";
import { useCurrencyMutations } from "../hooks/use-currency-mutations";
import { useCurrencyUsage } from "../hooks/use-currency-usage";
import {
  isCurrencyCodeInUse,
  isKnownCurrencyCode,
} from "../services/currency-catalog.service";
import type { CurrencyListItem } from "../types/currency.types";
import { formatCurrencyError } from "../utils/currency-errors";
import { formatCurrencyUsageMessage } from "../utils/format-currency-usage-message";

type EditorValue = {
  code: string;
  name: string;
  symbol: string;
  minorUnitExponent: string;
};

type EditorState = {
  mode: "create" | "edit";
  source: CurrencyListItem | null;
  value: EditorValue;
};

const emptyEditor = (): EditorValue => ({
  code: "",
  name: "",
  symbol: "",
  minorUnitExponent: "2",
});

export interface CurrencyCatalogModalProps {
  visible: boolean;
  onClose: () => void;
  onCatalogChanged?: () => void;
}

export function CurrencyCatalogModal(props: CurrencyCatalogModalProps) {
  if (!props.visible) return null;
  return <CurrencyCatalogModalContent {...props} />;
}

function CurrencyCatalogModalContent({
  visible,
  onClose,
  onCatalogChanged,
}: CurrencyCatalogModalProps) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const {
    currencies,
    loading,
    error: loadError,
    refresh,
  } = useCurrencies();
  const handleMutationSuccess = useCallback(() => {
    refresh();
    onCatalogChanged?.();
  }, [refresh, onCatalogChanged]);
  const mutations = useCurrencyMutations(handleMutationSuccess);
  const {
    clearError: clearMutationError,
    clearRefreshError: clearMutationRefreshError,
  } = mutations;
  const handleRetryList = useCallback(() => {
    clearMutationRefreshError();
    refresh();
  }, [clearMutationRefreshError, refresh]);
  const listError = loadError || mutations.refreshError;
  const [searchQuery, setSearchQuery] = useState("");
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [usageModalCode, setUsageModalCode] = useState<string | null>(null);
  const [helpVisible, setHelpVisible] = useState(false);
  const [isCodeAlreadyUsed, setIsCodeAlreadyUsed] = useState(false);
  const usage = useCurrencyUsage(usageModalCode);

  const loadedCodeSet = useMemo(
    () => new Set(currencies.map((c) => c.code.trim().toUpperCase())),
    [currencies],
  );

  const usageModalMessage = useMemo(() => {
    if (!usageModalCode) return "";
    if (usage.loading) {
      return t("currency.usageModalLoading", { code: usageModalCode });
    }
    if (usage.error) {
      return t("currency.usageModalError", { code: usageModalCode });
    }
    return formatCurrencyUsageMessage(
      usageModalCode,
      usage.reasons,
      (key, params) => t(key as Parameters<typeof t>[0], params),
    );
  }, [usageModalCode, usage.loading, usage.error, usage.reasons, t]);

  const openUsageDetails = (code: string) => {
    setUsageModalCode(code);
  };

  const normalizedSearch = searchQuery.trim().toLocaleLowerCase();

  const filtered = useMemo(() => {
    if (!normalizedSearch) return currencies;
    return currencies.filter(
      (currency) =>
        currency.code.toLocaleLowerCase().includes(normalizedSearch) ||
        currency.name.toLocaleLowerCase().includes(normalizedSearch) ||
        currency.symbol.toLocaleLowerCase().includes(normalizedSearch),
    );
  }, [currencies, normalizedSearch]);

  const openCreate = useCallback(() => {
    clearMutationError();
    setIsCodeAlreadyUsed(false);
    setEditor({ mode: "create", source: null, value: emptyEditor() });
  }, [clearMutationError]);

  const openEdit = useCallback(
    (currency: CurrencyListItem) => {
      clearMutationError();
      setIsCodeAlreadyUsed(false);
      setEditor({
        mode: "edit",
        source: currency,
        value: {
          code: currency.code,
          name: currency.name,
          symbol: currency.symbol,
          minorUnitExponent: String(currency.minorUnitExponent),
        },
      });
    },
    [clearMutationError],
  );

  const isEditorDirty = useMemo(() => {
    if (!editor) return false;
    const { mode, source, value } = editor;
    if (mode === "create") {
      const baseline = emptyEditor();
      return (
        value.code.trim() !== baseline.code ||
        value.name.trim() !== baseline.name ||
        value.symbol.trim() !== baseline.symbol ||
        value.minorUnitExponent.trim() !== baseline.minorUnitExponent
      );
    }
    if (!source) return false;
    return (
      value.name.trim() !== source.name.trim() ||
      value.symbol.trim() !== source.symbol.trim() ||
      value.minorUnitExponent.trim() !== String(source.minorUnitExponent)
    );
  }, [editor]);

  const renderCurrencyItem = useCallback(
    ({ item }: ListRenderItemInfo<CurrencyListItem>) => (
      <CurrencyCatalogRow
        currency={item}
        decimalPlacesLabel={t("currency.decimalPlacesLabel", {
          count: item.minorUnitExponent,
        })}
        iconColor={theme.colors.textMuted}
        onPress={openEdit}
      />
    ),
    [openEdit, t, theme.colors.textMuted],
  );

  const requestBack = () => {
    setIsCodeAlreadyUsed(false);
    if (editor) {
      setEditor(null);
      return;
    }
    onClose();
  };

  const editorCode = editor?.value.code ?? "";
  const editorMode = editor?.mode;

  useEffect(() => {
    if (editorMode !== "create") {
      setIsCodeAlreadyUsed(false);
      return;
    }

    const code = editorCode.trim().toUpperCase();
    if (
      !code ||
      !/^[A-Z0-9]{3,8}$/.test(code) ||
      isKnownCurrencyCode(code, loadedCodeSet)
    ) {
      setIsCodeAlreadyUsed(false);
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = setTimeout(() => {
      timer = null;
      if (cancelled) return;
      setIsCodeAlreadyUsed(isCurrencyCodeInUse(code, currencies));
    }, 300);

    const cancelLookup = () => {
      cancelled = true;
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
    };

    const unsubscribe = subscribeToDatabaseReplacement(cancelLookup);

    return () => {
      unsubscribe();
      cancelLookup();
    };
  }, [editorCode, editorMode, currencies, loadedCodeSet]);

  const parseExponent = (raw: string): number | null => {
    const trimmed = raw.trim();
    if (!/^[0-3]$/.test(trimmed)) return null;
    const value = Number(trimmed);
    if (!Number.isInteger(value) || value < 0 || value > 3) return null;
    return value;
  };

  const saveEditor = () => {
    if (!editor) return;
    const exponent = parseExponent(editor.value.minorUnitExponent);
    if (exponent === null) return;

    if (editor.mode === "create" && isCurrencyCodeInUse(editor.value.code, currencies)) {
      setIsCodeAlreadyUsed(true);
      return;
    }

    const ok =
      editor.mode === "create"
        ? mutations.create({
            code: editor.value.code.trim().toUpperCase(),
            name: editor.value.name.trim(),
            symbol: editor.value.symbol.trim(),
            minorUnitExponent: exponent,
          })
        : mutations.update({
            code: editor.value.code,
            name: editor.value.name.trim(),
            symbol: editor.value.symbol.trim(),
            minorUnitExponent: exponent,
          });

    if (ok) setEditor(null);
  };

  const confirmRemove = () => {
    if (!editor?.source) return;
    const ok = mutations.remove(editor.source.code);
    setConfirmDelete(false);
    if (ok) setEditor(null);
  };

  const editorLocked = editor?.mode === "edit" && editor.source?.isLocked;
  const canEditCode = editor?.mode === "create" && !mutations.pending;
  const canEditIdentity =
    editor?.mode === "create" ||
    (editor?.mode === "edit" && editor.source?.isCustom && !editor.source.isLocked);
  const canEditExponent = !editorLocked;

  const trimmedEditorCode = editor?.value.code.trim().toUpperCase() ?? "";
  const isKnownCodeDuplicate =
    editor?.mode === "create" &&
    isKnownCurrencyCode(trimmedEditorCode, loadedCodeSet);
  const showCodeAlreadyUsedError = isKnownCodeDuplicate || isCodeAlreadyUsed;

  const canSave =
    !editorLocked &&
    !showCodeAlreadyUsedError &&
    Boolean(editor?.value.name.trim()) &&
    Boolean(editor?.value.symbol.trim()) &&
    parseExponent(editor?.value.minorUnitExponent ?? "") !== null &&
    (editor?.mode === "edit" || /^[A-Z0-9]{3,8}$/.test(trimmedEditorCode));
  const canDeleteCurrency =
    editor?.mode === "edit" &&
    Boolean(editor.source?.isCustom) &&
    !editor.source?.isLocked;

  const managerHeader = (
    <Pressable
      accessibilityLabel={t("currency.addCurrency")}
      accessibilityRole="button"
      disabled={mutations.pending}
      onPress={openCreate}
      style={({ pressed }) => [styles.headerAddBtn, pressed && styles.pressed]}
    >
      <Plus color={theme.colors.primary} size={22} />
    </Pressable>
  );

  const managerTitle = (
    <ScreenTitleWithHelp
      accessibilityHint={t("currency.catalogHelpHint")}
      accessibilityLabel={t("currency.catalogHelpAccessibility")}
      onPressHelp={() => setHelpVisible(true)}
      title={t("currency.catalogTitle")}
    />
  );

  const title = editor
    ? editor.mode === "create"
      ? t("currency.addCurrency")
      : editor.source?.code ?? t("currency.catalogTitle")
    : t("currency.catalogTitle");

  return (
    <>
      <FullScreenFormModal
        isDirty={isEditorDirty}
        pending={mutations.pending}
        saveDisabled={!canSave || mutations.pending}
        title={title}
        titleAlign="left"
        visible={visible}
        deleteLabel={t("currency.deleteAction")}
        headerRight={editor ? undefined : managerHeader}
        headerTitle={editor ? undefined : managerTitle}
        onClose={requestBack}
        onDelete={canDeleteCurrency ? () => setConfirmDelete(true) : undefined}
        onSave={editor && !editorLocked ? saveEditor : undefined}
      >
        {editor ? (
          <ScrollView
            contentContainerStyle={styles.editorContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {editor.mode === "edit" && editor.source?.isUsed ? (
              <View style={styles.usedSection}>
                <Text style={styles.usedDescription}>{t("currency.usedLockedMessage")}</Text>
                <Pressable
                  accessibilityLabel={t("currency.usageChipAccessibility")}
                  accessibilityRole="button"
                  hitSlop={6}
                  onPress={() => openUsageDetails(editor.value.code)}
                  style={({ pressed }) => [
                    styles.usedChipRow,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.usedChip}>
                    <Text style={styles.usedChipText}>{t("currency.usedChip")}</Text>
                  </View>
                  <Text style={styles.usedChipHint}>{t("currency.usageClickToView")}</Text>
                </Pressable>
              </View>
            ) : null}

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>{t("currency.fieldCode")}</Text>
              <TextInput
                accessibilityLabel={t("currency.fieldCode")}
                autoCapitalize="characters"
                editable={canEditCode}
                maxLength={8}
                placeholder="CAD"
                placeholderTextColor={theme.colors.textMuted}
                style={[
                  styles.textInput,
                  !canEditCode && styles.textInputDisabled,
                  showCodeAlreadyUsedError && styles.textInputError,
                ]}
                value={editor.value.code}
                onChangeText={(code) =>
                  setEditor((current) =>
                    current
                      ? {
                          ...current,
                          value: { ...current.value, code: code.toUpperCase() },
                        }
                      : current,
                  )
                }
              />
              {showCodeAlreadyUsedError ? (
                <Text style={styles.fieldError}>{t("currency.codeAlreadyInUse")}</Text>
              ) : null}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>{t("currency.fieldName")}</Text>
              <TextInput
                accessibilityLabel={t("currency.fieldName")}
                editable={canEditIdentity && !mutations.pending}
                maxLength={80}
                placeholder={t("currency.fieldNamePlaceholder")}
                placeholderTextColor={theme.colors.textMuted}
                style={[styles.textInput, !canEditIdentity && styles.textInputDisabled]}
                value={editor.value.name}
                onChangeText={(name) =>
                  setEditor((current) =>
                    current
                      ? { ...current, value: { ...current.value, name } }
                      : current,
                  )
                }
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>{t("currency.fieldSymbol")}</Text>
              <TextInput
                accessibilityLabel={t("currency.fieldSymbol")}
                editable={canEditIdentity && !mutations.pending}
                maxLength={12}
                placeholder="CA$"
                placeholderTextColor={theme.colors.textMuted}
                style={[styles.textInput, !canEditIdentity && styles.textInputDisabled]}
                value={editor.value.symbol}
                onChangeText={(symbol) =>
                  setEditor((current) =>
                    current
                      ? { ...current, value: { ...current.value, symbol } }
                      : current,
                  )
                }
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>{t("currency.fieldDecimalPlaces")}</Text>
              <TextInput
                accessibilityLabel={t("currency.fieldDecimalPlaces")}
                editable={canEditExponent && !mutations.pending}
                keyboardType="number-pad"
                maxLength={1}
                placeholder="2"
                placeholderTextColor={theme.colors.textMuted}
                style={[styles.textInput, !canEditExponent && styles.textInputDisabled]}
                value={editor.value.minorUnitExponent}
                onChangeText={(minorUnitExponent) => {
                  const cleaned = minorUnitExponent.replace(/[^0-3]/g, "").slice(0, 1);
                  setEditor((current) =>
                    current
                      ? { ...current, value: { ...current.value, minorUnitExponent: cleaned } }
                      : current,
                  );
                }}
              />
              <Text style={styles.fieldHint}>{t("currency.fieldDecimalPlacesHint")}</Text>
            </View>

            {!editorLocked && editor.mode === "edit" && !editor.source?.isCustom ? (
              <Text style={styles.fieldHint}>{t("currency.builtinEditHint")}</Text>
            ) : null}
          </ScrollView>
        ) : (
          <View style={styles.listContainer}>
            <AccountSearchBox
              accessibilityLabel={t("currency.searchCurrencies")}
              clearAccessibilityLabel={t("common.cancel")}
              placeholder={t("currency.searchCurrencies")}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />

            {loading ? (
              <PageLoadingState variant="list" />
            ) : listError && currencies.length === 0 ? (
              <View style={styles.errorState}>
                <Text style={styles.errorStateText}>
                  {t("currency.loadError")}
                </Text>
                <Pressable
                  accessibilityLabel={t("common.retry")}
                  accessibilityRole="button"
                  onPress={handleRetryList}
                  style={({ pressed }) => [
                    styles.retryBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.retryBtnText}>{t("common.retry")}</Text>
                </Pressable>
              </View>
            ) : (
              <>
                {listError ? (
                  <View style={styles.errorBanner}>
                    <Text style={styles.errorBannerText}>
                      {mutations.refreshError
                        ? t("currency.refreshAfterSaveError")
                        : t("currency.refreshError")}
                    </Text>
                    <Pressable
                      accessibilityLabel={t("common.retry")}
                      accessibilityRole="button"
                      hitSlop={8}
                      onPress={handleRetryList}
                      style={({ pressed }) => [
                        styles.retryInlineBtn,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.retryInlineBtnText}>
                        {t("common.retry")}
                      </Text>
                    </Pressable>
                  </View>
                ) : null}
                <FlatList
                  data={filtered}
                  renderItem={renderCurrencyItem}
                  keyExtractor={currencyKeyExtractor}
                  initialNumToRender={15}
                  maxToRenderPerBatch={15}
                  windowSize={5}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={
                    filtered.length === 0
                      ? styles.emptyListContent
                      : styles.listContent
                  }
                  ListEmptyComponent={
                    <Text style={styles.empty}>
                      {t("currency.noCurrenciesFound")}
                    </Text>
                  }
                  style={styles.listScroll}
                />
              </>
            )}
          </View>
        )}
      </FullScreenFormModal>

      <ConfirmModal
        confirmLabel={t("currency.deleteAction")}
        message={t("currency.deleteConfirm", { code: editor?.source?.code ?? "" })}
        title={t("currency.deleteTitle")}
        visible={confirmDelete}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={confirmRemove}
      />

      <InfoModal
        message={t("currency.catalogHelpMessage")}
        title={t("currency.catalogHelpTitle")}
        visible={helpVisible}
        onClose={() => setHelpVisible(false)}
      />

      <InfoModal
        message={usageModalMessage}
        title={t("currency.usageModalTitle", { code: usageModalCode ?? "" })}
        variant={usage.error ? "error" : "info"}
        visible={usageModalCode !== null}
        onClose={() => setUsageModalCode(null)}
      />

      <NotificationModal
        message={formatCurrencyError(
          mutations.errorPayload ?? null,
          (key, params) => t(key as Parameters<typeof t>[0], params),
        )}
        title={t("currency.errorTitle")}
        variant="error"
        visible={Boolean(mutations.errorPayload ?? mutations.error)}
        onClose={mutations.clearError}
      />
    </>
  );
}

function currencyKeyExtractor(currency: CurrencyListItem): string {
  return currency.code;
}

const CurrencyCatalogRow = memo(function CurrencyCatalogRow({
  currency,
  decimalPlacesLabel,
  iconColor,
  onPress,
}: {
  currency: CurrencyListItem;
  decimalPlacesLabel: string;
  iconColor: string;
  onPress: (currency: CurrencyListItem) => void;
}) {
  const styles = useThemeStyles(createStyles);
  const handlePress = useCallback(() => onPress(currency), [onPress, currency]);

  return (
    <Pressable
      accessibilityLabel={`${currency.code}, ${currency.name}`}
      accessibilityRole="button"
      onPress={handlePress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.symbolBadge}>
        <Text style={styles.symbolText}>{currency.symbol.trim()}</Text>
      </View>
      <View style={styles.copy}>
        <Text style={styles.codeName}>
          {currency.code} · {currency.name}
        </Text>
        <Text style={styles.meta}>{decimalPlacesLabel}</Text>
      </View>
      <ChevronRight color={iconColor} size={18} />
    </Pressable>
  );
});

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    listContainer: {
      flex: 1,
      gap: theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.md,
    },
    listScroll: {
      flex: 1,
    },
    listContent: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderCurve: "continuous",
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      overflow: "hidden",
      paddingBottom: theme.spacing.sm,
      ...theme.shadows.card,
    },
    emptyListContent: {
      flexGrow: 1,
      paddingBottom: theme.spacing.xxl,
    },
    editorContent: {
      gap: theme.spacing.lg,
      paddingBottom: theme.spacing.xxl,
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.lg,
    },
    headerAddBtn: {
      alignItems: "center",
      borderRadius: theme.borderRadius.round,
      flexShrink: 0,
      height: 44,
      justifyContent: "center",
      width: 44,
    },
    loader: { marginTop: theme.spacing.xl },
    empty: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.sm,
      marginTop: theme.spacing.lg,
      textAlign: "center",
    },
    errorState: {
      alignItems: "center",
      gap: theme.spacing.md,
      marginTop: theme.spacing.xl,
      paddingHorizontal: theme.spacing.md,
    },
    errorStateText: {
      color: theme.colors.danger,
      fontSize: theme.typography.fontSize.sm,
      textAlign: "center",
    },
    retryBtn: {
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.medium,
      minHeight: 44,
      justifyContent: "center",
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
    },
    retryBtnText: {
      color: theme.colors.surface,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    errorBanner: {
      alignItems: "center",
      backgroundColor: `${theme.colors.danger}12`,
      borderColor: `${theme.colors.danger}40`,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      justifyContent: "space-between",
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    errorBannerText: {
      color: theme.colors.danger,
      flex: 1,
      fontSize: theme.typography.fontSize.xs,
      minWidth: 0,
    },
    retryInlineBtn: {
      flexShrink: 0,
      justifyContent: "center",
      minHeight: 44,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
    },
    retryInlineBtnText: {
      color: theme.colors.primary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    list: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderCurve: "continuous",
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      overflow: "hidden",
      ...theme.shadows.card,
    },
    row: {
      alignItems: "center",
      borderBottomColor: theme.colors.border,
      borderBottomWidth: StyleSheet.hairlineWidth,
      flexDirection: "row",
      gap: theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
    },
    pressed: { opacity: 0.82 },
    symbolBadge: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.medium,
      flexShrink: 1,
      justifyContent: "center",
      maxWidth: "36%",
      minHeight: 44,
      minWidth: 44,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
    },
    symbolText: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.semibold,
      textAlign: "center",
    },
    copy: { flex: 1, gap: 2, minWidth: 0 },
    codeName: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    meta: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
    },
    usedChipRow: {
      alignItems: "center",
      alignSelf: "flex-start",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      minHeight: 44,
      paddingVertical: theme.spacing.xs,
    },
    usedChip: {
      backgroundColor: `${theme.colors.danger}10`,
      borderColor: theme.colors.danger,
      borderRadius: theme.borderRadius.round,
      borderWidth: 1,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 2,
    },
    usedChipText: {
      color: theme.colors.danger,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
      textTransform: "uppercase",
    },
    usedChipHint: {
      color: theme.colors.textSecondary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.medium,
    },
    usedSection: {
      gap: theme.spacing.sm,
    },
    usedDescription: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      lineHeight: theme.typography.lineHeight.sm,
    },
    fieldGroup: { gap: theme.spacing.xs },
    fieldLabel: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    fieldHint: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.sm,
      lineHeight: theme.typography.lineHeight.sm,
    },
    textInput: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderCurve: "continuous",
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.base,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    textInputDisabled: {
      backgroundColor: theme.colors.surfaceMuted,
      color: theme.colors.textMuted,
    },
    textInputError: {
      borderColor: theme.colors.danger,
    },
    fieldError: {
      color: theme.colors.danger,
      fontSize: theme.typography.fontSize.xs,
    },
  });
}
