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

// Hook runtime
let hooks = [];
let cursor = 0;
let pendingEffects = [];
function resetHooks() {
  hooks = [];
  cursor = 0;
  pendingEffects = [];
}
const mockReact = {
  Fragment: Symbol.for("react.fragment"),
  useState(initial) {
    const idx = cursor++;
    if (!(idx in hooks)) hooks[idx] = typeof initial === "function" ? initial() : initial;
    return [hooks[idx], (v) => { hooks[idx] = typeof v === "function" ? v(hooks[idx]) : v; }];
  },
  useRef(initial) {
    const idx = cursor++;
    if (!(idx in hooks)) hooks[idx] = { current: initial };
    return hooks[idx];
  },
  useCallback(fn, deps) {
    const idx = cursor++;
    const prev = hooks[idx];
    const changed = !prev || !prev.deps || prev.deps.length !== deps.length || deps.some((d, i) => !Object.is(d, prev.deps[i]));
    if (changed) hooks[idx] = { fn, deps };
    return hooks[idx].fn;
  },
  useEffect(effect, deps) {
    const idx = cursor++;
    const prev = hooks[idx];
    const changed = !prev || !prev.deps || prev.deps.length !== deps.length || deps.some((d, i) => !Object.is(d, prev.deps[i]));
    if (changed) pendingEffects.push({ idx, effect, deps, prevCleanup: prev?.cleanup });
  },
};
const mockJsx = {
  Fragment: mockReact.Fragment,
  jsx: (type, props) => ({ $$type: type, props: props || {} }),
  jsxs: (type, props) => ({ $$type: type, props: props || {} }),
};

function renderWithHooks(fn, props) {
  cursor = 0;
  pendingEffects = [];
  const tree = fn(props);
  const effs = pendingEffects.slice();
  pendingEffects = [];
  for (const eff of effs) if (typeof eff.prevCleanup === "function") eff.prevCleanup();
  for (const eff of effs) hooks[eff.idx] = { deps: eff.deps, cleanup: eff.effect() };
  return tree;
}

function unmountHooks() {
  for (const h of hooks) if (h && typeof h.cleanup === "function") h.cleanup();
  hooks = [];
}

// Instrumentation
let sqlite;
let database;
let sqlLog = [];
let modalHookCalls = [];
let proStatusHookCalls = 0;
let deviceAddCount = 0;
let deviceActiveCount = 0;
let versionHistorySubCount = 0;
let versionHistoryActiveCount = 0;
let activeModalSubCount = 0;
let activeModalSubActiveCount = 0;
let mockWorkspaceState = {
  status: "completed",
  mode: "personal",
  primaryCurrency: "PHP",
  setupStrategy: null,
};
let mockAppLockState = { isLocked: false, isReady: true };

