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
      setTimeout,
      clearTimeout,
      require(name) {
        if (name === "react") return react;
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

function find(tree, type) {
  if (!tree || typeof tree !== "object") return undefined;
  if (tree.type === type) return tree;
  const children = tree.props?.children;
  for (const child of Array.isArray(children) ? children : [children]) {
    const match = find(child, type);
    if (match) return match;
  }
}

test("CUR-F02: closed CurrencyCatalogModal mounts no hooks; open modal shows loading shell then virtualized FlatList", () => {
  let useCurrenciesCalls = 0;
  let hookState = {
    currencies: [
      { code: "PHP", name: "Philippine Peso", symbol: "₱", minorUnitExponent: 2, isUsed: true, isLocked: true, isCustom: false },
      { code: "USD", name: "US Dollar", symbol: "$", minorUnitExponent: 2, isUsed: false, isLocked: false, isCustom: false },
    ],
    loading: true,
    refresh: () => {},
  };

  const stableT = (key) => key;
  const stableClearError = () => {};
  const stableTheme = { colors: { primary: "#000", textMuted: "#666" } };
  const styles = new Proxy({}, { get: (_, key) => key });
  const native = Object.fromEntries(
    ["FlatList", "Pressable", "ScrollView", "Text", "TextInput", "View"].map((k) => [k, k]),
  );
  native.StyleSheet = { create: (v) => v, hairlineWidth: 1 };

  const h = harness("../components/currency-catalog-modal.tsx", {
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
    "@/hooks/use-app-theme": {
      useAppTheme: () => stableTheme,
      useThemeStyles: () => styles,
    },
    "@/infrastructure/database/database-replacement": {
      subscribeToDatabaseReplacement: () => () => {},
    },
    "@/infrastructure/localization": {
      useLocalization: () => ({ t: stableT }),
    },
    "../hooks/use-currencies": {
      useCurrencies: () => {
        useCurrenciesCalls += 1;
        return hookState;
      },
    },
    "../hooks/use-currency-mutations": {
      useCurrencyMutations: () => ({
        pending: false,
        error: null,
        refreshError: null,
        clearError: stableClearError,
        clearRefreshError: stableClearError,
        create: () => true,
        update: () => true,
        remove: () => true,
      }),
    },
    "../hooks/use-currency-usage": {
      useCurrencyUsage: () => ({
        reasons: [],
        loading: false,
        error: null,
        refresh: () => {},
      }),
    },
    "../services/currency-catalog.service": {
      isCurrencyCodeInUse: () => false,
      isKnownCurrencyCode: () => false,
    },
    "../utils/currency-errors": { formatCurrencyError: (err) => err?.message ?? "" },
    "../utils/format-currency-usage-message": {
      formatCurrencyUsageMessage: () => "",
    },
  });

  const closed = h.render((exports) =>
    exports.CurrencyCatalogModal({ visible: false, onClose: () => {} }),
  );
  assert.equal(closed, null, "Closed catalog modal must return null before mounting hooks");
  assert.equal(useCurrenciesCalls, 0, "Closed catalog modal must invoke zero useCurrencies calls");

  const renderOpen = () =>
    h.render((exports) => {
      const outer = exports.CurrencyCatalogModal({
        visible: true,
        onClose: () => {},
      });
      return outer ? outer.type(outer.props) : outer;
    });

  // Loading frame renders native-driven PageLoadingState shell
  const loadingTree = renderOpen();
  assert.equal(useCurrenciesCalls, 1);
  assert.ok(find(loadingTree, "PageLoadingState"), "Loading catalog must render PageLoadingState shell");
  assert.equal(find(loadingTree, "FlatList"), undefined);

  // Loaded frame renders virtualized FlatList with memoized rows (no ScrollView row map)
  hookState = { ...hookState, loading: false };
  const loadedTree = renderOpen();
  const list = find(loadedTree, "FlatList");
  assert.ok(list, "Loaded catalog must render FlatList");
  assert.equal(list.props.initialNumToRender, 15);
  assert.equal(list.props.maxToRenderPerBatch, 15);
  assert.equal(list.props.windowSize, 5);
  assert.equal(list.props.children, undefined, "Rows must not be eagerly mapped into children");
  assert.equal(list.props.keyExtractor(list.props.data[0]), "PHP");
  const initialRenderItem = list.props.renderItem;

  // Searching filters in memory and preserves stable renderItem callback identity
  find(loadedTree, "AccountSearchBox").props.onChangeText("usd");
  const filteredTree = renderOpen();
  const filteredList = find(filteredTree, "FlatList");
  assert.deepEqual(
    filteredList.props.data.map((c) => c.code),
    ["USD"],
  );
  assert.equal(filteredList.props.renderItem, initialRenderItem);

  h.unmount();
});

test("CUR-F03: CurrencyCatalogModal hides Delete for unlocked built-ins and locked custom currencies, and shows Delete only for unlocked custom currencies", () => {
  const eurBuiltIn = {
    code: "EUR",
    name: "Euro",
    symbol: "€",
    minorUnitExponent: 2,
    isUsed: false,
    isLocked: false,
    isCustom: false,
  };
  const xtsCustomUnlocked = {
    code: "XTS",
    name: "Test Coin",
    symbol: "T$",
    minorUnitExponent: 2,
    isUsed: false,
    isLocked: false,
    isCustom: true,
  };
  const xlkCustomLocked = {
    code: "XLK",
    name: "Locked Coin",
    symbol: "L$",
    minorUnitExponent: 2,
    isUsed: true,
    isLocked: true,
    isCustom: true,
  };

  const stableT = (key) => key;
  const stableClearError = () => {};
  const stableTheme = { colors: { primary: "#000", textMuted: "#666" } };
  const styles = new Proxy({}, { get: (_, key) => key });
  const native = Object.fromEntries(
    ["FlatList", "Pressable", "ScrollView", "Text", "TextInput", "View"].map((k) => [k, k]),
  );
  native.StyleSheet = { create: (v) => v, hairlineWidth: 1 };

  const h = harness("../components/currency-catalog-modal.tsx", {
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
    "@/hooks/use-app-theme": {
      useAppTheme: () => stableTheme,
      useThemeStyles: () => styles,
    },
    "@/infrastructure/database/database-replacement": {
      subscribeToDatabaseReplacement: () => () => {},
    },
    "@/infrastructure/localization": {
      useLocalization: () => ({ t: stableT }),
    },
    "../hooks/use-currencies": {
      useCurrencies: () => ({
        currencies: [eurBuiltIn, xtsCustomUnlocked, xlkCustomLocked],
        loading: false,
        refresh: () => {},
      }),
    },
    "../hooks/use-currency-mutations": {
      useCurrencyMutations: () => ({
        pending: false,
        error: null,
        refreshError: null,
        clearError: stableClearError,
        clearRefreshError: stableClearError,
        create: () => true,
        update: () => true,
        remove: () => true,
      }),
    },
    "../hooks/use-currency-usage": {
      useCurrencyUsage: () => ({
        reasons: [],
        loading: false,
        error: null,
        refresh: () => {},
      }),
    },
    "../services/currency-catalog.service": {
      isCurrencyCodeInUse: () => false,
      isKnownCurrencyCode: () => false,
    },
    "../utils/currency-errors": { formatCurrencyError: (err) => err?.message ?? "" },
    "../utils/format-currency-usage-message": {
      formatCurrencyUsageMessage: () => "",
    },
  });

  const renderOpen = () =>
    h.render((exports) => {
      const outer = exports.CurrencyCatalogModal({
        visible: true,
        onClose: () => {},
      });
      return outer ? outer.type(outer.props) : outer;
    });

  const openCurrency = (item) => {
    const tree = renderOpen();
    const list = find(tree, "FlatList");
    const rowEl = list.props.renderItem({ item });
    rowEl.props.onPress(item);
    return renderOpen();
  };

  // Unlocked built-in currency: Delete must be hidden, Save still allowed for decimal places
  const eurTree = openCurrency(eurBuiltIn);
  const eurModal = find(eurTree, "FullScreenFormModal");
  assert.equal(eurModal.props.onDelete, undefined, "Built-in currencies must not expose Delete");
  assert.equal(typeof eurModal.props.onSave, "function");
  assert.equal(
    eurModal.props.isDirty,
    false,
    "Unchanged edit editor must not be dirty (Q-CUR04)",
  );

  // Back to list, then open unlocked custom currency: Delete must be available
  eurModal.props.onClose();
  const xtsTree = openCurrency(xtsCustomUnlocked);
  const xtsModal = find(xtsTree, "FullScreenFormModal");
  assert.equal(typeof xtsModal.props.onDelete, "function", "Unlocked custom currency must expose Delete");

  // Back to list, then open locked custom currency: Delete must be hidden
  xtsModal.props.onClose();
  const xlkTree = openCurrency(xlkCustomLocked);
  const xlkModal = find(xlkTree, "FullScreenFormModal");
  assert.equal(xlkModal.props.onDelete, undefined, "Locked custom currency must not expose Delete");

  h.unmount();
});

test("CUR-F06: typing XTS12345 triggers zero render-time SQL before debounce, cancels on replacement, and keeps authoritative duplicate save check", () => {
  const timers = new Map();
  let nextTimerId = 1;
  const replacementListeners = new Set();
  const dbLookups = [];
  let dbDuplicateCode = null;
  let createCalls = 0;

  const loadedCurrencies = [
    { code: "PHP", name: "Philippine Peso", symbol: "₱", minorUnitExponent: 2, isUsed: true, isLocked: true, isCustom: false },
  ];
  const stableT = (key) => key;
  const stableClearError = () => {};
  const stableTheme = { colors: { primary: "#000", textMuted: "#666" } };
  const styles = new Proxy({}, { get: (_, key) => key });
  const native = Object.fromEntries(
    ["FlatList", "Pressable", "ScrollView", "Text", "TextInput", "View"].map((k) => [k, k]),
  );
  native.StyleSheet = { create: (v) => v, hairlineWidth: 1 };

  const slots = [];
  let cursor = 0;
  let effects = [];
  const cleanups = [];
  const same = (a, b) => a && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
  const react = {
    memo: (c) => c,
    useState(initial) {
      const i = cursor++;
      if (!(i in slots)) slots[i] = typeof initial === "function" ? initial() : initial;
      return [slots[i], (v) => { slots[i] = typeof v === "function" ? v(slots[i]) : v; }];
    },
    useRef(initial) { const i = cursor++; return slots[i] ?? (slots[i] = { current: initial }); },
    useMemo(create, deps) { const i = cursor++; if (!same(slots[i]?.deps, deps)) slots[i] = { deps, value: create() }; return slots[i].value; },
    useCallback(cb, deps) { return react.useMemo(() => cb, deps); },
    useEffect(effect, deps) {
      const i = cursor++;
      if (!same(slots[i], deps)) {
        slots[i] = deps;
        effects.push(() => { cleanups[i]?.(); cleanups[i] = effect(); });
      }
    },
  };
  const dependencies = {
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
    "@/hooks/use-app-theme": { useAppTheme: () => stableTheme, useThemeStyles: () => styles },
    "@/infrastructure/database/database-replacement": {
      subscribeToDatabaseReplacement: (fn) => {
        replacementListeners.add(fn);
        return () => replacementListeners.delete(fn);
      },
    },
    "@/infrastructure/localization": { useLocalization: () => ({ t: stableT }) },
    "../hooks/use-currencies": {
      useCurrencies: () => ({ currencies: loadedCurrencies, loading: false, error: null, refresh: () => {} }),
    },
    "../hooks/use-currency-mutations": {
      useCurrencyMutations: () => ({
        pending: false,
        error: null,
        refreshError: null,
        clearError: stableClearError,
        clearRefreshError: stableClearError,
        create: () => { createCalls += 1; return true; },
        update: () => true,
        remove: () => true,
      }),
    },
    "../hooks/use-currency-usage": {
      useCurrencyUsage: () => ({ reasons: [], loading: false, error: null, refresh: () => {} }),
    },
    "../services/currency-catalog.service": {
      isKnownCurrencyCode: (raw, set) => {
        const norm = raw.trim().toUpperCase();
        return Boolean(norm && set?.has(norm));
      },
      isCurrencyCodeInUse: (raw) => {
        const norm = raw.trim().toUpperCase();
        dbLookups.push(norm);
        return norm === "PHP" || norm === dbDuplicateCode;
      },
    },
    "../utils/currency-errors": { formatCurrencyError: (err) => err?.message ?? "" },
    "../utils/format-currency-usage-message": { formatCurrencyUsageMessage: () => "" },
  };
  const modalExports = {};
  vm.runInNewContext(
    ts.transpileModule(
      fs.readFileSync(path.join(__dirname, "../components/currency-catalog-modal.tsx"), "utf8"),
      { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } },
    ).outputText,
    {
      exports: modalExports,
      setTimeout: (fn) => { const id = nextTimerId++; timers.set(id, fn); return id; },
      clearTimeout: (id) => { timers.delete(id); },
      require(name) {
        if (name === "react") return react;
        if (name === "react/jsx-runtime") return { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }), Fragment: "Fragment" };
        if (!(name in dependencies)) throw Error("Unexpected dependency: " + name);
        return dependencies[name];
      },
    },
  );

  const renderOpen = () => {
    cursor = 0;
    const outer = modalExports.CurrencyCatalogModal({ visible: true, onClose: () => {} });
    const tree = outer.type(outer.props);
    const pending = effects;
    effects = [];
    pending.forEach((run) => run());
    return tree;
  };

  const findAllInputs = (node, out = []) => {
    if (!node || typeof node !== "object") return out;
    if (node.type === "TextInput") out.push(node);
    const ch = node.props?.children;
    for (const c of Array.isArray(ch) ? ch : [ch]) findAllInputs(c, out);
    return out;
  };

  // Open Create mode via headerRight Add button
  let tree = renderOpen();
  const addBtn = find(tree, "FullScreenFormModal").props.headerRight;
  addBtn.props.onPress();
  tree = renderOpen();
  assert.equal(
    find(tree, "FullScreenFormModal").props.isDirty,
    false,
    "Pristine create editor must not be dirty",
  );

  // Type Name, Symbol, and every prefix of XTS12345 — zero SQLite lookups before debounce!
  const getInputs = (t) => findAllInputs(t);
  getInputs(tree)[1].props.onChangeText("Test Token");
  tree = renderOpen();
  assert.equal(
    find(tree, "FullScreenFormModal").props.isDirty,
    true,
    "Create editor with unsaved fields must be dirty",
  );
  getInputs(tree)[2].props.onChangeText("T$");
  tree = renderOpen();

  for (const prefix of ["X", "XT", "XTS", "XTS1", "XTS12", "XTS123", "XTS1234", "XTS12345"]) {
    getInputs(tree)[0].props.onChangeText(prefix);
    tree = renderOpen();
  }
  // Additional edits to Name/Symbol must also trigger zero render-time DB lookups
  getInputs(tree)[1].props.onChangeText("Test Token v2");
  tree = renderOpen();
  assert.equal(dbLookups.length, 0, "Zero SQL lookups may execute during render/typing before debounce");
  assert.equal(timers.size, 1, "Only one surviving debounce timer should be scheduled");

  // Database replacement cancels pending debounce timer
  for (const fn of [...replacementListeners]) fn();
  assert.equal(timers.size, 0, "Database replacement must cancel obsolete code lookup timer");
  assert.equal(dbLookups.length, 0);

  // Typing a known loaded duplicate ("PHP") disables Save purely in memory with 0 DB lookups/timers
  getInputs(tree)[0].props.onChangeText("PHP");
  tree = renderOpen();
  assert.equal(find(tree, "FullScreenFormModal").props.saveDisabled, true);
  assert.equal(dbLookups.length, 0);
  assert.equal(timers.size, 0);

  // Authoritative save still rejects an unlisted DB duplicate even before debounce fires
  dbDuplicateCode = "XHIDDEN";
  getInputs(tree)[0].props.onChangeText("XHIDDEN");
  tree = renderOpen();
  assert.equal(dbLookups.length, 0, "Still zero lookups before debounce or save");
  find(tree, "FullScreenFormModal").props.onSave();
  assert.deepEqual(dbLookups, ["XHIDDEN"], "Save must perform authoritative DB duplicate check");
  assert.equal(createCalls, 0, "Authoritative duplicate must block createCurrency");

  cleanups.forEach((c) => c?.());
});

