const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "../../..");
const resolve = Module._resolveFilename;
const load = Module._load;

let windowDims = { width: 390, fontScale: 1 };
let activeLang = "en";
let state;
let hooks = [];
let hookIndex = 0;

const theme = {
  colors: {
    background: "#fff",
    surface: "#fff",
    surfaceMuted: "#f5f5f5",
    border: "#ddd",
    borderStrong: "#bbb",
    primary: "#007AFF",
    onPrimary: "#fff",
    danger: "#dc2626",
    textPrimary: "#111",
    textSecondary: "#555",
    textMuted: "#888",
  },
  spacing: { xs: 4, sm: 8, md: 12, lg: 16 },
  borderRadius: { small: 4, medium: 8, large: 12, round: 999 },
  typography: {
    fontSize: { xs: 12, sm: 14, base: 16, xl: 20 },
    lineHeight: { sm: 18, base: 22 },
  },
};

Module._resolveFilename = function (request, parent, ...args) {
  return resolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...args,
  );
};

const jsx = (type, props) => ({ type, props });

Module._load = function (request, ...args) {
  if (request === "react") {
    return {
      createContext: () => ({ Provider: "Provider" }),
      useCallback: (fn) => fn,
      useEffect: () => {},
      useMemo: (fn) => fn(),
      useRef: (val) => ({ current: val }),
      useState: (initial) => {
        const index = hookIndex++;
        if (!Object.hasOwn(hooks, index)) {
          hooks[index] = typeof initial === "function" ? initial() : initial;
        }
        return [
          hooks[index],
          (value) => {
            hooks[index] =
              typeof value === "function" ? value(hooks[index]) : value;
          },
        ];
      },
    };
  }
  if (request === "react/jsx-runtime") {
    return { jsx, jsxs: jsx, Fragment: "Fragment" };
  }
  if (request === "react-native") {
    return {
      View: "View",
      Text: "Text",
      TextInput: "TextInput",
      Pressable: "Pressable",
      ActivityIndicator: "ActivityIndicator",
      FlatList: "FlatList",
      KeyboardAvoidingView: "KeyboardAvoidingView",
      Keyboard: { dismiss: () => {} },
      Platform: { OS: "android" },
      StyleSheet: { create: (styles) => styles },
      useWindowDimensions: () => windowDims,
    };
  }
  if (request === "expo-router/react-navigation") {
    return { usePreventRemove: () => {} };
  }
  if (request === "expo-router") {
    return {
      useRouter: () => ({ back: () => {}, replace: () => {} }),
      useNavigation: () => ({ dispatch: () => {} }),
    };
  }
  if (request === "react-native-safe-area-context") {
    return { useSafeAreaInsets: () => ({ bottom: 0 }) };
  }
  if (request === "@/hooks/use-app-theme") {
    return {
      useAppTheme: () => theme,
      useThemeStyles: (factory) => factory(theme),
    };
  }
  if (request === "@/infrastructure/localization") {
    return {
      useLocalization: () => ({
        t: (key) => key,
        activeLanguage: { code: activeLang },
      }),
    };
  }
  if (request === "@/modules/accounts") {
    return {
      AccountPickerModal: "AccountPickerModal",
      AccountTypeFormModal: "AccountTypeFormModal",
      AccountTypePickerModal: "AccountTypePickerModal",
      useAccountMutations: () => ({}),
    };
  }
  if (request === "@/modules/categories") {
    return { CategoryPickerModal: "CategoryPickerModal" };
  }
  if (request === "@/modules/chat-with-kai") {
    return { matchCategoryWithKnowledge: () => ({ category: { id: "exp-1" } }) };
  }
  if (request === "@/modules/onboarding") {
    return { useWorkspace: () => ({ state: { mode: "personal" } }) };
  }
  if (request === "@/modules/pro") {
    return { PRO_LIMITS: { FREE_MAX_ACCOUNTS: 5 }, ProFeatureModal: "ProFeatureModal" };
  }
  if (request === "../hooks/use-data-import") {
    return { useDataImport: () => state };
  }
  if (request === "@/modules/walkthrough") {
    return {
      DraggableTourChip: "DraggableTourChip",
      DataImportWalkthroughOverlay: "DataImportWalkthroughOverlay",
      useDataImportWalkthrough: () => ({ isWalkthroughActive: false }),
      WalkthroughRegistryProvider: ({ children }) => children,
      WalkthroughTarget: ({ children }) => children,
    };
  }
  if (request.startsWith("@/components/")) {
    const names = {
      "page-container": "PageLoadingState",
      "app-button": "AppButton",
      "confirm-modal": "ConfirmModal",
      "info-modal": "InfoModal",
      "modal-screen-header": "ModalScreenHeader",
      "full-screen-form-modal": "FullScreenFormModal",
      "keyboard-aware-form": "KeyboardAwareForm",
      "date-picker-modal": "DatePickerModal",
      "screen-title-with-help": "HelpIconButton",
    };
    const name = names[request.split("/").pop()];
    return { [name]: name };
  }
  if (request === "lucide-react-native") {
    return new Proxy({}, { get: (_, prop) => prop });
  }
  return load.call(this, request, ...args);
};

