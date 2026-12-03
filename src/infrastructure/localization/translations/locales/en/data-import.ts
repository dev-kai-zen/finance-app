export const dataImport = {
  ui: {
    asset: "Asset",
    liability: "Liability",
    transferCounts: "Money out: %{outgoing} | Money in: %{incoming}",
    transferMismatch:
      "No outgoing/incoming pair found. Check the transfer option.",
    amountHelp:
      "Use one column when all amounts appear together. Use separate columns when spending and income appear in different columns, such as Debit and Credit.",
    required: "Required",
    optional: "Optional",
    ready: "Ready to import",
    attention: "Needs attention",
    excluded: "Will be left out",
    previouslyImported: "Previously imported",
    details: "Details",
    showDetails: "Show details",
    hideDetails: "Hide details",
    archived: "Archived",
    repeatHelp:
      "This entry was saved in a completed earlier import. It will be left out to avoid adding it twice, even if you later deleted the original transaction.",
    draftOnly: "Preview only. Records are saved when you tap Import records.",
    applyCorrections: "Apply corrections",
    searchOptions: "Search options",
    searchEntries: "Search entries",
    noResults: "No entries found. Try another filter or search.",
    fileName: "File: %{name}",
    rowCount: "No. of rows: %{count}",
    interpretedDate: "Interpreted date: %{date}",
    validFormat: "Valid format",
    invalidFormat: "Invalid format",
    invalidDates: "%{count} dates need attention.",
    viewBalances: "View balances and totals",
    status: "Status",
    importCount: "Import %{count} records",
    mapUnknownTypes:
      "Choose how to treat %{count} unrecognized transaction types.",
    typeMappingTitle: "Match your transaction types",
    treatAs: "Use in Kaizen",
    preserveBalance: "The existing starting balance will stay unchanged.",
    otherExpense: "Other Expense",
    otherIncome: "Other Income",
    noCategory: "No category in your file",
    accountsHelp:
      "Choose an asset or liability account, including credit cards. For new accounts, check the opening balance and required credit card details before importing.",
    categoriesHelp:
      "Matching categories are preselected. Unmatched entries use Other Expense or Other Income. Use the category picker to change the choice.",
    reviewHelp:
      "Import is available when every included entry is ready. Entries you leave out and previously imported entries will not be added. Transfers may combine two file rows into one record.",
  },

  wizard: {
    columnDateFormat: "Format: %{format}",
    formatExpectedDate: "Format: Date (%{format})",
    formatExpectedNumber: "Format: Number",
    formatExpectedBillingDay: "Format: Day of month (1–31)",
    formatExpectedTime: "Format: 24-hour time (HH:mm)",
    formatExpectedCurrency: "Format: Active currency code",
    dateFormatMismatch:
      "The format does not match. We match it using the first data row. Check the dates before importing.",
    formatMismatchDate:
      'Format doesn\'t match: Expected date (%{format}). Row 1 value: "%{value}"',
    formatMismatchAmount:
      'Format doesn\'t match: Expected a plain numeric amount without currency symbols and matching currency decimals. Row 1 value: "%{value}"',
    formatMismatchCreditLimit:
      'Format doesn\'t match: Expected a non-negative numeric credit limit without currency symbols. Row 1 value: "%{value}"',
    formatMismatchBillingDay:
      'Format doesn\'t match: Expected a day from 1 to 31. Row 1 value: "%{value}"',
    formatMismatchDecimal:
      'Decimal format mismatch: Row 1 appears to use "%{char}" as decimal separator.',
    formatMismatchDebitCredit:
      'Debit/Credit must be a non-negative number. Row 1 value: "%{value}"',
    formatMismatchTime:
      'Format doesn\'t match: Expected 24-hour time (HH:mm or HH:mm:ss, e.g. 14:30). Row 1 value: "%{value}"',
    formatMismatchCurrency:
      'Format doesn\'t match: Expected 3-letter currency code (e.g. USD, PHP). Row 1 value: "%{value}"',
    formatMismatchCurrencyInactive:
      'Currency "%{value}" is not active in your currency settings. Enable it in Settings or choose another column.',
    formatMismatchType:
      'Format doesn\'t match: Expected transaction type. Row 1 value: "%{value}"',
    formatMismatchAccount:
      'Warning: Row 1 value ("%{value}") looks like an amount or date, not an account name.',
    formatMismatchCategory:
      'Warning: Row 1 value ("%{value}") looks like an amount or date, not a category name.',
    alreadyUsedIn: "Already used in %{field}",
    switchTo: "Switch to",
    newAccountTitle: "Create New Account",
    newAccountSubtitle:
      "Kaizen will create this account before importing your transactions.",
    creditCardDetailsTitle: "Credit Card Details",
    creditCardDetailsSubtitle:
      "Required for new credit cards. Enter them below or fill from a column in your file.",
    creditCardFillFromColumn: "Fill from file column",
    creditCardHideColumnMap: "Hide file column picker",
    creditCardRequiredError: "Required",
    creditCardLimitInvalid:
      "Enter a valid non-negative credit limit matching the selected currency format.",
    creditCardDayInvalid: "Enter a whole number from 1 to 31.",
    creditCardIncompleteWarning:
      "%{count} credit card still needs required details (Credit limit, Statement cutoff day, or Payment due day). Fill them in above or leave the entry out in Review.",
    freeAccountLimitBannerTitle: "Free plan limit: %{limit} active accounts",
    freeAccountLimitBannerMessage:
      "You currently have %{existing} active account(s) and are importing %{incoming} new account(s). Leave out extra accounts in Review or unlock Kaizen Pro for unlimited accounts.",
    unlockPro: "Unlock Pro",
    fromYourFile: "From your file",
    matchKaizenCategory: "Match this Kaizen Category",
    matchedViaKai: "Matched via Kai Knowledge",
    categoryTypeMismatchNotice:
      '"%{name}" is typically an expense category in Kaizen, but this row is classified as income. You can map it to an income category or create a new one.',
    resume: "Continue setting up this file",
    accountChoiceHelp:
      "This account choice applies to all entries from the same account in your file.",
    categoryChoiceHelp:
      "This category choice applies to entries with the same category in your file.",
    fileRows: "%{count} file entries",
    step: "Step %{current} of %{total}",
    columnsTitle: "Set up your file",
    columnsDescription:
      "In this step, check how dates and amounts are written, then match the columns in your file.",
    accountsTitle: "Match your accounts",
    accountsDescription:
      "Choose where each account from your file belongs in Kaizen. Use an existing account or set up a new one.",
    categoriesTitle: "Match your categories",
    categoriesDescription:
      "Choose how to group income and spending. You can keep categories from your file or use existing Kaizen categories.",
    reviewTitle: "Review before importing",
    reviewDescription:
      "Check the findings and balances below. You can edit entries or leave them out before saving. Nothing has been imported yet.",
    fromFile: "In your file: %{name}",
    saveToAccount: "Save these entries to",
    saveToCategory: "Use this Kaizen category",
    example: "Example from your file: %{value}",
    dateExample: "The first date will be read as %{value}.",
    startHelp:
      "Choose a file exported from your old app or bank. We will guide you through each step before saving anything.",
    needTemplate: "Need an example file?",
    formatsTitle: "Check dates and numbers",
    amountInterpretation: "How should amounts be interpreted?",
    amountInterpretationHint: "Signed amounts preserve refunds and income reversals. Separate money-out/in columns must contain nonnegative values; their direction supplies the sign.",
    signedAmounts: "Keep signs: expenses are negative, refunds positive",
    unsignedAmounts: "Use transaction type: expenses spend, income earns",
    amountLayout: "Where are the amounts in your file?",
    oneAmount: "One column for amounts",
    oneAmountHelp:
      "For example: Amount contains -150 for spending and 2000 for income. A separate type column can also tell us which is which.",
    twoAmounts: "Separate columns for money out and money in",
    twoAmountsHelp:
      "For example: Debit contains 150 for spending, and Credit contains 2000 for income. Match either or both columns below.",
    mappingTitle: "Match the file columns",
    mappingHelp:
      "For each item on the left, choose the column that contains it in your file. We have suggested matches where possible.",
    appColumn: "What Kaizen needs",
    fileColumn: "Column in your file",
    fallbackAccount: "Account name for this file",
    accountExample: "For example: Cash or BPI Savings",
    fallbackAccountHelp:
      "Your file has no account column selected. Enter a name for these entries; you will choose the matching Kaizen account in the next step.",
    transfersTitle: "Money moved between your accounts",
    transferDetected:
      "Your file contains %{count} transfer entries. Choose the example that looks like your file.",
    transferOnce: "Each transfer appears once",
    transferOnceHelp:
      "Example: Savings to Cash, 300.00. Match the account and destination account columns above.",
    transferTwice: "Each transfer appears twice",
    transferTwiceHelp:
      "Example: Savings shows -300.00 and Cash shows +300.00. We combine the outgoing and incoming entries into one transfer.",
    transferMismatch:
      "This file does not contain both negative outgoing and positive incoming transfer amounts. Try the first option, or correct the entries during review.",
    transferCounts:
      "Found %{outgoing} outgoing and %{incoming} incoming entries. Only unique matches with the same date and amount can be combined.",
    transferHelp:
      "A transfer moves money between accounts you own, such as Savings to Cash. It should not count as income or spending.\n\nChoose once if your file has one entry with both accounts. Choose twice if it has a negative entry in one account and a positive entry in the other. Both entries must have the same date, amount, and currency. Unclear matches will be shown for review.",
    showOptional: "More details (optional)",
    hideOptional: "Hide optional details",
    optionalHelp:
      "These details are optional. You can leave them as they are unless your file includes more information.",
    sourceLabel: "Name of your old app or bank (optional)",
    sourceExample: "For example: Wallet or BPI",
    sourceHelp:
      "This is only a label to remember where the file came from. For example, enter Wallet for an export from Wallet, or BPI for a bank file. We do not connect to the app or bank.\n\nCSV is the file format, not the name of your bank. Leave this blank if you are unsure. If you add a name, use the same one next time to help recognize previously imported entries.",
    noAccounts:
      "Go back and select an account column or enter an account name for the file.",
    noCategories:
      "There are no income or spending categories to match. You can continue to review.",
    findings: "What we found",
    readyCount: "%{count} entries are ready to import.",
    excludedCount: "%{count} file entries will be left out.",
    fixCount: "%{count} file entries need attention.",
    fixHelp:
      "Entries needing attention appear first. Open Edit this entry to correct the details, or choose Leave out.",
    projectedBalances: "Your balances after this import",
    before: "Current or starting balance: %{amount}",
    after: "After importing: %{amount}",
    nextAccounts: "Continue to accounts",
    nextCategories: "Continue to categories",
    nextReview: "Continue to review",
    previous: "Previous step",
    missingColumns: "Select a file column or enter a value for: %{fields}.",
    cannotImport:
      "Correct the entries needing attention, or leave them out, to enable importing.",
    nothingToImport: "There are no new entries ready to import.",
    editEntry: "Edit this entry",
    editHelp:
      "Changes here affect this import only. Your original file stays unchanged. Check the account and category choices as well.",
    applyChanges: "Apply changes and check again",
    transferTo: "Transfer to: %{account}",
    issueActions: {
      type: "Choose a type below, or leave this entry out.",
      columns:
        "Return to file setup to check which column is selected for each item.",
      date: "Edit the date or time below, or go back to change the date format.",
      amount:
        "Edit the amount below. Check whether your file uses a comma or a dot for decimals.",
      account:
        "Choose an account below. For a new account, select its type and check the starting balance.",
      category: "Choose an income or spending category below.",
      currency:
        "Check the currency in this entry and the selected account. Both must use the same currency.",
      unsupported:
        "Leave this entry out and add it manually after importing the supported entries.",
      transfer:
        "Check both account entries, the amounts, and dates. You can also go back to change the transfer option.",
      balance:
        "Change the new account starting date below, choose another account, or leave this entry out.",
      name: "Shorten the affected name, description, note, or label below.",
      duplicate:
        "Leave this entry out, or confirm it is a separate purchase that should be imported.",
      creditCardDetails:
        "Enter the credit limit, statement cutoff day (1–31), and payment due day (1–31) below, or leave this entry out.",
      freeAccountLimit:
        "Leave this entry out to stay within the Free plan limit, match it to an existing account, or unlock Kaizen Pro.",
    },
  },

  help: "About importing data",
  closeHelp: "Got it",
  downloadTemplate: "Download CSV template",
  templateSaved: "Saved %{fileName} to the folder you selected.",
  personalOnly:
    "Switch to your personal workspace before importing your records.",
  title: "Import data",
  onboardingBannerTitle: "Importing from another app?",
  onboardingBannerMessage:
    "If you have an exported account spreadsheet from your old app or bank, choose it below. Don't have a file ready right now? No problem — you can choose another setup option and import your accounts or full transaction history anytime later in Settings.",
  chooseAnotherSetup: "Choose another setup option",
  settingsDescription:
    "Bring accounts and transaction history from a CSV file",
  intro:
    "Bring your accounts and transaction history into Kaizen. Match your file columns, review records, then confirm the balances before saving.",
  limits:
    "CSV, TSV, or UTF-8 text files: up to 2 MB and 1,000 records. Foreign-currency records, splits, pockets, fees, installments, and schedules need separate setup.",
  kind: "What would you like to import?",
  transactions: "Transaction history",
  accounts: "Accounts only",
  pickFile: "Choose CSV file",
  template: "Share CSV template",
  history: "Import history",
  nativeOnly:
    "Import files using the Android or iOS app. A local safety backup is required.",
  columnsHelp:
    "Match each field to one column. Examples appear beside the column names. Leave Amount unmapped when using Debit and Credit. Transaction types must be income, expense, or transfer; without a type, signed amounts or debit/credit columns determine it.",
  source: "Source app or bank (use the same name for future imports)",
  dateFormat: "Date format in the file",
  decimal: "Number format",
  defaultCurrency: "Currency when missing from the file",
  defaultAccount: "Account name when missing from the file",
  transferMode: "How are transfers recorded?",
  singleTransfer: "One positive row: source account → destination account",
  pairedTransfer: "Two signed rows: negative outgoing + positive incoming",
  unmapped: "Not mapped",
  choose: "Choose…",
  next: "Match accounts and categories",
  matchingHelp:
    "Choose existing accounts and categories, or create new ones. Review the opening balance of every new account. Labels are matched by name or created automatically.",
  matchAccount: "Destination account",
  createAccount: "Create a new account",
  matchCategory: "Destination category",
  createCategory: "Create this category",
  missingCategory: "Missing category",
  existingBalance:
    "Existing account: its opening balance stays unchanged. Account-only imports cannot update existing accounts.",
  balanceDateInput: "Opening date (YYYY-MM-DD)",
  openingHelp:
    "For history, enter the balance immediately before the first imported transaction. For accounts only, enter the balance on this date. Zero is a suggestion; verify it against your old records.",
  preview: "Review import",
  editColumns: "Edit columns and formats",
  review: "Review records and balances",
  reviewCounts:
    "%{accepted} ready · %{skipped} excluded · %{errors} need attention",
  reviewHelp:
    "Projected balances include accepted records only. Resolve or explicitly exclude every problem row. Transfers are counted once and do not affect income or expense totals.",
  confirm: "Import records",
  confirmHelp:
    "Save the reviewed records and any new accounts, categories, and labels? A local safety backup will be created first. Importing adds data to your current workspace.",
  editMatches: "Edit account and category matches",
  row: "Row %{number}",
  repeated: "Already imported — excluded",
  excluded: "Excluded by you",
  accepted: "Ready to import",
  duplicateAccepted: "Similar record — you chose to import it",
  include: "Include this entry",
  exclude: "Leave out",
  keepDuplicate: "Import similar record anyway",
  counts: "%{imported} imported · %{skipped} excluded",
  excludedRows: "Excluded file rows: %{rows}",
  complete: "Import completed",
  goToDashboard: "Go to Homepage",
  recovery:
    "A safety backup was saved before importing. Restore it from Local Backup if needed. Restoring replaces your data, including changes made after the backup.",
  recoveryRecordsOnly:
    "A records-only safety backup was saved before importing. It preserves your financial records, but receipt and note attachment files were not bundled in this copy. Restore it from Local Backup if needed.",
  backupRecovery: {
    title: "Continue with a records-only safety backup?",
    messageAttachments:
      "One or more receipt or note attachment files are missing or changed on this device. You can continue by saving a records-only safety backup—your financial records will be protected and healthy files on this device remain untouched, but attachment files will not be bundled in this backup.",
    messageSizeLimit:
      "Your database and attachment files exceed the 32 MiB portable backup limit. You can continue by saving a records-only safety backup—your financial records will be protected and existing files on this device remain untouched, but attachment files will not be bundled in this backup.",
    messageAttachmentLimit:
      "Your workspace has too many receipt or note attachments for one portable backup. You can continue by saving a records-only safety backup—your financial records will be protected and existing files on this device remain untouched, but attachment files will not be bundled in this backup.",
    proceedRecordsOnly: "Import with records-only backup",
  },
  another: "Start another import",
  emptyHistory:
    "No completed imports yet. The most recent 30 imports appear here.",
  working: "Working… Please keep this screen open.",
  reload: "Reload data",
  cancel: "Cancel",
  back: "Go back",
  leave: "Leave import",
  leaveHelp:
    "Discard this import draft? Records are saved only after you confirm the import.",
  formats: {
    ymd: "YYYY-MM-DD",
    dmy: "DD/MM/YYYY",
    mdy: "MM/DD/YYYY",
  },
  types: {
    income: "Income",
    expense: "Expense",
    transfer: "Transfer",
  },
  fields: {
    date: "Date",
    time: "Time",
    amount: "Amount",
    debit: "Money out (debit)",
    credit: "Money in (credit)",
    type: "Type of entry",
    account: "Account name",
    toAccount: "Destination account for transfers",
    currency: "Currency code",
    category: "Category",
    subcategory: "Subcategory",
    name: "Description",
    note: "Note",
    labels: "Labels (separated by semicolons)",
    sourceId: "Original record ID",
    accountType: "Account type",
    openingBalance: "Opening balance",
    balanceDate: "Opening date",
    openingDate: "Opening date",
    creditLimit: "Credit limit",
    statementDay: "Statement cutoff day",
    paymentDueDay: "Payment due day",
    status: "Status (Active / Archived)",
  },
  errors: {
    type: "Choose Expense, Income or Transfer for this entry.",
    workspace: "Switch to your personal workspace before importing.",
    fileSize: "Choose a file no larger than 2 MB.",
    rowLimit: "Import at most 1,000 records at a time.",
    encoding: "Save the file as UTF-8 text, then try again.",
    csv: "The file has invalid CSV quoting. Check the file and try again.",
    headers:
      "Use a header row with unique, nonempty column names and at least one data row.",
    fileType: "Choose a CSV, TSV, or text file.",
    sharing: "File sharing is unavailable on this device.",
    columns:
      "Check the selected columns and the number of values in this entry.",
    date: "Check the date, time, and selected date format. Dates must be from 1900 through 2200.",
    amount:
      "Check the amount and number format. Use a nonzero amount with the correct currency decimal places.",
    account:
      "Choose a valid account and type. Match existing names and currencies instead of creating duplicates.",
    category:
      "Choose an income or expense category, or provide a category name of up to 50 characters.",
    currency:
      "The record currency must match both accounts and be active in your currency settings.",
    unsupported:
      "This record needs a feature that CSV import does not support yet. Exclude it or prepare a supported record.",
    transfer:
      "This transfer cannot be matched yet. Check the accounts, amounts, dates, and the transfer option.",
    balance:
      "The transaction is before the account opening balance date. Check the history range and starting balance.",
    name: "Check the name and note lengths: account 100, description 200, note 1,000, label 100 characters.",
    duplicate:
      "A similar record or repeated source ID needs review. Exclude it or confirm a legitimate similar purchase.",
    creditCardDetails:
      "Credit card accounts require a valid credit limit, statement cutoff day (1–31), and payment due day (1–31).",
    freeAccountLimit:
      "Exceeds the Free plan limit of 5 active accounts. Leave out extra accounts or unlock Kaizen Pro.",
    busy: "An import is already running.",
    changed:
      "Your data changed since the preview. Reload data and review the balances again before importing.",
    backup:
      "The safety backup could not be saved. Check device storage and try again. No records were imported.",
    backupAttachments:
      "A full safety backup could not be created because one or more receipt or note files are missing or changed. Download missing attachments or continue with a records-only safety backup. No records were imported.",
    backupSizeLimit:
      "A full safety backup exceeds the 32 MiB portable backup limit because of attached files. Free up attachment size or continue with a records-only safety backup. No records were imported.",
    backupAttachmentLimit:
      "A full safety backup could not be created because your workspace has too many receipt or note attachments for one portable backup. Continue with a records-only safety backup to protect your financial records. No records were imported.",
    backupStorage:
      "There is not enough device storage to save the safety backup. Free up space or remove old backups in Local Backup, then try again. No records were imported.",
    load: "Could not load import data. Reload to try again.",
    failed:
      "Could not complete this action. Your draft is kept so you can review it and try again.",
  },
} as const;

export const dataImportWalkthrough = {
  stepFileTitle: "Select File",
  stepFileDesc:
    "Choose a CSV, OFX, or QFX bank statement file from your device.",
  stepMappingTitle: "Column Mapping",
  stepMappingDesc:
    "Match your bank file's date, amount, payee, and notes columns with app fields.",
  stepAccountTitle: "Target Account",
  stepAccountDesc:
    "Select which account these imported transactions belong to.",
  stepReviewTitle: "Review & Commit",
  stepReviewDesc:
    "Inspect imported transactions, adjust categories or tags, and safely commit them.",
} as const;
