const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), Module = require("node:module"), ts = require("typescript");
const root = path.resolve(__dirname, "../../..");
const resolve = Module._resolveFilename, load = Module._load;
let state, prevented, callback, routerBack, steps;
let hooks = [], hookIndex = 0;
const theme = {
  colors: {}, spacing: { lg: 16, md: 12, sm: 8 }, borderRadius: { large: 12, small: 4 }, typography: { fontSize: { sm: 14, base: 16, xl: 20, xs: 12 }, lineHeight: { base: 24, sm: 20 } },
};
Module._resolveFilename = function (request, parent, ...args) {
  return resolve.call(this, request.startsWith("@/") ? path.join(root, request.slice(2)) : request, parent, ...args);
};
const jsx = (type, props) => ({ type, props });
Module._load = function (request, ...args) {
  if (request === "react") return {
    createContext: () => ({ Provider: "Provider" }),
    useCallback: (fn) => fn,
    useEffect: () => {},
    useMemo: (fn) => fn(),
    useRef: (val) => ({ current: val }),
    useState: (initial) => {
      const index = hookIndex++;
      if (!Object.hasOwn(hooks, index)) hooks[index] = typeof initial === "function" ? initial() : initial;
      return [hooks[index], (value) => { hooks[index] = typeof value === "function" ? value(hooks[index]) : value; }];
    },
  };
  if (request === "react/jsx-runtime") return { jsx, jsxs: jsx, Fragment: "Fragment" };
  if (request === "react-native") return { View: "View", Text: "Text", Pressable: "Pressable", ActivityIndicator: "ActivityIndicator", FlatList: "FlatList", KeyboardAvoidingView: "KeyboardAvoidingView", Platform: { OS: "android" }, StyleSheet: { create: (styles) => styles }, useWindowDimensions: () => ({ width: 390 }) };
  if (request === "expo-router/react-navigation") return { usePreventRemove: (condition, handler) => { prevented = condition; callback = handler; } };
  if (request === "expo-router") return { useRouter: () => ({ back: () => routerBack++ }), useNavigation: () => ({ dispatch: () => {} }) };
  if (request === "react-native-safe-area-context") return { useSafeAreaInsets: () => ({ bottom: 0 }) };
  if (request === "@/hooks/use-app-theme") return { useAppTheme: () => theme, useThemeStyles: (factory) => factory(theme) };
  if (request === "@/infrastructure/localization") return { useLocalization: () => ({ t: (key) => key, activeLanguage: { code: "en" } }) };
  if (request === "@/modules/accounts") return { AccountPickerModal: "AccountPickerModal", AccountTypePickerModal: "AccountTypePickerModal" };
  if (request === "@/modules/categories") return { CategoryPickerModal: "CategoryPickerModal" };
  if (request === "@/modules/onboarding") return { useWorkspace: () => ({ state: { mode: "personal" } }) };
  if (request === "@/modules/pro") return { PRO_LIMITS: { FREE_MAX_ACCOUNTS: 5 }, ProFeatureModal: "ProFeatureModal" };
  if (request === "../hooks/use-data-import") return { useDataImport: () => state };
  if (request === "@/modules/walkthrough") return { DraggableTourChip: "DraggableTourChip", DataImportWalkthroughOverlay: "DataImportWalkthroughOverlay", useDataImportWalkthrough: () => ({ isWalkthroughActive: false, startWalkthrough: () => {} }), WalkthroughRegistryProvider: ({ children }) => children, WalkthroughTarget: "WalkthroughTarget", useWalkthroughTarget: () => ({ current: null }) };
  if (request.startsWith("@/components/")) {
    const names = { "page-container": "PageLoadingState", "app-button": "AppButton", "confirm-modal": "ConfirmModal", "info-modal": "InfoModal", "modal-screen-header": "ModalScreenHeader", "full-screen-form-modal": "FullScreenFormModal", "keyboard-aware-form": "KeyboardAwareForm", "date-picker-modal": "DatePickerModal", "screen-title-with-help": "HelpIconButton" };
    const name = names[request.split("/").pop()]; return { [name]: name };
  }
  if (request.endsWith("/import-controls")) return { ImportInput: "ImportInput", ImportSelect: "ImportSelect", ImportAction: "ImportAction", ImportChoice: "ImportChoice", ImportChip: "ImportChip", ImportDateField: "ImportDateField", ImportFieldButton: "ImportFieldButton", ImportTypePicker: "ImportTypePicker" };
  if (request === "lucide-react-native") return new Proxy({}, { get: (_, prop) => prop });
  return load.call(this, request, ...args);
};
require.extensions[".ts"] = require.extensions[".tsx"] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX }, fileName: filename,
}).outputText, filename);
const { DataImportScreenContent: DataImportScreen } = require("../screens/data-import-screen.tsx");
const { ImportReviewEntry } = require("../components/import-review-entry.tsx");
beforeEach(() => {
  steps = []; routerBack = 0; hooks = []; hookIndex = 0;
  state = { step: "history", options: { kind: "transactions", columns: {}, defaultAccount: "", source: "", accounts: {} }, history: [], accountNames: [], categoryNames: [], busy: false, loading: false, file: null, isPro: false, setStep: (step) => steps.push(step) };
});
const header = (tree) => tree.props.children.find((child) => child?.type === "ModalScreenHeader");

