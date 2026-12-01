const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function loadTs(relativePath, dependencies) {
  const filename = path.resolve(__dirname, relativePath);
  const source = fs.readFileSync(filename, "utf8");
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
    fileName: filename,
  }).outputText;

  const exports = {};
  const warnings = [];
  vm.runInNewContext(
    transpiled,
    {
      exports,
      console: {
        ...console,
        warn: (...args) => warnings.push(args),
      },
      setTimeout,
      clearTimeout,
      require: (name) => {
        assert.ok(name in dependencies, `Unexpected dependency: ${name}`);
        return dependencies[name];
      },
    },
    { filename },
  );
  return { exports, warnings };
}

function createQueueMock(initialIds = [], hooks = {}) {
  const queue = new Map(initialIds.map((id) => [id, { identifier: id }]));
  let listCalls = 0;
  const cancelled = [];
  const scheduled = [];

  const notifications = {
    SchedulableTriggerInputTypes: { DATE: "date", DAILY: "daily" },
    getAllScheduledNotificationsAsync: async () => {
      listCalls += 1;
      if (hooks.onList) await hooks.onList(listCalls);
      return Array.from(queue.values());
    },
    cancelScheduledNotificationAsync: async (id) => {
      if (hooks.onCancel) await hooks.onCancel(id);
      cancelled.push(id);
      queue.delete(id);
    },
    scheduleNotificationAsync: async (req) => {
      if (hooks.onSchedule) await hooks.onSchedule(req);
      scheduled.push(req);
      queue.set(req.identifier, req);
    },
  };

  return {
    queue,
    cancelled,
    scheduled,
    notifications,
    get listCalls() {
      return listCalls;
    },
    ids: () => Array.from(queue.keys()).sort(),
  };
}

const NOW = new Date(2026, 11, 1, 8, 0, 0, 0); // Dec 1, 2026 08:00

test("NW-F04 (Probe C): read failures preserve all existing reminders and return ok=false across all 4 domain schedulers", async () => {
  // 1. Credit card bills
  const ccMock = createQueueMock(["reminder-cc-card1_stmt1_1", "reminder-cc-card2_stmt2_3"]);
  const { exports: billMod } = loadTs("../services/schedule-bill-reminders.service.ts", {
    "react-native": { Platform: { OS: "android" } },
    "expo-notifications": ccMock.notifications,
    "@/modules/credit-cards": {
      getCreditCardMonitoring: () => {
        throw new Error("sqlite busy");
      },
    },
    "../constants/reminder-settings.constants": {
      NOTIFICATION_CHANNELS: { DUE_DATES: { id: "due-dates" } },
      NOTIFICATION_IDENTIFIERS: { CC_PREFIX: "reminder-cc-" },
    },
  });
  const billRes = await billMod.scheduleBillReminders(true, "09:00", [1, 3], NOW);
  assert.equal(billRes.ok, false);
  assert.equal(ccMock.cancelled.length, 0, "Read failure must cancel zero bill reminders");
  assert.deepEqual(ccMock.ids(), ["reminder-cc-card1_stmt1_1", "reminder-cc-card2_stmt2_3"]);

  // 2. Scheduled transactions
  const txMock = createQueueMock(["reminder-sched-tx-rent_1_1"]);
  const { exports: txMod } = loadTs("../services/schedule-tx-reminders.service.ts", {
    "react-native": { Platform: { OS: "android" } },
    "expo-notifications": txMock.notifications,
    "@/modules/scheduled-transactions": {
      getCalendarScheduleOccurrences: () => {
        throw new Error("schedule read failure");
      },
    },
    "../constants/reminder-settings.constants": {
      NOTIFICATION_CHANNELS: { DUE_DATES: { id: "due-dates" } },
      NOTIFICATION_IDENTIFIERS: { SCHED_TX_PREFIX: "reminder-sched-tx-" },
    },
  });
  const txRes = await txMod.scheduleTxReminders(true, "09:00", [1], NOW);
  assert.equal(txRes.ok, false);
  assert.equal(txMock.cancelled.length, 0);
  assert.deepEqual(txMock.ids(), ["reminder-sched-tx-rent_1_1"]);

  // 3. Savings goals
  const goalMock = createQueueMock(["reminder-goal-deadline-g1"]);
  const { exports: goalMod } = loadTs("../services/schedule-goal-reminders.service.ts", {
    "react-native": { Platform: { OS: "android" } },
    "expo-notifications": goalMock.notifications,
    "@/modules/goals": {
      getGoalsWithProgress: () => {
        throw new Error("goal read failure");
      },
    },
    "../constants/reminder-settings.constants": {
      NOTIFICATION_CHANNELS: { DUE_DATES: { id: "due-dates" } },
      NOTIFICATION_IDENTIFIERS: { GOAL_DEADLINE_PREFIX: "reminder-goal-deadline-" },
    },
  });
  const goalRes = await goalMod.scheduleGoalReminders(true, NOW);
  assert.equal(goalRes.ok, false);
  assert.equal(goalMock.cancelled.length, 0);
  assert.deepEqual(goalMock.ids(), ["reminder-goal-deadline-g1"]);

  // 4. Subscriptions
  const subMock = createQueueMock(["reminder-sub-netflix_1"]);
  const { exports: subMod } = loadTs("../../subscriptions/services/schedule-sub-reminders.service.ts", {
    "react-native": { Platform: { OS: "android" } },
    "expo-notifications": subMock.notifications,
    "@/utils/currency": { formatCurrency: String },
    "@/infrastructure/localization": {
      getLanguagePreference: () => "en",
      resolveSupportedLocale: () => "en",
    },
    "../repositories/subscriptions.repository": {
      listSubscriptions: () => {
        throw new Error("subscription read failure");
      },
    },
  });
  const subRes = await subMod.scheduleSubscriptionReminders(NOW);
  assert.equal(subRes.ok, false);
  assert.equal(subMock.cancelled.length, 0);
  assert.deepEqual(subMock.ids(), ["reminder-sub-netflix_1"]);
});

