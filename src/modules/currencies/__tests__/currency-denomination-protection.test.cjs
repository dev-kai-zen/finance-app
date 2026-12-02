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
    request.startsWith("react-native") ||
    request === "lucide-react-native"
  ) {
    return createMock();
  }
  if (request.endsWith("database-provider") || request.endsWith("drizzle/migrations")) {
    return { DatabaseProvider: () => null, default: {} };
  }
  if (request === "@/infrastructure/database/client") {
    return {
      get db() {
        return database;
      },
    };
  }
  if (
    request === "@/infrastructure/sync" ||
    request.startsWith("@/infrastructure/sync/")
  ) {
    return {
      queueDebouncedQuickSync() {},
    };
  }
  if (request === "@/infrastructure/telemetry") {
    return {
      logTelemetryEvent() {},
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
const { seedCurrenciesIfEmpty } = require("@/modules/currencies/services/seed-currencies.service");
const { createCurrency } = require("@/modules/currencies/services/create-currency.service");
const { updateCurrency } = require("@/modules/currencies/services/update-currency.service");
const { deleteCurrency } = require("@/modules/currencies/services/delete-currency.service");
const { listCurrenciesWithUsage } = require("@/modules/currencies/services/list-currencies-with-usage.service");
const {
  getCurrencyUsageReasons,
  isCurrencyReferencedInLedger,
} = require("@/modules/currencies/services/currency-usage.service");
const { saveDefaultCurrencyCode } = require("@/modules/currencies/services/currency-preferences.service");
const { getCurrencyByCode } = require("@/modules/currencies/repositories/currencies.repository");
const { formatCurrencyUsageMessage } = require("@/modules/currencies/utils/format-currency-usage-message");
const { saveCategoryBudget } = require("@/modules/budgets");
const {
  CURRENCY_SYMBOLS,
  formatCurrency,
  getCurrencyMinorUnitExponent,
  getCurrencySymbol,
  setActiveCurrencyFormattingPreferences,
} = require("@/utils/currency");
const {
  refreshActiveCurrencyCatalog,
} = require("@/modules/currencies/services/currency-catalog.service");
const { en } = require("@/infrastructure/localization/translations/en");
const { fil } = require("@/infrastructure/localization/translations/fil");
const { es } = require("@/infrastructure/localization/translations/es");

const journal = JSON.parse(
  fs.readFileSync(path.join(root, "../drizzle/meta/_journal.json"), "utf8"),
);
const migrations = journal.entries.map((entry) => ({
  sql: fs
    .readFileSync(path.join(root, "../drizzle", `${entry.tag}.sql`), "utf8")
    .split("--> statement-breakpoint"),
  folderMillis: entry.when,
  hash: "",
  bps: true,
}));

function aliasSelectColumns(query) {
  const selectMatch = /^\s*select\s+(distinct\s+)?/i.exec(query);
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
      execSync(query) {
        sqlite.exec(query);
      },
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
            return { getAllSync: () => rows.map((row) => Object.values(row)) };
          },
        };
      },
    },
    { schema },
  );
  database.dialect.migrate(migrations, database.session);
  setActiveCurrencyFormattingPreferences({
    defaultCurrency: "PHP",
    displayCurrency: true,
    colorAmounts: true,
    negativeFormat: "minus",
    decimalFormat: "comma-dot",
  });
  seedCurrenciesIfEmpty(database);
  saveDefaultCurrencyCode("PHP", database);
}

function insertExpenseCategory(id = "cat-exp-1") {
  const now = Date.UTC(2026, 11, 2);
  sqlite
    .prepare(
      `INSERT INTO categories (id, name, type, sort_order, is_system, created_at, updated_at)
       VALUES (?, ?, 'expense', 0, 0, ?, ?)`,
    )
    .run(id, `Category ${id}`, now, now);
  return id;
}

