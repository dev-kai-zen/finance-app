const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function createSharedAppHarness({ platformOS = "android" } = {}) {
  const slotsByKey = new Map();
  const cleanupsByKey = new Map();
  const pendingEffects = [];
  const timers = new Map();
  let now = 10_000;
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

  function compileModule(absPath, requireFn) {
    const exports = {};
    const compiled = ts.transpileModule(fs.readFileSync(absPath, "utf8"), {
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
      Date: { now: () => now },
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
        return requireFn(name);
      },
    });
    return exports;
  }

  // Controllable native sensor & AppState fakes
  let appState = "active";
  const appStateListeners = new Set();
  const accelListeners = new Set();
  let accelSubscriptionsCreated = 0;
  let accelSubscriptionsRemoved = 0;
  let hapticCount = 0;

  const AppState = {
    get currentState() {
      return appState;
    },
    addEventListener(event, listener) {
      assert.equal(event, "change");
      appStateListeners.add(listener);
      return {
        remove() {
          appStateListeners.delete(listener);
        },
      };
    },
  };

  const Accelerometer = {
    isAvailableAsync: async () => true,
    setUpdateInterval: () => {},
    addListener(cb) {
      accelSubscriptionsCreated += 1;
      accelListeners.add(cb);
      let removed = false;
      return {
        remove() {
          if (!removed) {
            removed = true;
            accelSubscriptionsRemoved += 1;
            accelListeners.delete(cb);
          }
        },
      };
    },
  };

  const themeMock = {
    colors: {
      accent: "#10b981",
      background: "#fff",
      border: "#ccc",
      danger: "#ef4444",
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
  };

  const rnMock = {
    AppState,
    DeviceEventEmitter: { emit: () => {} },
    Keyboard: { dismiss: () => {} },
    Modal: "Modal",
    Platform: { OS: platformOS },
    Pressable: "Pressable",
    ScrollView: "ScrollView",
    SectionList: "SectionList",
    StyleSheet: { create: (s) => s, absoluteFill: {} },
    Text: "Text",
    TextInput: "TextInput",
    View: "View",
    useWindowDimensions: () => ({ width: 390, height: 844 }),
  };

  // Load REAL production modules
  const modalTracker = compileModule(
    path.resolve(__dirname, "../../../hooks/use-active-modal-tracker.ts"),
    (name) => {
      throw new Error(`Unexpected dependency in tracker: ${name}`);
    },
  );

  const gestureConstants = compileModule(
    path.resolve(__dirname, "../constants/gestures.constants.ts"),
    (name) => {
      throw new Error(`Unexpected dependency in constants: ${name}`);
    },
  );

  const shakeHookModule = compileModule(
    path.resolve(__dirname, "../hooks/use-shake-gesture.ts"),
    (name) => {
      if (name === "react-native") return rnMock;
      if (name === "expo-sensors") return { Accelerometer };
      if (name === "expo-haptics") {
        return {
          ImpactFeedbackStyle: { Medium: "medium" },
          impactAsync: async () => {
            hapticCount += 1;
          },
        };
      }
      if (name === "../constants/gestures.constants") return gestureConstants;
      throw new Error(`Unexpected dependency in use-shake-gesture: ${name}`);
    },
  );

  let shakeAction = "chat_with_kai";
  let isLocked = false;
  let isSearchOpen = false;
  let isGesturesModalOpen = false;
  let searchHookCalls = 0;

  const quickEntryModule = compileModule(
    path.resolve(__dirname, "../components/global-quick-entry-host.tsx"),
    (name) => {
      if (name === "react-native") return rnMock;
      if (name === "@/modules/accounts") {
        return {
          useAccounts: () => ({
            accounts: [],
            pockets: [],
            loading: false,
            refresh: () => {},
          }),
        };
      }
      if (name === "@/modules/categories") {
        return {
          useCategories: () => ({ categories: [], loading: false, refresh: () => {} }),
        };
      }
      if (name === "@/modules/currencies") {
        return {
          useCurrencyPreferences: () => ({ preferences: { defaultCurrency: "PHP" } }),
        };
      }
      if (name === "@/modules/transactions") {
        return {
          TransactionFormModal: "TransactionFormModal",
          useTransactionPresets: () => ({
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
          }),
          useTransactions: () => ({
            recordTransaction: async () => "tx_1",
            recordTransfer: async () => "tgrp_1",
            editTransaction: async () => true,
            editTransfer: async () => true,
            deleteTx: async () => true,
            error: null,
            clearError: () => {},
            pendingAction: false,
            refresh: () => {},
          }),
        };
      }
      if (name === "@/modules/chat-with-kai") {
        return {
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
        };
      }
      if (name === "@/modules/settings") {
        return { useShakeActionSetting: () => ({ shakeAction }) };
      }
      if (name === "@/modules/security") {
        return { useAppLock: () => ({ isLocked }) };
      }
      if (name === "@/hooks") return modalTracker;
      if (name === "../context/quick-entry-context") {
        return { QuickEntryContext: { Provider: "QuickEntryContext.Provider" } };
      }
      if (name === "../hooks/use-shake-gesture") return shakeHookModule;
      throw new Error(`Unexpected dependency in global-quick-entry-host: ${name}`);
    },
  );

  const searchModalModule = compileModule(
    path.resolve(__dirname, "../../search/components/general-search-modal.tsx"),
    (name) => {
      if (name === "react-native") return rnMock;
      if (name === "expo-router") return { useRouter: () => ({ navigate: () => {} }) };
      if (name === "react-native-safe-area-context") {
        return { useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) };
      }
      if (name === "lucide-react-native") {
        return new Proxy({}, { get: (_, prop) => String(prop) });
      }
      if (name === "@/components/page-container") {
        return { PageLoadingState: "PageLoadingState" };
      }
      if (name === "@/constants/layout") return { isTabletOrDesktop: () => false };
      if (name === "@/hooks") return modalTracker;
      if (name === "@/hooks/use-app-theme") {
        return {
          useAppTheme: () => themeMock,
          useThemeStyles: (factory) => factory(themeMock),
        };
      }
      if (name === "@/infrastructure/localization") {
        return { useLocalization: () => ({ t: (k) => k }) };
      }
      if (name === "../context/search-context") {
        return {
          useSearch: () => ({
            isSearchOpen,
            closeSearch: () => {
              isSearchOpen = false;
            },
          }),
        };
      }
      if (name === "../hooks/use-general-search") {
        return {
          useGeneralSearch: () => {
            searchHookCalls += 1;
            return {
              sections: [],
              totalResults: 0,
              hasQuery: false,
              loading: false,
              error: null,
              failedSections: [],
              retry: () => {},
            };
          },
        };
      }
      throw new Error(`Unexpected dependency in general-search-modal: ${name}`);
    },
  );

  const gesturesSettingsModule = compileModule(
    path.resolve(__dirname, "../components/gestures-settings-modal.tsx"),
    (name) => {
      if (name === "react-native") return rnMock;
      if (name === "lucide-react-native") {
        return new Proxy({}, { get: (_, prop) => String(prop) });
      }
      if (name === "@/hooks") return modalTracker;
      if (name === "@/hooks/use-app-theme") {
        return {
          useAppTheme: () => themeMock,
          useThemeStyles: (factory) => factory(themeMock),
        };
      }
      if (name === "@/infrastructure/localization") {
        return { useLocalization: () => ({ t: (k) => k }) };
      }
      if (name === "react-native-safe-area-context") {
        return { useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) };
      }
      if (name === "@/components") return { InfoModal: "InfoModal" };
      throw new Error(`Unexpected dependency in gestures-settings-modal: ${name}`);
    },
  );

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

  async function settle() {
    let iterations = 0;
    do {
      assert.ok(++iterations < 40, "Render loop must settle");
      dirty = false;
      const prevKeys = new Set(mountedComponentKeys);
      mountedComponentKeys.clear();
      lastTree = renderNode(renderFn(), "root");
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
    // Allow Accelerometer.isAvailableAsync() microtask to resolve and subscribe
    await Promise.resolve();
    await Promise.resolve();
    return lastTree;
  }

  let mountSearch = true;
  let extraModalActive = false;

  function ExtraRegisteredModal() {
    modalTracker.useRegisterActiveModal(extraModalActive);
    return null;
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

  const getContext = () =>
    findNode(lastTree, (n) => n.type === "QuickEntryContext.Provider").props.value;

  renderFn = () => ({
    type: quickEntryModule.QuickEntryProvider,
    props: {
      children: [
        mountSearch ? { type: searchModalModule.GeneralSearchModal, props: {} } : null,
        {
          type: gesturesSettingsModule.GesturesSettingsModal,
          props: {
            visible: isGesturesModalOpen,
            shakeAction,
            onClose: () => {
              isGesturesModalOpen = false;
            },
            onSelectShakeAction: (next) => {
              shakeAction = next;
            },
            onTestShake: () => {
              getContext().triggerShakeAction();
            },
          },
        },
        { type: ExtraRegisteredModal, props: {} },
      ],
    },
  });

  function emitAccelSample(sample, stepMs = 50) {
    now += stepMs;
    for (const cb of [...accelListeners]) {
      cb(sample);
    }
  }

  async function simulateFullShake() {
    emitAccelSample({ x: 0, y: 0, z: 1 }, 50);
    emitAccelSample({ x: 2.2, y: 0, z: 1 }, 50); // peak 1
    emitAccelSample({ x: -2.2, y: 0, z: 1 }, 50); // peak 2 -> triggers
    return settle();
  }

  return {
    settle,
    get tree() {
      return lastTree;
    },
    get activeModalCount() {
      return modalTracker.getActiveModalCount();
    },
    get accelListenerCount() {
      return accelListeners.size;
    },
    get accelSubscriptionsCreated() {
      return accelSubscriptionsCreated;
    },
    get accelSubscriptionsRemoved() {
      return accelSubscriptionsRemoved;
    },
    get hapticCount() {
      return hapticCount;
    },
    get searchHookCalls() {
      return searchHookCalls;
    },
    getContext,
    findNode: (predicate) => findNode(lastTree, predicate),
    setSearchOpen(next) {
      isSearchOpen = next;
      return settle();
    },
    setMountSearch(next) {
      mountSearch = next;
      return settle();
    },
    setGesturesModalOpen(next) {
      isGesturesModalOpen = next;
      return settle();
    },
    setExtraModalActive(next) {
      extraModalActive = next;
      return settle();
    },
    setShakeAction(next) {
      shakeAction = next;
      return settle();
    },
    setLocked(next) {
      isLocked = next;
      return settle();
    },
    async setAppState(next) {
      appState = next;
      for (const listener of [...appStateListeners]) {
        listener(next);
      }
      await Promise.resolve();
      await Promise.resolve();
      return settle();
    },
    emitAccelSample,
    simulateFullShake,
    async advance(ms) {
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
  };
}

test("GSQE-F05: GeneralSearchModal suppresses shake while open, preserves closed gating, and restores after close/unmount", async () => {
  const app = createSharedAppHarness({ platformOS: "android" });
  await app.settle();

  // Baseline: Search closed -> zero domain search hook calls, modal count 0, accelerometer active
  assert.equal(app.searchHookCalls, 0);
  assert.equal(app.activeModalCount, 0);
  assert.equal(app.accelListenerCount, 1);

  // Open Search -> registered as active modal, accelerometer immediately unsubscribed
  await app.setSearchOpen(true);
  assert.equal(app.activeModalCount, 1);
  assert.equal(app.accelListenerCount, 0);
  assert.ok(app.searchHookCalls >= 1);

  // Shaking while Search is open does NOT trigger Quick Entry
  await app.simulateFullShake();
  assert.equal(app.getContext().isQuickEntryOpen, false);
  assert.equal(app.hapticCount, 0);

  // Close Search -> released from registry, accelerometer re-subscribes
  await app.setSearchOpen(false);
  assert.equal(app.activeModalCount, 0);
  assert.equal(app.accelListenerCount, 1);

  // Shaking after Search closes works normally
  await app.simulateFullShake();
  assert.equal(app.getContext().isQuickEntryOpen, true);
  assert.equal(app.hapticCount, 1);
  // While Quick Entry itself is open, shake is disabled
  assert.equal(app.accelListenerCount, 0);

  // Close Quick Entry and advance past 1500ms cooldown
  app.getContext().closeQuickEntry();
  await app.settle();
  assert.equal(app.accelListenerCount, 1);

  // Open Search then unmount it directly -> must release registration cleanly
  await app.setSearchOpen(true);
  assert.equal(app.activeModalCount, 1);
  assert.equal(app.accelListenerCount, 0);

  await app.setMountSearch(false);
  assert.equal(app.activeModalCount, 0);
  assert.equal(app.accelListenerCount, 1);

  app.unmount();
  assert.equal(app.accelListenerCount, 0);
});

test("GSQE-F05: GesturesSettingsModal suppresses physical shake while open, yet explicit Test Shake Gesture handoff succeeds", async () => {
  const app = createSharedAppHarness({ platformOS: "ios" });
  await app.settle();

  assert.equal(app.activeModalCount, 0);
  assert.equal(app.accelListenerCount, 1);

  // Open GesturesSettingsModal -> physical shake suppressed
  await app.setGesturesModalOpen(true);
  assert.equal(app.activeModalCount, 1);
  assert.equal(app.accelListenerCount, 0);

  await app.simulateFullShake();
  assert.equal(app.getContext().isQuickEntryOpen, false);
  assert.equal(app.hapticCount, 0);

  // Tap explicit "Test Shake Gesture" button -> closes settings modal (releasing registration), then opens Quick Entry after 200ms
  const testBtn = app.findNode(
    (n) =>
      n.type === "Pressable" &&
      n.props.accessibilityLabel === "settings.testShakeGesture",
  );
  assert.ok(testBtn, "Test Shake Gesture button must be rendered");

  testBtn.props.onPress();
  await app.settle();
  // Settings modal closed and released immediately
  assert.equal(app.activeModalCount, 0);
  assert.equal(app.getContext().isQuickEntryOpen, false);

  // After 200ms handoff delay -> Quick Entry opens as intended (ChatWithKai)
  await app.advance(200);
  assert.equal(app.getContext().isQuickEntryOpen, true);
  assert.ok(app.findNode((n) => n.type === "ChatWithKaiModal"));
  assert.equal(app.accelListenerCount, 0);

  // Closing Quick Entry restores accelerometer
  app.getContext().closeQuickEntry();
  await app.settle();
  assert.equal(app.accelListenerCount, 1);

  app.unmount();
});

test("GSQE-F05: Overlapping modals, App Lock, backgrounding, and stale peak reset on sensor stop", async () => {
  const app = createSharedAppHarness({ platformOS: "android" });
  await app.settle();
  assert.equal(app.accelListenerCount, 1);

  // Feed 1 peak before opening Search -> peakCount becomes 1
  app.emitAccelSample({ x: 0, y: 0, z: 1 }, 50);
  app.emitAccelSample({ x: 2.2, y: 0, z: 1 }, 50);

  // Open Search AND another registered modal -> count === 2, sensor stopped & peak state reset
  await app.setSearchOpen(true);
  await app.setExtraModalActive(true);
  assert.equal(app.activeModalCount, 2);
  assert.equal(app.accelListenerCount, 0);

  // Closing Search alone keeps shake suppressed while the other modal remains active
  await app.setSearchOpen(false);
  assert.equal(app.activeModalCount, 1);
  assert.equal(app.accelListenerCount, 0);

  // Closing the other modal restores accelerometer
  await app.setExtraModalActive(false);
  assert.equal(app.activeModalCount, 0);
  assert.equal(app.accelListenerCount, 1);

  // A single sudden reading right after re-subscribe (even within 500ms) must NOT trigger
  // because stopListening() cleared lastCoordsRef and peakCountRef
  app.emitAccelSample({ x: -2.2, y: 0, z: 1 }, 50);
  await app.settle();
  assert.equal(app.getContext().isQuickEntryOpen, false);

  // Backgrounding unsubscribes; returning to active re-subscribes
  await app.setAppState("background");
  assert.equal(app.accelListenerCount, 0);
  await app.setAppState("active");
  assert.equal(app.accelListenerCount, 1);

  // App Lock unsubscribes; unlocking re-subscribes
  await app.setLocked(true);
  assert.equal(app.accelListenerCount, 0);
  await app.setLocked(false);
  assert.equal(app.accelListenerCount, 1);

  app.unmount();
  assert.equal(app.accelListenerCount, 0);
});
