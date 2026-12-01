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

function createHarness(overrides = {}) {
  const attempts = [];
  const delivered = [];
  const warnings = [];

  const state = {
    os: "android",
    permission: true,
    settings: {
      budgetThresholdAlertsEnabled: true,
      creditLimitAlertsEnabled: true,
      savingsGoalAlertsEnabled: true,
    },
    budgetResult: {
      hasBudget: true,
      isEnabled: true,
      notifyOnExceeded: true,
      effectiveBudgetCents: 10000,
      newSpentCents: 12000,
      exceededByCents: 2000,
      exceeds: true,
      categoryName: "Food",
      periodLabel: "December 2026",
      budgetCurrencyCode: "PHP",
      budgetId: "b-food",
      periodKey: "b-food-2026-12",
    },
    cards: [
      { accountId: "card-1", accountName: "BPI Gold", utilizationPercent: 102 },
      { accountId: "card-2", accountName: "BDO Visa", utilizationPercent: 85 },
    ],
    goals: [
      { id: "g-1", name: "Emergency Fund", status: "in_progress", progressPercentage: 100 },
      { id: "g-2", name: "Vacation", status: "in_progress", progressPercentage: 75 },
      { id: "g-3", name: "Laptop", status: "in_progress", progressPercentage: 50 },
    ],
    onSchedule: async () => {},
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
    "@/utils/currency": {
      formatCurrency: (amount, code) => `${code} ${(amount / 100).toFixed(2)}`,
    },
    "expo-notifications": {
      scheduleNotificationAsync: async (req) => {
        attempts.push(req);
        await state.onSchedule(req, attempts.length);
        delivered.push(req);
      },
    },
    "@/modules/budgets": {
      calculateCategoryBudgetStatus: () => ({}),
      checkBudgetExceeded: () => state.budgetResult,
    },
    "@/modules/credit-cards": {
      getCreditCardMonitoring: () => ({ cards: state.cards }),
    },
    "@/modules/goals": {
      getGoalsWithProgress: () => ({ goals: state.goals }),
    },
    "../constants/reminder-settings.constants": {
      NOTIFICATION_CHANNELS: { DUE_DATES: { id: "due-dates" } },
      NOTIFICATION_IDENTIFIERS: {
        BUDGET_ALERT_PREFIX: "budget-",
        CC_LIMIT_PREFIX: "cc-limit-",
        GOAL_MILESTONE_PREFIX: "goal-milestone-",
      },
    },
    "../repositories/reminder-settings.repository": {
      getReminderSettings: () => state.settings,
    },
    "./notification-permissions.service": {
      checkNotificationPermissions: async () => state.permission,
    },
  };

  const source = fs.readFileSync(
    path.resolve(__dirname, "../services/check-instant-alerts.service.ts"),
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
    attempts,
    delivered,
    warnings,
    ...exports,
  };
}

test("NW-F03: budget 100% and 80% alerts remain retryable after native scheduling rejection", async () => {
  let failBudget100 = true;
  let failBudget80 = true;
  const h = createHarness({
    onSchedule: async (req) => {
      if (req.identifier.startsWith("budget-100-") && failBudget100) {
        failBudget100 = false;
        throw new Error("transient native failure (100%)");
      }
      if (req.identifier.startsWith("budget-80-") && failBudget80) {
        failBudget80 = false;
        throw new Error("transient native failure (80%)");
      }
    },
  });

  // 100% alert: attempt 1 rejects -> attempt 2 succeeds -> attempt 3 suppressed
  await h.checkAndNotifyBudgetThreshold({ categoryId: "food", occurredAt: new Date(2026, 11, 1) });
  assert.equal(h.attempts.length, 1);
  assert.equal(h.delivered.length, 0);

  await h.checkAndNotifyBudgetThreshold({ categoryId: "food", occurredAt: new Date(2026, 11, 1) });
  assert.equal(h.attempts.length, 2, "Failed 100% budget alert must retry on next call");
  assert.equal(h.delivered.length, 1);

  await h.checkAndNotifyBudgetThreshold({ categoryId: "food", occurredAt: new Date(2026, 11, 1) });
  assert.equal(h.attempts.length, 2, "Succeeded 100% budget alert must stay suppressed");

  // 80% alert: attempt 1 rejects -> attempt 2 succeeds -> attempt 3 suppressed
  h.state.budgetResult = {
    ...h.state.budgetResult,
    newSpentCents: 8500,
    exceededByCents: 0,
    exceeds: false,
  };
  await h.checkAndNotifyBudgetThreshold({ categoryId: "food", occurredAt: new Date(2026, 11, 1) });
  assert.equal(h.attempts.length, 3);
  assert.equal(h.delivered.length, 1);

  await h.checkAndNotifyBudgetThreshold({ categoryId: "food", occurredAt: new Date(2026, 11, 1) });
  assert.equal(h.attempts.length, 4, "Failed 80% budget alert must retry on next call");
  assert.equal(h.delivered.length, 2);

  await h.checkAndNotifyBudgetThreshold({ categoryId: "food", occurredAt: new Date(2026, 11, 1) });
  assert.equal(h.attempts.length, 4, "Succeeded 80% budget alert must stay suppressed");
});

