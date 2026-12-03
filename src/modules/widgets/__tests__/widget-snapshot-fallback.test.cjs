const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const { loadTranslations } = require("../../../../scripts/load-translation-module.cjs");

function loadTsx(relativePath, dependencies) {
  const filename = path.resolve(__dirname, relativePath);
  const source = fs.readFileSync(filename, "utf8");
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      jsx: ts.JsxEmit.React,
    },
    fileName: filename,
  }).outputText;

  const exports = {};
  vm.runInNewContext(
    transpiled,
    {
      exports,
      console,
      require: (name) => {
        assert.ok(name in dependencies, `Unexpected dependency: ${name}`);
        return dependencies[name];
      },
    },
    { filename },
  );
  return exports;
}

const fakeReact = {
  default: {
    createElement: (type, props, ...children) => ({
      type,
      props: {
        ...(props || {}),
        children: children.length === 1 ? children[0] : children,
      },
    }),
  },
  createElement: (type, props, ...children) => ({
    type,
    props: {
      ...(props || {}),
      children: children.length === 1 ? children[0] : children,
    },
  }),
};

const NOW_MS = new Date(2026, 11, 1, 12, 0, 0, 0).getTime();

function makeValidCachedSnapshot(overrides = {}) {
  return {
    monthLabel: "December 2026",
    inflowMinorUnits: 22000,
    inflowFormatted: "₱220.00",
    outflowMinorUnits: 11000,
    outflowFormatted: "₱110.00",
    netSavingsMinorUnits: 11000,
    netSavingsFormatted: "+₱110.00",
    savingsRatePercentage: 50,
    netWorthMinorUnits: 161000,
    netWorthFormatted: "₱1,610.00",
    totalAssetsMinorUnits: 161000,
    totalAssetsFormatted: "₱1,610.00",
    totalLiabilitiesMinorUnits: 0,
    totalLiabilitiesFormatted: "₱0.00",
    netWorthChangePercentage: 5.5,
    budgetTotalMinorUnits: 10000,
    budgetTotalFormatted: "₱100.00",
    budgetSpentMinorUnits: 9000,
    budgetSpentFormatted: "₱90.00",
    budgetRemainingMinorUnits: 1000,
    budgetRemainingFormatted: "₱10.00",
    budgetPercentage: 90,
    hasActiveBudgets: true,
    isBudgetExceeded: false,
    hasExceededCategory: false,
    exceededCategoryCount: 0,
    currencyCode: "PHP",
    isPro: true,
    updatedAt: NOW_MS - 5 * 60 * 1000, // 5 minutes old
    snapshotVersion: 1,
    source: "live",
    workspaceScope: "personal",
    ...overrides,
  };
}

