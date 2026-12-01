const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function createDeferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function makeSettings(overrides = {}) {
  return {
    dailyReminderEnabled: false,
    dailyReminderTime: "20:00",
    monthlySummaryReminderEnabled: false,
    monthlySummaryReminderTime: "09:00",
    creditCardsReminderEnabled: false,
    creditCardsReminderTime: "09:00",
    creditCardsLeadDays: [1],
    creditLimitAlertsEnabled: false,
    scheduledTransactionsReminderEnabled: false,
    scheduledTransactionsReminderTime: "09:00",
    scheduledTransactionsLeadDays: [1],
    budgetThresholdAlertsEnabled: false,
    savingsGoalAlertsEnabled: false,
    ...overrides,
  };
}

function createHarness(overrides = {}) {
  const replacementListeners = new Set();
  const warnings = [];
  const calls = {
    configure: 0,
    channels: 0,
    permissions: 0,
    getSettings: 0,
    daily: [],
    monthly: [],
    bills: [],
    tx: [],
    goals: [],
    subscriptions: [],
    creditLimit: 0,
    goalMilestones: 0,
  };

  const state = {
    os: "android",
    permission: true,
    dbSettings: makeSettings(),
    onEnsureChannels: async () => {},
    onCheckPermissions: async () => state.permission,
    onScheduleDaily: async () => {},
    ...overrides,
  };

  const exports = {};
  const dependencies = {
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
      ensureNotificationChannels: async () => {
        calls.channels += 1;
        await state.onEnsureChannels(calls.channels);
      },
    },
    "./notification-permissions.service": {
      configureNotificationHandler: () => {
        calls.configure += 1;
      },
      checkNotificationPermissions: async () => {
        calls.permissions += 1;
        return state.onCheckPermissions(calls.permissions);
      },
    },
    "./schedule-bill-reminders.service": {
      scheduleBillReminders: async (enabled, time, leadDays, now) => {
        calls.bills.push({ enabled, time, leadDays: [...leadDays], now });
      },
    },
    "./schedule-daily-reminder.service": {
      scheduleDailyReminder: async (enabled, time) => {
        calls.daily.push({ enabled, time });
        await state.onScheduleDaily(calls.daily.length, { enabled, time });
      },
    },
    "./schedule-goal-reminders.service": {
      scheduleGoalReminders: async (enabled, now) => {
        calls.goals.push({ enabled, now });
      },
    },
    "./schedule-monthly-summary.service": {
      scheduleMonthlySummary: async (enabled, time, now) => {
        calls.monthly.push({ enabled, time, now });
      },
    },
    "./schedule-tx-reminders.service": {
      scheduleTxReminders: async (enabled, time, leadDays, now) => {
        calls.tx.push({ enabled, time, leadDays: [...leadDays], now });
      },
    },
    "@/modules/subscriptions": {
      scheduleSubscriptionReminders: async (now) => {
        calls.subscriptions.push(now);
      },
    },
  };

  const source = fs.readFileSync(
    path.resolve(__dirname, "../services/sync-all-reminders.service.ts"),
    "utf8",
  );
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;

  vm.runInNewContext(transpiled, {
    exports,
    console: {
      ...console,
      warn: (...args) => warnings.push(args),
    },
    require: (name) => {
      assert.ok(name in dependencies, `Unexpected dependency: ${name}`);
      return dependencies[name];
    },
  });

  return {
    state,
    calls,
    warnings,
    syncAllReminders: exports.syncAllReminders,
    invalidateReminderSync: exports.invalidateReminderSync,
    announceDatabaseReplacement: () => {
      replacementListeners.forEach((listener) => listener());
    },
  };
}

