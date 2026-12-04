import type { AccountListItem, PocketListItem } from "@/modules/accounts";
import type { Category } from "@/modules/categories";
import type {
  CreateTransactionInput,
  CreateTransferInput,
  DuplicateCheckInput,
  DuplicateCheckResult,
  MerchantHistoryInsight,
  TransactionListItem,
  TransactionType,
} from "@/modules/transactions";
import type { MerchantLookupInfo } from "../services/extract-merchant-note.service";

export type ChatMessageRole = "user" | "assistant";

export class DuplicateKeywordError extends Error {
  existingEntityName: string;
  constructor(keyword: string, existingEntityName: string) {
    super(
      `The keyword "${keyword}" is already assigned to "${existingEntityName}". Each keyword must be unique.`,
    );
    this.name = "DuplicateKeywordError";
    this.existingEntityName = existingEntityName;
  }
}

export interface ParsedTransactionProposal {
  type: TransactionType;
  amountMinorUnits: number;
  signedAmountMinorUnits?: number | null;
  currencyCode: string;
  name: string | null;
  note: string | null;
  occurredAt: Date;
  // Expense / Income
  accountId: string;
  accountName: string;
  accountGroup?: string | null;
  pocketId?: string | null;
  pocketName?: string | null;
  categoryId?: string | null;
  categoryName?: string | null;
  categoryIcon?: string | null;
  categoryColor?: string | null;
  merchantId?: string | null;
  matchedKeyword?: string | null;
  originalCategoryId?: string | null;
  // Transfer
  transferAccountId?: string | null;
  transferAccountName?: string | null;
  transferAccountGroup?: string | null;
  transferPocketId?: string | null;
  transferPocketName?: string | null;
  isSaved?: boolean;
  transactionId?: string | null;
  isDeleted?: boolean;
  isPotentialDuplicate?: boolean;
  duplicateWarningMessage?: string | null;
}

export interface ParseChatTransactionSuccess {
  success: true;
  proposal: ParsedTransactionProposal;
  confidence: number;
  explanation: string;
}

export type ParseChatTransactionFailureReason =
  | "missing_amount"
  | "multiple_amounts"
  | "missing_category"
  | "missing_transfer_destination"
  | "missing_accounts"
  | "unknown_account"
  | "explicit_currency_mismatch"
  | "unintelligible"
  | "empty";

export interface ParseChatTransactionFailure {
  success: false;
  reason: ParseChatTransactionFailureReason;
  message: string;
  suggestedPrompts: string[];
  suggestedAmounts?: number[];
  partialProposal?: ParsedTransactionProposal | null;
}

export type ParseChatTransactionResult =
  | ParseChatTransactionSuccess
  | ParseChatTransactionFailure;

export interface PendingKeywordReassignment {
  keyword: string;
  newCategoryId: string;
  newCategoryName: string;
}

export interface ChatMessage {
  id: string;
  role: ChatMessageRole;
  text: string;
  timestamp: Date;
  proposal?: ParsedTransactionProposal | null;
  failureReason?: ParseChatTransactionFailureReason | null;
  suggestedPrompts?: string[];
  suggestedAmounts?: number[];
  /** Original user phrase when Kai asked the user to choose among multiple amounts. */
  amountResolutionSourceText?: string | null;
  partialProposal?: ParsedTransactionProposal | null;
  pendingKeywordReassignment?: PendingKeywordReassignment | null;
}

export interface CategoryKeywordItem {
  id: string;
  categoryId: string;
  keyword: string;
  language?: string | null;
  createdAt: Date;
}

export interface AccountKeywordItem {
  id: string;
  accountId: string;
  keyword: string;
  language?: string | null;
  createdAt: Date;
}

export interface ActionKeywordItem {
  id: string;
  actionType: TransactionType;
  keyword: string;
  language?: string | null;
  createdAt: Date;
}

export interface ParseChatTransactionContext {
  accounts: AccountListItem[];
  pockets?: PocketListItem[];
  categories: Category[];
  categoryKeywordsMap?: Map<string, string>;
  accountKeywordsMap?: Map<string, string>;
  actionKeywordsMap?: Map<string, TransactionType>;
  merchantKeywordsMap?: Map<string, MerchantLookupInfo>;
  defaultExpenseAccountId?: string | null;
  defaultIncomeAccountId?: string | null;
  defaultExpensePocketId?: string | null;
  defaultIncomePocketId?: string | null;
  defaultCurrency: string;
  language?: "en" | "fil" | "es";
  getMerchantHistory?: (merchantName: string) => MerchantHistoryInsight | null;
  findRecentDuplicateTransaction?: (
    input: DuplicateCheckInput,
  ) => DuplicateCheckResult;
}

export interface ChatSavedTransactionResult {
  id?: string;
  type?: TransactionType;
  amountMinorUnits?: number;
  signedAmountMinorUnits?: number;
  currencyCode?: string;
  name?: string | null;
  note?: string | null;
  occurredAt?: Date;
  accountId?: string;
  accountName?: string | null;
  categoryId?: string | null;
  categoryName?: string | null;
  categoryIcon?: string | null;
  categoryColor?: string | null;
  pocketId?: string | null;
  pocketName?: string | null;
  transferAccountId?: string | null;
  transferAccountName?: string | null;
  transferPocketId?: string | null;
  transferPocketName?: string | null;
}

export interface ChatWithKaiModalProps {
  visible: boolean;
  onClose: () => void;
  accounts: AccountListItem[];
  pockets?: PocketListItem[];
  categories: Category[];
  defaultExpenseAccountId?: string | null;
  defaultIncomeAccountId?: string | null;
  defaultExpensePocketId?: string | null;
  defaultIncomePocketId?: string | null;
  defaultCurrency?: string;
  onEditInForm: (
    prefilledTransaction: TransactionListItem,
    onSaved?: (updatedTx?: ChatSavedTransactionResult) => void,
    isEditing?: boolean,
  ) => void;
  onSaveTransaction: (input: CreateTransactionInput) => Promise<boolean | string | null>;
  onSaveTransfer?: (input: CreateTransferInput) => Promise<boolean | string | null>;
  onDeleteTransaction?: (id: string) => Promise<boolean>;
}

export type ChatToEncodeModalProps = ChatWithKaiModalProps;
