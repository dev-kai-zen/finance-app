import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type {
  ChatMessage,
  ParseChatTransactionContext,
  ParsedTransactionProposal,
  PendingKeywordReassignment,
} from "../types/chat-with-kai.types";
import { applySelectedAmountToUserText } from "../services/extract-amount.service";
import { parseChatTransaction } from "../services/parse-chat-transaction.service";
import { buildSuggestedPrompts } from "../services/build-suggested-prompts.service";
import {
  getDatabaseReplacementGeneration,
} from "@/infrastructure/database/database-replacement";
import {
  appendChatSessionMessage,
  claimChatActiveSendCancel,
  enterChatAutoSaveScope,
  getChatSessionGeneration,
  getChatSessionSnapshot,
  isChatBoundContextValid,
  markChatSessionProposalDeleted,
  markChatSessionProposalSaved,
  releaseChatActiveSendCancel,
  resetChatSession,
  setChatSessionInputText,
  subscribeChatSession,
  updateChatSessionMessages,
  updateChatSessionProposalData,
} from "../utils/chat-session-store";
import {
  getCachedChatKeywords,
  getChatKeywordsCacheVersion,
  setCachedChatKeywords,
  subscribeChatKeywordsCacheInvalidation,
} from "../utils/chat-keywords-cache";
import {
  getAccountKeywordMap,
  getCategoryKeywordMap,
  reassignCategoryKeyword,
} from "../repositories/chat-knowledge.repository";
import { getActionKeywordMap } from "../repositories/action-keywords.repository";
import {
  getMerchantKeywordMap,
  upsertMerchant,
} from "../repositories/merchants.repository";
import { teachMerchantCategoryLearning } from "../services/teach-merchant-category-learning.service";
import { ensureDefaultChatKnowledgeSeeded } from "../services/ensure-default-chat-knowledge-seeded.service";
import type { MerchantLookupInfo } from "../services/extract-merchant-note.service";
import {
  findRecentDuplicateTransaction,
  getMerchantHistory,
  type TransactionType,
} from "@/modules/transactions";
import {
  getChatDuplicateWarningMessage,
  getProposalDuplicateFlags,
  shouldBlockChatProposalAutoSave,
} from "../utils/check-chat-proposal-duplicate";
import type { Category } from "@/modules/categories";
import { formatCurrency } from "@/utils/currency";

export interface UseChatWithKaiOptions {
  mode?: "review" | "auto";
  onAutoSave?: (proposal: ParsedTransactionProposal) => Promise<string | boolean | null>;
}

