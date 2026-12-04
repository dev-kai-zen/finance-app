const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");
const { DatabaseSync } = require("node:sqlite");

const root = path.resolve(__dirname, "../../..");
let sqlite;
let database;
let activeReact = null;
let now = 0;
let timerIdSeq = 0;
const timers = new Map();

global.requestAnimationFrame = (fn) => {
  fn();
  return 1;
};

const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

const createMock = () => {
  const fn = () => createMock();
  return new Proxy(fn, {
    get: (_target, property) => {
      if (property === Symbol.toPrimitive) return () => "";
      if (property === "create") return (value) => value || {};
      return createMock();
    },
  });
};

function flushTimers(until = now) {
  const due = [...timers.entries()]
  .filter(([, entry]) => entry.at <= until)
  .sort((a, b) => a[1].at - b[1].at);
  for (const [id, entry] of due) {
    timers.delete(id);
    entry.callback();
  }
}

function advanceTimers(ms) {
  now += ms;
  flushTimers(now);
}

function createHookHarness(useHook, hookArgs = []) {
  let states = [];
  let refs = [];
  let memos = [];
  let effects = [];
  let syncStores = [];
  let mounted = false;
  let stateIndex = 0;
  let refIndex = 0;
  let memoIndex = 0;
  let storeIndex = 0;
  let currentResult;

  const same = (a, b) =>
    Array.isArray(a) &&
    Array.isArray(b) &&
    a.length === b.length &&
    a.every((value, index) => Object.is(value, b[index]));

  const reactShim = {
    useState(initial) {
      const idx = stateIndex++;
      if (!mounted) {
        states[idx] = typeof initial === "function" ? initial() : initial;
      }
      const setState = (next) => {
        const prev = states[idx];
        const value = typeof next === "function" ? next(prev) : next;
        if (!Object.is(prev, value)) {
          states[idx] = value;
          render();
        }
      };
      return [states[idx], setState];
    },
    useRef(initial) {
      const idx = refIndex++;
      if (!mounted) {
        refs[idx] = { current: initial };
      }
      return refs[idx];
    },
    useMemo(factory, deps) {
      const idx = memoIndex++;
      if (!mounted || !same(memos[idx]?.deps, deps)) {
        memos[idx] = { deps, value: factory() };
      }
      return memos[idx].value;
    },
    useCallback(factory, deps) {
      return reactShim.useMemo(() => factory, deps);
    },
    useEffect(fn, deps) {
      if (!mounted) {
        const cleanup = fn();
        if (typeof cleanup === "function") {
          effects.push(cleanup);
        }
      }
    },
    useSyncExternalStore(subscribe, getSnapshot) {
      const idx = storeIndex++;
      if (!syncStores[idx]) {
        syncStores[idx] = {
          unsubscribe: subscribe(() => {
            render();
          }),
        };
      }
      return getSnapshot();
    },
  };

  function render() {
    stateIndex = 0;
    refIndex = 0;
    memoIndex = 0;
    storeIndex = 0;
    activeReact = reactShim;
    currentResult = useHook(...hookArgs);
    mounted = true;
    return currentResult;
  }

  render();

  return {
    get current() {
      return currentResult;
    },
    rerender: render,
    unmount() {
      effects.splice(0).forEach((cleanup) => cleanup());
      syncStores.forEach((store) => store.unsubscribe?.());
    },
  };
}

const reactProxy = new Proxy(
  {},
  {
    get(_target, prop) {
      if (prop === "__esModule") return true;
      if (prop === "default") return reactProxy;
      if (!activeReact) {
        throw new Error(`React.${String(prop)} called outside provider harness`);
      }
      return activeReact[prop];
    },
  },
);

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

