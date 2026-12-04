import {
  getDatabaseReplacementGeneration,
  subscribeToDatabaseReplacement,
} from "@/infrastructure/database/database-replacement";
import type {
  ChatMessage,
  ParsedTransactionProposal,
} from "../types/chat-with-kai.types";

export interface ChatSessionSnapshot {
  messages: ChatMessage[];
  inputText: string;
}

const listeners = new Set<() => void>();

let sessionGeneration = 0;
let activeSendCancel: (() => void) | null = null;
let activeAutoSaveScope: {
  sessionGeneration: number;
  databaseGeneration: number;
} | null = null;

export function isChatBoundContextValid(
  boundSessionGeneration: number,
  boundDatabaseGeneration: number,
): boolean {
  return (
    sessionGeneration === boundSessionGeneration &&
    getDatabaseReplacementGeneration() === boundDatabaseGeneration
  );
}

export function enterChatAutoSaveScope(
  boundSessionGeneration: number,
  boundDatabaseGeneration: number,
): () => void {
  activeAutoSaveScope = {
    sessionGeneration: boundSessionGeneration,
    databaseGeneration: boundDatabaseGeneration,
  };
  return () => {
    activeAutoSaveScope = null;
  };
}

export function isChatAutoSaveScopeValid(): boolean {
  if (!activeAutoSaveScope) {
    return false;
  }
  return isChatBoundContextValid(
    activeAutoSaveScope.sessionGeneration,
    activeAutoSaveScope.databaseGeneration,
  );
}

let snapshot: ChatSessionSnapshot = {
  messages: [],
  inputText: "",
};

export function getChatSessionGeneration(): number {
  return sessionGeneration;
}

export function claimChatActiveSendCancel(cancel: () => void): void {
  if (activeSendCancel) {
    activeSendCancel();
  }
  activeSendCancel = cancel;
}

export function releaseChatActiveSendCancel(cancel: () => void): void {
  if (activeSendCancel === cancel) {
    activeSendCancel = null;
  }
}

function invalidateChatSession(): void {
  sessionGeneration += 1;
  activeAutoSaveScope = null;
  if (activeSendCancel) {
    activeSendCancel();
    activeSendCancel = null;
  }
}

function emitChange(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeChatSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getChatSessionSnapshot(): ChatSessionSnapshot {
  return snapshot;
}

export function setChatSessionInputText(inputText: string): void {
  if (snapshot.inputText === inputText) return;
  snapshot = { ...snapshot, inputText };
  emitChange();
}

export function appendChatSessionMessage(message: ChatMessage): void {
  snapshot = {
    ...snapshot,
    messages: [...snapshot.messages, message],
  };
  emitChange();
}

export function updateChatSessionMessages(
  updater: (prev: ChatMessage[]) => ChatMessage[],
): void {
  const nextMessages = updater(snapshot.messages);
  if (nextMessages === snapshot.messages) return;
  snapshot = {
    ...snapshot,
    messages: nextMessages,
  };
  emitChange();
}

export function markChatSessionProposalSaved(
  messageId: string,
  transactionId?: string | null,
): void {
  updateChatSessionMessages((prev) =>
    prev.map((msg) => {
      if (msg.id === messageId && msg.proposal) {
        return {
          ...msg,
          proposal: {
            ...msg.proposal,
            isSaved: true,
            transactionId: transactionId ?? msg.proposal.transactionId,
          },
        };
      }
      return msg;
    }),
  );
}

export function updateChatSessionProposalData(
  messageId: string,
  updated?: Partial<ParsedTransactionProposal>,
): void {
  updateChatSessionMessages((prev) =>
    prev.map((msg) => {
      if (msg.id !== messageId) return msg;
      const baseProposal = msg.proposal ?? msg.partialProposal;
      if (!baseProposal) return msg;

      return {
        ...msg,
        failureReason: msg.partialProposal ? null : msg.failureReason,
        partialProposal: msg.partialProposal ? null : msg.partialProposal,
        proposal: {
          ...baseProposal,
          ...(updated ?? {}),
          isSaved: true,
          transactionId: updated?.transactionId ?? baseProposal.transactionId,
        },
      };
    }),
  );
}

export function markChatSessionProposalDeleted(messageId: string): void {
  updateChatSessionMessages((prev) =>
    prev.map((msg) => {
      if (msg.id === messageId && msg.proposal) {
        return {
          ...msg,
          proposal: {
            ...msg.proposal,
            isDeleted: true,
          },
        };
      }
      return msg;
    }),
  );
}

export function resetChatSession(): void {
  invalidateChatSession();
  if (snapshot.messages.length === 0 && snapshot.inputText === "") return;
  snapshot = {
    messages: [],
    inputText: "",
  };
  emitChange();
}

subscribeToDatabaseReplacement(resetChatSession);