function insertAccount(id, currencyCode, isArchived = 0) {
  const now = Date.UTC(2026, 11, 2);
  const typeId = sqlite.prepare("SELECT id FROM account_types LIMIT 1").get().id;
  sqlite
    .prepare(
      `INSERT INTO accounts (id, account_type_id, name, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, created_at, updated_at)
       VALUES (?, ?, ?, ?, 0, ?, ?, ?, ?)`,
    )
    .run(id, typeId, `Account ${id}`, currencyCode, now, isArchived, now, now);
  return id;
}

beforeEach(connect);
afterEach(() => sqlite.close());

test("CUR-F01: category budget and monthly targets lock currency even after default currency switches away", () => {
  const categoryId = insertExpenseCategory("cat-usd-budget");

  saveDefaultCurrencyCode("USD", database);
  saveCategoryBudget(
    {
      categoryId,
      amountMinorUnits: 12345,
      frequency: "custom_monthly",
      startDate: new Date(Date.UTC(2026, 11, 1)),
      monthlyTargets: [{ year: 2026, month: 12, amountMinorUnits: 20000 }],
    },
    database,
  );
  saveDefaultCurrencyCode("PHP", database);

  assert.equal(isCurrencyReferencedInLedger("USD", database), true);
  const reasons = getCurrencyUsageReasons("USD", database);
  assert.ok(
    reasons.some((r) => r.kind === "budgets" && r.count === 1),
    "Usage reasons must report the USD budget",
  );

  const usdItem = listCurrenciesWithUsage(database).find((c) => c.code === "USD");
  assert.equal(usdItem.isUsed, true);
  assert.equal(usdItem.isLocked, true);

  assert.throws(() => {
    updateCurrency({ code: "USD", minorUnitExponent: 3 }, database);
  }, /cannot be changed/i);
  assert.throws(() => {
    deleteCurrency("USD", database);
  }, /cannot be deleted/i);

  assert.equal(getCurrencyByCode("USD", database).minorUnitExponent, 2);
  assert.equal(getCurrencyMinorUnitExponent("USD"), 2);
  assert.equal(formatCurrency(12345, "USD"), "$123.45");
  assert.equal(formatCurrency(20000, "USD"), "$200.00");

  // Disabling the budget must still protect its denomination.
  sqlite
    .prepare("UPDATE category_budgets SET is_enabled = 0 WHERE category_id = ?")
    .run(categoryId);
  assert.equal(isCurrencyReferencedInLedger("USD", database), true);
  assert.throws(() => {
    updateCurrency({ code: "USD", minorUnitExponent: 0 }, database);
  }, /cannot be changed/i);
});

test("CUR-F01: unlinked and archived subscriptions protect custom currency from edit and deletion", () => {
  const now = Date.UTC(2026, 11, 2);
  createCurrency(
    { code: "XTS", name: "Test Currency", symbol: "T$", minorUnitExponent: 2 },
    database,
  );

  sqlite
    .prepare(
      `INSERT INTO subscriptions (id, name, status, amount_minor_units, currency_code, billing_cycle, billing_cycle_interval, first_billing_date, next_renewal_date, account_id, created_at, updated_at, archived_at)
       VALUES (?, ?, 'active', ?, ?, 'monthly', 1, ?, ?, NULL, ?, ?, NULL)`,
    )
    .run("sub-xts-1", "Cloud Plan", 12345, "XTS", now, now, now, now);

  assert.equal(isCurrencyReferencedInLedger("XTS", database), true);
  const reasons = getCurrencyUsageReasons("XTS", database);
  assert.ok(reasons.some((r) => r.kind === "subscriptions" && r.count === 1));

  const xtsItem = listCurrenciesWithUsage(database).find((c) => c.code === "XTS");
  assert.equal(xtsItem.isUsed, true);
  assert.equal(xtsItem.isLocked, true);

  assert.throws(() => {
    updateCurrency({ code: "XTS", minorUnitExponent: 3 }, database);
  }, /cannot be changed/i);
  assert.throws(() => {
    deleteCurrency("XTS", database);
  }, /cannot be deleted/i);

  assert.equal(getCurrencyByCode("XTS", database).minorUnitExponent, 2);
  assert.equal(formatCurrency(12345, "XTS"), "T$123.45");
  assert.equal(formatCurrency(12345, "XTS", false, { useCode: true }), "XTS 123.45");

  // Archiving the subscription must keep XTS protected for recovery.
  sqlite
    .prepare("UPDATE subscriptions SET archived_at = ? WHERE id = ?")
    .run(now, "sub-xts-1");
  assert.equal(isCurrencyReferencedInLedger("XTS", database), true);
  assert.throws(() => {
    deleteCurrency("XTS", database);
  }, /cannot be deleted/i);
  assert.ok(getCurrencyByCode("XTS", database));
});

