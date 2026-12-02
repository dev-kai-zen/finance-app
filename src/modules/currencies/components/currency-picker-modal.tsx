import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Keyboard,
  type ListRenderItemInfo,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { X } from "lucide-react-native";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import {
  getDatabaseReplacementGeneration,
  subscribeToDatabaseReplacement,
} from "@/infrastructure/database/database-replacement";
import { useLocalization } from "@/infrastructure/localization";
import { AccountSearchBox } from "@/modules/accounts";
import { PageLoadingState } from "@/components/page-container";
import { scheduleAfterPaint } from "@/utils/schedule-after-paint";
import { useCurrencyOptions } from "../hooks/use-currency-options";
import type { Currency } from "../types/currency.types";

export interface CurrencyPickerModalProps {
  visible: boolean;
  selectedCode: string;
  title?: string;
  subtitle?: string;
  onClose: () => void;
  onSelect: (code: string) => void;
}

export function CurrencyPickerModal(props: CurrencyPickerModalProps) {
  if (!props.visible) return null;
  return <CurrencyPickerModalContent {...props} />;
}

function CurrencyPickerModalContent({
  visible,
  selectedCode,
  title,
  subtitle,
  onClose,
  onSelect,
}: CurrencyPickerModalProps) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const insets = useSafeAreaInsets();
  const { t } = useLocalization();
  const { currencies, loading, error, refresh } = useCurrencyOptions();
  const [search, setSearch] = useState("");
  const [pendingCode, setPendingCode] = useState<string | null>(null);
  const resolvedTitle = title ?? t("currency.pickerTitle");
  const selectedLabel = t("currency.selectedBadge");

  const selectionPendingRef = useRef(false);
  const cancelSelectionRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToDatabaseReplacement(() => {
      cancelSelectionRef.current?.();
      cancelSelectionRef.current = null;
      selectionPendingRef.current = false;
      setPendingCode(null);
    });
    return () => {
      unsubscribe();
      cancelSelectionRef.current?.();
      cancelSelectionRef.current = null;
    };
  }, []);

  const handleClose = useCallback(() => {
    cancelSelectionRef.current?.();
    cancelSelectionRef.current = null;
    selectionPendingRef.current = false;
    Keyboard.dismiss();
    onClose();
  }, [onClose]);

  const handleSelect = useCallback((code: string) => {
    if (selectionPendingRef.current) return;
    selectionPendingRef.current = true;
    setPendingCode(code);
    Keyboard.dismiss();
    const originGeneration = getDatabaseReplacementGeneration();
    cancelSelectionRef.current = scheduleAfterPaint(() => {
      cancelSelectionRef.current = null;
      if (getDatabaseReplacementGeneration() !== originGeneration) {
        selectionPendingRef.current = false;
        setPendingCode(null);
        return;
      }
      onSelect(code);
      handleClose();
    });
  }, [onSelect, handleClose]);

  const effectiveSelectedCode = (pendingCode ?? selectedCode).trim().toUpperCase();
  const renderItem = useCallback(({ item }: ListRenderItemInfo<Currency>) => (
    <CurrencyRow
      currency={item}
      selected={item.code.toUpperCase() === effectiveSelectedCode}
      selectedLabel={selectedLabel}
      disabled={pendingCode !== null}
      onSelect={handleSelect}
    />
  ), [effectiveSelectedCode, selectedLabel, pendingCode, handleSelect]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const active = currencies.filter((c) => c.isActive);
    if (!q) return active;
    return active.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q),
    );
  }, [currencies, search]);

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={handleClose}>
      <KeyboardAvoidingView
        automaticOffset
        behavior="height"
        style={styles.overlay}
      >
        <Pressable
          accessibilityLabel={t("common.close")}
          accessibilityRole="button"
          style={styles.backdrop}
          onPress={handleClose}
        />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, theme.spacing.xl) },
          ]}
        >
          <View style={styles.header}>
            <Text style={styles.title}>{resolvedTitle}</Text>
            <Pressable
              accessibilityLabel={t("common.close")}
              accessibilityRole="button"
              hitSlop={12}
              onPress={handleClose}
              style={styles.closeBtn}
            >
              <X color={theme.colors.textSecondary} size={22} />
            </Pressable>
          </View>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          <AccountSearchBox
            accessibilityLabel={t("currency.searchCurrencies")}
            clearAccessibilityLabel={t("common.clear")}
            placeholder={t("currency.searchCurrencies")}
            value={search}
            onChangeText={setSearch}
          />
          {loading ? (
            <PageLoadingState
              message={t("currency.loadingCurrencies")}
              variant="list"
            />
          ) : error && currencies.length === 0 ? (
            <View style={styles.errorState}>
              <Text style={styles.errorText}>{t("currency.loadError")}</Text>
              <Pressable
                accessibilityLabel={t("common.retry")}
                accessibilityRole="button"
                onPress={refresh}
                style={({ pressed }) => [
                  styles.retryBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.retryBtnText}>{t("common.retry")}</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.listSection}>
              {error ? (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorBannerText}>
                    {t("currency.refreshError")}
                  </Text>
                  <Pressable
                    accessibilityLabel={t("common.retry")}
                    accessibilityRole="button"
                    hitSlop={8}
                    onPress={refresh}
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
                renderItem={renderItem}
                keyExtractor={currencyKeyExtractor}
                extraData={effectiveSelectedCode}
                initialNumToRender={15}
                maxToRenderPerBatch={15}
                windowSize={5}
                contentContainerStyle={styles.list}
                ItemSeparatorComponent={CurrencySeparator}
                ListEmptyComponent={
                  <Text style={styles.muted}>
                    {t("currency.noCurrenciesFound")}
                  </Text>
                }
                keyboardShouldPersistTaps="handled"
                style={styles.listScroll}
              />
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function currencyKeyExtractor(currency: Currency): string {
  return currency.code;
}

function CurrencySeparator() {
  const styles = useThemeStyles(createStyles);
  return <View style={styles.separator} />;
}

const CurrencyRow = memo(function CurrencyRow({
  currency,
  selected,
  selectedLabel,
  disabled,
  onSelect,
}: {
  currency: Currency;
  selected: boolean;
  selectedLabel: string;
  disabled: boolean;
  onSelect: (code: string) => void;
}) {
  const styles = useThemeStyles(createStyles);
  const handlePress = useCallback(() => onSelect(currency.code), [onSelect, currency.code]);

  const trimmedSymbol = currency.symbol.trim();
  const rowAccessibilityLabel = selected
    ? `${currency.code}, ${currency.name}, ${trimmedSymbol}, ${selectedLabel}`
    : `${currency.code}, ${currency.name}, ${trimmedSymbol}`;

  return (
    <Pressable
      accessibilityLabel={rowAccessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.row,
        selected && styles.rowSelected,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.symbolBadge}>
        <Text style={styles.symbolText}>{trimmedSymbol}</Text>
      </View>
      <View style={styles.copy}>
        <View style={styles.codeRow}>
          <Text style={styles.code}>{currency.code}</Text>
          {selected ? <Text style={styles.check}>{selectedLabel}</Text> : null}
        </View>
        <Text style={styles.name}>{currency.name}</Text>
      </View>
    </Pressable>
  );
});

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    overlay: { flex: 1, justifyContent: "flex-end" },
    backdrop: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(0,0,0,0.45)" },
    sheet: {
      backgroundColor: theme.colors.surface,
      borderTopLeftRadius: theme.borderRadius.large,
      borderTopRightRadius: theme.borderRadius.large,
      gap: theme.spacing.md,
      maxHeight: "78%",
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.lg,
      width: "100%",
    },
    listSection: {
      flexShrink: 1,
      gap: theme.spacing.sm,
    },
    listScroll: {
      flexGrow: 0,
      flexShrink: 1,
    },
    header: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.sm,
      justifyContent: "space-between",
    },
    title: {
      color: theme.colors.textPrimary,
      flex: 1,
      fontSize: theme.typography.fontSize.lg,
      fontWeight: theme.typography.fontWeight.semibold,
      minWidth: 0,
    },
    closeBtn: {
      alignItems: "center",
      flexShrink: 0,
      justifyContent: "center",
      minHeight: 44,
      minWidth: 44,
    },
    subtitle: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      lineHeight: theme.typography.lineHeight.sm,
    },
    list: { paddingBottom: theme.spacing.lg },
    separator: { height: theme.spacing.xs },
    row: {
      alignItems: "center",
      borderColor: theme.colors.border,
      borderCurve: "continuous",
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flexDirection: "row",
      gap: theme.spacing.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    rowSelected: {
      backgroundColor: `${theme.colors.primary}10`,
      borderColor: `${theme.colors.primary}55`,
    },
    pressed: { opacity: 0.85 },
    symbolBadge: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.medium,
      flexShrink: 1,
      justifyContent: "center",
      maxWidth: "36%",
      minHeight: 40,
      minWidth: 40,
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
    codeRow: {
      alignItems: "center",
      columnGap: theme.spacing.sm,
      flexDirection: "row",
      flexWrap: "wrap",
      rowGap: 2,
    },
    code: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    name: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
    },
    check: {
      color: theme.colors.primary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    muted: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.sm,
      paddingVertical: theme.spacing.lg,
      textAlign: "center",
    },
    errorState: {
      alignItems: "center",
      gap: theme.spacing.md,
      paddingVertical: theme.spacing.lg,
    },
    errorText: {
      color: theme.colors.danger,
      fontSize: theme.typography.fontSize.sm,
      textAlign: "center",
    },
    retryBtn: {
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.medium,
      justifyContent: "center",
      minHeight: 44,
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
      paddingVertical: theme.spacing.xs,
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
  });
}
