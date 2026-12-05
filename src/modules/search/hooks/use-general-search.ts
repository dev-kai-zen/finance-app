import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocalization } from "@/infrastructure/localization";
import {
  searchAccounts,
  searchPockets,
  type AccountSearchResult,
  type PocketSearchResult,
} from "@/modules/accounts";
import { searchCategories, type CategorySearchResult } from "@/modules/categories";
import {
  searchTransactions,
  type TransactionSearchResult,
} from "@/modules/transactions";
import { searchBudgets, type BudgetSearchResult } from "@/modules/budgets";
import { searchGoals, type GoalSearchResult } from "@/modules/goals";
import { searchNotes, type NoteSearchResult } from "@/modules/notes";
import {
  searchScheduledTransactions,
  type ScheduledTransactionSearchResult,
} from "@/modules/scheduled-transactions";
import { searchLabels, type LabelSearchResult } from "@/modules/labels";
import {
  searchSubscriptions,
  type SubscriptionSearchResult,
} from "@/modules/subscriptions";
import {
  formatPrivacyAmount,
  useExperiencePreferences,
  usePrivacyMode,
} from "@/modules/settings";
import { scheduleAfterPaint } from "@/utils/schedule-after-paint";
import { formatCurrency } from "@/utils/currency";
import {
  SEARCH_CATALOG,
  SUGGESTED_SHORTCUT_IDS,
} from "../constants/search-catalog";
import type {
  SearchResultItem,
  SearchResultSection,
} from "../types/search.types";

export const SEARCH_SECTION_LIMIT = 8;

function resolveSearchDateLocale(locale?: string): string {
  if (locale === "fil") return "fil-PH";
  if (locale === "es") return "es-ES";
  return "en-US";
}

function formatSearchScheduleFrequency(
  frequency: string,
  intervalCount: number | undefined,
  t: ReturnType<typeof useLocalization>["t"],
): string {
  const count = intervalCount && intervalCount > 1 ? intervalCount : 1;
  switch (frequency) {
    case "once":
      return t("scheduledTransactions.recurrence.once", {
        defaultValue: "Once",
      });
    case "daily":
      return count > 1
        ? t("scheduledTransactions.recurrence.everyDays", {
            count,
            defaultValue: `Every ${count} days`,
          })
        : t("scheduledTransactions.recurrence.daily", {
            defaultValue: "Daily",
          });
    case "weekly":
      return count > 1
        ? t("scheduledTransactions.recurrence.everyWeeks", {
            count,
            defaultValue: `Every ${count} weeks`,
          })
        : t("scheduledTransactions.recurrence.weekly", {
            defaultValue: "Weekly",
          });
    case "monthly":
      return count > 1
        ? t("scheduledTransactions.recurrence.everyMonths", {
            count,
            defaultValue: `Every ${count} months`,
          })
        : t("scheduledTransactions.recurrence.monthly", {
            defaultValue: "Monthly",
          });
    case "yearly":
      return count > 1
        ? t("scheduledTransactions.recurrence.everyYears", {
            count,
            defaultValue: `Every ${count} years`,
          })
        : t("scheduledTransactions.recurrence.yearly", {
            defaultValue: "Yearly",
          });
    default:
      return frequency;
  }
}

type SearchDomainKey =
  | "transactions"
  | "accounts"
  | "pockets"
  | "categories"
  | "budgets"
  | "goals"
  | "notes"
  | "schedules"
  | "labels"
  | "subscriptions";

const ALL_SEARCH_DOMAINS: readonly SearchDomainKey[] = [
  "transactions",
  "accounts",
  "pockets",
  "categories",
  "budgets",
  "goals",
  "notes",
  "schedules",
  "labels",
  "subscriptions",
];