test("NW-F01: coalesces a later toggle while sync is in progress so final choice wins", async () => {
  const pass1Gate = createDeferred();
  const pass1Entered = createDeferred();
  const h = createHarness({
    onScheduleDaily: async (callNumber) => {
      if (callNumber === 1) {
        pass1Entered.resolve();
        await pass1Gate.promise;
      }
    },
  });

  const p1 = h.syncAllReminders(makeSettings({ dailyReminderEnabled: true, dailyReminderTime: "20:00" }));
  await pass1Entered.promise;

  // User flips daily reminder back OFF while pass 1 is still awaiting native bridge
  const p2 = h.syncAllReminders(makeSettings({ dailyReminderEnabled: false, dailyReminderTime: "20:00" }));

  // Pass 2 must not start concurrently before pass 1 finishes
  assert.equal(h.calls.daily.length, 1);

  pass1Gate.resolve();
  await Promise.all([p1, p2]);

  assert.deepEqual(h.calls.daily, [
    { enabled: true, time: "20:00" },
    { enabled: false, time: "20:00" },
  ]);
});

test("NW-F01: rapid multi-setting burst collapses into exactly one coalesced follow-up pass", async () => {
  const pass1Gate = createDeferred();
  const pass1Entered = createDeferred();
  const h = createHarness({
    onScheduleDaily: async (callNumber) => {
      if (callNumber === 1) {
        pass1Entered.resolve();
        await pass1Gate.promise;
      }
    },
  });

  const p1 = h.syncAllReminders(
    makeSettings({
      dailyReminderEnabled: true,
      dailyReminderTime: "20:00",
      creditCardsReminderEnabled: true,
      creditCardsLeadDays: [1],
    }),
  );
  await pass1Entered.promise;

  // 4 rapid edits while pass 1 is in flight
  const p2 = h.syncAllReminders(
    makeSettings({
      dailyReminderEnabled: true,
      dailyReminderTime: "08:30",
      creditCardsReminderEnabled: true,
      creditCardsLeadDays: [1],
    }),
  );
  const p3 = h.syncAllReminders(
    makeSettings({
      dailyReminderEnabled: true,
      dailyReminderTime: "08:30",
      creditCardsReminderEnabled: true,
      creditCardsLeadDays: [1, 3],
    }),
  );
  const p4 = h.syncAllReminders(
    makeSettings({
      dailyReminderEnabled: true,
      dailyReminderTime: "08:30",
      creditCardsReminderEnabled: true,
      creditCardsLeadDays: [1, 3, 7],
    }),
  );
  const p5 = h.syncAllReminders(
    makeSettings({
      dailyReminderEnabled: false,
      dailyReminderTime: "07:15",
      creditCardsReminderEnabled: true,
      creditCardsLeadDays: [1, 3, 7],
    }),
  );

  pass1Gate.resolve();
  await Promise.all([p1, p2, p3, p4, p5]);

  assert.equal(h.calls.daily.length, 2, "Should run initial pass + 1 coalesced pass only");
  assert.deepEqual(h.calls.daily[1], { enabled: false, time: "07:15" });
  assert.deepEqual(h.calls.bills[1].leadDays, [1, 3, 7]);
});

test("NW-F01: overlapping resume sync without providedSettings re-reads latest persisted DB settings", async () => {
  const pass1Gate = createDeferred();
  const pass1Entered = createDeferred();
  const h = createHarness({
    dbSettings: makeSettings({ dailyReminderEnabled: true, dailyReminderTime: "19:00" }),
    onScheduleDaily: async (callNumber) => {
      if (callNumber === 1) {
        pass1Entered.resolve();
        await pass1Gate.promise;
      }
    },
  });

  // Initial/resume sync reads old DB state
  const p1 = h.syncAllReminders();
  await pass1Entered.promise;

  // DB updates and a fresh no-arg sync arrives while pass 1 is still active
  h.state.dbSettings = makeSettings({ dailyReminderEnabled: false, dailyReminderTime: "09:30" });
  const p2 = h.syncAllReminders();

  pass1Gate.resolve();
  await Promise.all([p1, p2]);

  assert.equal(h.calls.getSettings, 2);
  assert.deepEqual(h.calls.daily, [
    { enabled: true, time: "19:00" },
    { enabled: false, time: "09:30" },
  ]);
});