const originalLoad = Module._load;
Module._load = function (request, parent, ...rest) {
  if (request === "react") return mockReact;
  if (request === "react/jsx-runtime" || request === "react/jsx-dev-runtime") return mockJsx;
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
  if (request === "expo-application") {
    return { nativeApplicationVersion: "1.8.0", nativeBuildVersion: "22" };
  }
  if (request === "expo-constants") {
    return { default: { expoConfig: { version: "1.8.0", android: { versionCode: 22 } } } };
  }
  if (
    request === "expo" ||
    request.startsWith("expo/") ||
    request.startsWith("expo-")
  ) {
    return {};
  }
  if (request === "react-native-safe-area-context") {
    return {
      useSafeAreaInsets() {
        modalHookCalls.push("useSafeAreaInsets");
        return { top: 24, bottom: 16, left: 0, right: 0 };
      },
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
        addListener() {
          deviceAddCount += 1;
          deviceActiveCount += 1;
          return {
            remove() {
              deviceActiveCount -= 1;
            },
          };
        },
      },
      useWindowDimensions() {
        modalHookCalls.push("useWindowDimensions");
        return { width: 390, height: 844 };
      },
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
      useAppTheme() {
        modalHookCalls.push("useAppTheme");
        return theme;
      },
      useThemeStyles(factory) {
        modalHookCalls.push("useThemeStyles");
        return factory(theme);
      },
    };
  }
  if (request === "@/hooks/use-active-modal-tracker") {
    return {
      getActiveModalCount: () => 0,
      subscribeActiveModalCount() {
        activeModalSubCount += 1;
        activeModalSubActiveCount += 1;
        return () => {
          activeModalSubActiveCount -= 1;
        };
      },
      useRegisterActiveModal() {
        modalHookCalls.push("useRegisterActiveModal");
      },
    };
  }
  if (request === "@/infrastructure/localization") {
    return {
      useLocalization() {
        modalHookCalls.push("useLocalization");
        return { locale: "en", t: (k) => k };
      },
    };
  }
  if (request === "@/utils/send-feedback") {
    return { sendFeedback: async () => {} };
  }
  if (request === "@/utils/schedule-after-paint") {
    return {
      scheduleAfterPaint(cb) {
        cb();
        return () => {};
      },
    };
  }
  if (request === "@/modules/onboarding") {
    return { useWorkspace: () => ({ state: mockWorkspaceState }) };
  }
  if (request === "@/modules/security") {
    return {
      useAppLock: () => mockAppLockState,
      appLockLifecycle: { getIsLocked: () => false, withLockSuspended: (fn) => fn() },
    };
  }
  if (request === "@/modules/pro") {
    return {
      useProStatus() {
        proStatusHookCalls += 1;
        return { isPro: false };
      },
      ProPaywallModal: "ProPaywallModal",
    };
  }
  if (request === "@/modules/settings") {
    const expSvc = originalLoad.call(
      this,
      path.join(SRC_ROOT, "modules/settings/services/experience-preferences.service.ts"),
      parent,
      ...rest,
    );
    return {
      isPromptDismissed: expSvc.isPromptDismissed,
      setPromptDismissed: expSvc.setPromptDismissed,
      invalidateExperiencePreferencesCache: expSvc.invalidateExperiencePreferencesCache,
    };
  }
  if (request === "@/modules/transactions") {
    const svc = originalLoad.call(
      this,
      path.join(SRC_ROOT, "modules/transactions/services/review-milestone-activity.service.ts"),
      parent,
      ...rest,
    );
    return { hasReviewMilestoneActivityThreshold: svc.hasReviewMilestoneActivityThreshold };
  }
  if (request === "@/modules/version-history") {
    const vhSvc = originalLoad.call(
      this,
      path.join(SRC_ROOT, "modules/version-history/services/version-history.service.ts"),
      parent,
      ...rest,
    );
    return {
      isVersionHistoryPending: vhSvc.isVersionHistoryPending,
      subscribeToVersionHistory(listener) {
        versionHistorySubCount += 1;
        versionHistoryActiveCount += 1;
        const unsub = vhSvc.subscribeToVersionHistory(listener);
        return () => {
          versionHistoryActiveCount -= 1;
          unsub();
        };
      },
    };
  }
  return originalLoad.call(this, request, parent, ...rest);
};

const { drizzle } = require("drizzle-orm/expo-sqlite");
const schema = require("@/infrastructure/database/schema");
const { invalidateExperiencePreferencesCache, setPromptDismissed } = require("@/modules/settings");
const { isVersionHistoryPending } = require("@/modules/version-history");
const { DeveloperMessageModal } = require("../components/developer-message-modal");
const { DeveloperMessageGate } = require("../components/developer-message-gate");