test("history has its own title and header back returns to the import landing screen", () => {
  const title = header(DataImportScreen());
  assert.equal(title.props.title, "dataImport.history");
  title.props.onPressBack();
  assert.deepEqual(steps, ["file"]); assert.equal(routerBack, 0);
});
test("system back from history returns to import without popping the route", () => {
  DataImportScreen(); assert.equal(prevented, true);
  callback({ data: { action: { type: "GO_BACK" } } });
  assert.deepEqual(steps, ["file"]); assert.equal(routerBack, 0);
});
test("import landing keeps the normal back action and exposes header help", () => {
  state.step = "file"; state.options.kind = "accounts";
  const title = header(DataImportScreen());
  assert.equal(title.props.title, "dataImport.title");
  assert.equal(typeof title.props.onPressHelp, "function");
  title.props.onPressBack(); assert.equal(routerBack, 1);
});

test("wizard back moves through steps instead of discarding the draft", () => {
  state.step = "review"; state.file = { name: "file.csv", document: { headers: [], rows: [] } };
  header(DataImportScreen()).props.onPressBack();
  assert.deepEqual(steps, ["categories"]); assert.equal(routerBack, 0);
  state.step = "matching"; DataImportScreen(); callback({ data: { action: { type: "GO_BACK" } } });
  assert.deepEqual(steps, ["categories", "columns"]);
});

test("accounts-only review returns directly to the account step", () => {
  state.options.kind = "accounts"; state.step = "review";
  header(DataImportScreen()).props.onPressBack();
  assert.deepEqual(steps, ["matching"]);
});

function walk(node, predicate) {
  if (!node || typeof node !== "object") return undefined;
  if (Array.isArray(node)) return node.map((child) => walk(child, predicate)).find(Boolean);
  if (predicate(node)) return node;
  return Object.values(node.props ?? {}).map((child) => walk(child, predicate)).find(Boolean);
}
test("blank optional source does not disable continuing to accounts", () => {
  state.step = "columns"; state.options = { ...state.options, dateFormat: "ymd", decimal: ".", columns: { date: 0, amount: 1, account: 2 } };
  state.file = { name: "file.csv", document: { headers: ["Date", "Amount", "Account"], rows: [{ number: 2, cells: ["2026-01-02", "100", "Cash"] }] } };
  const tree = DataImportScreen();
  const next = walk(tree, (node) => node.type === "ImportAction" && node.props.label === "dataImport.wizard.nextAccounts");
  assert.equal(next.props.disabled, false);
});

