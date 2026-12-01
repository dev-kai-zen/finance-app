const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const { I18n } = require("i18n-js");

function loadTs(relativePath, dependencies = {}) {
  const fullPath = path.resolve(__dirname, relativePath);
  const source = fs.readFileSync(fullPath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.React,
      esModuleInterop: true,
    },
    fileName: fullPath,
  });

  const mod = { exports: {} };
  const context = {
    module: mod,
    exports: mod.exports,
    require: (id) => {
      if (Object.hasOwn(dependencies, id)) {
        return dependencies[id];
      }
      if (id === "i18n-js") {
        return { I18n };
      }
      throw new Error(`Unexpected dependency "${id}" in ${relativePath}`);
    },
    console,
    setTimeout,
    clearTimeout,
    Date,
    Math,
    Number,
    Promise,
    Set,
    Map,
    Array,
    Object,
    JSON,
  };

  vm.runInNewContext(outputText, context, { filename: fullPath });
  return mod.exports;
}

const fakeReact = {
  createElement(type, props, ...children) {
    return { type, props: props ?? {}, children: children.flat() };
  },
};

function collectAllStrings(node, bucket = []) {
  if (!node || typeof node !== "object") return bucket;
  if (typeof node.type === "function") {
    return collectAllStrings(node.type(node.props ?? {}), bucket);
  }
  if (node.props) {
    if (typeof node.props.text === "string") bucket.push(node.props.text);
    if (typeof node.props.accessibilityLabel === "string") {
      bucket.push(`A11Y:${node.props.accessibilityLabel}`);
    }
  }
  if (Array.isArray(node.children)) {
    node.children.forEach((child) => collectAllStrings(child, bucket));
  }
  return bucket;
}

function createLocalizationMock() {
  const en = loadTs("../../../infrastructure/localization/translations/en.ts").en;
  const fil = loadTs("../../../infrastructure/localization/translations/fil.ts").fil;
  const es = loadTs("../../../infrastructure/localization/translations/es.ts").es;
  const i18nByLocale = new Map();
  return {
    getEffectiveAppLocale: () => "en",
    formatMonthYearForLocale: (d) => `December ${d.getFullYear()}`,
    translateForLocale: (locale = "en", key, options) => {
      if (!i18nByLocale.has(locale)) {
        const inst = new I18n({ en, fil, es });
        inst.defaultLocale = "en";
        inst.enableFallback = true;
        inst.locale = locale;
        i18nByLocale.set(locale, inst);
      }
      return i18nByLocale.get(locale).t(key, options);
    },
  };
}