interface SearchSnapshot {
  query: string;
  accounts: AccountSearchResult[];
  pockets: PocketSearchResult[];
  categories: CategorySearchResult[];
  transactions: TransactionSearchResult[];
  subscriptions: SubscriptionSearchResult[];
  budgets: BudgetSearchResult[];
  goals: GoalSearchResult[];
  notes: NoteSearchResult[];
  schedules: ScheduledTransactionSearchResult[];
  labels: LabelSearchResult[];
  errors: Partial<Record<SearchDomainKey, string>>;
}

const EMPTY_SNAPSHOT: SearchSnapshot = {
  query: "",
  accounts: [],
  pockets: [],
  categories: [],
  transactions: [],
  subscriptions: [],
  budgets: [],
  goals: [],
  notes: [],
  schedules: [],
  labels: [],
  errors: {},
};

function runDomainQuery<T>(
  fn: () => T[],
  fallbackMessage: string,
): { rows: T[]; error: string | null } {
  try {
    return { rows: fn(), error: null };
  } catch (err) {
    return {
      rows: [],
      error: err instanceof Error && err.message ? err.message : fallbackMessage,
    };
  }
}

function executeBoundedSearch(
  query: string,
  domainsToRun: readonly SearchDomainKey[],
  previous: SearchSnapshot,
): SearchSnapshot {
  const base: SearchSnapshot =
    previous.query === query
      ? { ...previous, errors: { ...previous.errors } }
      : { ...EMPTY_SNAPSHOT, query, errors: {} };

  const domainSet = new Set(domainsToRun);

  if (domainSet.has("transactions")) {
    const res = runDomainQuery(
      () => searchTransactions(query, SEARCH_SECTION_LIMIT),
      "Transaction search failed",
    );
    base.transactions = res.rows;
    if (res.error) base.errors.transactions = res.error;
    else delete base.errors.transactions;
  }

  if (domainSet.has("accounts")) {
    const res = runDomainQuery(
      () => searchAccounts(query, SEARCH_SECTION_LIMIT),
      "Account search failed",
    );
    base.accounts = res.rows;
    if (res.error) base.errors.accounts = res.error;
    else delete base.errors.accounts;
  }

  if (domainSet.has("pockets")) {
    const res = runDomainQuery(
      () => searchPockets(query, SEARCH_SECTION_LIMIT),
      "Pocket search failed",
    );
    base.pockets = res.rows;
    if (res.error) base.errors.pockets = res.error;
    else delete base.errors.pockets;
  }

  if (domainSet.has("categories")) {
    const res = runDomainQuery(
      () => searchCategories(query, SEARCH_SECTION_LIMIT),
      "Category search failed",
    );
    base.categories = res.rows;
    if (res.error) base.errors.categories = res.error;
    else delete base.errors.categories;
  }

  if (domainSet.has("budgets")) {
    const res = runDomainQuery(
      () => searchBudgets(query, SEARCH_SECTION_LIMIT),
      "Budget search failed",
    );
    base.budgets = res.rows;
    if (res.error) base.errors.budgets = res.error;
    else delete base.errors.budgets;
  }

  if (domainSet.has("goals")) {
    const res = runDomainQuery(
      () => searchGoals(query, SEARCH_SECTION_LIMIT),
      "Goal search failed",
    );
    base.goals = res.rows;
    if (res.error) base.errors.goals = res.error;
    else delete base.errors.goals;
  }

  if (domainSet.has("notes")) {
    const res = runDomainQuery(
      () => searchNotes(query, SEARCH_SECTION_LIMIT),
      "Note search failed",
    );
    base.notes = res.rows;
    if (res.error) base.errors.notes = res.error;
    else delete base.errors.notes;
  }

  if (domainSet.has("schedules")) {
    const res = runDomainQuery(
      () => searchScheduledTransactions(query, SEARCH_SECTION_LIMIT),
      "Schedule search failed",
    );
    base.schedules = res.rows;
    if (res.error) base.errors.schedules = res.error;
    else delete base.errors.schedules;
  }

  if (domainSet.has("labels")) {
    const res = runDomainQuery(
      () => searchLabels(query, SEARCH_SECTION_LIMIT),
      "Label search failed",
    );
    base.labels = res.rows;
    if (res.error) base.errors.labels = res.error;
    else delete base.errors.labels;
  }

  if (domainSet.has("subscriptions")) {
    const res = runDomainQuery(
      () => searchSubscriptions(query, SEARCH_SECTION_LIMIT),
      "Subscription search failed",
    );
    base.subscriptions = res.rows;
    if (res.error) base.errors.subscriptions = res.error;
    else delete base.errors.subscriptions;
  }

  return base;
}

