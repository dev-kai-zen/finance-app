import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const search = {
  openSearch: "Buksan ang paghahanap",
  searchPlaceholder: "Maghanap...",
  noResultsTitle: "Walang tumugmang resulta",
  noResultsSubtitle:
    "Subukang maghanap gamit ang ibang mga keyword tulad ng 'password', 'gastos', o 'currency'.",
  errorTitle: "Hindi makumpleto ang paghahanap",
  errorSubtitle:
    "Hindi na-load ang ilang data sa paghahanap. Subukan muli.",
  partialErrorTitle: "Hindi na-load ang ilang resulta",
  partialErrorSections: "Hindi available: %{sections}",
  hiddenAmount: "Nakatagong halaga",
  fallbackTransaction: "Transaksyon",
  fallbackNote: "Tala",
  fallbackSchedule: "Naka-iskedyul na Transaksyon",
  sectionActions: "MGA MABILISANG AKSYON",
  sectionScreens: "MGA SCREEN AT FEATURE",
  sectionSettings: "MGA SETTING AT SEGURIDAD",
  sectionAccounts: "MGA ACCOUNT",
  sectionCategories: "MGA KATEGORYA",
  sectionTransactions: "MGA TRANSAKSYON",
  sectionBudgets: "MGA BADYET",
  sectionGoals: "MGA LAYUNIN SA PAG-IIPON",
  sectionNotes: "MGA TALA",
  sectionSchedules: "MGA NAKATAKDANG TRANSAKSYON",
  sectionLabels: "MGA LABEL AT TAG",
  sectionPockets: "MGA POCKET",
  sectionSubscriptions: "MGA SUBSCRIPTION",
  settingStealthMode: "Privacy / Stealth Mode",
  settingStealthModeDesc: "Itago o takpan ang mga balanse ng account",
  settingSoundHaptics: "Mga Setting ng Tunog at Haptics",
  settingSoundHapticsDesc: "I-configure ang vibration at tunog sa app",
  settingSupportDev: "Suportahan ang Pagbuo",
  settingSupportDevDesc: "Suportahan ang app gamit ang tip o review",
  actionLocalBackup: "Lokal na Backup at Restore",
  actionLocalBackupDesc:
    "I-save o i-restore ang backup ng database sa device",
  actionGoogleDriveSync: "Google Drive Cloud Backup",
  actionGoogleDriveSyncDesc:
    "Ligtas na cloud backup at restore gamit ang Google Drive",
  actionManagePresets: "Pamamahala ng Quick Presets",
  actionManagePresetsDesc:
    "Pamahalaan ang 1-tap preset templates para sa transaksyon",
  suggestedTitle: "MGA IPINAPAYONG SHORTCUT",
  clearSearch: "Burahin",
  itemSettingsBadge: "Setting",
  itemActionBadge: "Aksyon",
  itemScreenBadge: "Screen",
  actionRecordExpense: "Magtala ng Gastos",
  actionRecordExpenseDesc: "Buksan ang form ng transaksyon para sa gastos",
  actionRecordIncome: "Magtala ng Kita",
  actionRecordIncomeDesc: "Buksan ang form ng transaksyon para sa kita",
  actionTransfer: "Maglipat ng Pera",
  actionTransferDesc: "Maglipat ng pondo sa pagitan ng iyong mga account",
  actionAddAccount: "Magdagdag ng Bagong Account",
  actionAddAccountDesc: "Gumawa ng bangko, cash, o e-wallet account",
  actionAddBudget: "Gumawa ng Badyet sa Kategorya",
  actionAddBudgetDesc: "Magtakda ng limitasyon sa paggastos",
  actionAddGoal: "Bagong Layunin sa Pag-iipon",
  actionAddGoalDesc: "Magtakda ng bagong target o milestone sa pag-iipon",
  actionAddNote: "Gumawa ng Tala",
  actionAddNoteDesc: "Magdagdag ng memo, checklist, o resibo",
  actionAddScheduled: "Magdagdag ng Naka-iskedyul",
  actionAddScheduledDesc:
    "Gumawa ng paulit-ulit na bayarin, sahod, o paglipat",
  actionAddCategory: "Magdagdag ng Kategorya",
  actionAddCategoryDesc: "Gumawa ng custom na grupo ng kategorya",
  actionAddCreditCard: "Magdagdag ng Credit Card",
  actionAddCreditCardDesc: "Gumawa ng credit card account para sa monitoring",
  actionTransactionsTrash: "Basurahan ng mga Transaksyon",
  actionTransactionsTrashDesc:
    "Tingnan, ibalik, o permanenteng burahin ang mga naburang transaksyon",
  actionExportTransactionsCsv: "I-export ang mga Transaksyon (CSV)",
  actionExportTransactionsCsvDesc:
    "I-save o ibahagi ang mga talaan ng transaksyon bilang CSV spreadsheet",
  actionArchivedAccounts: "Naka-archive na mga Account at Pocket",
  actionArchivedAccountsDesc:
    "Tingnan at ibalik ang mga nakatagong o naka-archive na account at pocket",
  actionChatWithKai: "Makipag-chat kay Kai",
  actionChatWithKaiDesc:
    "Gamitin ang AI chat para mabilisang magtala ng transaksyon sa natural na wika",
  actionManageAccountTypes: "Pamahalaan ang mga Uri ng Account",
  actionManageAccountTypesDesc:
    "I-customize ang mga uri ng account tulad ng bangko, cash, wallet, at credit card",
  screenTransactionsExpense: "Mga Transaksyon (Gastos)",
  screenTransactionsExpenseDesc:
    "Tingnan ang kasaysayan ng lahat ng naitalang gastos",
  screenTransactionsIncome: "Mga Transaksyon (Kita)",
  screenTransactionsIncomeDesc:
    "Tingnan ang kasaysayan ng lahat ng naitalang kita",
  screenTransactionsTransfer: "Mga Transaksyon (Paglipat)",
  screenTransactionsTransferDesc:
    "Tingnan ang kasaysayan ng lahat ng paglilipat ng account",
  screenCategoriesExpense: "Mga Kategorya ng Gastos",
  screenCategoriesExpenseDesc:
    "Pamahalaan at ayusin ang mga kategorya ng gastos",
  screenCategoriesIncome: "Mga Kategorya ng Kita",
  screenCategoriesIncomeDesc:
    "Pamahalaan at ayusin ang mga kategorya ng kita",
  screenReportIncomeExpense: "Ulat ng Kita at Gastos",
  screenReportIncomeExpenseDesc:
    "Suriin ang pagkakaiba ng kita laban sa gastos at kabuuang kinita",
  screenReportCashFlow: "Ulat ng Daloy ng Pera (Cash Flow)",
  screenReportCashFlowDesc:
    "Suriin ang kabuuang perang pumapasok at lumalabas",
  screenReportBalanceSheet: "Paghahambing ng Talaan ng Balanse",
  screenReportBalanceSheetDesc:
    "Ihambing ang mga asset at pananagutan sa paglipas ng panahon",
  screenReportNetWorth: "Paglago ng Net Worth",
  screenReportNetWorthDesc:
    "Subaybayan ang kalusugan ng pananalapi at kabuuang yaman",
  screenReportLabelsSummary: "Buod ng mga Label",
  screenReportLabelsSummaryDesc:
    "Tingnan ang breakdown ng mga transaksyon ayon sa label",
  settingNicknameDesc: "Itakda ang iyong palayaw at bati sa profile",
  settingDeveloperMessageDesc:
    "Basahin ang personal na mensahe mula sa gumawa ng app",
  settingPrivacyPolicyDesc:
    "Suriin ang aming patakaran sa privacy at seguridad",
  settingTermsDesc: "Basahin ang mga tuntunin sa paggamit ng Kaizen Finance",
  settingRestorePurchasesDesc:
    "Ibalik ang iyong aktibong lisensya ng Kaizen Pro",
  settingQuickSearchDesc:
    "I-configure ang button ng paghahanap sa header at sidebar",
  settingSqliteMonitorDesc:
    "Suriin ang mga talahanayan at diagnostics ng SQLite",
  guidesToSetting: "Gigabayan sa setting",
  actionAddSubscription: "Magdagdag ng Subscription",
  actionAddSubscriptionDesc:
    "Subaybayan ang paulit-ulit na bayarin o serbisyo",
  actionSubscriptionsArchived: "Naka-archive na Subscriptions",
  actionSubscriptionsArchivedDesc:
    "Tingnan at ibalik ang mga nakaraang subscription",
  actionImportDataCsv: "Mag-import ng Data (CSV)",
  actionImportDataCsvDesc:
    "Magpasok ng mga account at transaksyon mula sa spreadsheet",
  screenSubscriptionsDesc:
    "Subaybayan ang mga gastusin, burn rate, at paalala sa renewal",
} satisfies TranslationCatalogShape<TranslationCatalog["search"]>;