test("CUR-F01: active and soft-deleted transaction presets protect their stored currency", () => {
  const now = Date.UTC(2026, 11, 2);
  const accountId = insertAccount("acc-php-preset", "PHP");
  const categoryId = insertExpenseCategory("cat-preset");

  createCurrency(
    { code: "XPR", name: "Preset Coin", symbol: "P$", minorUnitExponent: 2 },
    database,
  );

  sqlite
    .prepare(
      `INSERT INTO transaction_presets (id, transaction_name, type, account_id, category_id, amount_minor_units, currency_code, sort_order, usage_count, created_at, updated_at, deleted_at)
       VALUES (?, ?, 'expense', ?, ?, ?, ?, 0, 0, ?, ?, NULL)`,
    )
    .run("preset-xpr-1", "Coffee Preset", accountId, categoryId, 450, "XPR", now, now);

  assert.equal(isCurrencyReferencedInLedger("XPR", database), true);
  assert.ok(
    getCurrencyUsageReasons("XPR", database).some(
      (r) => r.kind === "transaction_presets" && r.count === 1,
    ),
  );
  assert.throws(() => {
    updateCurrency({ code: "XPR", minorUnitExponent: 3 }, database);
  }, /cannot be changed/i);
  assert.throws(() => {
    deleteCurrency("XPR", database);
  }, /cannot be deleted/i);

  // Soft-deleted presets must still protect XPR so restore cannot corrupt amounts.
  sqlite
    .prepare("UPDATE transaction_presets SET deleted_at = ? WHERE id = ?")
    .run(now, "preset-xpr-1");
  assert.equal(isCurrencyReferencedInLedger("XPR", database), true);
  assert.throws(() => {
    deleteCurrency("XPR", database);
  }, /cannot be deleted/i);
});

