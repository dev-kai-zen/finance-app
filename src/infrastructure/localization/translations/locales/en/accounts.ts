export const accounts = {
  expand: "Expand",
  collapse: "Collapse",
  expandAll: "Expand All",
  collapseAll: "Collapse All",
  exportCsv: "Export CSV",
  exportSavedTitle: "Saved to device",
  exportSavedMessage: "%{fileName} was saved to the folder you selected.",
  exportEmptyTitle: "Nothing to export",
  exportEmptyMessage: "Create an account first before exporting.",
  exportFailedTitle: "Export failed",
  exportFailedMessage: "Unable to export accounts.",
  saveToDevice: "Save to device",
  saveToDeviceDesc: "Choose a folder in Files or Downloads",
  share: "Share",
  shareDesc: "Send to another app or cloud storage",
  addNewAccountType: "Add new account type",
  accountTypeSetupTitle: "Account Type Setup",
  newAccountType: "New Account Type",
  editAccountType: "Edit Account Type",
  typeDetails: "Type Details",
  selectTypeIcon: "Select Type Icon",
  reorderTypesTitle: "Reorder %{group}",
  assetTypes: "Asset Types",
  liabilityTypes: "Liability Types",
  deleteTypeTitle: 'Delete "%{name}"?',
  cannotDeleteTypeTitle: "Cannot Delete Account Type",
  unableToDeleteType: "Unable to delete account type",
  unableToUpdateTypes: "Unable to update account types",
  emptyTypes: "No account types in this group.",
} as const;

export const accountsWalkthrough = {
  introTitle: "Welcome to Accounts!",
  introSubtitle: "Your complete financial portfolio",
  introMessage:
    "Organize all your cash wallets, bank accounts, investments, and credit cards in one place. Would you like a quick walkthrough?",
  stepArchivedTitle: "Archived Accounts",
  stepArchivedDesc:
    "Access all your archived accounts and sub-pockets safely stored away. You can view their history and restore them anytime.",
  stepFundGroupsTitle: "Fund Groups",
  stepFundGroupsDesc:
    "Organize multiple accounts into custom groups (such as Savings, Operations, or Emergency Funds) to monitor combined totals.",
  stepSearchTitle: "Search Accounts",
  stepSearchDesc:
    "Instantly filter your accounts by name across both assets and liabilities.",
  stepExportTitle: "Export Accounts",
  stepExportDesc:
    "Export your complete account balances and sub-pockets into a CSV spreadsheet file to save to your device or share.",
  stepCollapseExpandTitle: "Collapse & Expand Groups",
  stepCollapseExpandDesc:
    "Quickly expand or collapse all account categories at once for a cleaner, high-level summary of your balances.",
  stepAssetsTitle: "Assets Overview",
  stepAssetsDesc:
    "View your positive accounts—such as bank accounts, cash, investments, and sub-pockets—along with your total asset valuation.",
  stepLiabilitiesTitle: "Liabilities Overview",
  stepLiabilitiesDesc:
    "Track all credit cards, loans, and payable debts so you always know your outstanding obligations.",
  stepFabTitle: "Accounts Menu",
  stepFabDesc:
    "Tap the (+) action button to open the accounts menu where you can create new accounts or set up custom account types.",
  stepSheetTitle: "Account Actions",
  stepSheetDesc:
    "Quickly choose whether to create a new individual account or customize your account categories and grouping structure.",
  actionAddAccount: "Add New Account",
  actionAddAccountDesc:
    "Create bank, cash, wallet, or investment accounts with starting balances.",
  actionManageTypes: "Account Type Setup",
  actionManageTypesDesc:
    "Define and manage custom account types across assets and liabilities.",
} as const;