function createHarness(overrides = {}) {
  const state = {
    isPro: true,
    proThrows: false,
    currency: "PHP",
    isSample: false,
    dashboardThrows: false,
    cachedRaw: null,
    savedRaw: null,
    proReads: 0,
    dashboardReads: 0,
    budgetReads: 0,
    ...overrides,
  };

  const enCatalog = loadTranslations().en;
  const resolveKey = (catalog, key) =>
    key.split(".").reduce((acc, part) => (acc ? acc[part] : undefined), catalog);
  const localizationMock = {
    getEffectiveAppLocale: () => state.locale ?? "en",
    formatMonthYearForLocale: (date) => {
      const months = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December",
      ];
      return `${months[date.getMonth()]} ${date.getFullYear()}`;
    },
    translateForLocale: (_locale, key, options = {}) => {
      const raw = resolveKey(enCatalog, key);
      if (typeof raw !== "string") return key;
      return raw.replace(/%\{([^}]+)\}/g, (_, name) =>
        options[name] === undefined || options[name] === null
          ? ""
          : String(options[name]),
      );
    },
  };

  const constants = loadTsx("../constants/widget.constants.ts", {});
  const lockedMod = loadTsx("../components/locked-pro-widget.tsx", {
    react: fakeReact,
    "react-native-android-widget": { FlexWidget: "FlexWidget", TextWidget: "TextWidget" },
    "@/infrastructure/localization": localizationMock,
    "../constants/widget.constants": constants,
  });
  const unavailableMod = loadTsx("../components/unavailable-widget.tsx", {
    react: fakeReact,
    "react-native-android-widget": { FlexWidget: "FlexWidget", TextWidget: "TextWidget" },
    "@/infrastructure/localization": localizationMock,
    "../constants/widget.constants": constants,
  });
  const sharedWidgetDeps = {
    react: fakeReact,
    "react-native-android-widget": { FlexWidget: "FlexWidget", TextWidget: "TextWidget" },
    "@/infrastructure/localization": localizationMock,
    "../constants/widget.constants": constants,
    "./locked-pro-widget": lockedMod,
    "./unavailable-widget": unavailableMod,
  };
  const netWorthMod = loadTsx("../components/net-worth-widget.tsx", sharedWidgetDeps);
  const cashflowMod = loadTsx("../components/monthly-cashflow-widget.tsx", sharedWidgetDeps);
  const budgetMod = loadTsx("../components/monthly-budget-widget.tsx", sharedWidgetDeps);

  const service = loadTsx("../services/widget-snapshot.service.tsx", {
    react: fakeReact,
    "react-native": { Platform: { OS: "android" } },
    "react-native-android-widget": {
      getWidgetInfo: async () => [],
      requestWidgetUpdate: async () => {},
    },
    "@/infrastructure/database/client": { db: {} },
    "@/infrastructure/localization": localizationMock,
    "@/modules/dashboard": {
      getDashboardSummary: () => {
        state.dashboardReads += 1;
        if (state.dashboardThrows) throw new Error("database busy");
        return {
          monthlyCashflow: {
            monthLabel: "December 2026",
            totalInflowMinorUnits: 30000,
            totalOutflowMinorUnits: 10000,
            netSavingsMinorUnits: 20000,
            savingsRatePercentage: 67,
          },
          netWorthMinorUnits: 250000,
          totalAssetsMinorUnits: 250000,
          totalLiabilitiesMinorUnits: 0,
          netWorthChangePercentage: 8.2,
        };
      },
      getMonthlyCashflow: () => {
        throw new Error("should use summary.monthlyCashflow");
      },
    },
    "@/modules/budgets": {
      getBudgetsSummary: () => {
        state.budgetReads += 1;
        return {
          activeCount: 1,
          totalBudgetedCents: 10000,
          totalSpentCents: 4000,
          totalRemainingCents: 6000,
          overallPercentage: 40,
          exceededCount: 0,
        };
      },
    },
    "@/modules/currencies": {
      getCurrencyPreferences: () => ({ defaultCurrency: state.currency }),
    },
    "@/modules/onboarding": {
      isSampleWorkspace: () => state.isSample,
    },
    "@/modules/pro": {
      getCurrentProStatus: () => {
        state.proReads += 1;
        if (state.proThrows) throw new Error("entitlement unavailable");
        return { isPro: state.isPro };
      },
    },
    "@/utils/currency": {
      DEFAULT_BASE_CURRENCY: "PHP",
      formatCurrency: (minor, code, signed) => {
        const prefix = signed && minor > 0 ? "+" : "";
        return `${prefix}${code} ${(minor / 100).toFixed(2)}`;
      },
    },
    "../constants/widget.constants": constants,
    "../repositories/widget-snapshot.repository": {
      readCachedWidgetSnapshotRaw: () => state.cachedRaw,
      saveCachedWidgetSnapshotRaw: (serialized) => {
        state.savedRaw = serialized;
        state.cachedRaw = serialized;
      },
    },
    "../components/dual-action-widget": { DualActionWidget: () => null },
    "../components/monthly-cashflow-widget": cashflowMod,
    "../components/net-worth-widget": netWorthMod,
    "../components/monthly-budget-widget": budgetMod,
    "../components/quick-expense-widget": { QuickExpenseWidget: () => null },
    "../components/quick-income-widget": { QuickIncomeWidget: () => null },
    "../components/quick-transfer-widget": { QuickTransferWidget: () => null },
    "../components/triple-action-widget": { TripleActionWidget: () => null },
  });

  return {
    state,
    service,
    LockedProWidget: lockedMod.LockedProWidget,
    UnavailableWidget: unavailableMod.UnavailableWidget,
    NetWorthWidget: netWorthMod.NetWorthWidget,
    MonthlyCashflowWidget: cashflowMod.MonthlyCashflowWidget,
    MonthlyBudgetWidget: budgetMod.MonthlyBudgetWidget,
  };
}

test("NW-F06 (Probe E): downgraded non-Pro user fails closed even with cached isPro=true and failing financial reads", () => {
  const h = createHarness({
    isPro: false,
    dashboardThrows: true,
    cachedRaw: JSON.stringify(makeValidCachedSnapshot({ isPro: true, updatedAt: 1 })),
  });

  const snapshot = h.service.getFinancialSnapshot({}, new Date(NOW_MS));
  assert.equal(h.state.proReads, 1, "Must check current Pro entitlement first");
  assert.equal(h.state.dashboardReads, 0, "Non-Pro user must skip financial SQL computation");
  assert.equal(h.state.budgetReads, 0);
  assert.equal(snapshot.isPro, false);

  // All 3 financial widgets must render LockedProWidget
  assert.equal(h.NetWorthWidget({ snapshot }).type, h.LockedProWidget);
  assert.equal(h.MonthlyCashflowWidget({ snapshot }).type, h.LockedProWidget);
  assert.equal(h.MonthlyBudgetWidget({ snapshot }).type, h.LockedProWidget);

  // Pro status read throwing must also fail closed
  h.state.proThrows = true;
  const errSnapshot = h.service.getFinancialSnapshot({}, new Date(NOW_MS));
  assert.equal(errSnapshot.isPro, false);
  assert.equal(h.NetWorthWidget({ snapshot: errSnapshot }).type, h.LockedProWidget);
});

