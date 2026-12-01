import { db, type DbContext } from "@/infrastructure/database/client";
import { getCategoriesByIds } from "@/modules/categories";
import { getAccountsWithBalances } from "@/modules/accounts";
import {
  getCurrencyPreferences,
  getExchangeRateMap,
} from "@/modules/currencies";
import {
  getAccountBalanceDeltasAtDate,
  getAccountBalanceDeltasAtDates,
  getRecentTransactions,
  getCategoryExpenseTotalsGrouped,
  getMonthlyCashflow as getMonthlyCashflowService,
} from "@/modules/transactions";
import {
  convertCurrencyMinorUnits,
  DEFAULT_BASE_CURRENCY,
} from "@/utils/currency";
import type {
  AccountWithBalance,
  CategorySpendingItem,
  DashboardSummary,
  MonthlyCashflow,
  NetWorthHistory,
  NetWorthHistoryPoint,
  NetWorthPeriod,
} from "../types/dashboard.types";

const NET_WORTH_PERIODS: NetWorthPeriod[] = ["1W", "3M", "6M", "1Y", "ALL"];

export function getAccountDynamicBalances(
  context: DbContext = db,
  asOfDate?: Date,
): AccountWithBalance[] {
  return getAccountsWithBalances(context, {
    includeManagementFlags: false,
    asOfDate,
  });
}

export function getMonthlyCashflow(
  context: DbContext = db,
  targetDate: Date = new Date(),
): MonthlyCashflow {
  return getMonthlyCashflowService(context, targetDate);
}

export function getCategorySpendingBreakdown(
  context: DbContext = db,
  targetDate: Date = new Date(),
): CategorySpendingItem[] {
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth();
  const startOfMonth = new Date(year, month, 1, 0, 0, 0, 0);
  const endOfMonth = new Date(year, month + 1, 0, 23, 59, 59, 999);

  const totals = getCategoryExpenseTotalsGrouped(
    { startDate: startOfMonth, endDate: endOfMonth },
    context,
  );
  const categoryMap = new Map(
    getCategoriesByIds(Object.keys(totals), context).map((category) => [category.id, category]),
  );
  const spendingByCategory: Record<string, {
    name: string;
    color: string | null;
    icon: string | null;
    total: number;
  }> = {};
  let overallExpense = 0;
  for (const [id, total] of Object.entries(totals)) {
    const category = categoryMap.get(id);
    const color = category?.hexColorsId;
    spendingByCategory[id] = {
      name: category?.name ?? "Uncategorized",
      color: color ? color.startsWith("color_") ? color.replace("color_", "") : color : "slate",
      icon: category?.icon ?? "tag",
      total,
    };
    overallExpense += total;
  }

  const items: CategorySpendingItem[] = Object.entries(spendingByCategory).map(
    ([id, val]) => ({
      categoryId: id,
      categoryName: val.name,
      categoryColor: val.color,
      categoryIcon: val.icon,
      totalMinorUnits: val.total,
      percentage:
        overallExpense > 0 ? Math.round((val.total / overallExpense) * 100) : 0,
    }),
  );

  return items.sort((a, b) => b.totalMinorUnits - a.totalMinorUnits);
}

const EMPTY_NET_WORTH_HISTORY: NetWorthHistory = {
  "1W": [],
  "3M": [],
  "6M": [],
  "1Y": [],
  ALL: [],
};

