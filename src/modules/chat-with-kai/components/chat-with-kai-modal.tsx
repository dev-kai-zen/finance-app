import React, { useEffect, useRef, useState } from "react";
import {
  FlatList,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  RotateCcw,
  SendHorizontal,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react-native";
import { useRouter } from "expo-router";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useRegisterActiveModal } from "@/hooks";
import { useLocalization } from "@/infrastructure/localization";
import type {
  ChatSavedTransactionResult,
  ChatWithKaiModalProps,
  ParsedTransactionProposal,
} from "../types/chat-with-kai.types";
import { useChatWithKai } from "../hooks/use-chat-with-kai";
import { isChatAutoSaveScopeValid } from "../utils/chat-session-store";
import {
  buildChatProposalUpdateFromSaved,
  resolveChatEditTarget,
  resolveChatProposalSignedAmount,
} from "../utils/chat-saved-transaction";
import { validateProposalReferences } from "../utils/validate-proposal-references";
import { ChatMessageBubble } from "./chat-message-bubble";
import {
  getTransactionById,
  type CreateTransactionInput,
  type CreateTransferInput,
} from "@/modules/transactions";
import { CategoryPickerModal } from "@/modules/categories";
import {
  KaiChatSettingsModal,
  useChatTransactionMode,
  useDefaultAccounts,
} from "@/modules/settings";

export function ChatWithKaiModal(props: ChatWithKaiModalProps) {
  useRegisterActiveModal(props.visible);
  if (!props.visible) return null;
  return <ChatWithKaiModalContent {...props} />;
}

