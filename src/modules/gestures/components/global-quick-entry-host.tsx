import React, {
  useCallback,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { DeviceEventEmitter, Platform } from "react-native";
import { useAccounts } from "@/modules/accounts";
import { useCategories } from "@/modules/categories";
import { useCurrencyPreferences } from "@/modules/currencies";
import {
  TransactionFormModal,
  useTransactionPresets,
  useTransactions,
  type CreateTransactionInput,
  type CreateTransferInput,
  type TransactionAttachmentChanges,
  type TransactionListItem,
  type TransactionPresetSubmission,
  type TransactionType,
} from "@/modules/transactions";
import {
  buildChatSavedTransactionResult,
  buildChatSavedTransferResult,
  ChatWithKaiModal,
  type ChatSavedTransactionResult,
} from "@/modules/chat-with-kai";
import { useShakeActionSetting } from "@/modules/settings";
import { useAppLock } from "@/modules/security";
import { useIsAnyModalActive } from "@/hooks";
import { QuickEntryContext } from "../context/quick-entry-context";
import { useShakeGesture } from "../hooks/use-shake-gesture";

export function QuickEntryProvider({ children }: PropsWithChildren) {
  const { shakeAction } = useShakeActionSetting();
  const { isLocked } = useAppLock();
  const isAnyModalActive = useIsAnyModalActive();

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [modalMode, setModalMode] = useState<TransactionType>("expense");
  const [prefilledTransaction, setPrefilledTransaction] =
    useState<TransactionListItem | null>(null);
  const [isEditingTransaction, setIsEditingTransaction] = useState(false);
  const [onChatEditSaved, setOnChatEditSaved] =
    useState<((saved: ChatSavedTransactionResult) => void) | null>(null);
  const returnToChatOnFormCloseRef = useRef(false);

  const isQuickEntryOpen = isChatOpen || isFormOpen || isTransitioning;

  const openChatWithKai = useCallback(() => {
    setIsFormOpen(false);
    setIsTransitioning(false);
    setIsChatOpen(true);
  }, []);

  const openManualEntry = useCallback((mode: TransactionType = "expense") => {
    setIsChatOpen(false);
    setIsTransitioning(false);
    setPrefilledTransaction(null);
    setIsEditingTransaction(false);
    setModalMode(mode);
    setIsFormOpen(true);
  }, []);

  const closeQuickEntry = useCallback(() => {
    setIsChatOpen(false);
    setIsFormOpen(false);
    setIsTransitioning(false);
    setPrefilledTransaction(null);
    setIsEditingTransaction(false);
    returnToChatOnFormCloseRef.current = false;
  }, []);

  const triggerShakeAction = useCallback(() => {
    if (shakeAction === "chat_with_kai") {
      openChatWithKai();
    } else if (shakeAction === "manual_entry") {
      openManualEntry("expense");
    }
  }, [shakeAction, openChatWithKai, openManualEntry]);

  // Hook up shake sensor
  useShakeGesture({
    enabled:
      shakeAction !== "disabled" &&
      !isQuickEntryOpen &&
      !isLocked &&
      !isAnyModalActive,
    onShake: triggerShakeAction,
  });

  const contextValue = useMemo(
    () => ({
      openChatWithKai,
      openManualEntry,
      triggerShakeAction,
      closeQuickEntry,
      isQuickEntryOpen,
    }),
    [
      openChatWithKai,
      openManualEntry,
      triggerShakeAction,
      closeQuickEntry,
      isQuickEntryOpen,
    ],
  );

  return (
    <QuickEntryContext.Provider value={contextValue}>
      {children}
      {isQuickEntryOpen ? (
        <QuickEntryActiveModals
          isChatOpen={isChatOpen}
          isEditingTransaction={isEditingTransaction}
          isFormOpen={isFormOpen}
          modalMode={modalMode}
          onChatEditSaved={onChatEditSaved}
          prefilledTransaction={prefilledTransaction}
          returnToChatOnFormCloseRef={returnToChatOnFormCloseRef}
          setIsChatOpen={setIsChatOpen}
          setIsEditingTransaction={setIsEditingTransaction}
          setIsFormOpen={setIsFormOpen}
          setIsTransitioning={setIsTransitioning}
          setModalMode={setModalMode}
          setOnChatEditSaved={setOnChatEditSaved}
          setPrefilledTransaction={setPrefilledTransaction}
        />
      ) : null}
    </QuickEntryContext.Provider>
  );
}

interface QuickEntryActiveModalsProps {
  isChatOpen: boolean;
  isEditingTransaction: boolean;
  isFormOpen: boolean;
  modalMode: TransactionType;
  onChatEditSaved: ((saved: ChatSavedTransactionResult) => void) | null;
  prefilledTransaction: TransactionListItem | null;
  returnToChatOnFormCloseRef: React.MutableRefObject<boolean>;
  setIsChatOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setIsEditingTransaction: React.Dispatch<React.SetStateAction<boolean>>;
  setIsFormOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setIsTransitioning: React.Dispatch<React.SetStateAction<boolean>>;
  setModalMode: React.Dispatch<React.SetStateAction<TransactionType>>;
  setOnChatEditSaved: React.Dispatch<
    React.SetStateAction<((saved: ChatSavedTransactionResult) => void) | null>
  >;
  setPrefilledTransaction: React.Dispatch<
    React.SetStateAction<TransactionListItem | null>
  >;
}

function QuickEntryActiveModals({
  isChatOpen,
  isEditingTransaction,
  isFormOpen,
  modalMode,
  onChatEditSaved,
  prefilledTransaction,
  returnToChatOnFormCloseRef,
  setIsChatOpen,
  setIsEditingTransaction,
  setIsFormOpen,
  setIsTransitioning,
  setModalMode,
  setOnChatEditSaved,
  setPrefilledTransaction,
}: QuickEntryActiveModalsProps) {
  const {
    accounts,
    pockets,
    loading: accountsLoading,
    refresh: refreshAccounts,
  } = useAccounts();
  const {
    categories,
    loading: categoriesLoading,
    refresh: refreshCategories,
  } = useCategories();
  const { preferences: currencyPrefs } = useCurrencyPreferences();

  const {
    presets,
    archivedPresets,
    sortBy: presetSortBy,
    setSortBy: setPresetSortBy,
    loading: presetsLoading,
    pending: presetPending,
    error: presetError,
    clearError: clearPresetError,
    savePreset,
    archivePreset,
    deletePreset,
    restorePreset,
    permanentlyDeletePreset,
    reorderPresets,
  } = useTransactionPresets();

  const {
    recordTransaction: handleSaveTx,
    recordTransfer: handleSaveTransfer,
    editTransaction,
    editTransfer,
    deleteTx,
    error: transactionError,
    clearError: clearTransactionError,
    pendingAction,
    refresh: refreshTransactions,
  } = useTransactions({ skipQuery: true });

  const notifyChange = useCallback(() => {
    refreshAccounts();
    void refreshTransactions();
  }, [refreshAccounts, refreshTransactions]);

  const handleSaveTransaction = useCallback(
    async (
      input: CreateTransactionInput,
      preset?: TransactionPresetSubmission,
      attachmentChanges?: TransactionAttachmentChanges,
    ) => {
      const id = await handleSaveTx(input, preset, attachmentChanges);
      if (id) {
        notifyChange();
      }
      return id;
    },
    [handleSaveTx, notifyChange],
  );

  const handleSaveTransferAction = useCallback(
    async (
      input: CreateTransferInput,
      preset?: TransactionPresetSubmission,
      attachmentChanges?: TransactionAttachmentChanges,
    ) => {
      const id = await handleSaveTransfer(input, preset, attachmentChanges);
      if (id) {
        notifyChange();
      }
      return id;
    },
    [handleSaveTransfer, notifyChange],
  );

  const handleFormSaveTransaction = useCallback(
    async (
      input: CreateTransactionInput,
      preset?: TransactionPresetSubmission,
      attachmentChanges?: TransactionAttachmentChanges,
    ): Promise<boolean> => {
      const id = await handleSaveTx(input, preset, attachmentChanges);
      if (id) {
        notifyChange();
        onChatEditSaved?.(
          buildChatSavedTransactionResult({
            id: typeof id === "string" ? id : undefined,
            input,
            accounts,
            pockets,
            categories,
          }),
        );
        setOnChatEditSaved(null);
        return true;
      }
      return false;
    },
    [
      handleSaveTx,
      notifyChange,
      categories,
      accounts,
      pockets,
      onChatEditSaved,
      setOnChatEditSaved,
    ],
  );

  const handleFormSaveTransfer = useCallback(
    async (
      input: CreateTransferInput,
      preset?: TransactionPresetSubmission,
      attachmentChanges?: TransactionAttachmentChanges,
    ): Promise<boolean> => {
      const id = await handleSaveTransfer(input, preset, attachmentChanges);
      if (id) {
        notifyChange();
        onChatEditSaved?.(
          buildChatSavedTransferResult({
            id: typeof id === "string" ? id : undefined,
            input,
            accounts,
            pockets,
            defaultCurrency: currencyPrefs.defaultCurrency,
          }),
        );
        setOnChatEditSaved(null);
        return true;
      }
      return false;
    },
    [
      handleSaveTransfer,
      notifyChange,
      accounts,
      pockets,
      currencyPrefs.defaultCurrency,
      onChatEditSaved,
      setOnChatEditSaved,
    ],
  );

  const handleDeleteTransaction = useCallback(
    async (id: string) => {
      const success = await deleteTx(id);
      if (success) {
        notifyChange();
      }
      return success;
    },
    [deleteTx, notifyChange],
  );

  return (
    <>
      {/* Global Chat with Kai Modal */}
      {isChatOpen ? (
        <ChatWithKaiModal
          accounts={accounts}
          categories={categories}
          defaultCurrency={currencyPrefs.defaultCurrency}
          onClose={() => setIsChatOpen(false)}
          onDeleteTransaction={handleDeleteTransaction}
          onEditInForm={(prefilled, onSaved, isEditing = false) => {
            returnToChatOnFormCloseRef.current = true;
            setPrefilledTransaction(prefilled);
            setIsEditingTransaction(isEditing);
            setModalMode((prefilled?.type as TransactionType) ?? "expense");
            setOnChatEditSaved(() => onSaved);
            setIsTransitioning(true);
            setIsChatOpen(false);
            setTimeout(
              () => {
                setIsFormOpen(true);
                setIsTransitioning(false);
              },
              Platform.OS === "ios" ? 250 : 80,
            );
          }}
          onSaveTransaction={handleSaveTransaction}
          onSaveTransfer={handleSaveTransferAction}
          pockets={pockets}
          visible={isChatOpen}
        />
      ) : null}

      {/* Global Manual Entry Transaction Modal */}
      {isFormOpen ? (
        <TransactionFormModal
          accounts={accounts}
          archivedPresets={archivedPresets}
          categories={categories}
          error={transactionError}
          initialTransaction={prefilledTransaction}
        initialType={modalMode}
        isEditing={isEditingTransaction}
        onChangePresetSortBy={setPresetSortBy}
        onClearError={clearTransactionError}
        onClearPresetError={clearPresetError}
        onClose={() => {
          const shouldReturnToChat = returnToChatOnFormCloseRef.current;
          returnToChatOnFormCloseRef.current = false;
          if (shouldReturnToChat) {
            setIsTransitioning(true);
          }
          setIsFormOpen(false);
          setPrefilledTransaction(null);
          setIsEditingTransaction(false);
          setModalMode("expense");
          setOnChatEditSaved(null);
          if (shouldReturnToChat) {
            setTimeout(
              () => {
                setIsChatOpen(true);
                setIsTransitioning(false);
              },
              Platform.OS === "ios" ? 250 : 80,
            );
          }
        }}
        onDeletePreset={deletePreset}
        onArchivePreset={archivePreset}
        onRestorePreset={restorePreset}
        onPermanentlyDeletePreset={permanentlyDeletePreset}
        onReorderPresets={reorderPresets}
        onSavePreset={savePreset}
        onSaveTransaction={handleFormSaveTransaction}
        onSaveTransfer={handleFormSaveTransfer}
        onUpdateTransaction={async (id, input, attachmentChanges) => {
          const success = await editTransaction(id, input, attachmentChanges);
          if (success) {
            notifyChange();
            onChatEditSaved?.(
              buildChatSavedTransactionResult({
                id,
                input,
                accounts,
                pockets,
                categories,
              }),
            );
            setOnChatEditSaved(null);
          }
          return success;
        }}
        onUpdateTransfer={async (input, attachmentChanges) => {
          const success = await editTransfer(input, attachmentChanges);
          if (success) {
            notifyChange();
            onChatEditSaved?.(
              buildChatSavedTransferResult({
                id: input.transactionGroupId,
                input,
                accounts,
                pockets,
                defaultCurrency: currencyPrefs.defaultCurrency,
              }),
            );
            setOnChatEditSaved(null);
          }
          return success;
        }}
        onCategoriesChanged={() => void refreshCategories()}
        loading={accountsLoading || categoriesLoading}
        pending={pendingAction}
        pockets={pockets}
        presetError={presetError}
        presetPending={presetPending}
        presets={presets}
        presetsLoading={presetsLoading}
        presetSortBy={presetSortBy}
        visible={isFormOpen}
      />
      ) : null}
    </>
  );
}
