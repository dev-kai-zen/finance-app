const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const ts = require("typescript");

const Module = require("node:module");
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;
const srcRoot = path.resolve(__dirname, "../../../");

Module._resolveFilename = function (request, parent, ...rest) {
  if (request.startsWith("@/")) {
    const target = path.join(srcRoot, request.slice(2));
    return originalResolve.call(this, target, parent, ...rest);
  }
  return originalResolve.call(this, request, parent, ...rest);
};

const createMock = () => {
  return new Proxy(() => {}, {
    get: (_target, property) => {
      if (property === "OS") return "android";
      if (property === "Platform") return { OS: "android" };
      if (property === "StyleSheet") return { create: (value) => value || {} };
      if (property === "openDatabaseSync") return () => ({ execSync: () => {} });
      if (property === "addDatabaseChangeListener") return () => ({ remove: () => {} });
      if (property === "create") return (value) => value || {};
      return createMock();
    },
    apply: () => createMock(),
  });
};

Module._load = function (request, parent, ...rest) {
  if (
    request === "react-native" ||
    request.startsWith("react-native/") ||
    request.includes("react-native") ||
    request === "react-native-android-widget" ||
    request.includes("expo-") ||
    request.startsWith("expo") ||
    request === "@expo/ui" ||
    request === "lucide-react-native"
  ) {
    return createMock();
  }

  if (
    request === "@/infrastructure/database/client" ||
    request.includes("infrastructure/database/client")
  ) {
    return {
      db: {
        select: () => ({ from: () => ({ where: () => ({ get: () => null }) }) }),
        insert: () => ({ values: () => ({ onConflictDoUpdate: () => ({ run: () => {} }) }) }),
      },
      sqliteDatabase: { execSync: () => {} },
    };
  }
  return originalLoad.call(this, request, parent, ...rest);
};




require.extensions[".png"] = (module) => { module.exports = 1; };
require.extensions[".jpg"] = (module) => { module.exports = 1; };

require.extensions[".ts"] = (module, filename) => {

  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      jsx: ts.JsxEmit.React,
    },
    fileName: filename,
  }).outputText;
  module._compile(code, filename);
};

require.extensions[".tsx"] = require.extensions[".ts"];


const {
  QUICK_EXPENSE_WIDGET_NAME,
  QUICK_INCOME_WIDGET_NAME,
  QUICK_TRANSFER_WIDGET_NAME,
  DUAL_ACTION_WIDGET_NAME,
  TRIPLE_ACTION_WIDGET_NAME,
  MONTHLY_CASHFLOW_WIDGET_NAME,
  NET_WORTH_WIDGET_NAME,
  MONTHLY_BUDGET_WIDGET_NAME,
  QUICK_EXPENSE_DEEP_LINK,
  QUICK_INCOME_DEEP_LINK,
  QUICK_TRANSFER_DEEP_LINK,
  DASHBOARD_DEEP_LINK,
  BUDGETS_DEEP_LINK,
  PRO_PAYWALL_DEEP_LINK,
  WIDGET_SNAPSHOT_SETTINGS_KEY,
  DEFAULT_WIDGET_SNAPSHOT,
  WIDGET_THEME,
} = require("../constants/widget.constants.ts");


test("widgets: constants define expected provider names and deep link URIs", () => {
  assert.equal(QUICK_EXPENSE_WIDGET_NAME, "QuickExpenseWidget");
  assert.equal(QUICK_INCOME_WIDGET_NAME, "QuickIncomeWidget");
  assert.equal(QUICK_TRANSFER_WIDGET_NAME, "QuickTransferWidget");
  assert.equal(DUAL_ACTION_WIDGET_NAME, "DualActionWidget");
  assert.equal(TRIPLE_ACTION_WIDGET_NAME, "TripleActionWidget");
  assert.equal(MONTHLY_CASHFLOW_WIDGET_NAME, "MonthlyCashflowWidget");
  assert.equal(NET_WORTH_WIDGET_NAME, "NetWorthWidget");
  assert.equal(MONTHLY_BUDGET_WIDGET_NAME, "MonthlyBudgetWidget");

  assert.equal(
    QUICK_EXPENSE_DEEP_LINK,
    "finance-app://transactions?action=new&type=expense&source=widget",
  );
  assert.equal(
    QUICK_INCOME_DEEP_LINK,
    "finance-app://transactions?action=new&type=income&source=widget",
  );
  assert.equal(
    QUICK_TRANSFER_DEEP_LINK,
    "finance-app://transactions?action=new&type=transfer&source=widget",
  );
  assert.equal(DASHBOARD_DEEP_LINK, "finance-app://");
  assert.equal(BUDGETS_DEEP_LINK, "finance-app://budgets");
  assert.equal(PRO_PAYWALL_DEEP_LINK, "finance-app://settings?openPro=true");
  assert.equal(WIDGET_SNAPSHOT_SETTINGS_KEY, "widget_financial_snapshot");

  assert.equal(WIDGET_THEME.background, "#11231E");
  assert.equal(WIDGET_THEME.surface, "#1A352E");
  assert.equal(WIDGET_THEME.border, "#244A40");
  assert.equal(WIDGET_THEME.expenseAccent, "#EF4444");
  assert.equal(WIDGET_THEME.incomeAccent, "#10B981");
  assert.equal(WIDGET_THEME.transferAccent, "#38BDF8");
});

