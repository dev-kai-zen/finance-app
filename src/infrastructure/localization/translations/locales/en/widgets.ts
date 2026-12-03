export const widgets = {
  proBadge: "PRO",
  cachedBadge: "Cached",
  cachedA11ySuffix: " (Cached data)",
  thisMonth: "This Month",
  expense: "Expense",
  income: "Income",
  transfer: "Transfer",
  assets: "Assets",
  liabilities: "Liabilities",
  budget: "Budget",
  spent: "Spent",
  quickExpenseA11y: "Kaizen Quick Expense: Tap to record a new expense",
  quickIncomeA11y: "Kaizen Quick Income: Tap to record a new income",
  quickTransferA11y: "Kaizen Quick Transfer: Tap to record a new transfer",
  dualActionA11y: "Kaizen Expense and Income Quick Actions",
  tripleActionA11y: "Kaizen Expense, Income and Transfer Quick Actions",
  recordExpenseA11y: "Record new Expense",
  recordIncomeA11y: "Record new Income",
  recordTransferA11y: "Record new Transfer",
  netWorthTitle: "Net Worth",
  netWorthLockedSubtitle:
    "Track total assets, liabilities, and portfolio growth over time.",
  netWorthOverall: "Overall",
  netWorthA11y:
    "Net Worth: %{netWorth}. Assets: %{assets}, Liabilities: %{liabilities}%{cachedSuffix}",
  cashflowTitle: "Cash Flow",
  cashflowLockedSubtitle:
    "Track live monthly inflow, outflow, and net savings rate.",
  cashflowSaved: "%{rate}% Saved",
  cashflowA11y:
    "Cash Flow: Net %{net}. Income: %{inflow}, Expense: %{outflow}%{cachedSuffix}",
  monthlyBudgetTitle: "Monthly Budget",
  monthlyBudgetLockedSubtitle:
    "Monitor category spending progress and limit alerts in real time.",
  budgetSet: "Set Budget",
  budgetNoSet: "No Budget Set",
  budgetOverPercent: "%{percent}% (Over)",
  budgetUsedPercent: "%{percent}% Used",
  budgetOverAmount: "%{amount} Over",
  budgetLeftAmount: "%{amount} Left",
  monthlyBudgetA11y:
    "Monthly Budget: %{primaryValue}. Budget: %{totalBudget}, Spent: %{totalSpent}%{cachedSuffix}",
  lockedHeadline: "✨ Your Finances at a Glance",
  lockedDefaultSubtitle:
    "Stay effortlessly mindful of your budget and net worth straight from your home screen with Kaizen Pro.",
  lockedCta: "Claim Launch Offer • 60% OFF →",
  lockedA11y:
    "%{title}: Kaizen Pro feature. Tap to unlock on your home screen.",
  unavailableBadge: "Unavailable",
  unavailableTitle: "Data temporarily unavailable",
  unavailableSubtitle: "Tap to open app and refresh your latest balances.",
  unavailableCta: "Tap to refresh",
  unavailableA11y:
    "%{title}: Data temporarily unavailable. Tap to open app and refresh.",
  privacyMaskedA11y:
    "%{title}: Amounts hidden while Stealth Mode is enabled.%{cachedSuffix}",
} as const;

export const widgetGallery = {
  title: "Home Screen Widgets",
  introTitle: "Add Kaizen to your home screen",
  introSubtitle:
    "Tap Add on any widget and confirm the prompt. You can move or resize it afterwards.",
  unsupportedPlatform:
    "Home screen widgets are currently available on Android only.",
  quickActionsSection: "Quick Actions",
  insightsSection: "Money Insights",
  addButton: "Add",
  addAgainButton: "Add Again",
  unlockButton: "Unlock",
  addedBadge: "On home screen",
  addAccessibility: "Add %{widget} widget to home screen",
  proFeatureDescription:
    "Upgrade to Pro to see your cashflow, net worth, and budget right on your home screen.",
  manualHelpLink: "Can't add it? Add it manually",
  manualStepsTitle: "Add a widget manually",
  manualStepsMessage:
    "1. Go to your home screen and long-press an empty area.\n2. Tap Widgets.\n3. Scroll to Kaizen Finance.\n4. Press and hold a widget, then drag it into place.",
  manualStepsClose: "Got it",
  quickExpenseTitle: "Quick Expense",
  quickExpenseDescription: "Record an expense in one tap.",
  quickIncomeTitle: "Quick Income",
  quickIncomeDescription: "Record income in one tap.",
  quickTransferTitle: "Quick Transfer",
  quickTransferDescription: "Move money between accounts in one tap.",
  dualActionTitle: "Expense & Income",
  dualActionDescription: "Two buttons for recording expenses and income.",
  tripleActionTitle: "Expense, Income & Transfer",
  tripleActionDescription: "One bar for all three transaction types.",
  monthlyCashflowTitle: "Monthly Cashflow",
  monthlyCashflowDescription:
    "See this month's income, spending, and savings at a glance.",
  netWorthTitle: "Net Worth Glance",
  netWorthDescription: "Track your total net worth, assets, and debts.",
  monthlyBudgetTitle: "Monthly Budget Progress",
  monthlyBudgetDescription: "Watch how much of this month's budget is left.",
} as const;
