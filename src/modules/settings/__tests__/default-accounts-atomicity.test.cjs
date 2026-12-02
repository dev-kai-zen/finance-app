const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

global.__DEV__ = true;

const root = path.resolve(__dirname, "../../..");
let sqlite;
let database;
let syncCalls = [];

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
    request === "react-native" ||
    request === "expo" ||
    request === "expo-sqlite" ||
    request === "expo-router" ||
    request === "expo-constants" ||
    request === "expo-modules-core" ||
    request === "@expo/ui" ||
    request === "lucide-react-native"
  ) {
    return createMock();
  }
  if (request === "@/infrastructure/database/client") {
    return {
      get db() {
        return database;
      },
      openDatabase: () => database,
      closeDatabase: () => {},
    };
  }
  if (request === "@/infrastructure/sync") {
    return {
      queueDebouncedQuickSync: (keys) => {
        syncCalls.push(keys);
      },
    };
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
const {
  announceDatabaseReplacement,
} = require("@/infrastructure/database/database-replacement");
const {
  DEFAULT_ACCOUNT_SETTINGS_KEYS,
} = require("@/modules/settings/constants/settings.constants");
const {
  getDefaultAccounts,
  setDefaultExpenseAccount,
  setDefaultIncomeAccount,
  subscribeToDefaultAccounts,
} = require("@/modules/settings/services/default-accounts.service");
const {
  resolveAccountLocation,
} = require("@/modules/accounts/services/resolve-account-location.service");

const journal = require(path.join(root, "../drizzle/meta/_journal.json"));
const migrations = journal.entries.map((entry) => ({
  sql: fs
    .readFileSync(path.join(root, "../drizzle", `${entry.tag}.sql`), "utf8")
    .split("--> statement-breakpoint"),
  folderMillis: entry.when,
  hash: "",
  bps: true,
}));

function aliasSelectColumns(query) {
  const selectMatch = /^\s*select\s+/i.exec(query);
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
      prepareSync(query) {
        return {
          executeSync(params) {
            const statement = sqlite.prepare(query);
            if (
              /^\s*(select|pragma|with)\b/i.test(query) ||
              /\breturning\b/i.test(query)
            ) {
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
            const rows = sqlite
              .prepare(aliasSelectColumns(query))
              .all(...params);
            return {
              getAllSync: () => rows.map((row) => Object.values(row)),
              getFirstSync: () => (rows[0] ? Object.values(rows[0]) : null),
            };
          },
        };
      },
    },
    { schema },
  );
  database.dialect.migrate(migrations, database.session);
}

function readRawSetting(key) {
  return (
    sqlite.prepare("SELECT value FROM settings WHERE key = ?").get(key)
      ?.value ?? null
  );
}

function failOnInsertKey(key) {
  sqlite.exec(
    `CREATE TEMP TRIGGER set_f02_fail_insert BEFORE INSERT ON settings WHEN NEW.key = '${key}' BEGIN SELECT RAISE(ABORT, 'injected insert failure'); END;`,
  );
}

function failOnDeleteKey(key) {
  sqlite.exec(
    `CREATE TEMP TRIGGER set_f02_fail_delete BEFORE DELETE ON settings WHEN OLD.key = '${key}' BEGIN SELECT RAISE(ABORT, 'injected delete failure'); END;`,
  );
}

function clearTriggers() {
  sqlite.exec("DROP TRIGGER IF EXISTS set_f02_fail_insert;");
  sqlite.exec("DROP TRIGGER IF EXISTS set_f02_fail_delete;");
}

beforeEach(() => {
  syncCalls = [];
  connect();
  announceDatabaseReplacement();
});

afterEach(() => {
  sqlite.close();
});

