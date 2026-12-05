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

// ---------------- Per-component Hook Runtime ----------------
function createComponentRuntime() {
  const hooks = [];
  let cursor = 0;
  let pending = [];
  return {
    hooks,
    nextCursor: () => cursor++,
    pushEffect: (e) => pending.push(e),
    render(fn, props) {
      cursor = 0;
      pending = [];
      const prev = currentRuntime;
      currentRuntime = this;
      let tree;
      try {
        tree = fn(props);
      } finally {
        currentRuntime = prev;
      }
      const effs = pending.slice();
      pending = [];
      for (const eff of effs) {
        if (typeof eff.prevCleanup === "function") eff.prevCleanup();
      }
      for (const eff of effs) {
        const cleanup = eff.effect();
        hooks[eff.idx] = { deps: eff.deps, cleanup };
      }
      return tree;
    },
    unmount() {
      for (const h of hooks) {
        if (h && typeof h.cleanup === "function") h.cleanup();
      }
      hooks.length = 0;
    },
  };
}

let currentRuntime = null;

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
    const rt = currentRuntime;
    const idx = rt.nextCursor();
    if (!(idx in rt.hooks)) {
      rt.hooks[idx] = typeof initial === "function" ? initial() : initial;
    }
    const setState = (updater) => {
      const next = typeof updater === "function" ? updater(rt.hooks[idx]) : updater;
      if (!Object.is(rt.hooks[idx], next)) rt.hooks[idx] = next;
    };
    return [rt.hooks[idx], setState];
  },
  useRef(initial) {
    const rt = currentRuntime;
    const idx = rt.nextCursor();
    if (!(idx in rt.hooks)) rt.hooks[idx] = { current: initial };
    return rt.hooks[idx];
  },
  useCallback(fn, deps) {
    const rt = currentRuntime;
    const idx = rt.nextCursor();
    const prev = rt.hooks[idx];
    if (!prev || depsChanged(prev.deps, deps)) rt.hooks[idx] = { fn, deps };
    return rt.hooks[idx].fn;
  },
  useMemo(factory, deps) {
    const rt = currentRuntime;
    const idx = rt.nextCursor();
    const prev = rt.hooks[idx];
    if (!prev || depsChanged(prev.deps, deps)) {
      rt.hooks[idx] = { value: factory(), deps };
    }
    return rt.hooks[idx].value;
  },
  useEffect(effect, deps) {
    const rt = currentRuntime;
    const idx = rt.nextCursor();
    const prev = rt.hooks[idx];
    if (!prev || depsChanged(prev.deps, deps)) {
      rt.pushEffect({ idx, effect, deps, prevCleanup: prev?.cleanup });
    }
  },
};

const mockJsxRuntime = {
  Fragment: mockReact.Fragment,
  jsx: (type, props) => ({ $$type: type, props: props || {} }),
  jsxs: (type, props) => ({ $$type: type, props: props || {} }),
};