export function getDashboardSummary(
  context: DbContext = db,
  targetDate: Date = new Date(),
  options?: {
    includeNetWorthHistory?: boolean;
    includeNetWorthTrend?: boolean;
    includeRecentTransactions?: boolean;
    includeCategoryBreakdown?: boolean;
  },
): DashboardSummary {
  const endOfTargetDate = new Date(targetDate);
  endOfTargetDate.setHours(23, 59, 59, 999);
  const accountsWithBalances = getAccountDynamicBalances(context, endOfTargetDate);
  const activeAccounts = accountsWithBalances.filter(
    (a) => !a.isArchived && !a.hideFromReports,
  );

  const ratesMap = getExchangeRateMap(DEFAULT_BASE_CURRENCY, context);
  const homeCurrency = getCurrencyPreferences(context).defaultCurrency;

  let totalAssets = 0;
  let totalLiabilities = 0;

  for (const acc of activeAccounts) {
    const convertedBalance = convertCurrencyMinorUnits(
      acc.currentBalanceMinorUnits,
      acc.currencyCode,
      homeCurrency,
      ratesMap,
      DEFAULT_BASE_CURRENCY,
    );
    if (acc.accountType?.accountGroup === "liability") {
      totalLiabilities += convertedBalance;
    } else {
      totalAssets += convertedBalance;
    }
  }

  // Liabilities are stored as signed negative balances for easy summation: Assets + Liabilities
  const netWorth = totalAssets + totalLiabilities;

  const monthlyCashflow = getMonthlyCashflow(context, targetDate);
  const topSpendingCategories =
    options?.includeCategoryBreakdown !== false
      ? getCategorySpendingBreakdown(context, targetDate)
      : [];
  const recentTransactions =
    options?.includeRecentTransactions !== false
      ? getRecentTransactions(5, context)
      : [];
  const includeHistory = options?.includeNetWorthHistory !== false;
  const netWorthHistory = includeHistory
    ? getNetWorthHistory(accountsWithBalances, context, targetDate)
    : EMPTY_NET_WORTH_HISTORY;

  let netWorthChangePercentage: number | null = null;
  if (includeHistory) {
    const monthlyPoints = netWorthHistory["1Y"];
    const currentPoint = monthlyPoints.at(-1);
    const previousMonthPoint = monthlyPoints.at(-2);
    netWorthChangePercentage = computeNetWorthChangePercentage(
      currentPoint?.netWorthMinorUnits,
      previousMonthPoint?.netWorthMinorUnits,
    );
  } else if (options?.includeNetWorthTrend) {
    netWorthChangePercentage = calculateLightweightNetWorthTrendPercentage(
      accountsWithBalances,
      targetDate,
      endOfTargetDate,
      ratesMap,
      homeCurrency,
      context,
    );
  }

  return {
    currencyCode: homeCurrency,
    netWorthMinorUnits: netWorth,
    totalAssetsMinorUnits: totalAssets,
    totalLiabilitiesMinorUnits: totalLiabilities,
    netWorthChangePercentage,
    netWorthHistory,
    monthlyCashflow,
    topSpendingCategories,
    recentTransactions,
    accountsWithBalances,
  };
}

function computeNetWorthChangePercentage(
  currentNetWorthMinorUnits: number | undefined,
  previousNetWorthMinorUnits: number | undefined,
): number | null {
  if (
    currentNetWorthMinorUnits === undefined ||
    previousNetWorthMinorUnits === undefined ||
    previousNetWorthMinorUnits === 0
  ) {
    return null;
  }
  return Math.round(
    ((currentNetWorthMinorUnits - previousNetWorthMinorUnits) /
      Math.abs(previousNetWorthMinorUnits)) *
      100,
  );
}

/**
 * Computes the exact same month-over-month net worth trend as `netWorthHistory["1Y"]`
 * (endOfTargetDate vs previous month-end) using bounded SQLite GROUP BY aggregation
 * instead of hydrating full multi-year ledger history into JavaScript.
 */
function calculateLightweightNetWorthTrendPercentage(
  accountsWithBalances: AccountWithBalance[],
  targetDate: Date,
  endOfTargetDate: Date,
  ratesMap: Map<string, number>,
  homeCurrency: string,
  context: DbContext,
): number | null {
  const currentDeltas: Record<string, number> = {};
  for (const account of accountsWithBalances) {
    currentDeltas[account.id] =
      account.currentBalanceMinorUnits - account.openingBalanceMinorUnits;
  }
  const currentPoint = calculateNetWorthPoint(
    accountsWithBalances,
    endOfTargetDate,
    currentDeltas,
    "1Y",
    ratesMap,
    homeCurrency,
  );

  const previousMonthCutoff = new Date(
    targetDate.getFullYear(),
    targetDate.getMonth(),
    0,
    23,
    59,
    59,
    999,
  );
  const previousMonthDeltas = getAccountBalanceDeltasAtDate(
    previousMonthCutoff,
    context,
  );
  const previousMonthPoint = calculateNetWorthPoint(
    accountsWithBalances,
    previousMonthCutoff,
    previousMonthDeltas,
    "1Y",
    ratesMap,
    homeCurrency,
  );

  return computeNetWorthChangePercentage(
    currentPoint.netWorthMinorUnits,
    previousMonthPoint.netWorthMinorUnits,
  );
}

