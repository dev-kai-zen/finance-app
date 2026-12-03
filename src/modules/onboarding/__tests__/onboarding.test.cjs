const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "../../..");
let sqlite;
let database;
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

const createMock = () => {
  const fn = () => createMock();
  return new Proxy(fn, {
    get: (_target, property) => {
      if (property === Symbol.toPrimitive) return () => "";
      if (property === "create") return (value) => ({ panHandlers: {}, ...(value || {}) });
      if (property === "panHandlers") return {};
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
    request.startsWith("expo") ||
    request.startsWith("@expo") ||
    request.startsWith("react-native")
  ) {
    return createMock();
  }
  if (request === "@/infrastructure/database/client") {
    return { get db() { return database; } };
  }
  if (
    request.endsWith("database-provider") ||
    request.includes("drizzle/migrations")
  ) {
    return {};
  }
  if (request === "@/modules/accounts") {
    return originalLoad.call(
      this,
      path.join(root, "modules/accounts/services/workspace-accounts.service.ts"),
      parent,
      ...rest,
    );
  }
  if (request === "@/modules/categories") {
    return originalLoad.call(
      this,
      path.join(root, "modules/categories/services/prepare-workspace-categories.service.ts"),
      parent,
      ...rest,
    );
  }
  if (request === "@/modules/transactions") {
    return originalLoad.call(
      this,
      path.join(root, "modules/transactions/services/workspace-transactions.service.ts"),
      parent,
      ...rest,
    );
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
const workspace = require("@/modules/onboarding/services/workspace.service");
const accountWorkspace = require("@/modules/accounts");
const { DEFAULT_SEED_CATEGORIES } = require("@/modules/categories/constants/categories.constants");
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
            if (/^\s*(select|pragma|with)\b/i.test(query) || /\breturning\b/i.test(query)) {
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
            const rows = sqlite.prepare(aliasSelectColumns(query)).all(...params);
            return { getAllSync: () => rows.map((row) => Object.values(row)) };
          },
        };
      },
    },
    { schema },
  );
  database.dialect.migrate(migrations, database.session);
}

beforeEach(connect);
afterEach(() => sqlite.close());

test("fresh databases remain pending until the user chooses a path", () => {
  assert.deepEqual(workspace.initializeWorkspaceState(), {
    status: "pending",
    mode: null,
    primaryCurrency: "PHP",
    setupStrategy: null,
  });
});

test("sample loading is coherent, idempotent, and relationally valid", async () => {
  const state = await workspace.loadSampleWorkspace();
  assert.equal(state.mode, "sample");
  assert.equal(state.setupStrategy, null);
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM accounts").get().count, 8);
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM pockets").get().count, 2);
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM transactions").get().count, 31);
  assert.equal(
    sqlite.prepare("SELECT count(*) AS count FROM transactions WHERE deleted_at IS NOT NULL").get().count,
    1,
  );
  assert.deepEqual(sqlite.prepare("PRAGMA foreign_key_check").all(), []);

  await workspace.loadSampleWorkspace();
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM accounts").get().count, 8);
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM transactions").get().count, 31);

  const assetBalances = sqlite.prepare(`
    SELECT accounts.name AS name,
      accounts.opening_balance_minor_units + COALESCE((
        SELECT SUM(amount_minor_units)
        FROM transactions
        WHERE transactions.account_id = accounts.id
          AND transactions.deleted_at IS NULL
      ), 0) AS balance
    FROM accounts
    JOIN account_types ON account_types.id = accounts.account_type_id
    WHERE account_types.account_group = 'asset'
      AND accounts.is_archived = 0
  `).all();
  for (const { name, balance } of assetBalances) {
    assert.ok(balance >= 0, `${name} should not have a negative balance (${balance})`);
  }
});

test("manual setup creates only protected fallbacks and no personal records", async () => {
  await workspace.loadSampleWorkspace();
  const state = await workspace.completeManualSetup();

  assert.equal(state.mode, "personal");
  assert.equal(state.setupStrategy, "manual");
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM accounts").get().count, 0);
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM transactions").get().count, 0);
  assert.equal(
    sqlite.prepare("SELECT count(*) AS count FROM account_types WHERE is_system = 0").get().count,
    0,
  );
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM categories").get().count, 2);
  assert.equal(
    sqlite.prepare("SELECT count(*) AS count FROM categories WHERE is_system = 1").get().count,
    2,
  );
  assert.equal(workspace.initializeWorkspaceState().setupStrategy, "manual");
  assert.deepEqual(sqlite.prepare("PRAGMA foreign_key_check").all(), []);
});