test("widgets: deep links parse properly into transaction form actions", () => {
  const links = [
    { uri: QUICK_EXPENSE_DEEP_LINK, expectedType: "expense" },
    { uri: QUICK_INCOME_DEEP_LINK, expectedType: "income" },
    { uri: QUICK_TRANSFER_DEEP_LINK, expectedType: "transfer" },
  ];

  for (const { uri, expectedType } of links) {
    const url = new URL(uri.replace("finance-app://", "http://app/"));
    assert.equal(url.pathname, "/transactions");
    assert.equal(url.searchParams.get("action"), "new");
    assert.equal(url.searchParams.get("type"), expectedType);
    assert.equal(url.searchParams.get("source"), "widget");
  }
});

test("widgets: snapshot fallback provides safe defaults", () => {
  assert.equal(DEFAULT_WIDGET_SNAPSHOT.netWorthFormatted, "₱0.00");
  assert.equal(DEFAULT_WIDGET_SNAPSHOT.inflowFormatted, "₱0.00");
  assert.equal(DEFAULT_WIDGET_SNAPSHOT.outflowFormatted, "₱0.00");
  assert.equal(DEFAULT_WIDGET_SNAPSHOT.netSavingsFormatted, "₱0.00");
  assert.equal(DEFAULT_WIDGET_SNAPSHOT.currencyCode, "PHP");
  assert.equal(DEFAULT_WIDGET_SNAPSHOT.isPro, false);
});

test("widgets: app.json configures all Phase 1 and Phase 2 widgets properly", () => {
  const appJsonPath = path.resolve(__dirname, "../../../../app.json");
  const appConfig = JSON.parse(fs.readFileSync(appJsonPath, "utf8"));
  const widgetPlugin = appConfig.expo.plugins.find(
    (p) => Array.isArray(p) && p[0] === "react-native-android-widget",
  );
  assert.ok(widgetPlugin, "react-native-android-widget plugin must be configured");
  const widgets = widgetPlugin[1].widgets;

  const quickExpense = widgets.find((w) => w.name === QUICK_EXPENSE_WIDGET_NAME);
  assert.ok(quickExpense, "QuickExpenseWidget must be registered");
  assert.equal(quickExpense.targetCellWidth, 1);
  assert.equal(quickExpense.targetCellHeight, 1);

  const quickIncome = widgets.find((w) => w.name === QUICK_INCOME_WIDGET_NAME);
  assert.ok(quickIncome, "QuickIncomeWidget must be registered");
  assert.equal(quickIncome.targetCellWidth, 1);
  assert.equal(quickIncome.targetCellHeight, 1);

  const quickTransfer = widgets.find((w) => w.name === QUICK_TRANSFER_WIDGET_NAME);
  assert.ok(quickTransfer, "QuickTransferWidget must be registered");
  assert.equal(quickTransfer.targetCellWidth, 1);
  assert.equal(quickTransfer.targetCellHeight, 1);

  const dualAction = widgets.find((w) => w.name === DUAL_ACTION_WIDGET_NAME);
  assert.ok(dualAction, "DualActionWidget must be registered");
  assert.equal(dualAction.targetCellWidth, 2);
  assert.equal(dualAction.targetCellHeight, 1);

  const tripleAction = widgets.find((w) => w.name === TRIPLE_ACTION_WIDGET_NAME);
  assert.ok(tripleAction, "TripleActionWidget must be registered");
  assert.equal(tripleAction.targetCellWidth, 3);
  assert.equal(tripleAction.targetCellHeight, 1);

  const cashflow = widgets.find((w) => w.name === MONTHLY_CASHFLOW_WIDGET_NAME);
  assert.ok(cashflow, "MonthlyCashflowWidget must be registered");
  assert.equal(cashflow.targetCellWidth, 4);
  assert.equal(cashflow.targetCellHeight, 2);
  assert.equal(cashflow.updatePeriodMillis, 1800000);

  const netWorth = widgets.find((w) => w.name === NET_WORTH_WIDGET_NAME);
  assert.ok(netWorth, "NetWorthWidget must be registered");
  assert.equal(netWorth.targetCellWidth, 4);
  assert.equal(netWorth.targetCellHeight, 2);
  assert.equal(netWorth.updatePeriodMillis, 1800000);

  const budgetWidget = widgets.find((w) => w.name === MONTHLY_BUDGET_WIDGET_NAME);
  assert.ok(budgetWidget, "MonthlyBudgetWidget must be registered");
  assert.equal(budgetWidget.targetCellWidth, 4);
  assert.equal(budgetWidget.targetCellHeight, 2);
  assert.equal(budgetWidget.updatePeriodMillis, 1800000);

  for (const w of widgets) {
    const previewPath = path.resolve(__dirname, "../../../../", w.previewImage);
    assert.ok(fs.existsSync(previewPath), `Preview image ${w.previewImage} must exist for ${w.name}`);
  }
});

