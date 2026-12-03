export const budgets = {
  loading: "Loading budgets...",
  errorTitle: "Error",
  emptyTitle: "No Budgets Configured",
  emptyDescription:
    "Control your spending with daily, weekly, or monthly limits per category with smart rollover.",
  emptyAction: "+ Set Your First Category Budget",
  noFilterResults: "No %{filter} budgets configured.",
  summary: {
    totalActiveBudget: "Total Active Budget",
    activeCount: "%{count} active categories budgeted",
    overBudgetBadge: "%{count} Over Budget",
    nearLimitBadge: "%{count} Near Limit",
  },
  metrics: {
    spent: "Spent",
    budget: "Budget",
    budgeted: "Budgeted",
    remaining: "Remaining",
    overBy: "Over by",
  },
  frequencies: {
    all: "All",
    daily: "Daily",
    weekly: "Weekly",
    biweekly: "Bi-Weekly",
    semi_monthly: "Semi-Monthly",
    monthly: "Monthly",
    quarterly: "Quarterly",
    custom_monthly: "Custom (12-Mo)",
    yearly: "Yearly",
  },
  frequencyDescriptions: {
    daily: "Resets every day at midnight",
    weekly: "Resets every Monday to Sunday",
    biweekly: "Resets every 14 days (every 2 weeks)",
    semi_monthly: "Resets twice a month: 1st–15th and 16th–End of Month",
    monthly: "Resets on the 1st of every month",
    quarterly: "Resets every 3 months (Q1–Q4)",
    custom_monthly: "Custom budget limit per calendar month (Jan–Dec)",
    yearly: "Resets on January 1st every year",
  },
  card: {
    viewTransactions: "View transactions",
    budgetExceededBy: "Budget exceeded by %{amount}%{percentage}",
    rolloverSurplus: "+%{amount} rolled over from last period",
    rolloverDeficit: "%{amount} deficit carried forward",
    accessibilityCard: "%{category} budget",
    accessibilityToggle: "Toggle %{category} budget",
  },
  form: {
    newTitle: "New Category Budget",
    editTitle: "Edit Category Budget",
    save: "Save budget",
    remove: "Remove budget",
    tour: "Tour budget form",
    categoryLabel: "CATEGORY",
    categoryPlaceholder: "Select a category",
    enableBudget: "Enable Budget",
    budgetAmount: "BUDGET AMOUNT",
    defaultMonthlyAmount: "DEFAULT MONTHLY AMOUNT",
    frequencyLabel: "FREQUENCY",
    rolloverSection: "ROLLOVER SURPLUS",
    rolloverOptions: "Rollover Options",
    rolloverMode: "Rollover Mode",
    rolloverCumulative: "CUMULATIVE",
    rolloverPreviousOnly: "PREVIOUS MONTH ONLY",
    notifySection: "NOTIFY ON EXCEEDED",
    overBudgetAlerts: "Over-Budget Alerts",
    customMonthlyLimits: "Custom monthly limits",
    customizeMonthlyLimits: "Customize Monthly Limits (12-Mo)",
    fabAccessibility: "Set new category budget",
  },
  customMonthly: {
    title: "%{year} Monthly Budgets",
    subtitle:
      "Set different limits per month (e.g., higher in December or summer). Tap a month to edit its amount.",
    applyAll: "Apply to All Remaining Months",
    annualTotal: "Annual Total:",
    accessibilityEditMonth: "Edit budget for %{month}",
    modalTitle: "%{month} %{year} Budget",
  },
  live: {
    exceeds: "Exceeds %{period} budget by %{amount}!",
    nearLimit: "Near %{period} limit (%{percentage}% used)",
    within: "Within %{period} budget (%{percentage}% used)",
    withinNoPercent: "Within %{period} budget",
    spentOf: "%{spent} of %{budget} (%{status})",
    over: "%{amount} over",
    left: "%{amount} left",
  },
  deleteConfirm: {
    title: "Remove Budget",
    message:
      "Are you sure you want to remove this category budget? Past transactions will remain intact.",
    confirm: "Remove Budget",
  },
  help: {
    rolloverTitle: "About Budget Rollover",
    rolloverBody:
      "When enabled, unused budget from the previous period rolls over into your current period, effectively increasing your spending limit. If you overspend, the deficit is carried forward.",
    customTitle: "About Custom Monthly Budgets",
    customBody:
      "Set unique spending limits for each of the 12 calendar months. Useful for seasonal categories with variable expenses (e.g. holidays or utilities).",
    frequencyTitle: "About Budget Frequency",
    frequencyBody:
      "Choose how often your budget resets. Daily and weekly budgets are great for groceries or dining, while monthly and yearly fit recurring expenses.",
    alertsTitle: "About Over-Budget Alerts",
    alertsBody:
      "Receive an instant notification the moment a transaction causes you to exceed your budget limit.",
  },
  periods: {
    today: "Today",
    quarter: "Q%{quarter} %{year}",
  },
  months: {
    january: "January",
    february: "February",
    march: "March",
    april: "April",
    may: "May",
    june: "June",
    july: "July",
    august: "August",
    september: "September",
    october: "October",
    november: "November",
    december: "December",
  },
} as const;