function reviewFixture() {
  const row = { number: 2, cells: ["2026-01-02", "expense", "150", "Cash", "Food"], sourceKey: "old", skip: false, repeated: false, duplicate: false };
  const mapping = { existingId: "", name: "Cash", accountTypeId: "wallet", currency: "PHP", openingBalance: "1000", balanceDate: "2026-01-01" };
  const updates = [];
  state = { ...state, options: { kind: "transactions", source: "", columns: { date: 0, type: 1, amount: 2, account: 3, category: 4 }, defaultAccount: "", defaultCurrency: "PHP", dateFormat: "ymd", decimal: ".", accounts: { cash: mapping }, categories: {}, decisions: {} },
    file: { document: { headers: ["Date", "Type", "Amount", "Account", "Category"], rows: [{ number: 2, cells: row.cells }] } },
    catalog: { accounts: [], accountTypes: [{ id: "wallet", name: "Wallet", creditCard: false }], categories: [], currencies: ["PHP"] },
    updateRow: (...args) => updates.push(args),
  };
  const render = () => { hookIndex = 0; return ImportReviewEntry({ row, state }); };
  const button = (tree, label) => walk(tree, (node) => node.type === "ImportAction" && node.props.label === label);
  return { row, updates, render, button, mapping };
}
test("cancelling an entry editor preserves values and account choices", () => {
  const f = reviewFixture();
  f.button(f.render(), "dataImport.wizard.editEntry").props.onPress();
  const tree = f.render();
  const amount = walk(tree, (node) => node.type === "ImportInput" && node.props.label === "dataImport.fields.amount");
  amount.props.onChange("125.50");
  const account = walk(tree, (node) => typeof node.type === "function" && node.type.name === "ImportAccountCard");
  account.props.state.account("cash", { openingBalance: "2000" });
  walk(f.render(), (node) => node.type === "FullScreenFormModal").props.onClose();
  assert.equal(f.updates.length, 0); assert.equal(f.row.cells[2], "150"); assert.equal(f.mapping.openingBalance, "1000");
});
test("applying an entry editor submits the corrected values for revalidation", () => {
  const f = reviewFixture();
  f.button(f.render(), "dataImport.wizard.editEntry").props.onPress();
  const amount = walk(f.render(), (node) => node.type === "ImportInput" && node.props.label === "dataImport.fields.amount");
  amount.props.onChange("125.50");
  walk(f.render(), (node) => node.type === "FullScreenFormModal").props.onSave();
  assert.equal(f.updates.length, 1); assert.equal(f.updates[0][1][2], "125.50");
  assert.equal(f.row.cells[2], "150");
});

test("review starts with attention entries and filter buttons change the displayed group", () => {
  state.step = "review";
  state.preview = { rows: [
    { number: 2, cells: ["Bad amount"], issue: "amount", skip: false, repeated: false },
    { number: 3, cells: ["Lunch"], skip: false, repeated: false },
    { number: 4, cells: ["Past import"], skip: true, repeated: true },
  ], accepted: 1, errors: 1, skipped: 1, ready: false, balances: [], income: {}, expense: {} };
  const render = () => { hookIndex = 0; return DataImportScreen(); };
  let tree = render();
  const list = (node) => walk(node, (entry) => entry.type === "FlatList" && entry.props.initialNumToRender === 20);
  assert.equal(list(tree).props.data.length, 1); assert.equal(list(tree).props.data[0].index, 0);
  const ready = walk(tree, (entry) => entry.type === "Pressable" && walk(entry.props.children, (child) => child.type === "Text" && child.props.children === "dataImport.ui.ready"));
  ready.props.onPress(); tree = render();
  assert.equal(list(tree).props.data.length, 1); assert.equal(list(tree).props.data[0].index, 1);
});

test("onboarding mode displays guidance banner and calls onCancel when choose another setup is pressed", () => {
  state.step = "file";
  let cancelled = false;
  const tree = DataImportScreen({
    allowOnboarding: true,
    lockKind: true,
    onCancel: () => { cancelled = true; },
  });
  const banner = walk(tree, (node) => node.type === "Text" && node.props.children === "dataImport.onboardingBannerTitle");
  assert.ok(banner);
  const chooseAnotherButton = walk(tree, (node) => node.type === "ImportAction" && node.props.label === "dataImport.chooseAnotherSetup");
  assert.ok(chooseAnotherButton);
  chooseAnotherButton.props.onPress();
  assert.equal(cancelled, true);
});

test("step 1 column mapping WalkthroughTarget applies section spacing so cards have gaps", () => {
  state.step = "columns";
  state.options = { ...state.options, kind: "accounts", dateFormat: "ymd", decimal: ".", columns: { account: 0 } };
  state.file = { name: "accounts.csv", document: { headers: ["Account"], rows: [{ number: 2, cells: ["Cash"] }] } };
  const tree = DataImportScreen();
  const target = walk(tree, (node) => node.type === "WalkthroughTarget" && node.props.id === "importStepMapping");
  assert.ok(target);
  assert.equal(target.props.style?.gap, theme.spacing.md);
});

test("review shows Unlock Pro prompt when freeAccountLimit issue is present", () => {
  state.step = "review";
  state.isPro = false;
  state.preview = {
    rows: [{ number: 2, cells: ["Acc6"], issue: "freeAccountLimit", skip: false, repeated: false }],
    accepted: 0, errors: 1, skipped: 0, ready: false, balances: [], income: {}, expense: {},
  };
  const tree = DataImportScreen();
  const unlockBtn = walk(tree, (node) => node.type === "ImportAction" && node.props.label === "dataImport.wizard.unlockPro");
  assert.ok(unlockBtn);
});