require.extensions[".ts"] = require.extensions[".tsx"] = (module, filename) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(filename, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
      },
      fileName: filename,
    }).outputText,
    filename,
  );

const {
  ImportCategoryCard,
  ImportAccountCard,
} = require("../components/import-matching-cards.tsx");
const {
  ImportChip,
  ImportFieldButton,
} = require("../components/import-controls.tsx");
const { ImportReviewEntry } = require("../components/import-review-entry.tsx");
const {
  DataImportScreenContent,
} = require("../screens/data-import-screen.tsx");

function flattenStyle(style) {
  if (!style) return {};
  if (Array.isArray(style)) {
    return Object.assign({}, ...style.map(flattenStyle));
  }
  if (typeof style === "function") return flattenStyle(style({ pressed: false }));
  return typeof style === "object" ? style : {};
}

function findAll(node, predicate, out = []) {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const child of node) findAll(child, predicate, out);
    return out;
  }
  if (predicate(node)) out.push(node);
  if (node.props) {
    for (const value of Object.values(node.props)) {
      findAll(value, predicate, out);
    }
  }
  return out;
}

function textContent(node) {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textContent).join("");
  if (node && typeof node === "object" && node.props) {
    return textContent(node.props.children);
  }
  return "";
}

beforeEach(() => {
  windowDims = { width: 390, fontScale: 1 };
  activeLang = "en";
  hooks = [];
  hookIndex = 0;
  state = {
    step: "columns",
    options: {
      kind: "transactions",
      source: "",
      columns: { date: 0, amount: 1, account: 2 },
      dateFormat: "ymd",
      decimal: ".",
      defaultCurrency: "PHP",
      defaultAccount: "",
      transferMode: "single",
      accounts: {},
      categories: {},
      decisions: {},
    },
    file: {
      name: "statement.csv",
      hash: "h",
      document: {
        headers: ["Date", "Amount", "Account"],
        rows: [{ number: 2, cells: ["2026-01-02", "100", "Cash"] }],
      },
    },
    catalog: {
      accounts: [],
      accountTypes: [{ id: "cc", name: "Credit Card", creditCard: true }],
      pickerAccountTypes: [{ id: "cc", name: "Credit Card", accountGroup: "liability" }],
      categories: [],
      pickerCategories: [{ id: "exp-1", name: "Food", type: "expense" }],
      currencies: ["PHP"],
      fingerprints: [],
      sourceKeys: [],
    },
    history: [],
    accountNames: [],
    categoryNames: [],
    busy: false,
    loading: false,
    previewPending: false,
    isPro: false,
    preview: null,
    analysis: null,
    error: null,
    result: null,
    patch: () => {},
    account: () => {},
    category: () => {},
    reload: () => {},
    restart: () => {},
    setStep: () => {},
  };
});

test("IMP-F06: ImportCategoryCard bounds long unbroken parent/child category names inside card", () => {
  const longParent = "P".repeat(50);
  const longChild = "C".repeat(50);
  const tree = ImportCategoryCard({
    category: { key: "income:p:c", type: "income", parent: longParent, name: longChild },
    state,
  });

  const nameText = findAll(
    tree,
    (n) => n.type === "Text" && textContent(n).includes(`${longParent} / ${longChild}`),
  )[0];
  assert.ok(nameText, "Category name text must render");
  const nameStyle = flattenStyle(nameText.props.style);
  assert.equal(nameStyle.flexShrink, 1, "Category name text must shrink to wrap inside card");
  assert.equal(nameStyle.minWidth, 0, "Category name text must set minWidth: 0");

  // Parent inner row of Category label + name must also constrain maxWidth and wrap
  const categoryRow = findAll(
    tree,
    (n) =>
      n.type === "View" &&
      Array.isArray(n.props.children) &&
      n.props.children.some((c) => c === nameText),
  )[0];
  assert.ok(categoryRow, "Category inner row must exist");
  const rowStyle = flattenStyle(categoryRow.props.style);
  assert.equal(rowStyle.maxWidth, "100%");
  assert.equal(rowStyle.flexShrink, 1);
  assert.equal(rowStyle.flexWrap, "wrap");
  assert.equal(rowStyle.minWidth, 0);
});

