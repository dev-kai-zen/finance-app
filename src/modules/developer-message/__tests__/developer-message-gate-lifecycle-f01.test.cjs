"use strict";

const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const Module = require("node:module");
const { DatabaseSync } = require("node:sqlite");
const ts = require("typescript");

const REPO_ROOT = path.resolve(__dirname, "../../../..");
const SRC_ROOT = path.join(REPO_ROOT, "src");
globalThis.__DEV__ = false;

// ---------------- Transpile .ts / .tsx ----------------
function compileTs(module, filename) {
  const source = fs.readFileSync(filename, "utf8");
  const isTsx = filename.endsWith(".tsx");
  const result = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: isTsx ? ts.JsxEmit.ReactJSX : ts.JsxEmit.None,
      esModuleInterop: true,
    },
    fileName: filename,
  });
  module._compile(result.outputText, filename);
}
require.extensions[".ts"] = compileTs;
require.extensions[".tsx"] = compileTs;

// ---------------- Path alias resolution ----------------
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (request.startsWith("@/")) {
    return originalResolve.call(
      this,
      path.join(SRC_ROOT, request.slice(2)),
      parent,
      ...rest,
    );
  }
  return originalResolve.call(this, request, parent, ...rest);
};

// ---------------- Minimal React two-phase hook runtime ----------------
let activeHooks = [];
let hookCursor = 0;
let pendingEffects = [];

function resetHookRuntime() {
  activeHooks = [];
  hookCursor = 0;
  pendingEffects = [];
}

function depsChanged(prev, next) {
  if (!prev || !next) return true;
  if (prev.length !== next.length) return true;
  for (let i = 0; i < prev.length; i += 1) {
    if (!Object.is(prev[i], next[i])) return true;
  }
  return false;
}

const mockReact = {
  Fragment: Symbol.for("react.fragment"),
  createElement(type, props, ...children) {
    return { $$type: type, props: { ...(props || {}), children } };
  },
  useState(initial) {
    const idx = hookCursor++;
    if (!(idx in activeHooks)) {
      activeHooks[idx] = typeof initial === "function" ? initial() : initial;
    }
    const setState = (updater) => {
      const next =
        typeof updater === "function" ? updater(activeHooks[idx]) : updater;
      if (!Object.is(activeHooks[idx], next)) {
        activeHooks[idx] = next;
      }
    };
    return [activeHooks[idx], setState];
  },
  useRef(initial) {
    const idx = hookCursor++;
    if (!(idx in activeHooks)) {
      activeHooks[idx] = { current: initial };
    }
    return activeHooks[idx];
  },
  useCallback(fn, deps) {
    const idx = hookCursor++;
    const prev = activeHooks[idx];
    if (!prev || depsChanged(prev.deps, deps)) {
      activeHooks[idx] = { fn, deps };
    }
    return activeHooks[idx].fn;
  },
  useMemo(factory, deps) {
    const idx = hookCursor++;
    const prev = activeHooks[idx];
    if (!prev || depsChanged(prev.deps, deps)) {
      activeHooks[idx] = { value: factory(), deps };
    }
    return activeHooks[idx].value;
  },
  useEffect(effect, deps) {
    const idx = hookCursor++;
    const prev = activeHooks[idx];
    if (!prev || depsChanged(prev.deps, deps)) {
      pendingEffects.push({ idx, effect, deps, prevCleanup: prev?.cleanup });
    }
  },
};

const mockJsxRuntime = {
  Fragment: mockReact.Fragment,
  jsx(type, props) {
    return { $$type: type, props: props || {} };
  },
  jsxs(type, props) {
    return { $$type: type, props: props || {} };
  },
};

function renderWithHooks(fn, props) {
  hookCursor = 0;
  pendingEffects = [];
  const tree = fn(props);
  const effectsToRun = pendingEffects.slice();
  pendingEffects = [];
  // Two-phase commit: all cleanups first, then all setups
  for (const eff of effectsToRun) {
    if (typeof eff.prevCleanup === "function") {
      eff.prevCleanup();
    }
  }
  for (const eff of effectsToRun) {
    const cleanup = eff.effect();
    activeHooks[eff.idx] = { deps: eff.deps, cleanup };
  }
  return tree;
}

function unmountHooks() {
  for (const h of activeHooks) {
    if (h && typeof h.cleanup === "function") {
      h.cleanup();
    }
  }
  activeHooks = [];
}