test("recommended setup atomically replaces sample data with real starter data", async () => {
  await workspace.loadSampleWorkspace();
  const state = await workspace.completeRecommendedSetup();

  assert.equal(state.mode, "personal");
  assert.equal(state.setupStrategy, "recommended");
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM accounts").get().count, 4);
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM pockets").get().count, 2);
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM transactions").get().count, 0);
  assert.equal(
    sqlite.prepare("SELECT count(*) AS count FROM account_types WHERE is_system = 0").get().count,
    6,
  );
  assert.equal(
    sqlite.prepare("SELECT count(*) AS count FROM categories").get().count,
    DEFAULT_SEED_CATEGORIES.length,
  );
  assert.equal(
    sqlite.prepare("SELECT count(*) AS count FROM accounts WHERE opening_balance_minor_units = 0").get().count,
    4,
  );
  assert.equal(
    sqlite.prepare(
      "SELECT count(*) AS count FROM accounts JOIN account_types ON account_types.id = accounts.account_type_id WHERE account_types.account_group = 'liability'",
    ).get().count,
    1,
  );
  assert.equal(
    sqlite.prepare("SELECT value FROM settings WHERE key = 'default_expense_account_id'").get().value,
    "recommended:account:cash",
  );
  assert.equal(
    sqlite.prepare("SELECT value FROM settings WHERE key = 'default_income_account_id'").get().value,
    "recommended:account:bank",
  );
  assert.deepEqual(
    sqlite.prepare("SELECT name FROM accounts ORDER BY name").all().map(({ name }) => name),
    [
      "BDO",
      "GCASH",
      "Payroll Account",
      "Wallet",
    ],
  );
  assert.deepEqual(
    sqlite
      .prepare(
        "SELECT name FROM pockets WHERE account_id = 'recommended:account:bank' ORDER BY sort_order",
      )
      .all()
      .map(({ name }) => name),
    ["Bills", "Savings"],
  );
  assert.deepEqual(
    sqlite
      .prepare(
        "SELECT name FROM account_types WHERE account_group = 'liability' AND is_system = 0 ORDER BY name",
      )
      .all()
      .map(({ name }) => name),
    ["Credits", "Loans"],
  );
  assert.deepEqual(sqlite.prepare("PRAGMA foreign_key_check").all(), []);
});

test("existing account data is adopted as a personal workspace", () => {
  accountWorkspace.createInitialAccount(
    { name: "Existing account", openingAmount: "10", template: "cash" },
    database,
  );
  const state = workspace.initializeWorkspaceState();
  assert.equal(state.mode, "personal");
  assert.equal(state.setupStrategy, null);
  assert.equal(
    sqlite.prepare("SELECT value FROM settings WHERE key = 'workspace.mode'").get().value,
    "personal",
  );
});

test("each recommended account template links to its matching account type", () => {
  const expectedNames = {
    cash: "Cash",
    bank: "Bank Account",
    ewallet: "E-Wallet",
    savings: "Savings",
  };

  for (const template of Object.keys(expectedNames)) {
    accountWorkspace.createInitialAccount(
      { name: template, openingAmount: "0", template },
      database,
    );
  }

  const rows = sqlite.prepare(
    "SELECT accounts.name AS account_name, account_types.name AS type_name FROM accounts JOIN account_types ON account_types.id = accounts.account_type_id",
  ).all();
  const typeNameByAccount = Object.fromEntries(
    rows.map((row) => [row.account_name, row.type_name]),
  );

  assert.deepEqual(typeNameByAccount, expectedNames);
  assert.equal(
    sqlite.prepare("SELECT count(*) AS count FROM account_types WHERE is_system = 0").get().count,
    4,
  );
  assert.deepEqual(sqlite.prepare("PRAGMA foreign_key_check").all(), []);
});