export const accountFormWalkthrough = {
  introTitle: "New Account Setup",
  introSubtitle: "Create and configure your account",
  introMessage:
    "Configure your account name, type, starting balance, currency, and virtual sub-pockets. Would you like a quick walkthrough of this form?",
  stepNameTitle: "Account Name",
  stepNameDesc:
    "Give your account a clear, recognizable name such as Checking, Primary Savings, or Cash Wallet.",
  stepNoteTitle: "Note & Details",
  stepNoteDesc:
    "Add optional context, account numbers, or reminders for this account.",
  stepTypeTitle: "Account Type & Group",
  stepTypeDesc:
    "Choose whether this account is an Asset (bank, cash, investment) or Liability (credit card, loan).",
  stepIconTitle: "Account Icon",
  stepIconDesc:
    "Pick a custom icon from the icon library or use the default icon of the selected account type.",
  stepStartingBalanceTitle: "Starting Balance",
  stepStartingBalanceDesc:
    "Set the initial balance of your account on its opening date. Tap to open the calculator.",
  stepCurrencyTitle: "Currency Picker",
  stepCurrencyDesc:
    "Select the currency for this account. Note that currency can only be customized before transactions are recorded.",
  stepMaintainingBalanceTitle: "Maintaining Balance",
  stepMaintainingBalanceDesc:
    "Keep track of minimum balance requirements to avoid bank fees or penalty alerts.",
  stepEnablePocketsTitle: "Enable Virtual Pockets",
  stepEnablePocketsDesc:
    "Ideal if you use a single bank account for multiple purposes! For example, if your checking account holds funds for Daily Expenses, an Emergency Fund, and Savings, enabling pockets lets you partition and track those distinct balances separately without needing multiple bank accounts.",
  stepHideSelectionTitle: "Hide from Selection",
  stepHideSelectionDesc:
    "Hide secondary or confidential accounts from daily transaction pickers to keep your lists clean.",
  stepHideReportsTitle: "Hide from Reports",
  stepHideReportsDesc:
    "Exclude tracked external balances, security deposits, or escrow funds from net worth calculations and summary charts.",
  stepOpeningDateTitle: "Opening Date",
  stepOpeningDateDesc:
    "Specify when this account started. Starting balances and calculations will be tracked from this date onward.",
} as const;

export const accountGroupSetupWalkthrough = {
  introTitle: "Account Type Setup",
  introSubtitle: "Organize your account types",
  introMessage:
    "Manage custom account types across assets and liabilities, and customize your display order. Would you like a quick walkthrough?",
  stepClassificationPickerTitle: "Asset & Liability Switcher",
  stepClassificationPickerDesc:
    "Switch between Assets (what you own, like cash and investments) and Liabilities (what you owe, like credit cards and loans).",
  stepReorderTitle: "Reorder Types",
  stepReorderDesc:
    "Customize the order of your account types to prioritize the ones you view most frequently.",
  stepNewGroupTitle: "New Account Type",
  stepNewGroupDesc:
    "Create a custom account type tailored to your lifestyle, such as Digital Wallets or Side Hustles.",
} as const;

export const accountTypeFormWalkthrough = {
  introTitle: "New Account Type",
  introSubtitle: "Create a custom account type",
  introMessage:
    "Define a custom account type with your preferred name, classification, icon, and theme color. Would you like a quick walkthrough?",
  stepNameTitle: "Account Type Name",
  stepNameDesc:
    "Name this account type, such as High-Yield Savings, Business Accounts, or Crypto Wallets.",
  stepClassificationTitle: "Classification",
  stepClassificationDesc:
    "Designate this account type as an Asset (positive wealth) or Liability (debt and obligations).",
  stepIconTitle: "Type Icon",
  stepIconDesc:
    "Choose an icon representing this account type across your accounts and reports.",
  stepColorTitle: "Theme Color",
  stepColorDesc:
    "Select a distinct theme color to visually separate and identify this account type throughout the app.",
  stepCustomColorTitle: "Add Custom Color",
  stepCustomColorDesc:
    "Create and save your own hex color palette to personalize your finances.",
  stepSaveTitle: "Save Account Type",
  stepSaveDesc:
    "Tap the save checkmark to store your account type and start adding accounts to it.",
} as const;

export const pocketFormWalkthrough = {
  stepNameTitle: "Pocket Name",
  stepNameDesc:
    "Give this pocket or envelope a clear sub-account name, such as Emergency Fund, Vacation, or Tax Reserve.",
  stepDefaultExpenseTitle: "Default for Expenses",
  stepDefaultExpenseDesc:
    "When enabled, expense transactions created for this account will automatically choose this pocket.",
  stepDefaultIncomeTitle: "Default for Income",
  stepDefaultIncomeDesc:
    "When enabled, income deposits for this account will automatically route into this pocket.",
  stepSaveTitle: "Save Pocket",
  stepSaveDesc:
    "Save and activate this pocket under your account to start managing isolated balances.",
} as const;