function textNodes(node, result = []) {
  if (!node || typeof node !== "object") return result;
  if (Array.isArray(node)) { node.forEach((n) => textNodes(n, result)); return result; }
  if (node.type === "Text") result.push(node.props.children);
  Object.values(node.props ?? {}).forEach((n) => textNodes(n, result));
  return result;
}

test("IMP-F01: transaction review displays planned signed formatted amounts, currencies, and dates", () => {
  const mapping = { existingId: "", name: "Cash", accountTypeId: "wallet", currency: "PHP", openingBalance: "1000", balanceDate: "2026-01-01" };
  state = {
    step: "review",
    options: {
      kind: "transactions", source: "",
      columns: { date: 0, type: 1, amount: 2, account: 3, category: 4 },
      defaultAccount: "Cash", defaultCurrency: "PHP", dateFormat: "ymd", decimal: ".",
      accounts: { cash: mapping }, categories: {}, decisions: {},
    },
    file: { document: { headers: ["Date", "Type", "Amount", "Account", "Category"], rows: [] } },
    catalog: { accounts: [], accountTypes: [{ id: "wallet", name: "Wallet", creditCard: false }], categories: [], currencies: ["PHP"] },
    accountNames: ["Cash"],
    categoryNames: [],
    busy: false,
    loading: false,
    isPro: false,
    updateRow: () => {},
  };

  // Case 1: Income with raw -10 cell but planned +1000 minor units (+₱10.00)
  const incomeRow = {
    number: 2,
    cells: ["2026-01-02", "income", "-10", "Cash", "Salary"],
    sourceKey: "tx-1",
    skip: false, repeated: false, duplicate: false,
    transaction: {
      type: "income",
      accountKey: "cash",
      amount: 1000,
      currency: "PHP",
      date: new Date(2026, 0, 2),
      name: "Salary Bonus",
      note: "",
      labels: [],
    },
  };
  hookIndex = 0; hooks = [];
  const incomeTree = ImportReviewEntry({ row: incomeRow, state });
  const incomeTexts = textNodes(incomeTree).flat();
  assert.ok(incomeTexts.includes("+₱10.00"), `Expected +₱10.00 in income review text, got: ${JSON.stringify(incomeTexts)}`);
  assert.ok(!incomeTexts.includes("PHP -10"), `Did not expect raw PHP -10 in review text`);
  assert.ok(incomeTexts.includes("2026-01-02"));
  assert.ok(incomeTexts.includes("Salary Bonus"));

  // Case 2: Expense with planned -15000 minor units (-₱150.00)
  const expenseRow = {
    number: 3,
    cells: ["2026-01-03", "expense", "150", "Cash", "Food"],
    sourceKey: "tx-2",
    skip: false, repeated: false, duplicate: false,
    transaction: {
      type: "expense",
      accountKey: "cash",
      amount: -15000,
      currency: "PHP",
      date: new Date(2026, 0, 3),
      name: "Groceries",
      note: "",
      labels: [],
    },
  };
  hookIndex = 0; hooks = [];
  const expenseTree = ImportReviewEntry({ row: expenseRow, state });
  const expenseTexts = textNodes(expenseTree).flat();
  assert.ok(expenseTexts.includes("-₱150.00"), `Expected -₱150.00 in expense review text, got: ${JSON.stringify(expenseTexts)}`);

  // Case 3: Expense refund with planned +2000 minor units (+₱20.00)
  const refundRow = {
    number: 4,
    cells: ["2026-01-04", "expense", "-20", "Cash", "Food"],
    sourceKey: "tx-3",
    skip: false, repeated: false, duplicate: false,
    transaction: {
      type: "expense",
      accountKey: "cash",
      amount: 2000,
      currency: "PHP",
      date: new Date(2026, 0, 4),
      name: "Refund",
      note: "",
      labels: [],
    },
  };
  hookIndex = 0; hooks = [];
  const refundTree = ImportReviewEntry({ row: refundRow, state });
  const refundTexts = textNodes(refundTree).flat();
  assert.ok(refundTexts.includes("+₱20.00"), `Expected +₱20.00 in refund review text, got: ${JSON.stringify(refundTexts)}`);
});

