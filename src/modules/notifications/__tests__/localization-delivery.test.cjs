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
    Intl,
  };

  vm.runInNewContext(outputText, context, { filename: fullPath });
  return mod.exports;
}

const fakeReact = {
  createElement(type, props, ...children) {
    return { type, props: props ?? {}, children: children.flat() };
  },
};

function collectTexts(node, bucket = []) {
  if (!node || typeof node !== "object") return bucket;
  if (typeof node.type === "function") {
    return collectTexts(node.type(node.props ?? {}), bucket);
  }
  if (node.props) {
    if (typeof node.props.text === "string") bucket.push(node.props.text);
    if (typeof node.props.accessibilityLabel === "string") {
      bucket.push(`A11Y:${node.props.accessibilityLabel}`);
    }
    if (node.props.children) {
      const list = Array.isArray(node.props.children)
        ? node.props.children
        : [node.props.children];
      list.forEach((child) => collectTexts(child, bucket));
    }
  }
  if (Array.isArray(node.children)) {
    node.children.forEach((child) => collectTexts(child, bucket));
  }
  return bucket;
}

function collectLeafEntries(obj, prefix = "") {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") {
      result[fullKey] = value;
    } else if (value && typeof value === "object") {
      Object.assign(result, collectLeafEntries(value, fullKey));
    }
  }
  return result;
}

function extractPlaceholders(str) {
  return [...str.matchAll(/%\{([^}]+)\}/g)].map((m) => m[1]).sort();
}

function createRealLocalization(initialPreference = "en", deviceLanguage = "en") {
  let storedPreference = initialPreference;
  const en = loadTs("../../../infrastructure/localization/translations/en.ts").en;
  const fil = loadTs("../../../infrastructure/localization/translations/fil.ts").fil;
  const es = loadTs("../../../infrastructure/localization/translations/es.ts").es;
  const constants = loadTs(
    "../../../infrastructure/localization/constants/localization.constants.ts",
  );
  const langPrefSvc = loadTs(
    "../../../infrastructure/localization/services/language-preference.service.ts",
    {
      "@/infrastructure/localization/constants/localization.constants": constants,
      "@/infrastructure/localization/repositories/language-preference.repository": {
        readLanguagePreferenceValue: () => storedPreference,
        writeLanguagePreferenceValue: (_key, value) => {
          storedPreference = value;
        },
      },
      "@/infrastructure/sync": {
        queueDebouncedQuickSync: () => {},
      },
    },
  );
  const translatorCache = loadTs(
    "../../../infrastructure/localization/utils/translator-cache.ts",
    {
      "@/infrastructure/localization/constants/localization.constants": constants,
      "@/infrastructure/localization/translations": {
        translations: { en, fil, es },
      },
    },
  );
  const bgLocalization = loadTs(
    "../../../infrastructure/localization/services/background-localization.service.ts",
    {
      "@/infrastructure/localization/constants/localization.constants": constants,
      "@/infrastructure/localization/services/language-preference.service": langPrefSvc,
      "@/infrastructure/localization/utils/translator-cache": translatorCache,
      "expo-localization": {
        getLocales: () => [{ languageCode: deviceLanguage }],
      },
    },
  );

  return {
    en,
    fil,
    es,
    setStoredPreference: (pref) => {
      storedPreference = pref;
    },
    api: {
      ...langPrefSvc,
      ...bgLocalization,
    },
  };
}