test("widgets: android widgetprovider xml files exist and match configuration", () => {
  const resXmlDir = path.resolve(__dirname, "../../../../android/app/src/main/res/xml");

  const files = [
    { file: "widgetprovider_quickexpensewidget.xml", width: "1", height: "1" },
    { file: "widgetprovider_quickincomewidget.xml", width: "1", height: "1" },
    { file: "widgetprovider_quicktransferwidget.xml", width: "1", height: "1" },
    { file: "widgetprovider_dualactionwidget.xml", width: "2", height: "1" },
    { file: "widgetprovider_tripleactionwidget.xml", width: "3", height: "1" },
    { file: "widgetprovider_monthlycashflowwidget.xml", width: "4", height: "2" },
    { file: "widgetprovider_networthwidget.xml", width: "4", height: "2" },
    { file: "widgetprovider_monthlybudgetwidget.xml", width: "4", height: "2" },
  ];

  for (const { file, width, height } of files) {
    const xml = fs.readFileSync(path.join(resXmlDir, file), "utf8");
    assert.match(xml, new RegExp(`android:targetCellWidth="${width}"`));
    assert.match(xml, new RegExp(`android:targetCellHeight="${height}"`));
  }
});

test("widgets: Java provider classes exist for all widgets", () => {
  const javaDir = path.resolve(
    __dirname,
    "../../../../android/app/src/main/java/com/kaizen/finance/app/widget",
  );

  const classes = [
    "QuickExpenseWidget.java",
    "QuickIncomeWidget.java",
    "QuickTransferWidget.java",
    "DualActionWidget.java",
    "TripleActionWidget.java",
    "MonthlyCashflowWidget.java",
    "NetWorthWidget.java",
    "MonthlyBudgetWidget.java",
  ];

  for (const cls of classes) {
    const javaCode = fs.readFileSync(path.join(javaDir, cls), "utf8");
    assert.match(javaCode, /extends RNWidgetProvider/);
  }
});

test("widgets: components contain expected labels and actions", () => {
  const compDir = path.resolve(__dirname, "../components");

  const expenseCode = fs.readFileSync(path.join(compDir, "quick-expense-widget.tsx"), "utf8");
  assert.match(expenseCode, /widgets\.expense/);

  const incomeCode = fs.readFileSync(path.join(compDir, "quick-income-widget.tsx"), "utf8");
  assert.match(incomeCode, /widgets\.income/);

  const transferCode = fs.readFileSync(path.join(compDir, "quick-transfer-widget.tsx"), "utf8");
  assert.match(transferCode, /widgets\.transfer/);

  const dualCode = fs.readFileSync(path.join(compDir, "dual-action-widget.tsx"), "utf8");
  assert.match(dualCode, /widgets\.expense/);
  assert.match(dualCode, /widgets\.income/);

  const tripleCode = fs.readFileSync(path.join(compDir, "triple-action-widget.tsx"), "utf8");
  assert.match(tripleCode, /widgets\.expense/);
  assert.match(tripleCode, /widgets\.income/);
  assert.match(tripleCode, /widgets\.transfer/);

  const cashflowCode = fs.readFileSync(path.join(compDir, "monthly-cashflow-widget.tsx"), "utf8");
  assert.match(cashflowCode, /widgets\.cashflowTitle/);
  assert.match(cashflowCode, /widgets\.income/);
  assert.match(cashflowCode, /widgets\.expense/);

  const netWorthCode = fs.readFileSync(path.join(compDir, "net-worth-widget.tsx"), "utf8");
  assert.match(netWorthCode, /widgets\.netWorthTitle/);
  assert.match(netWorthCode, /widgets\.assets/);
  assert.match(netWorthCode, /widgets\.liabilities/);

  const budgetCode = fs.readFileSync(path.join(compDir, "monthly-budget-widget.tsx"), "utf8");
  assert.match(budgetCode, /widgets\.monthlyBudgetTitle/);
  assert.match(budgetCode, /widgets\.budget/);
  assert.match(budgetCode, /widgets\.spent/);
});

