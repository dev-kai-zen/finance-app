const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "../../..");

function harness(file, dependencies) {
  const slots = [];
  let cursor = 0;
  let effects = [];
  const cleanups = [];
  const same = (a, b) =>
    a && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
  const react = {
    memo: (component) => component,
    createContext: (defaultValue) => ({
      Provider: ({ value, children }) => ({ type: "ContextProvider", props: { value, children } }),
      _currentValue: defaultValue,
    }),
    useState(initial) {
      const i = cursor++;
      if (!(i in slots)) {
        slots[i] = typeof initial === "function" ? initial() : initial;
      }
      return [
        slots[i],
        (value) => {
          slots[i] = typeof value === "function" ? value(slots[i]) : value;
        },
      ];
    },
    useRef(initial) {
      const i = cursor++;
      return slots[i] ?? (slots[i] = { current: initial });
    },
    useMemo(create, deps) {
      const i = cursor++;
      if (!same(slots[i]?.deps, deps)) slots[i] = { deps, value: create() };
      return slots[i].value;
    },
    useCallback(callback, deps) {
      return react.useMemo(() => callback, deps);
    },
    useEffect(effect, deps) {
      const i = cursor++;
      if (!same(slots[i], deps)) {
        slots[i] = deps;
        effects.push(() => {
          cleanups[i]?.();
          cleanups[i] = effect();
        });
      }
    },
  };
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(fs.readFileSync(path.join(__dirname, file), "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText,
    {
      exports,
      Error,
      process: { env: {} },
      setTimeout,
      clearTimeout,
      require(name) {
        if (name === "react") return { ...react, default: react };
        if (name === "react/jsx-runtime") {
          return {
            jsx: (type, props) => ({ type, props }),
            jsxs: (type, props) => ({ type, props }),
            Fragment: "Fragment",
          };
        }
        if (!(name in dependencies)) {
          throw Error("Unexpected dependency: " + name);
        }
        return dependencies[name];
      },
    },
  );
  return {
    render(fn) {
      cursor = 0;
      const value = fn(exports);
      const pending = effects;
      effects = [];
      pending.forEach((run) => run());
      return value;
    },
    unmount() {
      cleanups.forEach((cleanup) => cleanup?.());
    },
  };
}

function findAll(tree, predicate, results = []) {
  if (!tree || typeof tree !== "object") return results;
  if (predicate(tree)) results.push(tree);
  const children = tree.props?.children;
  for (const child of Array.isArray(children) ? children : [children]) {
    findAll(child, predicate, results);
  }
  return results;
}

// Migrated-SQLite setup for production currency mutation & preference rollback tests
let sqlite;
let database;
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

const createMock = () => {
  const fn = () => createMock();
  return new Proxy(fn, {
    get: (_target, property) => {
      if (property === Symbol.toPrimitive) return () => "";
      return createMock();
    },
  });
};

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

Module._load = function (request, parent, ...rest) {
  if (
    request.startsWith("expo") ||
    request.startsWith("@expo") ||
    request.startsWith("react-native") ||
    request === "lucide-react-native"
  ) {
    return createMock();
  }
  if (request.endsWith("database-provider") || request.endsWith("drizzle/migrations")) {
    return { DatabaseProvider: () => null, default: {} };
  }
  if (request === "@/infrastructure/database/client") {
    return {
      get db() {
        return database;
      },
    };
  }
  if (request === "@/infrastructure/sync" || request.startsWith("@/infrastructure/sync/")) {
    return { queueDebouncedQuickSync() {} };
  }
  return originalLoad.call(this, request, parent, ...rest);
};

require.extensions[".ts"] = require.extensions[".tsx"] = (module, filename) => {
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      jsx: ts.JsxEmit.ReactJSX,
    },
    fileName: filename,
  }).outputText;
  module._compile(code, filename);
};

const { drizzle } = require("drizzle-orm/expo-sqlite");
const schema = require("@/infrastructure/database/schema");
const { seedCurrenciesIfEmpty } = require("@/modules/currencies/services/seed-currencies.service");
const { createCurrency } = require("@/modules/currencies/services/create-currency.service");
const { updateCurrency } = require("@/modules/currencies/services/update-currency.service");
const { deleteCurrency } = require("@/modules/currencies/services/delete-currency.service");
const { getCurrencyByCode } = require("@/modules/currencies/repositories/currencies.repository");
const {
  getCurrencyPreferences,
  saveCurrencyPreferences,
} = require("@/modules/currencies/services/currency-preferences.service");
const {
  formatCurrencyError,
  toCurrencyErrorPayload,
} = require("@/modules/currencies/utils/currency-errors");
const { en } = require("@/infrastructure/localization/translations/en");
const { fil } = require("@/infrastructure/localization/translations/fil");
const { es } = require("@/infrastructure/localization/translations/es");

const journal = JSON.parse(
  fs.readFileSync(path.join(root, "../drizzle/meta/_journal.json"), "utf8"),
);
const migrations = journal.entries.map((entry) => ({
  sql: fs
    .readFileSync(path.join(root, "../drizzle", `${entry.tag}.sql`), "utf8")
    .split("--> statement-breakpoint"),
  folderMillis: entry.when,
  hash: "",
  bps: true,
}));