test("NW-F01: failure in active pass still drains pending update and does not wedge future syncs", async () => {
  const pass1Gate = createDeferred();
  const pass1Entered = createDeferred();
  const h = createHarness({
    onEnsureChannels: async (callNumber) => {
      if (callNumber === 1) {
        pass1Entered.resolve();
        await pass1Gate.promise;
        throw new Error("native channel failure");
      }
    },
  });

  const p1 = h.syncAllReminders(makeSettings({ dailyReminderEnabled: true, dailyReminderTime: "20:00" }));
  await pass1Entered.promise;

  const p2 = h.syncAllReminders(makeSettings({ dailyReminderEnabled: false, dailyReminderTime: "21:00" }));

  pass1Gate.resolve();
  await Promise.all([p1, p2]);

  assert.equal(h.warnings.length, 1);
  assert.deepEqual(h.calls.daily, [{ enabled: false, time: "21:00" }]);

  // Subsequent sync after completion works cleanly
  await h.syncAllReminders(makeSettings({ dailyReminderEnabled: true, dailyReminderTime: "06:45" }));
  assert.deepEqual(h.calls.daily, [
    { enabled: false, time: "21:00" },
    { enabled: true, time: "06:45" },
  ]);
});

test("NW-F01: database replacement aborts stale in-flight setup and discards pre-replacement pending snapshot", async () => {
  const channelGate = createDeferred();
  const channelEntered = createDeferred();
  const h = createHarness({
    dbSettings: makeSettings({ dailyReminderEnabled: true, dailyReminderTime: "08:00" }),
    onEnsureChannels: async (callNumber) => {
      if (callNumber === 1) {
        channelEntered.resolve();
        await channelGate.promise;
      }
    },
  });

  const p1 = h.syncAllReminders(makeSettings({ dailyReminderEnabled: true, dailyReminderTime: "08:00" }));
  await channelEntered.promise;

  // Queue a stale Workspace A update before replacement
  const pStale = h.syncAllReminders(makeSettings({ dailyReminderEnabled: true, dailyReminderTime: "08:15" }));

  // Database replacement fires (Workspace A -> Workspace B)
  h.state.dbSettings = makeSettings({ dailyReminderEnabled: false, dailyReminderTime: "22:00" });
  h.announceDatabaseReplacement();

  channelGate.resolve();
  await Promise.all([p1, pStale]);

  // Neither Workspace A pass nor pre-replacement pending snapshot should have scheduled
  assert.equal(h.calls.daily.length, 0);

  // Remounted processor syncs Workspace B cleanly
  await h.syncAllReminders();
  assert.deepEqual(h.calls.daily, [{ enabled: false, time: "22:00" }]);
});

test("NW-F01: database replacement while schedulers are running still drains post-replacement sync for new workspace", async () => {
  const pass1Gate = createDeferred();
  const pass1Entered = createDeferred();
  const h = createHarness({
    dbSettings: makeSettings({ dailyReminderEnabled: true, dailyReminderTime: "08:00" }),
    onScheduleDaily: async (callNumber) => {
      if (callNumber === 1) {
        pass1Entered.resolve();
        await pass1Gate.promise;
      }
    },
  });

  const p1 = h.syncAllReminders();
  await pass1Entered.promise;

  // Database replaces to Workspace B, then remounted processor triggers syncAllReminders()
  h.state.dbSettings = makeSettings({ dailyReminderEnabled: false, dailyReminderTime: "23:00" });
  h.announceDatabaseReplacement();
  const pWorkspaceB = h.syncAllReminders();

  pass1Gate.resolve();
  await Promise.all([p1, pWorkspaceB]);

  assert.deepEqual(h.calls.daily, [
    { enabled: true, time: "08:00" },
    { enabled: false, time: "23:00" },
  ]);
});

test("NW-F01: web platform remains a safe no-op", async () => {
  const h = createHarness({ os: "web" });
  await h.syncAllReminders(makeSettings({ dailyReminderEnabled: true }));
  assert.equal(h.calls.configure, 0);
  assert.equal(h.calls.daily.length, 0);
});
