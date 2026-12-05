import { common } from "./common";
import { navigation, brand, privacy } from "./app-shell";
import {
  accounts,
  accountsWalkthrough,
  accountFormWalkthrough,
  accountGroupSetupWalkthrough,
  accountTypeFormWalkthrough,
  pocketFormWalkthrough,
} from "./accounts";
import {
  transactions,
  transactionForm,
  transactionsWalkthrough,
  transactionFormWalkthrough,
  presetFormWalkthrough,
  txFilterWalkthrough,
} from "./transactions";
import {
  categories,
  categoriesWalkthrough,
  categoryFormWalkthrough,
} from "./categories";
import { labels } from "./labels";
import { hexColors } from "./hex-colors";
import { dataImport, dataImportWalkthrough } from "./data-import";
import { search } from "./search";
import {
  dashboard,
  customizeDashboardWalkthrough,
  netWorthInspect,
} from "./dashboard";
import { calendar, calendarWalkthrough } from "./calendar";
import {
  budgets,
  budgetsWalkthrough,
  budgetFormWalkthrough,
  budgetCongratulations,
} from "./budgets";
import {
  goals,
  goalsWalkthrough,
  goalFormWalkthrough,
  goalCongratulations,
} from "./goals";
import {
  subscriptions,
  subscriptionsWalkthrough,
  subscriptionCongratulations,
} from "./subscriptions";
import {
  scheduledTransactions,
  scheduledTransactionsWalkthrough,
  scheduleFormWalkthrough,
  scheduleCongratulations,
} from "./scheduled-transactions";
import {
  noteEditorWalkthrough,
  notesAttachments,
  notesDates,
  notesEditor,
  notesRow,
  notesScreen,
  notesSort,
  notesViewer,
  notesWalkthrough,
} from "./notes";
import { creditCardMonitoring, creditCardsWalkthrough } from "./credit-cards";
import { reports, reportsWalkthrough } from "./reports";
import { settings, settingsWalkthrough, themePicker, resetData } from "./settings";
import { language } from "./language";
import { currency } from "./currency";
import {
  localBackup,
  googleDriveBackup,
  backupSchedule,
  scheduledBackup,
  sync,
  quickSync,
} from "./backup";
import { onboarding } from "./onboarding";
import { security } from "./security";
import {
  developerMessage,
  supportDevelopment,
  inAppReview,
  appUpdates,
  feedbackHandoff,
} from "./app-info";
import { versionHistory } from "./version-history";
import { pro } from "./pro";
import { chatWithKai } from "./chat-with-kai";
import { reminders } from "./reminders";
import { widgets, widgetGallery } from "./widgets";
import { monitor } from "./monitor";
import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const fil = {
  categories,
  labels,
  hexColors,
  dataImport,
  privacy,
  common,
  accounts,
  search,
  navigation,
  brand,
  sync,
  scheduledBackup,
  quickSync,
  settings,
  currency,
  backupSchedule,
  localBackup,
  googleDriveBackup,
  language,
  scheduledTransactions,
  themePicker,
  subscriptions,
  versionHistory,
  developerMessage,
  supportDevelopment,
  inAppReview,
  feedbackHandoff,
  onboarding,
  transactionForm,
  dashboard,
  calendar,
  accountsWalkthrough,
  accountFormWalkthrough,
  accountGroupSetupWalkthrough,
  accountTypeFormWalkthrough,
  transactionFormWalkthrough,
  scheduledTransactionsWalkthrough,
  scheduleCongratulations,
  scheduleFormWalkthrough,
  categoryFormWalkthrough,
  pocketFormWalkthrough,
  presetFormWalkthrough,
  noteEditorWalkthrough,
  customizeDashboardWalkthrough,
  txFilterWalkthrough,
  dataImportWalkthrough,
  budgetFormWalkthrough,
  goalFormWalkthrough,
  transactionsWalkthrough,
  calendarWalkthrough,
  categoriesWalkthrough,
  budgets,
  budgetCongratulations,
  budgetsWalkthrough,
  goalCongratulations,
  goals,
  goalsWalkthrough,
  subscriptionCongratulations,
  subscriptionsWalkthrough,
  notesScreen,
  notesSort,
  notesRow,
  notesDates,
  notesEditor,
  notesAttachments,
  notesViewer,
  notesWalkthrough,
  creditCardsWalkthrough,
  creditCardMonitoring,
  reportsWalkthrough,
  settingsWalkthrough,
  resetData,
  security,
  pro,
  transactions,
  chatWithKai,
  widgetGallery,
  appUpdates,
  netWorthInspect,
  reports,
  reminders,
  widgets,
  monitor,
} satisfies TranslationCatalogShape<TranslationCatalog>;
