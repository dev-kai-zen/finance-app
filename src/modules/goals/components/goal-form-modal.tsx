import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  Calendar,
  Check,
  ChevronRight,
  Landmark,
  Plus,
  Target,
  WalletCards,
  X,
} from "lucide-react-native";
import { useLocalization } from "@/infrastructure/localization";
import {
  AmountCalculatorField,
  AmountCalculatorModal,
  DatePickerModal,
  FullScreenFormModal,
  HelpIconButton,
  IconHelper,
  IconPickerModal,
  InfoModal,
  KeyboardAwareFormPreset,
} from "@/components";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useAccounts } from "@/modules/accounts";
import { CurrencyPickerModal, useCurrencyPreferences } from "@/modules/currencies";
import {
  HexColorFormModal,
  useHexColors,
  type HexColor,
  type HexColorInput,
} from "@/modules/hex-colors";
import {
  formatPrivacyAmount,
  useExperiencePreferences,
  usePrivacyMode,
} from "@/modules/settings";
import {
  GoalFormWalkthroughOverlay,
  useGoalFormWalkthrough,
  WalkthroughIntroModal,
  useWalkthroughIntro,
  useWalkthroughRegistry,
  useWalkthroughTarget,
  WalkthroughRegistryProvider,
  WalkthroughTarget,
  WALKTHROUGH_SCROLL_TOP_OFFSET,
  type WalkthroughTargetId,
} from "@/modules/walkthrough";
import { formatCurrency, getCurrencyMinorUnitExponent } from "@/utils/currency";
import { calculateLinkedFundsBalance } from "../utils/calculate-linked-balance";
import type { GoalInput, GoalWithProgress } from "../types/goal.types";
import { GoalAccountPickerModal } from "./goal-account-picker-modal";

export interface GoalFormModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (input: GoalInput, existingId?: string | null) => Promise<boolean> | boolean;
  initialGoal?: GoalWithProgress | null;
}

function toDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateString(dateStr: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  const d = new Date();
  d.setFullYear(year, month - 1, day);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function GoalFormModal(props: GoalFormModalProps) {
  if (!props.visible) return null;
  return (
    <WalkthroughRegistryProvider>
      <GoalFormModalContent key={props.initialGoal?.id ?? "new-goal"} {...props} />
    </WalkthroughRegistryProvider>
  );
}

function GoalFormModalContent({
  visible,
  onClose,
  onSave,
  initialGoal = null,
}: GoalFormModalProps) {
  const theme = useAppTheme();
  const { t, locale } = useLocalization();
  const styles = useThemeStyles(createStyles);

  const { accounts, pockets } = useAccounts();
  const { preferences } = useCurrencyPreferences();
  const defaultCurrency = preferences.defaultCurrency || "PHP";
  const { isPrivate } = usePrivacyMode();
  const {
    colors: hexColorsList,
    addColor,
  } = useHexColors();

  // Form State
  const [name, setName] = useState(() => initialGoal?.name ?? "");
  const [note, setNote] = useState(() => initialGoal?.note ?? "");
  const [targetAmountMinorUnits, setTargetAmountMinorUnits] = useState(
    () => initialGoal?.targetAmountMinorUnits ?? 0,
  );
  const [currencyCode, setCurrencyCode] = useState(
    () => initialGoal?.currencyCode || defaultCurrency,
  );
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>(() =>
    initialGoal?.accountIds && initialGoal.accountIds.length > 0
      ? initialGoal.accountIds
      : initialGoal?.accountId
        ? [initialGoal.accountId]
        : [],
  );
  const [selectedPocketIds, setSelectedPocketIds] = useState<string[]>(() =>
    initialGoal?.pocketIds && initialGoal.pocketIds.length > 0
      ? initialGoal.pocketIds
      : initialGoal?.pocketId
        ? [initialGoal.pocketId]
        : [],
  );
  const [targetDate, setTargetDate] = useState<Date | null>(
    () => initialGoal?.targetDate || null,
  );
  const [iconKey, setIconKey] = useState<string>(
    () => initialGoal?.iconKey || "target",
  );
  const [hexColorsId, setHexColorsId] = useState<string>(
    () => initialGoal?.hexColorsId || "color_blue",
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const initialSnapshotRef = useRef<string>("");
  const [focusedFieldType, setFocusedFieldType] = useState<
    "normal" | "description" | null
  >(null);

  // Sub-modals
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [isCurrencyPickerOpen, setIsCurrencyPickerOpen] = useState(false);
  const [isAccountPickerOpen, setIsAccountPickerOpen] = useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isIconPickerOpen, setIsIconPickerOpen] = useState(false);
  const [isColorFormOpen, setIsColorFormOpen] = useState(false);
  const [helpTopic, setHelpTopic] = useState<
    "linkedFunds" | "targetDeadline" | null
  >(null);

  useEffect(() => {
    if (visible) {
      if (initialGoal) {
        setName(initialGoal.name);
        setNote(initialGoal.note || "");
        setTargetAmountMinorUnits(initialGoal.targetAmountMinorUnits);
        setCurrencyCode(initialGoal.currencyCode || defaultCurrency);
        setSelectedAccountIds(
          initialGoal.accountIds && initialGoal.accountIds.length > 0
            ? initialGoal.accountIds
            : initialGoal.accountId
              ? [initialGoal.accountId]
              : [],
        );
        setSelectedPocketIds(
          initialGoal.pocketIds && initialGoal.pocketIds.length > 0
            ? initialGoal.pocketIds
            : initialGoal.pocketId
              ? [initialGoal.pocketId]
              : [],
        );
        setTargetDate(initialGoal.targetDate || null);
        setIconKey(initialGoal.iconKey || "target");
        setHexColorsId(initialGoal.hexColorsId || "color_blue");
      } else {
        setName("");
        setNote("");
        const defaultDecimals = getCurrencyMinorUnitExponent(defaultCurrency);
        setTargetAmountMinorUnits(10000 * 10 ** defaultDecimals); // 10,000 major units default
        setCurrencyCode(defaultCurrency);
        setSelectedAccountIds([]);
        setSelectedPocketIds([]);
        setTargetDate(null);
        setIconKey("target");
        setHexColorsId("color_blue");
      }
      initialSnapshotRef.current = JSON.stringify({
        name: initialGoal ? initialGoal.name : "",
        note: initialGoal?.note || "",
        targetAmountMinorUnits: initialGoal ? initialGoal.targetAmountMinorUnits : 1000000,
        currencyCode: initialGoal ? (initialGoal.currencyCode || defaultCurrency) : defaultCurrency,
        selectedAccountIds: initialGoal?.accountIds && initialGoal.accountIds.length > 0
          ? initialGoal.accountIds
          : initialGoal?.accountId
            ? [initialGoal.accountId]
            : [],
        selectedPocketIds: initialGoal?.pocketIds && initialGoal.pocketIds.length > 0
          ? initialGoal.pocketIds
          : initialGoal?.pocketId
            ? [initialGoal.pocketId]
            : [],
        targetDate: initialGoal?.targetDate ? initialGoal.targetDate.toISOString() : null,
        iconKey: initialGoal?.iconKey || "target",
        hexColorsId: initialGoal?.hexColorsId || "color_blue",
      });
      setErrorMessage(null);
      setFocusedFieldType(null);
      setHelpTopic(null);
    }
  }, [visible, initialGoal]);

  const handleSaveCustomColor = (input: HexColorInput) => {
    const created = addColor(input);
    setHexColorsId(created.id);
    setIsColorFormOpen(false);
    return true;
  };

  const selectedAccounts = useMemo(() => {
    const selectedSet = new Set(selectedAccountIds);
    return accounts.filter((a) => selectedSet.has(a.id));
  }, [accounts, selectedAccountIds]);

  const accountById = useMemo(
    () => new Map(accounts.map((a) => [a.id, a])),
    [accounts],
  );

  const selectedPockets = useMemo(() => {
    const selectedSet = new Set(selectedPocketIds);
    return pockets.filter((p) => selectedSet.has(p.id));
  }, [pockets, selectedPocketIds]);

  const totalLinkedBalance = useMemo(() => {
    return calculateLinkedFundsBalance({
      goalCurrencyCode: currencyCode,
      selectedAccounts,
      selectedPockets,
      accountMap: accountById,
    });
  }, [currencyCode, selectedAccounts, selectedPockets, accountById]);

  const hasCurrencyMismatch = useMemo(() => {
    const accMismatch = selectedAccounts.some(
      (a) => a.currencyCode && a.currencyCode !== currencyCode,
    );
    const pockMismatch = selectedPockets.some((p) => {
      const parent = accountById.get(p.accountId);
      return parent?.currencyCode && parent.currencyCode !== currencyCode;
    });
    return accMismatch || pockMismatch;
  }, [selectedAccounts, selectedPockets, currencyCode, accountById]);

  const selectedColorObj = hexColorsList.find(
    (c: HexColor) => c.id === hexColorsId,
  );
  const activeColorHex = selectedColorObj?.hex || theme.colors.primary;

  const removeAccount = (id: string) => {
    setSelectedAccountIds((prev) => prev.filter((accId) => accId !== id));
  };

  const removePocket = (id: string) => {
    setSelectedPocketIds((prev) => prev.filter((pId) => pId !== id));
  };

  const isDirty = useMemo(() => {
    if (!visible || !initialSnapshotRef.current) return false;
    const currentSnapshot = JSON.stringify({
      name,
      note,
      targetAmountMinorUnits,
      currencyCode,
      selectedAccountIds,
      selectedPocketIds,
      targetDate: targetDate ? targetDate.toISOString() : null,
      iconKey,
      hexColorsId,
    });
    return currentSnapshot !== initialSnapshotRef.current;
  }, [visible, name, note, targetAmountMinorUnits, currencyCode, selectedAccountIds, selectedPocketIds, targetDate, iconKey, hexColorsId]);

  const handleSubmit = async () => {
    if (!name.trim()) {
      setErrorMessage(t("goals.validation.titleRequired"));
      return;
    }
    if (targetAmountMinorUnits <= 0) {
      setErrorMessage(t("goals.validation.amountPositive"));
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);
    try {
      const input: GoalInput = {
        name: name.trim(),
        note: note.trim() || null,
        targetAmountMinorUnits,
        currencyCode,
        accountIds: selectedAccountIds,
        pocketIds: selectedPocketIds,
        accountId: selectedAccountIds[0] ?? null,
        pocketId: selectedPocketIds[0] ?? null,
        targetDate,
        iconKey,
        hexColorsId,
        status: initialGoal?.status || "in_progress",
      };

      const saved = await onSave(input, initialGoal?.id ?? null);
      if (saved) {
        onClose();
      }
    } catch (err: any) {
      setErrorMessage(err?.message || t("goals.validation.saveFailed"));
    } finally {
      setSubmitting(false);
    }
  };

  const saveRef = useWalkthroughTarget("goalFormSave");
  const formScrollRef =
    useRef<React.ComponentRef<typeof KeyboardAwareFormPreset>>(null);
  const scrollContentRef = useRef<View>(null);
  const didAutoStartWalkthroughRef = useRef(false);
  const { measureTargetInAncestor } = useWalkthroughRegistry();
  const { isPromptDismissed, guideHelperEnabled } = useExperiencePreferences();

  const handleScrollToTarget = useCallback(
    (targetId: WalkthroughTargetId) => {
      if (targetId === "goalFormSave") {
        return;
      }

      void (async () => {
        const layout = await measureTargetInAncestor(
          targetId,
          scrollContentRef,
        );
        if (!layout) {
          return;
        }

        formScrollRef.current?.scrollTo({
          y: Math.max(0, layout.y - WALKTHROUGH_SCROLL_TOP_OFFSET),
          animated: true,
        });
      })();
    },
    [measureTargetInAncestor],
  );

  const walkthrough = useGoalFormWalkthrough({
    onScrollToTarget: handleScrollToTarget,
  });

  const walkthroughIntro = useWalkthroughIntro({
    promptKey: "goalFormWalkthroughDismissed",
    onStart: walkthrough.startWalkthrough,
    enabled: visible && !initialGoal,
  });

  useEffect(() => {
    if (visible && !initialGoal && walkthroughIntro.canTrigger) {
      const timer = setTimeout(() => {
        walkthroughIntro.triggerIfFirstTime();
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [visible, initialGoal, walkthroughIntro.canTrigger, walkthroughIntro.triggerIfFirstTime]);

  return (
    <>
      <FullScreenFormModal
        onClose={onClose}
        onSave={() => {
          void handleSubmit();
        }}
        pending={submitting}
        saveButtonRef={saveRef}
        saveLabel={t("goals.form.save")}
        title={initialGoal ? t("goals.form.titleEdit") : t("goals.form.titleCreate")}
        titleAlign="left"
        visible={visible}
        isDirty={isDirty}
        onTour={guideHelperEnabled && !initialGoal ? walkthrough.startWalkthrough : undefined}
        tourLabel="Tour goal form"
      >
        <KeyboardAwareFormPreset
          ref={formScrollRef}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          multilineContentContainerStyle={styles.scrollContentNoteFocused}
          multilineFocused={focusedFieldType === "description"}
          preset="fullScreenForm"
          scrollEnabled={
            walkthroughIntro.scrollEnabled && !walkthrough.isWalkthroughActive
          }
          showsVerticalScrollIndicator={false}
          style={styles.scrollView}
        >
          <View
            collapsable={false}
            ref={scrollContentRef}
            style={styles.formFields}
          >
          {errorMessage ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          {/* Goal Title */}
          <WalkthroughTarget id="goalFormTitle">
            <View style={styles.formField}>
              <Text style={styles.label}>{t("goals.form.nameLabel")}</Text>
              <TextInput
                onBlur={() => setFocusedFieldType(null)}
                onChangeText={setName}
                onFocus={() => setFocusedFieldType("normal")}
                placeholder={t("goals.form.namePlaceholder")}
                placeholderTextColor={theme.colors.textMuted}
                style={styles.input}
                value={name}
              />
            </View>
          </WalkthroughTarget>

          {/* Optional Notes */}
          <WalkthroughTarget id="goalFormNotes">
            <View style={styles.formField}>
              <Text style={styles.label}>{t("goals.form.notesLabel")}</Text>
              <TextInput
                multiline
                numberOfLines={3}
                onBlur={() => setFocusedFieldType(null)}
                onChangeText={setNote}
                onFocus={() => setFocusedFieldType("description")}
                placeholder={t("goals.form.notesPlaceholder")}
                placeholderTextColor={theme.colors.textMuted}
                style={[styles.input, styles.textArea]}
                value={note}
              />
            </View>
          </WalkthroughTarget>

          {/* Target Amount */}
          <WalkthroughTarget id="goalFormAmount">
            <View style={styles.formField}>
              <AmountCalculatorField
                amountMinorUnits={targetAmountMinorUnits}
                currencyCode={currencyCode}
                label={t("goals.form.targetAmountLabel")}
                onOpenCalculator={() => {
                  Keyboard.dismiss();
                  setIsCalculatorOpen(true);
                }}
                onPressCurrency={() => {
                  Keyboard.dismiss();
                  setIsCurrencyPickerOpen(true);
                }}
                showSignToggle={false}
              />
            </View>
          </WalkthroughTarget>

          {/* Linked Accounts & Pockets */}
          <WalkthroughTarget id="goalFormLinked">
            <View style={styles.formField}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>{t("goals.form.linkedFundsLabel")}</Text>
                <HelpIconButton
                  accessibilityHint="Shows how linked accounts and pockets work"
                  accessibilityLabel="Linked accounts and pockets help"
                  onPress={() => setHelpTopic("linkedFunds")}
                />
              </View>

              {/* Selected Accounts & Pockets List / Chips */}
              {selectedAccounts.length > 0 || selectedPockets.length > 0 ? (
                <View style={styles.accountsCard}>
                  <View style={styles.accountsCardHeader}>
                    <Text
                      numberOfLines={1}
                      style={styles.accountsCardHeaderTitle}
                    >
                      {selectedAccounts.length > 0 && selectedPockets.length > 0
                        ? t("goals.card.linkedSummary", {
                            accountsCount: selectedAccounts.length,
                            accountsLabel:
                              selectedAccounts.length === 1
                                ? t("goals.card.accountLabelOne")
                                : t("goals.card.accountLabelMany"),
                            pocketsCount: selectedPockets.length,
                            pocketsLabel:
                              selectedPockets.length === 1
                                ? t("goals.card.pocketLabelOne")
                                : t("goals.card.pocketLabelMany"),
                          })
                        : selectedAccounts.length > 0
                          ? `${selectedAccounts.length} ${selectedAccounts.length === 1 ? t("goals.card.accountLabelOne") : t("goals.card.accountLabelMany")}`
                          : `${selectedPockets.length} ${selectedPockets.length === 1 ? t("goals.card.pocketLabelOne") : t("goals.card.pocketLabelMany")}`}
                    </Text>
                    <Text
                      adjustsFontSizeToFit
                      minimumFontScale={0.8}
                      numberOfLines={1}
                      style={styles.accountsCardHeaderBalance}
                    >
                      {formatPrivacyAmount(
                        formatCurrency(totalLinkedBalance, currencyCode),
                        isPrivate,
                      )}
                    </Text>
                  </View>

                  {hasCurrencyMismatch && (
                    <View style={styles.mismatchBanner}>
                      <Text style={styles.mismatchBannerText}>
                        {t("goals.form.currencyMismatchWarning")}
                      </Text>
                    </View>
                  )}

                  <View style={styles.accountChipsWrapper}>
                    {selectedAccounts.map((account) => {
                      const isMismatch =
                        Boolean(account.currencyCode) &&
                        account.currencyCode !== currencyCode;
                      return (
                        <View
                          key={`acc-${account.id}`}
                          style={[
                            styles.accountChip,
                            isMismatch && styles.accountChipMismatched,
                          ]}
                        >
                          <View style={styles.accountChipLeft}>
                            <Landmark
                              color={
                                isMismatch
                                  ? theme.colors.warning
                                  : theme.colors.primary
                              }
                              size={14}
                            />
                            <Text numberOfLines={1} style={styles.accountChipName}>
                              {account.name}
                            </Text>
                            <Text
                              numberOfLines={1}
                              style={[
                                styles.accountChipBalance,
                                isMismatch && styles.accountChipBalanceMismatched,
                              ]}
                            >
                              {isMismatch
                                ? `(${account.currencyCode} • ${t("goals.form.notCounted")})`
                                : `(${formatPrivacyAmount(
                                    formatCurrency(account.currentBalanceMinorUnits, account.currencyCode),
                                    isPrivate,
                                  )})`}
                            </Text>
                          </View>
                          <Pressable
                            accessibilityLabel={`Unlink ${account.name}`}
                            accessibilityRole="button"
                            hitSlop={{ top: 13, bottom: 13, left: 13, right: 13 }}
                            onPress={() => removeAccount(account.id)}
                            style={styles.accountChipRemove}
                          >
                            <X color={theme.colors.textMuted} size={14} />
                          </Pressable>
                        </View>
                      );
                    })}

                    {selectedPockets.map((pocket) => {
                      const parent = accountById.get(pocket.accountId);
                      const isParentLinked = selectedAccountIds.includes(pocket.accountId);
                      const isMismatch =
                        Boolean(parent?.currencyCode) &&
                        parent?.currencyCode !== currencyCode;
                      return (
                        <View
                          key={`pock-${pocket.id}`}
                          style={[
                            styles.accountChip,
                            (isMismatch || isParentLinked) && styles.accountChipMismatched,
                          ]}
                        >
                          <View style={styles.accountChipLeft}>
                            <WalletCards
                              color={
                                isMismatch || isParentLinked
                                  ? theme.colors.warning
                                  : theme.colors.info
                              }
                              size={14}
                            />
                            <Text numberOfLines={1} style={styles.accountChipName}>
                              {pocket.name}
                            </Text>
                            <Text
                              numberOfLines={1}
                              style={[
                                styles.accountChipBalance,
                                (isMismatch || isParentLinked) && styles.accountChipBalanceMismatched,
                              ]}
                            >
                              {isMismatch
                                ? `(${parent?.currencyCode ?? "Other"} • ${t("goals.form.notCounted")})`
                                : isParentLinked
                                  ? `(${t("goals.form.includedInParentShort")})`
                                  : `(${parent?.name ? `${parent.name} • ` : ""}${formatPrivacyAmount(
                                      formatCurrency(pocket.currentBalanceMinorUnits, parent?.currencyCode ?? "PHP"),
                                      isPrivate,
                                    )})`}
                            </Text>
                          </View>
                          <Pressable
                            accessibilityLabel={`Unlink ${pocket.name}`}
                            accessibilityRole="button"
                            hitSlop={{ top: 13, bottom: 13, left: 13, right: 13 }}
                            onPress={() => removePocket(pocket.id)}
                            style={styles.accountChipRemove}
                          >
                            <X color={theme.colors.textMuted} size={14} />
                          </Pressable>
                        </View>
                      );
                    })}
                  </View>

                  <Pressable
                    onPress={() => {
                      Keyboard.dismiss();
                      setIsAccountPickerOpen(true);
                    }}
                    style={styles.manageAccountsButton}
                  >
                    <Plus color={theme.colors.primary} size={16} />
                    <Text style={styles.manageAccountsText}>
                      {t("goals.form.linkFundsButton")}
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <Pressable
                  onPress={() => {
                    Keyboard.dismiss();
                    setIsAccountPickerOpen(true);
                  }}
                  style={styles.pickerButton}
                >
                  <View style={styles.pickerLeft}>
                    <Landmark color={theme.colors.primary} size={18} />
                    <View>
                      <Text style={styles.pickerMainText}>
                        {t("goals.form.linkedFundsLabel")}
                      </Text>
                    </View>
                  </View>
                  <ChevronRight color={theme.colors.textSecondary} size={18} />
                </Pressable>
              )}
            </View>
          </WalkthroughTarget>

          {/* Target Completion Date */}
          <WalkthroughTarget id="goalFormDate">
            <View style={styles.formField}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>{t("goals.form.targetDateLabel")}</Text>
                <HelpIconButton
                  accessibilityHint="Shows how the target deadline is used"
                  accessibilityLabel="Target deadline help"
                  onPress={() => setHelpTopic("targetDeadline")}
                />
              </View>
              <View style={styles.datePickerRow}>
                <Pressable
                  onPress={() => {
                    Keyboard.dismiss();
                    setIsDatePickerOpen(true);
                  }}
                  style={[styles.pickerButton, { flex: 1 }]}
                >
                  <View style={styles.pickerLeft}>
                    <Calendar color={theme.colors.primary} size={18} />
                    <Text style={styles.pickerMainText}>
                      {targetDate
                        ? targetDate.toLocaleDateString(locale, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : t("goals.form.selectDate")}
                    </Text>
                  </View>
                  <ChevronRight color={theme.colors.textSecondary} size={18} />
                </Pressable>
                {targetDate && (
                  <Pressable
                    onPress={() => setTargetDate(null)}
                    style={styles.clearDateButton}
                  >
                    <Text style={styles.clearDateText}>{t("goals.form.clearDate")}</Text>
                  </Pressable>
                )}
              </View>
            </View>
          </WalkthroughTarget>

          {/* Icon & Color Selection */}
          <View style={styles.formField}>
            <Text style={styles.label}>{t("goals.form.appearanceLabel")}</Text>
            <View style={styles.appearanceCard}>
              <WalkthroughTarget id="goalFormIcon">
                <Pressable
                  accessibilityLabel={`Current icon: ${iconKey || "target"}. Tap to change icon.`}
                  accessibilityRole="button"
                  onPress={() => {
                    Keyboard.dismiss();
                    setIsIconPickerOpen(true);
                  }}
                  style={styles.iconSelectButton}
                >
                  <View
                    style={[
                      styles.iconCircle,
                      {
                        backgroundColor: `${activeColorHex}22`,
                        borderColor: `${activeColorHex}55`,
                      },
                    ]}
                  >
                    <IconHelper
                      color={activeColorHex}
                      name={iconKey || "target"}
                      size={24}
                    />
                  </View>
                  <View
                    style={[
                      styles.changeIconBadge,
                      {
                        backgroundColor: `${theme.colors.primary}15`,
                        borderColor: `${theme.colors.primary}40`,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.iconSelectText,
                        { color: theme.colors.primary },
                      ]}
                    >
                      {t("goals.form.changeIcon")}
                    </Text>
                  </View>
                </Pressable>
              </WalkthroughTarget>

              <WalkthroughTarget id="goalFormColor">
                <View style={styles.colorBlock}>
                  <Text style={styles.colorPaletteTitle}>
                    {t("goals.form.accentColor")}
                  </Text>
                  <Text style={styles.colorHelperText}>
                    {t("goals.form.choosePaletteColor")}
                  </Text>
                  <View style={styles.colorPalette}>
                    {hexColorsList.map((entry: HexColor) => {
                      const isSelected = hexColorsId === entry.id;
                      return (
                        <Pressable
                          key={entry.id}
                          accessibilityLabel={`Accent color ${entry.name} (${entry.hex})`}
                          accessibilityRole="button"
                          onPress={() => setHexColorsId(entry.id)}
                          style={[
                            styles.colorSwatch,
                            { backgroundColor: entry.hex },
                            isSelected
                              ? styles.colorSwatchSelected
                              : styles.colorSwatchUnselected,
                          ]}
                        >
                          {isSelected ? (
                            <Check
                              color="#FFFFFF"
                              size={14}
                              strokeWidth={3}
                            />
                          ) : null}
                        </Pressable>
                      );
                    })}
                    <Pressable
                      accessibilityLabel={t("goals.form.addCustomColor")}
                      accessibilityRole="button"
                      onPress={() => {
                        Keyboard.dismiss();
                        setIsColorFormOpen(true);
                      }}
                      style={({ pressed }) => [
                        styles.addColorSwatch,
                        { borderColor: theme.colors.primary },
                        pressed && styles.addColorSwatchPressed,
                      ]}
                    >
                      <Plus
                        color={theme.colors.primary}
                        size={16}
                        strokeWidth={2.5}
                      />
                    </Pressable>
                  </View>
                </View>
              </WalkthroughTarget>
            </View>
          </View>
          </View>
        </KeyboardAwareFormPreset>
        <GoalFormWalkthroughOverlay
          onNext={walkthrough.nextStep}
          onPrev={walkthrough.prevStep}
          onSkip={walkthrough.skipWalkthrough}
          step={walkthrough.currentStep}
          stepIndex={walkthrough.activeStepIndex}
          targetLayout={walkthrough.activeTargetLayout}
          totalSteps={walkthrough.totalSteps}
          visible={walkthrough.isWalkthroughActive}
        />
      </FullScreenFormModal>

      <AmountCalculatorModal
          currencyCode={currencyCode}
          initialMinorUnits={targetAmountMinorUnits}
          onClose={() => setIsCalculatorOpen(false)}
          onConfirm={(minorUnits: number) => {
            setTargetAmountMinorUnits(minorUnits);
            setIsCalculatorOpen(false);
          }}
          title={t("goals.form.targetAmountLabel")}
          visible={isCalculatorOpen}
        />

        {/* Multi-Account & Pocket Picker Modal */}
        <GoalAccountPickerModal
          accounts={accounts}
          currencyCode={currencyCode}
          pockets={pockets}
          onClose={() => setIsAccountPickerOpen(false)}
          onConfirm={(accountIds, pocketIds) => {
            setSelectedAccountIds(accountIds);
            setSelectedPocketIds(pocketIds);
          }}
          selectedAccountIds={selectedAccountIds}
          selectedPocketIds={selectedPocketIds}
          visible={isAccountPickerOpen}
        />

        <CurrencyPickerModal
          onClose={() => setIsCurrencyPickerOpen(false)}
          onSelect={(code) => {
            if (code !== currencyCode) {
              const oldDecimals = getCurrencyMinorUnitExponent(currencyCode);
              const newDecimals = getCurrencyMinorUnitExponent(code);
              const decimalDiff = newDecimals - oldDecimals;

              if (decimalDiff !== 0) {
                setTargetAmountMinorUnits((prev) => {
                  if (prev <= 0) return prev;
                  const scaled =
                    decimalDiff > 0
                      ? Math.round(prev * 10 ** decimalDiff)
                      : Math.round(prev / 10 ** -decimalDiff);
                  return Math.max(1, scaled);
                });
              }
              setCurrencyCode(code);
              setSelectedAccountIds([]);
              setSelectedPocketIds([]);
            }
            setIsCurrencyPickerOpen(false);
          }}
          selectedCode={currencyCode}
          visible={isCurrencyPickerOpen}
        />

        <DatePickerModal
          onClose={() => setIsDatePickerOpen(false)}
          onSelectDate={(isoString: string) => {
            setTargetDate(parseDateString(isoString));
            setIsDatePickerOpen(false);
          }}
          selectedDate={targetDate ? toDateString(targetDate) : undefined}
          title={t("goals.form.targetDateModalTitle")}
          visible={isDatePickerOpen}
        />

        <IconPickerModal
          onClose={() => setIsIconPickerOpen(false)}
          onSelectIcon={(icon) => {
            setIconKey(icon);
            setIsIconPickerOpen(false);
          }}
          selectedIcon={iconKey}
          themeColor={activeColorHex}
          visible={isIconPickerOpen}
        />

        <HexColorFormModal
          onClose={() => setIsColorFormOpen(false)}
          onSave={handleSaveCustomColor}
          visible={isColorFormOpen}
        />

        <InfoModal
          message={
            helpTopic === "linkedFunds"
              ? t("goals.form.helpLinkedMessage")
              : helpTopic === "targetDeadline"
                ? t("goals.form.helpDeadlineMessage")
                : ""
          }
          onClose={() => setHelpTopic(null)}
          title={
            helpTopic === "linkedFunds"
              ? t("goals.form.helpLinkedTitle")
              : helpTopic === "targetDeadline"
                ? t("goals.form.helpDeadlineTitle")
                : ""
          }
          visible={helpTopic !== null}
        />

      <WalkthroughIntroModal
        visible={visible && !initialGoal && walkthroughIntro.isIntroVisible}
        title={t("goalFormWalkthrough.introTitle")}
        subtitle={t("goalFormWalkthrough.introSubtitle")}
        message={t("goalFormWalkthrough.introMessage")}
        icon={<Target color={theme.colors.primary} size={32} />}
        onStart={walkthroughIntro.handleStart}
        onSkip={walkthroughIntro.handleSkip}
      />
    </>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      padding: theme.spacing.lg,
      paddingBottom: theme.spacing.xxl,
    },
    formFields: {
      gap: theme.spacing.xl,
    },
    formField: {
      gap: theme.spacing.sm,
    },
    scrollContentNoteFocused: {
      paddingBottom: 160,
    },
    errorBanner: {
      backgroundColor: `${theme.colors.danger}15`,
      borderRadius: theme.borderRadius.medium,
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: `${theme.colors.danger}30`,
    },
    errorText: {
      color: theme.colors.danger,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.medium,
    },
    label: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.medium,
    },
    labelRow: {
      alignItems: "center",
      flexDirection: "row",
      gap: 6,
    },
    input: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.base,
    },
    textArea: {
      minHeight: 70,
      textAlignVertical: "top",
    },
    pickerButton: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    pickerLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    pickerMainText: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.medium,
    },
    pickerSubText: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      marginTop: 2,
    },
    accountsCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.md,
      gap: theme.spacing.sm,
    },
    accountsCardHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingBottom: theme.spacing.xs,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      gap: theme.spacing.sm,
    },
    accountsCardHeaderTitle: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
      textTransform: "uppercase",
      letterSpacing: 0.5,
      flex: 1,
      minWidth: 0,
    },
    accountsCardHeaderBalance: {
      color: theme.colors.success,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.bold,
      flexShrink: 0,
    },
    mismatchBanner: {
      backgroundColor: `${theme.colors.warning}15`,
      borderRadius: theme.borderRadius.medium,
      padding: theme.spacing.sm,
      borderWidth: 1,
      borderColor: `${theme.colors.warning}30`,
      marginBottom: theme.spacing.xs,
    },
    mismatchBannerText: {
      color: theme.colors.warning,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.medium,
    },
    accountChipsWrapper: {
      gap: theme.spacing.xs,
    },
    accountChip: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.borderRadius.small,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 6,
      gap: theme.spacing.xs,
    },
    accountChipMismatched: {
      borderColor: `${theme.colors.warning}60`,
      borderWidth: 1,
      backgroundColor: `${theme.colors.warning}08`,
    },
    accountChipLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      flex: 1,
      minWidth: 0,
    },
    accountChipName: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.medium,
      flexShrink: 1,
    },
    accountChipBalance: {
      color: theme.colors.textSecondary,
      fontSize: 11,
      flexShrink: 1,
    },
    accountChipBalanceMismatched: {
      color: theme.colors.warning,
    },
    accountChipRemove: {
      padding: 2,
      flexShrink: 0,
    },
    manageAccountsButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 4,
      paddingVertical: theme.spacing.xs,
      backgroundColor: `${theme.colors.primary}10`,
      borderRadius: theme.borderRadius.small,
      marginTop: 4,
    },
    manageAccountsText: {
      color: theme.colors.primary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    datePickerRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
    },
    clearDateButton: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderRadius: theme.borderRadius.medium,
      backgroundColor: theme.colors.surfaceElevated,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    clearDateText: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.medium,
    },
    appearanceCard: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      gap: theme.spacing.lg,
      padding: theme.spacing.md,
    },
    colorBlock: {
      gap: theme.spacing.xs,
    },
    colorHelperText: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      lineHeight: theme.typography.lineHeight.xs * 1.2,
    },
    iconSelectButton: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      gap: 6,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.sm,
    },
    iconCircle: {
      width: 52,
      height: 52,
      borderRadius: theme.borderRadius.round,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
    },
    changeIconBadge: {
      borderRadius: 999,
      borderWidth: 1,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    iconSelectText: {
      fontSize: 11,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    colorPaletteTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.medium,
    },
    colorPalette: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      paddingTop: theme.spacing.xs,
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
    colorSwatchUnselected: {},
    colorSwatchSelected: {
      borderColor: theme.colors.textPrimary,
      borderWidth: 2.5,
      transform: [{ scale: 1.06 }],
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
      transform: [{ scale: 0.96 }],
    },
  });
}