test("CUR-F01: scheduled transactions, trashed transactions, archived accounts, goals, and default currency each protect independently", () => {
  const now = Date.UTC(2026, 11, 2);
  const phpAccountId = insertAccount("acc-php-base", "PHP");
  const categoryId = insertExpenseCategory("cat-shared");

  for (const [code, name] of [
    ["XSC", "Schedule Coin"],
    ["XTR", "Trashed Tx Coin"],
    ["XAC", "Archived Acc Coin"],
    ["XGL", "Goal Coin"],
  ]) {
    createCurrency({ code, name, symbol: `${code}$`, minorUnitExponent: 2 }, database);
  }

  // 1. Scheduled transaction (archived) referencing XSC
  sqlite
    .prepare(
      `INSERT INTO transaction_schedules (id, status, transaction_type, account_id, category_id, amount_minor_units, currency_code, name, frequency, interval_count, starts_at, time_zone, end_mode, weekend_policy, auto_post, anchor_occurrence_number, next_occurrence_number, archived_at, created_at, updated_at)
       VALUES (?, 'paused', 'expense', ?, ?, ?, ?, 'Rent', 'monthly', 1, ?, 'Asia/Manila', 'never', 'exact', 0, 1, 1, ?, ?, ?)`,
    )
    .run("sched-xsc-1", phpAccountId, categoryId, -50000, "XSC", now, now, now, now);

  // 2. Trashed transaction referencing XTR as original currency
  sqlite
    .prepare(
      `INSERT INTO transactions (id, account_id, category_id, type, currency_code, amount_minor_units, original_amount_minor_units, exchange_rate_scaled, name, occurred_at, created_at, updated_at, deleted_at)
       VALUES (?, ?, ?, 'expense', ?, -10000, -200, 500000, 'Travel', ?, ?, ?, ?)`,
    )
    .run("tx-xtr-1", phpAccountId, categoryId, "XTR", now, now, now, now);

  // 3. Archived account referencing XAC
  insertAccount("acc-xac-1", "XAC", 1);

  // 4. Goal referencing XGL
  sqlite
    .prepare(
      `INSERT INTO goals (id, name, target_amount_minor_units, currency_code, status, sort_order, created_at, updated_at)
       VALUES (?, 'Trip Fund', 100000, ?, 'in_progress', 0, ?, ?)`,
    )
    .run("goal-xgl-1", "XGL", now, now);

  const expectedByCode = [
    ["XSC", "scheduled_transactions"],
    ["XTR", "transactions"],
    ["XAC", "accounts"],
    ["XGL", "goals"],
    ["PHP", "default_currency"],
  ];

  for (const [code, expectedKind] of expectedByCode) {
    assert.equal(
      isCurrencyReferencedInLedger(code, database),
      true,
      `${code} must be protected by ${expectedKind}`,
    );
    const reasons = getCurrencyUsageReasons(code, database);
    assert.ok(
      reasons.some((r) => r.kind === expectedKind && r.count >= 1),
      `${code} reasons must include ${expectedKind}`,
    );
    assert.throws(() => {
      updateCurrency({ code, minorUnitExponent: 3 }, database);
    }, /cannot be changed/i);
    assert.throws(() => {
      deleteCurrency(code, database);
    }, /cannot be deleted/i);
    assert.equal(getCurrencyByCode(code, database).minorUnitExponent, 2);
  }
});

test("CUR-F01: genuinely unused custom currency can still be edited and deleted atomically with rate cleanup", () => {
  const now = Date.UTC(2026, 11, 2);
  createCurrency(
    { code: "XUN", name: "Unused Coin", symbol: "U$", minorUnitExponent: 2 },
    database,
  );
  sqlite
    .prepare(
      `INSERT INTO exchange_rates (id, base_currency, quote_currency, rate_basis_points, created_at, updated_at)
       VALUES (?, 'PHP', 'XUN', 12000, ?, ?)`,
    )
    .run("rate-php-xun", now, now);

  assert.equal(isCurrencyReferencedInLedger("XUN", database), false);
  const reasons = getCurrencyUsageReasons("XUN", database);
  assert.deepEqual(reasons, [{ kind: "exchange_rates", count: 1 }]);

  const listed = listCurrenciesWithUsage(database).find((c) => c.code === "XUN");
  assert.equal(listed.isUsed, false);
  assert.equal(listed.isLocked, false);

  const updated = updateCurrency(
    { code: "XUN", name: "Unused Coin v2", symbol: "U2$", minorUnitExponent: 3 },
    database,
  );
  assert.equal(updated.minorUnitExponent, 3);
  assert.equal(getCurrencyMinorUnitExponent("XUN"), 3);

  deleteCurrency("XUN", database);
  assert.equal(getCurrencyByCode("XUN", database), null);
  const remainingRates = sqlite
    .prepare("SELECT COUNT(*) AS total FROM exchange_rates WHERE quote_currency = 'XUN'")
    .get();
  assert.equal(remainingRates.total, 0, "Exchange rate rows must be removed atomically");

  // Re-running seedCurrenciesIfEmpty must not resurrect a deleted custom currency.
  seedCurrenciesIfEmpty(database);
  assert.equal(getCurrencyByCode("XUN", database), null);
});