test("widgets: package.json points to root index.js and registers headless tasks", () => {
  const pkgJsonPath = path.resolve(__dirname, "../../../../package.json");
  const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, "utf8"));
  assert.equal(pkg.main, "index.js", "package.json main must point to index.js for headless execution");

  const indexPath = path.resolve(__dirname, "../../../../index.js");
  assert.ok(fs.existsSync(indexPath), "Root index.js must exist");

  const indexContent = fs.readFileSync(indexPath, "utf8");
  assert.match(indexContent, /import\s+['"]expo-router\/entry['"]/);
  assert.match(indexContent, /registerWidgets\(\)/);
});

test("widgets: sync processor listens to category_budgets and transaction_entries", () => {
  const processorPath = path.resolve(__dirname, "../components/widget-sync-processor.tsx");
  const processorContent = fs.readFileSync(processorPath, "utf8");
  assert.match(processorContent, /"category_budgets"/);
  assert.match(processorContent, /"transaction_entries"/);
});

test("widgets: chart widgets gate behind Pro entitlement with LockedProWidget", () => {
  const compDir = path.resolve(__dirname, "../components");

  const lockedWidgetCode = fs.readFileSync(path.join(compDir, "locked-pro-widget.tsx"), "utf8");
  assert.match(lockedWidgetCode, /PRO_PAYWALL_DEEP_LINK/);
  assert.match(lockedWidgetCode, /widgets\.lockedCta/);

  const cashflowCode = fs.readFileSync(path.join(compDir, "monthly-cashflow-widget.tsx"), "utf8");
  assert.match(cashflowCode, /LockedProWidget/);
  assert.match(cashflowCode, /snapshot\?\.isPro/);

  const netWorthCode = fs.readFileSync(path.join(compDir, "net-worth-widget.tsx"), "utf8");
  assert.match(netWorthCode, /LockedProWidget/);
  assert.match(netWorthCode, /snapshot\?\.isPro/);

  const budgetCode = fs.readFileSync(path.join(compDir, "monthly-budget-widget.tsx"), "utf8");
  assert.match(budgetCode, /LockedProWidget/);
  assert.match(budgetCode, /snapshot\?\.isPro/);
});

test("widgets: gallery catalog covers every widget registered in app.json", () => {
  const appJson = JSON.parse(
    fs.readFileSync(path.resolve(srcRoot, "../app.json"), "utf8"),
  );
  const widgetPlugin = appJson.expo.plugins.find(
    (plugin) => Array.isArray(plugin) && plugin[0] === "react-native-android-widget",
  );
  const registeredNames = widgetPlugin[1].widgets.map((widget) => widget.name);

  const constantsCode = fs.readFileSync(
    path.resolve(__dirname, "../constants/widget.constants.ts"),
    "utf8",
  );
  const catalogCode = fs.readFileSync(
    path.resolve(__dirname, "../constants/widget-catalog.constants.ts"),
    "utf8",
  );

  for (const name of registeredNames) {
    const constantMatch = constantsCode.match(
      new RegExp(`export const (\\w+) = "${name}";`),
    );
    assert.ok(constantMatch, `Missing widget name constant for ${name}`);
    assert.match(
      catalogCode,
      new RegExp(`widgetName: ${constantMatch[1]},`),
      `Gallery catalog is missing ${name}`,
    );
  }
});