test("SET-F02: injected second-upsert failure rolls back both expense default keys, cache, listeners, and sync", () => {
  setDefaultExpenseAccount("account-old", "pocket-old");
  const primed = getDefaultAccounts();
  assert.equal(primed.defaultExpenseAccountId, "account-old");
  assert.equal(primed.defaultExpensePocketId, "pocket-old");

  syncCalls = [];
  let notified = 0;
  const unsubscribe = subscribeToDefaultAccounts(() => {
    notified += 1;
  });

  failOnInsertKey(DEFAULT_ACCOUNT_SETTINGS_KEYS.defaultExpensePocketId);
  try {
    assert.throws(
      () => setDefaultExpenseAccount("account-new", "pocket-new"),
      /injected insert failure/,
    );
  } finally {
    clearTriggers();
    unsubscribe();
  }

  assert.equal(
    readRawSetting(DEFAULT_ACCOUNT_SETTINGS_KEYS.defaultExpenseAccountId),
    "account-old",
  );
  assert.equal(
    readRawSetting(DEFAULT_ACCOUNT_SETTINGS_KEYS.defaultExpensePocketId),
    "pocket-old",
  );
  assert.equal(getDefaultAccounts().defaultExpenseAccountId, "account-old");
  assert.equal(getDefaultAccounts().defaultExpensePocketId, "pocket-old");
  assert.equal(
    getDefaultAccounts(database).defaultExpenseAccountId,
    "account-old",
  );
  assert.equal(
    getDefaultAccounts(database).defaultExpensePocketId,
    "pocket-old",
  );
  assert.equal(notified, 0);
  assert.equal(syncCalls.length, 0);
});

test("SET-F02: injected second-upsert failure rolls back both income default keys, cache, listeners, and sync", () => {
  setDefaultIncomeAccount("income-old", "income-pocket-old");
  assert.equal(getDefaultAccounts().defaultIncomeAccountId, "income-old");

  syncCalls = [];
  let notified = 0;
  const unsubscribe = subscribeToDefaultAccounts(() => {
    notified += 1;
  });

  failOnInsertKey(DEFAULT_ACCOUNT_SETTINGS_KEYS.defaultIncomePocketId);
  try {
    assert.throws(
      () => setDefaultIncomeAccount("income-new", "income-pocket-new"),
      /injected insert failure/,
    );
  } finally {
    clearTriggers();
    unsubscribe();
  }

  assert.equal(
    readRawSetting(DEFAULT_ACCOUNT_SETTINGS_KEYS.defaultIncomeAccountId),
    "income-old",
  );
  assert.equal(
    readRawSetting(DEFAULT_ACCOUNT_SETTINGS_KEYS.defaultIncomePocketId),
    "income-pocket-old",
  );
  assert.equal(getDefaultAccounts().defaultIncomeAccountId, "income-old");
  assert.equal(getDefaultAccounts().defaultIncomePocketId, "income-pocket-old");
  assert.equal(notified, 0);
  assert.equal(syncCalls.length, 0);
});

test("SET-F02: injected second-delete failure when clearing to None rolls back both expense and income defaults", () => {
  setDefaultExpenseAccount("exp-old", "exp-pocket-old");
  setDefaultIncomeAccount("inc-old", "inc-pocket-old");
  getDefaultAccounts();

  // Expense None rollback
  syncCalls = [];
  let notified = 0;
  let unsubscribe = subscribeToDefaultAccounts(() => {
    notified += 1;
  });
  failOnDeleteKey(DEFAULT_ACCOUNT_SETTINGS_KEYS.defaultExpensePocketId);
  try {
    assert.throws(
      () => setDefaultExpenseAccount(null, null),
      /injected delete failure/,
    );
  } finally {
    clearTriggers();
    unsubscribe();
  }

  assert.equal(
    readRawSetting(DEFAULT_ACCOUNT_SETTINGS_KEYS.defaultExpenseAccountId),
    "exp-old",
  );
  assert.equal(
    readRawSetting(DEFAULT_ACCOUNT_SETTINGS_KEYS.defaultExpensePocketId),
    "exp-pocket-old",
  );
  assert.equal(getDefaultAccounts().defaultExpenseAccountId, "exp-old");
  assert.equal(getDefaultAccounts().defaultExpensePocketId, "exp-pocket-old");
  assert.equal(notified, 0);
  assert.equal(syncCalls.length, 0);

  // Income None rollback
  unsubscribe = subscribeToDefaultAccounts(() => {
    notified += 1;
  });
  failOnDeleteKey(DEFAULT_ACCOUNT_SETTINGS_KEYS.defaultIncomePocketId);
  try {
    assert.throws(
      () => setDefaultIncomeAccount(null, null),
      /injected delete failure/,
    );
  } finally {
    clearTriggers();
    unsubscribe();
  }

  assert.equal(
    readRawSetting(DEFAULT_ACCOUNT_SETTINGS_KEYS.defaultIncomeAccountId),
    "inc-old",
  );
  assert.equal(
    readRawSetting(DEFAULT_ACCOUNT_SETTINGS_KEYS.defaultIncomePocketId),
    "inc-pocket-old",
  );
  assert.equal(getDefaultAccounts().defaultIncomeAccountId, "inc-old");
  assert.equal(getDefaultAccounts().defaultIncomePocketId, "inc-pocket-old");
  assert.equal(notified, 0);
  assert.equal(syncCalls.length, 0);
});