test("CUR-F06: useCurrencyUsage defers queries after paint, cancels on close/unmount, handles errors, and refreshes on replacement", () => {
  const scheduled = [];
  let listener = null;
  let unsubscribed = 0;
  let calls = [];
  let shouldThrow = false;

  const runDeferredSyncQuery = (options, query) => {
    if (!options.hasCachedResult) options.setLoading(true);
    let cancelled = false;
    scheduled.push(() => {
      if (cancelled) return;
      try {
        query();
      } finally {
        if (!cancelled) options.setLoading(false);
      }
    });
    return () => { cancelled = true; };
  };

  const h = harness("../hooks/use-currency-usage.ts", {
    "@/infrastructure/database/database-replacement": {
      subscribeToDatabaseReplacement: (fn) => {
        listener = fn;
        return () => { unsubscribed += 1; listener = null; };
      },
    },
    "@/utils/run-deferred-sync-query": { runDeferredSyncQuery },
    "../services/currency-catalog.service": {
      subscribeToCurrencyCatalogChanges: () => () => {},
    },
    "../services/currency-preferences.service": {
      subscribeToCurrencyPreferences: () => () => {},
    },
    "../services/currency-usage.service": {
      getCurrencyUsageReasons: (code) => {
        calls.push(code);
        if (shouldThrow) throw new Error("usage read failed");
        return [{ kind: "budgets", count: 2 }];
      },
    },
  });

  // Closed (null code) runs zero queries
  let state = h.render((exports) => exports.useCurrencyUsage(null));
  assert.equal(state.loading, false);
  assert.equal(calls.length, 0);
  assert.equal(scheduled.length, 0);

  // Opening for USD defers after paint (zero render-time SQL)
  state = h.render((exports) => exports.useCurrencyUsage("USD"));
  assert.equal(calls.length, 0, "Usage query must not run synchronously during render");
  assert.equal(scheduled.length, 1);

  // Closing before paint cancels pending query
  state = h.render((exports) => exports.useCurrencyUsage(null));
  while (scheduled.length) scheduled.shift()();
  assert.equal(calls.length, 0, "Closing before paint must cancel pending usage query");

  // Reopen for USD and flush -> loads reasons cleanly
  h.render((exports) => exports.useCurrencyUsage("USD"));
  while (scheduled.length) scheduled.shift()();
  state = h.render((exports) => exports.useCurrencyUsage("USD"));
  assert.equal(state.loading, false);
  assert.equal(state.error, null);
  assert.deepEqual(calls, ["USD"]);
  assert.equal(state.reasons.length, 1);

  // Database replacement with injected failure sets error cleanly without crashing
  shouldThrow = true;
  listener();
  while (scheduled.length) scheduled.shift()();
  state = h.render((exports) => exports.useCurrencyUsage("USD"));
  assert.match(state.error ?? "", /usage read failed/);

  h.unmount();
  assert.equal(unsubscribed >= 1, true);
});

