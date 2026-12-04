import { deferComponent, deferFunction } from "@/utils/deferred-module";

export const TransactionsScreen = deferComponent(
  () => require("./screens/transactions-screen").TransactionsScreen,
  "TransactionsScreen",
) as typeof import("./screens/transactions-screen").TransactionsScreen;

export const TransactionFormModal = deferComponent(
  () =>
    require("./components/transaction-form-modal").TransactionFormModal,
  "TransactionFormModal",
) as typeof import("./components/transaction-form-modal").TransactionFormModal;

export const TransactionDetailModal = deferComponent(
  () =>
    require("./components/transaction-detail-modal").TransactionDetailModal,
  "TransactionDetailModal",
) as typeof import("./components/transaction-detail-modal").TransactionDetailModal;

export const TransactionFilterModal = deferComponent(
  () =>
    require("./components/transaction-filter-modal").TransactionFilterModal,
  "TransactionFilterModal",
) as typeof import("./components/transaction-filter-modal").TransactionFilterModal;

export const TransactionRow = deferComponent(
  () => require("./components/transaction-row").TransactionRow,
  "TransactionRow",
) as typeof import("./components/transaction-row").TransactionRow;

export const TransactionTypePicker = deferComponent(
  () =>
    require("./components/transaction-type-picker").TransactionTypePicker,
  "TransactionTypePicker",
) as typeof import("./components/transaction-type-picker").TransactionTypePicker;

export const TransactionDateTimePickerModal = deferComponent(
  () =>
    require("./components/transaction-date-time-picker-modal")
      .TransactionDateTimePickerModal,
  "TransactionDateTimePickerModal",
) as typeof import("./components/transaction-date-time-picker-modal").TransactionDateTimePickerModal;

export const TransactionAttachmentsSyncProcessor = deferComponent(
  () =>
    require("./components/transaction-attachments-sync-processor")
      .TransactionAttachmentsSyncProcessor,
  "TransactionAttachmentsSyncProcessor",
) as typeof import("./components/transaction-attachments-sync-processor").TransactionAttachmentsSyncProcessor;

export const AttachmentViewerModal = deferComponent(
  () =>
    require("./components/attachment-viewer-modal").AttachmentViewerModal,
  "AttachmentViewerModal",
) as typeof import("./components/attachment-viewer-modal").AttachmentViewerModal;

export const TransactionSpeedDialFab = deferComponent(
  () =>
    require("./components/transaction-speed-dial-fab").TransactionSpeedDialFab,
  "TransactionSpeedDialFab",
) as typeof import("./components/transaction-speed-dial-fab").TransactionSpeedDialFab;

export const useTransactions = deferFunction(
  () => require("./hooks/use-transactions").useTransactions,
) as typeof import("./hooks/use-transactions").useTransactions;

export const usePaginatedTransactions = deferFunction(
  () =>
    require("./hooks/use-paginated-transactions").usePaginatedTransactions,
) as typeof import("./hooks/use-paginated-transactions").usePaginatedTransactions;

export const getTransactionsForExport = deferFunction(
  () =>
    require("./services/get-transactions-for-export.service")
      .getTransactionsForExport,
) as typeof import("./services/get-transactions-for-export.service").getTransactionsForExport;

export const useTransactionPresets = deferFunction(
  () =>
    require("./hooks/use-transaction-presets").useTransactionPresets,
) as typeof import("./hooks/use-transaction-presets").useTransactionPresets;

export const reassignTransactionPresetCategory = deferFunction(
  () =>
    require("./services/reassign-transaction-preset-category.service")
      .reassignTransactionPresetCategory,
) as typeof import("./services/reassign-transaction-preset-category.service").reassignTransactionPresetCategory;

export const reassignTransactionCategoryReferences = deferFunction(
  () =>
    require("./services/reassign-transaction-category-references.service")
      .reassignTransactionCategoryReferences,
) as typeof import("./services/reassign-transaction-category-references.service").reassignTransactionCategoryReferences;

export const createTransaction = deferFunction(
  () => require("./services/create-transaction.service").createTransaction,
) as typeof import("./services/create-transaction.service").createTransaction;

export const createTransfer = deferFunction(
  () => require("./services/create-transfer.service").createTransfer,
) as typeof import("./services/create-transfer.service").createTransfer;

export const recordTransactionInContext = deferFunction(
  () =>
    require("./services/record-transaction.service")
      .recordTransactionInContext,
) as typeof import("./services/record-transaction.service").recordTransactionInContext;

export const removeTransaction = deferFunction(
  () => require("./services/delete-transaction.service").removeTransaction,
) as typeof import("./services/delete-transaction.service").removeTransaction;