function initDb() {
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
     VALUES ('at_dm5', 'Cash DM5', 'asset', 0, 1, ${now}, ${now});`,
  );
  sqlite.exec(
    `INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, created_at, updated_at)
     VALUES ('acc_cash', 'Cash', 'at_dm5', 'PHP', 100000, ${now}, ${now}, ${now});`,
  );
  sqlite.exec(
    `INSERT INTO transactions (id, account_id, type, currency_code, amount_minor_units, occurred_at, created_at, updated_at)
     VALUES
       ('tx_1', 'acc_cash', 'expense', 'PHP', -100, ${now}, ${now}, ${now}),
       ('tx_2', 'acc_cash', 'expense', 'PHP', -100, ${now}, ${now}, ${now}),
       ('tx_3', 'acc_cash', 'expense', 'PHP', -100, ${now}, ${now}, ${now});`,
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

beforeEach(() => {
  initDb();
  resetHooks();
  sqlLog = [];
  modalHookCalls = [];
  proStatusHookCalls = 0;
  deviceAddCount = 0;
  deviceActiveCount = 0;
  versionHistorySubCount = 0;
  versionHistoryActiveCount = 0;
  activeModalSubCount = 0;
  activeModalSubActiveCount = 0;
  mockWorkspaceState = {
    status: "completed",
    mode: "personal",
    primaryCurrency: "PHP",
    setupStrategy: null,
  };
  mockAppLockState = { isLocked: false, isReady: true };
});

afterEach(() => {
  unmountHooks();
  if (sqlite) sqlite.close();
});

test("DM-F05: closed DeveloperMessageModal returns null with 0 hooks executed and 0 elements allocated", () => {
  modalHookCalls = [];
  const closed = DeveloperMessageModal({
    visible: false,
    onClose: () => {},
    onOpenPro: () => {},
    isPro: false,
  });
  assert.equal(closed, null);
  assert.deepEqual(modalHookCalls, []);
});

test("DM-F05: already-dismissed DeveloperMessageGate mounts with 0 global listeners, 0 useProStatus calls, and 0 transactions SQL", () => {
  setPromptDismissed("developerMessageSeen", true);
  sqlLog = [];
  proStatusHookCalls = 0;

  const tree = renderWithHooks(DeveloperMessageGate, { children: "APP" });
  assert.equal(tree.props.children[1], null);
  assert.equal(proStatusHookCalls, 0, "useProStatus must not be called while modal is closed");
  assert.equal(deviceAddCount, 0, "dismissed gate must not register DeviceEventEmitter listener");
  assert.equal(versionHistorySubCount, 0, "dismissed gate must not register version-history listener");
  assert.equal(activeModalSubCount, 0, "dismissed gate must not register active-modal listener");
  assert.equal(
    sqlLog.some((q) => q.includes('"transactions"')),
    false,
    "dismissed gate must run 0 transactions queries",
  );
});

test("DM-F05: dismissing an open DeveloperMessageGate tears down all 3 global listeners immediately", () => {
  const origSetTimeout = global.setTimeout;
  const origClearTimeout = global.clearTimeout;
  const timers = new Map();
  let seq = 0;
  global.setTimeout = (fn) => {
    const id = ++seq;
    timers.set(id, fn);
    return id;
  };
  global.clearTimeout = (id) => timers.delete(id);

  try {
    let tree = renderWithHooks(DeveloperMessageGate, { children: "APP" });
    assert.equal(proStatusHookCalls, 0, "useProStatus stays unmounted before modal opens");
    assert.equal(deviceActiveCount, 1);
    assert.equal(versionHistoryActiveCount, 1);
    assert.equal(activeModalSubActiveCount, 1);

    // Fire 750ms timer -> modal opens
    for (const fn of Array.from(timers.values())) fn();
    timers.clear();
    tree = renderWithHooks(DeveloperMessageGate, { children: "APP" });
    assert.ok(tree.props.children[1], "DeveloperMessageGateModal mounts when open");

    // Dismiss -> all 3 listeners tear down on next render
    tree.props.children[1].props.onClose();
    tree = renderWithHooks(DeveloperMessageGate, { children: "APP" });
    assert.equal(tree.props.children[1], null);
    assert.equal(deviceActiveCount, 0);
    assert.equal(versionHistoryActiveCount, 0);
    assert.equal(activeModalSubActiveCount, 0);
  } finally {
    global.setTimeout = origSetTimeout;
    global.clearTimeout = origClearTimeout;
  }
});

test("DM-F05: first-launch isVersionHistoryPending() is strictly read-only (0 SQLite INSERT/UPDATE writes)", () => {
  sqlLog = [];
  const pending = isVersionHistoryPending();
  assert.equal(pending, false);
  assert.equal(
    sqlLog.some((q) => /^\s*(insert|update|delete)\b/i.test(q)),
    false,
    `isVersionHistoryPending must perform 0 writes, got: ${JSON.stringify(sqlLog)}`,
  );
  const fpRow = sqlite
    .prepare(`SELECT value FROM settings WHERE key = 'whats_new.last_seen_app_fingerprint'`)
    .get();
  assert.equal(fpRow, undefined, "first-launch read must not stamp last_seen_app_fingerprint");
});
