const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function createHookHarness(file, imports) {
  const slots = [];
  const effects = [];
  const cleanups = [];
  const pending = new Set();
  const timers = new Map();
  let cursor = 0;
  let dirty = false;
  let now = 0;
  let timerId = 0;
  let unmounted = false;
  let output;
  let renderFn;

  const same = (a, b) =>
    a && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));

  const react = {
    useState(initial) {
      const i = cursor++;
      if (!(i in slots)) {
        slots[i] = typeof initial === "function" ? initial() : initial;
      }
      return [
        slots[i],
        (value) => {
          assert.equal(unmounted, false, "State must not update after unmount");
          const next = typeof value === "function" ? value(slots[i]) : value;
          if (!Object.is(next, slots[i])) {
            slots[i] = next;
            dirty = true;
          }
        },
      ];
    },
    useRef(initial) {
      const i = cursor++;
      return slots[i] ?? (slots[i] = { current: initial });
    },
    useMemo(create, deps) {
      const i = cursor++;
      if (!same(slots[i]?.deps, deps)) {
        slots[i] = { deps, value: create() };
      }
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

  const scheduleAfterPaint = (callback) => {
    pending.add(callback);
    return () => pending.delete(callback);
  };

  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(fs.readFileSync(path.resolve(__dirname, file), "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    {
      exports,
      console,
      setTimeout(callback, delay) {
        const id = ++timerId;
        timers.set(id, { callback, at: now + delay });
        return id;
      },
      clearTimeout(id) {
        timers.delete(id);
      },
      require(name) {
        if (name === "react") return react;
        if (name === "@/utils/schedule-after-paint") return { scheduleAfterPaint };
        if (name in imports) return imports[name];
        throw new Error("Unexpected dependency: " + name);
      },
    },
  );

  const settle = () => {
    let iterations = 0;
    do {
      assert.ok(++iterations < 30, "Render loop must settle");
      cursor = 0;
      dirty = false;
      output = renderFn(exports);
      effects.splice(0).forEach((run) => run());
    } while (dirty);
    return output;
  };

  return {
    render(fn) {
      renderFn = fn;
      return settle();
    },
    advance(ms) {
      now += ms;
      for (const [id, timer] of [...timers]) {
        if (timer.at <= now) {
          timers.delete(id);
          timer.callback();
        }
      }
      return settle();
    },
    async paint() {
      const callbacks = [...pending];
      pending.clear();
      callbacks.forEach((run) => run());
      await new Promise((resolve) => setImmediate(resolve));
      return settle();
    },
    unmount() {
      cleanups.forEach((cleanup) => cleanup?.());
      unmounted = true;
    },
    get pending() {
      return pending.size;
    },
    get timers() {
      return timers.size;
    },
  };
}

const DOMAIN_DEFS = [
  ["accounts", "searchAccounts", "search.sectionAccounts"],
  ["pockets", "searchPockets", "search.sectionPockets"],
  ["categories", "searchCategories", "search.sectionCategories"],
  ["budgets", "searchBudgets", "search.sectionBudgets"],
  ["goals", "searchGoals", "search.sectionGoals"],
  ["notes", "searchNotes", "search.sectionNotes"],
  ["schedules", "searchScheduledTransactions", "search.sectionSchedules"],
  ["labels", "searchLabels", "search.sectionLabels"],
  ["subscriptions", "searchSubscriptions", "search.sectionSubscriptions"],
];

function createSearchHarness() {
  const callCounts = {
    transactions: 0,
    accounts: 0,
    pockets: 0,
    categories: 0,
    budgets: 0,
    goals: 0,
    notes: 0,
    schedules: 0,
    labels: 0,
    subscriptions: 0,
  };
  const domainErrors = {};
  let txRows = [
    {
      id: "tx-1",
      name: "Match transaction",
      occurredAt: new Date(2026, 1, 1),
      amountMinorUnits: -1000,
      currencyCode: "PHP",
      type: "expense",
    },
  ];

  const domainRows = {
    accounts: [{ id: "acc-1", name: "Match account", currencyCode: "PHP", accountTypeName: "Bank" }],
    pockets: [{ id: "poc-1", name: "Match pocket", accountId: "acc-1", accountName: "Match account" }],
    categories: [{ id: "cat-1", name: "Match category", type: "expense" }],
    budgets: [{ id: "bud-1", categoryId: "cat-1", categoryName: "Match category", amountMinorUnits: 100, currencyCode: "PHP" }],
    goals: [{ id: "goal-1", name: "Match goal", targetAmountMinorUnits: 500, currencyCode: "PHP" }],
    notes: [{ id: "note-1", title: "Match note", contentPreview: "Body", color: null }],
    schedules: [{ id: "sched-1", name: "Match schedule", note: null, frequency: "monthly", amountMinorUnits: 100, currencyCode: "PHP" }],
    labels: [{ id: "lbl-1", name: "Match label", color: null }],
    subscriptions: [{ id: "sub-1", name: "Match subscription", status: "active", billingCycle: "monthly", amountMinorUnits: 100, currencyCode: "PHP", nextRenewalDate: new Date(2026, 2, 1), archivedAt: null, color: null }],
  };

  const makeDomainFn = (key) => (query, limit) => {
    callCounts[key] += 1;
    assert.equal(limit, 8);
    if (domainErrors[key]) throw domainErrors[key];
    if (query === "zzzznothing") {
      return key === "transactions" ? txRows.filter((r) => r.name.includes(query)) : [];
    }
    return key === "transactions" ? txRows : domainRows[key];
  };

  const t = (key, params) =>
    params?.sections ? `${key}:${params.sections}` : key;

  const imports = {
    "@/infrastructure/localization": { useLocalization: () => ({ t }) },
    "@/utils/currency": { formatCurrency: (amount) => String(amount) },
    "../constants/search-catalog": {
      SEARCH_CATALOG: [
        {
          id: "suggested",
          category: "action",
          titleKey: "Match action",
          descriptionKey: "Description",
          keywords: ["match"],
          route: "/",
          iconName: "plus",
        },
      ],
      SUGGESTED_SHORTCUT_IDS: ["suggested"],
    },
    "@/modules/transactions": { searchTransactions: makeDomainFn("transactions") },
    "@/modules/accounts": {
      searchAccounts: makeDomainFn("accounts"),
      searchPockets: makeDomainFn("pockets"),
    },
    "@/modules/categories": { searchCategories: makeDomainFn("categories") },
    "@/modules/budgets": { searchBudgets: makeDomainFn("budgets") },
    "@/modules/goals": { searchGoals: makeDomainFn("goals") },
    "@/modules/notes": { searchNotes: makeDomainFn("notes") },
    "@/modules/scheduled-transactions": { searchScheduledTransactions: makeDomainFn("schedules") },
    "@/modules/labels": { searchLabels: makeDomainFn("labels") },
    "@/modules/subscriptions": { searchSubscriptions: makeDomainFn("subscriptions") },
    "@/modules/settings": {
      usePrivacyMode: () => ({ isPrivate: false }),
      formatPrivacyAmount: (amount, isPrivate) => (isPrivate ? "••••••" : amount),
    },
  };

  const h = createHookHarness("../hooks/use-general-search.ts", imports);
  let query = "";
  let open = true;

  return {
    ...h,
    callCounts,
    domainErrors,
    setTxError(err) {
      domainErrors.transactions = err;
    },
    setTxRows(rows) {
      txRows = rows;
    },
    render(value = query, isOpen = open) {
      query = value;
      open = isOpen;
      return h.render((exports) => exports.useGeneralSearch(query, open));
    },
    get pending() {
      return h.pending;
    },
    get timers() {
      return h.timers;
    },
  };
}

test("GSQE-F02: transaction SQL error resolves loading, exposes error, and recovers via targeted retry()", async () => {
  const h = createSearchHarness();
  h.setTxError(new Error("SQLITE_BUSY: database is locked"));

  h.render("zzzznothing");
  h.advance(150);
  const failed = await h.paint();

  assert.equal(failed.loading, false, "Loading skeleton must not stay stuck");
  assert.equal(failed.error, "search.errorSubtitle");
  assert.deepEqual(Array.from(failed.failedSections), ["search.sectionTransactions"]);
  assert.equal(failed.sections.length, 0);
  assert.equal(h.callCounts.transactions, 1);
  assert.equal(h.callCounts.notes, 1);

  // Now simulate recovery and tap Retry
  h.setTxError(null);
  h.setTxRows([
    {
      id: "tx-recovered",
      name: "zzzznothing coffee",
      occurredAt: new Date(2026, 1, 1),
      amountMinorUnits: -2500,
      currencyCode: "PHP",
      type: "expense",
    },
  ]);

  failed.retry();
  const retrying = h.render();
  assert.equal(retrying.loading, true);
  assert.equal(h.pending, 1);
  const recovered = await h.paint();

  assert.equal(recovered.loading, false);
  assert.equal(recovered.error, null);
  assert.deepEqual(Array.from(recovered.failedSections), []);
  assert.equal(h.callCounts.transactions, 2, "Retry must re-run failed transactions search");
  assert.equal(h.callCounts.notes, 1, "Retry must NOT re-run healthy domains");
  assert.equal(recovered.sections.length, 1);
  assert.equal(recovered.sections[0].category, "transaction");
  assert.equal(recovered.sections[0].data[0].id, "user_tx_tx-recovered");

  h.unmount();
});

test("GSQE-F02: each domain service error surfaces truthfully, preserves partial results, and retries only failed domains", async () => {
  for (const [domainKey, _fnName, sectionKey] of DOMAIN_DEFS) {
    const h = createSearchHarness();
    h.domainErrors[domainKey] = new Error(`Failed to search ${domainKey}`);

    h.render("match");
    h.advance(150);
    const partial = await h.paint();

    assert.equal(partial.loading, false, `${domainKey}: must not stay loading`);
    assert.equal(partial.error, "search.errorSubtitle", `${domainKey}: must expose error`);
    assert.deepEqual(Array.from(partial.failedSections), [sectionKey]);
    assert.ok(
      partial.sections.length > 0,
      `${domainKey}: remaining healthy sections stay visible (Q-GSQE01)`,
    );

    const countsBefore = { ...h.callCounts };
    h.domainErrors[domainKey] = null;
    partial.retry();
    h.render();
    assert.equal(h.pending, 1);
    const recovered = await h.paint();

    assert.equal(recovered.error, null);
    assert.deepEqual(Array.from(recovered.failedSections), []);
    for (const key of Object.keys(h.callCounts)) {
      if (key === domainKey) {
        assert.equal(
          h.callCounts[key],
          countsBefore[key] + 1,
          `${domainKey}: retry must re-run the failed domain`,
        );
      } else {
        assert.equal(
          h.callCounts[key],
          countsBefore[key],
          `${domainKey}: retry must not re-run healthy domain ${key}`,
        );
      }
    }
    h.unmount();
  }
});

test("GSQE-F02: clearing, replacing query, closing, or unmounting cancels pending reads with no stale error", async () => {
  // 1. Immediate clear drops error and restores shortcuts
  {
    const h = createSearchHarness();
    h.setTxError(new Error("SQLITE_IOERR"));
    h.render("match");
    h.advance(150);
    const failed = await h.paint();
    assert.equal(failed.error, "search.errorSubtitle");

    const cleared = h.render("   ");
    assert.equal(cleared.hasQuery, false);
    assert.equal(cleared.loading, false);
    assert.equal(cleared.error, null);
    assert.deepEqual(Array.from(cleared.failedSections), []);
    assert.equal(cleared.sections[0].data[0].isSuggested, true);
    h.unmount();
  }

  // 2. Replace query / close / unmount while a failing retry is pending
  for (const mode of ["replace", "close", "unmount"]) {
    const h = createSearchHarness();
    h.setTxError(new Error("boom"));
    h.render("match");
    h.advance(150);
    const failed = await h.paint();
    assert.equal(failed.error, "search.errorSubtitle");

    failed.retry();
    h.render();
    assert.equal(h.pending, 1);

    if (mode === "replace") {
      h.setTxError(null);
      h.render("other");
      assert.equal(h.pending, 0, "Pending retry must be cancelled on query replacement");
      h.advance(150);
      const next = await h.paint();
      assert.equal(next.error, null);
      h.unmount();
    } else if (mode === "close") {
      const closed = h.render("match", false);
      assert.equal(h.pending, 0);
      assert.equal(closed.error, null);
      h.unmount();
    } else {
      h.unmount();
      assert.equal(h.pending, 0);
    }
  }
});

test("GSQE-F02: GeneralSearchModal renders full error state, partial error banner, and working Retry control", () => {
  const modalPath = path.resolve(__dirname, "../components/general-search-modal.tsx");
  const source = fs.readFileSync(modalPath, "utf8");

  let mockSearchState = {
    sections: [],
    totalResults: 0,
    hasQuery: true,
    loading: false,
    error: null,
    failedSections: [],
    retry: () => {},
  };
  let isSearchOpen = true;
  let hookCalls = 0;

  const react = {
    memo: (fn) => fn,
    useState: (init) => [typeof init === "function" ? init() : init, () => {}],
    useCallback: (fn) => fn,
    useRef: (init) => ({ current: init }),
    useEffect: () => {},
    createElement(type, props, ...children) {
      return { type, props: { ...(props || {}), children } };
    },
  };

  const jsxRuntime = {
    jsx: (type, props) => ({ type, props: props || {} }),
    jsxs: (type, props) => ({ type, props: props || {} }),
    Fragment: "Fragment",
  };

  const makeComp = (name) => name;
  const rn = {
    Keyboard: { dismiss: () => {} },
    Modal: makeComp("Modal"),
    Platform: { OS: "android" },
    Pressable: makeComp("Pressable"),
    SectionList: makeComp("SectionList"),
    StyleSheet: { create: (s) => s, absoluteFill: {} },
    Text: makeComp("Text"),
    TextInput: makeComp("TextInput"),
    View: makeComp("View"),
    useWindowDimensions: () => ({ width: 390, height: 844 }),
  };

  const exports = {};
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;

  vm.runInNewContext(compiled, {
    exports,
    console,
    setTimeout,
    clearTimeout,
    require(name) {
      if (name === "react") return { default: react, ...react };
      if (name === "react/jsx-runtime") return jsxRuntime;
      if (name === "react-native") return rn;
      if (name === "expo-router") return { useRouter: () => ({ navigate: () => {} }) };
      if (name === "react-native-safe-area-context")
        return { useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) };
      if (name === "lucide-react-native")
        return new Proxy({}, { get: (_, prop) => String(prop) });
      if (name === "@/components/page-container")
        return { PageLoadingState: makeComp("PageLoadingState") };
      if (name === "@/constants/layout") return { isTabletOrDesktop: () => false };
      if (name === "@/hooks")
        return { useRegisterActiveModal: () => {} };
      if (name === "@/hooks/use-app-theme")
        return {
          useAppTheme: () => ({
            colors: {
              background: "#fff",
              border: "#ccc",
              danger: "#ef4444",
              onPrimary: "#fff",
              primary: "#2563eb",
              surface: "#f8fafc",
              surfaceMuted: "#f1f5f9",
              textMuted: "#64748b",
              textPrimary: "#0f172a",
              textSecondary: "#475569",
            },
            spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 },
            borderRadius: { small: 6, medium: 10, large: 14, round: 999 },
          }),
          useThemeStyles: (factory) =>
            factory({
              colors: {
                background: "#fff",
                border: "#ccc",
                danger: "#ef4444",
                onPrimary: "#fff",
                primary: "#2563eb",
                surface: "#f8fafc",
                surfaceMuted: "#f1f5f9",
                textMuted: "#64748b",
                textPrimary: "#0f172a",
                textSecondary: "#475569",
              },
              spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 },
              borderRadius: { small: 6, medium: 10, large: 14, round: 999 },
            }),
        };
      if (name === "@/infrastructure/localization")
        return {
          useLocalization: () => ({
            t: (k, params) => (params?.sections ? `${k}:${params.sections}` : k),
          }),
        };
      if (name === "../context/search-context")
        return {
          useSearch: () => ({ isSearchOpen, closeSearch: () => {} }),
        };
      if (name === "../hooks/use-general-search")
        return {
          useGeneralSearch: () => {
            hookCalls += 1;
            return mockSearchState;
          },
        };
      throw new Error("Unexpected modal dependency: " + name);
    },
  });

  function renderTree(node) {
    if (!node || typeof node !== "object") return node;
    if (Array.isArray(node)) return node.map(renderTree);
    if (typeof node.type === "function") {
      return renderTree(node.type(node.props));
    }
    const nextProps = { ...node.props };
    if (nextProps.children !== undefined) {
      nextProps.children = renderTree(nextProps.children);
    }
    if (nextProps.ListEmptyComponent !== undefined) {
      nextProps.ListEmptyComponent = renderTree(nextProps.ListEmptyComponent);
    }
    if (nextProps.ListHeaderComponent !== undefined) {
      nextProps.ListHeaderComponent = renderTree(nextProps.ListHeaderComponent);
    }
    return { ...node, props: nextProps };
  }

  function findAll(node, predicate, out = []) {
    if (!node || typeof node !== "object") return out;
    if (Array.isArray(node)) {
      for (const child of node) findAll(child, predicate, out);
      return out;
    }
    if (predicate(node)) out.push(node);
    if (node.props) {
      findAll(node.props.children, predicate, out);
      findAll(node.props.ListEmptyComponent, predicate, out);
      findAll(node.props.ListHeaderComponent, predicate, out);
    }
    return out;
  }

  function collectText(node, out = []) {
    if (typeof node === "string" || typeof node === "number") {
      out.push(String(node));
    } else if (Array.isArray(node)) {
      node.forEach((n) => collectText(n, out));
    } else if (node && typeof node === "object" && node.props) {
      collectText(node.props.children, out);
      collectText(node.props.ListEmptyComponent, out);
      collectText(node.props.ListHeaderComponent, out);
    }
    return out;
  }

  // 1. Closed guard: never calls useGeneralSearch
  isSearchOpen = false;
  assert.equal(renderTree(exports.GeneralSearchModal()), null);
  assert.equal(hookCalls, 0);

  // 2. Full error state (0 sections)
  isSearchOpen = true;
  let retryInvocations = 0;
  mockSearchState = {
    sections: [],
    totalResults: 0,
    hasQuery: true,
    loading: false,
    error: "search.errorSubtitle",
    failedSections: ["TRANSACTIONS"],
    retry: () => {
      retryInvocations += 1;
    },
  };
  const fullErrorTree = renderTree(exports.GeneralSearchModal());
  const fullErrorTexts = collectText(fullErrorTree);
  assert.ok(fullErrorTexts.includes("search.errorTitle"));
  assert.ok(fullErrorTexts.includes("search.partialErrorSections:TRANSACTIONS"));
  assert.equal(
    fullErrorTexts.includes("search.noResultsTitle"),
    false,
    "Error state must not masquerade as no-results",
  );
  const fullRetryBtns = findAll(
    fullErrorTree,
    (n) => n.type === "Pressable" && n.props.accessibilityLabel === "common.retry",
  );
  assert.equal(fullRetryBtns.length, 1);
  fullRetryBtns[0].props.onPress();
  assert.equal(retryInvocations, 1);

  // 3. Partial error state (>0 sections) -> banner in ListHeaderComponent + results preserved
  mockSearchState = {
    sections: [
      {
        category: "account",
        title: "ACCOUNTS",
        data: [{ id: "acc-1", category: "account", title: "Cash", description: "PHP", iconName: "wallet", route: "/accounts" }],
      },
    ],
    totalResults: 1,
    hasQuery: true,
    loading: false,
    error: "search.errorSubtitle",
    failedSections: ["NOTES"],
    retry: () => {
      retryInvocations += 1;
    },
  };
  const partialTree = renderTree(exports.GeneralSearchModal());
  const partialTexts = collectText(partialTree);
  assert.ok(partialTexts.includes("search.partialErrorTitle"));
  assert.ok(partialTexts.includes("search.partialErrorSections:NOTES"));
  const partialRetryBtns = findAll(
    partialTree,
    (n) => n.type === "Pressable" && n.props.accessibilityLabel === "common.retry",
  );
  assert.equal(partialRetryBtns.length, 1);
  partialRetryBtns[0].props.onPress();
  assert.equal(retryInvocations, 2);

  // 4. Genuine empty results (no error) -> shows noResultsTitle, no Retry button
  mockSearchState = {
    sections: [],
    totalResults: 0,
    hasQuery: true,
    loading: false,
    error: null,
    failedSections: [],
    retry: () => {},
  };
  const emptyTree = renderTree(exports.GeneralSearchModal());
  const emptyTexts = collectText(emptyTree);
  assert.ok(emptyTexts.includes("search.noResultsTitle"));
  assert.equal(
    findAll(
      emptyTree,
      (n) => n.type === "Pressable" && n.props.accessibilityLabel === "common.retry",
    ).length,
    0,
  );
});