test("IMP-F01: accounts-only review renders opening date, account name, account type, and opening balance", () => {
  const mapping = { existingId: "", name: "Savings", accountTypeId: "savings", currency: "PHP", openingBalance: "5000", balanceDate: "2026-01-01" };
  state = {
    step: "review",
    options: {
      kind: "accounts", source: "",
      columns: { account: 0, openingBalance: 1, balanceDate: 2 },
      defaultAccount: "", defaultCurrency: "PHP", dateFormat: "ymd", decimal: ".",
      accounts: { savings: mapping }, categories: {}, decisions: {},
    },
    file: { document: { headers: ["Account", "Opening Balance", "Opening Date"], rows: [{ number: 2, cells: ["Savings", "5000", "2026-01-01"] }] } },
    catalog: { accounts: [], accountTypes: [{ id: "savings", name: "Savings Account", creditCard: false }], categories: [], currencies: ["PHP"] },
    preview: {
      rows: [],
      accounts: [
        {
          key: "savings", id: null, name: "Savings", accountTypeId: "savings", currency: "PHP",
          openingBalance: 500000, balanceDate: new Date(2026, 0, 1), currentBalance: 500000,
        },
      ],
      balances: [], ready: true, accepted: 1, skipped: 0, errors: 0, income: {}, expense: {}, signature: "sig",
    },
    accountNames: ["Savings"],
    categoryNames: [],
    busy: false,
    loading: false,
    isPro: false,
    updateRow: () => {},
  };

  const accountRow = { number: 2, cells: ["Savings", "5000", "2026-01-01"], sourceKey: "acc-1", skip: false, repeated: false, duplicate: false };
  hookIndex = 0; hooks = [];
  const tree = ImportReviewEntry({ row: accountRow, state });
  const texts = textNodes(tree).flat();

  // Date must be formatted opening date, not "Row 2"
  assert.ok(texts.includes("2026-01-01"), `Expected 2026-01-01, got: ${JSON.stringify(texts)}`);
  // Name must be account name, not "Row 2"
  assert.ok(texts.includes("Savings"), `Expected Savings, got: ${JSON.stringify(texts)}`);
  // Amount must be formatted opening balance, not blank "PHP "
  assert.ok(texts.includes("₱5,000.00"), `Expected ₱5,000.00, got: ${JSON.stringify(texts)}`);
  // Account type name and opening balance label
  assert.ok(texts.includes("Savings Account"), `Expected Savings Account type, got: ${JSON.stringify(texts)}`);
  assert.ok(texts.includes("dataImport.fields.openingBalance"), `Expected openingBalance label, got: ${JSON.stringify(texts)}`);
});

test("IMP-F01: attention/invalid rows retain raw cell values for editing", () => {
  state = {
    step: "review",
    options: {
      kind: "transactions", source: "",
      columns: { date: 0, type: 1, amount: 2, account: 3 },
      defaultAccount: "Cash", defaultCurrency: "PHP", dateFormat: "ymd", decimal: ".",
      accounts: {}, categories: {}, decisions: {},
    },
    file: { document: { headers: ["Date", "Type", "Amount", "Account"], rows: [] } },
    catalog: { accounts: [], accountTypes: [], categories: [], currencies: ["PHP"] },
    accountNames: ["Cash"],
    categoryNames: [],
    busy: false,
    loading: false,
    isPro: false,
    updateRow: () => {},
  };

  const invalidRow = {
    number: 2,
    cells: ["bad-date", "expense", "not-a-number", "Cash"],
    sourceKey: "bad-1",
    issue: "amount",
    skip: false, repeated: false, duplicate: false,
  };
  hookIndex = 0; hooks = [];
  const tree = ImportReviewEntry({ row: invalidRow, state });
  const texts = textNodes(tree).flat();

  assert.ok(texts.includes("bad-date"), `Expected raw bad-date, got: ${JSON.stringify(texts)}`);
  assert.ok(texts.some((t) => typeof t === "string" && t.includes("not-a-number")), `Expected raw not-a-number, got: ${JSON.stringify(texts)}`);
});

