import type { AccountListItem, PocketListItem } from "@/modules/accounts";
import type { Category } from "@/modules/categories";
import type {
  CreateTransactionInput,
  CreateTransferInput,
  TransactionListItem,
  UpdateTransferInput,
} from "@/modules/transactions";
import type {
  ChatSavedTransactionResult,
  ParsedTransactionProposal,
} from "../types/chat-with-kai.types";

export function resolveChatProposalSignedAmount(
  proposal: Pick<
    ParsedTransactionProposal,
    "type" | "amountMinorUnits" | "signedAmountMinorUnits"
  >,
): number {
  if (
    typeof proposal.signedAmountMinorUnits === "number" &&
    Number.isFinite(proposal.signedAmountMinorUnits) &&
    proposal.signedAmountMinorUnits !== 0
  ) {
    return proposal.signedAmountMinorUnits;
  }

  const isNeg = proposal.type === "expense" || proposal.type === "transfer";
  return isNeg
    ? -Math.abs(proposal.amountMinorUnits)
    : Math.abs(proposal.amountMinorUnits);
}

export function buildChatSavedTransactionResult(params: {
  id?: string;
  input: CreateTransactionInput;
  accounts: Pick<AccountListItem, "id" | "name">[];
  pockets?: Pick<PocketListItem, "id" | "name">[];
  categories: Pick<
    Category,
    "id" | "name" | "icon" | "hexColorsId" | "subcategories"
  >[];
}): ChatSavedTransactionResult {
  const { id, input, accounts, pockets = [], categories } = params;
  const cat = categories
    .flatMap((c) => [c, ...(c.subcategories ?? [])])
    .find((c) => c.id === input.categoryId);
  const acc = accounts.find((a) => a.id === input.accountId);
  const pocket = input.pocketId
    ? pockets.find((p) => p.id === input.pocketId)
    : undefined;

  return {
    id,
    type: input.type,
    amountMinorUnits: Math.abs(input.amountMinorUnits),
    signedAmountMinorUnits: input.amountMinorUnits,
    currencyCode: input.currencyCode,
    name: input.name ?? null,
    note: input.note ?? null,
    occurredAt: input.occurredAt ?? new Date(),
    accountId: input.accountId,
    accountName: acc?.name ?? null,
    categoryId: input.categoryId ?? null,
    categoryName: cat?.name ?? null,
    categoryIcon: cat?.icon ?? null,
    categoryColor: cat?.hexColorsId ?? null,
    pocketId: input.pocketId ?? null,
    pocketName: pocket?.name ?? null,
  };
}

export function buildChatSavedTransferResult(params: {
  id?: string;
  input: CreateTransferInput | UpdateTransferInput;
  accounts: Pick<AccountListItem, "id" | "name" | "currencyCode">[];
  pockets?: Pick<PocketListItem, "id" | "name">[];
  defaultCurrency: string;
}): ChatSavedTransactionResult {
  const { id, input, accounts, pockets = [], defaultCurrency } = params;
  const fromAcc = accounts.find((a) => a.id === input.fromAccountId);
  const toAcc = accounts.find((a) => a.id === input.toAccountId);
  const fromPocket = input.fromPocketId
    ? pockets.find((p) => p.id === input.fromPocketId)
    : undefined;
  const toPocket = input.toPocketId
    ? pockets.find((p) => p.id === input.toPocketId)
    : undefined;

  return {
    id,
    type: "transfer",
    amountMinorUnits: Math.abs(input.amountMinorUnits),
    signedAmountMinorUnits: -Math.abs(input.amountMinorUnits),
    currencyCode: fromAcc?.currencyCode ?? defaultCurrency,
    name: input.name ?? null,
    note: input.note ?? null,
    occurredAt: input.occurredAt ?? new Date(),
    accountId: input.fromAccountId,
    accountName: fromAcc?.name ?? null,
    pocketId: input.fromPocketId ?? null,
    pocketName: fromPocket?.name ?? null,
    transferAccountId: input.toAccountId,
    transferAccountName: toAcc?.name ?? null,
    transferPocketId: input.toPocketId ?? null,
    transferPocketName: toPocket?.name ?? null,
  };
}