export const permanentlyDeleteTransaction = deferFunction(
  () =>
    require("./services/permanently-delete-transaction.service")
      .permanentlyDeleteTransaction,
) as typeof import("./services/permanently-delete-transaction.service").permanentlyDeleteTransaction;

export const permanentlyDeleteAllDeletedTransactions = deferFunction(
  () =>
    require("./services/permanently-delete-all-deleted-transactions.service")
      .permanentlyDeleteAllDeletedTransactions,
) as typeof import("./services/permanently-delete-all-deleted-transactions.service").permanentlyDeleteAllDeletedTransactions;

export const restoreTransaction = deferFunction(
  () =>
    require("./services/restore-transaction.service").restoreTransaction,
) as typeof import("./services/restore-transaction.service").restoreTransaction;

export const updateTransfer = deferFunction(
  () => require("./services/update-transfer.service").updateTransfer,
) as typeof import("./services/update-transfer.service").updateTransfer;

export const updateTransaction = deferFunction(
  () => require("./services/update-transaction.service").updateTransaction,
) as typeof import("./services/update-transaction.service").updateTransaction;

export const getAccountBalanceDeltas = deferFunction(
  () =>
    require("./services/get-account-balance-deltas.service")
      .getAccountBalanceDeltas,
) as typeof import("./services/get-account-balance-deltas.service").getAccountBalanceDeltas;

export const getAccountBalanceDeltasAtDates = deferFunction(
  () =>
    require("./services/get-account-balance-deltas.service")
      .getAccountBalanceDeltasAtDates,
) as typeof import("./services/get-account-balance-deltas.service").getAccountBalanceDeltasAtDates;

export const getAccountBalanceDeltasAtDate = deferFunction(
  () =>
    require("./services/get-account-balance-deltas.service")
      .getAccountBalanceDeltasAtDate,
) as typeof import("./services/get-account-balance-deltas.service").getAccountBalanceDeltasAtDate;

export const getAccountTransactionDelta = deferFunction(
  () =>
    require("./services/get-account-balance-deltas.service")
      .getAccountTransactionDelta,
) as typeof import("./services/get-account-balance-deltas.service").getAccountTransactionDelta;

export const getRecentTransactions = deferFunction(
  () =>
    require("./services/get-recent-transactions.service").getRecentTransactions,
) as typeof import("./services/get-recent-transactions.service").getRecentTransactions;

export const getAccountLedgerTransactions = deferFunction(
  () =>
    require("./services/get-account-ledger-transactions.service")
      .getAccountLedgerTransactions,
) as typeof import("./services/get-account-ledger-transactions.service").getAccountLedgerTransactions;

export const getTransactionsByIds = deferFunction(
  () =>
    require("./services/get-transactions-by-ids.service")
      .getTransactionsByIds,
) as typeof import("./services/get-transactions-by-ids.service").getTransactionsByIds;

export const getTransactionById = deferFunction(
  () =>
    require("./services/get-transaction-by-id.service").getTransactionById,
) as typeof import("./services/get-transaction-by-id.service").getTransactionById;

export const getPocketTransactionBalanceDeltas = deferFunction(
  () =>
    require("./services/get-pocket-transaction-balance-deltas.service")
      .getPocketTransactionBalanceDeltas,
) as typeof import("./services/get-pocket-transaction-balance-deltas.service").getPocketTransactionBalanceDeltas;

export const getPocketBalanceDeltasAtDate = deferFunction(
  () =>
    require("./services/get-pocket-transaction-balance-deltas.service")
      .getPocketBalanceDeltasAtDate,
) as typeof import("./services/get-pocket-transaction-balance-deltas.service").getPocketBalanceDeltasAtDate;

export const getCategoryExpenseTotal = deferFunction(
  () =>
    require("./services/get-category-expense-summary.service")
      .getCategoryExpenseTotal,
) as typeof import("./services/get-category-expense-summary.service").getCategoryExpenseTotal;

export const getCategoryExpenseTotalsGrouped = deferFunction(
  () =>
    require("./services/get-category-expense-summary.service")
      .getCategoryExpenseTotalsGrouped,
) as typeof import("./services/get-category-expense-summary.service").getCategoryExpenseTotalsGrouped;

export const getCategoryBreakdown = deferFunction(
  () =>
    require("./services/get-category-breakdown.service").getCategoryBreakdown,
) as typeof import("./services/get-category-breakdown.service").getCategoryBreakdown;

export const getLabelBreakdown = deferFunction(
  () =>
    require("./services/get-label-breakdown.service").getLabelBreakdown,
) as typeof import("./services/get-label-breakdown.service").getLabelBreakdown;

export const getCashFlowHistory = deferFunction(
  () =>
    require("./services/get-cashflow-history.service").getCashFlowHistory,
) as typeof import("./services/get-cashflow-history.service").getCashFlowHistory;

