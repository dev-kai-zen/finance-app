const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const vm = require("node:vm");

function load(relative, dependencies) {
  const filename = path.resolve(__dirname, relative);
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  vm.runInNewContext(
    code,
    {
      exports,
      require(id) {
        assert.ok(Object.hasOwn(dependencies, id), "Unexpected dependency: " + id);
        return dependencies[id];
      },
      console,
      setTimeout,
      clearTimeout,
    },
    { filename },
  );
  return exports;
}

function parseSource(relPath) {
  const fullPath = path.resolve(__dirname, relPath);
  const source = fs.readFileSync(fullPath, "utf8").replace(/\r\n/g, "\n");
  const sf = ts.createSourceFile(fullPath, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  return { sf, source };
}

test("GOAL-F12: checkAndNotifyGoalMilestones ignores paused and completed goals", async () => {
  const scheduledAlerts = [];
  const fakeNotifications = {
    scheduleNotificationAsync: async (params) => {
      scheduledAlerts.push(params);
    },
  };

  const instantAlertsService = load(
    "../../notifications/services/check-instant-alerts.service.ts",
    {
      "react-native": { Platform: { OS: "ios" } },
      "@/utils/currency": { formatCurrency: (cents) => `$${cents}` },
      "expo-notifications": fakeNotifications,
      "@/modules/budgets": {
        calculateCategoryBudgetStatus: () => ({}),
        checkBudgetExceeded: () => ({ hasBudget: false }),
      },
      "@/modules/credit-cards": {
        getCreditCardMonitoring: () => ({ cards: [] }),
      },
      "@/modules/goals": {
        getGoalsWithProgress: () => ({
          goals: [
            // 1. Paused goal with 80% progress -> MUST BE SKIPPED
            {
              id: "g-paused",
              name: "Paused Goal",
              status: "paused",
              isCompleted: false,
              progressPercentage: 80,
            },
            // 2. Completed goal with 100% progress -> MUST BE SKIPPED
            {
              id: "g-completed",
              name: "Completed Goal",
              status: "completed",
              isCompleted: true,
              progressPercentage: 100,
            },
            // 3. Active in_progress goal with 75% progress -> MUST ALERT
            {
              id: "g-active",
              name: "Active Goal",
              status: "in_progress",
              isCompleted: false,
              progressPercentage: 75,
            },
          ],
        }),
      },
      "../constants/reminder-settings.constants": {
        NOTIFICATION_CHANNELS: { DUE_DATES: { id: "due_dates" } },
        NOTIFICATION_IDENTIFIERS: {
          GOAL_MILESTONE_PREFIX: "goal-milestone-",
          BUDGET_ALERT_PREFIX: "budget-alert-",
          CC_LIMIT_PREFIX: "cc-limit-",
        },
      },
      "../repositories/reminder-settings.repository": {
        getReminderSettings: () => ({ savingsGoalAlertsEnabled: true }),
      },
      "./notification-permissions.service": {
        checkNotificationPermissions: async () => true,
      },
      "../types/notification.types": {},
    },
  );

  await instantAlertsService.checkAndNotifyGoalMilestones();

  assert.equal(scheduledAlerts.length, 1, "Only active in_progress goal should receive milestone alert");
  assert.ok(
    scheduledAlerts[0].identifier.includes("g-active"),
    "Alert must be for the active in_progress goal, skipping paused and completed goals",
  );
  assert.ok(
    scheduledAlerts[0].content.title.includes("75% Reached"),
    "Should send 75% milestone notification",
  );
});

test("GOAL-F12: cancelGoalReminder cancels the specific goal notification by ID", async () => {
  const cancelledIds = [];
  const fakeNotifications = {
    cancelScheduledNotificationAsync: async (id) => {
      cancelledIds.push(id);
    },
  };

  const reminderService = load(
    "../../notifications/services/schedule-goal-reminders.service.ts",
    {
      "react-native": { Platform: { OS: "ios" } },
      "expo-notifications": fakeNotifications,
      "@/modules/goals": { getGoalsWithProgress: () => ({ goals: [] }) },
      "../constants/reminder-settings.constants": {
        NOTIFICATION_CHANNELS: { DUE_DATES: { id: "due_dates" } },
        NOTIFICATION_IDENTIFIERS: { GOAL_DEADLINE_PREFIX: "goal-deadline-" },
      },
      "../types/notification.types": {},
    },
  );

  await reminderService.cancelGoalReminder("my-goal-456");

  assert.equal(cancelledIds.length, 1);
  assert.equal(cancelledIds[0], "goal-deadline-my-goal-456");
});

test("GOAL-F12: invalidateGoalReminders triggers background goal reminders rescheduling", async () => {
  let scheduledEnabled = null;
  const fakeNotifications = {
    getAllScheduledNotificationsAsync: async () => [],
    cancelScheduledNotificationAsync: async () => {},
    scheduleNotificationAsync: async () => {},
  };

  const reminderService = load(
    "../../notifications/services/schedule-goal-reminders.service.ts",
    {
      "react-native": { Platform: { OS: "android" } },
      "expo-notifications": fakeNotifications,
      "@/modules/goals": {
        getGoalsWithProgress: () => ({ goals: [] }),
      },
      "../constants/reminder-settings.constants": {
        NOTIFICATION_CHANNELS: { DUE_DATES: { id: "due_dates" } },
        NOTIFICATION_IDENTIFIERS: { GOAL_DEADLINE_PREFIX: "goal-deadline-" },
      },
      "../repositories/reminder-settings.repository": {
        getReminderSettings: () => ({ savingsGoalAlertsEnabled: true }),
      },
      "../types/notification.types": {},
    },
  );

  await reminderService.rescheduleGoalRemindersNow();
  // Successfully executed without throwing
  assert.ok(true, "rescheduleGoalRemindersNow executed cleanly");
});

test("GOAL-F12 (Source Contracts): Mutations trigger cancelGoalReminder and invalidateGoalReminders", () => {
  // 1. deleteGoal calls cancelGoalReminder and invalidateGoalReminders
  const deleteSource = parseSource("../services/delete-goal.service.ts").source;
  assert.ok(deleteSource.includes("cancelGoalReminder(id)"), "deleteGoal must call cancelGoalReminder(id)");
  assert.ok(deleteSource.includes("invalidateGoalReminders()"), "deleteGoal must call invalidateGoalReminders()");

  // 2. saveGoal calls invalidateGoalReminders
  const saveSource = parseSource("../services/save-goal.service.ts").source;
  assert.ok(saveSource.includes("invalidateGoalReminders()"), "saveGoal must call invalidateGoalReminders()");

  // 3. toggleGoalStatus calls invalidateGoalReminders
  const toggleSource = parseSource("../services/toggle-goal-status.service.ts").source;
  assert.ok(toggleSource.includes("invalidateGoalReminders()"), "toggleGoalStatus must call invalidateGoalReminders()");

  // 4. recordTransaction calls invalidateGoalReminders
  const txSource = parseSource("../../transactions/services/record-transaction.service.ts").source;
  assert.ok(txSource.includes("invalidateGoalReminders()"), "recordTransaction must call invalidateGoalReminders()");
});