export function buildChatProposalUpdateFromSaved(
  proposal: ParsedTransactionProposal,
  updatedData: ChatSavedTransactionResult,
): Partial<ParsedTransactionProposal> {
  const nextType = updatedData.type ?? proposal.type;

  let nextAmountMinorUnits = proposal.amountMinorUnits;
  let nextSignedAmountMinorUnits: number;

  if (typeof updatedData.signedAmountMinorUnits === "number") {
    nextSignedAmountMinorUnits = updatedData.signedAmountMinorUnits;
    nextAmountMinorUnits = Math.abs(updatedData.signedAmountMinorUnits);
  } else if (typeof updatedData.amountMinorUnits === "number") {
    nextAmountMinorUnits = Math.abs(updatedData.amountMinorUnits);
    nextSignedAmountMinorUnits =
      updatedData.amountMinorUnits < 0
        ? updatedData.amountMinorUnits
        : nextType === "expense" || nextType === "transfer"
          ? -Math.abs(updatedData.amountMinorUnits)
          : Math.abs(updatedData.amountMinorUnits);
  } else {
    nextSignedAmountMinorUnits = resolveChatProposalSignedAmount({
      type: nextType,
      amountMinorUnits: proposal.amountMinorUnits,
      signedAmountMinorUnits: proposal.signedAmountMinorUnits,
    });
  }

  return {
    amountMinorUnits: nextAmountMinorUnits,
    signedAmountMinorUnits: nextSignedAmountMinorUnits,
    currencyCode: updatedData.currencyCode ?? proposal.currencyCode,
    type: nextType,
    name: updatedData.name !== undefined ? updatedData.name : proposal.name,
    note: updatedData.note !== undefined ? updatedData.note : proposal.note,
    occurredAt: updatedData.occurredAt ?? proposal.occurredAt,
    accountId: updatedData.accountId ?? proposal.accountId,
    accountName: updatedData.accountName ?? proposal.accountName,
    categoryId:
      updatedData.categoryId !== undefined
        ? updatedData.categoryId
        : proposal.categoryId,
    categoryName:
      updatedData.categoryName !== undefined
        ? updatedData.categoryName
        : proposal.categoryName,
    categoryIcon:
      updatedData.categoryIcon !== undefined
        ? updatedData.categoryIcon
        : proposal.categoryIcon,
    categoryColor:
      updatedData.categoryColor !== undefined
        ? updatedData.categoryColor
        : proposal.categoryColor,
    pocketId:
      updatedData.pocketId !== undefined
        ? updatedData.pocketId
        : proposal.pocketId,
    pocketName:
      updatedData.pocketName !== undefined
        ? updatedData.pocketName
        : proposal.pocketName,
    transferAccountId:
      updatedData.transferAccountId !== undefined
        ? updatedData.transferAccountId
        : proposal.transferAccountId,
    transferAccountName:
      updatedData.transferAccountName !== undefined
        ? updatedData.transferAccountName
        : proposal.transferAccountName,
    transferPocketId:
      updatedData.transferPocketId !== undefined
        ? updatedData.transferPocketId
        : proposal.transferPocketId,
    transferPocketName:
      updatedData.transferPocketName !== undefined
        ? updatedData.transferPocketName
        : proposal.transferPocketName,
    transactionId: updatedData.id ?? proposal.transactionId,
    isSaved: true,
  };
}

export type ResolveChatEditTargetResult =
  | { ok: true; item: TransactionListItem; isEditing: boolean }
  | { ok: false; reason: "not_found" };

export function resolveChatEditTarget(
  proposal: ParsedTransactionProposal,
  loadSavedTransaction: (id: string) => TransactionListItem | null,
): ResolveChatEditTargetResult {
  const isAlreadySaved = Boolean(proposal.isSaved && proposal.transactionId);

  if (isAlreadySaved) {
    const savedItem = loadSavedTransaction(proposal.transactionId!);
    if (!savedItem) {
      return { ok: false, reason: "not_found" };
    }
    return { ok: true, item: savedItem, isEditing: true };
  }

  const signedAmount = resolveChatProposalSignedAmount(proposal);

  const draftItem: TransactionListItem = {
    id: `chat-draft-${Date.now()}`,
    accountId: proposal.accountId,
    accountName: proposal.accountName,
    accountCurrency: proposal.currencyCode,
    accountTypeName: "Standard",
    accountPocketEnabled: false,
    accountBalanceAfterMinorUnits: null,
    locationBalanceAfterMinorUnits: null,
    categoryId: proposal.categoryId ?? null,
    categoryName: proposal.categoryName ?? null,
    categoryIcon: proposal.categoryIcon ?? null,
    categoryColor: proposal.categoryColor ?? null,
    pocketId: proposal.pocketId ?? null,
    pocketName: proposal.pocketName ?? null,
    transactionGroupId: null,
    type: proposal.type,
    currencyCode: proposal.currencyCode,
    amountMinorUnits: signedAmount,
    originalAmountMinorUnits: null,
    exchangeRateScaled: null,
    name: proposal.name ?? null,
    note: proposal.note ?? null,
    occurredAt: proposal.occurredAt ?? new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    attachmentCount: 0,
    transferAccountId: proposal.transferAccountId ?? null,
    transferAccountName: proposal.transferAccountName ?? null,
    transferAccountCurrency: proposal.currencyCode,
    transferAccountTypeName: null,
    transferAccountPocketEnabled: false,
    transferPocketId: proposal.transferPocketId ?? null,
    transferPocketName: proposal.transferPocketName ?? null,
    destinationBalanceAfterMinorUnits: null,
    destinationLocationBalanceAfterMinorUnits: null,
  };

  return { ok: true, item: draftItem, isEditing: false };
}
