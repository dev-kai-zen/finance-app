import React, {
  useCallback,
  useEffect,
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
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sessionTokenRef = useRef(0);

  const isQuickEntryOpen = isChatOpen || isFormOpen || isTransitioning;

  const cancelPendingTransition = useCallback(() => {
    sessionTokenRef.current += 1;
    if (transitionTimerRef.current !== null) {
      clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  }, []);

  const scheduleTransition = useCallback(
    (action: () => void) => {
      cancelPendingTransition();
      const token = sessionTokenRef.current;
      transitionTimerRef.current = setTimeout(
        () => {
          transitionTimerRef.current = null;
          if (sessionTokenRef.current !== token) return;
          action();
        },
        Platform.OS === "ios" ? 250 : 80,
      );
    },
    [cancelPendingTransition],
  );

  const openChatWithKai = useCallback(() => {
    cancelPendingTransition();
    returnToChatOnFormCloseRef.current = false;
    setIsFormOpen(false);
    setIsTransitioning(false);
    setPrefilledTransaction(null);
    setIsEditingTransaction(false);
    setOnChatEditSaved(null);
    setIsChatOpen(true);
  }, [cancelPendingTransition]);

  const openManualEntry = useCallback(
    (mode: TransactionType = "expense") => {
      cancelPendingTransition();
      returnToChatOnFormCloseRef.current = false;
      setIsChatOpen(false);
      setIsTransitioning(false);
      setPrefilledTransaction(null);
      setIsEditingTransaction(false);
      setOnChatEditSaved(null);
      setModalMode(mode);
      setIsFormOpen(true);
    },
    [cancelPendingTransition],
  );

  const closeQuickEntry = useCallback(() => {
    cancelPendingTransition();
    returnToChatOnFormCloseRef.current = false;
    setIsChatOpen(false);
    setIsFormOpen(false);
    setIsTransitioning(false);
    setPrefilledTransaction(null);
    setIsEditingTransaction(false);
    setOnChatEditSaved(null);
  }, [cancelPendingTransition]);

  useEffect(() => {
    if (isLocked) {
      closeQuickEntry();
    }
  }, [isLocked, closeQuickEntry]);

  useEffect(() => {
    return () => {
      cancelPendingTransition();
    };
  }, [cancelPendingTransition]);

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
          cancelPendingTransition={cancelPendingTransition}
          isChatOpen={isChatOpen}
          isEditingTransaction={isEditingTransaction}
          isFormOpen={isFormOpen}
          modalMode={modalMode}
          onChatEditSaved={onChatEditSaved}
          prefilledTransaction={prefilledTransaction}
          returnToChatOnFormCloseRef={returnToChatOnFormCloseRef}
          scheduleTransition={scheduleTransition}
          sessionTokenRef={sessionTokenRef}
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
  cancelPendingTransition: () => void;
  isChatOpen: boolean;
  isEditingTransaction: boolean;
  isFormOpen: boolean;
  modalMode: TransactionType;
  onChatEditSaved: ((saved: ChatSavedTransactionResult) => void) | null;
  prefilledTransaction: TransactionListItem | null;
  returnToChatOnFormCloseRef: React.MutableRefObject<boolean>;
  scheduleTransition: (action: () => void) => void;
  sessionTokenRef: React.MutableRefObject<number>;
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
  cancelPendingTransition,
  isChatOpen,
  isEditingTransaction,
  isFormOpen,
  modalMode,
  onChatEditSaved,
  prefilledTransaction,
  returnToChatOnFormCloseRef,
  scheduleTransition,
  sessionTokenRef,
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
    archivedLoading: archivedPresetsLoading,
    loadArchivedPresets,
    pending: presetPending,
    error: presetError,
    clearError: clearPresetError,
    savePreset,
    archivePreset,
    deletePreset,
    restorePreset,
    permanentlyDeletePreset,
    reorderPresets,
  } = useTransactionPresets({ skipQuery: !isFormOpen });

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
      const sessionToken = sessionTokenRef.current;
      const id = await handleSaveTx(input, preset, attachmentChanges);
      if (id) {
        notifyChange();
        if (sessionTokenRef.current === sessionToken) {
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
        }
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
      sessionTokenRef,
    ],
  );

  const handleFormSaveTransfer = useCallback(
    async (
      input: CreateTransferInput,
      preset?: TransactionPresetSubmission,
      attachmentChanges?: TransactionAttachmentChanges,
    ): Promise<boolean> => {
      const sessionToken = sessionTokenRef.current;
      const id = await handleSaveTransfer(input, preset, attachmentChanges);
      if (id) {
        notifyChange();
        if (sessionTokenRef.current === sessionToken) {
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
        }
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
      sessionTokenRef,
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
          onClose={() => {
            cancelPendingTransition();
            setIsTransitioning(false);
            setIsChatOpen(false);
          }}
          onDeleteTransaction={handleDeleteTransaction}
          onEditInForm={(prefilled, onSaved, isEditing = false) => {
            returnToChatOnFormCloseRef.current = true;
            setPrefilledTransaction(prefilled);
            setIsEditingTransaction(isEditing);
            setModalMode((prefilled?.type as TransactionType) ?? "expense");
            setOnChatEditSaved(() => onSaved ?? null);
            setIsTransitioning(true);
            setIsChatOpen(false);
            scheduleTransition(() => {
              setIsFormOpen(true);
              setIsTransitioning(false);
            });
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
          archivedPresetsLoading={archivedPresetsLoading}
          categories={categories}
          error={transactionError}
          initialTransaction={prefilledTransaction}
        initialType={modalMode}
        isEditing={isEditingTransaction}
        onChangePresetSortBy={setPresetSortBy}
        onClearError={clearTransactionError}
        onClearPresetError={clearPresetError}
        onLoadArchivedPresets={loadArchivedPresets}
        onClose={() => {
          const shouldReturnToChat = returnToChatOnFormCloseRef.current;
          returnToChatOnFormCloseRef.current = false;
          setIsFormOpen(false);
          setPrefilledTransaction(null);
          setIsEditingTransaction(false);
          setModalMode("expense");
          setOnChatEditSaved(null);
          if (shouldReturnToChat) {
            setIsTransitioning(true);
            scheduleTransition(() => {
              setIsChatOpen(true);
              setIsTransitioning(false);
            });
          } else {
            cancelPendingTransition();
            setIsTransitioning(false);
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
          const sessionToken = sessionTokenRef.current;
          const success = await editTransaction(id, input, attachmentChanges);
          if (success) {
            notifyChange();
            if (sessionTokenRef.current === sessionToken) {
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
          }
          return success;
        }}
        onUpdateTransfer={async (input, attachmentChanges) => {
          const sessionToken = sessionTokenRef.current;
          const success = await editTransfer(input, attachmentChanges);
          if (success) {
            notifyChange();
            if (sessionTokenRef.current === sessionToken) {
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
