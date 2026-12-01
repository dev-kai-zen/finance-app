const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function createPresetsHarness({ persistedSort = "last_used_at" } = {}) {
  const slotsByKey = new Map();
  const cleanupsByKey = new Map();
  const pendingEffects = [];
  const paintCallbacks = new Set();
  const focusCleanups = new Set();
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

  const scheduleAfterPaint = (callback) => {
    paintCallbacks.add(callback);
    return () => {
      paintCallbacks.delete(callback);
    };
  };

  let focused = true;
  let activeFocusEffectFn = null;
  let activeFocusCleanup = null;

  const expoRouter = {
    useFocusEffect(callback) {
      react.useEffect(() => {
        activeFocusEffectFn = callback;
        if (focused) {
          activeFocusCleanup = callback();
        }
        return () => {
          activeFocusCleanup?.();
          activeFocusCleanup = null;
          activeFocusEffectFn = null;
        };
      }, [callback]);
    },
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

  const runDeferredSyncQueryModule = compileModule(
    path.resolve(__dirname, "../../../utils/run-deferred-sync-query.ts"),
    (name) => {
      if (name === "@/utils/schedule-after-paint") return { scheduleAfterPaint };
      throw new Error(`Unexpected dependency in run-deferred-sync-query: ${name}`);
    },
  );

  // Counters & controlled data store
  const counts = {
    prefReads: 0,
    prefWrites: [],
    activeReads: [],
    archivedReads: [],
    saves: 0,
    archives: 0,
    deletes: 0,
    restores: 0,
    permanentDeletes: 0,
    reorders: 0,
  };

  let currentPref = persistedSort;
  let activeStore = [
    { id: "p1", transactionName: "Coffee", type: "expense", deletedAt: null },
  ];
  let archivedStore = [
    { id: "p_arch", transactionName: "Old Gym", type: "expense", deletedAt: new Date(2026, 0, 1) },
  ];

  const presetsHookModule = compileModule(
    path.resolve(__dirname, "../hooks/use-transaction-presets.ts"),
    (name) => {
      if (name === "expo-router") return expoRouter;
      if (name === "@/utils/run-deferred-sync-query") return runDeferredSyncQueryModule;
      if (name === "../repositories/transaction-presets.repository") {
        return {
          listActiveTransactionPresets: (opts) => {
            counts.activeReads.push(opts?.sortBy ?? null);
            return [...activeStore];
          },
          listArchivedTransactionPresets: (opts) => {
            counts.archivedReads.push(opts?.sortBy ?? null);
            return [...archivedStore];
          },
        };
      }
      if (name === "../schemas/transaction-preset.schema") {
        return { transactionPresetErrorMessage: (err) => String(err?.message ?? err) };
      }
      if (name === "../services/save-transaction-preset.service") {
        return {
          saveTransactionPreset: (input) => {
            counts.saves += 1;
            activeStore = [
              ...activeStore,
              { id: `p_new_${counts.saves}`, transactionName: input.transactionName, type: input.type, deletedAt: null },
            ];
          },
        };
      }
      if (name === "../services/archive-transaction-preset.service") {
        return {
          archiveTransactionPreset: (id) => {
            counts.archives += 1;
            const target = activeStore.find((p) => p.id === id);
            activeStore = activeStore.filter((p) => p.id !== id);
            if (target) archivedStore = [...archivedStore, { ...target, deletedAt: new Date() }];
          },
        };
      }
      if (name === "../services/delete-transaction-preset.service") {
        return {
          deleteTransactionPreset: (id) => {
            counts.deletes += 1;
            activeStore = activeStore.filter((p) => p.id !== id);
          },
        };
      }
      if (name === "../services/restore-transaction-preset.service") {
        return {
          restoreTransactionPreset: (id) => {
            counts.restores += 1;
            const target = archivedStore.find((p) => p.id === id);
            archivedStore = archivedStore.filter((p) => p.id !== id);
            if (target) activeStore = [...activeStore, { ...target, deletedAt: null }];
          },
        };
      }
      if (name === "../services/permanently-delete-transaction-preset.service") {
        return {
          permanentlyDeleteTransactionPreset: (id) => {
            counts.permanentDeletes += 1;
            archivedStore = archivedStore.filter((p) => p.id !== id);
          },
        };
      }
      if (name === "../services/reorder-transaction-presets.service") {
        return {
          reorderTransactionPresets: () => {
            counts.reorders += 1;
          },
        };
      }
      if (name === "../utils/preset-sort-preference") {
        return {
          readPresetSortPreference: () => {
            counts.prefReads += 1;
            return currentPref;
          },
          writePresetSortPreference: (next) => {
            currentPref = next;
            counts.prefWrites.push(next);
          },
        };
      }
      throw new Error(`Unexpected dependency in use-transaction-presets: ${name}`);
    },
  );

  const quickEntryModule = compileModule(
    path.resolve(__dirname, "../../gestures/components/global-quick-entry-host.tsx"),
    (name) => {
      if (name === "react-native") {
        return {
          DeviceEventEmitter: { emit: () => {} },
          Platform: { OS: "android" },
        };
      }
      if (name === "@/modules/accounts") {
        return {
          useAccounts: () => ({ accounts: [], pockets: [], loading: false, refresh: () => {} }),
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
          useTransactionPresets: presetsHookModule.useTransactionPresets,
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
          buildChatSavedTransactionResult: () => ({}),
          buildChatSavedTransferResult: () => ({}),
        };
      }
      if (name === "@/modules/settings") {
        return { useShakeActionSetting: () => ({ shakeAction: "chat_with_kai" }) };
      }
      if (name === "@/modules/security") {
        return { useAppLock: () => ({ isLocked: false }) };
      }
      if (name === "@/hooks") {
        return { useIsAnyModalActive: () => false };
      }
      if (name === "../context/quick-entry-context") {
        return { QuickEntryContext: { Provider: "QuickEntryContext.Provider" } };
      }
      if (name === "../hooks/use-shake-gesture") {
        return { useShakeGesture: () => {} };
      }
      throw new Error(`Unexpected dependency in global-quick-entry-host: ${name}`);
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

  function settle() {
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
    return lastTree;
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

  return {
    presetsHookModule,
    quickEntryModule,
    counts,
    render(fn) {
      renderFn = fn;
      return settle();
    },
    rerender() {
      return settle();
    },
    paint() {
      const jobs = [...paintCallbacks];
      paintCallbacks.clear();
      jobs.forEach((job) => job());
      return unmounted ? lastTree : settle();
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
    blur() {
      focused = false;
      activeFocusCleanup?.();
      activeFocusCleanup = null;
      return settle();
    },
    focus() {
      focused = true;
      if (activeFocusEffectFn) {
        activeFocusCleanup = activeFocusEffectFn();
      }
      return settle();
    },
    unmount() {
      for (const cleanups of cleanupsByKey.values()) {
        cleanups.forEach((fn) => fn?.());
      }
      cleanupsByKey.clear();
      mountedComponentKeys.clear();
      focusCleanups.clear();
      unmounted = true;
    },
    get tree() {
      return lastTree;
    },
    get pendingPaints() {
      return paintCallbacks.size;
    },
    findNode: (predicate) => findNode(lastTree, predicate),
  };
}

test("GSQE-F06: Quick Entry Chat-only performs zero preset preference/active/archived reads; Manual Entry defers one active read and loads archived lazily", () => {
  const h = createPresetsHarness({ persistedSort: "last_used_at" });
  h.render(() => ({
    type: h.quickEntryModule.QuickEntryProvider,
    props: { children: null },
  }));

  const getContext = () =>
    h.findNode((n) => n.type === "QuickEntryContext.Provider").props.value;
  const getForm = () => h.findNode((n) => n.type === "TransactionFormModal");

  // 1. Open Chat with Kai -> zero preference, active, or archived preset reads
  getContext().openChatWithKai();
  h.rerender();
  assert.equal(h.counts.prefReads, 0, "Chat open must not read preset sort preference");
  assert.equal(h.counts.activeReads.length, 0, "Chat open must not read active presets");
  assert.equal(h.counts.archivedReads.length, 0, "Chat open must not read archived presets");
  assert.equal(h.pendingPaints, 0, "Chat open must not schedule deferred preset jobs");
  h.paint();
  assert.equal(h.counts.activeReads.length, 0);
  assert.equal(h.counts.archivedReads.length, 0);

  // 2. Open Manual Entry -> zero synchronous reads before paint; 1 deferred job scheduled; loading=true
  getContext().openManualEntry("expense");
  h.rerender();
  assert.ok(getForm(), "TransactionFormModal should be mounted");
  assert.equal(getForm().props.presetsLoading, true, "Form shell keeps loading state on frame 1");
  assert.equal(h.counts.prefReads, 0, "Sort preference must be deferred off render");
  assert.equal(h.counts.activeReads.length, 0, "Active preset read must be deferred until after paint");
  assert.equal(h.counts.archivedReads.length, 0);
  assert.equal(h.pendingPaints, 1, "Exactly one deferred active load must be queued");

  // 3. After paint -> 1 preference read + 1 active read with persisted sort, 0 archived reads
  h.paint();
  assert.equal(h.counts.prefReads, 1);
  assert.deepEqual(h.counts.activeReads, ["last_used_at"]);
  assert.equal(h.counts.archivedReads.length, 0, "Archived presets stay unloaded until manager opens");
  assert.equal(getForm().props.presetsLoading, false);
  assert.equal(getForm().props.presetSortBy, "last_used_at");
  assert.equal(getForm().props.presets.length, 1);
  assert.equal(h.pendingPaints, 0, "Hydrating sort preference must not trigger a duplicate fetch");

  // 4. Opening Quick Presets Manager invokes onLoadArchivedPresets -> 1 deferred archived read
  getForm().props.onLoadArchivedPresets();
  h.rerender();
  assert.equal(getForm().props.archivedPresetsLoading, true);
  assert.equal(h.counts.archivedReads.length, 0, "Archived load must defer until after paint");
  assert.equal(h.pendingPaints, 1);

  h.paint();
  assert.deepEqual(h.counts.archivedReads, ["last_used_at"]);
  assert.equal(getForm().props.archivedPresetsLoading, false);
  assert.equal(getForm().props.archivedPresets.length, 1);

  // 5. Close Quick Entry and reopen Manual Entry -> archived resets to lazy (0 archived reads until manager opens again)
  getContext().closeQuickEntry();
  h.rerender();
  getContext().openManualEntry("expense");
  h.rerender();
  h.paint();
  assert.deepEqual(h.counts.activeReads, ["last_used_at", "last_used_at"]);
  assert.deepEqual(h.counts.archivedReads, ["last_used_at"]);

  h.unmount();
});

test("GSQE-F06: rapid close, blur, sort toggle, and unmount cancel stale deferred preset reads", () => {
  const h = createPresetsHarness({ persistedSort: "sort_order" });
  let skipQuery = false;
  let hookApi = null;

  function Probe() {
    hookApi = h.presetsHookModule.useTransactionPresets({ skipQuery });
    return null;
  }

  // Mount active -> 1 deferred read queued, 0 executed synchronously
  h.render(() => ({ type: Probe, props: {} }));
  assert.equal(h.pendingPaints, 1);
  assert.equal(h.counts.activeReads.length, 0);

  // Close before paint -> cancels pending job cleanly
  skipQuery = true;
  h.rerender();
  assert.equal(h.pendingPaints, 0);
  assert.equal(hookApi.loading, false);
  h.paint();
  assert.equal(h.counts.activeReads.length, 0);

  // Reopen -> change sort twice before paint -> only latest sort executes once
  skipQuery = false;
  h.rerender();
  assert.equal(h.pendingPaints, 1);
  hookApi.setSortBy("last_used_at");
  h.rerender();
  hookApi.setSortBy("sort_order");
  h.rerender();
  assert.equal(h.pendingPaints, 1, "Rapid sort toggles must coalesce via cancellation");
  h.paint();
  assert.deepEqual(h.counts.activeReads, ["sort_order"]);

  // Blur before paint cancels queued archived read; refocus restores active read
  hookApi.loadArchivedPresets();
  h.rerender();
  assert.equal(h.pendingPaints, 1);
  h.blur();
  assert.equal(h.pendingPaints, 0);
  h.paint();
  assert.equal(h.counts.archivedReads.length, 0);

  h.focus();
  assert.equal(h.pendingPaints, 1);
  // Unmount before paint -> cancels cleanly with no post-unmount state updates
  h.unmount();
  assert.equal(h.pendingPaints, 0);
  h.paint();
  assert.deepEqual(h.counts.activeReads, ["sort_order"]);
});

test("GSQE-F06: preset create, archive, restore, reorder, delete, and permanent delete keep state synchronized", async () => {
  const h = createPresetsHarness({ persistedSort: "sort_order" });
  let hookApi = null;

  function Probe() {
    hookApi = h.presetsHookModule.useTransactionPresets();
    return null;
  }

  h.render(() => ({ type: Probe, props: {} }));
  h.paint();
  assert.equal(hookApi.presets.length, 1);
  assert.equal(hookApi.archivedPresets.length, 0);

  // Save new preset -> refreshes active only (archived not yet requested)
  assert.equal(
    await hookApi.savePreset({ transactionName: "Lunch", type: "expense" }),
    true,
  );
  h.paint();
  assert.equal(hookApi.presets.length, 2);
  assert.equal(h.counts.archivedReads.length, 0);

  // Reorder -> refreshes active only
  assert.equal(await hookApi.reorderPresets(["p1", "p_new_1"]), true);
  h.paint();
  assert.equal(h.counts.reorders, 1);
  assert.equal(h.counts.archivedReads.length, 0);

  // Archive -> marks archived active & refreshes both lists
  assert.equal(await hookApi.archivePreset("p1"), true);
  h.paint();
  assert.equal(hookApi.presets.length, 1);
  assert.equal(hookApi.archivedPresets.length, 2);

  // Restore -> refreshes both lists
  assert.equal(await hookApi.restorePreset("p1"), true);
  h.paint();
  assert.equal(hookApi.presets.length, 2);
  assert.equal(hookApi.archivedPresets.length, 1);

  // Permanently delete archived preset
  assert.equal(await hookApi.permanentlyDeletePreset("p_arch"), true);
  h.paint();
  assert.equal(hookApi.archivedPresets.length, 0);

  // Delete active preset
  assert.equal(await hookApi.deletePreset("p_new_1"), true);
  h.paint();
  assert.equal(hookApi.presets.length, 1);

  h.unmount();
});