test("Q-NW01: Stealth Mode masks financial widget amounts and accessibility labels, and privacy toggle triggers repaint", () => {
  const loc = createLocalizationMock();
  const constants = loadTs("../../widgets/constants/widget.constants.ts");
  const widgetDeps = {
    react: fakeReact,
    "react-native-android-widget": { FlexWidget: "FlexWidget", TextWidget: "TextWidget" },
    "@/infrastructure/localization": loc,
    "../constants/widget.constants": constants,
  };
  const lockedMod = loadTs("../../widgets/components/locked-pro-widget.tsx", widgetDeps);
  const unavailableMod = loadTs("../../widgets/components/unavailable-widget.tsx", widgetDeps);
  const finDeps = {
    ...widgetDeps,
    "./locked-pro-widget": lockedMod,
    "./unavailable-widget": unavailableMod,
  };
  const { NetWorthWidget } = loadTs("../../widgets/components/net-worth-widget.tsx", finDeps);
  const { MonthlyCashflowWidget } = loadTs("../../widgets/components/monthly-cashflow-widget.tsx", finDeps);
  const { MonthlyBudgetWidget } = loadTs("../../widgets/components/monthly-budget-widget.tsx", finDeps);

  const maskedSnapshot = {
    ...constants.DEFAULT_WIDGET_SNAPSHOT,
    isPro: true,
    source: "live",
    locale: "en",
    isPrivacyMasked: true,
    monthLabel: "December 2026",
    netWorthFormatted: "₱250,000.00",
    totalAssetsFormatted: "₱300,000.00",
    totalLiabilitiesFormatted: "₱50,000.00",
    netWorthChangePercentage: 8.2,
    inflowFormatted: "₱80,000.00",
    outflowFormatted: "₱20,000.00",
    netSavingsFormatted: "+₱60,000.00",
    netSavingsMinorUnits: 6000000,
    savingsRatePercentage: 75,
    hasActiveBudgets: true,
    isBudgetExceeded: false,
    budgetPercentage: 40,
    budgetTotalFormatted: "₱10,000.00",
    budgetSpentFormatted: "₱4,000.00",
    budgetRemainingFormatted: "₱6,000.00",
  };

  for (const tree of [
    NetWorthWidget({ snapshot: maskedSnapshot }),
    MonthlyCashflowWidget({ snapshot: maskedSnapshot }),
    MonthlyBudgetWidget({ snapshot: maskedSnapshot }),
  ]) {
    const strings = collectAllStrings(tree);
    assert.ok(strings.includes("••••••"), "Masked widget must display privacy dots");
    assert.ok(
      strings.every((s) => !s.includes("₱") && !s.includes("250,000") && !s.includes("60,000") && !s.includes("4,000")),
      `No financial amount may leak in text or accessibilityLabel: ${JSON.stringify(strings)}`,
    );
    assert.ok(
      strings.some((s) => s.startsWith("A11Y:") && s.includes("Stealth Mode")),
      "Accessibility label must announce Stealth Mode masking",
    );
  }

  // Verify WidgetSyncProcessor subscribes to privacy mode changes and repaints data widgets
  let privacyListener = null;
  let dataUpdates = 0;
  let cleanup = null;

  const processor = loadTs("../../widgets/components/widget-sync-processor.tsx", {
    react: {
      useEffect: (fn) => {
        cleanup = fn();
      },
      useRef: (init) => ({ current: init }),
    },
    "react-native": { Platform: { OS: "android" } },
    "expo-sqlite": { addDatabaseChangeListener: () => ({ remove: () => {} }) },
    "@/infrastructure/localization": { subscribeToLanguagePreference: () => () => {} },
    "@/utils/schedule-after-interactions": { scheduleAfterInteractions: () => () => {} },
    "@/modules/pro": {
      initializeProStatus: async () => {},
      subscribeToProStatus: () => () => {},
    },
    "@/modules/currencies": { subscribeToCurrencyPreferences: () => () => {} },
    "@/modules/settings": {
      subscribeToPrivacyModeSetting: (listener) => {
        privacyListener = listener;
        return () => {
          privacyListener = null;
        };
      },
    },
    "../services/widget-snapshot.service": {
      updateDataWidgets: async () => {
        dataUpdates += 1;
      },
      updateAllWidgets: async () => {},
    },
  });

  processor.WidgetSyncProcessor();
  assert.equal(typeof privacyListener, "function");
  privacyListener(true);
  assert.equal(dataUpdates, 1);
  cleanup();
  assert.equal(privacyListener, null);
});