test("SET-F02: switching from pocket to parent-only account rolls back when pocket delete fails", () => {
  setDefaultExpenseAccount("account-old", "pocket-old");
  getDefaultAccounts();

  syncCalls = [];
  let notified = 0;
  const unsubscribe = subscribeToDefaultAccounts(() => {
    notified += 1;
  });

  failOnDeleteKey(DEFAULT_ACCOUNT_SETTINGS_KEYS.defaultExpensePocketId);
  try {
    assert.throws(
      () => setDefaultExpenseAccount("account-new", null),
      /injected delete failure/,
    );
  } finally {
    clearTriggers();
    unsubscribe();
  }

  assert.equal(
    readRawSetting(DEFAULT_ACCOUNT_SETTINGS_KEYS.defaultExpenseAccountId),
    "account-old",
  );
  assert.equal(
    readRawSetting(DEFAULT_ACCOUNT_SETTINGS_KEYS.defaultExpensePocketId),
    "pocket-old",
  );
  assert.equal(getDefaultAccounts().defaultExpenseAccountId, "account-old");
  assert.equal(getDefaultAccounts().defaultExpensePocketId, "pocket-old");
  assert.equal(notified, 0);
  assert.equal(syncCalls.length, 0);
});

test("SET-F02: preserves caller-owned transaction support for commit and outer rollback", () => {
  setDefaultExpenseAccount("account-initial", "pocket-initial");

  // Caller-owned transaction commit works without nested transaction error
  database.transaction((tx) => {
    setDefaultExpenseAccount("account-tx", "pocket-tx", tx);
  });
  assert.equal(getDefaultAccounts().defaultExpenseAccountId, "account-tx");
  assert.equal(getDefaultAccounts().defaultExpensePocketId, "pocket-tx");

  // Caller-owned transaction rollback reverts both keys in SQLite
  assert.throws(() => {
    database.transaction((tx) => {
      setDefaultExpenseAccount("account-aborted", "pocket-aborted", tx);
      throw new Error("outer transaction aborted");
    });
  }, /outer transaction aborted/);

  assert.equal(
    readRawSetting(DEFAULT_ACCOUNT_SETTINGS_KEYS.defaultExpenseAccountId),
    "account-tx",
  );
  assert.equal(
    readRawSetting(DEFAULT_ACCOUNT_SETTINGS_KEYS.defaultExpensePocketId),
    "pocket-tx",
  );
  assert.equal(getDefaultAccounts().defaultExpenseAccountId, "account-tx");
  assert.equal(getDefaultAccounts().defaultExpensePocketId, "pocket-tx");
});

