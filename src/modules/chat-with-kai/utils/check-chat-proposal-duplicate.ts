import type {
  DuplicateCheckInput,
  DuplicateCheckResult,
} from "@/modules/transactions";
import type { ParsedTransactionProposal } from "../types/chat-with-kai.types";
import { resolveChatProposalSignedAmount } from "./chat-saved-transaction";

export function buildDuplicateCheckInputFromProposal(
  proposal: ParsedTransactionProposal,
  hoursLookback = 24,
): DuplicateCheckInput {
  return {
    amountMinorUnits: proposal.amountMinorUnits,
    signedAmountMinorUnits: resolveChatProposalSignedAmount(proposal),
    name: proposal.name,
    hoursLookback,
    accountId: proposal.accountId,
    currencyCode: proposal.currencyCode,
    type: proposal.type === "transfer" ? null : proposal.type,
  };
}

export function getProposalDuplicateFlags(
  proposal: ParsedTransactionProposal,
  findRecentDuplicateTransaction: (
    input: DuplicateCheckInput,
  ) => DuplicateCheckResult,
  duplicateWarningMessage: string,
): Pick<
  ParsedTransactionProposal,
  "isPotentialDuplicate" | "duplicateWarningMessage"
> {
  if (proposal.type === "transfer") {
    return {
      isPotentialDuplicate: false,
      duplicateWarningMessage: null,
    };
  }

  try {
    const dupCheck = findRecentDuplicateTransaction(
      buildDuplicateCheckInputFromProposal(proposal),
    );
    if (dupCheck.isDuplicate) {
      return {
        isPotentialDuplicate: true,
        duplicateWarningMessage,
      };
    }
  } catch {
    // Graceful fallback
  }

  return {
    isPotentialDuplicate: false,
    duplicateWarningMessage: null,
  };
}

export function shouldBlockChatProposalAutoSave(
  proposal: ParsedTransactionProposal,
): boolean {
  return Boolean(proposal.isPotentialDuplicate);
}

export function getChatDuplicateWarningMessage(
  lang: "en" | "fil" | "es",
  merchantName?: string,
): string {
  if (lang === "fil") {
    return merchantName
      ? `May katulad na transaksyon sa ${merchantName} na naitala na sa nakalipas na 24 oras.`
      : "May katulad na transaksyon na naitala na sa nakalipas na 24 oras.";
  }
  if (lang === "es") {
    return merchantName
      ? `Ya se registró una transacción similar en ${merchantName} en las últimas 24 horas.`
      : "Ya se registró una transacción similar en las últimas 24 horas.";
  }
  return merchantName
    ? `A similar transaction at ${merchantName} was already recorded in the last 24 hours.`
    : "A similar transaction was already recorded in the last 24 hours.";
}