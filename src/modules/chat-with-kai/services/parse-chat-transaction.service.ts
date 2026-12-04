import type {
  ParseChatTransactionContext,
  ParseChatTransactionResult,
  ParsedTransactionProposal,
} from "../types/chat-with-kai.types";
import { INTENT_VOCABULARY } from "../constants/intent-vocabulary";
import { buildSuggestedPrompts } from "./build-suggested-prompts.service";
import {
  extractAmount,
  extractAmounts,
  normalizeCurrencyMarker,
} from "./extract-amount.service";
import { getProposalDuplicateFlags } from "../utils/check-chat-proposal-duplicate";
import { extractOccurredAt } from "./extract-transaction-date.service";
import { matchAccounts } from "./match-accounts.service";
import { matchCategory } from "./match-category.service";
import { extractMerchantNote } from "./extract-merchant-note.service";
import type { TransactionType } from "@/modules/transactions";
import type { Category } from "@/modules/categories";
import { getCurrencyMinorUnitExponent } from "@/utils/currency";

function findCategoryByIdForTransactionType(
  categories: Category[],
  categoryId: string,
  transactionType: TransactionType,
): Category | null {
  if (transactionType === "transfer") {
    return null;
  }
  const targetType = transactionType === "income" ? "income" : "expense";
  for (const cat of categories) {
    if (cat.id === categoryId && cat.type === targetType) {
      return cat;
    }
    if (cat.subcategories?.length) {
      for (const sub of cat.subcategories) {
        if (sub.id === categoryId && sub.type === targetType) {
          return sub;
        }
      }
    }
  }
  return null;
}

/**
 * Main Orchestrator: Parses a natural language sentence into a structured transaction proposal.
 */
