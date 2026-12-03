export const scheduledTransactions = {
  loadMoreOccurrences: "Load more occurrences",
  helpTitle: "About Scheduled Transactions",
  helpMessage:
    "Set up recurring income, expenses, or transfers. Choose whether each occurrence posts automatically or waits for your confirmation. Due or failed items appear under Needs attention; you can pause, end, or archive schedules without removing transactions already posted.",
  advancePost: "Advance Post",
  advancePostTitle: "Advance Post Schedule",
  advancePostDesc:
    "Record this scheduled transaction ahead of time. The next trigger date will advance to the following recurring cycle.",
  advancePostDateLabel: "Transaction Date",
  advancePostCurrentDate: "Current scheduled date",
  advancePostNextDate: "Next cycle date",
  advancePostCompletes: "Final occurrence (schedule will complete)",
  advancePostConfirm: "Advance Post",
  advancePostToastTitle: "Scheduled transaction advance posted",
  advancePostToastNext: "Next schedule automatically moved to %{date}.",
  advancePostToastCompleted: "This scheduled transaction is now completed.",
  today: "Today",
  subscriptionBadge: "Subscription",
  manageInSubscriptions: "Manage in Subscriptions",
  managedBySubscriptionTitle: "Managed by Subscriptions",
  managedBySubscriptionDesc:
    "This scheduled transaction is automatically synchronized with your subscription. To adjust amounts, cycle, pause, or delete, manage it directly in Subscriptions.",
  goToSubscriptions: "Go to Subscriptions",
  emptyTitle: "No scheduled transactions",
  emptyDesc:
    "Create recurring income, expenses, or transfers and decide whether each occurrence posts automatically. Use the + button to add your first schedule.",
  noSubscriptionSchedulesTitle: "No subscription schedules",
  noSubscriptionSchedulesDesc:
    "You do not have any schedules created by subscriptions. Active subscriptions will appear here.",
  noMatchingTitle: "No matching schedules",
  noMatchingDesc:
    "No schedules match the selected filters. Select another filter to view them.",
  filters: {
    all: "All",
    regularSchedules: "Regular Schedules",
    subscriptions: "Subscriptions",
  },
  needsAttention: "Needs attention",
  schedulesHeading: "Schedules",
  searchPlaceholder: "Search name, account, category...",
  searchAccessibility: "Search scheduled transactions",
  statusFilterAccessibility: "Schedule status filters",
  loading: "Loading schedules...",
  noSearchMatchDesc:
    "No schedules match your search. Try a different name, account, or category.",
  statusFilter: {
    active: "Active",
    completed: "Completed",
    archived: "Archived",
  },
  status: {
    active: "Active",
    paused: "Paused",
    completed: "Completed",
    archived: "Archived",
  },
  postingMode: {
    autoPost: "Auto-post",
    confirmEach: "Confirm each",
  },
  nextDate: "Next: %{date}",
  noFutureOccurrences: "No future occurrences",
  defaultScheduleName: "Schedule",
  fallback: {
    unknownAccount: "Unknown",
    noCategory: "No category",
    scheduledTransfer: "Scheduled transfer",
    scheduledIncome: "Scheduled income",
    scheduledExpense: "Scheduled expense",
  },
  restoreToastTitle: "Schedule restored",
  restoreToastActive: '"%{name}" was restored to active schedules.',
  restoreToastCompleted:
    '"%{name}" has no future occurrences and was marked completed.',
  occurrence: {
    due: "Due",
    failed: "Failed",
    dueOn: "Due: %{date}",
    edit: "Edit",
    editAccessibility: "Edit schedule",
    skip: "Skip",
    skipAccessibility: "Skip occurrence",
    postAction: "Post Action",
    retryAction: "Retry Action",
    postAccessibility: "Post action",
    retryAccessibility: "Retry action",
  },
  recurrence: {
    once: "Once",
    daily: "Daily",
    weekly: "Weekly",
    monthly: "Monthly",
    yearly: "Yearly",
    everyDays: "Every %{count} days",
    everyWeeks: "Every %{count} weeks",
    everyMonths: "Every %{count} months",
    everyYears: "Every %{count} years",
    afterCount: "%{summary} · %{count} occurrences",
    throughDate: "%{summary} · through %{date}",
  },
} as const;