test("SET-F02: normal selection, None, archived/missing pocket fallback, and ledger balance invariance", () => {
  const now = Date.UTC(2026, 11, 2);
  const assetTypeId = sqlite
    .prepare("SELECT id FROM account_types WHERE account_group = 'asset' LIMIT 1")
    .get().id;

  // Independent fixture: Asset A opens at 10,000 minor units (with Pocket P), Asset B opens at 5,000 minor units
  sqlite
    .prepare(
      "INSERT INTO accounts (id, account_type_id, name, currency_code, opening_balance_minor_units, opening_balance_at, starting_balance_locked, hide_from_selection, hide_from_reports, pocket_enabled, is_archived, sort_order, created_at, updated_at) VALUES (?, ?, ?, 'PHP', ?, ?, 0, 0, 0, 1, 0, 0, ?, ?)",
    )
    .run("asset-a", assetTypeId, "Asset A", 10000, now, now, now);
  sqlite
    .prepare(
      "INSERT INTO pockets (id, account_id, name, is_archived, sort_order, created_at, updated_at) VALUES (?, ?, ?, 0, 0, ?, ?)",
    )
    .run("pocket-p", "asset-a", "Pocket P", now, now);
  sqlite
    .prepare(
      "INSERT INTO accounts (id, account_type_id, name, currency_code, opening_balance_minor_units, opening_balance_at, starting_balance_locked, hide_from_selection, hide_from_reports, pocket_enabled, is_archived, sort_order, created_at, updated_at) VALUES (?, ?, ?, 'PHP', ?, ?, 0, 0, 0, 0, 0, 1, ?, ?)",
    )
    .run("asset-b", assetTypeId, "Asset B", 5000, now, now, now);

  syncCalls = [];
  let notified = 0;
  const unsubscribe = subscribeToDefaultAccounts(() => {
    notified += 1;
  });

  setDefaultExpenseAccount("asset-a", "pocket-p");
  setDefaultIncomeAccount("asset-b", null);
  unsubscribe();

  assert.equal(notified, 2);
  assert.equal(syncCalls.length, 2);

  // Zero ledger rows created; combined account opening balances stay 15,000 (pocket not double-counted)
  assert.equal(
    sqlite.prepare("SELECT count(*) AS count FROM transactions").get().count,
    0,
  );
  assert.equal(
    sqlite
      .prepare("SELECT sum(opening_balance_minor_units) AS total FROM accounts")
      .get().total,
    15000,
  );

  // Resolved locations match saved defaults
  const expenseLoc = resolveAccountLocation(
    getDefaultAccounts().defaultExpenseAccountId,
    getDefaultAccounts().defaultExpensePocketId,
  );
  assert.equal(expenseLoc?.account.id, "asset-a");
  assert.equal(expenseLoc?.pocket?.id, "pocket-p");

  const incomeLoc = resolveAccountLocation(
    getDefaultAccounts().defaultIncomeAccountId,
    getDefaultAccounts().defaultIncomePocketId,
  );
  assert.equal(incomeLoc?.account.id, "asset-b");
  assert.equal(incomeLoc?.pocket, null);

  // Archived pocket falls back to parent account
  sqlite.prepare("UPDATE pockets SET is_archived = 1 WHERE id = ?").run("pocket-p");
  const archivedPocketLoc = resolveAccountLocation(
    getDefaultAccounts().defaultExpenseAccountId,
    getDefaultAccounts().defaultExpensePocketId,
  );
  assert.equal(archivedPocketLoc?.account.id, "asset-a");
  assert.equal(archivedPocketLoc?.pocket, null);

  // Missing pocket falls back to parent account
  sqlite.prepare("DELETE FROM pockets WHERE id = ?").run("pocket-p");
  const missingPocketLoc = resolveAccountLocation(
    getDefaultAccounts().defaultExpenseAccountId,
    getDefaultAccounts().defaultExpensePocketId,
  );
  assert.equal(missingPocketLoc?.account.id, "asset-a");
  assert.equal(missingPocketLoc?.pocket, null);

  // Clearing to None succeeds cleanly
  setDefaultExpenseAccount(null, null);
  assert.equal(getDefaultAccounts().defaultExpenseAccountId, null);
  assert.equal(getDefaultAccounts().defaultExpensePocketId, null);
  assert.equal(
    resolveAccountLocation(
      getDefaultAccounts().defaultExpenseAccountId,
      getDefaultAccounts().defaultExpensePocketId,
    ),
    null,
  );
});