test("widgets: gallery route and Android-only Settings entry exist", () => {
  const routeCode = fs.readFileSync(path.resolve(srcRoot, "app/widgets.tsx"), "utf8");
  assert.match(routeCode, /WidgetGalleryScreen/);
  assert.match(routeCode, /from "@\/modules\/widgets"/);

  const settingsCode = fs.readFileSync(
    path.resolve(srcRoot, "modules/settings/screens/settings-screen.tsx"),
    "utf8",
  );
  assert.match(settingsCode, /router\.push\("\/widgets"\)/);
  assert.match(settingsCode, /Platform\.OS === "android"/);

  for (const locale of ["en", "fil", "es"]) {
    const translations = fs.readFileSync(
      path.resolve(srcRoot, `infrastructure/localization/translations/${locale}.ts`),
      "utf8",
    );
    assert.match(translations, /widgetGallery: \{/, `${locale} missing widgetGallery`);
    assert.match(translations, /widgetsTitle:/, `${locale} missing settings.widgetsTitle`);
  }
});

test("BUD-F09: MonthlyBudgetWidget correctly distinguishes category alerts from total overspending", () => {
  const { MonthlyBudgetWidget } = require("../components/monthly-budget-widget.tsx");

  // Case 1: One category exceeded, but overall aggregate has money remaining (₱4,000 Left, 60% Used)
  const positiveRemainingVdom = MonthlyBudgetWidget({
    snapshot: {
      isPro: true,
      hasActiveBudgets: true,
      isBudgetExceeded: false,
      hasExceededCategory: true,
      exceededCategoryCount: 1,
      budgetPercentage: 60,
      budgetTotalFormatted: "₱10,000.00",
      budgetSpentFormatted: "₱6,000.00",
      budgetRemainingFormatted: "₱4,000.00",
    },
  });

  assert.equal(
    positiveRemainingVdom.props.accessibilityLabel,
    "Monthly Budget: ₱4,000.00 Left. Budget: ₱10,000.00, Spent: ₱6,000.00",
    "Accessibility description must label remaining money as Left, not Over",
  );
  const posSummaryRow = positiveRemainingVdom.props.children[1];
  const posPrimaryText = posSummaryRow.props.children[0].props.children;
  assert.equal(posPrimaryText.props.text, "₱4,000.00 Left");
  assert.equal(posPrimaryText.props.style.color, "#FFFFFF", "Positive balance remains white");

  const posHealthPill = posSummaryRow.props.children[1].props.children;
  assert.equal(posHealthPill.props.text, "60% Used");
  assert.equal(posHealthPill.props.style.color, "#F59E0B", "Category alert colors pill amber");

  // Case 2: Aggregate budget is genuinely overspent (₱2,000 Over, 120%)
  const overspentVdom = MonthlyBudgetWidget({
    snapshot: {
      isPro: true,
      hasActiveBudgets: true,
      isBudgetExceeded: true,
      hasExceededCategory: true,
      exceededCategoryCount: 1,
      budgetPercentage: 120,
      budgetTotalFormatted: "₱10,000.00",
      budgetSpentFormatted: "₱12,000.00",
      budgetRemainingFormatted: "₱2,000.00",
    },
  });

  assert.equal(
    overspentVdom.props.accessibilityLabel,
    "Monthly Budget: ₱2,000.00 Over. Budget: ₱10,000.00, Spent: ₱12,000.00",
  );
  const overSummaryRow = overspentVdom.props.children[1];
  const overPrimaryText = overSummaryRow.props.children[0].props.children;
  assert.equal(overPrimaryText.props.text, "₱2,000.00 Over");
  assert.equal(overPrimaryText.props.style.color, WIDGET_THEME.expenseAccent, "Overspent balance is red");

  const overHealthPill = overSummaryRow.props.children[1].props.children;
  assert.equal(overHealthPill.props.text, "120% (Over)");
  assert.equal(overHealthPill.props.style.color, WIDGET_THEME.expenseAccent);

  // Case 3: Exact zero remaining (100% Used)
  const zeroVdom = MonthlyBudgetWidget({
    snapshot: {
      isPro: true,
      hasActiveBudgets: true,
      isBudgetExceeded: false,
      hasExceededCategory: false,
      budgetPercentage: 100,
      budgetTotalFormatted: "₱10,000.00",
      budgetSpentFormatted: "₱10,000.00",
      budgetRemainingFormatted: "₱0.00",
    },
  });
  const zeroSummaryRow = zeroVdom.props.children[1];
  assert.equal(zeroSummaryRow.props.children[0].props.children.props.text, "₱0.00 Left");
  assert.equal(zeroSummaryRow.props.children[1].props.children.props.text, "100% Used");

  // Case 4: No active budgets
  const emptyVdom = MonthlyBudgetWidget({
    snapshot: {
      isPro: true,
      hasActiveBudgets: false,
      isBudgetExceeded: false,
      budgetPercentage: 0,
      budgetTotalFormatted: "₱0.00",
      budgetSpentFormatted: "₱0.00",
      budgetRemainingFormatted: "₱0.00",
    },
  });
  const emptySummaryRow = emptyVdom.props.children[1];
  assert.equal(emptySummaryRow.props.children[0].props.children.props.text, "No Budget Set");
  assert.equal(emptySummaryRow.props.children[1].props.children.props.text, "Set Budget");
});