test("NW-F06: valid fresh cache is returned with explicit cached provenance and truthful widget labels on read failure", () => {
  const h = createHarness({
    isPro: true,
    dashboardThrows: true,
    cachedRaw: JSON.stringify(makeValidCachedSnapshot({ isPro: false })), // cached isPro ignored; live isPro applies
  });

  const snapshot = h.service.getFinancialSnapshot({}, new Date(NOW_MS));
  assert.equal(snapshot.isPro, true);
  assert.equal(snapshot.source, "cached");
  assert.equal(snapshot.netWorthFormatted, "₱1,610.00");

  const nw = h.NetWorthWidget({ snapshot });
  const cf = h.MonthlyCashflowWidget({ snapshot });
  const mb = h.MonthlyBudgetWidget({ snapshot });

  assert.equal(nw.type, "FlexWidget");
  assert.match(nw.props.accessibilityLabel, /\(Cached data\)$/);
  assert.match(cf.props.accessibilityLabel, /\(Cached data\)$/);
  assert.match(mb.props.accessibilityLabel, /\(Cached data\)$/);
});

test("NW-F06: expired, corrupt, incomplete, currency-mismatched, or workspace-mismatched cache returns explicit unavailable state", () => {
  const badCases = [
    { label: "ancient updatedAt=1", cachedRaw: JSON.stringify(makeValidCachedSnapshot({ updatedAt: 1 })) },
    {
      label: "expired >24h",
      cachedRaw: JSON.stringify(makeValidCachedSnapshot({ updatedAt: NOW_MS - 25 * 60 * 60 * 1000 })),
    },
    { label: "incomplete object", cachedRaw: JSON.stringify({ isPro: true, netWorthFormatted: "PHP 999.00", updatedAt: NOW_MS }) },
    { label: "corrupt JSON", cachedRaw: "{not-valid-json" },
    { label: "currency mismatch", currency: "USD", cachedRaw: JSON.stringify(makeValidCachedSnapshot({ currencyCode: "PHP" })) },
    { label: "workspace mismatch", isSample: false, cachedRaw: JSON.stringify(makeValidCachedSnapshot({ workspaceScope: "sample" })) },
    { label: "no cache at all", cachedRaw: null },
  ];

  for (const scenario of badCases) {
    const h = createHarness({
      isPro: true,
      dashboardThrows: true,
      currency: scenario.currency ?? "PHP",
      isSample: scenario.isSample ?? false,
      cachedRaw: scenario.cachedRaw,
    });

    const snapshot = h.service.getFinancialSnapshot({}, new Date(NOW_MS));
    assert.equal(snapshot.isPro, true, scenario.label);
    assert.equal(snapshot.source, "unavailable", scenario.label);

    const nw = h.NetWorthWidget({ snapshot });
    const cf = h.MonthlyCashflowWidget({ snapshot });
    const mb = h.MonthlyBudgetWidget({ snapshot });
    assert.equal(nw.type, h.UnavailableWidget, `NetWorth unavailable for ${scenario.label}`);
    assert.equal(cf.type, h.UnavailableWidget, `Cashflow unavailable for ${scenario.label}`);
    assert.equal(mb.type, h.UnavailableWidget, `Budget unavailable for ${scenario.label}`);

    // Verify rendered UnavailableWidget does not pretend balance is zero
    const renderedUnavailable = h.UnavailableWidget(nw.props);
    assert.match(renderedUnavailable.props.accessibilityLabel, /Data temporarily unavailable/i);
    assert.doesNotMatch(renderedUnavailable.props.accessibilityLabel, /0\.00/);
  }
});

test("NW-F06: recovers cleanly back to live snapshot when financial reads succeed again", () => {
  const h = createHarness({
    isPro: true,
    dashboardThrows: true,
    cachedRaw: JSON.stringify(makeValidCachedSnapshot()),
  });

  const cached = h.service.getFinancialSnapshot({}, new Date(NOW_MS));
  assert.equal(cached.source, "cached");

  // Read recovers
  h.state.dashboardThrows = false;
  const live = h.service.getFinancialSnapshot({}, new Date(NOW_MS + 1000));
  assert.equal(live.source, "live");
  assert.equal(live.isPro, true);
  assert.equal(live.netWorthMinorUnits, 250000);
  assert.ok(h.state.savedRaw, "Fresh snapshot must persist to repository");

  const nwLive = h.NetWorthWidget({ snapshot: live });
  assert.doesNotMatch(nwLive.props.accessibilityLabel, /Cached/);
});