test("NW-F10: reminders and widgets translations have complete key and placeholder parity across en, fil, and es", () => {
  const { en, fil, es } = createRealLocalization();

  for (const namespace of ["reminders", "widgets"]) {
    const enEntries = collectLeafEntries(en[namespace], namespace);
    const filEntries = collectLeafEntries(fil[namespace], namespace);
    const esEntries = collectLeafEntries(es[namespace], namespace);

    assert.deepEqual(
      Object.keys(filEntries).sort(),
      Object.keys(enEntries).sort(),
      `${namespace}: fil keys must match en keys`,
    );
    assert.deepEqual(
      Object.keys(esEntries).sort(),
      Object.keys(enEntries).sort(),
      `${namespace}: es keys must match en keys`,
    );

    for (const [key, enVal] of Object.entries(enEntries)) {
      const filVal = filEntries[key];
      const esVal = esEntries[key];
      assert.ok(filVal.trim().length > 0, `${key} (fil) must be non-empty`);
      assert.ok(esVal.trim().length > 0, `${key} (es) must be non-empty`);
      assert.deepEqual(
        extractPlaceholders(filVal),
        extractPlaceholders(enVal),
        `${key} (fil) placeholders must match en`,
      );
      assert.deepEqual(
        extractPlaceholders(esVal),
        extractPlaceholders(enVal),
        `${key} (es) placeholders must match en`,
      );
    }
  }

  // Spot-check genuine localization (not English fallbacks)
  assert.notEqual(fil.reminders.settings.dailyTitle, en.reminders.settings.dailyTitle);
  assert.notEqual(es.reminders.settings.dailyTitle, en.reminders.settings.dailyTitle);
  assert.notEqual(fil.widgets.monthlyBudgetTitle, en.widgets.monthlyBudgetTitle);
  assert.notEqual(es.widgets.monthlyBudgetTitle, en.widgets.monthlyBudgetTitle);
});