test("guided setup creates one account, all category presets, and simple preferences", async () => {
  const state = await workspace.completeGuidedSetup({
    currencyCode: "USD",
    account: { name: "Wallet", openingAmount: "100", template: "cash" },
  });

  assert.equal(state.mode, "personal");
  assert.equal(state.setupStrategy, "guided");
  assert.equal(state.primaryCurrency, "USD");
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM accounts").get().count, 1);
  assert.equal(
    sqlite.prepare("SELECT currency_code FROM accounts LIMIT 1").get().currency_code,
    "USD",
  );
  assert.equal(
    sqlite.prepare("SELECT value FROM settings WHERE key = 'workspace.setupStrategy'").get().value,
    "guided",
  );
  assert.equal(
    sqlite.prepare("SELECT value FROM settings WHERE key = 'form.transactionName'").get().value,
    "false",
  );
  assert.equal(
    sqlite.prepare("SELECT value FROM settings WHERE key = 'experience.home'").get().value,
    "simple",
  );
  assert.equal(
    sqlite.prepare("SELECT count(*) AS count FROM categories").get().count,
    DEFAULT_SEED_CATEGORIES.length,
  );
  assert.deepEqual(sqlite.prepare("PRAGMA foreign_key_check").all(), []);
});

test("missing form field defaults to enabled for non-guided workspaces", async () => {
  const experience = require("@/modules/settings/services/experience-preferences.service");
  await workspace.completeRecommendedSetup();
  assert.equal(experience.isTransactionFormFieldEnabled("note"), true);
});

test("guided setup saves user nickname when provided", async () => {
  await workspace.completeGuidedSetup({
    currencyCode: "PHP",
    account: { name: "Cash", openingAmount: "50", template: "cash" },
    nickname: "Alex",
  });

  const row = sqlite.prepare("SELECT value FROM settings WHERE key = 'user_nickname'").get();
  assert.equal(row.value, "Alex");
});

test("canImportWorkspaceData returns true in pending onboarding", () => {
  const { canImportWorkspaceData } = require("@/modules/onboarding/services/is-personal-workspace.service");
  assert.equal(canImportWorkspaceData(), true);
});

test("guided setup with import strategy finalizes categories and settings and preserves setupStrategy='import' on reload (P1-16)", async () => {
  await workspace.completeGuidedSetup({
    currencyCode: "USD",
    accountStrategy: "import",
    nickname: "Sam",
  });

  assert.equal(
    sqlite.prepare("SELECT value FROM settings WHERE key = 'onboarding.status'").get().value,
    "completed",
  );
  assert.equal(
    sqlite.prepare("SELECT value FROM settings WHERE key = 'workspace.setupStrategy'").get().value,
    "import",
  );
  assert.equal(
    sqlite.prepare("SELECT value FROM settings WHERE key = 'user_nickname'").get().value,
    "Sam",
  );
  assert.equal(
    sqlite.prepare("SELECT count(*) AS count FROM categories").get().count,
    DEFAULT_SEED_CATEGORIES.length,
  );

  // Reloading workspace state from DB preserves setupStrategy: "import" and primaryCurrency: "USD"
  const reloaded = workspace.initializeWorkspaceState();
  assert.deepEqual(reloaded, {
    status: "completed",
    mode: "personal",
    primaryCurrency: "USD",
    setupStrategy: "import",
  });
});

test("mid-onboarding account import (P1-16): app restart before Finish Setup keeps status='pending' instead of skipping category/nickname/currency seeding", () => {
  // User is in Guided Setup (picked USD) and imported an account on the import step
  workspace.markOnboardingPendingInContext(database, "USD");
  accountWorkspace.createInitialAccount(
    { name: "Imported USD Account", openingAmount: "500", template: "cash" },
    database,
    new Date(),
    "USD",
  );

  // Simulating app kill & relaunch before tapping Finish Setup:
  // initializeWorkspaceState() must stay "pending" with "USD", NOT auto-complete!
  const stateAfterKill = workspace.initializeWorkspaceState();
  assert.deepEqual(stateAfterKill, {
    status: "pending",
    mode: null,
    primaryCurrency: "USD",
    setupStrategy: null,
  });
});


test("P3-01: setup failure after category seeding restores the entire sample workspace", async () => {
  await workspace.loadSampleWorkspace();
  const tables = ["categories", "accounts", "transactions", "settings"];
  const snapshot = () => tables.map((table) => sqlite.prepare('SELECT * FROM "' + table + '" ORDER BY rowid').all());
  const before = snapshot();
  sqlite.exec("CREATE TRIGGER fail_setup BEFORE INSERT ON accounts BEGIN SELECT RAISE(ABORT, 'setup failed'); END;");

  await assert.rejects(workspace.completeRecommendedSetup(), /setup failed/);
  assert.deepEqual(snapshot(), before);
  assert.equal(workspace.initializeWorkspaceState().mode, "sample");

  sqlite.exec("DROP TRIGGER fail_setup");
  assert.equal((await workspace.completeRecommendedSetup()).mode, "personal");
});

