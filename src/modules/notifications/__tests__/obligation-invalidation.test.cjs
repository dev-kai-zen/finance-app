const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function loadTsModule(relativePath, dependencies, extraGlobals = {}) {
  const filename = path.resolve(__dirname, relativePath);
  const source = fs.readFileSync(filename, "utf8");
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
    fileName: filename,
  }).outputText;

  const exports = {};
  vm.runInNewContext(
    transpiled,
    {
      exports,
      console,
      setTimeout,
      clearTimeout,
      ...extraGlobals,
      require: (name) => {
        assert.ok(name in dependencies, `Unexpected dependency: ${name}`);
        return dependencies[name];
      },
    },
    { filename },
  );
  return exports;
}

function makeSettings(overrides = {}) {
  return {
    dailyReminderEnabled: true,
    dailyReminderTime: "20:00",
    monthlySummaryReminderEnabled: true,
    monthlySummaryReminderTime: "09:00",
    creditCardsReminderEnabled: true,
    creditCardsReminderTime: "09:00",
    creditCardsLeadDays: [1, 3],
    creditLimitAlertsEnabled: true,
    scheduledTransactionsReminderEnabled: true,
    scheduledTransactionsReminderTime: "09:00",
    scheduledTransactionsLeadDays: [1],
    budgetThresholdAlertsEnabled: true,
    savingsGoalAlertsEnabled: true,
    ...overrides,
  };
}

function createCoordinatorHarness() {
  const replacementListeners = new Set();
  const calls = {
    getSettings: 0,
    daily: 0,
    monthly: 0,
    creditCards: 0,
    scheduledTransactions: 0,
    goals: 0,
    subscriptions: 0,
    creditLimit: 0,
    goalMilestones: 0,
  };

  const state = {
    os: "android",
    permission: true,
    dbSettings: makeSettings(),
  };

  const mod = loadTsModule("../services/sync-all-reminders.service.ts", {
    "react-native": {
      Platform: {
        get OS() {
          return state.os;
        },
      },
    },
    "expo-notifications": {
      getAllScheduledNotificationsAsync: async () => [],
    },
    "@/infrastructure/database/database-replacement": {
      subscribeToDatabaseReplacement: (listener) => {
        replacementListeners.add(listener);
        return () => replacementListeners.delete(listener);
      },
    },
    "../repositories/reminder-settings.repository": {
      getReminderSettings: () => {
        calls.getSettings += 1;
        return { ...state.dbSettings };
      },
    },
    "./check-instant-alerts.service": {
      checkAndNotifyCreditLimit: async () => {
        calls.creditLimit += 1;
      },
      checkAndNotifyGoalMilestones: async () => {
        calls.goalMilestones += 1;
      },
    },
    "./notification-channels.service": {
      ensureNotificationChannels: async () => {},
    },
    "./notification-permissions.service": {
      configureNotificationHandler: () => {},
      checkNotificationPermissions: async () => state.permission,
    },
    "./schedule-bill-reminders.service": {
      scheduleBillReminders: async () => {
        calls.creditCards += 1;
      },
    },
    "./schedule-daily-reminder.service": {
      scheduleDailyReminder: async () => {
        calls.daily += 1;
      },
    },
    "./schedule-goal-reminders.service": {
      scheduleGoalReminders: async () => {
        calls.goals += 1;
      },
    },
    "./schedule-monthly-summary.service": {
      scheduleMonthlySummary: async () => {
        calls.monthly += 1;
      },
    },
    "./schedule-tx-reminders.service": {
      scheduleTxReminders: async () => {
        calls.scheduledTransactions += 1;
      },
    },
    "@/modules/subscriptions": {
      scheduleSubscriptionReminders: async () => {
        calls.subscriptions += 1;
      },
    },
  });

  return {
    state,
    calls,
    ...mod,
    announceDatabaseReplacement: () => {
      replacementListeners.forEach((listener) => listener());
    },
  };
}

test("NW-F02: domain-scoped sync rebuilds only the requested obligation domain(s)", async () => {
  const h = createCoordinatorHarness();

  await h.syncReminderDomains(["subscriptions"]);
  assert.equal(h.calls.subscriptions, 1);
  assert.equal(h.calls.getSettings, 0, "Subscriptions-only sync skips unnecessary settings read");
  assert.equal(h.calls.daily, 0);
  assert.equal(h.calls.monthly, 0);
  assert.equal(h.calls.creditCards, 0);
  assert.equal(h.calls.scheduledTransactions, 0);
  assert.equal(h.calls.goals, 0);
  assert.equal(h.calls.creditLimit, 0);
  assert.equal(h.calls.goalMilestones, 0);

  await h.syncReminderDomains(["scheduledTransactions"]);
  assert.equal(h.calls.scheduledTransactions, 1);
  assert.equal(h.calls.getSettings, 1);
  assert.equal(h.calls.creditCards, 0);
  assert.equal(h.calls.goals, 0);
  assert.equal(h.calls.daily, 0);

  await h.syncReminderDomains(["creditCards", "goals"]);
  assert.equal(h.calls.creditCards, 1);
  assert.equal(h.calls.goals, 1);
  assert.equal(h.calls.daily, 0);
  assert.equal(h.calls.monthly, 0);
});