export const scheduledTransactionsWalkthrough = {
  introTitle: "Welcome to Scheduled Transactions!",
  introSubtitle: "Automate recurring bills & income",
  introMessage:
    "Manage subscriptions, recurring bills, and repeating income with automated posting. Would you like a quick walkthrough?",
  stepSearchTitle: "Search Schedules",
  stepSearchDesc:
    "Find scheduled transactions by title, category, or associated account.",
  stepFilterTitle: "Filter by Status",
  stepFilterDesc: "Filter between Active, Completed, and Archived schedules.",
  stepFabTitle: "New Schedule",
  stepFabDesc:
    "Tap the + button to create a new recurring income, expense, or transfer.",
  stepFirstItemTitle: "Scheduled Transaction",
  stepFirstItemDesc:
    "View recurrence schedule, accounts involved, and next upcoming execution date. Tap to edit or manage.",
  stepDueCardTitle: "Due Schedule",
  stepDueCardDesc:
    "Scheduled transactions that reached their due date appear here for your review and execution.",
  stepDueSkipTitle: "Skip Occurrence",
  stepDueSkipDesc:
    "Skip this single occurrence without posting a transaction and advance to the next recurring cycle.",
  stepDuePostTitle: "Post Action",
  stepDuePostDesc:
    "Confirm and post this scheduled occurrence into your transactions immediately.",
} as const;

export const scheduleFormWalkthrough = {
  stepTypeTitle: "Transaction Type",
  stepTypeDesc:
    "Choose whether this recurring entry is an Expense, Income, or Transfer.",
  stepNameTitle: "Transaction Name",
  stepNameDesc:
    "Give this schedule a meaningful name, such as Monthly Rent, Net Pay, or Internet Subscription.",
  stepAmountTitle: "Amount",
  stepAmountDesc:
    "Enter the recurring amount for each occurrence using the calculator.",
  stepAccountTitle: "Account Location",
  stepAccountDesc:
    "Select which account and pocket the funds will be deducted from or deposited into.",
  stepCategoryTitle: "Category",
  stepCategoryDesc:
    "Assign a category for this recurring transaction to monitor recurring budgets.",
  stepNoteTitle: "Note & Memo",
  stepNoteDesc:
    "Optional memo or notes attached to each recurring transaction created.",
  stepRecurrenceTitle: "Recurrence",
  stepRecurrenceDesc:
    "Configure how frequently this transaction recurs over time.",
  stepStartingOnTitle: "Starting On",
  stepStartingOnDesc:
    "Select the date and time when the first occurrence should trigger.",
  stepFrequencyTitle: "Frequency",
  stepFrequencyDesc:
    "Choose recurrence intervals: Once, Daily, Weekly, Monthly, or Yearly.",
  stepRepeatTitle: "Repeat Interval",
  stepRepeatDesc:
    "Define interval cadence (e.g., repeat every 2 weeks or every 3 months).",
  stepEndsTitle: "End Condition",
  stepEndsDesc:
    "Specify when this schedule ends: Never, after a set number of occurrences, or on a specific date.",
  stepWeekendTitle: "Weekend Adjustment",
  stepWeekendDesc:
    "Automatically adjust dates if the due date falls on a weekend (move to next weekday, previous weekday, or skip).",
  stepAutoEnterTitle: "Automatically Enter Transaction",
  stepAutoEnterDesc:
    "When enabled, transactions post automatically in the background on their due date without manual confirmation.",
  stepSaveTitle: "Save Schedule",
  stepSaveDesc:
    "Tap to save and activate your recurring scheduled transaction.",
} as const;

export const scheduleCongratulations = {
  title: "First Schedule Created! 🎉",
  subtitle: "Automate your recurring finances",
  message:
    "Your recurring transaction is set up. Kaizen can alert you when it's due or automatically post it for you.",
  button: "Explore Schedules Tour",
} as const;
