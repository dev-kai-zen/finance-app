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

function findNodes(node, predicate, out = []) {
  if (!node || typeof node !== "object") return out;
  if (typeof node.type === "function") {
    return findNodes(node.type(node.props ?? {}), predicate, out);
  }
  if (predicate(node)) {
    out.push(node);
  }
  const kids = [];
  if (node.props && node.props.children) {
    kids.push(
      ...(Array.isArray(node.props.children)
        ? node.props.children
        : [node.props.children]),
    );
  }
  if (Array.isArray(node.children)) {
    kids.push(...node.children);
  }
  for (const child of kids) {
    findNodes(child, predicate, out);
  }
  return out;
}

function createLocalizationMock() {
  const en = loadTs("../../../infrastructure/localization/translations/en.ts").en;
  const fil = loadTs("../../../infrastructure/localization/translations/fil.ts").fil;
  const es = loadTs("../../../infrastructure/localization/translations/es.ts").es;
  const i18nByLocale = new Map();
  return {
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

test("NW-F11: Widget Gallery and Reminder Settings enforce >=44px touch targets and reflowable rows without disabling font scaling", () => {
  const galleryCardSrc = fs.readFileSync(
    path.resolve(__dirname, "../components/widget-gallery-card.tsx"),
    "utf8",
  );
  const galleryScreenSrc = fs.readFileSync(
    path.resolve(__dirname, "../screens/widget-gallery-screen.tsx"),
    "utf8",
  );
  const reminderScreenSrc = fs.readFileSync(
    path.resolve(__dirname, "../../notifications/screens/reminder-settings-screen.tsx"),
    "utf8",
  );
  const leadSelectorSrc = fs.readFileSync(
    path.resolve(__dirname, "../../notifications/components/reminder-lead-days-selector.tsx"),
    "utf8",
  );

  // WidgetGalleryCard: >=44px CTA, reflowing title & footer, no forced 1-line title truncation
  assert.match(galleryCardSrc, /addButton:\s*\{[\s\S]*?minHeight:\s*44/);
  assert.match(galleryCardSrc, /hitSlop=\{4\}/);
  assert.match(galleryCardSrc, /titleRow:\s*\{[\s\S]*?flexWrap:\s*"wrap"/);
  assert.doesNotMatch(galleryCardSrc, /numberOfLines=\{1\}[\s\S]*?styles\.title/);
  assert.match(galleryCardSrc, /footer:\s*\{[\s\S]*?flexWrap:\s*"wrap"/);
  assert.match(galleryCardSrc, /memo\(function WidgetGalleryCard/);

  // WidgetGalleryScreen: >=44px help link & no inline per-item closure onAdd
  assert.match(galleryScreenSrc, /helpLink:\s*\{[\s\S]*?minHeight:\s*44/);
  assert.match(galleryScreenSrc, /onAdd=\{handleAdd\}/);

  // ReminderLeadDaysSelector: >=44px chips
  assert.match(leadSelectorSrc, /chip:\s*\{[\s\S]*?minHeight:\s*44/);

  // ReminderSettingsScreen: reflowing titleRow/selectableRow, minWidth: 0 on settingCopy, medium permission button
  assert.match(reminderScreenSrc, /settingCopy:\s*\{[\s\S]*?minWidth:\s*0/);
  assert.match(reminderScreenSrc, /titleRow:\s*\{[\s\S]*?flexWrap:\s*"wrap"/);
  assert.match(reminderScreenSrc, /rowTitle:\s*\{[\s\S]*?flexShrink:\s*1/);
  assert.match(reminderScreenSrc, /selectableRow:\s*\{[\s\S]*?flexWrap:\s*"wrap"/);
  assert.match(reminderScreenSrc, /timeBadge:\s*\{[\s\S]*?flexShrink:\s*0/);
  assert.doesNotMatch(reminderScreenSrc, /size="small"/);

  // Must never suppress system font scaling globally
  for (const src of [
    galleryCardSrc,
    galleryScreenSrc,
    reminderScreenSrc,
    leadSelectorSrc,
  ]) {
    assert.doesNotMatch(src, /allowFontScaling=\{false\}/);
  }
});

test("NW-F11: all Android launcher financial, fallback, and action widgets bound text with flex weight and adjustsFontSizeToFit without hiding monetary digits behind ellipsis", () => {
  const loc = createLocalizationMock();
  const constants = loadTs("../constants/widget.constants.ts");
  const baseDeps = {
    react: fakeReact,
    "react-native-android-widget": {
      FlexWidget: "FlexWidget",
      ImageWidget: "ImageWidget",
      TextWidget: "TextWidget",
    },
    "@/infrastructure/localization": loc,
    "../constants/widget.constants": constants,
    "../../../../assets/kaizen-finance-app-logo.png": "logo.png",
  };
  const lockedMod = loadTs("../components/locked-pro-widget.tsx", baseDeps);
  const unavailableMod = loadTs("../components/unavailable-widget.tsx", baseDeps);
  const finDeps = {
    ...baseDeps,
    "./locked-pro-widget": lockedMod,
    "./unavailable-widget": unavailableMod,
  };

  const { NetWorthWidget } = loadTs("../components/net-worth-widget.tsx", finDeps);
  const { MonthlyCashflowWidget } = loadTs("../components/monthly-cashflow-widget.tsx", finDeps);
  const { MonthlyBudgetWidget } = loadTs("../components/monthly-budget-widget.tsx", finDeps);
  const { QuickExpenseWidget } = loadTs("../components/quick-expense-widget.tsx", baseDeps);
  const { QuickIncomeWidget } = loadTs("../components/quick-income-widget.tsx", baseDeps);
  const { QuickTransferWidget } = loadTs("../components/quick-transfer-widget.tsx", baseDeps);
  const { DualActionWidget } = loadTs("../components/dual-action-widget.tsx", baseDeps);
  const { TripleActionWidget } = loadTs("../components/triple-action-widget.tsx", baseDeps);

  const largeSnapshot = {
    ...constants.DEFAULT_WIDGET_SNAPSHOT,
    isPro: true,
    source: "cached",
    locale: "fil",
    monthLabel: "Disyembre 2026",
    netWorthFormatted: "₱999,999,999.99",
    totalAssetsFormatted: "₱1,250,000,000.00",
    totalLiabilitiesFormatted: "₱250,000,000.01",
    netWorthChangePercentage: 12.5,
    inflowFormatted: "₱888,888,888.88",
    outflowFormatted: "₱444,444,444.44",
    netSavingsFormatted: "+₱444,444,444.44",
    netSavingsMinorUnits: 44444444444,
    savingsRatePercentage: 50,
    hasActiveBudgets: true,
    isBudgetExceeded: false,
    budgetPercentage: 85,
    budgetTotalFormatted: "₱500,000,000.00",
    budgetSpentFormatted: "₱425,000,000.00",
    budgetRemainingFormatted: "₱75,000,000.00",
  };

  // Financial widgets: every monetary TextWidget must use maxLines=1 + adjustsFontSizeToFit=true and NEVER truncate digits
  for (const tree of [
    NetWorthWidget({ snapshot: largeSnapshot }),
    MonthlyCashflowWidget({ snapshot: largeSnapshot }),
    MonthlyBudgetWidget({ snapshot: largeSnapshot }),
  ]) {
    const summaryRow = tree.children[1];
    assert.equal(
      summaryRow.children[0].props.style.flex,
      1,
      "Primary amount wrapper must carry flex: 1 weight budget",
    );

    const amountNodes = findNodes(
      tree,
      (n) =>
        n.type === "TextWidget" &&
        typeof n.props?.text === "string" &&
        n.props.text.includes("₱"),
    );
    assert.equal(amountNodes.length, 3, "Each financial widget renders 3 monetary values");
    for (const amountNode of amountNodes) {
      assert.equal(amountNode.props.maxLines, 1);
      assert.equal(amountNode.props.style.adjustsFontSizeToFit, true);
      assert.equal(
        amountNode.props.truncate,
        undefined,
        "Monetary amounts must auto-fit rather than hiding digits behind ellipsis",
      );
      assert.notEqual(amountNode.props.allowFontScaling, false);
    }
  }

  // Action widgets: every label TextWidget uses maxLines=1 + adjustsFontSizeToFit=true
  for (const tree of [
    QuickExpenseWidget({ locale: "es" }),
    QuickIncomeWidget({ locale: "es" }),
    QuickTransferWidget({ locale: "es" }),
    DualActionWidget({ locale: "es" }),
    TripleActionWidget({ locale: "es" }),
  ]) {
    const labelNodes = findNodes(
      tree,
      (n) =>
        n.type === "TextWidget" &&
        typeof n.props?.text === "string" &&
        /^[A-Za-z]/.test(n.props.text),
    );
    assert.ok(labelNodes.length >= 1);
    for (const node of labelNodes) {
      assert.equal(node.props.maxLines, 1);
      assert.equal(node.props.style.adjustsFontSizeToFit, true);
    }
  }

  // Fallback cards: bounded headers, subtitles, and auto-fit CTAs
  for (const tree of [
    NetWorthWidget({ snapshot: { ...largeSnapshot, isPro: false } }),
    MonthlyCashflowWidget({ snapshot: { ...largeSnapshot, source: "unavailable" } }),
  ]) {
    const textNodes = findNodes(tree, (n) => n.type === "TextWidget");
    assert.ok(textNodes.length >= 4);
    for (const node of textNodes) {
      assert.ok(
        typeof node.props.maxLines === "number" && node.props.maxLines >= 1,
        `Fallback TextWidget "${node.props.text}" must define maxLines`,
      );
    }
  }
});

test("NW-F11: useWidgetGallery synchronously blocks overlapping pin prompts and distinguishes busy from unsupported", async () => {
  let resolvePin;
  let pinCalls = 0;
  let pendingState = null;
  const refObj = { current: false };

  const hookMod = loadTs("../hooks/use-widget-gallery.ts", {
    react: {
      useCallback: (fn) => fn,
      useEffect: () => {},
      useRef: (initial) => {
        refObj.current = initial;
        return refObj;
      },
      useState: (initial) => {
        const val = typeof initial === "function" ? initial() : initial;
        return [
          val,
          (next) => {
            pendingState = next;
          },
        ];
      },
    },
    "react-native": {
      AppState: { addEventListener: () => ({ remove: () => {} }) },
    },
    "../constants/widget-catalog.constants": {
      WIDGET_CATALOG: [{ widgetName: "NetWorthWidget" }],
    },
    "../services/widget-pin.service": {
      getPinnedWidgetNames: async () => new Set(),
      isWidgetPinningSupported: () => true,
      pinWidget: () => {
        pinCalls += 1;
        return new Promise((resolve) => {
          resolvePin = resolve;
        });
      },
    },
  });

  const gallery = hookMod.useWidgetGallery();
  const firstPromise = gallery.addWidget("NetWorthWidget");
  // Rapid second tap before React commits state must short-circuit as "busy"
  const secondResult = await gallery.addWidget("MonthlyCashflowWidget");

  assert.equal(secondResult, "busy");
  assert.equal(pinCalls, 1);

  resolvePin(true);
  const firstResult = await firstPromise;
  assert.equal(firstResult, "prompted");
  assert.equal(pendingState, null);
  assert.equal(refObj.current, false);
});