test("NW-F10: notification channels, scheduled reminders, monthly summary month name, test notification, and instant alerts localize across en, fil, and es", async () => {
  const loc = createRealLocalization("fil");
  const constants = loadTs("../constants/reminder-settings.constants.ts");

  const channelsSet = [];
  const scheduled = [];
  const mockNotifications = {
    AndroidImportance: { HIGH: 4 },
    SchedulableTriggerInputTypes: {
      DAILY: "daily",
      DATE: "date",
      TIME_INTERVAL: "timeInterval",
    },
    setNotificationChannelAsync: async (id, config) => {
      channelsSet.push({ id, ...config });
    },
    scheduleNotificationAsync: async (req) => {
      scheduled.push(req);
    },
    cancelScheduledNotificationAsync: async () => {},
    getAllScheduledNotificationsAsync: async () => [],
  };

  const baseDeps = {
    "react-native": { Platform: { OS: "android" } },
    "expo-notifications": mockNotifications,
    "@/infrastructure/localization": loc.api,
    "../constants/reminder-settings.constants": constants,
  };

  const channelsSvc = loadTs("../services/notification-channels.service.ts", baseDeps);
  const dailySvc = loadTs("../services/schedule-daily-reminder.service.ts", baseDeps);
  const monthlySvc = loadTs("../services/schedule-monthly-summary.service.ts", baseDeps);
  const billSvc = loadTs("../services/schedule-bill-reminders.service.ts", {
    ...baseDeps,
    "@/modules/credit-cards": {
      getCreditCardMonitoring: () => ({
        cards: [
          {
            accountId: "cc-1",
            accountName: "Platinum Card",
            statements: [
              { id: "stmt-1", remainingAmountMinorUnits: 50000, dueOn: "2026-12-10" },
            ],
          },
        ],
      }),
    },
  });
  const txSvc = loadTs("../services/schedule-tx-reminders.service.ts", {
    ...baseDeps,
    "@/modules/scheduled-transactions": {
      getCalendarScheduleOccurrences: () => [
        {
          scheduleId: "sch-1",
          sequenceNumber: 1,
          scheduleName: "Rent",
          status: "upcoming",
          effectiveDueAt: new Date(2026, 11, 5, 0, 0, 0),
          nominalDueAt: new Date(2026, 11, 5, 0, 0, 0),
        },
      ],
    },
  });
  const goalSvc = loadTs("../services/schedule-goal-reminders.service.ts", {
    ...baseDeps,
    "@/modules/goals": {
      getGoalsWithProgress: () => ({
        goals: [
          {
            id: "g-1",
            name: "Emergency Fund",
            status: "in_progress",
            isCompleted: false,
            currentAmountMinorUnits: 50000,
            targetAmountMinorUnits: 100000,
            progressPercentage: 50,
            targetDate: new Date(2026, 11, 20, 0, 0, 0).toISOString(),
          },
        ],
      }),
    },
  });
  const testNotifSvc = loadTs("../services/send-test-notification.service.ts", {
    ...baseDeps,
    "./notification-channels.service": channelsSvc,
    "./notification-permissions.service": {
      checkNotificationPermissions: async () => true,
      configureNotificationHandler: () => {},
      requestNotificationPermissions: async () => true,
    },
  });
  const instantSvc = loadTs("../services/check-instant-alerts.service.ts", {
    ...baseDeps,
    "@/utils/currency": {
      formatCurrency: (minor, code) => `${code} ${(minor / 100).toFixed(2)}`,
    },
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
        categoryName: "Dining",
        periodLabel: "Disyembre 2026",
        periodKey: "2026-12",
        budgetId: "b-1",
      }),
    },
    "@/modules/credit-cards": {
      getCreditCardMonitoring: () => ({
        cards: [
          {
            accountId: "cc-1",
            accountName: "Platinum Card",
            utilizationPercent: 85,
          },
        ],
      }),
    },
    "@/modules/goals": {
      getGoalsWithProgress: () => ({
        goals: [
          {
            id: "g-1",
            name: "Emergency Fund",
            status: "in_progress",
            progressPercentage: 75,
          },
        ],
      }),
    },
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
  });

  const now = new Date(2026, 11, 1, 8, 0, 0); // Dec 1, 2026 08:00 -> Monthly summary reviews November

  // 1. Filipino ("fil")
  await channelsSvc.ensureNotificationChannels("fil");
  assert.equal(channelsSet[0].name, loc.fil.reminders.channels.remindersName);
  assert.equal(channelsSet[1].name, loc.fil.reminders.channels.dueDatesName);

  await dailySvc.scheduleDailyReminder(true, "20:00", "fil");
  await monthlySvc.scheduleMonthlySummary(true, "10:00", now, "fil");
  await billSvc.scheduleBillReminders(true, "09:00", [3], now, [], "fil");
  await txSvc.scheduleTxReminders(true, "09:00", [1], now, [], "fil");
  await goalSvc.scheduleGoalReminders(true, now, [], "fil");
  await testNotifSvc.sendTestNotification("fil");
  await instantSvc.checkAndNotifyBudgetThreshold({
    categoryId: "cat-1",
    occurredAt: now,
    locale: "fil",
  });
  await instantSvc.checkAndNotifyCreditLimit(undefined, "fil");
  await instantSvc.checkAndNotifyGoalMilestones("fil");

  const byTitle = (t) => scheduled.find((item) => item.content.title === t);
  assert.ok(byTitle(loc.fil.reminders.notifications.dailyTitle));
  const filMonthly = byTitle(loc.fil.reminders.notifications.monthlySummaryTitle);
  assert.ok(filMonthly);
  assert.match(filMonthly.content.body, /Nobyembre/);
  assert.ok(byTitle(loc.fil.reminders.notifications.creditCardBillTitle));
  assert.ok(byTitle(loc.fil.reminders.notifications.scheduledTxTitle));
  assert.ok(byTitle(loc.fil.reminders.notifications.goalDeadlineTitle));
  assert.ok(byTitle(loc.fil.reminders.notifications.testTitle));
  assert.ok(byTitle(loc.fil.reminders.notifications.budgetWarningTitle));
  assert.ok(byTitle(loc.fil.reminders.notifications.creditUtilizationWarningTitle));
  assert.ok(byTitle(loc.fil.reminders.notifications.goal75Title));

  // 2. Spanish ("es")
  scheduled.length = 0;
  channelsSet.length = 0;
  await channelsSvc.ensureNotificationChannels("es");
  assert.equal(channelsSet[0].name, loc.es.reminders.channels.remindersName);
  await monthlySvc.scheduleMonthlySummary(true, "10:00", now, "es");
  assert.equal(
    scheduled[0].content.title,
    loc.es.reminders.notifications.monthlySummaryTitle,
  );
  assert.match(scheduled[0].content.body, /Noviembre/);
  assert.doesNotMatch(scheduled[0].content.body, /November/);
});