test("NW-F02: burst invalidation across multiple obligation tables coalesces into one deferred rebuild", async () => {
  const h = createCoordinatorHarness();

  for (let i = 0; i < 25; i += 1) {
    h.invalidateReminderDomains(["creditCards", "goals"], 25);
    h.invalidateReminderDomains(["subscriptions"], 25);
  }

  // Nothing should execute synchronously before the debounce elapses
  assert.equal(h.calls.creditCards, 0);
  assert.equal(h.calls.goals, 0);
  assert.equal(h.calls.subscriptions, 0);

  await new Promise((resolve) => setTimeout(resolve, 75));

  assert.equal(h.calls.creditCards, 1, "50 burst invalidations coalesce to 1 creditCards pass");
  assert.equal(h.calls.goals, 1, "50 burst invalidations coalesce to 1 goals pass");
  assert.equal(h.calls.subscriptions, 1, "50 burst invalidations coalesce to 1 subscriptions pass");
  assert.equal(h.calls.daily, 0, "Unrelated daily reminder is untouched");
  assert.equal(h.calls.monthly, 0, "Unrelated monthly reminder is untouched");
  assert.equal(h.calls.scheduledTransactions, 0, "Unrelated schedule reminder is untouched");
});

test("NW-F02: database replacement cancels pending debounced invalidation timer", async () => {
  const h = createCoordinatorHarness();

  h.invalidateReminderDomains(["subscriptions", "scheduledTransactions"], 25);
  h.announceDatabaseReplacement();

  await new Promise((resolve) => setTimeout(resolve, 65));

  assert.equal(h.calls.subscriptions, 0, "Stale pre-replacement timer must not run");
  assert.equal(h.calls.scheduledTransactions, 0, "Stale pre-replacement timer must not run");
});

test("NW-F02: syncAllReminders absorbs pending debounced invalidation without duplicate pass", async () => {
  const h = createCoordinatorHarness();

  h.invalidateReminderDomains(["subscriptions"], 25);
  await h.syncAllReminders();

  await new Promise((resolve) => setTimeout(resolve, 65));

  assert.equal(h.calls.subscriptions, 1, "Debounced subscription rebuild was absorbed by syncAllReminders");
  assert.equal(h.calls.daily, 1);
  assert.equal(h.calls.creditCards, 1);
  assert.equal(h.calls.scheduledTransactions, 1);
  assert.equal(h.calls.goals, 1);
});

test("NW-F02: SQLite table-to-domain mapping covers obligation tables and excludes settings/non-obligation tables", () => {
  const h = createCoordinatorHarness();
  const domainsOf = (table) => {
    const result = h.getReminderDomainsForTable(table);
    return result ? Array.from(result) : null;
  };

  assert.deepEqual(domainsOf("transaction_schedules"), ["scheduledTransactions"]);
  assert.deepEqual(domainsOf("transaction_schedule_occurrences"), ["scheduledTransactions"]);
  assert.deepEqual(domainsOf("transaction_schedule_postings"), ["scheduledTransactions"]);
  assert.deepEqual(domainsOf("subscriptions"), ["subscriptions"]);
  assert.deepEqual(domainsOf("subscription_payments"), ["subscriptions"]);
  assert.deepEqual(domainsOf("credit_card_statements"), ["creditCards"]);
  assert.deepEqual(domainsOf("credit_card_details"), ["creditCards"]);
  assert.deepEqual(domainsOf("goals"), ["goals"]);
  assert.deepEqual(domainsOf("goal_accounts"), ["goals"]);
  assert.deepEqual(domainsOf("goal_pockets"), ["goals"]);
  assert.deepEqual(domainsOf("transactions"), ["creditCards", "goals"]);
  assert.deepEqual(domainsOf("accounts"), ["creditCards", "goals"]);
  assert.deepEqual(domainsOf("pockets"), ["creditCards", "goals"]);

  // Self-invalidation / non-obligation tables must be ignored
  assert.equal(domainsOf("settings"), null);
  assert.equal(domainsOf("sync_operations"), null);
  assert.equal(domainsOf("notes"), null);
  assert.equal(domainsOf("categories"), null);
  assert.equal(domainsOf("labels"), null);
});