export const getMonthlyCashflow = deferFunction(
  () =>
    require("./services/get-monthly-cashflow.service").getMonthlyCashflow,
) as typeof import("./services/get-monthly-cashflow.service").getMonthlyCashflow;

export const hasTransactions = deferFunction(
  () => require("./services/has-transactions.service").hasTransactions,
) as typeof import("./services/has-transactions.service").hasTransactions;

export const getTransactionCount = deferFunction(
  () => require("./services/get-transaction-count.service").getTransactionCount,
) as typeof import("./services/get-transaction-count.service").getTransactionCount;

export const getReviewMilestoneActivityUnitCount = deferFunction(
  () =>
    require("./services/review-milestone-activity.service")
      .getReviewMilestoneActivityUnitCount,
) as typeof import("./services/review-milestone-activity.service").getReviewMilestoneActivityUnitCount;

export const hasReviewMilestoneActivityThreshold = deferFunction(
  () =>
    require("./services/review-milestone-activity.service")
      .hasReviewMilestoneActivityThreshold,
) as typeof import("./services/review-milestone-activity.service").hasReviewMilestoneActivityThreshold;

export const clearTransactionWorkspace = deferFunction(
  () =>
    require("./services/workspace-transactions.service")
      .clearTransactionWorkspace,
) as typeof import("./services/workspace-transactions.service").clearTransactionWorkspace;

export const deleteTransactionAttachmentLocalFiles = deferFunction(
  () =>
    require("./services/workspace-transactions.service")
      .deleteTransactionAttachmentLocalFiles,
) as typeof import("./services/workspace-transactions.service").deleteTransactionAttachmentLocalFiles;

export const clearTransactionAttachmentStorage = deferFunction(
  () =>
    require("./services/transaction-attachment-storage.service")
      .clearTransactionAttachmentStorage,
) as typeof import("./services/transaction-attachment-storage.service").clearTransactionAttachmentStorage;

export const triggerTransactionAttachmentSync = deferFunction(
  () =>
    require("./services/transaction-attachments.service")
      .triggerTransactionAttachmentSync,
) as typeof import("./services/transaction-attachments.service").triggerTransactionAttachmentSync;

export const createSampleTransactions = deferFunction(
  () =>
    require("./services/workspace-transactions.service")
      .createSampleTransactions,
) as typeof import("./services/workspace-transactions.service").createSampleTransactions;

export const archiveTransactionPreset = deferFunction(
  () =>
    require("./services/archive-transaction-preset.service")
      .archiveTransactionPreset,
) as typeof import("./services/archive-transaction-preset.service").archiveTransactionPreset;

export const restoreTransactionPreset = deferFunction(
  () =>
    require("./services/restore-transaction-preset.service")
      .restoreTransactionPreset,
) as typeof import("./services/restore-transaction-preset.service").restoreTransactionPreset;

export const permanentlyDeleteTransactionPreset = deferFunction(
  () =>
    require("./services/permanently-delete-transaction-preset.service")
      .permanentlyDeleteTransactionPreset,
) as typeof import("./services/permanently-delete-transaction-preset.service").permanentlyDeleteTransactionPreset;

export const hasTransactionHistoryForAccount = deferFunction(
  () =>
    require("./services/is-account-in-use.service")
      .hasTransactionHistoryForAccount,
) as typeof import("./services/is-account-in-use.service").hasTransactionHistoryForAccount;

export const isAccountInUseByTransactions = deferFunction(
  () =>
    require("./services/is-account-in-use.service").isAccountInUseByTransactions,
) as typeof import("./services/is-account-in-use.service").isAccountInUseByTransactions;

export const getAccountIdsWithTransactionHistory = deferFunction(
  () =>
    require("./services/is-account-in-use.service")
      .getAccountIdsWithTransactionHistory,
) as typeof import("./services/is-account-in-use.service").getAccountIdsWithTransactionHistory;

export const getAccountIdsInUseByTransactions = deferFunction(
  () =>
    require("./services/is-account-in-use.service")
      .getAccountIdsInUseByTransactions,
) as typeof import("./services/is-account-in-use.service").getAccountIdsInUseByTransactions;

export const isPocketInUseByTransactions = deferFunction(
  () =>
    require("./services/is-pocket-in-use.service").isPocketInUseByTransactions,
) as typeof import("./services/is-pocket-in-use.service").isPocketInUseByTransactions;

export const getPocketIdsInUseByTransactions = deferFunction(
  () =>
    require("./services/is-pocket-in-use.service").getPocketIdsInUseByTransactions,
) as typeof import("./services/is-pocket-in-use.service").getPocketIdsInUseByTransactions;

export const getMerchantHistory = deferFunction(
  () => require("./services/get-merchant-history.service").getMerchantHistory,
) as typeof import("./services/get-merchant-history.service").getMerchantHistory;

