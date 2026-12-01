const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function createComponentHarness(filePath, buildImports, options = {}) {
  const slotsByKey = new Map();
  const cleanupsByKey = new Map();
  const pendingEffects = [];
  const timers = new Map();
  let now = 0;
  let timerId = 0;
  let dirty = false;
  let unmounted = false;
  let activeKey = "root";
  let cursor = 0;

  const same = (a, b) =>
    a && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));

  function getSlots(key) {
    if (!slotsByKey.has(key)) slotsByKey.set(key, []);
    return slotsByKey.get(key);
  }
  function getCleanups(key) {
    if (!cleanupsByKey.has(key)) cleanupsByKey.set(key, []);
    return cleanupsByKey.get(key);
  }

  const react = {
    memo: (fn) => fn,
    useState(initial) {
      const key = activeKey;
      const slots = getSlots(key);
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
      const slots = getSlots(activeKey);
      const i = cursor++;
      if (!(i in slots)) slots[i] = { current: initial };
      return slots[i];
    },
    useMemo(create, deps) {
      const slots = getSlots(activeKey);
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
      const key = activeKey;
      const slots = getSlots(key);
      const cleanups = getCleanups(key);
      const i = cursor++;
      if (!same(slots[i], deps)) {
        slots[i] = deps;
        pendingEffects.push(() => {
          cleanups[i]?.();
          cleanups[i] = effect();
        });
      }
    },
    createElement(type, props, ...children) {
      return { type, props: { ...(props || {}), children } };
    },
  };

  const jsxRuntime = {
    jsx: (type, props) => ({ type, props: props || {} }),
    jsxs: (type, props) => ({ type, props: props || {} }),
    Fragment: "Fragment",
  };

  const exports = {};
  const compiled = ts.transpileModule(fs.readFileSync(filePath, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;

  const customImports = buildImports();

  vm.runInNewContext(compiled, {
    exports,
    console,
    setTimeout(callback, delay) {
      const id = ++timerId;
      timers.set(id, { callback, at: now + delay, delay });
      return id;
    },
    clearTimeout(id) {
      timers.delete(id);
    },
    require(name) {
      if (name === "react") return { default: react, ...react };
      if (name === "react/jsx-runtime") return jsxRuntime;
      if (name in customImports) return customImports[name];
      throw new Error(`Unexpected dependency in ${path.basename(filePath)}: ${name}`);
    },
  });

  let lastTree = null;
  let renderFn = null;
  const mountedComponentKeys = new Set();

  function renderNode(node, pathKey) {
    if (!node || typeof node !== "object") return node;
    if (Array.isArray(node)) {
      return node.map((child, idx) => renderNode(child, `${pathKey}.${idx}`));
    }
    if (typeof node.type === "function") {
      const compKey = `${pathKey}:${node.type.name || "anon"}`;
      mountedComponentKeys.add(compKey);
      const prevKey = activeKey;
      const prevCursor = cursor;
      activeKey = compKey;
      cursor = 0;
      const rendered = node.type(node.props || {});
      activeKey = prevKey;
      cursor = prevCursor;
      return renderNode(rendered, compKey);
    }
    const nextProps = { ...(node.props || {}) };
    if (nextProps.children !== undefined) {
      nextProps.children = renderNode(nextProps.children, `${pathKey}.c`);
    }
    return { ...node, props: nextProps };
  }

  function settle() {
    let iterations = 0;
    do {
      assert.ok(++iterations < 40, "Render loop must settle");
      dirty = false;
      const prevKeys = new Set(mountedComponentKeys);
      mountedComponentKeys.clear();
      lastTree = renderNode(renderFn(exports), "root");
      for (const oldKey of prevKeys) {
        if (!mountedComponentKeys.has(oldKey)) {
          const cleanups = cleanupsByKey.get(oldKey) || [];
          cleanups.forEach((fn) => fn?.());
          cleanupsByKey.delete(oldKey);
          slotsByKey.delete(oldKey);
        }
      }
      pendingEffects.splice(0).forEach((run) => run());
    } while (dirty);
    return lastTree;
  }

  return {
    render(fn) {
      renderFn = fn;
      return settle();
    },
    rerender() {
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
      return unmounted ? lastTree : settle();
    },
    unmount() {
      for (const cleanups of cleanupsByKey.values()) {
        cleanups.forEach((fn) => fn?.());
      }
      cleanupsByKey.clear();
      mountedComponentKeys.clear();
      unmounted = true;
    },
    get tree() {
      return lastTree;
    },
    get timers() {
      return timers.size;
    },
    get timerDelays() {
      return [...timers.values()].map((t) => t.delay);
    },
  };
}

function findNode(node, predicate) {
  if (!node || typeof node !== "object") return null;
  if (Array.isArray(node)) {
    for (const child of node) {
      const hit = findNode(child, predicate);
      if (hit) return hit;
    }
    return null;
  }
  if (predicate(node)) return node;
  if (node.props?.children !== undefined) {
    return findNode(node.props.children, predicate);
  }
  return null;
}

function createQuickEntryHarness({ platformOS = "android" } = {}) {
  let isLocked = false;
  let saveTxResolver = null;
  const heavyHookCalls = { accounts: 0, categories: 0, presets: 0, transactions: 0 };

  const harness = createComponentHarness(
    path.resolve(__dirname, "../components/global-quick-entry-host.tsx"),
    () => ({
      "react-native": {
        DeviceEventEmitter: { emit: () => {} },
        Platform: { OS: platformOS },
      },
      "@/modules/accounts": {
        useAccounts: () => {
          heavyHookCalls.accounts += 1;
          return { accounts: [], pockets: [], loading: false, refresh: () => {} };
        },
      },
      "@/modules/categories": {
        useCategories: () => {
          heavyHookCalls.categories += 1;
          return { categories: [], loading: false, refresh: () => {} };
        },
      },
      "@/modules/currencies": {
        useCurrencyPreferences: () => ({ preferences: { defaultCurrency: "PHP" } }),
      },
      "@/modules/transactions": {
        TransactionFormModal: "TransactionFormModal",
        useTransactionPresets: () => {
          heavyHookCalls.presets += 1;
          return {
            presets: [],
            archivedPresets: [],
            sortBy: "manual",
            setSortBy: () => {},
            loading: false,
            pending: false,
            error: null,
            clearError: () => {},
            savePreset: async () => true,
            archivePreset: async () => true,
            deletePreset: async () => true,
            restorePreset: async () => true,
            permanentlyDeletePreset: async () => true,
            reorderPresets: async () => true,
          };
        },
        useTransactions: () => {
          heavyHookCalls.transactions += 1;
          return {
            recordTransaction: () =>
              new Promise((resolve) => {
                saveTxResolver = resolve;
              }),
            recordTransfer: async () => "tgrp_1",
            editTransaction: async () => true,
            editTransfer: async () => true,
            deleteTx: async () => true,
            error: null,
            clearError: () => {},
            pendingAction: false,
            refresh: () => {},
          };
        },
      },
      "@/modules/chat-with-kai": {
        ChatWithKaiModal: "ChatWithKaiModal",
        buildChatSavedTransactionResult: ({ id, input }) => ({
          id,
          type: input.type,
          amountMinorUnits: Math.abs(input.amountMinorUnits),
          signedAmountMinorUnits: input.amountMinorUnits,
        }),
        buildChatSavedTransferResult: ({ id, input }) => ({
          id,
          type: "transfer",
          amountMinorUnits: Math.abs(input.amountMinorUnits),
          signedAmountMinorUnits: -Math.abs(input.amountMinorUnits),
        }),
      },
      "@/modules/settings": {
        useShakeActionSetting: () => ({ shakeAction: "chat_with_kai" }),
      },
      "@/modules/security": {
        useAppLock: () => ({ isLocked }),
      },
      "@/hooks": {
        useIsAnyModalActive: () => false,
      },
      "../context/quick-entry-context": {
        QuickEntryContext: { Provider: "QuickEntryContext.Provider" },
      },
      "../hooks/use-shake-gesture": {
        useShakeGesture: () => {},
      },
    }),
  );

  harness.render((exports) => ({
    type: exports.QuickEntryProvider,
    props: { children: null },
  }));

  const getContext = () =>
    findNode(harness.tree, (n) => n.type === "QuickEntryContext.Provider").props
      .value;
  const getChatModal = () =>
    findNode(harness.tree, (n) => n.type === "ChatWithKaiModal");
  const getFormModal = () =>
    findNode(harness.tree, (n) => n.type === "TransactionFormModal");

  return {
    harness,
    heavyHookCalls,
    getContext,
    getChatModal,
    getFormModal,
    setLocked(next) {
      isLocked = next;
      harness.rerender();
    },
    resolveSaveTx(val) {
      const fn = saveTxResolver;
      saveTxResolver = null;
      fn?.(val);
    },
  };
}

test("GSQE-F04: Chat -> Form transition cancelled by closeQuickEntry never reopens (Android & iOS)", () => {
  for (const platformOS of ["android", "ios"]) {
    const { harness, getContext, getChatModal, getFormModal } =
      createQuickEntryHarness({ platformOS });

    getContext().openChatWithKai();
    harness.rerender();
    assert.ok(getChatModal(), `${platformOS}: Chat should be open`);
    assert.equal(getFormModal(), null);

    // Trigger Chat -> Form edit transition
    getChatModal().props.onEditInForm(
      { id: "draft-1", type: "expense", amountMinorUnits: -2000 },
      () => {},
      false,
    );
    harness.rerender();
    assert.equal(harness.timers, 1);
    assert.equal(harness.timerDelays[0], platformOS === "ios" ? 250 : 80);

    // User closes Quick Entry before the transition timer fires
    getContext().closeQuickEntry();
    harness.rerender();
    assert.equal(getContext().isQuickEntryOpen, false);
    assert.equal(harness.timers, 0, `${platformOS}: closeQuickEntry must clear transition timer`);

    // Advance well past both platform delays -> form must NOT reopen
    harness.advance(500);
    assert.equal(getContext().isQuickEntryOpen, false);
    assert.equal(getFormModal(), null);
    assert.equal(getChatModal(), null);

    harness.unmount();
  }
});

test("GSQE-F04: Form -> Chat return transition cancelled by closeQuickEntry, openManualEntry, App Lock, and unmount", () => {
  for (const interruption of ["close", "manual", "lock", "unmount"]) {
    const { harness, getContext, getChatModal, getFormModal, setLocked } =
      createQuickEntryHarness({ platformOS: "ios" });

    // Open Chat -> Edit in Form -> complete transition
    getContext().openChatWithKai();
    harness.rerender();
    getChatModal().props.onEditInForm(
      { id: "draft-1", type: "expense", amountMinorUnits: -2000 },
      () => {},
      false,
    );
    harness.rerender();
    harness.advance(250);
    assert.ok(getFormModal(), `${interruption}: Form should be open`);
    assert.equal(getChatModal(), null);

    // Close form -> schedules return-to-Chat timer (250ms)
    getFormModal().props.onClose();
    harness.rerender();
    assert.equal(harness.timers, 1);

    if (interruption === "close") {
      getContext().closeQuickEntry();
      harness.rerender();
      assert.equal(harness.timers, 0);
      harness.advance(500);
      assert.equal(getContext().isQuickEntryOpen, false);
      assert.equal(getChatModal(), null);
      assert.equal(getFormModal(), null);
      harness.unmount();
    } else if (interruption === "manual") {
      getContext().openManualEntry("income");
      harness.rerender();
      assert.equal(harness.timers, 0);
      harness.advance(500);
      // Must have ONLY manual income form open — never dual Chat + Form!
      assert.ok(getFormModal());
      assert.equal(getFormModal().props.initialType, "income");
      assert.equal(getChatModal(), null);
      harness.unmount();
    } else if (interruption === "lock") {
      setLocked(true);
      assert.equal(harness.timers, 0);
      harness.advance(500);
      assert.equal(getContext().isQuickEntryOpen, false);
      assert.equal(getChatModal(), null);
      assert.equal(getFormModal(), null);
      harness.unmount();
    } else {
      harness.unmount();
      assert.equal(harness.timers, 0);
      harness.advance(500); // Must not throw post-unmount state update
    }
  }
});

test("GSQE-F04: stale async save resolving after closeQuickEntry does not invoke stale onChatEditSaved callback", async () => {
  const { harness, getContext, getChatModal, getFormModal, resolveSaveTx } =
    createQuickEntryHarness({ platformOS: "android" });

  let savedCallbackCalls = 0;
  getContext().openChatWithKai();
  harness.rerender();
  getChatModal().props.onEditInForm(
    { id: "draft-1", type: "expense", amountMinorUnits: -2000 },
    () => {
      savedCallbackCalls += 1;
    },
    false,
  );
  harness.rerender();
  harness.advance(80);
  assert.ok(getFormModal());

  const savePromise = getFormModal().props.onSaveTransaction({
    accountId: "acc_1",
    type: "expense",
    amountMinorUnits: -2000,
    currencyCode: "PHP",
  });

  // Close Quick Entry before async save settles
  getContext().closeQuickEntry();
  harness.rerender();

  resolveSaveTx("tx_123");
  await savePromise;

  assert.equal(savedCallbackCalls, 0, "Stale session save must not invoke old Chat callback");
  harness.unmount();
});

test("GSQE-F04: GeneralSearchModal prevents double-tap navigation and cancels pending 50ms timer on reopen or unmount", () => {
  for (const mode of ["double_tap", "reopen", "unmount"]) {
    let isSearchOpen = true;
    const navigatedRoutes = [];

    const harness = createComponentHarness(
      path.resolve(__dirname, "../../search/components/general-search-modal.tsx"),
      () => ({
        "react-native": {
          Keyboard: { dismiss: () => {} },
          Modal: "Modal",
          Platform: { OS: "android" },
          Pressable: "Pressable",
          SectionList: "SectionList",
          StyleSheet: { create: (s) => s, absoluteFill: {} },
          Text: "Text",
          TextInput: "TextInput",
          View: "View",
          useWindowDimensions: () => ({ width: 390, height: 844 }),
        },
        "expo-router": {
          useRouter: () => ({
            navigate: (route) => navigatedRoutes.push(route),
          }),
        },
        "react-native-safe-area-context": {
          useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
        },
        "lucide-react-native": new Proxy({}, { get: (_, prop) => String(prop) }),
        "@/components/page-container": { PageLoadingState: "PageLoadingState" },
        "@/constants/layout": { isTabletOrDesktop: () => false },
        "@/hooks": { useRegisterActiveModal: () => {} },
        "@/hooks/use-app-theme": {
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
        },
        "@/infrastructure/localization": {
          useLocalization: () => ({ t: (k) => k }),
        },
        "../context/search-context": {
          useSearch: () => ({
            isSearchOpen,
            closeSearch: () => {
              isSearchOpen = false;
            },
          }),
        },
        "../hooks/use-general-search": {
          useGeneralSearch: () => ({
            sections: [
              {
                category: "account",
                title: "ACCOUNTS",
                data: [
                  { id: "a1", category: "account", title: "Cash", description: "PHP", iconName: "wallet", route: "/accounts?accountId=a1" },
                  { id: "a2", category: "account", title: "Bank", description: "PHP", iconName: "wallet", route: "/accounts?accountId=a2" },
                ],
              },
            ],
            totalResults: 2,
            hasQuery: true,
            loading: false,
            error: null,
            failedSections: [],
            retry: () => {},
          }),
        },
      }),
    );

    harness.render((exports) => ({
      type: exports.GeneralSearchModal,
      props: {},
    }));

    const sectionList = findNode(harness.tree, (n) => n.type === "SectionList");
    const row1 = sectionList.props.renderItem({
      item: sectionList.props.sections[0].data[0],
    });
    const row2 = sectionList.props.renderItem({
      item: sectionList.props.sections[0].data[1],
    });

    const pressRow = (row) =>
      typeof row.props.onPress === "function"
        ? row.props.onPress()
        : row.props.onSelect(row.props.item);

    pressRow(row1);
    if (mode === "double_tap") {
      // Rapid second tap before modal unmounts
      pressRow(row2);
      harness.rerender();
      assert.equal(harness.timers, 1);
      harness.advance(100);
      assert.deepEqual(navigatedRoutes, ["/accounts?accountId=a1"]);
      harness.unmount();
    } else if (mode === "reopen") {
      harness.rerender();
      assert.equal(harness.timers, 1);
      // Reopen Search before 50ms elapses -> cancels pending navigation
      isSearchOpen = true;
      harness.rerender();
      assert.equal(harness.timers, 0);
      harness.advance(100);
      assert.deepEqual(navigatedRoutes, []);
      harness.unmount();
    } else {
      harness.rerender();
      assert.equal(harness.timers, 1);
      harness.unmount();
      assert.equal(harness.timers, 0);
      harness.advance(100);
      assert.deepEqual(navigatedRoutes, []);
    }
  }
});

test("GSQE-F04: GesturesSettingsModal cancels pending 200ms Test timer on double-tap, reopen, or unmount", () => {
  for (const mode of ["double_tap", "reopen", "unmount"]) {
    let visible = true;
    const testCalls = [];

    const harness = createComponentHarness(
      path.resolve(__dirname, "../components/gestures-settings-modal.tsx"),
      () => ({
        "react-native": {
          Keyboard: { dismiss: () => {} },
          Modal: "Modal",
          Pressable: "Pressable",
          ScrollView: "ScrollView",
          StyleSheet: { create: (s) => s, absoluteFill: {} },
          Text: "Text",
          View: "View",
        },
        "lucide-react-native": new Proxy({}, { get: (_, prop) => String(prop) }),
        "@/hooks": { useRegisterActiveModal: () => {} },
        "@/hooks/use-app-theme": {
          useAppTheme: () => ({
            colors: {
              accent: "#10b981",
              background: "#fff",
              border: "#ccc",
              onPrimary: "#fff",
              primary: "#2563eb",
              surface: "#f8fafc",
              surfaceElevated: "#fff",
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
                accent: "#10b981",
                background: "#fff",
                border: "#ccc",
                onPrimary: "#fff",
                primary: "#2563eb",
                surface: "#f8fafc",
                surfaceElevated: "#fff",
                surfaceMuted: "#f1f5f9",
                textMuted: "#64748b",
                textPrimary: "#0f172a",
                textSecondary: "#475569",
              },
              spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 },
              borderRadius: { small: 6, medium: 10, large: 14, round: 999 },
            }),
        },
        "@/infrastructure/localization": {
          useLocalization: () => ({ t: (k) => k }),
        },
        "react-native-safe-area-context": {
          useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
        },
        "@/components": { InfoModal: "InfoModal" },
      }),
    );

    const renderModal = () =>
      harness.render((exports) => ({
        type: exports.GesturesSettingsModal,
        props: {
          visible,
          shakeAction: "chat_with_kai",
          onClose: () => {
            visible = false;
          },
          onSelectShakeAction: () => {},
          onTestShake: (action) => testCalls.push(action),
        },
      }));

    renderModal();
    const testBtn = findNode(
      harness.tree,
      (n) =>
        n.type === "Pressable" &&
        n.props.accessibilityLabel === "settings.testShakeGesture",
    );
    assert.ok(testBtn);

    testBtn.props.onPress();
    if (mode === "double_tap") {
      testBtn.props.onPress();
      assert.equal(harness.timers, 1);
      harness.advance(300);
      assert.deepEqual(testCalls, ["chat_with_kai"]);
      harness.unmount();
    } else if (mode === "reopen") {
      renderModal(); // visible = false
      assert.equal(harness.timers, 1);
      visible = true;
      renderModal(); // visible = true cancels pending test
      assert.equal(harness.timers, 0);
      harness.advance(300);
      assert.deepEqual(testCalls, []);
      harness.unmount();
    } else {
      assert.equal(harness.timers, 1);
      harness.unmount();
      assert.equal(harness.timers, 0);
      harness.advance(300);
      assert.deepEqual(testCalls, []);
    }
  }
});
