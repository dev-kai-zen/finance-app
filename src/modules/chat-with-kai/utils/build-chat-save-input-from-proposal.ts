import type {
  CreateTransactionInput,
  CreateTransferInput,
} from "@/modules/transactions";
import type { ParsedTransactionProposal } from "../types/chat-with-kai.types";
import { resolveChatProposalSignedAmount } from "./chat-saved-transaction";

export function buildChatTransferInputFromProposal(
  proposal: ParsedTransactionProposal,
): CreateTransferInput | null {
  if (proposal.type !== "transfer" || !proposal.transferAccountId) {
    return null;
  }

  return {
    fromAccountId: proposal.accountId,
    toAccountId: proposal.transferAccountId,
    fromPocketId: proposal.pocketId ?? null,
    toPocketId: proposal.transferPocketId ?? null,
    amountMinorUnits: proposal.amountMinorUnits,
    name: proposal.name ?? null,
    note: proposal.note ?? null,
    occurredAt: proposal.occurredAt ?? new Date(),
  };
}

export function buildChatTransactionInputFromProposal(
  proposal: ParsedTransactionProposal,
): CreateTransactionInput | null {
  if (proposal.type === "transfer") {
    return null;
  }

  return {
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
}