test("CUR-F03: built-in currency deletion is rejected and preserves both catalog and exchange_rates; custom deletion rolls back atomically on failure", () => {
  const now = Date.UTC(2026, 11, 2);

  // EUR is an unused built-in currency with a seeded PHP->EUR rate row.
  assert.equal(isCurrencyReferencedInLedger("EUR", database), false);
  const beforeRate = sqlite
    .prepare(
      "SELECT rate_basis_points FROM exchange_rates WHERE base_currency = 'PHP' AND quote_currency = 'EUR'",
    )
    .get();
  assert.equal(beforeRate.rate_basis_points, 635000);

  assert.throws(() => {
    deleteCurrency("EUR", database);
  }, /built-in currencies cannot be deleted/i);

  assert.ok(getCurrencyByCode("EUR", database), "EUR must remain in currencies");
  const afterRate = sqlite
    .prepare(
      "SELECT rate_basis_points FROM exchange_rates WHERE base_currency = 'PHP' AND quote_currency = 'EUR'",
    )
    .get();
  assert.equal(
    afterRate.rate_basis_points,
    635000,
    "EUR persisted exchange rate must remain intact",
  );

  // Refreshing and cold re-seeding keep EUR and its persisted rate untouched.
  assert.ok(listCurrenciesWithUsage(database).some((c) => c.code === "EUR"));
  seedCurrenciesIfEmpty(database);
  assert.equal(
    sqlite
      .prepare(
        "SELECT rate_basis_points FROM exchange_rates WHERE base_currency = 'PHP' AND quote_currency = 'EUR'",
      )
      .get().rate_basis_points,
    635000,
  );

  // Custom currency deletion must roll back rate deletion if currency delete fails.
  createCurrency(
    { code: "XRB", name: "Rollback Coin", symbol: "R$", minorUnitExponent: 2 },
    database,
  );
  sqlite
    .prepare(
      `INSERT INTO exchange_rates (id, base_currency, quote_currency, rate_basis_points, created_at, updated_at)
       VALUES ('rate-php-xrb', 'PHP', 'XRB', 25000, ?, ?)`,
    )
    .run(now, now);
  sqlite.exec(`
    CREATE TRIGGER fail_delete_xrb
    BEFORE DELETE ON currencies
    WHEN OLD.code = 'XRB'
    BEGIN
      SELECT RAISE(ABORT, 'injected currency delete failure');
    END;
  `);

  assert.throws(() => {
    deleteCurrency("XRB", database);
  }, /injected currency delete failure/);

  assert.ok(getCurrencyByCode("XRB", database), "XRB must remain after rollback");
  assert.equal(
    sqlite
      .prepare("SELECT COUNT(*) AS total FROM exchange_rates WHERE quote_currency = 'XRB'")
      .get().total,
    1,
    "XRB exchange rate deletion must roll back atomically",
  );

  sqlite.exec("DROP TRIGGER fail_delete_xrb");
  deleteCurrency("XRB", database);
  assert.equal(getCurrencyByCode("XRB", database), null);
  assert.equal(
    sqlite
      .prepare("SELECT COUNT(*) AS total FROM exchange_rates WHERE quote_currency = 'XRB'")
      .get().total,
    0,
  );
});