export function getNetWorthHistory(
  accountsWithBalances: AccountWithBalance[],
  context: DbContext = db,
  targetDate: Date = new Date(),
): NetWorthHistory {
  const ratesMap = getExchangeRateMap(DEFAULT_BASE_CURRENCY, context);
  const homeCurrency = getCurrencyPreferences(context).defaultCurrency;
  const cutoffsByPeriod = Object.fromEntries(
    NET_WORTH_PERIODS.map((period) => [
      period,
      getPeriodCutoffDates(period, targetDate, accountsWithBalances),
    ]),
  ) as Record<NetWorthPeriod, Date[]>;

  const validOpeningYears = accountsWithBalances
    .map((a) => a.openingBalanceAt.getFullYear())
    .filter((y) => !isNaN(y) && y > 1970 && y <= targetDate.getFullYear());
  const minYear =
    validOpeningYears.length > 0
      ? Math.min(...validOpeningYears)
      : targetDate.getFullYear();
  const currentYear = targetDate.getFullYear();
  const availableYears: number[] = [];
  for (let y = currentYear; y >= minYear; y--) {
    availableYears.push(y);
  }

  const cutoffsByYear: Record<number, Date[]> = {};
  for (const yr of availableYears) {
    cutoffsByYear[yr] = getYearCutoffDates(yr, targetDate);
  }

  const allPeriodCutoffs = NET_WORTH_PERIODS.flatMap(
    (period) => cutoffsByPeriod[period],
  );
  const allYearCutoffs = availableYears.flatMap((yr) => cutoffsByYear[yr]);

  const uniqueCutoffs = Array.from(
    new Map(
      [...allPeriodCutoffs, ...allYearCutoffs].map((date) => [
        date.getTime(),
        date,
      ]),
    ).values(),
  ).sort((a, b) => a.getTime() - b.getTime());
  const deltasAtCutoffs = getAccountBalanceDeltasAtDates(
    uniqueCutoffs,
    context,
  );
  const deltasByCutoff = new Map(
    uniqueCutoffs.map((date, index) => [
      date.getTime(),
      deltasAtCutoffs[index] ?? {},
    ]),
  );

  const baseHistory = Object.fromEntries(
    NET_WORTH_PERIODS.map((period) => [
      period,
      cutoffsByPeriod[period].map((date) =>
        calculateNetWorthPoint(
          accountsWithBalances,
          date,
          deltasByCutoff.get(date.getTime()) ?? {},
          period,
          ratesMap,
          homeCurrency,
        ),
      ),
    ]),
  ) as Record<NetWorthPeriod, NetWorthHistoryPoint[]>;

  const byYear: Record<number, NetWorthHistoryPoint[]> = {};
  for (const yr of availableYears) {
    byYear[yr] = cutoffsByYear[yr].map((date) =>
      calculateNetWorthPoint(
        accountsWithBalances,
        date,
        deltasByCutoff.get(date.getTime()) ?? {},
        "1Y",
        ratesMap,
        homeCurrency,
      ),
    );
  }

  return {
    ...baseHistory,
    byYear,
    availableYears,
  };
}

function getYearCutoffDates(year: number, targetDate: Date): Date[] {
  const currentYear = targetDate.getFullYear();
  if (year > currentYear) return [];
  const maxMonth = year === currentYear ? targetDate.getMonth() : 11;
  const dates: Date[] = [];
  for (let m = 0; m <= maxMonth; m++) {
    if (year === currentYear && m === maxMonth) {
      const d = new Date(targetDate);
      d.setHours(23, 59, 59, 999);
      dates.push(d);
    } else {
      dates.push(new Date(year, m + 1, 0, 23, 59, 59, 999));
    }
  }
  return dates;
}