export function useChatWithKai(
  context: ParseChatTransactionContext,
  options?: UseChatWithKaiOptions,
) {
  const lang = context.language ?? "en";
  const currentMode = options?.mode ?? "review";
  const onAutoSave = options?.onAutoSave;
  const isMountedRef = useRef(true);
  const welcomeTimestampRef = useRef(new Date());

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const initialKeywords = getCachedChatKeywords();
  const [categoryKeywordsMap, setCategoryKeywordsMap] = useState<
    Map<string, string>
  >(() => initialKeywords?.categoryKeywordsMap ?? new Map());
  const [accountKeywordsMap, setAccountKeywordsMap] = useState<
    Map<string, string>
  >(() => initialKeywords?.accountKeywordsMap ?? new Map());
  const [actionKeywordsMap, setActionKeywordsMap] = useState<
    Map<string, TransactionType>
  >(() => initialKeywords?.actionKeywordsMap ?? new Map());
  const [merchantKeywordsMap, setMerchantKeywordsMap] = useState<
    Map<string, MerchantLookupInfo>
  >(() => initialKeywords?.merchantKeywordsMap ?? new Map());

  const hasCategories = context.categories.length > 0;
  const hasCategoriesRef = useRef(hasCategories);
  hasCategoriesRef.current = hasCategories;
  const reloadKeywordsRequestIdRef = useRef(0);

  const reloadKeywords = useCallback(async () => {
    const requestId = ++reloadKeywordsRequestIdRef.current;
    const requestVersion = getChatKeywordsCacheVersion();
    try {
      await ensureDefaultChatKnowledgeSeeded();
      if (
        requestId !== reloadKeywordsRequestIdRef.current ||
        !isMountedRef.current
      ) {
        return;
      }
      const [catMap, accMap, actMap, merchMap] = await Promise.all([
        getCategoryKeywordMap(),
        getAccountKeywordMap(),
        getActionKeywordMap(),
        getMerchantKeywordMap(),
      ]);
      if (requestId !== reloadKeywordsRequestIdRef.current) {
        return;
      }
      if (
        hasCategoriesRef.current &&
        getChatKeywordsCacheVersion() === requestVersion
      ) {
        setCachedChatKeywords({
          categoryKeywordsMap: catMap,
          accountKeywordsMap: accMap,
          actionKeywordsMap: actMap,
          merchantKeywordsMap: merchMap,
        });
      }
      if (!isMountedRef.current) return;
      setCategoryKeywordsMap(catMap);
      setAccountKeywordsMap(accMap);
      setActionKeywordsMap(actMap);
      setMerchantKeywordsMap(merchMap);
    } catch {
      // In-memory fallback is used if DB query fails
    }
  }, []);

  const persistTeachingAfterLedgerSave = useCallback(
    async (
      merchantName: string | null | undefined,
      categoryId: string | null | undefined,
    ) => {
      if (!merchantName || !categoryId) return;
      try {
        await teachMerchantCategoryLearning(merchantName, categoryId);
        await reloadKeywords();
      } catch {
        // Keyword conflict or write failure; proposal stays user-selected.
      }
    },
    [reloadKeywords],
  );

  useEffect(() => {
    const cached = getCachedChatKeywords();
    if (cached && hasCategories) {
      setCategoryKeywordsMap(cached.categoryKeywordsMap);
      setAccountKeywordsMap(cached.accountKeywordsMap);
      setActionKeywordsMap(cached.actionKeywordsMap);
      setMerchantKeywordsMap(cached.merchantKeywordsMap);
    } else {
      void reloadKeywords();
    }

    return subscribeChatKeywordsCacheInvalidation(() => {
      void reloadKeywords();
    });
  }, [hasCategories, reloadKeywords]);

  const initialPrompts = useMemo(
    () =>
      buildSuggestedPrompts({
        accounts: context.accounts,
        defaultExpenseAccountId: context.defaultExpenseAccountId,
        defaultIncomeAccountId: context.defaultIncomeAccountId,
        language: lang,
      }),
    [
      context.accounts,
      context.defaultExpenseAccountId,
      context.defaultIncomeAccountId,
      lang,
    ],
  );

  const welcomeMessage = useMemo<ChatMessage>(() => {
    let welcomeText =
      "Hi! I'm Kai, your personal finance companion. Just type what you spent, received, or transferred!";
    if (lang === "fil") {
      welcomeText =
        "Kumusta! Ako si Kai, ang iyong kasama sa pananalapi. I-type lamang ang iyong nagastos, natanggap, o inilipat!";
    } else if (lang === "es") {
      welcomeText =
        "¡Hola! Soy Kai, tu asistente de finanzas personales. ¡Solo escribe lo que gastaste, recibiste o transferiste!";
    }

    return {
      id: "welcome-msg",
      role: "assistant",
      text: welcomeText,
      timestamp: welcomeTimestampRef.current,
      suggestedPrompts: initialPrompts,
    };
  }, [lang, initialPrompts]);

  const session = useSyncExternalStore(
    subscribeChatSession,
    getChatSessionSnapshot,
    getChatSessionSnapshot,
  );
  const messages = useMemo(
    () => [welcomeMessage, ...session.messages],
    [welcomeMessage, session.messages],
  );
  const inputText = session.inputText;
  const setInputText = setChatSessionInputText;
  const [processing, setProcessing] = useState(false);

  const sendMessage = useCallback(
    (customText?: string) => {
      const textToSend = (customText ?? inputText).trim();
      if (!textToSend || processing) return;

      const userMessageId = `user-${Date.now()}`;
      const userMessage: ChatMessage = {
        id: userMessageId,
        role: "user",
        text: textToSend,
        timestamp: new Date(),
      };

      setChatSessionInputText("");
      setProcessing(true);

      appendChatSessionMessage(userMessage);

      const sessionGeneration = getChatSessionGeneration();
      const databaseGeneration = getDatabaseReplacementGeneration();
      let cancelled = false;
      let pendingSendTimer: ReturnType<typeof setTimeout> | undefined;

      const cancelPendingSend = () => {
        cancelled = true;
        if (pendingSendTimer !== undefined) {
          clearTimeout(pendingSendTimer);
          pendingSendTimer = undefined;
        }
        if (isMountedRef.current) {
          setProcessing(false);
        }
      };

      claimChatActiveSendCancel(cancelPendingSend);

      // Small async delay for natural conversational rhythm
      pendingSendTimer = setTimeout(async () => {
        releaseChatActiveSendCancel(cancelPendingSend);
        try {
          if (
            cancelled ||
            !isChatBoundContextValid(sessionGeneration, databaseGeneration)
          ) {
            return;
          }

          const enrichedContext: ParseChatTransactionContext = {
            ...context,
            categoryKeywordsMap:
              context.categoryKeywordsMap ?? categoryKeywordsMap,
            accountKeywordsMap:
              context.accountKeywordsMap ?? accountKeywordsMap,
            actionKeywordsMap:
              context.actionKeywordsMap ?? actionKeywordsMap,
            merchantKeywordsMap:
              context.merchantKeywordsMap ?? merchantKeywordsMap,
            getMerchantHistory:
              context.getMerchantHistory ?? getMerchantHistory,
            findRecentDuplicateTransaction:
              context.findRecentDuplicateTransaction ??
              findRecentDuplicateTransaction,
          };
          const result = parseChatTransaction(textToSend, enrichedContext);
          const assistantMessageId = `assistant-${Date.now()}`;

          if (result.success) {
            let proposal = result.proposal;
            let explanation = result.explanation;

            // Auto-Save mode: immediately save if all required fields are present
            if (
              currentMode === "auto" &&
              onAutoSave &&
              !shouldBlockChatProposalAutoSave(proposal)
            ) {
              try {
                if (
                  !isChatBoundContextValid(sessionGeneration, databaseGeneration)
                ) {
                  return;
                }
                const leaveAutoSaveScope = enterChatAutoSaveScope(
                  sessionGeneration,
                  databaseGeneration,
                );
                let saveResult: string | boolean | null = null;
                try {
                  saveResult = await onAutoSave(proposal);
                } finally {
                  leaveAutoSaveScope();
                }
                if (
                  !saveResult ||
                  !isChatBoundContextValid(sessionGeneration, databaseGeneration)
                ) {
                  return;
                }
                if (saveResult) {
                  proposal = {
                    ...proposal,
                    isSaved: true,
                    transactionId: typeof saveResult === "string" ? saveResult : undefined,
                  };
                  const formatted = formatCurrency(
                    proposal.amountMinorUnits,
                    proposal.currencyCode,
                  );
                  const label =
                    proposal.categoryName ?? proposal.name ?? "transaction";
                  if (lang === "fil") {
                    explanation = `Naitala ang ${formatted} para sa ${label}.`;
                  } else if (lang === "es") {
                    explanation = `Se registró ${formatted} para ${label}.`;
                  } else {
                    explanation = `Recorded ${formatted} for ${label}.`;
                  }
                  await persistTeachingAfterLedgerSave(
                    proposal.name,
                    proposal.categoryId,
                  );
                }
              } catch {
                // If auto-save encounters an error, proposal remains ready to save manually
              }
            }

            if (
              !isChatBoundContextValid(sessionGeneration, databaseGeneration)
            ) {
              return;
            }

            const assistantMsg: ChatMessage = {
              id: assistantMessageId,
              role: "assistant",
              text: explanation,
              timestamp: new Date(),
              proposal,
            };
            appendChatSessionMessage(assistantMsg);
          } else {
            if (
              !isChatBoundContextValid(sessionGeneration, databaseGeneration)
            ) {
              return;
            }

            const assistantMsg: ChatMessage = {
              id: assistantMessageId,
              role: "assistant",
              text: result.message,
              timestamp: new Date(),
              failureReason: result.reason,
              suggestedPrompts: result.suggestedPrompts,
              suggestedAmounts: result.suggestedAmounts,
              amountResolutionSourceText:
                result.reason === "multiple_amounts" ? textToSend : null,
              partialProposal: result.partialProposal,
            };
            appendChatSessionMessage(assistantMsg);
          }
        } finally {
          if (isMountedRef.current) {
            setProcessing(false);
          }
        }
      }, 180);
    },
    [
      inputText,
      processing,
      context,
      categoryKeywordsMap,
      accountKeywordsMap,
      actionKeywordsMap,
      merchantKeywordsMap,
      currentMode,
      onAutoSave,
      lang,
      persistTeachingAfterLedgerSave,
    ],
  );

  const markProposalSaved = markChatSessionProposalSaved;
  const updateProposalData = updateChatSessionProposalData;
  const markProposalDeleted = markChatSessionProposalDeleted;

  const assignCategoryToProposal = useCallback(
    async (messageId: string, category: Category) => {
      let candidateMerchantName: string | null = null;
      let completedProposalToSave: ParsedTransactionProposal | null = null;

      const partialMessage = getChatSessionSnapshot().messages.find(
        (msg) => msg.id === messageId,
      );
      if (
        partialMessage?.partialProposal &&
        category.type !== partialMessage.partialProposal.type
      ) {
        return;
      }
      if (partialMessage?.partialProposal) {
        candidateMerchantName = partialMessage.partialProposal.name;
        const completedProposal: ParsedTransactionProposal = {
          ...partialMessage.partialProposal,
          categoryId: category.id,
          categoryName: category.name,
          categoryIcon: category.icon ?? null,
          categoryColor: category.hexColorsId ?? null,
        };
        const duplicateChecker =
          context.findRecentDuplicateTransaction ?? findRecentDuplicateTransaction;
        const duplicateFlags = getProposalDuplicateFlags(
          completedProposal,
          duplicateChecker,
          getChatDuplicateWarningMessage(lang, completedProposal.name ?? undefined),
        );
        completedProposalToSave = {
          ...completedProposal,
          ...duplicateFlags,
        };
      }

      updateChatSessionMessages((prev) =>
        prev.map((msg) => {
          if (msg.id === messageId && completedProposalToSave) {
            let explanation = `I prepared your transaction for ${category.name}.`;
            if (lang === "fil") {
              explanation = `Naihanda ko ang iyong nagastos para sa ${category.name}.`;
            } else if (lang === "es") {
              explanation = `Preparé tu transacción para ${category.name}.`;
            }

            return {
              ...msg,
              text: explanation,
              failureReason: null,
              proposal: completedProposalToSave,
              partialProposal: null,
            };
          }
          return msg;
        }),
      );

      // In Auto-Save mode, automatically record once category is chosen
      if (
        currentMode === "auto" &&
        onAutoSave &&
        completedProposalToSave &&
        !shouldBlockChatProposalAutoSave(completedProposalToSave)
      ) {
        const sessionGeneration = getChatSessionGeneration();
        const databaseGeneration = getDatabaseReplacementGeneration();
        try {
          if (
            !isChatBoundContextValid(sessionGeneration, databaseGeneration)
          ) {
            return;
          }
          const leaveAutoSaveScope = enterChatAutoSaveScope(
            sessionGeneration,
            databaseGeneration,
          );
          let saveResult: string | boolean | null = null;
          try {
            saveResult = await onAutoSave(completedProposalToSave);
          } finally {
            leaveAutoSaveScope();
          }
          if (
            !saveResult ||
            !isChatBoundContextValid(sessionGeneration, databaseGeneration)
          ) {
            return;
          }
          if (saveResult) {
            const formatted = formatCurrency(
              (completedProposalToSave as ParsedTransactionProposal).amountMinorUnits,
              (completedProposalToSave as ParsedTransactionProposal).currencyCode,
            );
            let explanation = `Recorded ${formatted} for ${category.name}.`;
            if (lang === "fil") {
              explanation = `Naitala ang ${formatted} para sa ${category.name}.`;
            } else if (lang === "es") {
              explanation = `Se registró ${formatted} para ${category.name}.`;
            }

            updateChatSessionMessages((prev) =>
              prev.map((msg) => {
                if (msg.id === messageId && msg.proposal) {
                  return {
                    ...msg,
                    text: explanation,
                    proposal: {
                      ...msg.proposal,
                      isSaved: true,
                      transactionId:
                        typeof saveResult === "string" ? saveResult : undefined,
                    },
                  };
                }
                return msg;
              }),
            );
            await persistTeachingAfterLedgerSave(
              candidateMerchantName,
              category.id,
            );
          }
        } catch {
          const saveFailureText =
            lang === "fil"
              ? "Hindi ma-auto-save. Subukan ang Save sa card."
              : lang === "es"
                ? "No se pudo guardar automáticamente. Usa Guardar en la tarjeta."
                : "Could not auto-save. Use Save on the card.";
          updateChatSessionMessages((prev) =>
            prev.map((msg) =>
              msg.id === messageId && msg.proposal
                ? { ...msg, text: saveFailureText }
                : msg,
            ),
          );
        }
      }
    },
    [
      lang,
      currentMode,
      onAutoSave,
      persistTeachingAfterLedgerSave,
      context.findRecentDuplicateTransaction,
    ],
  );

  const updateProposalCategory = useCallback(
    async (messageId: string, category: Category) => {
      let candidateMerchantName: string | null = null;

      updateChatSessionMessages((prev) =>
        prev.map((msg) => {
          if (msg.id === messageId && msg.proposal) {
            if (category.type !== msg.proposal.type) {
              return msg;
            }
            const originalCatId =
              msg.proposal.originalCategoryId ?? msg.proposal.categoryId;
            const matchedKw = msg.proposal.matchedKeyword;

            candidateMerchantName = msg.proposal.name;

            const updatedProposal: ParsedTransactionProposal = {
              ...msg.proposal,
              categoryId: category.id,
              categoryName: category.name,
              categoryIcon: category.icon ?? null,
              categoryColor: category.hexColorsId ?? null,
            };

            // Check if user changed the category of a matched keyword
            let pendingReassignment = null;
            if (matchedKw && originalCatId && originalCatId !== category.id) {
              pendingReassignment = {
                keyword: matchedKw,
                newCategoryId: category.id,
                newCategoryName: category.name,
              };
            }

            return {
              ...msg,
              proposal: updatedProposal,
              pendingKeywordReassignment: pendingReassignment,
            };
          }
          return msg;
        }),
      );

      // Auto-update merchant's default category if merchant name exists
      if (candidateMerchantName) {
        try {
          await upsertMerchant(candidateMerchantName, category.id);
          await reloadKeywords();
        } catch {
          // Ignore
        }
      }
    },
    [reloadKeywords],
  );

  const confirmReassignKeyword = useCallback(
    async (messageId: string) => {
      let keywordToReassign: string | null = null;
      let newCategoryId: string | null = null;
      let newCategoryName: string | null = null;

      updateChatSessionMessages((prev) =>
        prev.map((msg) => {
          if (msg.id === messageId && msg.pendingKeywordReassignment) {
            keywordToReassign = msg.pendingKeywordReassignment.keyword;
            newCategoryId = msg.pendingKeywordReassignment.newCategoryId;
            newCategoryName = msg.pendingKeywordReassignment.newCategoryName;
            return {
              ...msg,
              pendingKeywordReassignment: null,
            };
          }
          return msg;
        }),
      );

      if (keywordToReassign && newCategoryId && newCategoryName) {
        const restorePending: PendingKeywordReassignment = {
          keyword: keywordToReassign,
          newCategoryId,
          newCategoryName,
        };
        try {
          await reassignCategoryKeyword(keywordToReassign, newCategoryId);
          await reloadKeywords();
        } catch {
          updateChatSessionMessages((prev) =>
            prev.map((msg) =>
              msg.id === messageId
                ? {
                    ...msg,
                    pendingKeywordReassignment: restorePending,
                  }
                : msg,
            ),
          );
        }
      }
    },
    [reloadKeywords],
  );

  const resolveSuggestedAmount = useCallback(
    (assistantMessageId: string, selectedAmount: number) => {
      const snapshot = getChatSessionSnapshot();
      const assistantMessage = snapshot.messages.find(
        (msg) => msg.id === assistantMessageId,
      );
      const assistantIndex = snapshot.messages.findIndex(
        (msg) => msg.id === assistantMessageId,
      );
      const sourceText =
        assistantMessage?.amountResolutionSourceText ??
        (assistantIndex > 0
          ? [...snapshot.messages]
              .slice(0, assistantIndex)
              .reverse()
              .find((msg) => msg.role === "user")?.text
          : undefined);
      if (!sourceText) {
        sendMessage(selectedAmount.toString());
        return;
      }
      sendMessage(
        applySelectedAmountToUserText(sourceText, selectedAmount, {
          language: lang,
        }),
      );
    },
    [lang, sendMessage],
  );

  const dismissReassignKeyword = useCallback((messageId: string) => {
    updateChatSessionMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? { ...msg, pendingKeywordReassignment: null }
          : msg,
      ),
    );
  }, []);

  const clearConversation = useCallback(() => {
    welcomeTimestampRef.current = new Date();
    resetChatSession();
  }, []);

  return {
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
    resolveSuggestedAmount,
    clearConversation,
    categoryKeywordsMap,
    accountKeywordsMap,
    merchantKeywordsMap,
    reloadKeywords,
  };
}

export const useChatToEncode = useChatWithKai;