test("IMP-F06: ImportFieldButton, ImportChip, and ImportAccountCard keep controls bounded for long names", () => {
  const fieldTree = ImportFieldButton({
    label: "Account",
    value: "A".repeat(100),
    onPress: () => {},
  });
  const valueText = findAll(
    fieldTree,
    (n) => n.type === "Text" && textContent(n) === "A".repeat(100),
  )[0];
  const valueStyle = flattenStyle(valueText.props.style);
  assert.equal(valueStyle.flex, 1);
  assert.equal(valueStyle.minWidth, 0);
  assert.equal(valueStyle.flexShrink, 1);

  const chipTree = ImportChip({ label: "Previously imported", tone: "excluded" });
  assert.equal(flattenStyle(chipTree.props.style).maxWidth, "100%");
  const chipText = findAll(chipTree, (n) => n.type === "Text")[0];
  assert.equal(flattenStyle(chipText.props.style).flexShrink, 1);

  state.options.accounts = {
    card: {
      existingId: "",
      name: "Card",
      accountTypeId: "cc",
      currency: "PHP",
      openingBalance: "0",
      balanceDate: "2026-01-01",
    },
  };
  const cardTree = ImportAccountCard({ name: "Card", state });
  const ccTitle = findAll(
    cardTree,
    (n) => n.type === "Text" && textContent(n) === "dataImport.wizard.creditCardDetailsTitle",
  )[0];
  assert.ok(ccTitle);
  assert.equal(flattenStyle(ccTitle.props.style).flexShrink, 1);
  assert.equal(flattenStyle(ccTitle.props.style).minWidth, 0);
});

test("IMP-F06: wide ImportReviewEntry bounds every flex column with minWidth: 0 and localizes archived label", () => {
  state.options.kind = "accounts";
  state.options.columns = { account: 0, openingBalance: 1, balanceDate: 2 };
  state.options.accounts = {
    vault: {
      existingId: "",
      name: "V".repeat(100),
      accountTypeId: "cc",
      currency: "PHP",
      openingBalance: "999999999.99",
      balanceDate: "2026-01-01",
    },
  };
  state.preview = {
    accounts: [
      {
        key: "vault",
        id: null,
        name: "V".repeat(100),
        accountTypeId: "cc",
        currency: "PHP",
        openingBalance: 99999999999,
        balanceDate: new Date(2026, 0, 1),
        currentBalance: 99999999999,
        isArchived: true,
      },
    ],
    rows: [],
    balances: [],
    ready: true,
    accepted: 1,
    skipped: 0,
    errors: 0,
    income: {},
    expense: {},
    signature: "sig",
  };

  const row = {
    number: 2,
    cells: ["Vault", "999999999.99", "2026-01-01"],
    sourceKey: "acc-1",
    skip: false,
    repeated: false,
    duplicate: false,
  };
  const wideTree = ImportReviewEntry({ row, state, wide: true });
  const rowContainer = wideTree.props.children[0];
  assert.equal(flattenStyle(rowContainer.props.style).flexDirection, "row");
  for (const child of rowContainer.props.children) {
    const childStyle = flattenStyle(child.props.style);
    assert.ok(childStyle.flex > 0, "Each wide column must have flex > 0");
    assert.equal(childStyle.minWidth, 0, "Each wide column must set minWidth: 0");
  }

  // Archived status must use localized translation key rather than hardcoded English
  const allTexts = findAll(wideTree, (n) => n.type === "Text").map(textContent);
  assert.ok(
    allTexts.some((txt) => txt.includes("dataImport.ui.archived")),
    `Expected localized archived key, got ${JSON.stringify(allTexts)}`,
  );
  assert.ok(
    !allTexts.some((txt) => txt.includes(" · Archived")),
    "Must not render hardcoded English ' · Archived'",
  );
});

