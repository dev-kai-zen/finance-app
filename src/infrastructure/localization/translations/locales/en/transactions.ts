export const transactions = {
  saveRecord: "Save Record",
  savingRecord: "Saving...",
  budgetWarningCheckFailed: "Unable to check budgets. Please try saving again.",
  budgetWarningTitle: "Budget Exceeded",
  budgetWarningMultiple: "%{count} budgets would exceed their limits.",
  budgetWarningDescription: "This expense will put %{category} over its %{period} budget limit.",
  budgetWarningLimit: "Budget Limit",
  budgetWarningCurrent: "Current Spending",
  budgetWarningExpense: "This Expense",
  budgetWarningNewTotal: "New Total",
  budgetWarningOverBy: "Over by",
  budgetWarningProceed: "Proceed Anyway",
  budgetWarningCancel: "Cancel & Edit",
  budgetWarningDismiss: "Dismiss budget warning",
  categoryShare: "Category share: %{amount}",
  categoryScopeHint: "Daily totals use category shares. Row amounts show full transactions.",
  scrollToTop: "Scroll to top",
  swipeDelete: "Delete",
  swipeDuplicate: "Duplicate",
  speedDialForm: "Manual Entry",
  speedDialChat: "Chat with Kai",
  exportSavedTitle: "Saved to device",
  exportSavedMessage: "%{fileName} was saved to the folder you selected.",
  exportEmptyTitle: "Nothing to export",
  exportEmptyMessage: "Adjust your filters or record transactions first.",
  exportFailedTitle: "Export failed",
  exportFailedMessage: "Unable to export transactions.",
  transferFeeTitle: "Transfer Fee",
  transferFeeHelpMessage:
    "Deduct an instant transaction fee (e.g. InstaPay, GCash, bank charges).",
  transferTypeLockedHint: "Transfer type cannot be changed.",
  feeTypeLockedHint: "Transfer fee type cannot be changed.",
  cannotConvertToTransfer:
    "Cannot convert an existing transaction to a transfer.",
  cannotConvertFromTransfer:
    "Cannot convert an existing transfer to an income or expense.",
  transferReceivedTitle: "Amount Received",
  transferReceivedCustomHint: "Custom exchange amount • Tap to edit",
  transferReceivedEstimatedHint: "Estimated by market rate • Tap to edit",
  transferReceivedEditButton: "Edit",
  transferReceivedResetRate: "Reset",
  quickPresetNoSplits: "Quick Presets do not support split transactions.",
  quickPresetNoCrossCurrency:
    "Quick Presets do not support cross-currency transfers.",
  quickPresetAccountCurrencyNote:
    "Preset amount will be saved in account currency (%{currency}).",
} as const;

export const transactionForm = {
  customizeFieldsTitle: "Customize fields",
  customizeFieldsSubtitle:
    "Amount, account, category, and date always stay on the form.",
  alwaysOn: "Always on",
  fields: {
    amount: "Amount",
    account: "Account",
    category: "Category",
    date: "Date",
    transactionName: "Transaction name",
    attachments: "Attachments",
    split: "Split transaction",
    installments: "Installments",
    labels: "Labels",
    note: "Note",
    quickPresets: "Quick Presets",
    exactTime: "Exact time",
  },
} as const;

export const transactionsWalkthrough = {
  introTitle: "Welcome to Transactions!",
  introSubtitle: "Your detailed financial ledger",
  introMessage:
    "Search, filter, inspect, and track all your income, expenses, and transfers with ease. Would you like a quick walkthrough?",
  stepSearchTitle: "Search Transactions",
  stepSearchDesc:
    "Quickly find transactions by note, payee, category, account, or amount in real time.",
  stepFilterTitle: "Filter Transactions",
  stepFilterDesc:
    "Open advanced filters to narrow down transactions by date range, account, category, type (income, expense, transfer), or tags.",
  stepSortDateTitle: "Sort by Date",
  stepSortDateDesc:
    "Sort transactions by date from latest to oldest by default, and tap again to switch to oldest first.",
  stepSortAmountTitle: "Sort by Amount",
  stepSortAmountDesc:
    "Sort transactions by amount from highest to lowest, and tap again to switch to lowest first.",
  stepSortOrderTitle: "Sort Order",
  stepSortOrderDesc:
    "Toggle between descending (newest/highest first) and ascending (oldest/lowest first) sorting order.",
  stepViewModeTitle: "Detail & Simple View Mode",
  stepViewModeDesc:
    "Switch between Compact mode for high-density browsing and Detailed mode with notes, tags, and account details.",
  stepScheduledTitle: "Scheduled Transactions",
  stepScheduledDesc:
    "Access upcoming, recurring, and automated scheduled transactions to stay on top of recurring bills.",
  stepTrashTitle: "Transaction Trash",
  stepTrashDesc:
    "Safely review deleted transactions. You can restore accidentally removed records or empty trash permanently.",
  stepExportTitle: "Export CSV",
  stepExportDesc:
    "Export your filtered transaction history as a clean CSV spreadsheet to share, analyze, or back up.",
  stepFirstItemTitle: "Transaction Item",
  stepFirstItemDesc:
    "Tap any transaction to view full details or edit it. Swipe left on a row for quick actions like Duplicate or Delete.",
  stepFabTitle: "Record Transaction",
  stepFabDesc:
    "Tap the (+) button anytime to log a new expense, income, or transfer between accounts. You're ready to go!",
} as const;