test("CUR-F02: useCurrencies defers management reads after paint, skips seeding, coalesces replacements, and cancels on unmount", () => {
  const scheduled = [];
  let replacementListener = null;
  let unsubscribed = 0;
  let queryCalls = 0;
  let dataset = [{ code: "PHP", isUsed: true, isLocked: true }];

  const runDeferredSyncQuery = (options, query) => {
    if (!options.hasCachedResult) options.setLoading(true);
    let cancelled = false;
    const job = () => {
      if (cancelled) return;
      try {
        query();
      } finally {
        if (!cancelled) {
          options.onMarkLoaded?.();
          options.setLoading(false);
        }
      }
    };
    scheduled.push(job);
    return () => {
      cancelled = true;
    };
  };

  const h = harness("../hooks/use-currencies.ts", {
    "@/infrastructure/database/database-replacement": {
      subscribeToDatabaseReplacement: (fn) => {
        replacementListener = fn;
        return () => {
          unsubscribed += 1;
          replacementListener = null;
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
    "../services/list-currencies-with-usage.service": {
      listCurrenciesWithUsage: () => {
        queryCalls += 1;
        return dataset;
      },
    },
  });

  // Mount schedules deferred read — zero synchronous reads on frame 1
  let state = h.render((exports) => exports.useCurrencies());
  assert.equal(state.loading, true);
  assert.equal(queryCalls, 0, "Mount must not execute listCurrenciesWithUsage synchronously");
  assert.equal(scheduled.length, 1);

  // Two rapid replacement notifications before paint coalesce into one final execution
  dataset = [{ code: "USD", isUsed: true, isLocked: true }];
  replacementListener();
  replacementListener();
  assert.equal(scheduled.length, 3);
  while (scheduled.length) scheduled.shift()();
  assert.equal(queryCalls, 1, "Superseded deferred jobs must be cancelled and coalesced");

  state = h.render((exports) => exports.useCurrencies());
  assert.equal(state.loading, false);
  assert.deepEqual(state.currencies.map((c) => c.code), ["USD"]);

  // Explicit refresh cancels if unmounted before paint
  state.refresh();
  assert.equal(scheduled.length, 1);
  h.unmount();
  assert.equal(unsubscribed, 1);
  while (scheduled.length) scheduled.shift()();
  assert.equal(queryCalls, 1, "Unmount must cancel pending deferred management read");
});

test("CUR-F02: useActiveCurrencyCount defers count query, coalesces replacements, and cancels on unmount", () => {
  const scheduled = [];
  let replacementListener = null;
  let unsubscribed = 0;
  let countCalls = 0;
  let currentCount = 153;

  const runDeferredSyncQuery = (options, query) => {
    if (!options.hasCachedResult) options.setLoading(true);
    let cancelled = false;
    const job = () => {
      if (cancelled) return;
      try {
        query();
      } finally {
        if (!cancelled) {
          options.onMarkLoaded?.();
          options.setLoading(false);
        }
      }
    };
    scheduled.push(job);
    return () => {
      cancelled = true;
    };
  };

  const h = harness("../hooks/use-active-currency-count.ts", {
    "@/infrastructure/database/database-replacement": {
      subscribeToDatabaseReplacement: (fn) => {
        replacementListener = fn;
        return () => {
          unsubscribed += 1;
          replacementListener = null;
        };
      },
    },
    "@/utils/run-deferred-sync-query": { runDeferredSyncQuery },
    "../repositories/currencies.repository": {
      countActiveCurrencies: () => {
        countCalls += 1;
        return currentCount;
      },
    },
    "../services/currency-catalog.service": {
      subscribeToCurrencyCatalogChanges: () => () => {},
    },
  });

  let state = h.render((exports) => exports.useActiveCurrencyCount());
  assert.equal(state.loading, true);
  assert.equal(countCalls, 0);

  currentCount = 154;
  replacementListener();
  while (scheduled.length) scheduled.shift()();
  assert.equal(countCalls, 1);

  state = h.render((exports) => exports.useActiveCurrencyCount());
  assert.equal(state.loading, false);
  assert.equal(state.count, 154);

  state.refresh();
  h.unmount();
  assert.equal(unsubscribed, 1);
  while (scheduled.length) scheduled.shift()();
  assert.equal(countCalls, 1, "Unmount must cancel pending count read");
});

// Migrated-SQLite verification of covering-index count query & workspace-generation seed gate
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
const { announceDatabaseReplacement } = require("@/infrastructure/database/database-replacement");
const { countActiveCurrencies, listCurrencies } = require("@/modules/currencies/repositories/currencies.repository");
const { subscribeToCurrencyCatalogChanges } = require("@/modules/currencies/services/currency-catalog.service");
const { createCurrency } = require("@/modules/currencies/services/create-currency.service");
const { updateCurrency } = require("@/modules/currencies/services/update-currency.service");
const { deleteCurrency } = require("@/modules/currencies/services/delete-currency.service");
const { listCurrenciesWithUsage } = require("@/modules/currencies/services/list-currencies-with-usage.service");
const {
  ensureCurrenciesSeededForCurrentWorkspace,
  seedCurrenciesIfEmpty,
} = require("@/modules/currencies/services/seed-currencies.service");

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
}

beforeEach(connect);
afterEach(() => sqlite.close());

test("CUR-F02: countActiveCurrencies executes 1 covering-index SELECT and workspace seed gate runs once per generation", () => {
  ensureCurrenciesSeededForCurrentWorkspace();

  const queries = [];
  const originalPrepare = sqlite.prepare.bind(sqlite);
  sqlite.prepare = (query) => {
    queries.push(query);
    return originalPrepare(query);
  };

  // Repeat call in the same workspace generation must be a 0-query no-op
  ensureCurrenciesSeededForCurrentWorkspace();
  assert.equal(queries.length, 0, "Seed gate must execute zero queries when workspace already seeded");

  // Setup count query must execute exactly 1 covering-index SELECT
  const total = countActiveCurrencies(database);
  sqlite.prepare = originalPrepare;

  assert.ok(total >= 150, `Expected seeded active currency count >= 150, got ${total}`);
  assert.equal(queries.length, 1, "Setup count must execute exactly 1 SELECT");
  const plan = originalPrepare(`EXPLAIN QUERY PLAN ${queries[0]}`).all(1);
  assert.ok(
    plan.some((row) => /COVERING INDEX currencies_active_sort_index/i.test(row.detail)),
    `Expected covering index plan, got: ${plan.map((r) => r.detail).join("; ")}`,
  );

  // Database replacement advances generation so seeding runs once for the new workspace
  announceDatabaseReplacement();
  queries.length = 0;
  sqlite.prepare = (query) => {
    queries.push(query);
    return originalPrepare(query);
  };
  ensureCurrenciesSeededForCurrentWorkspace();
  sqlite.prepare = originalPrepare;
  assert.ok(queries.length > 0, "Replacement generation must trigger workspace seed check once");
});

test("CUR-F07: create/update/delete notify independent count/manager/picker consumers once per committed write, skip rollbacks, and never run hidden manager reads", () => {
  seedCurrenciesIfEmpty(database);

  const scheduled = [];
  const runDeferredSyncQuery = (options, query) => {
    if (!options.hasCachedResult) options.setLoading(true);
    let cancelled = false;
    scheduled.push(() => {
      if (cancelled) return;
      try {
        query();
      } finally {
        if (!cancelled) options.setLoading(false);
      }
    });
    return () => { cancelled = true; };
  };
  const flush = () => { while (scheduled.length) scheduled.shift()(); };

  let notifications = 0;
  const unsubCounter = subscribeToCurrencyCatalogChanges(() => {
    notifications += 1;
  });

  let managerReads = 0;
  const countHarness = harness("../hooks/use-active-currency-count.ts", {
    "@/infrastructure/database/database-replacement": { subscribeToDatabaseReplacement: () => () => {} },
    "@/utils/run-deferred-sync-query": { runDeferredSyncQuery },
    "../repositories/currencies.repository": { countActiveCurrencies: () => countActiveCurrencies(database) },
    "../services/currency-catalog.service": { subscribeToCurrencyCatalogChanges },
  });
  const managerHarness = harness("../hooks/use-currencies.ts", {
    "@/infrastructure/database/database-replacement": { subscribeToDatabaseReplacement: () => () => {} },
    "@/utils/run-deferred-sync-query": { runDeferredSyncQuery },
    "../services/currency-catalog.service": { subscribeToCurrencyCatalogChanges },
    "../services/currency-preferences.service": { subscribeToCurrencyPreferences: () => () => {} },
    "../services/list-currencies-with-usage.service": {
      listCurrenciesWithUsage: () => {
        managerReads += 1;
        return listCurrenciesWithUsage(database);
      },
    },
  });
  const pickerHarness = harness("../hooks/use-currency-options.ts", {
    "@/infrastructure/database/database-replacement": { subscribeToDatabaseReplacement: () => () => {} },
    "@/utils/run-deferred-sync-query": { runDeferredSyncQuery },
    "../repositories/currencies.repository": { listCurrencies: () => listCurrencies(database) },
    "../services/currency-catalog.service": { subscribeToCurrencyCatalogChanges },
  });

  // Initial mount & flush
  countHarness.render((e) => e.useActiveCurrencyCount());
  managerHarness.render((e) => e.useCurrencies());
  pickerHarness.render((e) => e.useCurrencyOptions());
  flush();

  const initialCount = countHarness.render((e) => e.useActiveCurrencyCount()).count;
  assert.ok(initialCount >= 150);
  assert.equal(notifications, 0);
  assert.equal(managerReads, 1);

  // 1. Create emits exactly 1 notification and updates all 3 independent consumers
  createCurrency({ code: "XINV", name: "Invalidation Coin", symbol: "I$", minorUnitExponent: 2 }, database);
  assert.equal(notifications, 1);
  flush();
  assert.equal(countHarness.render((e) => e.useActiveCurrencyCount()).count, initialCount + 1);
  assert.ok(managerHarness.render((e) => e.useCurrencies()).currencies.some((c) => c.code === "XINV"));
  assert.ok(pickerHarness.render((e) => e.useCurrencyOptions()).currencies.some((c) => c.code === "XINV"));
  assert.equal(managerReads, 2);

  // 2. Update emits exactly 1 notification and updates symbol across manager & picker
  updateCurrency({ code: "XINV", symbol: "★" }, database);
  assert.equal(notifications, 2);
  flush();
  assert.equal(
    pickerHarness.render((e) => e.useCurrencyOptions()).currencies.find((c) => c.code === "XINV").symbol,
    "★",
  );

  // 3. Failed/rolled-back writes emit ZERO notifications
  assert.throws(() => createCurrency({ code: "XINV", name: "Dup", symbol: "D$", minorUnitExponent: 2 }, database));
  assert.throws(() => deleteCurrency("EUR", database));
  sqlite.exec(`
    CREATE TRIGGER fail_xinv_delete
    BEFORE DELETE ON currencies
    WHEN OLD.code = 'XINV'
    BEGIN
      SELECT RAISE(ABORT, 'rollback delete');
    END;
  `);
  assert.throws(() => deleteCurrency("XINV", database), /rollback delete/);
  sqlite.exec("DROP TRIGGER fail_xinv_delete");
  assert.equal(notifications, 2, "Failed/rolled-back writes must emit zero notifications");

  // 4. Closing manager (unmounting) stops hidden management reads while active count/picker stay fresh
  const readsBeforeClose = managerReads;
  managerHarness.unmount();
  deleteCurrency("XINV", database);
  assert.equal(notifications, 3);
  flush();
  assert.equal(managerReads, readsBeforeClose, "Closed manager must execute zero hidden management reads");
  assert.equal(countHarness.render((e) => e.useActiveCurrencyCount()).count, initialCount);
  assert.equal(pickerHarness.render((e) => e.useCurrencyOptions()).currencies.some((c) => c.code === "XINV"), false);

  countHarness.unmount();
  pickerHarness.unmount();
  unsubCounter();
});