export function useGeneralSearch(query: string, isOpen: boolean = false) {
  const { locale, t } = useLocalization();
  const { isPrivate } = usePrivacyMode();
  const experience =
    typeof useExperiencePreferences === "function"
      ? useExperiencePreferences()
      : null;
  const canAccessDeveloperTools = Boolean(
    experience?.isDevModeAllowed && experience?.developerMode,
  );
  const normalizedQuery = isOpen ? query.trim().toLowerCase() : "";
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [searchPending, setSearchPending] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);
  const [snapshot, setSnapshot] = useState<SearchSnapshot>(EMPTY_SNAPSHOT);

  const lastQueryRef = useRef("");
  const pendingRetryDomainsRef = useRef<SearchDomainKey[] | null>(null);

  useEffect(() => {
    if (!normalizedQuery) {
      lastQueryRef.current = "";
      pendingRetryDomainsRef.current = null;
      setSearchPending(false);
      setDebouncedQuery("");
      setSnapshot(EMPTY_SNAPSHOT);
      return;
    }

    const isRetryForSameQuery =
      retryNonce > 0 && lastQueryRef.current === normalizedQuery;
    lastQueryRef.current = normalizedQuery;

    const domainsToRun =
      isRetryForSameQuery && pendingRetryDomainsRef.current?.length
        ? pendingRetryDomainsRef.current
        : ALL_SEARCH_DOMAINS;
    pendingRetryDomainsRef.current = null;

    let cancelled = false;
    let cancelRead: (() => void) | undefined;

    const runBoundedReads = () => {
      cancelRead = scheduleAfterPaint(() => {
        if (cancelled) return;
        setSnapshot((prev) =>
          executeBoundedSearch(normalizedQuery, domainsToRun, prev),
        );
        if (!cancelled) {
          setSearchPending(false);
        }
      });
    };

    setSearchPending(true);

    if (isRetryForSameQuery) {
      setDebouncedQuery(normalizedQuery);
      runBoundedReads();
      return () => {
        cancelled = true;
        cancelRead?.();
      };
    }

    const timer = setTimeout(() => {
      if (cancelled) return;
      setDebouncedQuery(normalizedQuery);
      runBoundedReads();
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      cancelRead?.();
    };
  }, [normalizedQuery, retryNonce]);

  // Clear/close immediately, even before effects reset the debounced snapshot.
  const activeQuery = normalizedQuery ? debouncedQuery : "";
  const loading =
    Boolean(normalizedQuery) &&
    (searchPending ||
      normalizedQuery !== activeQuery ||
      snapshot.query !== activeQuery);

  const sections = useMemo<SearchResultSection[]>(() => {
    if (loading) return [];
    const trimmed = activeQuery;

    // 1. If query is empty, show curated suggestions
    if (!trimmed) {
      const suggestedItems: SearchResultItem[] = SUGGESTED_SHORTCUT_IDS.map(
        (id) => {
          const item = SEARCH_CATALOG.find((catItem) => catItem.id === id);
          if (!item || (item.requiresDevMode && !canAccessDeveloperTools)) {
            return null;
          }
          return {
            id: item.id,
            category: item.category,
            title: t(item.titleKey),
            description: t(item.descriptionKey),
            iconName: item.iconName,
            iconColor: item.iconColor,
            route: item.route,
            targetId: item.targetId,
            openModal: item.openModal,
            badge:
              item.category === "setting"
                ? t("search.guidesToSetting")
                : item.category === "action"
                  ? t("search.itemActionBadge")
                  : undefined,
            isSuggested: true,
          };
        },
      ).filter(Boolean) as SearchResultItem[];

      if (suggestedItems.length === 0) return [];
      return [
        {
          category: "action",
          title: t("search.suggestedTitle"),
          data: suggestedItems,
        },
      ];
    }

    // 2. Filter static catalog items
    const matchedActions: SearchResultItem[] = [];
    const matchedScreens: SearchResultItem[] = [];
    const matchedSettings: SearchResultItem[] = [];

    for (const item of SEARCH_CATALOG) {
      if (item.requiresDevMode && !canAccessDeveloperTools) {
        continue;
      }
      const title = t(item.titleKey);
      const description = t(item.descriptionKey);
      const titleMatch = title.toLowerCase().includes(trimmed);
      const descMatch = description.toLowerCase().includes(trimmed);
      const keywordMatch = item.keywords.some(
        (k) => k.includes(trimmed) || trimmed.includes(k),
      );

      if (titleMatch || descMatch || keywordMatch) {
        const resultItem: SearchResultItem = {
          id: item.id,
          category: item.category,
          title,
          description,
          iconName: item.iconName,
          iconColor: item.iconColor,
          route: item.route,
          targetId: item.targetId,
          openModal: item.openModal,
          badge:
            item.category === "setting"
              ? t("search.guidesToSetting")
              : item.category === "action"
                ? t("search.itemActionBadge")
                : t("search.itemScreenBadge"),
        };

        if (item.category === "action") matchedActions.push(resultItem);
        else if (item.category === "screen") matchedScreens.push(resultItem);
        else if (item.category === "setting") matchedSettings.push(resultItem);
      }
    }

    const activeSnapshot = snapshot.query === trimmed ? snapshot : EMPTY_SNAPSHOT;
    const dateLocale = resolveSearchDateLocale(locale);
    const hiddenAmountLabel = t("search.hiddenAmount", {
      defaultValue: "Hidden amount",
    });
    const fallbackTransactionTitle = t("search.fallbackTransaction", {
      defaultValue: "Transaction",
    });
    const fallbackNoteTitle = t("search.fallbackNote", {
      defaultValue: "Note",
    });
    const fallbackScheduleTitle = t("search.fallbackSchedule", {
      defaultValue: "Scheduled Transaction",
    });

    // 3. Map bounded accounts
    const matchedAccounts: SearchResultItem[] = activeSnapshot.accounts.map(
      (acc) => ({
        id: `user_account_${acc.id}`,
        category: "account",
        title: acc.name,
        description: acc.accountTypeName
          ? `${acc.accountTypeName} · ${acc.currencyCode}`
          : acc.currencyCode,
        iconName: "wallet",
        iconColor: "#10B981",
        route: `/accounts?accountId=${acc.id}`,
        badge: t("search.sectionAccounts"),
      }),
    );

    // 4. Map bounded pockets
    const matchedPockets: SearchResultItem[] = activeSnapshot.pockets.map(
      (p) => ({
        id: `user_pocket_${p.id}`,
        category: "pocket",
        title: p.name,
        description: p.accountName
          ? `${p.accountName} · ${t("search.sectionPockets")}`
          : t("search.sectionPockets"),
        iconName: "wallet",
        iconColor: "#06B6D4",
        route: `/accounts?accountId=${p.accountId}&pocketId=${p.id}`,
        badge: t("search.sectionPockets"),
      }),
    );

    // 5. Map bounded categories
    const matchedCategories: SearchResultItem[] = activeSnapshot.categories.map(
      (cat) => ({
        id: `user_category_${cat.id}`,
        category: "category",
        title: cat.name,
        description:
          cat.type === "expense"
            ? t("search.screenCategoriesExpense")
            : t("search.screenCategoriesIncome"),
        iconName: "tags",
        iconColor: cat.type === "expense" ? "#EF4444" : "#10B981",
        route: `/categories?type=${cat.type}&categoryId=${cat.id}`,
        badge: t("search.sectionCategories"),
      }),
    );

    // 6. Map bounded transactions
    const matchedTransactions: SearchResultItem[] =
      activeSnapshot.transactions.map((tx) => {
        const dateStr = new Date(tx.occurredAt).toLocaleDateString(dateLocale, {
          month: "short",
          day: "numeric",
        });
        const rawAmountStr = formatCurrency(tx.amountMinorUnits, tx.currencyCode);
        const amountStr = formatPrivacyAmount(rawAmountStr, isPrivate);
        const visibleNote = !isPrivate && tx.note ? tx.note : null;
        const searchParam = encodeURIComponent(
          tx.name || tx.categoryName || tx.note || trimmed,
        );
        return {
          id: `user_tx_${tx.id}`,
          category: "transaction",
          title:
            tx.name || tx.categoryName || visibleNote || fallbackTransactionTitle,
          description: `${dateStr} · ${amountStr}${visibleNote ? ` · ${visibleNote}` : ""}`,
          accessibilityDescription: isPrivate
            ? `${dateStr} · ${hiddenAmountLabel}`
            : undefined,
          iconName: "receipt",
          iconColor: tx.type === "expense" ? "#EF4444" : "#10B981",
          route: `/transactions?search=${searchParam}&inspectId=${tx.id}`,
          badge: t("search.sectionTransactions"),
        };
      });

    // 7. Map bounded subscriptions
    const matchedSubscriptions: SearchResultItem[] =
      activeSnapshot.subscriptions.map((sub) => {
        const rawAmountStr = formatCurrency(
          sub.amountMinorUnits,
          sub.currencyCode,
        );
        const amountStr = formatPrivacyAmount(rawAmountStr, isPrivate);
        const cycleLabel =
          sub.billingCycle === "weekly"
            ? t("subscriptions.cycleWeekly", { defaultValue: "Weekly" })
            : sub.billingCycle === "monthly"
              ? t("subscriptions.cycleMonthly", { defaultValue: "Monthly" })
              : sub.billingCycle === "quarterly"
                ? t("subscriptions.cycleQuarterly", {
                    defaultValue: "Quarterly",
                  })
                : sub.billingCycle === "semi_annual"
                  ? t("subscriptions.cycleSemiAnnual", {
                      defaultValue: "Semi-Annual",
                    })
                  : t("subscriptions.cycleYearly", { defaultValue: "Yearly" });

        const nextRenewalStr = sub.nextRenewalDate
          ? new Date(sub.nextRenewalDate).toLocaleDateString(dateLocale, {
              month: "short",
              day: "numeric",
            })
          : "";

        const statusText = sub.archivedAt
          ? t("subscriptions.filterArchived", { defaultValue: "Archived" })
          : sub.status === "trial"
            ? t("subscriptions.filterTrial", { defaultValue: "Trial" })
            : sub.status === "paused"
              ? t("subscriptions.filterPaused", { defaultValue: "Paused" })
              : null;

        const descParts = [cycleLabel, amountStr];
        if (nextRenewalStr) descParts.push(nextRenewalStr);
        if (statusText) descParts.push(statusText);

        const a11yParts = isPrivate
          ? [cycleLabel, hiddenAmountLabel, nextRenewalStr, statusText].filter(
              Boolean,
            )
          : null;

        return {
          id: `user_subscription_${sub.id}`,
          category: "subscription",
          title: sub.name,
          description: descParts.join(" · "),
          accessibilityDescription: a11yParts
            ? a11yParts.join(" · ")
            : undefined,
          iconName: "repeat",
          iconColor: sub.color || "#8B5CF6",
          route: `/subscriptions?subscriptionId=${sub.id}`,
          badge: t("search.sectionSubscriptions"),
        };
      });

    // 8. Map bounded budgets
    const matchedBudgets: SearchResultItem[] = activeSnapshot.budgets.map(
      (b) => {
        const amountStr = formatPrivacyAmount(
          formatCurrency(b.amountMinorUnits, b.currencyCode),
          isPrivate,
        );
        return {
          id: `user_budget_${b.id}`,
          category: "budget",
          title: b.categoryName,
          description: `${t("search.sectionBudgets")} · ${amountStr}`,
          accessibilityDescription: isPrivate
            ? `${t("search.sectionBudgets")} · ${hiddenAmountLabel}`
            : undefined,
          iconName: "pie-chart",
          iconColor: "#EC4899",
          route: `/budgets?categoryId=${b.categoryId}`,
          badge: t("search.sectionBudgets"),
        };
      },
    );

    // 9. Map bounded savings goals
    const matchedGoals: SearchResultItem[] = activeSnapshot.goals.map((g) => {
      const amountStr = formatPrivacyAmount(
        formatCurrency(g.targetAmountMinorUnits, g.currencyCode),
        isPrivate,
      );
      return {
        id: `user_goal_${g.id}`,
        category: "goal",
        title: g.name,
        description: `${t("search.sectionGoals")} · ${amountStr}`,
        accessibilityDescription: isPrivate
          ? `${t("search.sectionGoals")} · ${hiddenAmountLabel}`
          : undefined,
        iconName: "target",
        iconColor: "#8B5CF6",
        route: `/goals?goalId=${g.id}`,
        badge: t("search.sectionGoals"),
      };
    });

    // 10. Map bounded notes (projected snippet only, hidden in privacy mode)
    const matchedNotes: SearchResultItem[] = activeSnapshot.notes.map((n) => ({
      id: `user_note_${n.id}`,
      category: "note",
      title: n.title || fallbackNoteTitle,
      description:
        !isPrivate && n.contentPreview
          ? n.contentPreview.slice(0, 40)
          : t("search.sectionNotes"),
      iconName: "file-text",
      iconColor: n.color || "#F59E0B",
      route: `/notes?noteId=${n.id}`,
      badge: t("search.sectionNotes"),
    }));

    // 11. Map bounded scheduled transactions
    const matchedSchedules: SearchResultItem[] = activeSnapshot.schedules.map(
      (s) => {
        const amountStr = formatPrivacyAmount(
          formatCurrency(s.amountMinorUnits, s.currencyCode || "PHP"),
          isPrivate,
        );
        const visibleNote = !isPrivate && s.note ? s.note : null;
        const frequencyLabel = formatSearchScheduleFrequency(
          s.frequency,
          s.intervalCount,
          t,
        );
        return {
          id: `user_schedule_${s.id}`,
          category: "schedule",
          title: s.name || visibleNote || fallbackScheduleTitle,
          description: `${frequencyLabel} · ${amountStr}`,
          accessibilityDescription: isPrivate
            ? `${frequencyLabel} · ${hiddenAmountLabel}`
            : undefined,
          iconName: "calendar",
          iconColor: "#3B82F6",
          route: `/transactions/scheduled?scheduleId=${s.id}`,
          badge: t("search.sectionSchedules"),
        };
      },
    );

    // 12. Map bounded labels
    const matchedLabels: SearchResultItem[] = activeSnapshot.labels.map(
      (l) => ({
        id: `user_label_${l.id}`,
        category: "label",
        title: l.name,
        description: t("search.sectionLabels"),
        iconName: "tags",
        iconColor: l.color || "#6366F1",
        route: `/transactions?labelId=${l.id}`,
        badge: t("search.sectionLabels"),
      }),
    );

    const resultSections: SearchResultSection[] = [];
    if (matchedActions.length > 0) {
      resultSections.push({
        category: "action",
        title: t("search.sectionActions"),
        data: matchedActions,
      });
    }
    if (matchedScreens.length > 0) {
      resultSections.push({
        category: "screen",
        title: t("search.sectionScreens"),
        data: matchedScreens,
      });
    }
    if (matchedSettings.length > 0) {
      resultSections.push({
        category: "setting",
        title: t("search.sectionSettings"),
        data: matchedSettings,
      });
    }
    if (matchedAccounts.length > 0) {
      resultSections.push({
        category: "account",
        title: t("search.sectionAccounts"),
        data: matchedAccounts,
      });
    }
    if (matchedPockets.length > 0) {
      resultSections.push({
        category: "pocket",
        title: t("search.sectionPockets"),
        data: matchedPockets,
      });
    }
    if (matchedCategories.length > 0) {
      resultSections.push({
        category: "category",
        title: t("search.sectionCategories"),
        data: matchedCategories,
      });
    }
    if (matchedTransactions.length > 0) {
      resultSections.push({
        category: "transaction",
        title: t("search.sectionTransactions"),
        data: matchedTransactions,
      });
    }
    if (matchedSubscriptions.length > 0) {
      resultSections.push({
        category: "subscription",
        title: t("search.sectionSubscriptions"),
        data: matchedSubscriptions,
      });
    }
    if (matchedBudgets.length > 0) {
      resultSections.push({
        category: "budget",
        title: t("search.sectionBudgets"),
        data: matchedBudgets,
      });
    }
    if (matchedGoals.length > 0) {
      resultSections.push({
        category: "goal",
        title: t("search.sectionGoals"),
        data: matchedGoals,
      });
    }
    if (matchedNotes.length > 0) {
      resultSections.push({
        category: "note",
        title: t("search.sectionNotes"),
        data: matchedNotes,
      });
    }
    if (matchedSchedules.length > 0) {
      resultSections.push({
        category: "schedule",
        title: t("search.sectionSchedules"),
        data: matchedSchedules,
      });
    }
    if (matchedLabels.length > 0) {
      resultSections.push({
        category: "label",
        title: t("search.sectionLabels"),
        data: matchedLabels,
      });
    }

    return resultSections;
  }, [loading, activeQuery, snapshot, locale, t, isPrivate, canAccessDeveloperTools]);

  const totalResults = useMemo(() => {
    return sections.reduce((acc, sec) => acc + sec.data.length, 0);
  }, [sections]);

  const failedDomainKeys = useMemo<SearchDomainKey[]>(() => {
    if (!normalizedQuery || loading || snapshot.query !== activeQuery) {
      return [];
    }
    return ALL_SEARCH_DOMAINS.filter((key) => Boolean(snapshot.errors[key]));
  }, [normalizedQuery, loading, snapshot, activeQuery]);

  const failedSections = useMemo<string[]>(() => {
    if (failedDomainKeys.length === 0) return [];
    const labelsByKey: Record<SearchDomainKey, string> = {
      transactions: t("search.sectionTransactions"),
      accounts: t("search.sectionAccounts"),
      pockets: t("search.sectionPockets"),
      categories: t("search.sectionCategories"),
      budgets: t("search.sectionBudgets"),
      goals: t("search.sectionGoals"),
      notes: t("search.sectionNotes"),
      schedules: t("search.sectionSchedules"),
      labels: t("search.sectionLabels"),
      subscriptions: t("search.sectionSubscriptions"),
    };
    return failedDomainKeys.map((key) => labelsByKey[key]);
  }, [failedDomainKeys, t]);

  const error =
    failedSections.length > 0 ? t("search.errorSubtitle") : null;

  const retry = useCallback(() => {
    if (!normalizedQuery || failedDomainKeys.length === 0) return;
    pendingRetryDomainsRef.current = failedDomainKeys;
    setRetryNonce((prev) => prev + 1);
  }, [normalizedQuery, failedDomainKeys]);

  return {
    sections: loading ? [] : sections,
    totalResults: loading ? 0 : totalResults,
    hasQuery: Boolean(normalizedQuery),
    loading,
    error,
    failedSections,
    retry,
  };
}
