export const DEFAULT_ACCOUNT_SETTINGS_KEYS = {
  defaultExpenseAccountId: "default_expense_account_id",
  defaultExpensePocketId: "default_expense_pocket_id",
  defaultIncomeAccountId: "default_income_account_id",
  defaultIncomePocketId: "default_income_pocket_id",
} as const;

export type DefaultAccountSettingKey =
  (typeof DEFAULT_ACCOUNT_SETTINGS_KEYS)[keyof typeof DEFAULT_ACCOUNT_SETTINGS_KEYS];

export const TRANSACTION_VIEW_MODE_SETTING_KEY =
  "transaction_list_view_mode";

export const ACCOUNTS_GROUP_VIEW_MODE_SETTING_KEY =
  "accounts_group_view_mode";

export const CHAT_TRANSACTION_MODE_SETTING_KEY = "chat.transactionMode";

export const GESTURE_SHAKE_ACTION_SETTING_KEY = "gestures.shakeAction";

export const PRIVACY_MODE_SETTING_KEY = "privacy_stealth_mode_enabled";
export const USAGE_ANALYTICS_SETTING_KEY = "privacy.usageAnalyticsEnabled";
export const CRASH_REPORTS_SETTING_KEY = "privacy.crashReportsEnabled";
export const SOUND_AND_HAPTICS_SETTING_KEY = "sound_and_haptics.preferences";

export const DEVELOPER_MODE_SETTING_KEY = "developer.mode";

export const EXPERIENCE_HOME_SETTING_KEY = "experience.home";
export const DASHBOARD_LAYOUT_SETTING_KEY = "experience.dashboardLayout.v1";

export const GUIDE_HELPER_SETTING_KEY = "experience.guideHelper";

export const GENERAL_SEARCH_SETTING_KEY = "experience.generalSearch";

export const FORM_FIELD_SETTING_KEYS = {
  transactionName: "form.transactionName",
  split: "form.split",
  attachments: "form.attachments",
  labels: "form.labels",
  note: "form.note",
  quickPresets: "form.quickPresets",
  exactTime: "form.exactTime",
  installments: "form.installments",
} as const;

export type FormFieldSettingKey =
  (typeof FORM_FIELD_SETTING_KEYS)[keyof typeof FORM_FIELD_SETTING_KEYS];

export const NAV_VISIBILITY_SETTING_KEYS = {
  calendar: "nav.calendar",
  creditCards: "nav.creditCards",
  categories: "nav.categories",
  budgets: "nav.budgets",
  goals: "nav.goals",
  reports: "nav.reports",
  notes: "nav.notes",
  subscriptions: "nav.subscriptions",
} as const;

export type NavVisibilityKey = keyof typeof NAV_VISIBILITY_SETTING_KEYS;

export const NAV_HREF_BY_VISIBILITY_KEY: Record<
  NavVisibilityKey,
  string
> = {
  calendar: "/calendar",
  creditCards: "/credit-cards",
  categories: "/categories",
  budgets: "/budgets",
  goals: "/goals",
  reports: "/reports",
  notes: "/notes",
  subscriptions: "/subscriptions",
};

export const PROMPT_SETTING_KEYS = {
  firstExpenseDismissed: "prompt.firstExpenseDismissed",
  quickPresetsOfferDismissed: "prompt.quickPresetsOfferDismissed",
  transfersOfferDismissed: "prompt.transfersOfferDismissed",
  creditCardsOfferDismissed: "prompt.creditCardsOfferDismissed",
  dashboardWalkthroughDismissed: "prompt.dashboardWalkthroughDismissed",
  accountsWalkthroughDismissed: "prompt.accountsWalkthroughDismissed",
  transactionsWalkthroughDismissed: "prompt.transactionsWalkthroughDismissed",
  calendarWalkthroughDismissed: "prompt.calendarWalkthroughDismissed",
  categoriesWalkthroughDismissed: "prompt.categoriesWalkthroughDismissed",
  budgetsWalkthroughDismissed: "prompt.budgetsWalkthroughDismissed",
  goalsWalkthroughDismissed: "prompt.goalsWalkthroughDismissed",
  notesWalkthroughDismissed: "prompt.notesWalkthroughDismissed",
  subscriptionsWalkthroughDismissed: "prompt.subscriptionsWalkthroughDismissed",
  creditCardsWalkthroughDismissed: "prompt.creditCardsWalkthroughDismissed",
  reportsWalkthroughDismissed: "prompt.reportsWalkthroughDismissed",
  settingsWalkthroughDismissed: "prompt.settingsWalkthroughDismissed",
  firstTransactionCelebrated: "prompt.firstTransactionCelebrated",
  firstBudgetCelebrated: "prompt.firstBudgetCelebrated",
  firstGoalCelebrated: "prompt.firstGoalCelebrated",
  firstScheduleCelebrated: "prompt.firstScheduleCelebrated",
  firstSubscriptionCelebrated: "prompt.firstSubscriptionCelebrated",
  accountFormWalkthroughDismissed: "prompt.accountFormWalkthroughDismissed",
  accountGroupSetupWalkthroughDismissed:
    "prompt.accountGroupSetupWalkthroughDismissed",
  accountTypeFormWalkthroughDismissed:
    "prompt.accountTypeFormWalkthroughDismissed",
  transactionFormWalkthroughDismissed:
    "prompt.transactionFormWalkthroughDismissed",
  scheduledTransactionsWalkthroughDismissed:
    "prompt.scheduledTransactionsWalkthroughDismissed",
  scheduledTransactionFormWalkthroughDismissed:
    "prompt.scheduledTransactionFormWalkthroughDismissed",
  budgetFormWalkthroughDismissed: "prompt.budgetFormWalkthroughDismissed",
  goalFormWalkthroughDismissed: "prompt.goalFormWalkthroughDismissed",
  categoryFormWalkthroughDismissed: "prompt.categoryFormWalkthroughDismissed",
  pocketFormWalkthroughDismissed: "prompt.pocketFormWalkthroughDismissed",
  presetFormWalkthroughDismissed: "prompt.presetFormWalkthroughDismissed",
  noteEditorWalkthroughDismissed: "prompt.noteEditorWalkthroughDismissed",
  customizeDashboardWalkthroughDismissed:
    "prompt.customizeDashboardWalkthroughDismissed",
  txFilterWalkthroughDismissed: "prompt.txFilterWalkthroughDismissed",
  dataImportWalkthroughDismissed: "prompt.dataImportWalkthroughDismissed",
  developerMessageSeen: "prompt.developerMessageSeen",
  inAppReview10MilestoneDismissed: "prompt.inAppReview10MilestoneDismissed",
  inAppReviewLastPromptedTimestamp: "prompt.inAppReviewLastPromptedTimestamp",
} as const;

export type PromptSettingKey = keyof typeof PROMPT_SETTING_KEYS;

export const ONBOARDING_SETUP_STRATEGY_KEY = "workspace.setupStrategy";
export const GUIDED_SETUP_STRATEGY = "guided";

export const USER_NICKNAME_SETTING_KEY = "user_nickname";
export const MAX_USER_NICKNAME_LENGTH = 40;

export const PRIVACY_POLICY_URL = "https://www.kaizenfinanceapp.com/privacy";
export const TERMS_URL = "https://www.kaizenfinanceapp.com/terms";