// ---------------- Mocks & instrumentation ----------------
let sqlite;
let database;
let sqlLog = [];
let failNextPromptWrite = false;
let deviceListeners = new Map();
let deviceAddCount = 0;
let deviceRemoveCount = 0;
let versionHistorySubCount = 0;
let versionHistoryUnsubCount = 0;
let versionHistoryListeners = new Set();
let mockVersionHistoryPending = false;
let mockWorkspaceState = {
  status: "completed",
  mode: "personal",
  primaryCurrency: "PHP",
  setupStrategy: null,
};
let mockAppLockState = { isLocked: false, isReady: true };
let mockProState = { isPro: false };

function emitDeviceEvent(name, payload) {
  const set = deviceListeners.get(name);
  if (!set) return;
  for (const cb of Array.from(set)) cb(payload);
}

const originalLoad = Module._load;
Module._load = function (request, parent, ...rest) {
  if (request === "react") return mockReact;
  if (request === "react/jsx-runtime" || request === "react/jsx-dev-runtime") {
    return mockJsxRuntime;
  }
  if (request === "@/infrastructure/database/client") {
    return {
      get db() {
        return database;
      },
      get sqliteDatabase() {
        return sqlite;
      },
    };
  }
  if (
    request === "expo" ||
    request.startsWith("expo/") ||
    request === "expo-sqlite" ||
    request.startsWith("expo-")
  ) {
    return {};
  }
  if (request === "react-native") {
    return {
      Platform: { OS: "android" },
      StyleSheet: {
        create: (s) => s,
        absoluteFill: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
        hairlineWidth: 0.5,
      },
      Modal: "Modal",
      Pressable: "Pressable",
      ScrollView: "ScrollView",
      View: "View",
      Text: "Text",
      DeviceEventEmitter: {
        addListener(name, cb) {
          deviceAddCount += 1;
          if (!deviceListeners.has(name)) deviceListeners.set(name, new Set());
          deviceListeners.get(name).add(cb);
          return {
            remove() {
              deviceRemoveCount += 1;
              deviceListeners.get(name)?.delete(cb);
            },
          };
        },
      },
      useWindowDimensions: () => ({ width: 390, height: 844 }),
    };
  }
  if (request === "lucide-react-native") {
    return new Proxy({}, { get: (_t, prop) => `Icon:${String(prop)}` });
  }
  if (request === "@/modules/onboarding") {
    return { useWorkspace: () => ({ state: mockWorkspaceState }) };
  }
  if (request === "@/modules/security") {
    return { useAppLock: () => mockAppLockState };
  }
  if (request === "@/modules/pro") {
    return {
      useProStatus: () => mockProState,
      ProPaywallModal: "ProPaywallModal",
    };
  }
  if (request === "@/modules/version-history") {
    return {
      isVersionHistoryPending: () => mockVersionHistoryPending,
      subscribeToVersionHistory(listener) {
        versionHistorySubCount += 1;
        versionHistoryListeners.add(listener);
        return () => {
          versionHistoryUnsubCount += 1;
          versionHistoryListeners.delete(listener);
        };
      },
    };
  }
  if (request === "@/modules/settings") {
    const expService = originalLoad.call(
      this,
      path.join(SRC_ROOT, "modules/settings/services/experience-preferences.service.ts"),
      parent,
      ...rest,
    );
    return {
      isPromptDismissed: expService.isPromptDismissed,
      setPromptDismissed: expService.setPromptDismissed,
      setGeneralSearchEnabled: expService.setGeneralSearchEnabled,
      invalidateExperiencePreferencesCache: expService.invalidateExperiencePreferencesCache,
    };
  }
  if (request === "@/modules/transactions") {
    const milestoneSvc = originalLoad.call(
      this,
      path.join(SRC_ROOT, "modules/transactions/services/review-milestone-activity.service.ts"),
      parent,
      ...rest,
    );
    return {
      hasReviewMilestoneActivityThreshold:
        milestoneSvc.hasReviewMilestoneActivityThreshold,
    };
  }
  if (request === "@/utils/schedule-after-paint") {
    return {
      scheduleAfterPaint(cb) {
        cb();
        return () => {};
      },
    };
  }
  if (request === "./developer-message-modal") {
    return { DeveloperMessageModal: "DeveloperMessageModal" };
  }
  return originalLoad.call(this, request, parent, ...rest);
};