// ---------------- Mocks ----------------
let sqlite;
let database;
let sqlLog = [];
let deviceListeners = new Map();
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
  if (request === "react-native-safe-area-context") {
    return {
      useSafeAreaInsets: () => ({ top: 24, bottom: 16, left: 0, right: 0 }),
    };
  }
  if (request === "react-native") {
    return {
      Platform: { OS: "android" },
      StyleSheet: {
        create: (s) => s,
        absoluteFill: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
        hairlineWidth: 0.5,
      },
      Keyboard: { dismiss: () => {} },
      Modal: "Modal",
      Pressable: "Pressable",
      ScrollView: "ScrollView",
      View: "View",
      Text: "Text",
      DeviceEventEmitter: {
        addListener(name, cb) {
          if (!deviceListeners.has(name)) deviceListeners.set(name, new Set());
          deviceListeners.get(name).add(cb);
          return { remove: () => deviceListeners.get(name)?.delete(cb) };
        },
      },
      useWindowDimensions: () => ({ width: 390, height: 844 }),
    };
  }
  if (request === "lucide-react-native") {
    return new Proxy({}, { get: (_t, prop) => `Icon:${String(prop)}` });
  }
  if (request === "@/hooks/use-app-theme") {
    const foundations = originalLoad.call(
      this,
      path.join(SRC_ROOT, "constants/theme/foundations.ts"),
      parent,
      ...rest,
    );
    const theme = {
      mode: "light",
      colors: {
        primary: "#16A34A",
        success: "#16A34A",
        accent: "#2563EB",
        info: "#0284C7",
        warning: "#9A5B00",
        danger: "#DC2626",
        surface: "#FFFFFF",
        surfaceMuted: "#F4F6F5",
        border: "#E2E8F0",
        textPrimary: "#0F172A",
        textSecondary: "#475569",
        textMuted: "#64748B",
        onPrimary: "#FFFFFF",
        onDanger: "#FFFFFF",
        controlSecondary: "#F1F5F9",
        onControlSecondary: "#0F172A",
      },
      spacing: foundations.themeSpacing,
      borderRadius: foundations.themeBorderRadius,
      typography: foundations.themeTypography,
    };
    return {
      useAppTheme: () => theme,
      useThemeStyles: (factory) => factory(theme),
    };
  }
  if (request === "@/infrastructure/localization") {
    return {
      useLocalization: () => ({ locale: "en", t: (k) => k }),
    };
  }
  if (request === "@/utils/send-feedback") {
    return { sendFeedback: async () => {} };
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
      isVersionHistoryPending: () => false,
      subscribeToVersionHistory: () => () => {},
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
  return originalLoad.call(this, request, parent, ...rest);
};