test("CUR-F04: custom currency symbols flow to formatCurrency/getCurrencySymbol across 0/2/3 decimals, edits, modes, and replacement with zero SQL per format", () => {
  createCurrency(
    { code: "XTS", name: "Test Dollar", symbol: "T$", minorUnitExponent: 2 },
    database,
  );
  createCurrency(
    { code: "XZERO", name: "Star Token", symbol: "★", minorUnitExponent: 0 },
    database,
  );
  createCurrency(
    { code: "XPTS", name: "Reward Points", symbol: "PTS", minorUnitExponent: 3 },
    database,
  );

  // Static built-in map must never be mutated
  assert.equal(Object.prototype.hasOwnProperty.call(CURRENCY_SYMBOLS, "XTS"), false);

  // Positive, negative (minus & parentheses), zero across 0/2/3 decimals
  assert.equal(getCurrencySymbol("XTS"), "T$");
  assert.equal(formatCurrency(12345, "XTS"), "T$123.45");
  assert.equal(formatCurrency(-12345, "XTS"), "-T$123.45");
  assert.equal(formatCurrency(0, "XTS"), "T$0.00");
  assert.equal(
    formatCurrency(-12345, "XTS", false, {
      preferences: {
        defaultCurrency: "PHP",
        displayCurrency: true,
        colorAmounts: true,
        negativeFormat: "parentheses",
        decimalFormat: "comma-dot",
      },
    }),
    "(T$123.45)",
  );

  // 0-decimal symbol-ending and 3-decimal alphanumeric-ending spacing
  assert.equal(formatCurrency(1000, "XZERO"), "★1,000");
  assert.equal(formatCurrency(-1000, "XZERO"), "-★1,000");
  assert.equal(formatCurrency(12345, "XPTS"), "PTS 12.345");
  assert.equal(formatCurrency(-12345, "XPTS"), "-PTS 12.345");
  assert.equal(formatCurrency(0, "XPTS"), "PTS 0.000");

  // Explicit code mode and hidden-symbol options remain authoritative
  assert.equal(formatCurrency(12345, "XTS", false, { useCode: true }), "XTS 123.45");
  assert.equal(formatCurrency(12345, "XTS", false, { hideCurrency: true }), "123.45");
  assert.equal(
    formatCurrency(12345, "XTS", false, {
      preferences: {
        defaultCurrency: "PHP",
        displayCurrency: false,
        colorAmounts: true,
        negativeFormat: "minus",
        decimalFormat: "comma-dot",
      },
    }),
    "123.45",
  );

  // Built-in symbols retain exact parity
  assert.equal(formatCurrency(12345, "PHP"), "₱123.45");
  assert.equal(formatCurrency(12345, "USD"), "$123.45");
  assert.equal(formatCurrency(12345, "AED"), "AED 123.45");
  assert.equal(formatCurrency(12345, "CHF"), "CHF 123.45");
  assert.equal(formatCurrency(1000, "JPY"), "¥1,000");

  // Editing custom symbol updates active snapshot immediately
  updateCurrency({ code: "XTS", symbol: "₿" }, database);
  assert.equal(formatCurrency(12345, "XTS"), "₿123.45");

  // Zero SQLite queries executed during formatting
  let formatQueries = 0;
  const originalPrepare = sqlite.prepare.bind(sqlite);
  sqlite.prepare = (query) => {
    formatQueries += 1;
    return originalPrepare(query);
  };
  try {
    for (let i = 0; i < 20; i += 1) {
      assert.equal(formatCurrency(12345, "XTS"), "₿123.45");
      assert.equal(formatCurrency(12345, "XPTS"), "PTS 12.345");
    }
  } finally {
    sqlite.prepare = originalPrepare;
  }
  assert.equal(formatQueries, 0, "formatCurrency must never query SQLite");

  // Deleting custom currency clears its symbol from memory
  deleteCurrency("XTS", database);
  assert.equal(formatCurrency(12345, "XTS"), "XTS 123.45");

  // Database replacement / empty workspace reload clears stale custom symbols
  sqlite.exec("DELETE FROM currencies;");
  refreshActiveCurrencyCatalog(database);
  assert.equal(formatCurrency(12345, "XPTS"), "XPTS 123.45");
  assert.equal(formatCurrency(12345, "PHP"), "₱123.45");
});