export const findRecentDuplicateTransaction = deferFunction(
  () =>
    require("./services/find-recent-duplicate.service")
      .findRecentDuplicateTransaction,
) as typeof import("./services/find-recent-duplicate.service").findRecentDuplicateTransaction;

export const searchTransactions = deferFunction(
  () => require("./services/search-transactions.service").searchTransactions,
) as typeof import("./services/search-transactions.service").searchTransactions;

export const getCalendarMonthTransactions = deferFunction(
  () =>
    require("./services/get-calendar-month-transactions.service")
      .getCalendarMonthTransactions,
) as typeof import("./services/get-calendar-month-transactions.service").getCalendarMonthTransactions;

export type { TransactionSearchResult } from "./services/search-transactions.service";
export type { MerchantHistoryInsight } from "./services/get-merchant-history.service";
export type {
  DuplicateCheckInput,
  DuplicateCheckResult,
} from "./services/find-recent-duplicate.service";

export type {
  Transaction,
  TransactionListItem,
  CreateTransactionInput,
  CreateTransferInput,
  UpdateTransferInput,
  TransferResult,
  TransactionFilter,
  TransactionPageCursor,
  TransactionPageFilter,
  TransactionPageResult,
  TransactionPageSortBy,
  TransactionPageSortOrder,
  TransactionStats,
  TransactionType,
  TransactionAttachment,
  TransactionAttachmentChanges,
  TransactionAttachmentDraft,
  TransactionAttachmentSyncStatus,
} from "./types/transaction.types";
export type {
  ListPresetsOptions,
  PresetSortBy,
  QuickPresetSaveRequest,
  TransactionPreset,
  TransactionPresetInput,
  TransactionPresetSubmission,
} from "./types/transaction-preset.types";
export type {
  CategoryBreakdownItem,
  CategoryBreakdownQuery,
  CategoryBreakdownResult,
} from "./services/get-category-breakdown.service";
export type {
  LabelBreakdownItem,
  LabelBreakdownQuery,
  LabelBreakdownResult,
} from "./services/get-label-breakdown.service";
export type {
  CashFlowHistoryQuery,
  CashFlowHistoryResult,
  CashFlowPeriodPoint,
} from "./services/get-cashflow-history.service";
export type { MonthlyCashflowSummary } from "./services/get-monthly-cashflow.service";
export type { TransactionsScreenProps } from "./screens/transactions-screen";

export const getTransactionImportCatalog = deferFunction(
  () => require("./services/import-transactions.service").getTransactionImportCatalog,
) as typeof import("./services/import-transactions.service").getTransactionImportCatalog;

export const createImportedTransactions = deferFunction(
  () => require("./services/import-transactions.service").createImportedTransactions,
) as typeof import("./services/import-transactions.service").createImportedTransactions;

export const createImportedTransactionsWork = deferFunction(
  () => require("./services/import-transactions.service").createImportedTransactionsWork,
) as typeof import("./services/import-transactions.service").createImportedTransactionsWork;
export type { ImportedTransactionCommand } from "./services/import-transactions.service";

export const getTransactionBackupAttachments = deferFunction(
  () => require("./services/backup-attachments.service").getTransactionBackupAttachments,
) as typeof import("./services/backup-attachments.service").getTransactionBackupAttachments;
export const rebindTransactionBackupAttachments = deferFunction(
  () => require("./services/backup-attachments.service").rebindTransactionBackupAttachments,
) as typeof import("./services/backup-attachments.service").rebindTransactionBackupAttachments;
export const getTransactionBackupAttachmentUri = deferFunction(
  () => require("./services/backup-attachments.service").getTransactionBackupAttachmentUri,
) as typeof import("./services/backup-attachments.service").getTransactionBackupAttachmentUri;

export const countTransactionsByCurrencyCode = deferFunction(
  () =>
    require("./services/currency-usage.service")
      .countTransactionsByCurrencyCode,
) as typeof import("./services/currency-usage.service").countTransactionsByCurrencyCode;

export const getTransactionCurrencyCodes = deferFunction(
  () =>
    require("./services/currency-usage.service").getTransactionCurrencyCodes,
) as typeof import("./services/currency-usage.service").getTransactionCurrencyCodes;

export const countTransactionPresetsByCurrencyCode = deferFunction(
  () =>
    require("./services/currency-usage.service")
      .countTransactionPresetsByCurrencyCode,
) as typeof import("./services/currency-usage.service").countTransactionPresetsByCurrencyCode;

export const getTransactionPresetCurrencyCodes = deferFunction(
  () =>
    require("./services/currency-usage.service")
      .getTransactionPresetCurrencyCodes,
) as typeof import("./services/currency-usage.service").getTransactionPresetCurrencyCodes;