test("NW-F04: partial nth-schedule failure isolates error, preserves existing items, cancels deleted obligations, and recovers on retry", async () => {
  let failCard2 = true;
  const mock = createQueueMock(
    [
      "reminder-cc-card1_s1_1",
      "reminder-cc-card2_s2_1",
      "reminder-cc-deleted_s9_1", // obsolete deleted card statement
      "reminder-sub-keep_1",      // unrelated prefix must never be touched
    ],
    {
      onSchedule: async (req) => {
        if (req.identifier === "reminder-cc-card2_s2_1" && failCard2) {
          failCard2 = false;
          throw new Error("OS alarm limit reached");
        }
      },
    },
  );

  const { exports: billMod } = loadTs("../services/schedule-bill-reminders.service.ts", {
    "react-native": { Platform: { OS: "android" } },
    "expo-notifications": mock.notifications,
    "@/modules/credit-cards": {
      getCreditCardMonitoring: () => ({
        cards: [
          { accountId: "card1", accountName: "Card 1", statements: [{ id: "s1", dueOn: "2026-12-05", remainingAmountMinorUnits: 5000 }] },
          { accountId: "card2", accountName: "Card 2", statements: [{ id: "s2", dueOn: "2026-12-06", remainingAmountMinorUnits: 8000 }] },
          { accountId: "card3", accountName: "Card 3", statements: [{ id: "s3", dueOn: "2026-12-07", remainingAmountMinorUnits: 3000 }] },
        ],
      }),
    },
    "../constants/reminder-settings.constants": {
      NOTIFICATION_CHANNELS: { DUE_DATES: { id: "due-dates" } },
      NOTIFICATION_IDENTIFIERS: { CC_PREFIX: "reminder-cc-" },
    },
  });

  // Pass 1: card2 fails to schedule; card1 & card3 still schedule; deleted card IS cancelled; existing card2 is preserved
  const res1 = await billMod.scheduleBillReminders(true, "09:00", [1], NOW);
  assert.equal(res1.ok, false);
  assert.equal(res1.scheduledCount, 2);
  assert.equal(res1.cancelledCount, 1);
  assert.equal(res1.failedCount, 1);
  assert.deepEqual(mock.ids(), [
    "reminder-cc-card1_s1_1",
    "reminder-cc-card2_s2_1",
    "reminder-cc-card3_s3_1",
    "reminder-sub-keep_1",
  ]);

  // Pass 2 (retry): all 3 succeed, zero failures
  const res2 = await billMod.scheduleBillReminders(true, "09:00", [1], NOW);
  assert.equal(res2.ok, true);
  assert.equal(res2.scheduledCount, 3);
  assert.equal(res2.failedCount, 0);

  // Deliberate disable cancels all CC reminders while leaving unrelated prefixes intact
  const resOff = await billMod.scheduleBillReminders(false, "09:00", [1], NOW);
  assert.equal(resOff.ok, true);
  assert.equal(resOff.cancelledCount, 3);
  assert.deepEqual(mock.ids(), ["reminder-sub-keep_1"]);
});

