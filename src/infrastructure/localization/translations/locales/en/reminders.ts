export const reminders = {
  settings: {
    screenTitle: "Reminder Settings",
    notificationsDisabledTitle: "Notifications Disabled",
    notificationsDisabledSubtitle:
      "Reminders are disabled at the system level. Enable them in your device settings to get timely alerts.",
    enableNotifications: "Enable Notifications",
    sectionPeriodic: "Periodic Reminders",
    dailyTitle: "Daily Expense Reminder",
    dailySubtitle:
      "Get a daily nudge to record transactions and review spending",
    dailySwitchA11y: "Enable daily expense reminder",
    dailyTimeTitle: "Daily Reminder Time",
    dailyTimeSubtitle: "When to send the daily notification",
    dailyTimeA11y: "Reminder time: %{time}",
    monthlyTitle: "Monthly Financial Summary",
    monthlySubtitle:
      "Overview of savings and spending on the 1st of every month",
    monthlySwitchA11y: "Enable monthly financial summary reminder",
    monthlyTimeTitle: "Monthly Review Time",
    monthlyTimeSubtitle: "Delivered on the 1st of each month",
    monthlyTimeA11y: "Monthly summary time: %{time}",
    sectionCreditCards: "Credit Card Bills & Limits",
    ccBillsTitle: "Due Credit Card Bills",
    ccBillsSubtitle: "Reminders before statement payment due dates",
    ccBillsSwitchA11y: "Enable due credit card bills reminder",
    alertTimeTitle: "Alert Time",
    ccAlertTimeSubtitle: "Time of day to receive bill notifications",
    alertTimeA11y: "Alert time: %{time}",
    ccLimitTitle: "Credit Limit Warnings",
    ccLimitSubtitle:
      "Alert when card utilization crosses 80% or approaches the credit limit",
    ccLimitSwitchA11y: "Enable credit limit warnings",
    sectionRecurring: "Recurring Transactions",
    scheduledTxTitle: "Due Scheduled Transactions",
    scheduledTxSubtitle:
      "Reminders before recurring payments and transfers are due",
    scheduledTxSwitchA11y: "Enable due scheduled transactions reminder",
    scheduledTxAlertTimeSubtitle:
      "Time of day to receive scheduled payment alerts",
    sectionBudgetsGoals: "Budgets & Goals Alerts",
    budgetThresholdTitle: "Budget Threshold Warnings",
    budgetThresholdSubtitle:
      "Instant alerts when spending reaches 80% or 100% of a category's monthly budget",
    budgetThresholdSwitchA11y: "Enable budget threshold warnings",
    goalsTitle: "Savings Goals & Deadlines",
    goalsSubtitle:
      "Alerts 7 days before target deadlines and notifications when reaching milestones (50%, 75%, 100%)",
    goalsSwitchA11y: "Enable savings goals alerts",
    sectionDiagnostics: "Diagnostics & Testing",
    testTitle: "Send Test Notification",
    testSubtitle:
      "Verify that banners, sounds, and permissions are configured properly on your device",
    sendingTest: "Sending Notification...",
    selectReminderTime: "Select Reminder Time",
    proBadge: "PRO",
    webNoticeTitle: "Notice",
    webNoticeMessage:
      "Notifications are only supported on physical devices and mobile simulators.",
    testSentTitle: "Test Sent",
    testSentMessage:
      "A test reminder notification was scheduled! You should receive it in a few seconds.",
    permissionRequiredTitle: "Permission Required",
    permissionRequiredMessage:
      "Notifications are disabled. Please enable notifications in your device settings to receive reminders.",
    testFailedTitle: "Could Not Send Test",
    testFailedMessage:
      "Unable to schedule the test notification right now. Please try again.",
  },
  leadDays: {
    notifyMe: "Notify me",
    exactDay: "Exact day",
    oneDayBefore: "1 day before",
    daysBefore: "%{count} days before",
    notifyA11y: "Notify %{label}",
  },
  channels: {
    remindersName: "Reminders & Summaries",
    remindersDesc: "Daily expense nudges and monthly financial summaries",
    dueDatesName: "Bills & Alerts",
    dueDatesDesc:
      "Urgent alerts for credit card bills, limits, and budget thresholds",
  },
  notifications: {
    dailyTitle: "Daily Expense Reminder",
    dailyBody:
      "Take a moment to record your transactions and keep your finances up to date.",
    monthlySummaryTitle: "Monthly Financial Summary",
    monthlySummaryBody:
      "Your %{month} Financial Summary is ready. See your savings and top spending categories!",
    creditCardBillTitle: "Credit Card Bill Reminder",
    creditCardBillBody: "%{cardName} payment is %{dueText}.",
    billDueToday: "due today",
    billDueTomorrow: "due tomorrow",
    billDueInDays: "due in %{count} days",
    scheduledTxTitle: "Scheduled Transaction Reminder",
    scheduledTxBody: "%{scheduleName} is scheduled for %{dueText}.",
    txDueToday: "today",
    txDueTomorrow: "tomorrow",
    txDueInDays: "in %{count} days",
    goalDeadlineTitle: "Savings Goal Deadline Approaching",
    goalDeadlineBody:
      "%{goalName} target deadline is in 7 days! You have reached %{percent}% so far.",
    budgetExceededTitle: "Budget Exceeded",
    budgetExceededLimitTitle: "Budget Exceeded (100% Limit)",
    budgetExceededZeroBody:
      "You are %{amount} over your zero-limit %{categoryName} budget for %{period}.",
    budgetExceededLimitBody:
      "You have reached 100% of your %{categoryName} budget for %{period}.",
    budgetWarningTitle: "Budget Warning (80% Limit)",
    budgetWarningBody:
      "You have reached %{percent}% of your %{categoryName} budget for %{period}.",
    thisMonthFallback: "this month",
    creditLimitReachedTitle: "Credit Limit Reached",
    creditLimitReachedBody:
      "%{cardName} is at %{percent}% utilization, reaching its credit limit.",
    creditUtilizationWarningTitle: "High Credit Utilization Warning",
    creditUtilizationWarningBody:
      "%{cardName} is at %{percent}% credit utilization. Consider making a payment.",
    goalAchievedTitle: "🎉 Goal Achieved!",
    goalAchievedBody:
      "Congratulations! You've reached 100% of your savings goal: %{goalName}!",
    goal75Title: "🎯 Savings Goal: 75% Reached!",
    goal75Body:
      "Great job! You have saved 75% of your %{goalName} goal!",
    goal50Title: "🎯 Savings Goal: 50% Reached!",
    goal50Body:
      "Halfway there! You've reached 50% of your %{goalName} goal!",
    testTitle: "Test Reminder Notification",
    testBody:
      "Reminders and notifications are working properly on your device!",
  },
} as const;