test("NW-F02: NotificationsReminderProcessor wires addDatabaseChangeListener to domain invalidation and cleans up", () => {
  let effectCleanup = null;
  let dbListener = null;
  let dbRemoved = false;
  const invalidated = [];

  const processorMod = loadTsModule("../components/notifications-reminder-processor.tsx", {
    react: {
      useEffect: (fn) => {
        effectCleanup = fn();
      },
    },
    "react/jsx-runtime": { jsx: () => null, jsxs: () => null },
    "react-native": {
      Platform: { OS: "android" },
      AppState: {
        addEventListener: () => ({ remove: () => {} }),
      },
    },
    "expo-router": {
      useRouter: () => ({ push: () => {} }),
    },
    "expo-sqlite": {
      addDatabaseChangeListener: (listener) => {
        dbListener = listener;
        return {
          remove: () => {
            dbRemoved = true;
          },
        };
      },
    },
    "@/infrastructure/localization": {
      subscribeToLanguagePreference: () => () => {},
    },
    "@/modules/pro": {
      subscribeToProStatus: () => () => {},
    },
    "@/utils/schedule-after-interactions": {
      scheduleAfterInteractions: () => () => {},
    },
    "../services/sync-all-reminders.service": {
      getReminderDomainsForTable: (table) =>
        table === "subscriptions"
          ? ["subscriptions"]
          : table === "transaction_schedules"
            ? ["scheduledTransactions"]
            : null,
      invalidateReminderDomains: (domains) => invalidated.push(domains),
      syncAllReminders: async () => {},
    },
    "../services/notification-navigation.service": {
      consumeInitialNotificationResponse: async () => false,
      subscribeToNotificationResponses: () => () => {},
    },
  });

  processorMod.NotificationsReminderProcessor();
  assert.ok(dbListener, "Processor must register a SQLite change listener");

  dbListener({ tableName: "settings" });
  assert.equal(invalidated.length, 0, "settings changes must be ignored");

  dbListener({ tableName: "subscriptions" });
  dbListener({ tableName: "transaction_schedules" });
  assert.deepEqual(invalidated, [["subscriptions"], ["scheduledTransactions"]]);

  effectCleanup();
  assert.equal(dbRemoved, true, "Processor unmount must remove SQLite change listener");
});

test("NW-F02: prompt cancellation helpers remove only matching schedule or subscription identifiers", async () => {
  const cancelledTx = [];
  const txMod = loadTsModule("../services/schedule-tx-reminders.service.ts", {
    "react-native": { Platform: { OS: "android" } },
    "expo-notifications": {
      getAllScheduledNotificationsAsync: async () => [
        { identifier: "reminder-sched-tx-sched-1_1_1" },
        { identifier: "reminder-sched-tx-sched-1_1_0" },
        { identifier: "reminder-sched-tx-sched-10_1_1" },
        { identifier: "reminder-sub-sub-1_1" },
      ],
      cancelScheduledNotificationAsync: async (id) => cancelledTx.push(id),
      scheduleNotificationAsync: async () => {},
      SchedulableTriggerInputTypes: { DATE: "date" },
    },
    "@/modules/scheduled-transactions": {
      getCalendarScheduleOccurrences: () => [],
    },
    "../constants/reminder-settings.constants": {
      NOTIFICATION_CHANNELS: { DUE_DATES: { id: "due-dates" } },
      NOTIFICATION_IDENTIFIERS: { SCHED_TX_PREFIX: "reminder-sched-tx-" },
    },
  });

  await txMod.cancelScheduledTransactionReminders("sched-1");
  assert.deepEqual(cancelledTx, [
    "reminder-sched-tx-sched-1_1_1",
    "reminder-sched-tx-sched-1_1_0",
  ]);

  const cancelledSubs = [];
  const subMod = loadTsModule("../../subscriptions/services/schedule-sub-reminders.service.ts", {
    "react-native": { Platform: { OS: "android" } },
    "expo-notifications": {
      getAllScheduledNotificationsAsync: async () => [
        { identifier: "reminder-sub-sub-1_3" },
        { identifier: "reminder-sub-sub-1_1" },
        { identifier: "reminder-sub-sub-10_1" },
        { identifier: "reminder-cc-acc-1_stmt-1_1" },
      ],
      cancelScheduledNotificationAsync: async (id) => cancelledSubs.push(id),
      scheduleNotificationAsync: async () => {},
      SchedulableTriggerInputTypes: { DATE: "date" },
    },
    "@/utils/currency": { formatCurrency: String },
    "@/infrastructure/localization": {
      getLanguagePreference: () => "en",
      resolveSupportedLocale: () => "en",
    },
    "../repositories/subscriptions.repository": {
      listSubscriptions: () => [],
    },
  });

  await subMod.cancelSubscriptionReminders("sub-1");
  assert.deepEqual(cancelledSubs, [
    "reminder-sub-sub-1_3",
    "reminder-sub-sub-1_1",
  ]);
});