function ChatWithKaiModalContent({
  visible,
  onClose,
  accounts,
  pockets = [],
  categories,
  defaultExpenseAccountId: propsDefaultExpenseAccountId,
  defaultIncomeAccountId: propsDefaultIncomeAccountId,
  defaultExpensePocketId: propsDefaultExpensePocketId,
  defaultIncomePocketId: propsDefaultIncomePocketId,
  defaultCurrency = "PHP",
  onEditInForm,
  onSaveTransaction,
  onSaveTransfer,
  onDeleteTransaction,
}: ChatWithKaiModalProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { locale, t } = useLocalization();
  const defaultAccounts = useDefaultAccounts();
  const { mode, setMode } = useChatTransactionMode();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const effectiveDefaultExpenseAccountId =
    propsDefaultExpenseAccountId !== undefined
      ? propsDefaultExpenseAccountId
      : defaultAccounts.defaultExpenseAccountId;
  const effectiveDefaultIncomeAccountId =
    propsDefaultIncomeAccountId !== undefined
      ? propsDefaultIncomeAccountId
      : defaultAccounts.defaultIncomeAccountId;
  const effectiveDefaultExpensePocketId =
    propsDefaultExpensePocketId !== undefined
      ? propsDefaultExpensePocketId
      : defaultAccounts.defaultExpensePocketId;
  const effectiveDefaultIncomePocketId =
    propsDefaultIncomePocketId !== undefined
      ? propsDefaultIncomePocketId
      : defaultAccounts.defaultIncomePocketId;

  const listRef = useRef<FlatList>(null);
  const inputRef = useRef<TextInput>(null);
  const [pickerTargetMessageId, setPickerTargetMessageId] = useState<string | null>(null);

  const handleAutoSave = async (
    proposal: ParsedTransactionProposal,
  ): Promise<string | null> => {
    try {
      if (!isChatAutoSaveScopeValid()) {
        return null;
      }
      if (proposal.type === "transfer") {
        if (!onSaveTransfer || !proposal.transferAccountId) return null;
        if (!isChatAutoSaveScopeValid()) {
          return null;
        }
        const transferInput: CreateTransferInput = {
          fromAccountId: proposal.accountId,
          toAccountId: proposal.transferAccountId,
          amountMinorUnits: proposal.amountMinorUnits,
          name: proposal.name ?? null,
          note: proposal.note ?? null,
          occurredAt: proposal.occurredAt ?? new Date(),
        };
        const res = await onSaveTransfer(transferInput);
        if (typeof res === "string" && res.length > 0) return res;
        return null;
      }

      if (!isChatAutoSaveScopeValid()) {
        return null;
      }
      const txInput: CreateTransactionInput = {
        accountId: proposal.accountId,
        pocketId: proposal.pocketId ?? null,
        categoryId: proposal.categoryId ?? null,
        type: proposal.type as "expense" | "income",
        amountMinorUnits: resolveChatProposalSignedAmount(proposal),
        currencyCode: proposal.currencyCode,
        name: proposal.name ?? null,
        note: proposal.note ?? null,
        occurredAt: proposal.occurredAt ?? new Date(),
      };
      const res = await onSaveTransaction(txInput);
      if (typeof res === "string" && res.length > 0) return res;
      return null;
    } catch {
      return null;
    }
  };

  const {
    messages,
    inputText,
    setInputText,
    processing,
    sendMessage,
    markProposalSaved,
    updateProposalData,
    markProposalDeleted,
    assignCategoryToProposal,
    updateProposalCategory,
    confirmReassignKeyword,
    dismissReassignKeyword,
    clearConversation,
    reloadKeywords,
  } = useChatWithKai(
    {
      accounts,
      pockets,
      categories,
      defaultExpenseAccountId: effectiveDefaultExpenseAccountId,
      defaultIncomeAccountId: effectiveDefaultIncomeAccountId,
      defaultExpensePocketId: effectiveDefaultExpensePocketId,
      defaultIncomePocketId: effectiveDefaultIncomePocketId,
      defaultCurrency,
      language: (locale as "en" | "fil" | "es") || "en",
    },
    {
      mode,
      onAutoSave: handleAutoSave,
    },
  );

  const activePickerMessage = pickerTargetMessageId
    ? messages.find((m) => m.id === pickerTargetMessageId)
    : null;
  const activePickerType =
    activePickerMessage?.partialProposal?.type === "income" ? "income" : "expense";

  useEffect(() => {
    if (visible && messages.length > 0) {
      const timer = setTimeout(() => {
        listRef.current?.scrollToEnd({ animated: true });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [visible, messages.length]);

  const handleRetryUserMessage = (text: string) => {
    setInputText(text);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
  };

  const handleEdit = (proposal: ParsedTransactionProposal) => {
    setSaveError(null);

    let resolved;
    try {
      resolved = resolveChatEditTarget(proposal, (id) =>
        getTransactionById(id, { includeBalances: false }),
      );
    } catch (error) {
      setSaveError(
        error instanceof Error && error.message
          ? error.message
          : t("chatWithKai.transactionNotFound"),
      );
      return;
    }

    if (!resolved.ok) {
      setSaveError(t("chatWithKai.transactionNotFound"));
      return;
    }

    const targetMsg = messages.find(
      (m) => m.proposal === proposal || m.partialProposal === proposal,
    );

    onClose();
    onEditInForm(
      resolved.item,
      (updatedData?: ChatSavedTransactionResult) => {
        if (targetMsg) {
          if (updatedData) {
            updateProposalData(
              targetMsg.id,
              buildChatProposalUpdateFromSaved(proposal, updatedData),
            );
          } else {
            markProposalSaved(targetMsg.id);
          }
        }
      },
      resolved.isEditing,
    );
  };

  const handleSave = async (
    proposal: ParsedTransactionProposal,
  ): Promise<boolean> => {
    setSaveError(null);
    const referenceError = validateProposalReferences(
      proposal,
      accounts,
      pockets,
      categories,
    );
    if (referenceError) {
      setSaveError(referenceError);
      return false;
    }

    try {
      if (proposal.type === "transfer") {
        if (!onSaveTransfer || !proposal.transferAccountId) {
          handleEdit(proposal);
          return false;
        }

        const transferInput: CreateTransferInput = {
          fromAccountId: proposal.accountId,
          toAccountId: proposal.transferAccountId,
          fromPocketId: proposal.pocketId ?? null,
          toPocketId: proposal.transferPocketId ?? null,
          amountMinorUnits: proposal.amountMinorUnits,
          name: proposal.name ?? null,
          note: proposal.note ?? null,
          occurredAt: proposal.occurredAt ?? new Date(),
        };

        const res = await onSaveTransfer(transferInput);
        const success = Boolean(res);
        if (success) {
          const targetMsg = messages.find((m) => m.proposal === proposal);
          if (targetMsg) {
            markProposalSaved(
              targetMsg.id,
              typeof res === "string" ? res : undefined,
            );
          }
        } else {
          setSaveError(
            "Could not save this transfer. Tap Edit to review its details.",
          );
        }
        return success;
      }

      // Expense or Income
      const txInput: CreateTransactionInput = {
        accountId: proposal.accountId,
        pocketId: proposal.pocketId ?? null,
        categoryId: proposal.categoryId ?? null,
        type: proposal.type as "expense" | "income",
        amountMinorUnits: resolveChatProposalSignedAmount(proposal),
        currencyCode: proposal.currencyCode,
        name: proposal.name ?? null,
        note: proposal.note ?? null,
        occurredAt: proposal.occurredAt ?? new Date(),
      };

      const res = await onSaveTransaction(txInput);
      const success = Boolean(res);
      if (success) {
        const targetMsg = messages.find((m) => m.proposal === proposal);
        if (targetMsg) {
          markProposalSaved(
            targetMsg.id,
            typeof res === "string" ? res : undefined,
          );
        }
      } else {
        setSaveError(
          "Could not save this transaction. Tap Edit to review its details.",
        );
      }
      return success;
    } catch (error) {
      setSaveError(
        error instanceof Error && error.message
          ? error.message
          : "Could not save this transaction. Tap Edit to review its details.",
      );
      return false;
    }
  };

  const handleDelete = async (
    proposal: ParsedTransactionProposal,
  ): Promise<boolean> => {
    if (!proposal.transactionId || !onDeleteTransaction) return false;
    try {
      const ok = await onDeleteTransaction(proposal.transactionId);
      if (ok) {
        const targetMsg = messages.find(
          (m) =>
            m.proposal === proposal ||
            m.proposal?.transactionId === proposal.transactionId,
        );
        if (targetMsg) {
          markProposalDeleted(targetMsg.id);
        }
      }
      return ok;
    } catch {
      return false;
    }
  };

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      presentationStyle="pageSheet"
      visible={visible}
    >
      <View
        style={[
          styles.modalRoot,
          {
            paddingTop: insets.top,
            paddingRight: insets.right,
            paddingLeft: insets.left,
          },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIcon}>
              <Sparkles color={theme.colors.onPrimary} size={18} />
            </View>
            <Text numberOfLines={1} style={styles.headerTitle}>
              {t("chatWithKai.modalTitle")}
            </Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              accessibilityLabel="Reset conversation"
              accessibilityRole="button"
              onPress={clearConversation}
              style={({ pressed }) => [
                styles.iconButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <RotateCcw color={theme.colors.textMuted} size={18} />
            </Pressable>

            <Pressable
              accessibilityLabel={t("chatWithKai.settingsTitle")}
              accessibilityRole="button"
              onPress={() => setIsSettingsOpen(true)}
              style={({ pressed }) => [
                styles.iconButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <SlidersHorizontal color={theme.colors.textMuted} size={18} />
            </Pressable>

            <Pressable
              accessibilityLabel="Close"
              accessibilityRole="button"
              onPress={onClose}
              style={({ pressed }) => [
                styles.iconButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <X color={theme.colors.textPrimary} size={20} />
            </Pressable>
          </View>
        </View>

        {/* Messages Stream */}
        <KeyboardAvoidingView
          behavior="padding"
          keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
          style={styles.keyboardContainer}
        >
          <FlatList
            ref={listRef}
            contentContainerStyle={[
              styles.listContent,
              { paddingBottom: theme.spacing.lg },
            ]}
            data={messages}
            keyExtractor={(item) => item.id}
            onContentSizeChange={() => {
              listRef.current?.scrollToEnd({ animated: true });
            }}
            renderItem={({ item }) => (
              <ChatMessageBubble
                categories={categories}
                defaultCurrency={defaultCurrency}
                message={item}
                mode={mode}
                onConfirmReassignKeyword={confirmReassignKeyword}
                onDelete={handleDelete}
                onDismissReassignKeyword={dismissReassignKeyword}
                onEdit={handleEdit}
                onRequestCategoryPicker={(msgId) => {
                  setPickerTargetMessageId(msgId);
                }}
                onRetryUserMessage={handleRetryUserMessage}
                onSave={handleSave}
                onSelectAmount={(amount) => sendMessage(amount.toString())}
                onSelectCategoryForProposal={(msgId, cat) => {
                  void assignCategoryToProposal(msgId, cat);
                }}
                onSelectPrompt={(p) => sendMessage(p)}
              />
            )}
            showsVerticalScrollIndicator={false}
          />

          {saveError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{saveError}</Text>
              <Pressable
                accessibilityLabel="Dismiss error"
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => setSaveError(null)}
              >
                <X color={theme.colors.danger} size={16} />
              </Pressable>
            </View>
          ) : null}

          {/* Input Bar */}
          <View
            style={[
              styles.inputBar,
              { paddingBottom: Math.max(insets.bottom, theme.spacing.sm) },
            ]}
          >
            <TextInput
              ref={inputRef}
              accessibilityLabel="Type your transaction message"
              editable={!processing}
              multiline={false}
              onChangeText={setInputText}
              onSubmitEditing={() => sendMessage()}
              placeholder={t("chatWithKai.inputPlaceholder")}
              placeholderTextColor={theme.colors.textMuted}
              returnKeyType="send"
              style={styles.textInput}
              value={inputText}
            />

            <Pressable
              accessibilityLabel="Send message"
              accessibilityRole="button"
              disabled={processing || !inputText.trim()}
              onPress={() => sendMessage()}
              style={({ pressed }) => [
                styles.sendButton,
                !inputText.trim() && styles.sendButtonDisabled,
                pressed && styles.buttonPressed,
              ]}
            >
              <SendHorizontal
                color={
                  inputText.trim()
                    ? theme.colors.onPrimary
                    : theme.colors.textMuted
                }
                size={18}
              />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </View>

      <CategoryPickerModal
        categories={categories}
        onClose={() => setPickerTargetMessageId(null)}
        onSelectCategory={(category) => {
          if (pickerTargetMessageId) {
            const targetMsg = messages.find(
              (m) => m.id === pickerTargetMessageId,
            );
            if (targetMsg?.partialProposal) {
              void assignCategoryToProposal(pickerTargetMessageId, category);
            } else if (targetMsg?.proposal) {
              void updateProposalCategory(pickerTargetMessageId, category);
            }
            setPickerTargetMessageId(null);
          }
        }}
        title={t("chatWithKai.filterCategory") || "Select Category"}
        type={activePickerType}
        visible={pickerTargetMessageId !== null}
      />

      <KaiChatSettingsModal
        mode={mode}
        onClose={() => setIsSettingsOpen(false)}
        onOpenKnowledge={() => {
          onClose();
          router.push("/kai-knowledge");
        }}
        onSelectMode={(newMode) => {
          setMode(newMode);
        }}
        visible={isSettingsOpen}
      />
    </Modal>
  );
}

export const ChatToEncodeModal = ChatWithKaiModal;

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    modalRoot: {
      backgroundColor: theme.colors.background,
      flex: 1,
    },
    header: {
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderBottomColor: theme.colors.border,
      borderBottomWidth: 1,
      flexDirection: "row",
      justifyContent: "space-between",
      paddingLeft: theme.spacing.md,
      paddingRight: theme.spacing.lg,
      paddingVertical: theme.spacing.sm,
    },
    headerLeft: {
      alignItems: "center",
      flex: 1,
      flexDirection: "row",
      gap: theme.spacing.sm,
      marginRight: theme.spacing.sm,
    },
    headerIcon: {
      alignItems: "center",
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.round,
      height: 36,
      justifyContent: "center",
      width: 36,
    },
    headerTitle: {
      color: theme.colors.textPrimary,
      fontSize: 16,
      fontWeight: "700",
    },
    headerActions: {
      alignItems: "center",
      flexDirection: "row",
      gap: 6,
    },
    iconButton: {
      alignItems: "center",
      borderRadius: theme.borderRadius.round,
      height: 36,
      justifyContent: "center",
      width: 36,
    },
    buttonPressed: {
      opacity: 0.7,
    },
    keyboardContainer: {
      flex: 1,
    },
    listContent: {
      paddingHorizontal: theme.spacing.md,
      paddingTop: theme.spacing.md,
    },
    errorBanner: {
      alignItems: "center",
      backgroundColor: `${theme.colors.danger}14`,
      borderTopColor: `${theme.colors.danger}40`,
      borderTopWidth: 1,
      flexDirection: "row",
      gap: theme.spacing.sm,
      justifyContent: "space-between",
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },
    errorBannerText: {
      color: theme.colors.danger,
      flex: 1,
      fontSize: 13,
      lineHeight: 18,
    },
    inputBar: {
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderTopColor: theme.colors.border,
      borderTopWidth: 1,
      flexDirection: "row",
      gap: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      paddingTop: theme.spacing.sm,
    },
    textInput: {
      backgroundColor: theme.colors.surfaceElevated,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.round,
      borderWidth: 1,
      color: theme.colors.textPrimary,
      flex: 1,
      fontSize: 14,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: Platform.OS === "ios" ? 10 : 8,
    },
    sendButton: {
      alignItems: "center",
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.round,
      height: 40,
      justifyContent: "center",
      width: 40,
    },
    sendButtonDisabled: {
      backgroundColor: theme.colors.surfaceElevated,
      opacity: 0.5,
    },
  });
}