export function parseChatTransaction(
  rawInput: string,
  context: ParseChatTransactionContext,
): ParseChatTransactionResult {
  const text = rawInput.trim();
  const lang = context.language ?? "en";
  const defaultPrompts = buildSuggestedPrompts({
    accounts: context.accounts,
    defaultExpenseAccountId: context.defaultExpenseAccountId,
    defaultIncomeAccountId: context.defaultIncomeAccountId,
    language: lang,
  });

  if (!text) {
    return {
      success: false,
      reason: "empty",
      message: getLocalizedMessage("empty", lang),
      suggestedPrompts: defaultPrompts.slice(0, 3),
    };
  }

  // 1. Amount Extraction (Check single vs multiple ambiguous amounts)
  const amountsResult = extractAmounts(text, { language: lang });
  if (amountsResult.hasMultipleAmounts) {
    return {
      success: false,
      reason: "multiple_amounts",
      message: getLocalizedMessage("multiple_amounts", lang),
      suggestedPrompts: defaultPrompts.slice(0, 3),
      suggestedAmounts: amountsResult.allAmounts.map((a) => a.rawAmount),
    };
  }

  const amountResult = amountsResult.primaryAmount;
  if (!amountResult) {
    return {
      success: false,
      reason: "missing_amount",
      message: getLocalizedMessage("missing_amount", lang),
      suggestedPrompts: defaultPrompts.slice(0, 3),
    };
  }

  // 2. Intent / Transaction Type Detection
  const detectedType = detectTransactionType(
    text,
    lang,
    context.actionKeywordsMap,
  );

  // 3. Accounts Matching (Source & Destination)
  let defaultAccId: string | null = null;
  if (detectedType === "income") {
    if (
      context.defaultIncomeAccountId &&
      context.accounts.some((a) => a.id === context.defaultIncomeAccountId)
    ) {
      defaultAccId = context.defaultIncomeAccountId;
    } else if (
      context.defaultExpenseAccountId &&
      context.accounts.some((a) => a.id === context.defaultExpenseAccountId)
    ) {
      defaultAccId = context.defaultExpenseAccountId;
    }
  } else {
    if (
      context.defaultExpenseAccountId &&
      context.accounts.some((a) => a.id === context.defaultExpenseAccountId)
    ) {
      defaultAccId = context.defaultExpenseAccountId;
    }
  }

  const accountsResult = matchAccounts(
    text,
    context.accounts,
    detectedType,
    defaultAccId,
    context.accountKeywordsMap,
  );

  if (accountsResult.unmatchedAccountAttempt) {
    return {
      success: false,
      reason: "unknown_account",
      message: getLocalizedMessage(
        "unknown_account",
        lang,
        accountsResult.unmatchedAccountAttempt,
      ),
      suggestedPrompts: defaultPrompts.slice(0, 3),
    };
  }

  if (detectedType === "transfer") {
    if (!accountsResult.sourceAccount || !accountsResult.destinationAccount) {
      if (context.accounts.length < 2) {
        return {
          success: false,
          reason: "missing_accounts",
          message: getLocalizedMessage("need_two_accounts_for_transfer", lang),
          suggestedPrompts: defaultPrompts.slice(0, 3),
        };
      }
      const transferSuggestion = defaultPrompts[2];
      return {
        success: false,
        reason: "missing_transfer_destination",
        message: getLocalizedMessage("missing_transfer_destination", lang),
        suggestedPrompts: transferSuggestion
          ? [transferSuggestion]
          : defaultPrompts,
      };
    }
  }

  // Fallback source account if none matched
  let effectiveSourceAccount =
    accountsResult.sourceAccount ?? context.accounts[0] ?? null;

  if (!effectiveSourceAccount) {
    return {
      success: false,
      reason: "missing_accounts",
      message: getLocalizedMessage("no_accounts_available", lang),
      suggestedPrompts: [],
    };
  }

  // 4. Category Matching (For Expense / Income)
  let categoryResult = matchCategory(
    text,
    context.categories,
    detectedType,
    context.categoryKeywordsMap,
  );

  // 5. Merchant & Note Extraction
  const merchantNoteResult = extractMerchantNote({
    rawText: text,
    matchedAmountText: amountResult.matchedText,
    matchedAccountTexts: accountsResult.matchedTexts,
    matchedCategoryKeyword: categoryResult.matchedKeyword,
    merchantLookupMap: context.merchantKeywordsMap,
  });

  // 5b. Default Category/Account from matched Merchant Table
  if (detectedType !== "transfer" && merchantNoteResult.matchedMerchant) {
    if (!categoryResult.category && merchantNoteResult.matchedMerchant.defaultCategoryId) {
      const defaultCat = findCategoryByIdForTransactionType(
        context.categories,
        merchantNoteResult.matchedMerchant.defaultCategoryId,
        detectedType,
      );
      if (defaultCat) {
        categoryResult = {
          category: defaultCat,
          matchedKeyword: merchantNoteResult.matchedMerchant.name,
          confidence: 0.95,
        };
      }
    }

    const userMentionedAccount = accountsResult.matchedTexts.length > 0;
    if (!userMentionedAccount && merchantNoteResult.matchedMerchant.defaultAccountId) {
      const defaultAcc = context.accounts.find(
        (a) => a.id === merchantNoteResult.matchedMerchant!.defaultAccountId,
      );
      if (defaultAcc) {
        effectiveSourceAccount = defaultAcc;
      }
    }
  }

  // 6. Auto-learning from past transaction history
  if (
    detectedType !== "transfer" &&
    merchantNoteResult.name &&
    context.getMerchantHistory
  ) {
    try {
      const history = context.getMerchantHistory(merchantNoteResult.name);
      if (history) {
        // If category is not yet matched, infer from history frequency
        if (!categoryResult.category && history.mostFrequentCategoryId) {
          const inferredCat = findCategoryByIdForTransactionType(
            context.categories,
            history.mostFrequentCategoryId,
            detectedType,
          );
          if (inferredCat) {
            categoryResult = {
              category: inferredCat,
              matchedKeyword: merchantNoteResult.name,
              confidence: 0.9,
            };
          }
        }

        // If user didn't mention an account explicitly, prefer past frequent account for this merchant
        const userMentionedAccount = accountsResult.matchedTexts.length > 0;
        if (!userMentionedAccount && history.mostFrequentAccountId) {
          const inferredAcc = context.accounts.find(
            (a) => a.id === history.mostFrequentAccountId,
          );
          if (inferredAcc) {
            effectiveSourceAccount = inferredAcc;
          }
        }
      }
    } catch {
      // Graceful fallback if history lookup is unavailable
    }
  }

  let effectivePocketId: string | null = null;
  let effectivePocketName: string | null = null;

  // If user did not explicitly mention an account, resolve default pocket if matching effective account
  if (accountsResult.matchedTexts.length === 0 && context.pockets?.length) {
    const candidatePocketId =
      detectedType === "income"
        ? context.defaultIncomePocketId
        : context.defaultExpensePocketId;

    if (candidatePocketId) {
      const matchedPocket = context.pockets.find(
        (p) =>
          p.id === candidatePocketId &&
          p.accountId === effectiveSourceAccount.id &&
          !p.isArchived,
      );
      if (matchedPocket) {
        effectivePocketId = matchedPocket.id;
        effectivePocketName = matchedPocket.name;
      }
    }
  }

  const currencyCode =
    effectiveSourceAccount.currencyCode || context.defaultCurrency || "PHP";
  const currencyExponent = getCurrencyMinorUnitExponent(currencyCode);
  const resolvedAmountMinorUnits = Math.round(
    amountResult.rawAmount * (10 ** currencyExponent),
  );
  const explicitCurrencyCode =
    amountResult.explicitCurrencyCode ??
    normalizeCurrencyMarker(amountResult.currencySymbol);

  if (
    explicitCurrencyCode &&
    explicitCurrencyCode !== currencyCode
  ) {
    return {
      success: false,
      reason: "explicit_currency_mismatch",
      message: getLocalizedMessage(
        "explicit_currency_mismatch",
        lang,
        explicitCurrencyCode,
        currencyCode,
      ),
      suggestedPrompts: defaultPrompts.slice(0, 3),
    };
  }

  const occurredAt = extractOccurredAt(text, lang);
  const signedAmountMinorUnits = resolveExplicitSignedAmount(
    detectedType,
    amountResult,
    resolvedAmountMinorUnits,
  );

  if (
    detectedType !== "transfer" &&
    categoryResult.category &&
    !findCategoryByIdForTransactionType(
      context.categories,
      categoryResult.category.id,
      detectedType,
    )
  ) {
    categoryResult = {
      category: null,
      matchedKeyword: categoryResult.matchedKeyword,
      confidence: 0,
    };
  }

  // If expense or income and category wasn't found, require category selection
  if (detectedType !== "transfer" && !categoryResult.category) {
    const partialProposal: ParsedTransactionProposal = {
      type: detectedType,
      amountMinorUnits: resolvedAmountMinorUnits,
      currencyCode,
      name: merchantNoteResult.name,
      note: merchantNoteResult.note,
      occurredAt,
      accountId: effectiveSourceAccount.id,
      accountName: effectiveSourceAccount.name,
      accountGroup: effectiveSourceAccount.accountType?.accountGroup ?? null,
      pocketId: effectivePocketId,
      pocketName: effectivePocketName,
      signedAmountMinorUnits,
      categoryId: null,
      categoryName: null,
      categoryIcon: null,
      categoryColor: null,
      merchantId: merchantNoteResult.matchedMerchant?.merchantId ?? null,
      matchedKeyword: categoryResult.matchedKeyword ?? null,
      originalCategoryId: null,
      transferAccountId: null,
      transferAccountName: null,
      isSaved: false,
    };

    return {
      success: false,
      reason: "missing_category",
      message: getLocalizedMessage(
        "missing_category",
        lang,
        merchantNoteResult.name ?? undefined,
      ),
      suggestedPrompts: defaultPrompts.slice(0, 3),
      partialProposal,
    };
  }

  const duplicateFlags =
    detectedType !== "transfer" && context.findRecentDuplicateTransaction
      ? getProposalDuplicateFlags(
          {
            type: detectedType,
            amountMinorUnits: resolvedAmountMinorUnits,
            signedAmountMinorUnits,
            currencyCode,
            name: merchantNoteResult.name,
            note: merchantNoteResult.note,
            occurredAt,
            accountId: effectiveSourceAccount.id,
            accountName: effectiveSourceAccount.name,
            categoryId: categoryResult.category?.id ?? null,
            categoryName: categoryResult.category?.name ?? null,
          } as ParsedTransactionProposal,
          context.findRecentDuplicateTransaction,
          getLocalizedMessage(
            "duplicate_warning",
            lang,
            merchantNoteResult.name ?? undefined,
          ),
        )
      : {
          isPotentialDuplicate: false,
          duplicateWarningMessage: null,
        };

  const proposal: ParsedTransactionProposal = {
    type: detectedType,
    amountMinorUnits: resolvedAmountMinorUnits,
    currencyCode,
    name: merchantNoteResult.name,
    note: merchantNoteResult.note,
    occurredAt,
    signedAmountMinorUnits,
    accountId: effectiveSourceAccount.id,
    accountName: effectiveSourceAccount.name,
    accountGroup: effectiveSourceAccount.accountType?.accountGroup ?? null,
    pocketId: effectivePocketId,
    pocketName: effectivePocketName,
    categoryId: categoryResult.category?.id ?? null,
    categoryName: categoryResult.category?.name ?? null,
    categoryIcon: categoryResult.category?.icon ?? null,
    categoryColor: categoryResult.category?.hexColorsId ?? null,
    merchantId: merchantNoteResult.matchedMerchant?.merchantId ?? null,
    matchedKeyword: categoryResult.matchedKeyword ?? null,
    originalCategoryId: categoryResult.category?.id ?? null,
    transferAccountId: accountsResult.destinationAccount?.id ?? null,
    transferAccountName: accountsResult.destinationAccount?.name ?? null,
    transferAccountGroup: accountsResult.destinationAccount?.accountType?.accountGroup ?? null,
    isSaved: false,
    isPotentialDuplicate: duplicateFlags.isPotentialDuplicate,
    duplicateWarningMessage: duplicateFlags.duplicateWarningMessage,
  };

  return {
    success: true,
    proposal,
    confidence: categoryResult.confidence,
    explanation: getSuccessExplanation(proposal, lang),
  };
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function resolveExplicitSignedAmount(
  type: TransactionType,
  amount: { isExplicitlyNegative?: boolean },
  resolvedAmountMinorUnits: number,
): number | undefined {
  if (!amount.isExplicitlyNegative) {
    return undefined;
  }
  if (type === "expense") {
    return Math.abs(resolvedAmountMinorUnits);
  }
  if (type === "income") {
    return -Math.abs(resolvedAmountMinorUnits);
  }
  return undefined;
}

/**
 * Detects whether the prompt is an expense, income, or transfer.
 */
function detectTransactionType(
  text: string,
  lang: "en" | "fil" | "es",
  actionKeywordsMap?: Map<string, TransactionType>,
): TransactionType {
  const lower = text.toLowerCase();

  // 1. Dynamic Action Keywords from SQLite if provided
  if (actionKeywordsMap && actionKeywordsMap.size > 0) {
    const sortedKeywords = Array.from(actionKeywordsMap.keys()).sort(
      (a, b) => b.length - a.length,
    );

    // Check transfer cues first
    for (const kw of sortedKeywords) {
      if (actionKeywordsMap.get(kw) === "transfer") {
        if (new RegExp(`\\b${escapeRegExp(kw)}\\b`, "i").test(lower)) {
          return "transfer";
        }
      }
    }

    // Check income cues
    for (const kw of sortedKeywords) {
      if (actionKeywordsMap.get(kw) === "income") {
        if (new RegExp(`\\b${escapeRegExp(kw)}\\b`, "i").test(lower)) {
          return "income";
        }
      }
    }

    // Check expense cues explicitly
    for (const kw of sortedKeywords) {
      if (actionKeywordsMap.get(kw) === "expense") {
        if (new RegExp(`\\b${escapeRegExp(kw)}\\b`, "i").test(lower)) {
          return "expense";
        }
      }
    }
  }

  // 2. Static vocabulary fallback
  const vocab = INTENT_VOCABULARY[lang] ?? INTENT_VOCABULARY.en;

  // Check transfer cues first
  for (const cue of vocab.transfer) {
    if (new RegExp(`\\b${escapeRegExp(cue)}\\b`, "i").test(lower)) {
      return "transfer";
    }
  }

  // Check income cues
  for (const cue of vocab.income) {
    if (new RegExp(`\\b${escapeRegExp(cue)}\\b`, "i").test(lower)) {
      return "income";
    }
  }

  // Default to expense
  return "expense";
}

function getLocalizedMessage(
  key:
    | "empty"
    | "missing_amount"
    | "multiple_amounts"
    | "missing_category"
    | "duplicate_warning"
    | "missing_transfer_destination"
    | "need_two_accounts_for_transfer"
    | "no_accounts_available"
    | "unknown_account"
    | "explicit_currency_mismatch",
  lang: "en" | "fil" | "es",
  param?: string,
  secondParam?: string,
): string {
  const messages: Record<string, Record<"en" | "fil" | "es", string>> = {
    empty: {
      en: "Please type a message, for example: 'Spent 500 on lunch'.",
      fil: "Mangyaring mag-type ng mensahe, halimbawa: 'Nagastos ng 500 sa tanghalian'.",
      es: "Por favor escribe un mensaje, por ejemplo: 'Gasté 500 en almuerzo'.",
    },
    missing_amount: {
      en: "I couldn't identify the amount. How much was spent, received, or transferred? (e.g., 'Spent 500 on lunch').",
      fil: "Hindi ko nakita ang halaga. Magkano ang nagastos, natanggap, o inilipat? (hal., 'Nagastos ng 500 sa tanghalian').",
      es: "No pude identificar el monto. ¿Cuánto gastaste, recibiste o transferiste? (ej., 'Gasté 500 en almuerzo').",
    },
    multiple_amounts: {
      en: "I found multiple amounts in your message. Which one is the transaction amount?",
      fil: "May nakita akong higit sa isang halaga sa iyong mensahe. Alin dito ang halaga ng transaksyon?",
      es: "Encontré varios montos en tu mensaje. ¿Cuál es el monto de la transacción?",
    },
    missing_category: {
      en: param
        ? `I prepared your transaction at ${param}. Which category should I put this under?`
        : "Which category should I put this transaction under?",
      fil: param
        ? `Naihanda ko ang transaksyon sa ${param}. Saang kategorya ko ito ilalagay?`
        : "Saang kategorya ko dapat ilagay ang transaksyong ito?",
      es: param
        ? `Preparé tu transacción en ${param}. ¿En qué categoría debo colocarla?`
        : "¿En qué categoría debo colocar esta transacción?",
    },
    duplicate_warning: {
      en: param
        ? `A similar transaction at ${param} was already recorded in the last 24 hours.`
        : "A similar transaction was already recorded in the last 24 hours.",
      fil: param
        ? `May katulad na transaksyon sa ${param} na naitala na sa nakalipas na 24 oras.`
        : "May katulad na transaksyon na naitala na sa nakalipas na 24 oras.",
      es: param
        ? `Ya se registró una transacción similar en ${param} en las últimas 24 horas.`
        : "Ya se registró una transacción similar en las últimas 24 horas.",
    },
    missing_transfer_destination: {
      en: "I recognize a transfer, but where would you like to transfer to? (e.g. 'to GCash')",
      fil: "Naiintindihan ko na ito ay paglipat, ngunit saan mo gustong ilipat? (hal., 'papuntang GCash')",
      es: "Reconozco una transferencia, pero ¿a qué cuenta deseas transferir? (ej., 'a BBVA')",
    },
    need_two_accounts_for_transfer: {
      en: "You need at least two accounts to record a transfer.",
      fil: "Kailangan mo ng kahit dalawang account upang magtala ng paglipat.",
      es: "Necesitas al menos dos cuentas para registrar una transferencia.",
    },
    no_accounts_available: {
      en: "No active accounts found. Please create an account first.",
      fil: "Walang nahanap na aktibong account. Mangyaring gumawa muna ng account.",
      es: "No se encontraron cuentas activas. Por favor crea una cuenta primero.",
    },
    unknown_account: {
      en: `I couldn't find an account matching '${param ?? "account"}'. Please check your account name or add it in Manage Kai Knowledge.`,
      fil: `Hindi ko mahanap ang account na tumutugma sa '${param ?? "account"}'. Pakitingnan ang pangalan ng iyong account o idagdag ito sa Kaalaman ni Kai.`,
      es: `No pude encontrar una cuenta que coincida con '${param ?? "cuenta"}'. Por favor verifica el nombre de tu cuenta o agrégala en Conocimiento de Kai.`,
    },
    explicit_currency_mismatch: {
      en: `You wrote ${param ?? "one currency"}, but ${secondParam ?? "the selected account"} uses a different currency. Please match the amount currency to the account or open the transaction form.`,
      fil: `Isinulat mo ang ${param ?? "isang currency"}, ngunit iba ang currency ng ${secondParam ?? "napiling account"}. Pakitugma ang currency ng halaga sa account o buksan ang form ng transaksyon.`,
      es: `Escribiste ${param ?? "una moneda"}, pero ${secondParam ?? "la cuenta seleccionada"} usa otra moneda. Iguala la moneda del monto con la cuenta o abre el formulario de transacción.`,
    },
  };

  return messages[key]?.[lang] ?? messages[key]?.en ?? "Could not understand prompt.";
}

function getSuccessExplanation(
  proposal: ParsedTransactionProposal,
  lang: "en" | "fil" | "es",
): string {
  if (proposal.type === "transfer") {
    if (lang === "fil") {
      return `Naihanda ko ang paglipat mula ${proposal.accountName} papuntang ${proposal.transferAccountName ?? "Account"}.`;
    }
    if (lang === "es") {
      return `Preparé la transferencia de ${proposal.accountName} hacia ${proposal.transferAccountName ?? "Cuenta"}.`;
    }
    return `I prepared the transfer from ${proposal.accountName} to ${proposal.transferAccountName ?? "Account"}.`;
  }

  if (proposal.type === "income") {
    if (lang === "fil") {
      return `Naihanda ko ang kita para sa ${proposal.accountName}.`;
    }
    if (lang === "es") {
      return `Preparé el ingreso para ${proposal.accountName}.`;
    }
    return `I prepared the income for ${proposal.accountName}.`;
  }

  if (lang === "fil") {
    return `Naihanda ko ang iyong nagastos para sa ${proposal.categoryName ?? "gastusin"}.`;
  }
  if (lang === "es") {
    return `Preparé tu gasto para ${proposal.categoryName ?? "gastos"}.`;
  }
  return `I prepared your transaction for ${proposal.categoryName ?? "expenses"}.`;
}