test("Q-NW02: Pro entitlement gates Pro reminder domains and re-syncs when Pro status changes", async () => {
  let isPro = false;
  const calls = {
    daily: [],
    monthly: [],
    bills: [],
    tx: [],
    goals: [],
    creditLimit: 0,
    goalMilestones: 0,
  };

  const syncMod = loadTs("../services/sync-all-reminders.service.ts", {
    "react-native": { Platform: { OS: "android" } },
    "expo-notifications": { getAllScheduledNotificationsAsync: async () => [] },
    "@/infrastructure/database/database-replacement": {
      subscribeToDatabaseReplacement: () => () => {},
    },
    "@/infrastructure/localization": createLocalizationMock(),
    "@/modules/pro": {
      getCurrentProStatus: () => ({ isPro }),
    },
    "../repositories/reminder-settings.repository": {
      getReminderSettings: () => ({
        dailyReminderEnabled: true,
        dailyReminderTime: "20:00",
        monthlySummaryReminderEnabled: true,
        monthlySummaryReminderTime: "10:00",
        creditCardsReminderEnabled: true,
        creditCardsReminderTime: "09:00",
        creditCardsLeadDays: [0, 3],
        creditLimitAlertsEnabled: true,
        scheduledTransactionsReminderEnabled: true,
        scheduledTransactionsReminderTime: "09:00",
        scheduledTransactionsLeadDays: [0, 1],
        budgetThresholdAlertsEnabled: true,
        savingsGoalAlertsEnabled: true,
      }),
    },
    "./notification-channels.service": { ensureNotificationChannels: async () => {} },
    "./notification-permissions.service": {
      checkNotificationPermissions: async () => true,
      configureNotificationHandler: () => {},
    },
    "./schedule-daily-reminder.service": {
      scheduleDailyReminder: async (enabled) => {
        calls.daily.push(enabled);
        return { ok: true, scheduledCount: 1, cancelledCount: 0, failedCount: 0 };
      },
    },
    "./schedule-monthly-summary.service": {
      scheduleMonthlySummary: async (enabled) => {
        calls.monthly.push(enabled);
        return { ok: true, scheduledCount: 0, cancelledCount: 1, failedCount: 0 };
      },
    },
    "./schedule-bill-reminders.service": {
      scheduleBillReminders: async (enabled) => {
        calls.bills.push(enabled);
        return { ok: true, scheduledCount: 0, cancelledCount: 1, failedCount: 0 };
      },
    },
    "./schedule-tx-reminders.service": {
      scheduleTxReminders: async (enabled) => {
        calls.tx.push(enabled);
        return { ok: true, scheduledCount: 0, cancelledCount: 1, failedCount: 0 };
      },
    },
    "./schedule-goal-reminders.service": {
      scheduleGoalReminders: async (enabled) => {
        calls.goals.push(enabled);
        return { ok: true, scheduledCount: 0, cancelledCount: 1, failedCount: 0 };
      },
    },
    "@/modules/subscriptions": {
      scheduleSubscriptionReminders: async () => ({
        ok: true,
        scheduledCount: 0,
        cancelledCount: 0,
        failedCount: 0,
      }),
    },
    "./check-instant-alerts.service": {
      checkAndNotifyCreditLimit: async () => {
        calls.creditLimit += 1;
      },
      checkAndNotifyGoalMilestones: async () => {
        calls.goalMilestones += 1;
      },
    },
  });

  // Non-Pro: Daily stays enabled (free), all Pro domains receive enabled=false to cancel OS alarms, instant alerts skipped
  await syncMod.syncAllReminders();
  assert.deepEqual(calls.daily, [true]);
  assert.deepEqual(calls.monthly, [false]);
  assert.deepEqual(calls.bills, [false]);
  assert.deepEqual(calls.tx, [false]);
  assert.deepEqual(calls.goals, [false]);
  assert.equal(calls.creditLimit, 0);
  assert.equal(calls.goalMilestones, 0);

  // Upgrade to Pro: Pro domains receive enabled=true and instant alerts run
  isPro = true;
  await syncMod.syncAllReminders();
  assert.deepEqual(calls.monthly, [false, true]);
  assert.deepEqual(calls.bills, [false, true]);
  assert.deepEqual(calls.tx, [false, true]);
  assert.deepEqual(calls.goals, [false, true]);
  assert.equal(calls.creditLimit, 1);
  assert.equal(calls.goalMilestones, 1);
});