test("NW-F10: all 8 Android launcher widgets localize visible copy and accessibility labels across en, fil, and es", () => {
  const loc = createRealLocalization("es");
  const widgetConstants = loadTs("../../widgets/constants/widget.constants.ts");
  const widgetDeps = {
    react: fakeReact,
    "react-native-android-widget": {
      FlexWidget: "FlexWidget",
      ImageWidget: "ImageWidget",
      TextWidget: "TextWidget",
    },
    "@/infrastructure/localization": loc.api,
    "../constants/widget.constants": widgetConstants,
    "../../../../assets/kaizen-finance-app-logo.png": "logo.png",
  };

  const lockedMod = loadTs("../../widgets/components/locked-pro-widget.tsx", widgetDeps);
  const unavailableMod = loadTs("../../widgets/components/unavailable-widget.tsx", widgetDeps);
  const financialDeps = {
    ...widgetDeps,
    "./locked-pro-widget": lockedMod,
    "./unavailable-widget": unavailableMod,
  };

  const { QuickExpenseWidget } = loadTs("../../widgets/components/quick-expense-widget.tsx", widgetDeps);
  const { QuickIncomeWidget } = loadTs("../../widgets/components/quick-income-widget.tsx", widgetDeps);
  const { QuickTransferWidget } = loadTs("../../widgets/components/quick-transfer-widget.tsx", widgetDeps);
  const { DualActionWidget } = loadTs("../../widgets/components/dual-action-widget.tsx", widgetDeps);
  const { TripleActionWidget } = loadTs("../../widgets/components/triple-action-widget.tsx", widgetDeps);
  const { NetWorthWidget } = loadTs("../../widgets/components/net-worth-widget.tsx", financialDeps);
  const { MonthlyCashflowWidget } = loadTs("../../widgets/components/monthly-cashflow-widget.tsx", financialDeps);
  const { MonthlyBudgetWidget } = loadTs("../../widgets/components/monthly-budget-widget.tsx", financialDeps);

  // Action widgets in Spanish & Filipino
  assert.ok(collectTexts(QuickExpenseWidget({ locale: "es" })).includes("Gasto"));
  assert.ok(collectTexts(QuickIncomeWidget({ locale: "fil" })).includes("Kita"));
  assert.ok(collectTexts(QuickTransferWidget({ locale: "es" })).includes("Transferir"));

  const dualFil = collectTexts(DualActionWidget({ locale: "fil" }));
  assert.ok(dualFil.includes("Gastos") && dualFil.includes("Kita"));
  assert.ok(dualFil.some((t) => t.startsWith("A11Y:Kaizen Mabilis")));

  const tripleEs = collectTexts(TripleActionWidget({ locale: "es" }));
  assert.ok(
    tripleEs.includes("Gasto") &&
      tripleEs.includes("Ingreso") &&
      tripleEs.includes("Transferir"),
  );

  // Financial widgets in live, cached, unavailable, and locked states in Filipino & Spanish
  const liveSnapshotEs = {
    ...widgetConstants.DEFAULT_WIDGET_SNAPSHOT,
    isPro: true,
    source: "live",
    locale: "es",
    monthLabel: "Diciembre 2026",
    netWorthFormatted: "₱250,000.00",
    totalAssetsFormatted: "₱250,000.00",
    totalLiabilitiesFormatted: "₱0.00",
    netWorthChangePercentage: null,
    inflowFormatted: "₱30,000.00",
    outflowFormatted: "₱10,000.00",
    netSavingsFormatted: "+₱20,000.00",
    netSavingsMinorUnits: 2000000,
    savingsRatePercentage: 67,
    hasActiveBudgets: true,
    isBudgetExceeded: false,
    budgetPercentage: 40,
    budgetTotalFormatted: "₱10,000.00",
    budgetSpentFormatted: "₱4,000.00",
    budgetRemainingFormatted: "₱6,000.00",
  };

  const nwEs = collectTexts(NetWorthWidget({ snapshot: liveSnapshotEs }));
  assert.ok(nwEs.includes("Patrimonio Neto"));
  assert.ok(nwEs.includes("Activos"));
  assert.ok(nwEs.includes("Pasivos"));
  assert.ok(nwEs.includes("Total"));

  const cfEs = collectTexts(
    MonthlyCashflowWidget({ snapshot: { ...liveSnapshotEs, source: "cached" } }),
  );
  assert.ok(cfEs.includes("Flujo de Caja"));
  assert.ok(cfEs.includes("Diciembre 2026 • En caché"));
  assert.ok(cfEs.includes("67% Ahorrado"));

  const budgetFil = collectTexts(
    MonthlyBudgetWidget({
      snapshot: { ...liveSnapshotEs, locale: "fil", monthLabel: "Disyembre 2026" },
    }),
  );
  assert.ok(budgetFil.includes("Buwanang Badyet"));
  assert.ok(budgetFil.includes("₱6,000.00 Natitira"));
  assert.ok(budgetFil.includes("40% Nagamit"));
  assert.ok(budgetFil.includes("Badyet") && budgetFil.includes("Nagastos"));

  const lockedFil = collectTexts(
    NetWorthWidget({
      snapshot: { ...widgetConstants.DEFAULT_WIDGET_SNAPSHOT, isPro: false, locale: "fil" },
    }),
  );
  assert.ok(lockedFil.includes(loc.fil.widgets.lockedCta));

  const unavailableEs = collectTexts(
    MonthlyCashflowWidget({
      snapshot: {
        ...widgetConstants.DEFAULT_WIDGET_SNAPSHOT,
        isPro: true,
        source: "unavailable",
        locale: "es",
      },
    }),
  );
  assert.ok(unavailableEs.includes(loc.es.widgets.unavailableTitle));
  assert.ok(unavailableEs.includes(loc.es.widgets.unavailableCta));
});

