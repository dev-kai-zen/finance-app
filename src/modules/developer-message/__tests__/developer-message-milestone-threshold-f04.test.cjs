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

// Mocks
let sqlite;
let database;
let sqlLog = [];
let afterPaintQueue = [];
let deviceListeners = new Map();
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
      StyleSheet: { create: (s) => s },
      DeviceEventEmitter: {
        addListener(name, cb) {
          if (!deviceListeners.has(name)) deviceListeners.set(name, new Set());
          deviceListeners.get(name).add(cb);
          return { remove: () => deviceListeners.get(name)?.delete(cb) };
        },
      },
    };
  }
  if (request === "@/utils/schedule-after-paint") {
    return {
      scheduleAfterPaint(cb) {
        const entry = { cb, cancelled: false };
        afterPaintQueue.push(entry);
        return () => {
          entry.cancelled = true;
        };
      },
    };
  }
  if (request === "@/modules/onboarding") {
    return { useWorkspace: () => ({ state: mockWorkspaceState }) };
  }
  if (request === "@/modules/security") {
    return { useAppLock: () => mockAppLockState };
  }
  if (request === "@/modules/pro") {
    return { useProStatus: () => ({ isPro: false }), ProPaywallModal: "ProPaywallModal" };
  }
  if (request === "@/modules/version-history") {
    return {
      isVersionHistoryPending: () => false,
      subscribeToVersionHistory: () => () => {},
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
    return {
      hasReviewMilestoneActivityThreshold: svc.hasReviewMilestoneActivityThreshold,
      getReviewMilestoneActivityUnitCount: svc.getReviewMilestoneActivityUnitCount,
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
  hasReviewMilestoneActivityThreshold,
  getReviewMilestoneActivityUnitCount,
} = require("@/modules/transactions");
const { invalidateExperiencePreferencesCache } = require("@/modules/settings");
const { registerActiveModal } = require("@/hooks/use-active-modal-tracker");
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
     VALUES ('at_dm4', 'Cash DM4', 'asset', 0, 1, ${now}, ${now});`,
  );
  sqlite.exec(
    `INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, created_at, updated_at)
     VALUES
       ('acc_cash', 'Cash', 'at_dm4', 'PHP', 100000, ${now}, ${now}, ${now}),
       ('acc_bank', 'Bank', 'at_dm4', 'PHP', 50000, ${now}, ${now}, ${now});`,
  );

  const adapter = {
    execSync(sqlText) {
      sqlLog.push(sqlText.trim());
      sqlite.exec(sqlText);
    },
    prepareSync(query) {
      return {
        executeSync(params = []) {
          sqlLog.push({ sql: query.trim(), params });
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
          sqlLog.push({ sql: query.trim(), params });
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
  return now;
}

let origSetTimeout;
let origClearTimeout;
let activeTimers;
let timerSeq;

beforeEach(() => {
  resetHooks();
  sqlLog = [];
  afterPaintQueue = [];
  deviceListeners.clear();
  mockWorkspaceState = {
    status: "completed",
    mode: "personal",
    primaryCurrency: "PHP",
    setupStrategy: null,
  };
  mockAppLockState = { isLocked: false, isReady: true };
  origSetTimeout = global.setTimeout;
  origClearTimeout = global.clearTimeout;
  activeTimers = new Map();
  timerSeq = 0;
  global.setTimeout = (fn, delay) => {
    const id = ++timerSeq;
    activeTimers.set(id, { id, fn, delay });
    return id;
  };
  global.clearTimeout = (id) => activeTimers.delete(id);
});

afterEach(() => {
  unmountHooks();
  global.setTimeout = origSetTimeout;
  global.clearTimeout = origClearTimeout;
  if (sqlite) sqlite.close();
});

function flushAfterPaint() {
  const queue = afterPaintQueue.splice(0);
  for (const item of queue) {
    if (!item.cancelled) item.cb();
  }
}

function fireAllTimers() {
  const list = Array.from(activeTimers.values());
  activeTimers.clear();
  for (const t of list) t.fn();
}

test("DM-F04: 1 expense + 1 transfer with linked fee (2 user actions) does NOT prematurely trigger DeveloperMessageGate", () => {
  const now = initDb();
  sqlite.exec(`
    INSERT INTO transactions (id, account_id, transaction_group_id, type, currency_code, amount_minor_units, occurred_at, created_at, updated_at)
    VALUES
      ('tx_exp1', 'acc_cash', NULL, 'expense', 'PHP', -10000, ${now}, ${now}, ${now}),
      ('tx_tr_out', 'acc_cash', 'grp_tr1', 'transfer', 'PHP', -30000, ${now}, ${now}, ${now}),
      ('tx_tr_in', 'acc_bank', 'grp_tr1', 'transfer', 'PHP', 30000, ${now}, ${now}, ${now}),
      ('tx_tr_fee', 'acc_cash', 'grp_tr1', 'expense', 'PHP', -1000, ${now}, ${now}, ${now});
  `);

  assert.equal(getReviewMilestoneActivityUnitCount(), 2);
  assert.equal(hasReviewMilestoneActivityThreshold(3), false);
  assert.equal(hasReviewMilestoneActivityThreshold(2), true);

  renderWithHooks(DeveloperMessageGate, { children: "APP" });
  flushAfterPaint();
  assert.equal(activeTimers.size, 0, "2 user actions must not trigger threshold 3");

  // Add 3rd user action (2nd expense) -> triggers cleanly
  sqlite.exec(`
    INSERT INTO transactions (id, account_id, transaction_group_id, type, currency_code, amount_minor_units, occurred_at, created_at, updated_at)
    VALUES ('tx_exp2', 'acc_cash', NULL, 'expense', 'PHP', -5000, ${now}, ${now}, ${now});
  `);
  assert.equal(hasReviewMilestoneActivityThreshold(3), true);
  for (const cb of deviceListeners.get("FINANCE_APP_TRANSACTION_MUTATED") || []) cb();
  flushAfterPaint();
  assert.equal(activeTimers.size, 1);
  fireAllTimers();
  const tree = renderWithHooks(DeveloperMessageGate, { children: "APP" });
  assert.equal(tree.props.children[1].props.visible, true);
});

test("DM-F04: bounded threshold matches full countReviewMilestoneActivityUnits across transfer-only, soft-deleted, and orphan edge cases", () => {
  const now = initDb();
  sqlite.exec(`
    INSERT INTO transactions (id, account_id, transaction_group_id, type, currency_code, amount_minor_units, occurred_at, created_at, updated_at, deleted_at)
    VALUES
      -- 2 active transfers with linked fees (= 2 units)
      ('tr1_out', 'acc_cash', 'g1', 'transfer', 'PHP', -1000, ${now}, ${now}, ${now}, NULL),
      ('tr1_in',  'acc_bank', 'g1', 'transfer', 'PHP',  1000, ${now}, ${now}, ${now}, NULL),
      ('tr1_fee', 'acc_cash', 'g1', 'expense',  'PHP',  -100, ${now}, ${now}, ${now}, NULL),
      ('tr2_out', 'acc_cash', 'g2', 'transfer', 'PHP', -2000, ${now}, ${now}, ${now}, NULL),
      ('tr2_in',  'acc_bank', 'g2', 'transfer', 'PHP',  2000, ${now}, ${now}, ${now}, NULL),
      ('tr2_fee', 'acc_cash', 'g2', 'expense',  'PHP',  -200, ${now}, ${now}, ${now}, NULL),
      -- Soft-deleted expense (= 0 units)
      ('del_exp', 'acc_cash', NULL, 'expense',  'PHP', -5000, ${now}, ${now}, ${now}, ${now}),
      -- Orphan transfer row without group id (= 0 units)
      ('orph_tr', 'acc_cash', NULL, 'transfer', 'PHP', -1000, ${now}, ${now}, ${now}, NULL),
      -- Fee whose transfer legs are soft-deleted (= 1 standalone unit)
      ('tr3_out', 'acc_cash', 'g3', 'transfer', 'PHP', -1000, ${now}, ${now}, ${now}, ${now}),
      ('tr3_fee', 'acc_cash', 'g3', 'expense',  'PHP',  -100, ${now}, ${now}, ${now}, NULL);
  `);

  const exactUnits = getReviewMilestoneActivityUnitCount();
  assert.equal(exactUnits, 3);
  for (let k = 0; k <= 6; k += 1) {
    assert.equal(
      hasReviewMilestoneActivityThreshold(k),
      exactUnits >= k,
      `threshold parity failed for k=${k}`,
    );
  }
});

test("DM-F04: bounded threshold runs 1 query on 5,000-row ledger with ZERO TEMP B-TREE sorts in EXPLAIN QUERY PLAN", () => {
  const now = initDb();
  sqlite.exec("BEGIN;");
  const ins = sqlite.prepare(
    `INSERT INTO transactions (id, account_id, transaction_group_id, type, currency_code, amount_minor_units, occurred_at, created_at, updated_at)
     VALUES (?, 'acc_cash', NULL, 'expense', 'PHP', -100, ?, ?, ?)`,
  );
  for (let i = 0; i < 5000; i += 1) {
    ins.run(`tx_bulk_${i}`, now + i, now, now);
  }
  sqlite.exec("COMMIT;");

  sqlLog = [];
  const start = performance.now();
  const met = hasReviewMilestoneActivityThreshold(3);
  const elapsedMs = performance.now() - start;

  assert.equal(met, true);
  assert.equal(sqlLog.length, 1, "standalone LIMIT 3 hit must stop in 1 SQLite statement");
  assert.ok(elapsedMs < 20, `expected sub-20ms bounded query, took ${elapsedMs.toFixed(2)}ms`);

  const plan1 = sqlite
    .prepare(`EXPLAIN QUERY PLAN ${sqlLog[0].sql}`)
    .all(...sqlLog[0].params)
    .map((r) => r.detail);
  assert.equal(
    plan1.some((d) => /TEMP B-TREE/i.test(d)),
    false,
    `standalone query plan must not use TEMP B-TREE: ${JSON.stringify(plan1)}`,
  );

  // Also check transfer-group fallback query plan when standalone rows < threshold
  sqlite.exec(`DELETE FROM transactions;`);
  sqlite.exec(`
    INSERT INTO transactions (id, account_id, transaction_group_id, type, currency_code, amount_minor_units, occurred_at, created_at, updated_at)
    VALUES
      ('t1a', 'acc_cash', 'tg1', 'transfer', 'PHP', -100, ${now}, ${now}, ${now}),
      ('t1b', 'acc_bank', 'tg1', 'transfer', 'PHP',  100, ${now}, ${now}, ${now});
  `);
  sqlLog = [];
  assert.equal(hasReviewMilestoneActivityThreshold(3), false);
  assert.equal(sqlLog.length, 2);
  const plan2 = sqlite
    .prepare(`EXPLAIN QUERY PLAN ${sqlLog[1].sql}`)
    .all(...sqlLog[1].params)
    .map((r) => r.detail);
  assert.equal(
    plan2.some((d) => /TEMP B-TREE/i.test(d)),
    false,
    `transfer-group query plan must not use TEMP B-TREE: ${JSON.stringify(plan2)}`,
  );
});

test("DM-F04: DeveloperMessageGate defers threshold SQL via scheduleAfterPaint and cancels cleanly before paint", () => {
  const now = initDb();
  sqlite.exec(`
    INSERT INTO transactions (id, account_id, type, currency_code, amount_minor_units, occurred_at, created_at, updated_at)
    VALUES
      ('tx_1', 'acc_cash', 'expense', 'PHP', -100, ${now}, ${now}, ${now}),
      ('tx_2', 'acc_cash', 'expense', 'PHP', -100, ${now}, ${now}, ${now}),
      ('tx_3', 'acc_cash', 'expense', 'PHP', -100, ${now}, ${now}, ${now});
  `);

  sqlLog = [];
  renderWithHooks(DeveloperMessageGate, { children: "APP" });
  assert.equal(
    sqlLog.some((entry) => String(entry.sql || entry).includes('"transactions"')),
    false,
    "mount must not query transactions synchronously before paint",
  );
  assert.equal(afterPaintQueue.length, 1);

  // Opening another modal before paint cancels the deferred SQL probe
  const releaseOther = registerActiveModal();
  flushAfterPaint();
  assert.equal(
    sqlLog.some((entry) => String(entry.sql || entry).includes('"transactions"')),
    false,
    "cancelled scheduleAfterPaint must run 0 transactions queries",
  );
  releaseOther();

  // Now allow paint to flush -> bounded query executes and schedules 750ms timer
  flushAfterPaint();
  assert.equal(
    sqlLog.filter((entry) => String(entry.sql || entry).includes('"transactions"')).length,
    1,
  );
  assert.equal(activeTimers.size, 1);
});