const { drizzle } = require("drizzle-orm/expo-sqlite");
const schema = require("@/infrastructure/database/schema");
const {
  getActiveModalCount,
  registerActiveModal,
} = require("@/hooks/use-active-modal-tracker");
const { DeveloperMessageGate } = require("../components/developer-message-gate");
const { DeveloperMessageModal } = require("../components/developer-message-modal");
const { invalidateExperiencePreferencesCache } = require("@/modules/settings");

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
     VALUES ('at_cash_dm2', 'Cash DM2', 'asset', 0, 1, ${now}, ${now});`,
  );
  sqlite.exec(
    `INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, created_at, updated_at)
     VALUES ('acc_cash', 'Cash', 'at_cash_dm2', 'PHP', 100000, ${now}, ${now}, ${now});`,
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
let gateRt;
let modalRt;

beforeEach(() => {
  initMigratedDbWithThreeTransactions();
  sqlLog = [];
  deviceListeners.clear();
  mockWorkspaceState = {
    status: "completed",
    mode: "personal",
    primaryCurrency: "PHP",
    setupStrategy: null,
  };
  mockAppLockState = { isLocked: false, isReady: true };
  mockProState = { isPro: false };
  gateRt = createComponentRuntime();
  modalRt = createComponentRuntime();

  origSetTimeout = global.setTimeout;
  origClearTimeout = global.clearTimeout;
  timerSeq = 0;
  activeTimers = new Map();
  global.setTimeout = (fn, delay) => {
    const id = ++timerSeq;
    activeTimers.set(id, { id, fn, delay });
    return id;
  };
  global.clearTimeout = (id) => {
    activeTimers.delete(id);
  };
});

afterEach(() => {
  modalRt.unmount();
  gateRt.unmount();
  global.setTimeout = origSetTimeout;
  global.clearTimeout = origClearTimeout;
  if (sqlite) sqlite.close();
  assert.equal(getActiveModalCount(), 0, "active modal count must return to 0");
});

function fireAllTimers() {
  const list = Array.from(activeTimers.values());
  activeTimers.clear();
  for (const t of list) t.fn();
}

function renderDeveloperMessageModal(rt, props) {
  const outer = DeveloperMessageModal(props);
  if (outer === null) {
    rt.unmount();
    return null;
  }
  return rt.render(outer.$$type, outer.props);
}

test("DM-F02: DeveloperMessageModal registers active modal while visible and releases on close/unmount", () => {
  assert.equal(getActiveModalCount(), 0);

  renderDeveloperMessageModal(modalRt, { visible: false, onClose: () => {} });
  assert.equal(getActiveModalCount(), 0);

  renderDeveloperMessageModal(modalRt, { visible: true, onClose: () => {} });
  assert.equal(getActiveModalCount(), 1, "visible DeveloperMessageModal must increment active modal count");

  renderDeveloperMessageModal(modalRt, { visible: false, onClose: () => {} });
  assert.equal(getActiveModalCount(), 0, "closing DeveloperMessageModal must release active modal count");

  renderDeveloperMessageModal(modalRt, { visible: true, onClose: () => {} });
  assert.equal(getActiveModalCount(), 1);
  modalRt.unmount();
  assert.equal(getActiveModalCount(), 0, "unmounting visible DeveloperMessageModal must release count");
});

test("DM-F02: DeveloperMessageGate skips SQL and defers opening while another modal is active, then opens once it closes", () => {
  const releaseOtherModal = registerActiveModal();
  assert.equal(getActiveModalCount(), 1);

  sqlLog = [];
  let tree = gateRt.render(DeveloperMessageGate, { children: "APP" });
  assert.equal(activeTimers.size, 0, "must not schedule timer while another modal is open");
  assert.equal(
    sqlLog.some((q) => q.includes('"transactions"')),
    false,
    "must not scan transactions while another modal is open",
  );
  assert.equal(tree.props.children[1], null);

  // Transaction mutation arrives while another modal (e.g. TransactionFormModal / DataImport) is open
  sqlLog = [];
  emitDeviceEvent("FINANCE_APP_TRANSACTION_MUTATED");
  assert.equal(activeTimers.size, 0);
  assert.equal(
    sqlLog.some((q) => q.includes('"transactions"')),
    false,
  );

  // Closing the other modal drops activeModalCount 1 -> 0 -> gate schedules cleanly
  releaseOtherModal();
  assert.equal(getActiveModalCount(), 0);
  assert.equal(activeTimers.size, 1);

  fireAllTimers();
  tree = gateRt.render(DeveloperMessageGate, { children: "APP" });
  assert.ok(tree.props.children[1]);
});

test("DM-F02: another modal opening during the 750ms settle delay cancels pending DeveloperMessageModal", () => {
  let tree = gateRt.render(DeveloperMessageGate, { children: "APP" });
  assert.equal(activeTimers.size, 1);

  // Another modal opens before the 750ms timer completes
  const releaseOtherModal = registerActiveModal();
  assert.equal(activeTimers.size, 0, "opening another modal must cancel pending 750ms timer");

  // Releasing that modal re-triggers eligibility cleanly
  releaseOtherModal();
  assert.equal(activeTimers.size, 1);
  fireAllTimers();
  tree = gateRt.render(DeveloperMessageGate, { children: "APP" });
  assert.ok(tree.props.children[1]);
});

test("DM-F02: after dismissal, unrelated modal open/close cycles run zero SQL and never re-open gate", () => {
  let tree = gateRt.render(DeveloperMessageGate, { children: "APP" });
  fireAllTimers();
  tree = gateRt.render(DeveloperMessageGate, { children: "APP" });

  // Render real modal open then close
  renderDeveloperMessageModal(modalRt, { ...tree.props.children[1].props, visible: true });
  assert.equal(getActiveModalCount(), 1);

  tree.props.children[1].props.onClose();
  tree = gateRt.render(DeveloperMessageGate, { children: "APP" });
  renderDeveloperMessageModal(modalRt, { visible: false, onClose: () => {} });
  assert.equal(getActiveModalCount(), 0);

  // Unrelated modal opens and closes -> 0 SQL queries, 0 timers
  sqlLog = [];
  const releaseUnrelated = registerActiveModal();
  releaseUnrelated();
  assert.equal(sqlLog.length, 0);
  assert.equal(activeTimers.size, 0);
  assert.equal(tree.props.children[1], null);
});

test("DM-F02: DataImportScreen registers as an active modal so bulk import is not interrupted mid-screen", () => {
  const source = fs.readFileSync(
    path.join(SRC_ROOT, "modules/data-import/screens/data-import-screen.tsx"),
    "utf8",
  );
  assert.match(source, /useRegisterActiveModal\(true\)/);
});