const { drizzle } = require("drizzle-orm/expo-sqlite");
const schema = require("@/infrastructure/database/schema");
const {
  DeveloperMessageGate,
} = require("../components/developer-message-gate");
const {
  DEVELOPER_MESSAGE_PAYWALL_HANDOFF_DELAY_MS,
} = require("../constants/developer-message.constants");
const {
  invalidateExperiencePreferencesCache,
  setGeneralSearchEnabled,
} = require("@/modules/settings");

function initMigratedDbWithThreeTransactions() {
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  const journal = require(path.join(REPO_ROOT, "drizzle/meta/_journal.json"));
  for (const entry of journal.entries) {
    const sqlText = fs.readFileSync(
      path.join(REPO_ROOT, "drizzle", `${entry.tag}.sql`),
      "utf8",
    );
    for (const stmt of sqlText.split("--> statement-breakpoint")) {
      if (stmt.trim()) sqlite.exec(stmt);
    }
  }
  const now = new Date("2026-12-05T08:00:00Z").getTime();
  sqlite.exec(
    `INSERT INTO account_types (id, name, account_group, is_system, sort_order, created_at, updated_at)
     VALUES ('at_cash_dm', 'Cash DM', 'asset', 0, 1, ${now}, ${now});`,
  );
  sqlite.exec(
    `INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, created_at, updated_at)
     VALUES ('acc_cash', 'Cash', 'at_cash_dm', 'PHP', 100000, ${now}, ${now}, ${now});`,
  );
  sqlite.exec(
    `INSERT INTO transactions (id, account_id, type, currency_code, amount_minor_units, occurred_at, created_at, updated_at)
     VALUES
       ('tx_1', 'acc_cash', 'expense', 'PHP', -10000, ${now}, ${now}, ${now}),
       ('tx_2', 'acc_cash', 'income', 'PHP', 25000, ${now}, ${now}, ${now}),
       ('tx_3', 'acc_cash', 'expense', 'PHP', -5000, ${now}, ${now}, ${now});`,
  );

  const adapter = {
    execSync(sqlText) {
      sqlLog.push(sqlText.trim());
      sqlite.exec(sqlText);
    },
    prepareSync(query) {
      return {
        executeSync(params = []) {
          sqlLog.push(query.trim());
          if (
            failNextPromptWrite &&
            query.toLowerCase().includes("insert into") &&
            query.includes("settings")
          ) {
            failNextPromptWrite = false;
            throw new Error("SQLITE_BUSY: database is locked");
          }
          const stmt = sqlite.prepare(query);
          if (/^\s*(select|pragma|with)\b/i.test(query) || /\breturning\b/i.test(query)) {
            const rows = stmt.all(...params);
            return { getAllSync: () => rows, getFirstSync: () => rows[0] ?? null };
          }
          const info = stmt.run(...params);
          return {
            changes: Number(info.changes ?? 0),
            lastInsertRowId: Number(info.lastInsertRowid ?? 0),
          };
        },
        executeForRawResultSync(params = []) {
          sqlLog.push(query.trim());
          const stmt = sqlite.prepare(query);
          const rows = stmt.all(...params);
          return { getAllSync: () => rows.map((r) => Object.values(r)) };
        },
        finalizeSync() {},
      };
    },
  };
  database = drizzle(adapter, { schema });
  invalidateExperiencePreferencesCache();
}

let origSetTimeout;
let origClearTimeout;
let timerSeq;
let activeTimers;
let scheduledTimersHistory;

beforeEach(() => {
  initMigratedDbWithThreeTransactions();
  resetHookRuntime();
  sqlLog = [];
  failNextPromptWrite = false;
  deviceListeners.clear();
  deviceAddCount = 0;
  deviceRemoveCount = 0;
  versionHistorySubCount = 0;
  versionHistoryUnsubCount = 0;
  versionHistoryListeners.clear();
  mockVersionHistoryPending = false;
  mockWorkspaceState = {
    status: "completed",
    mode: "personal",
    primaryCurrency: "PHP",
    setupStrategy: null,
  };
  mockAppLockState = { isLocked: false, isReady: true };
  mockProState = { isPro: false };

  origSetTimeout = global.setTimeout;
  origClearTimeout = global.clearTimeout;
  timerSeq = 0;
  activeTimers = new Map();
  scheduledTimersHistory = [];
  global.setTimeout = (fn, delay) => {
    const id = ++timerSeq;
    const rec = { id, fn, delay };
    activeTimers.set(id, rec);
    scheduledTimersHistory.push(rec);
    return id;
  };
  global.clearTimeout = (id) => {
    activeTimers.delete(id);
  };
});