function aliasSelectColumns(query) {
  const selectMatch = /^\s*select\s+(distinct\s+)?/i.exec(query);
  if (!selectMatch) return query;
  const selectStart = selectMatch[0].length;
  let depth = 0;
  let quote = null;
  let fromStart = -1;
  for (let index = selectStart; index < query.length; index += 1) {
    const char = query[index];
    if (quote) {
      if (char === quote && query[index - 1] !== "\\") quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") quote = char;
    else if (char === "(") depth += 1;
    else if (char === ")") depth -= 1;
    else if (depth === 0 && /^\sfrom\s/i.test(query.slice(index))) {
      fromStart = index;
      break;
    }
  }
  if (fromStart < 0) return query;
  const selectList = query.slice(selectStart, fromStart);
  const columns = [];
  let columnStart = 0;
  depth = 0;
  quote = null;
  for (let index = 0; index <= selectList.length; index += 1) {
    const char = selectList[index];
    if (quote) {
      if (char === quote && selectList[index - 1] !== "\\") quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") quote = char;
    else if (char === "(") depth += 1;
    else if (char === ")") depth -= 1;
    else if ((char === "," && depth === 0) || index === selectList.length) {
      columns.push(selectList.slice(columnStart, index).trim());
      columnStart = index + 1;
    }
  }
  return `${query.slice(0, selectStart)}${columns
    .map(
      (column, index) =>
        `${column.replace(/\s+as\s+"[^"]+"\s*$/i, "")} AS "__raw_${index}"`,
    )
    .join(", ")}${query.slice(fromStart)}`;
}

function connect() {
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys=ON");
  database = drizzle(
    {
      execSync(query) {
        sqlite.exec(query);
      },
      prepareSync(query) {
        return {
          executeSync(params) {
            const statement = sqlite.prepare(query);
            if (/^\s*(select|pragma|with)\b/i.test(query) || /\breturning\b/i.test(query)) {
              const rows = statement.all(...params);
              return {
                getAllSync: () => rows,
                getFirstSync: () => rows[0] ?? null,
              };
            }
            const result = statement.run(...params);
            return {
              changes: Number(result.changes),
              lastInsertRowId: Number(result.lastInsertRowid),
            };
          },
          executeForRawResultSync(params) {
            const rows = sqlite.prepare(aliasSelectColumns(query)).all(...params);
            return { getAllSync: () => rows.map((row) => Object.values(row)) };
          },
        };
      },
    },
    { schema },
  );
  database.dialect.migrate(migrations, database.session);
  seedCurrenciesIfEmpty(database);
}

beforeEach(connect);
afterEach(() => sqlite.close());

test("CUR-F05: useCurrencyMutations reports committed create as true even when post-save refresh throws, and distinguishes write errors", () => {
  let shouldThrowRefresh = true;
  let refreshCalls = 0;

  const h = harness("../hooks/use-currency-mutations.ts", {
    "../services/create-currency.service": { createCurrency },
    "../services/update-currency.service": { updateCurrency },
    "../services/delete-currency.service": { deleteCurrency },
    "../utils/currency-errors": { toCurrencyErrorPayload },
  });

  const onSuccess = () => {
    refreshCalls += 1;
    if (shouldThrowRefresh) {
      throw new Error("simulated post-save refresh failure");
    }
  };

  let mutations = h.render((exports) => exports.useCurrencyMutations(onSuccess));
  const ok = mutations.create({
    code: "XTS",
    name: "Test Coin",
    symbol: "T$",
    minorUnitExponent: 2,
  });

  assert.equal(ok, true, "Committed creation must return true even if refresh throws");
  assert.ok(getCurrencyByCode("XTS", database), "XTS must be persisted in SQLite");
  assert.equal(refreshCalls, 1);

  mutations = h.render((exports) => exports.useCurrencyMutations(onSuccess));
  assert.equal(mutations.error, null, "Write error must stay null when commit succeeded");
  assert.match(mutations.refreshError ?? "", /simulated post-save refresh failure/);

  // Genuine write error (duplicate code) returns false, sets write error, and skips onSuccess
  shouldThrowRefresh = false;
  const dupOk = mutations.create({
    code: "XTS",
    name: "Duplicate",
    symbol: "D$",
    minorUnitExponent: 2,
  });
  assert.equal(dupOk, false);
  assert.equal(refreshCalls, 1, "Failed write must not invoke onSuccess");

  mutations = h.render((exports) => exports.useCurrencyMutations(onSuccess));
  assert.ok(mutations.error, "Write error must be populated on rejected write");
  assert.equal(mutations.refreshError, null);

  h.unmount();
});

test("CUR-F05: useCurrencies and useCurrencyOptions recover from initial/second-stage SELECT failures while preserving valid snapshots", () => {
  const scheduled = [];
  let listener = null;
  let shouldFail = true;
  let rows = [{ code: "PHP", name: "Philippine Peso", symbol: "₱", isActive: true }];

  const runDeferredSyncQuery = (options, query) => {
    if (!options.hasCachedResult) options.setLoading(true);
    let cancelled = false;
    scheduled.push(() => {
      if (cancelled) return;
      try {
        query();
        if (!cancelled) options.onMarkLoaded?.();
      } finally {
        if (!cancelled) options.setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  };

  for (const spec of [
    {
      file: "../hooks/use-currencies.ts",
      exportName: "useCurrencies",
      repoDep: "../services/list-currencies-with-usage.service",
      repoFn: "listCurrenciesWithUsage",
    },
    {
      file: "../hooks/use-currency-options.ts",
      exportName: "useCurrencyOptions",
      repoDep: "../repositories/currencies.repository",
      repoFn: "listCurrencies",
    },
  ]) {
    scheduled.length = 0;
    shouldFail = true;
    const h = harness(spec.file, {
      "@/infrastructure/database/database-replacement": {
        subscribeToDatabaseReplacement: (fn) => {
          listener = fn;
          return () => {
            listener = null;
          };
        },
      },
      "@/utils/run-deferred-sync-query": { runDeferredSyncQuery },
      "../services/currency-catalog.service": {
        subscribeToCurrencyCatalogChanges: () => () => {},
      },
      "../services/currency-preferences.service": {
        subscribeToCurrencyPreferences: () => () => {},
      },
      [spec.repoDep]: {
        [spec.repoFn]: () => {
          if (shouldFail) throw new Error("injected SELECT failure");
          return rows;
        },
      },
    });

    // 1. Initial load fails cleanly without uncaught exception
    h.render((exports) => exports[spec.exportName]());
    while (scheduled.length) scheduled.shift()();
    let state = h.render((exports) => exports[spec.exportName]());
    assert.equal(state.loading, false);
    assert.deepEqual(Array.from(state.currencies), []);
    assert.match(state.error ?? "", /injected SELECT failure/);

    // 2. Retry succeeds and clears error
    shouldFail = false;
    state.refresh();
    // Because initial load failed, retry must still show loading state
    assert.equal(h.render((exports) => exports[spec.exportName]()).loading, true);
    while (scheduled.length) scheduled.shift()();
    state = h.render((exports) => exports[spec.exportName]());
    assert.equal(state.loading, false);
    assert.equal(state.error, null);
    assert.equal(state.currencies.length, 1);

    // 3. Second-stage refresh failure preserves the previous valid snapshot
    shouldFail = true;
    state.refresh();
    while (scheduled.length) scheduled.shift()();
    state = h.render((exports) => exports[spec.exportName]());
    assert.equal(state.currencies.length, 1, "Valid snapshot must survive refresh failure");
    assert.match(state.error ?? "", /injected SELECT failure/);

    // 4. Database replacement clears old-workspace snapshot and handles failure safely
    listener();
    while (scheduled.length) scheduled.shift()();
    state = h.render((exports) => exports[spec.exportName]());
    assert.deepEqual(
      Array.from(state.currencies),
      [],
      "Replacement failure must not leak prior workspace rows",
    );
    assert.match(state.error ?? "", /injected SELECT failure/);

    h.unmount();
  }
});

test("CUR-F05: CurrencyCatalogModal and CurrencyPickerModal show Retry on initial error and preserve list on refresh error", () => {
  const styles = new Proxy({}, { get: (_, key) => key });
  const native = Object.fromEntries(
    ["FlatList", "Modal", "Pressable", "ScrollView", "Text", "TextInput", "View"].map((k) => [k, k]),
  );
  native.Keyboard = { dismiss: () => {} };
  native.StyleSheet = { create: (v) => v, hairlineWidth: 1, absoluteFill: {} };

  let pickerState = { currencies: [], loading: false, error: "read failed", refresh: () => { pickerRetries += 1; } };
  let pickerRetries = 0;
  const pickerHarness = harness("../components/currency-picker-modal.tsx", {
    "react-native": native,
    "react-native-keyboard-controller": { KeyboardAvoidingView: "KeyboardAvoidingView" },
    "react-native-safe-area-context": { useSafeAreaInsets: () => ({ bottom: 0 }) },
    "lucide-react-native": { X: "X" },
    "@/hooks/use-app-theme": { useAppTheme: () => ({ spacing: { xl: 20 }, colors: {} }), useThemeStyles: () => styles },
    "@/infrastructure/database/database-replacement": {
      getDatabaseReplacementGeneration: () => 0,
      subscribeToDatabaseReplacement: () => () => {},
    },
    "@/infrastructure/localization": {
      useLocalization: () => ({ t: (k) => k }),
    },
    "@/modules/accounts": { AccountSearchBox: "Search" },
    "@/components/page-container": { PageLoadingState: "Skeleton" },
    "@/utils/schedule-after-paint": { scheduleAfterPaint: (fn) => { fn(); return () => {}; } },
    "../hooks/use-currency-options": { useCurrencyOptions: () => pickerState },
  });

  const renderPicker = () =>
    pickerHarness.render((exports) => {
      const outer = exports.CurrencyPickerModal({
        visible: true,
        selectedCode: "PHP",
        onClose: () => {},
        onSelect: () => {},
      });
      return outer ? outer.type(outer.props) : outer;
    });

  // Initial error renders Retry button, not FlatList
  let tree = renderPicker();
  assert.equal(findAll(tree, (n) => n.type === "FlatList").length, 0);
  const retryBtns = findAll(tree, (n) => n.type === "Pressable" && n.props?.accessibilityLabel === "common.retry");
  assert.equal(retryBtns.length, 1);
  retryBtns[0].props.onPress();
  assert.equal(pickerRetries, 1);

  // Refresh error with cached data keeps FlatList AND shows Retry banner
  pickerState = {
    ...pickerState,
    currencies: [{ code: "PHP", name: "Philippine Peso", symbol: "₱", isActive: true }],
  };
  tree = renderPicker();
  assert.equal(findAll(tree, (n) => n.type === "FlatList").length, 1);
  assert.equal(
    findAll(tree, (n) => n.type === "Pressable" && n.props?.accessibilityLabel === "common.retry").length,
    1,
  );
  pickerHarness.unmount();

  // Catalog modal: initial error and post-save refreshError both expose Retry
  let catalogState = { currencies: [], loading: false, error: "load failed", refresh: () => { catalogRetries += 1; } };
  let catalogRetries = 0;
  let clearedRefresh = 0;
  let catalogMutations = {
    pending: false,
    error: null,
    refreshError: null,
    clearError: () => {},
    clearRefreshError: () => { clearedRefresh += 1; },
    create: () => true,
    update: () => true,
    remove: () => true,
  };
  const catalogHarness = harness("../components/currency-catalog-modal.tsx", {
    "lucide-react-native": { ChevronRight: "ChevronRight", Plus: "Plus" },
    "react-native": native,
    "@/components": {
      ConfirmModal: "ConfirmModal",
      FullScreenFormModal: "FullScreenFormModal",
      InfoModal: "InfoModal",
      NotificationModal: "NotificationModal",
      ScreenTitleWithHelp: "ScreenTitleWithHelp",
    },
    "@/components/page-container": { PageLoadingState: "PageLoadingState" },
    "@/modules/accounts": { AccountSearchBox: "AccountSearchBox" },
    "@/hooks/use-app-theme": { useAppTheme: () => ({ colors: { primary: "#000", textMuted: "#666" } }), useThemeStyles: () => styles },
    "@/infrastructure/database/database-replacement": {
      subscribeToDatabaseReplacement: () => () => {},
    },
    "@/infrastructure/localization": { useLocalization: () => ({ t: (k) => k }) },
    "../hooks/use-currencies": { useCurrencies: () => catalogState },
    "../hooks/use-currency-mutations": { useCurrencyMutations: () => catalogMutations },
    "../hooks/use-currency-usage": {
      useCurrencyUsage: () => ({ reasons: [], loading: false, error: null, refresh: () => {} }),
    },
    "../services/currency-catalog.service": {
      isCurrencyCodeInUse: () => false,
      isKnownCurrencyCode: () => false,
    },
    "../utils/currency-errors": { formatCurrencyError },
    "../utils/format-currency-usage-message": { formatCurrencyUsageMessage: () => "" },
  });

  const renderCatalog = () =>
    catalogHarness.render((exports) => {
      const outer = exports.CurrencyCatalogModal({ visible: true, onClose: () => {} });
      return outer ? outer.type(outer.props) : outer;
    });

  let catTree = renderCatalog();
  assert.equal(findAll(catTree, (n) => n.type === "FlatList").length, 0);
  const catRetry = findAll(catTree, (n) => n.type === "Pressable" && n.props?.accessibilityLabel === "common.retry");
  assert.equal(catRetry.length, 1);
  catRetry[0].props.onPress();
  assert.equal(catalogRetries, 1);
  assert.equal(clearedRefresh, 1);

  // Post-save refreshError keeps existing FlatList visible with inline Retry banner
  catalogState = {
    ...catalogState,
    error: null,
    currencies: [{ code: "PHP", name: "Philippine Peso", symbol: "₱", minorUnitExponent: 2, isUsed: true, isLocked: true, isCustom: false }],
  };
  catalogMutations = { ...catalogMutations, refreshError: "refresh failed" };
  catTree = renderCatalog();
  assert.equal(findAll(catTree, (n) => n.type === "FlatList").length, 1);
  assert.equal(
    findAll(catTree, (n) => n.type === "Pressable" && n.props?.accessibilityLabel === "common.retry").length,
    1,
  );
  catalogHarness.unmount();
});

test("CUR-F05: CurrencyPreferencesProvider catches rolled-back preference writes and CurrencySetupScreen preserves draft until retry succeeds", () => {
  // Seed initial persisted preferences
  saveCurrencyPreferences(
    {
      defaultCurrency: "PHP",
      displayCurrency: true,
      colorAmounts: true,
      negativeFormat: "minus",
      decimalFormat: "comma-dot",
    },
    database,
  );

  // Inject failure on the 4th setting write (matches Probe F)
  sqlite.exec(`
    CREATE TRIGGER fail_pref_write
    BEFORE UPDATE ON settings
    WHEN NEW.key = 'currency_negative_format'
    BEGIN
      SELECT RAISE(ABORT, 'injected preference write failure');
    END;
  `);

  const providerHarness = harness("../providers/currency-preferences-provider.tsx", {
    "expo-localization": { useLocales: () => [{ languageTag: "en-PH" }] },
    "@/infrastructure/database/database-replacement": {
      subscribeToDatabaseReplacement: () => () => {},
    },
    "@/utils/currency": {
      DEFAULT_CURRENCY_PREFERENCES: {
        defaultCurrency: "PHP",
        displayCurrency: true,
        colorAmounts: true,
        negativeFormat: "minus",
        decimalFormat: "comma-dot",
      },
      getActiveCurrencyFormattingPreferences: () => ({
        defaultCurrency: "PHP",
        displayCurrency: true,
        colorAmounts: true,
        negativeFormat: "minus",
        decimalFormat: "comma-dot",
      }),
      getActiveCurrencyLocale: () => "en-PH",
      setActiveCurrencyFormattingPreferences: () => {},
    },
    "../services/currency-preferences.service": {
      getCurrencyPreferences: () => getCurrencyPreferences(database),
      saveCurrencyPreferences: (next) => saveCurrencyPreferences(next, database),
      subscribeToCurrencyPreferences: () => () => {},
    },
    "../services/seed-currencies.service": {
      ensureCurrenciesSeededForCurrentWorkspace: () => {},
    },
  });

  const getCtx = () =>
    providerHarness.render((exports) => {
      const dispatchTree = exports.CurrencyPreferencesProvider({ children: null });
      const stateTree = dispatchTree.props.children;
      return {
        updatePreferences: dispatchTree.props.value,
        preferences: stateTree.props.value,
      };
    });

  // 1. Failing write returns { ok: false }, leaves SQLite and provider state unchanged
  let ctx = getCtx();
  const failedResult = ctx.updatePreferences({
    defaultCurrency: "USD",
    negativeFormat: "parentheses",
  });
  assert.equal(failedResult.ok, false);
  assert.match(failedResult.error, /injected preference write failure/);
  assert.equal(getCtx().preferences.defaultCurrency, "PHP");
  assert.equal(getCurrencyPreferences(database).defaultCurrency, "PHP");
  assert.equal(getCurrencyPreferences(database).negativeFormat, "minus");

  // 2. Wire CurrencySetupScreen to this provider context: failed confirm keeps sheet & draft open + shows NotificationModal
  const styles = new Proxy({}, { get: (_, key) => key });
  const native = Object.fromEntries(["Pressable", "Text", "View"].map((k) => [k, k]));
  native.StyleSheet = { create: (v) => v };
  const setupHarness = harness("../screens/currency-setup-screen.tsx", {
    "react-native": native,
    "lucide-react-native": {
      BadgeDollarSign: "Icon",
      Eye: "Icon",
      Hash: "Icon",
      ListOrdered: "Icon",
      Minus: "Icon",
      Palette: "Icon",
    },
    "@/components": {
      InfoModal: "InfoModal",
      ModalScreenHeader: "ModalScreenHeader",
      NotificationModal: "NotificationModal",
      PageContainer: "PageContainer",
      ThemedSwitch: "ThemedSwitch",
    },
    "@/hooks/use-app-theme": {
      useAppTheme: () => ({ colors: { primary: "#000" } }),
      useThemeStyles: () => styles,
    },
    "@/infrastructure/localization": {
      useLocalization: () => ({ t: (k) => k }),
    },
    "@/utils/currency": { CURRENCY_SYMBOLS: { PHP: "₱", USD: "$" } },
    "../constants/currency-preferences.constants": {
      CURRENCY_NAMES: { PHP: "Philippine Peso", USD: "US Dollar" },
      SUPPORTED_CURRENCY_CODES: ["PHP", "USD"],
    },
    "../components/currency-catalog-modal": { CurrencyCatalogModal: "CurrencyCatalogModal" },
    "../components/currency-option-sheet": { CurrencyOptionSheet: "CurrencyOptionSheet" },
    "../hooks/use-active-currency-count": {
      useActiveCurrencyCount: () => ({ count: 153, loading: false, error: null, refresh: () => {} }),
    },
    "../hooks/use-currency-preferences": {
      useCurrencyPreferences: () => getCtx(),
    },
  });

  const renderSetup = () => setupHarness.render((exports) => exports.CurrencySetupScreen());

  // Open Default Currency sheet, choose USD, confirm while trigger fails
  let setupTree = renderSetup();
  const sheets = findAll(setupTree, (n) => n.type === "CurrencyOptionSheet");
  const defaultSheet = sheets.find((s) => s.props.title === "currency.chooseCurrency");
  const rows = findAll(setupTree, (n) => n.type === "SettingRow");
  // Trigger openSheet("currency") via first SettingRow onPress
  const openCurrencyRow = findAll(setupTree, (n) => n.props?.label === "currency.defaultCurrency")[0];
  openCurrencyRow.props.onPress();
  setupTree = renderSetup();
  let activeSheet = findAll(setupTree, (n) => n.type === "CurrencyOptionSheet" && n.props.visible)[0];
  assert.ok(activeSheet, "Default currency sheet must open");
  activeSheet.props.onChange("USD");
  setupTree = renderSetup();
  activeSheet = findAll(setupTree, (n) => n.type === "CurrencyOptionSheet" && n.props.visible)[0];
  activeSheet.props.onConfirm();

  // Sheet stays open with USD draft preserved, and NotificationModal shows error
  setupTree = renderSetup();
  activeSheet = findAll(setupTree, (n) => n.type === "CurrencyOptionSheet" && n.props.visible)[0];
  assert.ok(activeSheet, "Sheet must stay open when save fails");
  assert.equal(activeSheet.props.selectedValue, "USD", "User draft must be preserved for retry");
  const errorModal = findAll(setupTree, (n) => n.type === "NotificationModal")[0];
  assert.equal(errorModal.props.visible, true, "Error NotificationModal must be shown");

  // Drop trigger and retry OK with preserved draft -> succeeds and closes sheet
  sqlite.exec("DROP TRIGGER fail_pref_write");
  activeSheet.props.onConfirm();
  setupTree = renderSetup();
  assert.equal(
    findAll(setupTree, (n) => n.type === "CurrencyOptionSheet" && n.props.visible).length,
    0,
    "Sheet must close after retry succeeds",
  );
  assert.equal(getCurrencyPreferences(database).defaultCurrency, "USD");

  setupHarness.unmount();
  providerHarness.unmount();
});

test("CUR-F08: CurrencyPickerModal, CurrencyOptionSheet help accessibility, and actual rejected service errors localize across en, fil, and es", () => {
  const makeT = (localeName, dict) => (key, params = {}) => {
    const value = key.split(".").reduce((acc, part) => acc?.[part], dict);
    assert.equal(typeof value, "string", `Missing key "${key}" in ${localeName}`);
    return value.replace(/%\{(\w+)\}/g, (_, k) => String(params[k] ?? ""));
  };

  // 1. Actual rejected service calls translate cleanly across all 3 languages
  const rejectedCalls = [
    () => createCurrency({ code: "1", name: "Bad", symbol: "$", minorUnitExponent: 2 }, database),
    () => createCurrency({ code: "PHP", name: "Dup", symbol: "₱", minorUnitExponent: 2 }, database),
    () => updateCurrency({ code: "NOPE", minorUnitExponent: 2 }, database),
    () => updateCurrency({ code: "EUR", name: "Renamed Euro" }, database),
    () => deleteCurrency("EUR", database),
    () => saveCurrencyPreferences({
      defaultCurrency: "XUNSUPPORTED",
      displayCurrency: true,
      colorAmounts: true,
      negativeFormat: "minus",
      decimalFormat: "comma-dot",
    }, database),
  ];

  const capturedPayloads = rejectedCalls.map((fn) => {
    let caught = null;
    try {
      fn();
    } catch (err) {
      caught = err;
    }
    assert.ok(caught, "Expected service call to throw");
    const payload = toCurrencyErrorPayload(caught);
    assert.notEqual(payload.code, "UNKNOWN", `Expected typed CurrencyServiceError, got ${caught.message}`);
    return payload;
  });

  const tEn = makeT("en", en);
  const tFil = makeT("fil", fil);
  const tEs = makeT("es", es);

  for (const payload of capturedPayloads) {
    const enMsg = formatCurrencyError(payload, tEn);
    const filMsg = formatCurrencyError(payload, tFil);
    const esMsg = formatCurrencyError(payload, tEs);
    assert.ok(enMsg.length > 0);
    assert.ok(filMsg.length > 0 && filMsg !== enMsg, `Filipino error must differ from English: ${filMsg}`);
    assert.ok(esMsg.length > 0 && esMsg !== enMsg, `Spanish error must differ from English: ${esMsg}`);
    assert.equal(filMsg.includes("%{"), false, `Uninterpolated placeholder in fil: ${filMsg}`);
    assert.equal(esMsg.includes("%{"), false, `Uninterpolated placeholder in es: ${esMsg}`);
  }

  // 2. Shared picker & option sheet render localized copy in Filipino and Spanish (no English leaks)
  const styles = new Proxy({}, { get: (_, key) => key });
  const native = Object.fromEntries(
    ["FlatList", "KeyboardAvoidingView", "Modal", "Pressable", "Text", "TextInput", "View"].map((k) => [k, k]),
  );
  native.Keyboard = { dismiss: () => {} };
  native.StyleSheet = { create: (v) => v, hairlineWidth: 1, absoluteFill: {} };
  native.useWindowDimensions = () => ({ width: 390, height: 844 });

  for (const [localeName, t] of [["fil", tFil], ["es", tEs]]) {
    let pickerState = { currencies: [], loading: true, error: null, refresh: () => {} };
    const pickerHarness = harness("../components/currency-picker-modal.tsx", {
      "react-native": native,
      "react-native-keyboard-controller": { KeyboardAvoidingView: "KeyboardAvoidingView" },
      "react-native-safe-area-context": { useSafeAreaInsets: () => ({ bottom: 0 }) },
      "lucide-react-native": { X: "X" },
      "@/hooks/use-app-theme": { useAppTheme: () => ({ spacing: { xl: 20 }, colors: {} }), useThemeStyles: () => styles },
      "@/infrastructure/database/database-replacement": {
        getDatabaseReplacementGeneration: () => 0,
        subscribeToDatabaseReplacement: () => () => {},
      },
      "@/infrastructure/localization": { useLocalization: () => ({ t }) },
      "@/modules/accounts": { AccountSearchBox: "Search" },
      "@/components/page-container": { PageLoadingState: "Skeleton" },
      "@/utils/schedule-after-paint": { scheduleAfterPaint: (fn) => { fn(); return () => {}; } },
      "../hooks/use-currency-options": { useCurrencyOptions: () => pickerState },
    });

    const renderPicker = () =>
      pickerHarness.render((exports) => {
        const outer = exports.CurrencyPickerModal({
          visible: true,
          selectedCode: "PHP",
          onClose: () => {},
          onSelect: () => {},
        });
        return outer.type(outer.props);
      });

    // Loading state + search + close labels
    let tree = renderPicker();
    const skeleton = findAll(tree, (n) => n.type === "Skeleton")[0];
    assert.equal(skeleton.props.message, t("currency.loadingCurrencies"));
    assert.notEqual(skeleton.props.message, "Loading currencies");
    const search = findAll(tree, (n) => n.type === "Search")[0];
    assert.equal(search.props.placeholder, t("currency.searchCurrencies"));
    assert.equal(search.props.clearAccessibilityLabel, t("common.clear"));
    const closeBtns = findAll(tree, (n) => n.type === "Pressable" && n.props?.accessibilityLabel === t("common.close"));
    assert.equal(closeBtns.length, 2, `${localeName} picker must localize both backdrop and X close button`);

    // Loaded state with selected badge
    pickerState = {
      currencies: [{ code: "PHP", name: "Philippine Peso", symbol: "₱", isActive: true }],
      loading: false,
      error: null,
      refresh: () => {},
    };
    tree = renderPicker();
    const list = findAll(tree, (n) => n.type === "FlatList")[0];
    const row = list.props.renderItem({ item: list.props.data[0] });
    assert.equal(row.props.selectedLabel, t("currency.selectedBadge"));
    assert.notEqual(row.props.selectedLabel, "Selected");
    assert.equal(list.props.ListEmptyComponent.props.children, t("currency.noCurrenciesFound"));
    pickerHarness.unmount();

    // Option sheet help button accessibility must NOT append English "help"
    const sheetHarness = harness("../components/currency-option-sheet.tsx", {
      "react-native": native,
      "lucide-react-native": { Search: "SearchIcon", X: "X" },
      "react-native-safe-area-context": { useSafeAreaInsets: () => ({ bottom: 0 }) },
      "@/components": { HelpIconButton: "HelpIconButton", InfoModal: "InfoModal" },
      "@/constants/layout": { isTabletOrDesktop: () => false },
      "@/hooks/use-app-theme": { useAppTheme: () => ({ spacing: { lg: 16 }, colors: { textMuted: "#666" } }), useThemeStyles: () => styles },
      "@/infrastructure/localization": { useLocalization: () => ({ t }) },
    });
    const sheetTree = sheetHarness.render((exports) =>
      exports.CurrencyOptionSheet({
        title: t("currency.decimalFormat"),
        options: [{ label: "1,234.56", value: "comma-dot" }],
        selectedValue: "comma-dot",
        visible: true,
        cancelLabel: t("common.cancel"),
        confirmLabel: t("common.ok"),
        helpMessage: t("currency.decimalFormatDescription"),
        onChange: () => {},
        onClose: () => {},
        onConfirm: () => {},
      }),
    );
    const helpBtn = findAll(sheetTree, (n) => n.type === "HelpIconButton")[0];
    assert.equal(
      helpBtn.props.accessibilityLabel,
      t("currency.optionHelpAccessibility", { title: t("currency.decimalFormat") }),
    );
    assert.equal(
      helpBtn.props.accessibilityLabel.toLowerCase().includes("help"),
      false,
      `${localeName} help accessibility label must not contain English "help": ${helpBtn.props.accessibilityLabel}`,
    );
    sheetHarness.unmount();
  }
});

test("CUR-F09: touch targets >= 44dp, flexible badge/header/action containment, and no disabled font scaling", () => {
  const theme = {
    colors: {
      background: "#fff",
      border: "#ddd",
      danger: "#d00",
      onPrimary: "#fff",
      overlay: "rgba(0,0,0,0.4)",
      primary: "#0066cc",
      surface: "#fff",
      surfaceMuted: "#f5f5f5",
      textMuted: "#777",
      textPrimary: "#111",
      textSecondary: "#555",
    },
    spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24 },
    borderRadius: { medium: 12, large: 16, round: 999 },
    typography: {
      fontSize: { xs: 12, sm: 14, base: 16, md: 16, lg: 18 },
      fontWeight: { medium: "500", semibold: "600", bold: "700" },
      lineHeight: { sm: 20 },
    },
    shadows: { card: {}, modal: {} },
  };
  const useThemeStyles = (creator) => creator(theme);
  const useAppTheme = () => theme;
  const native = Object.fromEntries(
    ["FlatList", "KeyboardAvoidingView", "Modal", "Pressable", "ScrollView", "Text", "TextInput", "View"].map((k) => [k, k]),
  );
  native.Keyboard = { dismiss: () => {} };
  native.StyleSheet = { create: (v) => v, hairlineWidth: 1, absoluteFill: {} };
  native.useWindowDimensions = () => ({ width: 320, height: 568 });
  const t = (key) => key;

  const assertNoDisabledFontScaling = (tree, label) => {
    const disabled = findAll(tree, (n) => n.props?.allowFontScaling === false);
    assert.equal(disabled.length, 0, `${label} must never disable allowFontScaling`);
  };

  // 1. CurrencyCatalogModal styles & targets
  const catalogFixture = {
    code: "XTS12345",
    name: "A".repeat(80),
    symbol: "ABCDEFGHIJKL",
    minorUnitExponent: 2,
    isCustom: true,
    isActive: true,
    isUsed: true,
    isLocked: true,
    sortOrder: 999,
  };
  let capturedCatalogStyles = null;
  const catalogHarness = harness("../components/currency-catalog-modal.tsx", {
    "react-native": native,
    "lucide-react-native": { ChevronRight: "ChevronRight", Plus: "Plus" },
    "@/components": {
      ConfirmModal: "ConfirmModal",
      FullScreenFormModal: "FullScreenFormModal",
      InfoModal: "InfoModal",
      NotificationModal: "NotificationModal",
      ScreenTitleWithHelp: "ScreenTitleWithHelp",
    },
    "@/components/page-container": { PageLoadingState: "PageLoadingState" },
    "@/modules/accounts": { AccountSearchBox: "AccountSearchBox" },
    "@/hooks/use-app-theme": {
      useAppTheme,
      useThemeStyles: (creator) => {
        capturedCatalogStyles = creator(theme);
        return capturedCatalogStyles;
      },
    },
    "@/infrastructure/database/database-replacement": { subscribeToDatabaseReplacement: () => () => {} },
    "@/infrastructure/localization": { useLocalization: () => ({ t }) },
    "../hooks/use-currencies": {
      useCurrencies: () => ({
        currencies: [catalogFixture],
        loading: false,
        error: "refresh failed",
        refresh: () => {},
      }),
    },
    "../hooks/use-currency-mutations": {
      useCurrencyMutations: () => ({
        create: () => true,
        update: () => true,
        remove: () => true,
        pending: false,
        error: null,
        errorPayload: null,
        refreshError: null,
        clearError: () => {},
        clearRefreshError: () => {},
      }),
    },
    "../hooks/use-currency-usage": {
      useCurrencyUsage: () => ({ reasons: null, loading: false, error: null }),
    },
    "../services/currency-catalog.service": {
      isCurrencyCodeInUse: () => false,
      isKnownCurrencyCode: () => false,
    },
    "../utils/currency-errors": { formatCurrencyError: () => "" },
    "../utils/format-currency-usage-message": { formatCurrencyUsageMessage: () => "" },
  });

  const catalogTree = catalogHarness.render((exports) => {
    const outer = exports.CurrencyCatalogModal({ visible: true, onClose: () => {} });
    return outer.type(outer.props);
  });
  assertNoDisabledFontScaling(catalogTree, "CurrencyCatalogModal");
  assert.ok(capturedCatalogStyles.headerAddBtn.width >= 44, "headerAddBtn width must be >= 44");
  assert.ok(capturedCatalogStyles.headerAddBtn.height >= 44, "headerAddBtn height must be >= 44");
  assert.equal(capturedCatalogStyles.symbolBadge.height, undefined, "catalog symbolBadge must not use fixed height");
  assert.ok(capturedCatalogStyles.symbolBadge.minHeight >= 44, "catalog symbolBadge must use minHeight >= 44");
  assert.ok(capturedCatalogStyles.symbolBadge.maxWidth, "catalog symbolBadge must cap maxWidth");
  assert.equal(capturedCatalogStyles.symbolBadge.flexShrink, 1);
  assert.ok(capturedCatalogStyles.usedChipRow.minHeight >= 44, "usedChipRow must have >= 44 minHeight");
  assert.ok(capturedCatalogStyles.retryInlineBtn.minHeight >= 44, "catalog retryInlineBtn must have >= 44 minHeight");
  assert.equal(capturedCatalogStyles.errorBanner.flexWrap, "wrap");
  catalogHarness.unmount();

  // 2. CurrencyPickerModal styles, header shrink, 12-char symbol & full wrapping name
  let capturedPickerStyles = null;
  const pickerHarness = harness("../components/currency-picker-modal.tsx", {
    "react-native": native,
    "react-native-keyboard-controller": { KeyboardAvoidingView: "KeyboardAvoidingView" },
    "react-native-safe-area-context": { useSafeAreaInsets: () => ({ bottom: 0 }) },
    "lucide-react-native": { X: "X" },
    "@/hooks/use-app-theme": {
      useAppTheme,
      useThemeStyles: (creator) => {
        capturedPickerStyles = creator(theme);
        return capturedPickerStyles;
      },
    },
    "@/infrastructure/database/database-replacement": {
      getDatabaseReplacementGeneration: () => 0,
      subscribeToDatabaseReplacement: () => () => {},
    },
    "@/infrastructure/localization": { useLocalization: () => ({ t }) },
    "@/modules/accounts": { AccountSearchBox: "AccountSearchBox" },
    "@/components/page-container": { PageLoadingState: "PageLoadingState" },
    "@/utils/schedule-after-paint": { scheduleAfterPaint: (fn) => { fn(); return () => {}; } },
    "../hooks/use-currency-options": {
      useCurrencyOptions: () => ({
        currencies: [catalogFixture],
        loading: false,
        error: null,
        refresh: () => {},
      }),
    },
  });

  const pickerTree = pickerHarness.render((exports) => {
    const outer = exports.CurrencyPickerModal({
      visible: true,
      selectedCode: "XTS12345",
      title: "Seleccionar moneda de transaccion muy larga",
      onClose: () => {},
      onSelect: () => {},
    });
    return outer.type(outer.props);
  });
  assertNoDisabledFontScaling(pickerTree, "CurrencyPickerModal");
  assert.equal(capturedPickerStyles.title.flex, 1);
  assert.equal(capturedPickerStyles.title.minWidth, 0);
  assert.ok(capturedPickerStyles.header.gap > 0);
  assert.ok(capturedPickerStyles.closeBtn.minHeight >= 44 && capturedPickerStyles.closeBtn.minWidth >= 44);
  assert.equal(capturedPickerStyles.symbolBadge.height, undefined, "picker symbolBadge must not use fixed height");
  assert.ok(capturedPickerStyles.symbolBadge.minHeight >= 40);
  assert.ok(capturedPickerStyles.symbolBadge.paddingHorizontal > 0);
  assert.ok(capturedPickerStyles.symbolBadge.maxWidth);
  assert.equal(capturedPickerStyles.codeRow.flexWrap, "wrap");

  const pickerList = findAll(pickerTree, (n) => n.type === "FlatList")[0];
  const rowEl = pickerList.props.renderItem({ item: catalogFixture });
  const rowTree = rowEl.type(rowEl.props);
  assertNoDisabledFontScaling(rowTree, "CurrencyPickerModal row");
  const nameText = findAll(rowTree, (n) => n.type === "Text" && n.props?.children === catalogFixture.name)[0];
  assert.ok(nameText, "Picker row must render full currency name");
  assert.equal(nameText.props.numberOfLines, undefined, "Picker row name must wrap instead of truncating to 1 line");
  assert.ok(
    rowTree.props.accessibilityLabel.includes(catalogFixture.name) &&
      rowTree.props.accessibilityLabel.includes(catalogFixture.symbol),
    "Picker row accessibilityLabel must expose full name and symbol",
  );
  pickerHarness.unmount();

  // 3. CurrencyOptionSheet title shrink, list flexShrink, and wrapping footer actions
  let capturedSheetStyles = null;
  const sheetHarness = harness("../components/currency-option-sheet.tsx", {
    "react-native": native,
    "lucide-react-native": { Search: "SearchIcon", X: "X" },
    "react-native-safe-area-context": { useSafeAreaInsets: () => ({ bottom: 0 }) },
    "@/components": { HelpIconButton: "HelpIconButton", InfoModal: "InfoModal" },
    "@/constants/layout": { isTabletOrDesktop: () => false },
    "@/hooks/use-app-theme": {
      useAppTheme,
      useThemeStyles: (creator) => {
        capturedSheetStyles = creator(theme);
        return capturedSheetStyles;
      },
    },
    "@/infrastructure/localization": { useLocalization: () => ({ t }) },
  });
  const sheetTree = sheetHarness.render((exports) =>
    exports.CurrencyOptionSheet({
      title: "Formato decimal y de miles con titulo largo",
      options: [{ label: "Automatico (segun la configuracion regional del dispositivo)", value: "automatic" }],
      selectedValue: "automatic",
      visible: true,
      searchable: true,
      cancelLabel: "Cancelar",
      confirmLabel: "Aceptar",
      helpMessage: "Help body",
      onChange: () => {},
      onClose: () => {},
      onConfirm: () => {},
    }),
  );
  assertNoDisabledFontScaling(sheetTree, "CurrencyOptionSheet");
  assert.equal(capturedSheetStyles.modalTitle.flexShrink, 1);
  assert.equal(capturedSheetStyles.modalTitleCopy.minWidth, 0);
  assert.equal(capturedSheetStyles.modalTitleRow.minWidth, 0);
  assert.equal(capturedSheetStyles.modalClose.flexShrink, 0);
  assert.equal(capturedSheetStyles.optionsList.flexShrink, 1, "optionsList must shrink when keyboard opens");
  assert.equal(capturedSheetStyles.actions.flexWrap, "wrap", "footer actions must wrap cleanly at narrow width / 200% text");
  assert.ok(capturedSheetStyles.action.minHeight >= 44);
  assert.ok(capturedSheetStyles.action.paddingVertical > 0);
  sheetHarness.unmount();

  // 4. HelpIconButton & ScreenTitleWithHelp touch target >= 44 and header shrink
  let capturedTitleStyles = null;
  const titleHarness = harness("../../../components/screen-title-with-help.tsx", {
    "react-native": native,
    "lucide-react-native": { CircleHelp: "CircleHelp" },
    "@/hooks/use-app-theme": {
      useAppTheme,
      useThemeStyles: (creator) => {
        const created = creator(theme);
        if (created.headerTitleContainer) capturedTitleStyles = created;
        return created;
      },
    },
  });
  const helpTree = titleHarness.render((exports) =>
    exports.HelpIconButton({ accessibilityLabel: "Help", onPress: () => {} }),
  );
  const helpPressable = findAll(helpTree, (n) => n.type === "Pressable")[0];
  assert.ok(18 + 8 + 2 * helpPressable.props.hitSlop >= 44, "HelpIconButton effective touch target must be >= 44");
  titleHarness.render((exports) =>
    exports.ScreenTitleWithHelp({ accessibilityLabel: "Help", onPressHelp: () => {}, title: "Currencies" }),
  );
  assert.equal(capturedTitleStyles.headerTitleContainer.flexShrink, 1);
  assert.equal(capturedTitleStyles.headerTitleContainer.minWidth, 0);
  assert.equal(capturedTitleStyles.headerTitleText.flexShrink, 1);
  titleHarness.unmount();
});

test("CUR-F10: split state/dispatch keeps dispatcher stable, preserves back-to-back updates, avoids render-body mutations, and handles failure/replacement", () => {
  const {
    DEFAULT_CURRENCY_PREFERENCES,
    getActiveCurrencyFormattingPreferences,
    getActiveCurrencyLocale,
    setActiveCurrencyFormattingPreferences,
  } = require("@/utils/currency");

  // Reset global formatting snapshot to defaults before starting
  setActiveCurrencyFormattingPreferences(DEFAULT_CURRENCY_PREFERENCES, "en-PH");

  // Seed initial persisted preferences in SQLite
  saveCurrencyPreferences(
    {
      defaultCurrency: "PHP",
      displayCurrency: true,
      colorAmounts: true,
      negativeFormat: "minus",
      decimalFormat: "comma-dot",
    },
    database,
  );
  // Reset active global formatting again to verify cold-boot publication happens in commit effect, NOT render
  setActiveCurrencyFormattingPreferences(DEFAULT_CURRENCY_PREFERENCES, "en-PH");

  let isRendering = false;
  let publishDuringRenderCount = 0;
  let replacementListener = null;
  let currentLocale = "en-PH";

  const providerHarness = harness("../providers/currency-preferences-provider.tsx", {
    "expo-localization": { useLocales: () => [{ languageTag: currentLocale }] },
    "@/infrastructure/database/database-replacement": {
      subscribeToDatabaseReplacement: (fn) => {
        replacementListener = fn;
        return () => {
          replacementListener = null;
        };
      },
    },
    "@/utils/currency": {
      DEFAULT_CURRENCY_PREFERENCES,
      getActiveCurrencyFormattingPreferences,
      getActiveCurrencyLocale,
      setActiveCurrencyFormattingPreferences: (prefs, loc) => {
        if (isRendering) publishDuringRenderCount += 1;
        setActiveCurrencyFormattingPreferences(prefs, loc);
      },
    },
    "../services/currency-preferences.service": {
      getCurrencyPreferences: () => getCurrencyPreferences(database),
      saveCurrencyPreferences: (next) => saveCurrencyPreferences(next, database),
      subscribeToCurrencyPreferences: () => () => {},
    },
    "../services/seed-currencies.service": {
      ensureCurrenciesSeededForCurrentWorkspace: () => {},
    },
  });

  const renderProvider = () =>
    providerHarness.render((exports) => {
      isRendering = true;
      try {
        const dispatchTree = exports.CurrencyPreferencesProvider({ children: null });
        const stateTree = dispatchTree.props.children;
        return {
          updatePreferences: dispatchTree.props.value,
          preferences: stateTree.props.value,
        };
      } finally {
        isRendering = false;
      }
    });

  // 1. Initial mount publishes formatting in effect (zero render-body mutations)
  const initial = renderProvider();
  assert.equal(publishDuringRenderCount, 0, "Provider must never mutate formatting globals during render");
  assert.equal(getActiveCurrencyFormattingPreferences().decimalFormat, "comma-dot");
  const initialDispatch = initial.updatePreferences;

  // 2. Two back-to-back preference actions BEFORE re-render must preserve BOTH updates
  const firstResult = initialDispatch({ displayCurrency: false });
  const secondResult = initialDispatch({ colorAmounts: false });
  assert.equal(firstResult.ok, true);
  assert.equal(secondResult.ok, true);

  const persistedAfterPair = getCurrencyPreferences(database);
  assert.equal(persistedAfterPair.displayCurrency, false, "First update must not be overwritten by second update");
  assert.equal(persistedAfterPair.colorAmounts, false, "Second update must be persisted");
  assert.equal(getActiveCurrencyFormattingPreferences().displayCurrency, false);
  assert.equal(getActiveCurrencyFormattingPreferences().colorAmounts, false);

  // Re-render: state reflects both updates, dispatch reference is strictly identical
  const afterPair = renderProvider();
  assert.equal(afterPair.preferences.displayCurrency, false);
  assert.equal(afterPair.preferences.colorAmounts, false);
  assert.equal(afterPair.updatePreferences, initialDispatch, "Dispatch identity must stay strictly stable across preference updates");
  assert.equal(publishDuringRenderCount, 0);

  // 3. Failed write must NOT publish formatting globals or alter state/ref
  sqlite.exec(`
    CREATE TRIGGER fail_cur_f10_write
    BEFORE UPDATE ON settings
    WHEN NEW.key = 'currency_negative_format'
    BEGIN
      SELECT RAISE(ABORT, 'simulated write failure');
    END;
  `);
  const failed = afterPair.updatePreferences({
    defaultCurrency: "USD",
    negativeFormat: "parentheses",
  });
  assert.equal(failed.ok, false);
  assert.equal(getActiveCurrencyFormattingPreferences().defaultCurrency, "PHP");
  assert.equal(getActiveCurrencyFormattingPreferences().negativeFormat, "minus");
  const afterFail = renderProvider();
  assert.equal(afterFail.preferences.defaultCurrency, "PHP");
  assert.equal(afterFail.preferences.negativeFormat, "minus");
  assert.equal(afterFail.updatePreferences, initialDispatch);
  sqlite.exec("DROP TRIGGER fail_cur_f10_write");

  // 4. Subsequent partial update after failure still merges cleanly on latest valid state
  const afterFailUpdate = afterFail.updatePreferences({ negativeFormat: "parentheses" });
  assert.equal(afterFailUpdate.ok, true);
  assert.equal(getCurrencyPreferences(database).displayCurrency, false);
  assert.equal(getCurrencyPreferences(database).colorAmounts, false);
  assert.equal(getCurrencyPreferences(database).negativeFormat, "parentheses");
  const afterRecover = renderProvider();
  assert.equal(afterRecover.updatePreferences, initialDispatch);

  // 5. Database replacement reloads preferences & immediately updates active formatting globals
  sqlite.exec(`
    UPDATE settings SET value = 'USD' WHERE key = 'currency_default_code';
    UPDATE settings SET value = 'true' WHERE key = 'currency_display_symbol';
    UPDATE settings SET value = 'dot-comma' WHERE key = 'currency_decimal_format';
  `);
  assert.ok(replacementListener, "Provider must subscribe to database replacement");
  replacementListener();
  assert.equal(getActiveCurrencyFormattingPreferences().defaultCurrency, "USD");
  assert.equal(getActiveCurrencyFormattingPreferences().displayCurrency, true);
  assert.equal(getActiveCurrencyFormattingPreferences().decimalFormat, "dot-comma");
  const afterReplacement = renderProvider();
  assert.equal(afterReplacement.preferences.defaultCurrency, "USD");
  assert.equal(afterReplacement.preferences.decimalFormat, "dot-comma");
  assert.equal(afterReplacement.updatePreferences, initialDispatch);
  assert.equal(publishDuringRenderCount, 0);

  // Clean up global formatting state
  setActiveCurrencyFormattingPreferences(DEFAULT_CURRENCY_PREFERENCES, "en-PH");
  providerHarness.unmount();
});