test("IMP-F02: single-row editing does not scan whole 1,000-row document on render or keystrokes", () => {
  const mappingModule = require("../utils/prepare-import-mappings.ts");
  const originalPrepare = mappingModule.prepareImportMappings;
  const recordedCalls = [];
  mappingModule.prepareImportMappings = (doc, opts, cat) => {
    recordedCalls.push({ rowCount: doc.rows.length, options: opts });
    return originalPrepare(doc, opts, cat);
  };

  try {
    const cashMapping = { existingId: "", name: "Cash", accountTypeId: "wallet", currency: "PHP", openingBalance: "1000", balanceDate: "2026-01-01" };
    const row = { number: 2, cells: ["2026-01-02", "expense", "150", "Cash", "Food"], sourceKey: "tx-2", skip: false, repeated: false, duplicate: false };
    const thousandRows = Array.from({ length: 1000 }, (_, i) => ({ number: i + 2, cells: ["2026-01-02", "expense", "150", "Cash", "Food"] }));

    state = {
      step: "review",
      options: {
        kind: "transactions", source: "",
        columns: { date: 0, type: 1, amount: 2, account: 3, category: 4 },
        defaultAccount: "Cash", defaultCurrency: "PHP", dateFormat: "ymd", decimal: ".",
        accounts: { cash: cashMapping }, categories: { '["expense","food",""]': "food-id" }, decisions: {},
      },
      file: { document: { headers: ["Date", "Type", "Amount", "Account", "Category"], rows: thousandRows } },
      catalog: { accounts: [], accountTypes: [{ id: "wallet", name: "Wallet", creditCard: false }], categories: [{ id: "food-id", name: "Food", type: "expense", parentId: null }], currencies: ["PHP"] },
      accountNames: ["Cash"],
      categoryNames: ["Food"],
      busy: false,
      loading: false,
      isPro: false,
      updateRow: () => {},
    };

    hookIndex = 0; hooks = [];
    let tree = ImportReviewEntry({ row, state });

    // Open editor
    const editButton = walk(tree, (n) => n.type === "ImportAction" && n.props.label === "dataImport.wizard.editEntry");
    editButton.props.onPress();
    hookIndex = 0;
    tree = ImportReviewEntry({ row, state });

    // Type in amount input
    const amountInput = walk(tree, (n) => n.type === "ImportInput" && n.props.label === "dataImport.fields.amount");
    amountInput.props.onChange("125.50");
    hookIndex = 0;
    tree = ImportReviewEntry({ row, state });

    // Verify that NO call was made passing the entire 1,000-row file
    const thousandRowCalls = recordedCalls.filter((c) => c.rowCount === 1000);
    assert.equal(thousandRowCalls.length, 0, `Expected 0 calls with 1000 rows, but got: ${thousandRowCalls.length}`);

    // Verify that typing an amount did not call prepareImportMappings at all
    assert.equal(recordedCalls.length, 0, `Expected 0 prepareImportMappings calls for already-mapped row, got: ${recordedCalls.length}`);

    // Expand optional fields and change account to a new unmapped account
    const showOptional = walk(tree, (n) => n.type === "ImportAction" && n.props.label === "dataImport.wizard.showOptional");
    assert.ok(showOptional);
    showOptional.props.onPress();
    hookIndex = 0;
    tree = ImportReviewEntry({ row, state });

    const accountInput = walk(tree, (n) => n.type === "ImportInput" && n.props.label === "dataImport.fields.account");
    assert.ok(accountInput);
    accountInput.props.onChange("NewBank");
    hookIndex = 0;
    tree = ImportReviewEntry({ row, state });

    // Verify prepareImportMappings was called for the new account, but ONLY with the 1-row document
    assert.equal(recordedCalls.length, 1, `Expected 1 call for new unmapped account, got: ${recordedCalls.length}`);
    assert.equal(recordedCalls[0].rowCount, 1, `Expected rowCount 1, got: ${recordedCalls[0].rowCount}`);
  } finally {
    mappingModule.prepareImportMappings = originalPrepare;
  }
});