test("IMP-F06: DataImportScreen stacks column mapping on 320px/large fontScale, drops wide table at >=150%, bounds titleRow, and localizes history", () => {
  // 1. Compact phone (320px): mappingRow stacks vertically and titleRow heading flex-shrinks
  windowDims = { width: 320, fontScale: 1 };
  hooks = [];
  hookIndex = 0;
  let tree = DataImportScreenContent();
  let flatList = findAll(tree, (n) => n.type === "FlatList")[0];
  let header = flatList.props.ListHeaderComponent;

  const titleHeading = findAll(
    header,
    (n) => n.type === "Text" && n.props.accessibilityRole === "header",
  )[0];
  const headingStyle = flattenStyle(titleHeading.props.style);
  assert.equal(headingStyle.flex, 1);
  assert.equal(headingStyle.minWidth, 0);

  const mappingRow = findAll(
    header,
    (n) => n.type === "View" && flattenStyle(n.props.style).borderBottomWidth === 1,
  )[0];
  assert.ok(mappingRow, "Expected column mapping row");
  assert.equal(
    flattenStyle(mappingRow.props.style).flexDirection,
    "column",
    "Compact 320px width must stack mappingRow vertically",
  );

  // 2. Wide tablet (1100px) at normal fontScale (1.0) uses wide table with minWidth: 0 headers,
  //    but drops to stacked card layout at fontScale >= 1.5
  state.step = "review";
  state.preview = {
    rows: [],
    accounts: [],
    balances: [{ key: "cash", name: "Cash", currency: "PHP", before: 100000, after: 250000 }],
    ready: true,
    accepted: 1,
    skipped: 0,
    errors: 0,
    income: { PHP: 150000 },
    expense: {},
    signature: "sig",
  };
  windowDims = { width: 1100, fontScale: 1 };
  hooks = [];
  hookIndex = 0;
  tree = DataImportScreenContent();
  header = findAll(tree, (n) => n.type === "FlatList")[0].props.ListHeaderComponent;
  const wideHeaderTexts = findAll(
    header,
    (n) => n.type === "Text" && textContent(n) === "dataImport.ui.status",
  );
  assert.equal(wideHeaderTexts.length, 1, "Wide table header renders at 1100px & 1.0 fontScale");
  assert.equal(flattenStyle(wideHeaderTexts[0].props.style).minWidth, 0);

  windowDims = { width: 1100, fontScale: 1.5 };
  hooks = [];
  hookIndex = 0;
  tree = DataImportScreenContent();
  header = findAll(tree, (n) => n.type === "FlatList")[0].props.ListHeaderComponent;
  assert.equal(
    findAll(header, (n) => n.type === "Text" && textContent(n) === "dataImport.ui.status").length,
    0,
    "At 150%+ font scale, review must fall back from 6-column table to stacked cards",
  );

  // 3. History uses activeLanguage.code for toLocaleString and formatCurrency for balances
  activeLang = "es";
  const localeCalls = [];
  const sampleDate = new Date("2026-01-15T10:30:00Z");
  sampleDate.toLocaleString = (locale) => {
    localeCalls.push(locale);
    return `LOCALE:${locale}`;
  };
  state.step = "history";
  state.history = [
    {
      id: "b1",
      fileName: "bank.csv",
      kind: "transactions",
      source: "Bank",
      importedCount: 1,
      skippedCount: 0,
      summaryJson: JSON.stringify({
        accounts: [{ name: "Cash", currency: "PHP", balance: 123456789 }],
      }),
      createdAt: sampleDate,
    },
  ];
  hooks = [];
  hookIndex = 0;
  tree = DataImportScreenContent();
  flatList = findAll(tree, (n) => n.type === "FlatList")[0];
  let card = flatList.props.renderItem({ item: { key: "b1", kind: "history", index: 0 } });
  assert.deepEqual(localeCalls, ["es"], "History timestamp must format with activeLanguage.code");

  // Expand details and confirm grouped currency formatting via formatCurrency
  const showBtn = findAll(
    card,
    (n) => n.props?.label === "dataImport.ui.showDetails",
  )[0];
  assert.ok(showBtn);
  showBtn.props.onPress();
  hookIndex = 0;
  tree = DataImportScreenContent();
  flatList = findAll(tree, (n) => n.type === "FlatList")[0];
  card = flatList.props.renderItem({ item: { key: "b1", kind: "history", index: 0 } });
  const cardTexts = findAll(card, (n) => n.type === "Text").map(textContent);
  assert.ok(
    cardTexts.some((txt) => txt.includes("₱1,234,567.89")),
    `Expected grouped formatCurrency output, got ${JSON.stringify(cardTexts)}`,
  );
});