afterEach(() => {
  unmountHooks();
  global.setTimeout = origSetTimeout;
  global.clearTimeout = origClearTimeout;
  if (sqlite) sqlite.close();
});

function fireAllActiveTimers() {
  const snapshot = Array.from(activeTimers.values());
  activeTimers.clear();
  for (const t of snapshot) t.fn();
}

test("DM-F01: opening modal and re-rendering causes zero listener churn, zero extra SQL, and zero duplicate timers", () => {
  let tree = renderWithHooks(DeveloperMessageGate, { children: "APP" });
  assert.equal(deviceAddCount, 1);
  assert.equal(deviceRemoveCount, 0);
  assert.equal(versionHistorySubCount, 1);
  assert.equal(versionHistoryUnsubCount, 0);
  assert.equal(activeTimers.size, 1);
  assert.equal(scheduledTimersHistory[0].delay, 750);

  // Fire 750ms timer -> setVisible(true)
  fireAllActiveTimers();
  sqlLog = [];
  const timerCountBeforeVisibleRender = scheduledTimersHistory.length;

  tree = renderWithHooks(DeveloperMessageGate, { children: "APP" });
  assert.equal(tree.props.children[1].props.visible, true);
  assert.equal(tree.props.children[2].props.visible, false);
  assert.equal(sqlLog.length, 0, "visible re-render must run 0 SQL queries");
  assert.equal(deviceAddCount, 1, "DeviceEventEmitter must not re-subscribe");
  assert.equal(deviceRemoveCount, 0);
  assert.equal(versionHistorySubCount, 1, "VersionHistory listener must not re-subscribe");
  assert.equal(versionHistoryUnsubCount, 0);
  assert.equal(
    scheduledTimersHistory.length,
    timerCountBeforeVisibleRender,
    "no duplicate eligibility timer while modal is visible",
  );

  // Unrelated preference write + isPro update re-render must not churn listeners or re-query
  setGeneralSearchEnabled(false);
  mockProState = { isPro: true };
  sqlLog = [];
  tree = renderWithHooks(DeveloperMessageGate, { children: "APP" });
  assert.equal(sqlLog.length, 0);
  assert.equal(deviceAddCount, 1);
  assert.equal(versionHistorySubCount, 1);
});

test("DM-F01: dismissing stays dismissed in-session even if SQLite persistence throws SQLITE_BUSY, and never re-opens over ProPaywallModal", () => {
  let tree = renderWithHooks(DeveloperMessageGate, { children: "APP" });
  fireAllActiveTimers();
  tree = renderWithHooks(DeveloperMessageGate, { children: "APP" });
  assert.equal(tree.props.children[1].props.visible, true);

  // Inject SQLITE_BUSY on settings insert when tapping "Support via Pro" (onClose -> onOpenPro)
  failNextPromptWrite = true;
  const modalProps = tree.props.children[1].props;
  modalProps.onClose();
  modalProps.onOpenPro();

  // Same-tick commit: DeveloperMessageModal closed, ProPaywallModal NOT opened yet!
  sqlLog = [];
  tree = renderWithHooks(DeveloperMessageGate, { children: "APP" });
  assert.equal(tree.props.children[1].props.visible, false);
  assert.equal(
    tree.props.children[2].props.visible,
    false,
    "ProPaywallModal must not open in the same React commit as DeveloperMessageModal close",
  );
  assert.equal(sqlLog.length, 0, "closing must not re-run eligibility SQL");
  assert.equal(activeTimers.size, 1);
  assert.equal(
    Array.from(activeTimers.values())[0].delay,
    DEVELOPER_MESSAGE_PAYWALL_HANDOFF_DELAY_MS,
  );

  // Emit transaction mutation while handoff is pending — must NOT schedule a re-open timer
  emitDeviceEvent("FINANCE_APP_TRANSACTION_MUTATED");
  assert.equal(activeTimers.size, 1);

  // Fire 220ms handoff timer -> ProPaywallModal opens cleanly while DeveloperMessageModal stays closed
  fireAllActiveTimers();
  tree = renderWithHooks(DeveloperMessageGate, { children: "APP" });
  assert.equal(tree.props.children[1].props.visible, false);
  assert.equal(tree.props.children[2].props.visible, true);

  // Emit another transaction mutation while ProPaywallModal is open -> DeveloperMessageModal never re-opens
  emitDeviceEvent("FINANCE_APP_TRANSACTION_MUTATED");
  assert.equal(activeTimers.size, 0);

  // Verify ledger balance untouched (100000 - 10000 + 25000 - 5000 = 110000)
  const bal = sqlite
    .prepare(
      `SELECT a.opening_balance_minor_units + COALESCE(SUM(t.amount_minor_units), 0) AS bal
       FROM accounts a LEFT JOIN transactions t ON t.account_id = a.id WHERE a.id = 'acc_cash'`,
    )
    .get();
  assert.equal(bal.bal, 110000);
});