test("IMP-F03: editor remains open while pending and preserves draft inputs if correction fails", async () => {
  let resolveUpdate;
  let updatePromise;
  const updateCalls = [];

  const row = { number: 2, cells: ["2026-01-02", "expense", "150", "Cash", "Food"], sourceKey: "tx-fail", skip: false, repeated: false, duplicate: false };
  const mapping = { existingId: "", name: "Cash", accountTypeId: "wallet", currency: "PHP", openingBalance: "1000", balanceDate: "2026-01-01" };

  state = {
    step: "review",
    options: {
      kind: "transactions", source: "",
      columns: { date: 0, type: 1, amount: 2, account: 3, category: 4 },
      defaultAccount: "Cash", defaultCurrency: "PHP", dateFormat: "ymd", decimal: ".",
      accounts: { cash: mapping }, categories: {}, decisions: {},
    },
    file: { document: { headers: ["Date", "Type", "Amount", "Account", "Category"], rows: [{ number: 2, cells: row.cells }] } },
    catalog: { accounts: [], accountTypes: [{ id: "wallet", name: "Wallet", creditCard: false }], categories: [], currencies: ["PHP"] },
    accountNames: ["Cash"],
    categoryNames: ["Food"],
    busy: false,
    loading: false,
    isPro: false,
    error: null,
    updateRow: (...args) => {
      updateCalls.push(args);
      updatePromise = new Promise((resolve) => {
        resolveUpdate = resolve;
      });
      return updatePromise;
    },
  };

  hookIndex = 0; hooks = [];
  let tree = ImportReviewEntry({ row, state });

  // Open editor
  walk(tree, (n) => n.type === "ImportAction" && n.props.label === "dataImport.wizard.editEntry").props.onPress();
  hookIndex = 0;
  tree = ImportReviewEntry({ row, state });

  // Modify amount to 199.99
  const amountInput = walk(tree, (n) => n.type === "ImportInput" && n.props.label === "dataImport.fields.amount");
  amountInput.props.onChange("199.99");
  hookIndex = 0;
  tree = ImportReviewEntry({ row, state });

  // Trigger onSave / apply
  const formModal = walk(tree, (n) => n.type === "FullScreenFormModal");
  formModal.props.onSave();
  hookIndex = 0;
  tree = ImportReviewEntry({ row, state });

  // Before promise resolves: modal must remain VISIBLE and PENDING
  const pendingModal = walk(tree, (n) => n.type === "FullScreenFormModal");
  assert.equal(pendingModal.props.visible, true, "Modal must stay visible while apply is pending");
  assert.equal(pendingModal.props.pending, true, "Modal must be in pending state while apply is running");

  // Simulate failure: updateRow resolves with false
  resolveUpdate(false);
  await updatePromise;
  await new Promise((resolve) => setImmediate(resolve));
  hookIndex = 0;
  tree = ImportReviewEntry({ row, state });

  // After failure: modal must STILL be visible and user's draft amount 199.99 must be preserved
  const failedModal = walk(tree, (n) => n.type === "FullScreenFormModal");
  assert.equal(failedModal.props.visible, true, "Modal must remain open after apply failure");
  const preservedInput = walk(tree, (n) => n.type === "ImportInput" && n.props.label === "dataImport.fields.amount");
  assert.equal(preservedInput.props.value, "199.99", "User's edited value must not be lost on failure");

  // Retry: updateRow resolves with true
  failedModal.props.onSave();
  resolveUpdate(true);
  await updatePromise;
  await new Promise((resolve) => setImmediate(resolve));
  hookIndex = 0;
  tree = ImportReviewEntry({ row, state });

  // After success: modal closes
  const successModal = walk(tree, (n) => n.type === "FullScreenFormModal");
  assert.equal(successModal.props.visible, false, "Modal must close after successful apply");
});

test("IMP-F04: history card bounds details by default and expands on user request", () => {
  const excluded = Array.from({ length: 999 }, (_, i) => ({ row: i + 1, reason: "repeated" }));
  const batch = {
    id: "batch-1",
    fileName: "large-import.csv",
    kind: "transactions",
    source: "Bank",
    importedCount: 1,
    skippedCount: 999,
    summaryJson: JSON.stringify({ accounts: [{ name: "Checking", currency: "PHP", balance: 5000 }], excluded }),
    createdAt: new Date("2026-01-01T00:00:00Z"),
  };

  state.step = "history";
  state.history = [batch];

  hookIndex = 0;
  let tree = DataImportScreen();

  const flatList = walk(tree, (entry) => entry.type === "FlatList");
  assert.ok(flatList, "FlatList should be present");

  // Render the history card
  let card = flatList.props.renderItem({ item: { key: batch.id, kind: "history", index: 0 } });

  // Count Text elements in collapsed card
  let textElements = [];
  walk(card, (node) => {
    if (node.type === "Text") textElements.push(node);
  });

  // Must be bounded: file name, timestamp, counts summary (< 5 Text elements, NOT 1,002!)
  assert.ok(textElements.length <= 5, `Expected <= 5 Text elements when collapsed, got ${textElements.length}`);

  // Find the toggle button
  const toggleAction = walk(card, (node) => node.type === "ImportAction" && node.props.label === "dataImport.ui.showDetails");
  assert.ok(toggleAction, "Show details action must be present when details exist");

  // Press show details
  toggleAction.props.onPress();

  // Re-render screen to reflect state update
  hookIndex = 0;
  tree = DataImportScreen();
  const updatedList = walk(tree, (entry) => entry.type === "FlatList");
  card = updatedList.props.renderItem({ item: { key: batch.id, kind: "history", index: 0 } });

  // Count Text elements in expanded card
  textElements = [];
  walk(card, (node) => {
    if (node.type === "Text") textElements.push(node);
  });

  // Expanded card must contain the itemized excluded elements (> 900)
  assert.ok(textElements.length >= 1000, `Expected >= 1000 Text elements when expanded, got ${textElements.length}`);

  // Toggle button should now say hide details
  const hideAction = walk(card, (node) => node.type === "ImportAction" && node.props.label === "dataImport.ui.hideDetails");
  assert.ok(hideAction, "Hide details action must be present when expanded");

  // Collapse it back
  hideAction.props.onPress();
  hookIndex = 0;
  tree = DataImportScreen();
  const collapsedList = walk(tree, (entry) => entry.type === "FlatList");
  card = collapsedList.props.renderItem({ item: { key: batch.id, kind: "history", index: 0 } });

  textElements = [];
  walk(card, (node) => {
    if (node.type === "Text") textElements.push(node);
  });
  assert.ok(textElements.length <= 5, `Expected <= 5 Text elements after collapsing back, got ${textElements.length}`);
});