Module._load = function (request, parent, ...rest) {
  if (request === "react") {
    return reactProxy;
  }
  if (request === "react/jsx-runtime") {
    return {
      jsx: (type, props) => ({ type, props }),
      jsxs: (type, props) => ({ type, props }),
    };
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
  if (request === "@/infrastructure/sync") {
    return {
      queueDebouncedQuickSync: () => {},
      queueSyncOperation: () => {},
      registerQuickSyncDebouncedExecutor: () => {},
      isQuickSyncReplacementPending: () => false,
      getQuickSyncConfig: () => ({ enabled: false, syncAttachments: false }),
    };
  }
  if (request.includes("drizzle/migrations") || request.endsWith("migrations")) {
    return {};
  }
  if (request === "expo-crypto") {
    return { randomUUID: () => require("node:crypto").randomUUID() };
  }
  if (
    request.startsWith("expo") ||
    request.startsWith("@expo") ||
    request.startsWith("react-native") ||
    request === "lucide-react-native"
  ) {
    return createMock();
  }
  return originalLoad.call(this, request, parent, ...rest);
};

require.extensions[".tsx"] = require.extensions[".ts"] = (module, filename) => {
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

global.setTimeout = (callback, delay = 0) => {
  const id = ++timerIdSeq;
  timers.set(id, { at: now + delay, callback });
  return id;
};
global.clearTimeout = (id) => {
  timers.delete(id);
};

const { drizzle } = require("drizzle-orm/expo-sqlite");
const schema = require("@/infrastructure/database/schema");
const {
  getChatSessionSnapshot,
  isChatAutoSaveScopeValid,
  resetChatSession,
} = require("../utils/chat-session-store.ts");
const {
  setCachedChatKeywords,
  invalidateChatKeywordsCache,
} = require("../utils/chat-keywords-cache.ts");
const {
  announceDatabaseReplacement,
} = require("@/infrastructure/database/database-replacement.ts");
const { useChatWithKai } = require("../hooks/use-chat-with-kai.ts");

function connectAndMigrate() {
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON;");

  const journal = require("../../../../drizzle/meta/_journal.json");
  for (const entry of journal.entries) {
    const sqlText = fs.readFileSync(
      path.join(__dirname, "../../../../drizzle", `${entry.tag}.sql`),
      "utf-8",
    );
    for (const statement of sqlText.split("--> statement-breakpoint")) {
      if (statement.trim()) {
        sqlite.exec(statement);
      }
    }
  }

  const adapter = {
    execSync(sqlText) {
      sqlite.exec(sqlText);
    },
    prepareSync(query) {
      return {
        executeSync(params = []) {
          const stmt = sqlite.prepare(query);
          if (
            /^\s*(select|pragma|with)\b/i.test(query) ||
            /\breturning\b/i.test(query)
          ) {
            const rows = stmt.all(...params);
            return {
              getAllSync: () => rows,
              getFirstSync: () => rows[0] ?? null,
            };
          }
          const info = stmt.run(...params);
          return {
            changes: Number(info.changes ?? 0),
            lastInsertRowId: Number(info.lastInsertRowid ?? 0),
          };
        },
        executeForRawResultSync() {
          throw new Error("raw not needed");
        },
        finalizeSync() {},
      };
    },
  };

  database = drizzle(adapter, { schema });
}

function seedAccountsAndCategories() {
  const nowTs = Date.UTC(2026, 11, 1, 9, 0, 0);
  const typeId = sqlite.prepare("SELECT id FROM account_types LIMIT 1").get().id;

  sqlite
    .prepare(
      "INSERT OR IGNORE INTO hex_colors (id, name, hex, is_system, created_at, updated_at) VALUES (?, ?, ?, 1, ?, ?)",
    )
    .run("color_blue", "Blue", "#2563EB", nowTs, nowTs);

  sqlite
    .prepare(
      "INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, sort_order, hide_from_selection, hide_from_reports, pocket_enabled, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?, 0, 0, ?, ?, ?)",
    )
    .run("acc_php", "Cash PHP", typeId, "PHP", 100000, nowTs, 0, 0, nowTs, nowTs);

  sqlite
    .prepare(
      "INSERT INTO categories (id, name, type, icon, hex_colors_id, is_system, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, 'color_blue', 0, 0, ?, ?)",
    )
    .run("cat_food", "Food", "expense", "utensils", nowTs, nowTs);
}

function insertLedgerRow(amountMinorUnits) {
  const nowTs = Date.UTC(2026, 11, 1, 10, 0, 0);
  sqlite
    .prepare(
      `INSERT INTO transactions (
        id, account_id, category_id, type, amount_minor_units, currency_code,
        occurred_at, created_at, updated_at, name
      ) VALUES (?, ?, ?, 'expense', ?, 'PHP', ?, ?, ?, ?)`,
    )
    .run(
      require("node:crypto").randomUUID(),
      "acc_php",
      "cat_food",
      amountMinorUnits,
      nowTs,
      nowTs,
      nowTs,
      "probe",
    );
}

function transactionCount() {
  return sqlite
    .prepare("SELECT COUNT(*) AS count FROM transactions WHERE deleted_at IS NULL")
    .get().count;
}

function buildParseContext() {
  return {
    accounts: [
      {
        id: "acc_php",
        name: "Cash PHP",
        currencyCode: "PHP",
      },
    ],
    categories: [
      {
        id: "cat_food",
        name: "Food",
        type: "expense",
        icon: "utensils",
        hexColorsId: "color_blue",
      },
    ],
    defaultExpenseAccountId: "acc_php",
    defaultIncomeAccountId: "acc_php",
    defaultCurrency: "PHP",
    language: "en",
  };
}

function mountAutoSaveHook(onAutoSave) {
  return createHookHarness(useChatWithKai, [
    buildParseContext(),
    { mode: "auto", onAutoSave },
  ]);
}

beforeEach(() => {
  now = 0;
  timerIdSeq = 0;
  timers.clear();
  connectAndMigrate();
  seedAccountsAndCategories();
  resetChatSession();
  invalidateChatKeywordsCache();
  setCachedChatKeywords({
    categoryKeywordsMap: new Map(),
    accountKeywordsMap: new Map(),
    actionKeywordsMap: new Map([["spent", "expense"]]),
    merchantKeywordsMap: new Map(),
  });
  announceDatabaseReplacement();
});

afterEach(() => {
  sqlite.close();
});

test("KAI-F01: conversation reset before the 180ms send timer blocks Auto-save and assistant publication", () => {
  let autoSaveCalls = 0;
  const hook = mountAutoSaveHook(async (proposal) => {
    autoSaveCalls += 1;
    insertLedgerRow(proposal.amountMinorUnits);
    return "tx-57";
  });

  hook.current.setInputText("Spent 57 on lunch using Cash PHP");
  hook.current.sendMessage();
  assert.equal(hook.current.processing, true);
  assert.equal(getChatSessionSnapshot().messages.length, 1);

  resetChatSession();
  assert.equal(getChatSessionSnapshot().messages.length, 0);

  advanceTimers(200);
  hook.rerender();

  assert.equal(autoSaveCalls, 0);
  assert.equal(transactionCount(), 0);
  assert.equal(getChatSessionSnapshot().messages.length, 0);
  assert.equal(hook.current.processing, false);
});

test("KAI-F01: database replacement before Auto-save cannot write into the replacement ledger", () => {
  let autoSaveCalls = 0;
  const hook = mountAutoSaveHook(async (proposal) => {
    autoSaveCalls += 1;
    insertLedgerRow(proposal.amountMinorUnits);
    return "tx-63";
  });

  hook.current.sendMessage("Spent 63 on lunch using Cash PHP");
  assert.equal(getChatSessionSnapshot().messages.length, 1);

  hook.unmount();
  sqlite.close();
  connectAndMigrate();
  seedAccountsAndCategories();
  announceDatabaseReplacement();

  advanceTimers(200);

  assert.equal(autoSaveCalls, 0);
  assert.equal(transactionCount(), 0);
  assert.equal(getChatSessionSnapshot().messages.length, 0);
});

test("KAI-F01: database replacement during a slow Auto-save callback does not commit to the replacement ledger", async () => {
  let releaseSave;
  const saveStarted = new Promise((resolve) => {
    releaseSave = resolve;
  });

  let autoSaveCalls = 0;
  const hook = mountAutoSaveHook(async (proposal) => {
    autoSaveCalls += 1;
    await saveStarted;
    if (!isChatAutoSaveScopeValid()) {
      return null;
    }
    insertLedgerRow(proposal.amountMinorUnits);
    return "tx-57";
  });

  hook.current.sendMessage("Spent 57 on lunch using Cash PHP");
  advanceTimers(200);

  hook.unmount();
  sqlite.close();
  connectAndMigrate();
  seedAccountsAndCategories();
  announceDatabaseReplacement();

  releaseSave();
  await Promise.resolve();
  await Promise.resolve();

  assert.equal(autoSaveCalls, 1);
  assert.equal(transactionCount(), 0);
  assert.equal(getChatSessionSnapshot().messages.length, 0);
});