test("DM-F01: normal dismissal persists prompt.developerMessageSeen immediately and suppresses remount", () => {
  let tree = renderWithHooks(DeveloperMessageGate, { children: "APP" });
  fireAllActiveTimers();
  tree = renderWithHooks(DeveloperMessageGate, { children: "APP" });
  assert.equal(tree.props.children[1].props.visible, true);

  tree.props.children[1].props.onClose();
  const row = sqlite
    .prepare(`SELECT value FROM settings WHERE key = 'prompt.developerMessageSeen'`)
    .get();
  assert.equal(row?.value, "true");

  // Remount fresh gate -> stays suppressed with 0 timers and 0 transactions scans
  unmountHooks();
  resetHookRuntime();
  sqlLog = [];
  activeTimers.clear();
  tree = renderWithHooks(DeveloperMessageGate, { children: "APP" });
  assert.equal(activeTimers.size, 0);
  assert.equal(
    sqlLog.some((q) => q.includes('"transactions"')),
    false,
    "remount after persisted dismissal must not scan transactions table",
  );
  assert.equal(tree.props.children[1].props.visible, false);
});

test("DM-F01: rapid double-tap on Support via Pro deduplicates handoff and App Lock / unmount cancels pending paywall", () => {
  let tree = renderWithHooks(DeveloperMessageGate, { children: "APP" });
  fireAllActiveTimers();
  tree = renderWithHooks(DeveloperMessageGate, { children: "APP" });

  // Rapid double-tap on onOpenPro
  tree.props.children[1].props.onClose();
  tree.props.children[1].props.onOpenPro();
  tree.props.children[1].props.onOpenPro();
  assert.equal(activeTimers.size, 1, "rapid double-tap must keep only one handoff timer");

  // App locks before 220ms handoff completes -> timer cancelled
  mockAppLockState = { isLocked: true, isReady: true };
  tree = renderWithHooks(DeveloperMessageGate, { children: "APP" });
  assert.equal(activeTimers.size, 0, "locking must cancel pending ProPaywallModal handoff");
  assert.equal(tree.props.children[2].props.visible, false);

  // Unlock -> ProPaywallModal remains closed (was cancelled when locked)
  mockAppLockState = { isLocked: false, isReady: true };
  tree = renderWithHooks(DeveloperMessageGate, { children: "APP" });
  assert.equal(tree.props.children[2].props.visible, false);
});

test("DM-F01: SettingsScreen hands off DeveloperMessageModal -> ProPaywallModal via deferred timer with focus cleanup", () => {
  const settingsSource = fs.readFileSync(
    path.join(SRC_ROOT, "modules/settings/screens/settings-screen.tsx"),
    "utf8",
  );
  assert.match(settingsSource, /DEVELOPER_MESSAGE_PAYWALL_HANDOFF_DELAY_MS/);
  assert.match(settingsSource, /handleOpenProFromDeveloperMessage/);
  assert.match(settingsSource, /clearDeveloperMessagePaywallTimer/);
  assert.doesNotMatch(
    settingsSource,
    /<DeveloperMessageModal[\s\S]*?onOpenPro=\{\(\) => setIsPaywallOpen\(true\)\}/,
    "SettingsScreen must not open ProPaywallModal synchronously in the same tick as DeveloperMessageModal close",
  );
});