test("IMP-F05: backupAttachments / backupSizeLimit errors offer explicit records-only confirmation and done screen discloses coverage", async () => {
  const commitCalls = [];
  state = {
    step: "review",
    error: "backupAttachments",
    busy: false,
    loading: false,
    previewPending: false,
    isPro: false,
    file: { name: "ledger.csv", hash: "h", document: { headers: ["Date"], rows: [{ number: 2, cells: ["2026-01-01"] }] } },
    catalog: { accounts: [], accountTypes: [], categories: [], currencies: ["PHP"], fingerprints: [], sourceKeys: [] },
    options: { kind: "transactions", source: "CSV", columns: {}, dateFormat: "ymd", decimal: ".", defaultCurrency: "PHP", defaultAccount: "", transferMode: "single", accounts: {}, categories: {}, decisions: {} },
    preview: { rows: [], accounts: [], balances: [], ready: true, accepted: 1, skipped: 0, errors: 0, income: {}, expense: {}, signature: "sig" },
    history: [],
    accountNames: [],
    categoryNames: [],
    result: null,
    reload: () => {},
    restart: () => {},
    setStep: () => {},
    commit: async (opts) => {
      commitCalls.push(opts);
      return true;
    },
  };

  hooks = [];
  hookIndex = 0;
  let tree = DataImportScreen();
  const flatList = walk(tree, (n) => n.type === "FlatList");
  const header = flatList.props.ListHeaderComponent;
  const headerTexts = textNodes(header).flat();
  assert.ok(headerTexts.includes("dataImport.errors.backupAttachments"));

  // Recovery CTA must appear for backupAttachments on ready review step
  const proceedBtn = walk(header, (n) => n.type === "ImportAction" && n.props.label === "dataImport.backupRecovery.proceedRecordsOnly");
  assert.ok(proceedBtn, "Expected records-only recovery button in error banner");
  proceedBtn.props.onPress();

  // Re-render to observe open consent ConfirmModal
  hookIndex = 0;
  tree = DataImportScreen();
  const recoveryModal = walk(
    tree,
    (n) => n.type === "ConfirmModal" && n.props.title === "dataImport.backupRecovery.title",
  );
  assert.ok(recoveryModal, "Expected records-only ConfirmModal");
  assert.equal(recoveryModal.props.visible, true);
  assert.equal(recoveryModal.props.message, "dataImport.backupRecovery.messageAttachments");

  // Confirming invokes commit with allowRecordsOnlySafetyBackup: true
  await recoveryModal.props.onConfirm();
  assert.deepEqual(commitCalls, [{ allowRecordsOnlySafetyBackup: true }]);

  // Done step with records-only safety backup discloses recoveryRecordsOnly
  state.step = "done";
  state.error = null;
  state.result = { imported: 1, skipped: 0, safetyBackupCoverage: "legacy-records-only" };
  hookIndex = 0;
  tree = DataImportScreen();
  const doneHeader = walk(tree, (n) => n.type === "FlatList").props.ListHeaderComponent;
  const doneTexts = textNodes(doneHeader).flat();
  assert.ok(doneTexts.includes("dataImport.recoveryRecordsOnly"), "Expected records-only recovery disclosure on Done screen");
  assert.ok(!doneTexts.includes("dataImport.recovery"), "Should not show full-backup recovery message when records-only");

  // Done step with full safety backup shows standard recovery message
  state.result = { imported: 1, skipped: 0, safetyBackupCoverage: "included" };
  hookIndex = 0;
  tree = DataImportScreen();
  const fullDoneHeader = walk(tree, (n) => n.type === "FlatList").props.ListHeaderComponent;
  const fullDoneTexts = textNodes(fullDoneHeader).flat();
  assert.ok(fullDoneTexts.includes("dataImport.recovery"), "Expected standard recovery message when attachments were included");
});