test("NW-F02: recordTransaction transfer branch invalidates credit card & goal reminders and checks goal milestones", async () => {
  const invalidated = [];
  let milestoneChecks = 0;

  const recordTxMod = loadTsModule("../../transactions/services/record-transaction.service.ts", {
    "@/infrastructure/database/client": {
      db: { transaction: (fn) => fn({}) },
    },
    "../repositories/transaction-presets.repository": {
      findTransactionPresetById: () => null,
      updateTransactionPresetRecord: () => {},
    },
    "./create-transaction.service": {
      createTransactionInContext: () => ({ id: "tx-1", accountId: "acc-1", categoryId: "cat-1", occurredAt: new Date() }),
    },
    "./create-transfer.service": {
      createTransferInContext: () => ({
        outLeg: { id: "tx-out" },
        inLeg: { id: "tx-in" },
      }),
    },
    "./save-transaction-preset.service": {
      saveTransactionPresetInContext: () => {},
    },
    "./transaction-attachments.service": {
      applyAttachmentChangesInContext: () => [],
      discardPreparedAttachmentChanges: async () => {},
      finalizeRemovedAttachmentFiles: () => {},
      prepareAttachmentChanges: async () => ({ added: [], removedIds: [] }),
      triggerTransactionAttachmentSync: () => {},
    },
    "@/modules/notifications": {
      checkAndNotifyBudgetThreshold: async () => {},
      checkAndNotifyCreditLimit: async () => {},
      checkAndNotifyGoalMilestones: async () => {
        milestoneChecks += 1;
      },
      invalidateGoalReminders: () => invalidated.push(["goals-legacy"]),
      invalidateReminderDomains: (domains) => invalidated.push(Array.from(domains)),
    },
    "@/infrastructure/telemetry": {
      logTelemetryEvent: () => {},
    },
  });

  await recordTxMod.recordTransaction({
    kind: "transfer",
    input: {
      fromAccountId: "checking",
      toAccountId: "credit-card-or-goal-account",
      amountMinorUnits: 50000,
      occurredAt: new Date(),
    },
  });

  assert.equal(milestoneChecks, 1, "Transfer must check goal milestones post-commit");
  assert.deepEqual(invalidated, [["creditCards", "goals"]]);
});

test("NW-F02 (Service Contracts): scheduled transaction and subscription write services invalidate reminders post-commit", () => {
  const read = (rel) => fs.readFileSync(path.resolve(__dirname, rel), "utf8");

  const saveSched = read("../../scheduled-transactions/services/save-scheduled-transaction.service.ts");
  assert.ok(saveSched.includes('invalidateReminderDomains(["scheduledTransactions"])'));

  const manageSched = read("../../scheduled-transactions/services/manage-scheduled-transaction.service.ts");
  assert.ok(manageSched.includes("cancelScheduledTransactionReminders(id)"));
  assert.ok(manageSched.includes('invalidateReminderDomains(["scheduledTransactions"])'));

  const advancePost = read("../../scheduled-transactions/services/advance-post-schedule.service.ts");
  assert.ok(advancePost.includes('invalidateReminderDomains(["scheduledTransactions", "creditCards", "goals"])'));

  const processDue = read("../../scheduled-transactions/services/process-due-schedules.service.ts");
  assert.ok(processDue.includes("invalidateReminderDomains("));

  const saveSub = read("../../subscriptions/services/save-subscription.service.ts");
  assert.ok(saveSub.includes("cancelSubscriptionReminders(result)"));
  assert.ok(saveSub.includes('invalidateReminderDomains(["subscriptions", "scheduledTransactions"])'));

  const toggleSub = read("../../subscriptions/services/toggle-subscription-status.service.ts");
  assert.ok(toggleSub.includes("cancelSubscriptionReminders(subscriptionId)"));
  assert.ok(toggleSub.includes('invalidateReminderDomains(["subscriptions", "scheduledTransactions"])'));

  const deleteSub = read("../../subscriptions/services/delete-subscription.service.ts");
  assert.ok(deleteSub.includes("cancelSubscriptionReminders(subscriptionId)"));
  assert.ok(deleteSub.includes('invalidateReminderDomains(["subscriptions", "scheduledTransactions"])'));

  const paySub = read("../../subscriptions/services/record-subscription-payment.service.ts");
  assert.ok(paySub.includes("invalidateReminderDomains(["));
});