test("NW-F10: language preference changes trigger reminder re-sync and pinned widget repaints (data + action)", async () => {
  const loc = createRealLocalization("en");
  let reminderSyncCount = 0;
  let widgetAllSyncCount = 0;
  let reminderCleanup = null;
  let widgetCleanup = null;

  const reminderProcessor = loadTs("../components/notifications-reminder-processor.tsx", {
    react: {
      useEffect: (fn) => {
        reminderCleanup = fn();
      },
    },
    "react/jsx-runtime": { jsx: () => null, jsxs: () => null },
    "react-native": {
      Platform: { OS: "android" },
      AppState: { addEventListener: () => ({ remove: () => {} }) },
    },
    "expo-router": { useRouter: () => ({ push: () => {} }) },
    "expo-sqlite": { addDatabaseChangeListener: () => ({ remove: () => {} }) },
    "@/infrastructure/localization": loc.api,
    "@/modules/pro": {
      subscribeToProStatus: () => () => {},
    },
    "@/utils/schedule-after-interactions": {
      scheduleAfterInteractions: () => () => {},
    },
    "../services/sync-all-reminders.service": {
      getReminderDomainsForTable: () => null,
      invalidateReminderDomains: () => {},
      syncAllReminders: async () => {
        reminderSyncCount += 1;
      },
    },
    "../services/notification-navigation.service": {
      consumeInitialNotificationResponse: async () => false,
      subscribeToNotificationResponses: () => () => {},
    },
  });

  const widgetProcessor = loadTs("../../widgets/components/widget-sync-processor.tsx", {
    react: {
      useEffect: (fn) => {
        widgetCleanup = fn();
      },
      useRef: (initial) => ({ current: initial }),
    },
    "react-native": { Platform: { OS: "android" } },
    "expo-sqlite": { addDatabaseChangeListener: () => ({ remove: () => {} }) },
    "@/infrastructure/localization": loc.api,
    "@/utils/schedule-after-interactions": {
      scheduleAfterInteractions: () => () => {},
    },
    "@/modules/pro": {
      initializeProStatus: async () => {},
      subscribeToProStatus: () => () => {},
    },
    "@/modules/currencies": {
      subscribeToCurrencyPreferences: () => () => {},
    },
    "@/modules/settings": {
      subscribeToPrivacyModeSetting: () => () => {},
    },
    "../services/widget-snapshot.service": {
      updateDataWidgets: async () => {},
      updateAllWidgets: async () => {
        widgetAllSyncCount += 1;
      },
    },
  });

  reminderProcessor.NotificationsReminderProcessor();
  widgetProcessor.WidgetSyncProcessor();

  assert.equal(reminderSyncCount, 0);
  assert.equal(widgetAllSyncCount, 0);

  loc.api.setLanguagePreference("fil");
  assert.equal(reminderSyncCount, 1);
  assert.equal(widgetAllSyncCount, 1);
  assert.equal(loc.api.getEffectiveAppLocale(), "fil");

  // Unsubscribe cleanly on unmount
  reminderCleanup();
  widgetCleanup();
  loc.api.setLanguagePreference("es");
  assert.equal(reminderSyncCount, 1);
  assert.equal(widgetAllSyncCount, 1);

  // Verify updatePinnedActionWidgets repaints only pinned widgets in active locale ("es")
  const widgetConstants = loadTs("../../widgets/constants/widget.constants.ts");
  const updatedWidgetNames = [];
  const renderedLocales = [];

  const snapshotService = loadTs("../../widgets/services/widget-snapshot.service.tsx", {
    react: fakeReact,
    "react-native": { Platform: { OS: "android" } },
    "react-native-android-widget": {
      getWidgetInfo: async (name) =>
        name === widgetConstants.QUICK_EXPENSE_WIDGET_NAME ||
        name === widgetConstants.TRIPLE_ACTION_WIDGET_NAME
          ? [{ widgetId: 1 }]
          : [],
      requestWidgetUpdate: async ({ widgetName, renderWidget }) => {
        updatedWidgetNames.push(widgetName);
        const element = renderWidget();
        renderedLocales.push(element.props.locale);
      },
    },
    "@/infrastructure/database/client": { db: {} },
    "@/infrastructure/localization": loc.api,
    "@/modules/dashboard": { getDashboardSummary: () => ({}), getMonthlyCashflow: () => ({}) },
    "@/modules/budgets": { getBudgetsSummary: () => ({}) },
    "@/modules/currencies": { getCurrencyPreferences: () => ({ defaultCurrency: "PHP" }) },
    "@/modules/onboarding": { isSampleWorkspace: () => false },
    "@/modules/pro": { getCurrentProStatus: () => ({ isPro: true }) },
    "@/utils/currency": { DEFAULT_BASE_CURRENCY: "PHP", formatCurrency: () => "₱0.00" },
    "../constants/widget.constants": widgetConstants,
    "../repositories/widget-snapshot.repository": {
      readCachedWidgetSnapshotRaw: () => null,
      saveCachedWidgetSnapshotRaw: () => {},
    },
    "../components/dual-action-widget": { DualActionWidget: "DualActionWidget" },
    "../components/monthly-cashflow-widget": { MonthlyCashflowWidget: "MonthlyCashflowWidget" },
    "../components/net-worth-widget": { NetWorthWidget: "NetWorthWidget" },
    "../components/monthly-budget-widget": { MonthlyBudgetWidget: "MonthlyBudgetWidget" },
    "../components/quick-expense-widget": { QuickExpenseWidget: "QuickExpenseWidget" },
    "../components/quick-income-widget": { QuickIncomeWidget: "QuickIncomeWidget" },
    "../components/quick-transfer-widget": { QuickTransferWidget: "QuickTransferWidget" },
    "../components/triple-action-widget": { TripleActionWidget: "TripleActionWidget" },
  });

  await snapshotService.updatePinnedActionWidgets();
  assert.deepEqual(updatedWidgetNames, [
    widgetConstants.QUICK_EXPENSE_WIDGET_NAME,
    widgetConstants.TRIPLE_ACTION_WIDGET_NAME,
  ]);
  assert.deepEqual(renderedLocales, ["es", "es"]);
});