test("CUR-F01: formatCurrencyUsageMessage renders all new durable-money reasons in en, fil, and es", () => {
  const reasons = [
    { kind: "accounts", count: 1 },
    { kind: "goals", count: 2 },
    { kind: "transactions", count: 3 },
    { kind: "budgets", count: 4 },
    { kind: "subscriptions", count: 5 },
    { kind: "transaction_presets", count: 6 },
    { kind: "scheduled_transactions", count: 7 },
    { kind: "exchange_rates", count: 8 },
    { kind: "default_currency", count: 1 },
  ];

  for (const [localeName, dict] of [
    ["en", en],
    ["fil", fil],
    ["es", es],
  ]) {
    const t = (key, params = {}) => {
      const value = key.split(".").reduce((acc, part) => acc?.[part], dict);
      assert.equal(
        typeof value,
        "string",
        `Missing translation key ${key} in ${localeName}`,
      );
      return value.replace(/%\{(\w+)\}/g, (_, k) => String(params[k] ?? ""));
    };

    const message = formatCurrencyUsageMessage("USD", reasons, t);
    const bulletLines = message.split("\n").filter((line) => line.startsWith("• "));
    assert.equal(
      bulletLines.length,
      8,
      `${localeName} must list all 8 locking reasons and exclude exchange_rates`,
    );
    assert.ok(message.includes("4"), `${localeName} must include budget count`);
    assert.ok(message.includes("5"), `${localeName} must include subscription count`);
    assert.ok(message.includes("6"), `${localeName} must include preset count`);
    assert.ok(message.includes("7"), `${localeName} must include schedule count`);
  }
});

test("CUR-F01 performance & parity: listCurrenciesWithUsage runs bounded O(1) SQL statements and matches per-code protection", () => {
  const now = Date.UTC(2026, 11, 2);
  const categoryId = insertExpenseCategory("cat-perf-budget");
  const phpAccountId = insertAccount("acc-perf-php", "PHP");

  saveCategoryBudget(
    {
      categoryId,
      currencyCode: "USD",
      amountMinorUnits: 5000,
      frequency: "monthly",
      startDate: new Date(now),
    },
    database,
  );
  sqlite
    .prepare(
      `INSERT INTO subscriptions (id, name, status, amount_minor_units, currency_code, billing_cycle, billing_cycle_interval, first_billing_date, next_renewal_date, account_id, created_at, updated_at)
       VALUES ('sub-eur', 'Music', 'active', 999, 'EUR', 'monthly', 1, ?, ?, NULL, ?, ?)`,
    )
    .run(now, now, now, now);
  sqlite
    .prepare(
      `INSERT INTO transaction_presets (id, transaction_name, type, account_id, category_id, amount_minor_units, currency_code, sort_order, usage_count, created_at, updated_at)
       VALUES ('pre-jpy', 'Ramen', 'expense', ?, ?, 1200, 'JPY', 0, 0, ?, ?)`,
    )
    .run(phpAccountId, categoryId, now, now);

  const selects = [];
  const originalPrepare = sqlite.prepare.bind(sqlite);
  sqlite.prepare = (query) => {
    if (/^\s*select\b/i.test(query)) {
      selects.push(query);
    }
    return originalPrepare(query);
  };

  let items;
  try {
    items = listCurrenciesWithUsage(database);
  } finally {
    sqlite.prepare = originalPrepare;
  }

  assert.ok(items.length >= 150, "Catalog must contain seeded currencies");
  assert.ok(
    selects.length <= 12,
    `Expected <= 12 batched SELECTs across 153 currencies, got ${selects.length}`,
  );

  for (const item of items) {
    const expectedLocked = isCurrencyReferencedInLedger(item.code, database);
    assert.equal(
      item.isLocked,
      expectedLocked,
      `Parity mismatch for ${item.code}`,
    );
    assert.equal(item.isUsed, expectedLocked, `isUsed mismatch for ${item.code}`);
  }
});