export const budgetsWalkthrough = {
  introTitle: "Welcome to Budgets!",
  introSubtitle: "Smart spending management",
  introMessage:
    "Set category spending limits, track rollover buffers, and keep your finances on target. Would you like a quick walkthrough?",
  stepEmptyCreateTitle: "Set Your First Budget",
  stepEmptyCreateDesc:
    "Tap here to configure spending limits for any category with daily, weekly, monthly, or custom rollover periods.",
  stepTotalActiveTitle: "Total Active Budget",
  stepTotalActiveDesc:
    "Track your combined budgeted limits, real-time spending progress, remaining buffer, and over-budget alerts in one glance.",
  stepFrequencyTabsTitle: "Frequency Filter",
  stepFrequencyTabsDesc:
    "Quickly filter your category budgets by period — daily, weekly, monthly, quarterly, or yearly.",
  stepFirstItemToggleTitle: "Enable & Disable Budgets",
  stepFirstItemToggleDesc:
    "Toggle any budget on or off at will, or tap View transactions on any card to inspect that category's spending.",
  stepFabTitle: "Create Category Budget",
  stepFabDesc:
    "Tap the (+) button anytime to set up additional category limits and stay on top of your financial goals.",
} as const;

export const budgetFormWalkthrough = {
  introTitle: "New Category Budget",
  introSubtitle: "Set smart spending limits",
  introMessage:
    "Set category spending limits, configure rollover balances, and enable alert thresholds. Would you like a quick walkthrough of this form?",
  stepCategoryTitle: "Category Selection",
  stepCategoryDesc:
    "Select which category this budget applies to (e.g. Groceries, Entertainment, Dining).",
  stepEnableBudgetTitle: "Enable Budget",
  stepEnableBudgetDesc:
    "Turn this budget limit on or off without deleting your configuration.",
  stepAmountTitle: "Budget Amount",
  stepAmountDesc:
    "Enter your target spending limit for the period using the calculator.",
  stepFrequencyTitle: "Budget Frequency",
  stepFrequencyDesc:
    "Choose how often the budget period resets: Daily, Weekly, Monthly, Quarterly, or Yearly.",
  stepRolloverTitle: "Rollover Budget",
  stepRolloverDesc:
    "Carry over unspent funds or budget deficits into the next period automatically.",
  stepOverBudgetAlertTitle: "Over-Budget Alert",
  stepOverBudgetAlertDesc:
    "Receive an alert when spending reaches or exceeds this budget limit.",
  stepSaveTitle: "Save Budget",
  stepSaveDesc: "Tap to save and activate your category spending limit.",
} as const;

export const budgetCongratulations = {
  title: "First Budget Created!",
  subtitle: "Smart Spending Management",
  message:
    "You've successfully created your first category budget! Track spending limits, avoid overages, and monitor rollover balances with confidence.",
  button: "Explore Budget Features",
} as const;
