export const reports = {
  tabs: {
    incomeExpense: "Income & Expense",
    balanceSheet: "Balance Sheet",
    cashFlow: "Cash Flow",
    netWorth: "Net Worth Growth",
    labelsSummary: "Labels Summary",
  },
  presets: {
    prevVsToday: "Previous Month End vs As of Today",
    prevVsTodayDesc:
      "Compare the last day of previous month with today's live balance",
    mom: "Month-over-Month (MoM)",
    momDesc:
      "Compare the end of previous month with the end of selected month",
    ytd: "Year-to-Date (YTD)",
    ytdDesc:
      "Compare end of prior year (Dec 31) with today's live balance",
    custom: "Custom Cutoff Dates",
    customDesc: "Pick custom Date A and Date B for comparison",
    last6m: "Last 6 Months",
    last12m: "Last 12 Months",
    thisMonth: "This Month",
    lastMonth: "Last Month",
    last3m: "Last 3 Months",
    last2y: "Last 2 Years (24M)",
  },
  dates: {
    today: "Today",
    lastMonth: "Last Month",
    dec31: "Dec 31",
    dateA: "Date A",
    dateB: "Date B",
    from: "From",
    to: "To",
  },
  empty: {
    noCashFlow: "No cash flow data available for this range.",
    noTransactions: "No transactions found for this period.",
    noExpensesIncome: "No expenses or income found for this period.",
    noHistoricalData: "No historical data available.",
    noAccountsFound: "No active accounts found in this category.",
  },
  loading: "Loading report...",
  loadingReports: "Loading reports...",
  common: {
    comparisonPreset: "Comparison Preset",
    selectComparisonPreset: "Select a comparison preset",
    selectPeriod: "Select a period",
    period: "Period",
    changePeriod: "Tap to change period",
    changeComparison: "Change comparison",
    changeExpandCollapse: "Change expand/collapse hierarchy",
    expandCollapseTitle: "Expand / Collapse",
    expandAll: "Expand All",
    collapseAll: "Collapse All",
    close: "Close",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    tapToExpand: "Tap to expand",
    tapToCollapse: "Tap to collapse",
    tapMonthToInspect: "Tap a month to inspect",
    scrollHorizontallyHint: "⇄ Scroll horizontally to view all columns",
    accountHierarchy: "ACCOUNT / HIERARCHY",
    difference: "DIFFERENCE",
    netWorth: "NET WORTH",
    inflow: "Inflow",
    outflow: "Outflow",
    net: "Net",
    category: "CATEGORY",
    total: "TOTAL",
    percentSpend: "% OF SPEND",
    txCount: "TX COUNT",
    label: "LABEL",
  },
  labelsSummary: {
    percentOfNetSpending: "{{percentage}}% of net spending",
    percentOfNetIncome: "{{percentage}}% of net income",
    netRefund: "Net refund",
    overlappingSharesHint:
      "Shares use net spending or income for the period. Multi-tagged entries may add above 100%.",
  },
} as const;

export const reportsWalkthrough = {
  introTitle: "Welcome to Reports!",
  introSubtitle: "Financial insights and analytics",
  introMessage:
    "Explore your income, expenses, cash flow, and net worth growth with interactive charts and itemized breakdowns. Would you like a quick walkthrough?",
  stepTabBarTitle: "Report Categories",
  stepTabBarDesc:
    "Easily switch between Income & Expense, Balance Sheet, Cash Flow, Net Worth Growth, and Labels Summary.",
  stepFilterBarTitle: "Date Range & Filters",
  stepFilterBarDesc:
    "Filter reports by Month, Quarter, Year-to-Date, or choose custom date ranges to inspect your finances.",
  stepChartTitle: "Interactive Visual Charts",
  stepChartDesc:
    "Tap slices or bars to inspect detailed period totals, color-coded net balances, and growth trends.",
  stepBreakdownTableTitle: "Itemized Breakdown",
  stepBreakdownTableDesc:
    "Review itemized category totals and monthly historical data in detailed, scrollable tables.",
} as const;