test("ONB-F01: pre-commit failure rolls back guided setup completely and retry creates one account", async () => {
  const {
    getActiveCurrencyFormattingPreferences,
    setActiveCurrencyFormattingPreferences,
    DEFAULT_CURRENCY_PREFERENCES,
  } = require("@/utils/currency");
  setActiveCurrencyFormattingPreferences(DEFAULT_CURRENCY_PREFERENCES, "en-PH");

  sqlite.exec(
    "CREATE TRIGGER fail_guided_account BEFORE INSERT ON accounts BEGIN SELECT RAISE(ABORT, 'pre-commit failure'); END;",
  );

  await assert.rejects(
    workspace.completeGuidedSetup({
      currencyCode: "USD",
      account: { name: "Audit wallet", template: "cash", openingAmount: "12.34" },
    }),
    /pre-commit failure/,
  );

  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM accounts").get().count, 0);
  assert.equal(workspace.initializeWorkspaceState().status, "pending");
  assert.equal(getActiveCurrencyFormattingPreferences().defaultCurrency, "PHP");

  sqlite.exec("DROP TRIGGER fail_guided_account");

  const state = await workspace.completeGuidedSetup({
    currencyCode: "USD",
    account: { name: "Audit wallet", template: "cash", openingAmount: "12.34" },
  });

  assert.deepEqual(state, {
    status: "completed",
    mode: "personal",
    primaryCurrency: "USD",
    setupStrategy: "guided",
  });
  const rows = sqlite
    .prepare("SELECT id, name, currency_code, opening_balance_minor_units FROM accounts")
    .all();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].currency_code, "USD");
  assert.equal(rows[0].opening_balance_minor_units, 1234);
  assert.equal(
    sqlite.prepare("SELECT value FROM settings WHERE key = 'default_expense_account_id'").get().value,
    rows[0].id,
  );
  assert.equal(
    sqlite.prepare("SELECT value FROM settings WHERE key = 'default_income_account_id'").get().value,
    rows[0].id,
  );
  assert.equal(getActiveCurrencyFormattingPreferences().defaultCurrency, "USD");
  assert.deepEqual(sqlite.prepare("PRAGMA foreign_key_check").all(), []);
});

test("ONB-F01: guided setup commits currency once without a second transaction, isolates listener errors, and retry does not duplicate accounts", async () => {
  const { subscribeToCurrencyPreferences } = require("@/modules/currencies");
  const {
    getActiveCurrencyFormattingPreferences,
    setActiveCurrencyFormattingPreferences,
    DEFAULT_CURRENCY_PREFERENCES,
  } = require("@/utils/currency");
  setActiveCurrencyFormattingPreferences(DEFAULT_CURRENCY_PREFERENCES, "en-PH");

  // Probe B fault: abort if a redundant second currency settings write runs after onboarding completes.
  sqlite.exec(`
    CREATE TRIGGER fail_second_currency_write
    BEFORE INSERT ON settings
    WHEN NEW.key = 'currency_display_symbol'
      AND EXISTS (SELECT 1 FROM settings WHERE key = 'onboarding.status' AND value = 'completed')
    BEGIN
      SELECT RAISE(ABORT, 'redundant post-commit currency write');
    END;
  `);

  const observedCurrencies = [];
  const unsubscribeThrowing = subscribeToCurrencyPreferences(() => {
    throw new Error("simulated post-commit subscriber failure");
  });
  const unsubscribeHealthy = subscribeToCurrencyPreferences((prefs) => {
    observedCurrencies.push(prefs.defaultCurrency);
  });

  try {
    const draft = {
      currencyCode: "USD",
      account: { name: "Audit wallet", template: "cash", openingAmount: "12.34" },
    };

    const first = await workspace.completeGuidedSetup(draft);
    assert.deepEqual(first, {
      status: "completed",
      mode: "personal",
      primaryCurrency: "USD",
      setupStrategy: "guided",
    });

    const rowsAfterFirst = sqlite
      .prepare("SELECT id, currency_code, opening_balance_minor_units FROM accounts")
      .all();
    assert.equal(rowsAfterFirst.length, 1);
    assert.equal(rowsAfterFirst[0].currency_code, "USD");
    assert.equal(rowsAfterFirst[0].opening_balance_minor_units, 1234);
    assert.deepEqual(observedCurrencies, ["USD"]);
    assert.equal(getActiveCurrencyFormattingPreferences().defaultCurrency, "USD");

    const second = await workspace.completeGuidedSetup(draft);
    assert.deepEqual(second, first);

    const rowsAfterRetry = sqlite
      .prepare("SELECT id, currency_code, opening_balance_minor_units FROM accounts")
      .all();
    assert.equal(rowsAfterRetry.length, 1);
    assert.equal(rowsAfterRetry[0].id, rowsAfterFirst[0].id);
    assert.equal(rowsAfterRetry[0].opening_balance_minor_units, 1234);
    assert.equal(
      sqlite.prepare("SELECT value FROM settings WHERE key = 'default_expense_account_id'").get().value,
      rowsAfterFirst[0].id,
    );
    assert.equal(
      sqlite.prepare("SELECT value FROM settings WHERE key = 'default_income_account_id'").get().value,
      rowsAfterFirst[0].id,
    );
    assert.deepEqual(sqlite.prepare("PRAGMA foreign_key_check").all(), []);
  } finally {
    unsubscribeThrowing();
    unsubscribeHealthy();
  }
});