test("NW-F04: list and cancel failures report ok=false truthfully without aborting remaining cancellations", async () => {
  // List failure
  const listFailMock = createQueueMock(["reminder-cc-c1_s1_1"], {
    onList: async () => {
      throw new Error("bridge list error");
    },
  });
  const { exports: billMod1 } = loadTs("../services/schedule-bill-reminders.service.ts", {
    "react-native": { Platform: { OS: "android" } },
    "expo-notifications": listFailMock.notifications,
    "@/modules/credit-cards": { getCreditCardMonitoring: () => ({ cards: [] }) },
    "../constants/reminder-settings.constants": {
      NOTIFICATION_CHANNELS: { DUE_DATES: { id: "due-dates" } },
      NOTIFICATION_IDENTIFIERS: { CC_PREFIX: "reminder-cc-" },
    },
  });
  const listRes = await billMod1.scheduleBillReminders(false, "09:00", [1], NOW);
  assert.equal(listRes.ok, false);
  assert.match(listRes.error, /bridge list error/);

  // Cancel failure on 1st obsolete item still cancels 2nd obsolete item
  const cancelFailMock = createQueueMock(["reminder-cc-old1_s1_1", "reminder-cc-old2_s2_1"], {
    onCancel: async (id) => {
      if (id === "reminder-cc-old1_s1_1") throw new Error("cancel failed");
    },
  });
  const { exports: billMod2 } = loadTs("../services/schedule-bill-reminders.service.ts", {
    "react-native": { Platform: { OS: "android" } },
    "expo-notifications": cancelFailMock.notifications,
    "@/modules/credit-cards": { getCreditCardMonitoring: () => ({ cards: [] }) },
    "../constants/reminder-settings.constants": {
      NOTIFICATION_CHANNELS: { DUE_DATES: { id: "due-dates" } },
      NOTIFICATION_IDENTIFIERS: { CC_PREFIX: "reminder-cc-" },
    },
  });
  const cancelRes = await billMod2.scheduleBillReminders(false, "09:00", [1], NOW);
  assert.equal(cancelRes.ok, false);
  assert.equal(cancelRes.cancelledCount, 1);
  assert.equal(cancelRes.failedCount, 1);
  assert.deepEqual(cancelFailMock.ids(), ["reminder-cc-old1_s1_1"]);
});

test("NW-F04: daily and monthly schedulers preserve existing alarm on schedule failure and cancel on disable", async () => {
  let rejectSchedule = true;
  const mock = createQueueMock(["daily-expense-reminder", "monthly-summary-reminder"], {
    onSchedule: async () => {
      if (rejectSchedule) throw new Error("exact alarm denied");
    },
  });

  const sharedDeps = {
    "react-native": { Platform: { OS: "android" } },
    "expo-notifications": mock.notifications,
    "../constants/reminder-settings.constants": {
      NOTIFICATION_CHANNELS: { REMINDERS: { id: "reminders" } },
      NOTIFICATION_IDENTIFIERS: {
        DAILY_REMINDER: "daily-expense-reminder",
        MONTHLY_SUMMARY: "monthly-summary-reminder",
      },
    },
  };

  const { exports: dailyMod } = loadTs("../services/schedule-daily-reminder.service.ts", sharedDeps);
  const { exports: monthlyMod } = loadTs("../services/schedule-monthly-summary.service.ts", sharedDeps);

  const dFail = await dailyMod.scheduleDailyReminder(true, "08:30");
  const mFail = await monthlyMod.scheduleMonthlySummary(true, "10:00", NOW);

  assert.equal(dFail.ok, false);
  assert.equal(mFail.ok, false);
  assert.equal(mock.cancelled.length, 0, "Enabled upsert failure must not pre-cancel existing daily/monthly alarm");
  assert.deepEqual(mock.ids(), ["daily-expense-reminder", "monthly-summary-reminder"]);

  // Deliberate disable cancels cleanly
  const dOff = await dailyMod.scheduleDailyReminder(false, "08:30");
  const mOff = await monthlyMod.scheduleMonthlySummary(false, "10:00", NOW);
  assert.equal(dOff.ok, true);
  assert.equal(mOff.ok, true);
  assert.deepEqual(mock.ids(), []);
});