export const transactionFormWalkthrough = {
  introTitle: "Record Transaction",
  introSubtitle: "Track your income, expense, or transfer",
  introMessage:
    "Quickly enter amounts, choose accounts, assign categories, attach receipts, or split items. Would you like a quick walkthrough of this form?",
  stepPresetsTitle: "Quick Presets",
  stepPresetsDesc:
    "One-tap templates for your recurring transactions. Quickly autofill names, accounts, amounts, and categories.",
  stepCustomizeTitle: "Customize Fields",
  stepCustomizeDesc:
    "Choose which fields to show or hide on the transaction form to streamline your recording experience.",
  stepTypePickerTitle: "Transaction Type",
  stepTypePickerDesc:
    "Toggle between Expense, Income, or Transfer depending on how your funds are moving.",
  stepNameTitle: "Transaction Name",
  stepNameDesc:
    "Enter payee or title for this entry (e.g. Grocery store, Salary, Coffee shop).",
  stepAttachmentTitle: "Receipt & Attachment",
  stepAttachmentDesc:
    "Attach photos, receipts, invoices, or warranty slips directly to this transaction record.",
  stepDateTitle: "Transaction Date",
  stepDateDesc: "Set the calendar date when the transaction took place.",
  stepTimeTitle: "Exact Time",
  stepTimeDesc:
    "Log the exact hour and minute for precise chronological sequencing.",
  stepAmountTitle: "Amount",
  stepAmountDesc:
    "Tap to open the calculator keypad and compute or enter your transaction amount.",
  stepCurrencyTitle: "Currency Picker",
  stepCurrencyDesc:
    "Switch entry currency when spending foreign currencies while traveling or shopping abroad.",
  stepAccountTitle: "Account & Pocket",
  stepAccountDesc:
    "Select the paying or receiving account and optional virtual pocket for this transaction.",
  stepCategoryTitle: "Category",
  stepCategoryDesc:
    "Categorize your transaction to track where your money goes in reports and budgets.",
  stepSplitTitle: "Split by Category",
  stepSplitDesc:
    "Split a single receipt or bill across multiple categories with custom amounts.",
  stepLabelsTitle: "Labels & Tags",
  stepLabelsDesc:
    "Add custom tags (#vacation, #tax-deductible, #project) for cross-category tracking.",
  stepNoteTitle: "Note & Memo",
  stepNoteDesc:
    "Add optional notes, memo reminders, or contextual details for future reference.",
  stepCancelTitle: "Cancel",
  stepCancelDesc:
    "Discard your current changes and close the form without saving.",
  stepSaveTitle: "Save Record",
  stepSaveDesc: "Save your transaction immediately to your local ledger.",
  stepCloseTitle: "Close Form",
  stepCloseDesc:
    "Dismiss this entry modal when you are done or want to exit.",
} as const;

export const presetFormWalkthrough = {
  stepNameTitle: "Preset Name",
  stepNameDesc:
    "Enter a descriptive title for this quick preset, like Daily Coffee or Subway Pass.",
  stepTypeTitle: "Transaction Type",
  stepTypeDesc:
    "Choose whether this preset is for recurring expenses or income.",
  stepAmountTitle: "Pre-filled Amount",
  stepAmountDesc:
    "Optionally set a fixed amount to automatically fill in when tapping this preset.",
  stepDetailsTitle: "Category & Account",
  stepDetailsDesc:
    "Attach a default category and payment account for lightning-fast 1-tap logging.",
  stepSaveTitle: "Save Quick Preset",
  stepSaveDesc:
    "Save to immediately display this shortcut on your Transaction form for instant entry.",
} as const;

export const txFilterWalkthrough = {
  stepDateTitle: "Date Range",
  stepDateDesc:
    "Filter transactions by day, week, month, quarter, year, or custom date ranges.",
  stepTypeTitle: "Transaction Types",
  stepTypeDesc: "Filter by Expense, Income, or Transfer records.",
  stepAccountsTitle: "Accounts & Categories",
  stepAccountsDesc:
    "Select one or multiple accounts and categories to narrow down your view.",
  stepAmountTitle: "Amount Limits",
  stepAmountDesc:
    "Set minimum and maximum amount thresholds to pinpoint specific transactions.",
  stepApplyTitle: "Apply Filters",
  stepApplyDesc:
    "Apply your filters to view refined transaction lists instantly.",
} as const;