function calculateNetWorthPoint(
  accountRows: AccountWithBalance[],
  date: Date,
  transactionDeltas: Record<string, number>,
  period: NetWorthPeriod,
  ratesMap?: Map<string, number>,
  homeCurrency: string = DEFAULT_BASE_CURRENCY,
): NetWorthHistoryPoint {
  let totalAssetsMinorUnits = 0;
  let totalLiabilitiesMinorUnits = 0;

  for (const account of accountRows) {
    if (
      account.isArchived ||
      account.hideFromReports ||
      account.openingBalanceAt.getTime() > date.getTime()
    ) {
      continue;
    }

    const balance =
      account.openingBalanceMinorUnits +
      (transactionDeltas[account.id] ?? 0);
    const convertedBalance = convertCurrencyMinorUnits(
      balance,
      account.currencyCode,
      homeCurrency,
      ratesMap,
      DEFAULT_BASE_CURRENCY,
    );
    if (account.accountType?.accountGroup === "liability") {
      totalLiabilitiesMinorUnits += convertedBalance;
    } else {
      totalAssetsMinorUnits += convertedBalance;
    }
  }

  return {
    date,
    label:
      period === "1W"
        ? date.toLocaleDateString(undefined, { weekday: "short" })
        : period === "ALL"
          ? String(date.getFullYear())
          : date.toLocaleDateString(undefined, {
              month: "short",
            }),
    netWorthMinorUnits:
      totalAssetsMinorUnits + totalLiabilitiesMinorUnits,
    totalAssetsMinorUnits,
    totalLiabilitiesMinorUnits,
  };
}

function getPeriodCutoffDates(
  period: NetWorthPeriod,
  targetDate: Date,
  accountsWithBalances: AccountWithBalance[] = [],
): Date[] {
  if (period === "1W") {
    return [6, 5, 4, 3, 2, 1, 0].map((daysAgo) => {
      const date = new Date(targetDate);
      date.setDate(date.getDate() - daysAgo);
      date.setHours(23, 59, 59, 999);
      return date;
    });
  }

  if (period === "ALL") {
    const validOpeningYears = accountsWithBalances
      .map((a) => a.openingBalanceAt.getFullYear())
      .filter((y) => !isNaN(y) && y > 1970 && y <= targetDate.getFullYear());
    const minYear =
      validOpeningYears.length > 0
        ? Math.min(...validOpeningYears)
        : targetDate.getFullYear() - 2;
    const currentYear = targetDate.getFullYear();
    const yearSpan = currentYear - minYear;

    if (yearSpan >= 2) {
      const dates: Date[] = [];
      for (let y = minYear; y < currentYear; y++) {
        dates.push(new Date(y, 11, 31, 23, 59, 59, 999));
      }
      const current = new Date(targetDate);
      current.setHours(23, 59, 59, 999);
      dates.push(current);
      return dates;
    }

    return Array.from({ length: 8 }, (_, index) => {
      const quartersAgo = 7 - index;
      if (quartersAgo === 0) {
        const current = new Date(targetDate);
        current.setHours(23, 59, 59, 999);
        return current;
      }
      const quarterMonth =
        Math.floor(targetDate.getMonth() / 3) * 3 - quartersAgo * 3;
      return new Date(
        targetDate.getFullYear(),
        quarterMonth + 3,
        0,
        23,
        59,
        59,
        999,
      );
    });
  }

  const monthCount = period === "3M" ? 3 : period === "6M" ? 6 : 12;
  return Array.from({ length: monthCount }, (_, index) => {
    const monthsAgo = monthCount - index - 1;
    if (monthsAgo === 0) {
      const current = new Date(targetDate);
      current.setHours(23, 59, 59, 999);
      return current;
    }

    return new Date(
      targetDate.getFullYear(),
      targetDate.getMonth() - monthsAgo + 1,
      0,
      23,
      59,
      59,
      999,
    );
  });
}