test("NW-F04: coordinator fetches OS inventory once per pass, surfaces failed domains, and clears status on retry", async () => {
  let listCalls = 0;
  let billsOk = false;
  const statusEvents = [];
  const receivedSharedSnapshots = [];

  const { exports: syncMod } = loadTs("../services/sync-all-reminders.service.ts", {
    "react-native": { Platform: { OS: "android" } },
    "expo-notifications": {
      getAllScheduledNotificationsAsync: async () => {
        listCalls += 1;
        return [{ identifier: "reminder-cc-existing" }];
      },
    },
    "@/infrastructure/database/database-replacement": {
      subscribeToDatabaseReplacement: () => () => {},
    },
    "../repositories/reminder-settings.repository": {
      getReminderSettings: () => ({
        dailyReminderEnabled: true,
        dailyReminderTime: "20:00",
        monthlySummaryReminderEnabled: true,
        monthlySummaryReminderTime: "09:00",
        creditCardsReminderEnabled: true,
        creditCardsReminderTime: "09:00",
        creditCardsLeadDays: [1],
        creditLimitAlertsEnabled: true,
        scheduledTransactionsReminderEnabled: true,
        scheduledTransactionsReminderTime: "09:00",
        scheduledTransactionsLeadDays: [1],
        budgetThresholdAlertsEnabled: true,
        savingsGoalAlertsEnabled: true,
      }),
    },
    "./check-instant-alerts.service": {
      checkAndNotifyCreditLimit: async () => {},
      checkAndNotifyGoalMilestones: async () => {},
    },
    "./notification-channels.service": {
      ensureNotificationChannels: async () => {},
    },
    "./notification-permissions.service": {
      configureNotificationHandler: () => {},
      checkNotificationPermissions: async () => true,
    },
    "./schedule-daily-reminder.service": {
      scheduleDailyReminder: async () => ({ ok: true, scheduledCount: 1, cancelledCount: 0, failedCount: 0 }),
    },
    "./schedule-monthly-summary.service": {
      scheduleMonthlySummary: async () => ({ ok: true, scheduledCount: 1, cancelledCount: 0, failedCount: 0 }),
    },
    "./schedule-bill-reminders.service": {
      scheduleBillReminders: async (_e, _t, _l, _n, shared) => {
        receivedSharedSnapshots.push(Boolean(shared));
        return billsOk
          ? { ok: true, scheduledCount: 1, cancelledCount: 0, failedCount: 0 }
          : { ok: false, scheduledCount: 0, cancelledCount: 0, failedCount: 1, error: "bills read error" };
      },
    },
    "./schedule-tx-reminders.service": {
      scheduleTxReminders: async (_e, _t, _l, _n, shared) => {
        receivedSharedSnapshots.push(Boolean(shared));
        return { ok: true, scheduledCount: 1, cancelledCount: 0, failedCount: 0 };
      },
    },
    "./schedule-goal-reminders.service": {
      scheduleGoalReminders: async (_e, _n, shared) => {
        receivedSharedSnapshots.push(Boolean(shared));
        return { ok: true, scheduledCount: 1, cancelledCount: 0, failedCount: 0 };
      },
    },
    "@/modules/subscriptions": {
      scheduleSubscriptionReminders: async (_n, _t, _l, shared) => {
        receivedSharedSnapshots.push(Boolean(shared));
        return { ok: true, scheduledCount: 1, cancelledCount: 0, failedCount: 0 };
      },
    },
  });

  const unsub = syncMod.subscribeToReminderSyncStatus((status) => statusEvents.push(status));

  const res1 = await syncMod.syncAllReminders();
  assert.equal(listCalls, 1, "Coordinator must enumerate OS notifications once per full pass");
  assert.deepEqual(receivedSharedSnapshots, [true, true, true, true], "All 4 prefix schedulers receive shared inventory");
  assert.equal(res1.ok, false);
  assert.deepEqual(Array.from(res1.failedDomains), ["creditCards"]);
  assert.equal(syncMod.getLastReminderSyncStatus().ok, false);

  // Retry succeeds -> status clears truthfully
  billsOk = true;
  const res2 = await syncMod.syncAllReminders();
  assert.equal(listCalls, 2);
  assert.equal(res2.ok, true);
  assert.deepEqual(Array.from(res2.failedDomains), []);
  assert.equal(syncMod.getLastReminderSyncStatus().ok, true);
  assert.equal(statusEvents.length, 2);
  assert.equal(statusEvents[0].ok, false);
  assert.equal(statusEvents[1].ok, true);

  unsub();
});