test("Q-NW04 & Risk 2: instant alerts clear dedup keys on DB replacement, gate on Pro, and route to due_dates channel on Android", async () => {
  let dbReplacementCb = null;
  let isPro = true;
  let channelEnsureCalls = 0;
  const scheduledRequests = [];
  const constants = loadTs("../constants/reminder-settings.constants.ts");

  const instantSvc = loadTs("../services/check-instant-alerts.service.ts", {
    "react-native": { Platform: { OS: "android" } },
    "expo-notifications": {
      scheduleNotificationAsync: async (req) => {
        scheduledRequests.push(req);
      },
    },
    "@/infrastructure/database/database-replacement": {
      subscribeToDatabaseReplacement: (cb) => {
        dbReplacementCb = cb;
        return () => {};
      },
    },
    "@/infrastructure/localization": createLocalizationMock(),
    "@/modules/pro": { getCurrentProStatus: () => ({ isPro }) },
    "@/utils/currency": { formatCurrency: (minor, code) => `${code} ${minor}` },
    "@/modules/budgets": {
      calculateCategoryBudgetStatus: () => ({}),
      checkBudgetExceeded: () => ({
        hasBudget: true,
        isEnabled: true,
        effectiveBudgetCents: 10000,
        newSpentCents: 8500,
        exceededByCents: 0,
        exceeds: false,
        notifyOnExceeded: true,
        budgetCurrencyCode: "PHP",
        categoryName: "Food",
        periodLabel: "December 2026",
        periodKey: "2026-12",
        budgetId: "b-1",
      }),
    },
    "@/modules/credit-cards": { getCreditCardMonitoring: () => ({ cards: [] }) },
    "@/modules/goals": { getGoalsWithProgress: () => ({ goals: [] }) },
    "../constants/reminder-settings.constants": constants,
    "../repositories/reminder-settings.repository": {
      getReminderSettings: () => ({
        budgetThresholdAlertsEnabled: true,
        creditLimitAlertsEnabled: true,
        savingsGoalAlertsEnabled: true,
      }),
    },
    "./notification-permissions.service": {
      checkNotificationPermissions: async () => true,
    },
    "./notification-channels.service": {
      ensureNotificationChannels: async () => {
        channelEnsureCalls += 1;
      },
    },
  });

  // First alert routes to due_dates channel on Android and ensures channels
  await instantSvc.checkAndNotifyBudgetThreshold({ categoryId: "cat-1" });
  assert.equal(scheduledRequests.length, 1);
  assert.equal(
    scheduledRequests[0].trigger?.channelId,
    constants.NOTIFICATION_CHANNELS.DUE_DATES.id,
  );
  assert.equal(channelEnsureCalls, 1);

  // Duplicate in same workspace is suppressed
  await instantSvc.checkAndNotifyBudgetThreshold({ categoryId: "cat-1" });
  assert.equal(scheduledRequests.length, 1);

  // Database replacement clears deliveredAlertKeys so restored workspace can notify cleanly
  assert.equal(typeof dbReplacementCb, "function");
  dbReplacementCb();
  await instantSvc.checkAndNotifyBudgetThreshold({ categoryId: "cat-1" });
  assert.equal(scheduledRequests.length, 2);

  // Non-Pro suppresses instant alert cleanly
  dbReplacementCb();
  isPro = false;
  await instantSvc.checkAndNotifyBudgetThreshold({ categoryId: "cat-1" });
  assert.equal(scheduledRequests.length, 2);
});

test("Risk 1: sendTestNotification configures handler and distinguishes sent, permission_denied, and failed", async () => {
  let handlerCalls = 0;
  let hasPermission = true;
  let shouldThrow = false;
  const constants = loadTs("../constants/reminder-settings.constants.ts");

  const testSvc = loadTs("../services/send-test-notification.service.ts", {
    "react-native": { Platform: { OS: "android" } },
    "expo-notifications": {
      SchedulableTriggerInputTypes: { TIME_INTERVAL: "timeInterval" },
      scheduleNotificationAsync: async () => {
        if (shouldThrow) throw new Error("OS scheduler rejected");
      },
    },
    "@/infrastructure/localization": createLocalizationMock(),
    "../constants/reminder-settings.constants": constants,
    "./notification-channels.service": { ensureNotificationChannels: async () => {} },
    "./notification-permissions.service": {
      configureNotificationHandler: () => {
        handlerCalls += 1;
      },
      checkNotificationPermissions: async () => hasPermission,
      requestNotificationPermissions: async () => hasPermission,
    },
  });

  assert.equal(await testSvc.sendTestNotification("en"), "sent");
  assert.equal(handlerCalls, 1);

  hasPermission = false;
  assert.equal(await testSvc.sendTestNotification("en"), "permission_denied");
  assert.equal(handlerCalls, 2);

  hasPermission = true;
  shouldThrow = true;
  assert.equal(await testSvc.sendTestNotification("en"), "failed");
  assert.equal(handlerCalls, 3);
});