test("NW-F03: goal milestone failure retries on next call and does not abort sibling goals", async () => {
  let failGoal1 = true;
  const h = createHarness({
    onSchedule: async (req) => {
      if (req.identifier === "goal-milestone-100-g-1" && failGoal1) {
        failGoal1 = false;
        throw new Error("transient goal scheduling failure");
      }
    },
  });

  // Pass 1: g-1 rejects, but g-2 (75%) and g-3 (50%) must still deliver
  await h.checkAndNotifyGoalMilestones();
  assert.deepEqual(
    h.delivered.map((d) => d.identifier),
    ["goal-milestone-75-g-2", "goal-milestone-50-g-3"],
  );

  // Pass 2: g-1 retries and succeeds; g-2 and g-3 stay suppressed
  await h.checkAndNotifyGoalMilestones();
  assert.deepEqual(
    h.delivered.map((d) => d.identifier),
    ["goal-milestone-75-g-2", "goal-milestone-50-g-3", "goal-milestone-100-g-1"],
  );

  // Pass 3: all three stay suppressed
  const countBefore = h.attempts.length;
  await h.checkAndNotifyGoalMilestones();
  assert.equal(h.attempts.length, countBefore);
});

test("NW-F03: credit limit failure retries on next call and does not abort sibling cards", async () => {
  let failCard1 = true;
  const h = createHarness({
    onSchedule: async (req) => {
      if (req.identifier === "cc-limit-100-card-1" && failCard1) {
        failCard1 = false;
        throw new Error("transient card scheduling failure");
      }
    },
  });

  // Pass 1: card-1 fails, card-2 still delivers
  await h.checkAndNotifyCreditLimit();
  assert.deepEqual(
    h.delivered.map((d) => d.identifier),
    ["cc-limit-80-card-2"],
  );

  // Pass 2: card-1 retries and delivers; card-2 stays suppressed
  await h.checkAndNotifyCreditLimit();
  assert.deepEqual(
    h.delivered.map((d) => d.identifier),
    ["cc-limit-80-card-2", "cc-limit-100-card-1"],
  );
});

test("NW-F03: concurrent identical requests suppress duplicates while in flight across budget, card, and goal alerts", async () => {
  const budgetGate = createDeferred();
  const budgetEntered = createDeferred();
  const cardGate = createDeferred();
  const cardEntered = createDeferred();
  const goalGate = createDeferred();
  const goalEntered = createDeferred();

  const h = createHarness({
    cards: [{ accountId: "card-1", accountName: "BPI Gold", utilizationPercent: 100 }],
    goals: [{ id: "g-1", name: "Emergency Fund", status: "in_progress", progressPercentage: 100 }],
    onSchedule: async (req) => {
      if (req.identifier.startsWith("budget-")) {
        budgetEntered.resolve();
        await budgetGate.promise;
      } else if (req.identifier.startsWith("cc-limit-")) {
        cardEntered.resolve();
        await cardGate.promise;
      } else if (req.identifier.startsWith("goal-milestone-")) {
        goalEntered.resolve();
        await goalGate.promise;
      }
    },
  });

  // Budget concurrent overlap
  const b1 = h.checkAndNotifyBudgetThreshold({ categoryId: "food", occurredAt: new Date(2026, 11, 1) });
  await budgetEntered.promise;
  const b2 = h.checkAndNotifyBudgetThreshold({ categoryId: "food", occurredAt: new Date(2026, 11, 1) });
  budgetGate.resolve();
  await Promise.all([b1, b2]);

  // Credit limit concurrent overlap
  const c1 = h.checkAndNotifyCreditLimit();
  await cardEntered.promise;
  const c2 = h.checkAndNotifyCreditLimit();
  cardGate.resolve();
  await Promise.all([c1, c2]);

  // Goal milestone concurrent overlap
  const g1 = h.checkAndNotifyGoalMilestones();
  await goalEntered.promise;
  const g2 = h.checkAndNotifyGoalMilestones();
  goalGate.resolve();
  await Promise.all([g1, g2]);

  assert.equal(h.attempts.length, 3, "Each concurrent pair must produce exactly 1 native scheduling attempt");
  assert.equal(h.delivered.length, 3);
});

test("NW-F03: concurrent request suppressed during failing attempt does not block subsequent retry", async () => {
  const gate = createDeferred();
  const entered = createDeferred();
  let shouldReject = true;

  const h = createHarness({
    onSchedule: async () => {
      if (shouldReject) {
        shouldReject = false;
        entered.resolve();
        await gate.promise;
        throw new Error("rejected while in flight");
      }
    },
  });

  const p1 = h.checkAndNotifyBudgetThreshold({ categoryId: "food", occurredAt: new Date(2026, 11, 1) });
  await entered.promise;

  // Concurrent call while p1 is in flight is suppressed without spawning a second call
  const p2 = h.checkAndNotifyBudgetThreshold({ categoryId: "food", occurredAt: new Date(2026, 11, 1) });

  gate.resolve();
  await Promise.all([p1, p2]);

  assert.equal(h.attempts.length, 1);
  assert.equal(h.delivered.length, 0);

  // Next call after rejection retries cleanly and succeeds
  await h.checkAndNotifyBudgetThreshold({ categoryId: "food", occurredAt: new Date(2026, 11, 1) });
  assert.equal(h.attempts.length, 2);
  assert.equal(h.delivered.length, 1);
});