test("ONB-F01: repeated setup completion stays idempotent across recommended, manual, import, and sample conversion", async () => {
  // 1. Sample -> guided recommended + repeat call
  await workspace.loadSampleWorkspace();
  const recFirst = await workspace.completeGuidedSetup({
    currencyCode: "USD",
    accountStrategy: "recommended",
  });
  const recSecond = await workspace.completeGuidedSetup({
    currencyCode: "USD",
    accountStrategy: "recommended",
  });
  assert.deepEqual(recSecond, recFirst);
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM accounts").get().count, 4);
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM pockets").get().count, 2);
  assert.equal(
    sqlite.prepare("SELECT value FROM settings WHERE key = 'default_expense_account_id'").get().value,
    "recommended:account:cash",
  );
  assert.equal(
    sqlite.prepare("SELECT value FROM settings WHERE key = 'default_income_account_id'").get().value,
    "recommended:account:bank",
  );
  assert.deepEqual(sqlite.prepare("PRAGMA foreign_key_check").all(), []);

  // 2. Sample -> guided manual + repeat call
  sqlite.close();
  connect();
  await workspace.loadSampleWorkspace();
  const manualFirst = await workspace.completeGuidedSetup({
    currencyCode: "PHP",
    accountStrategy: "manual",
  });
  const manualSecond = await workspace.completeGuidedSetup({
    currencyCode: "PHP",
    accountStrategy: "manual",
  });
  assert.deepEqual(manualSecond, manualFirst);
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM accounts").get().count, 0);
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM categories").get().count, 2);

  // 3. Guided import + repeat call preserves imported account and defaults
  sqlite.close();
  connect();
  workspace.markOnboardingPendingInContext(database, "USD");
  const importedId = accountWorkspace.createInitialAccount(
    { name: "Imported Wallet", openingAmount: "25.50", template: "cash" },
    database,
    new Date(),
    "USD",
  );
  const importFirst = await workspace.completeGuidedSetup({
    currencyCode: "USD",
    accountStrategy: "import",
  });
  const importSecond = await workspace.completeGuidedSetup({
    currencyCode: "USD",
    accountStrategy: "import",
  });
  assert.deepEqual(importSecond, importFirst);
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM accounts").get().count, 1);
  assert.equal(
    sqlite.prepare("SELECT value FROM settings WHERE key = 'default_expense_account_id'").get().value,
    importedId,
  );
  assert.equal(
    sqlite.prepare("SELECT value FROM settings WHERE key = 'default_income_account_id'").get().value,
    importedId,
  );

  // 4. Direct completeRecommendedSetup / completeManualSetup repeat calls
  sqlite.close();
  connect();
  await workspace.loadSampleWorkspace();
  await workspace.completeRecommendedSetup();
  const directRecRepeat = await workspace.completeRecommendedSetup();
  assert.equal(directRecRepeat.mode, "personal");
  assert.equal(directRecRepeat.setupStrategy, "recommended");
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM accounts").get().count, 4);
});
