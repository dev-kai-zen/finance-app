const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");
const { DatabaseSync } = require("node:sqlite");

const root = path.resolve(__dirname, "../../..");
let sqlite;
let database;
let executedQueries = [];
let installedWidgetsActive = false;
const widgetUpdateRequests = [];

const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

const createMock = () => {
  const fn = () => createMock();
  return new Proxy(fn, {
    get: (_target, prop) => {
      if (prop === Symbol.toPrimitive) return () => "";
      if (prop === "create") return (s) => s || {};
      return createMock();
    },
  });
};

const originalLoad = Module._load;
Module._load = function (request, ...args) {
  if (request === "@/infrastructure/database/client") {
    return {
      get db() {
        return database;
      },
    };
  }
  if (request === "react-native-android-widget") {
    return {
      FlexWidget: "FlexWidget",
      TextWidget: "TextWidget",
      getWidgetInfo: async () => (installedWidgetsActive ? [{ widgetId: 1 }] : []),
      requestWidgetUpdate: async (req) => {
        widgetUpdateRequests.push(req.widgetName);
      },
    };
  }
  if (request === "react-native" || request.startsWith("react-native/")) {
    return new Proxy(
      {
        Platform: { OS: "android" },
        StyleSheet: { create: (s) => s || {} },
      },
      {
        get(target, prop) {
          if (prop in target) return target[prop];
          return createMock();
        },
      },
    );
  }
  if (request.startsWith("react-native-")) {
    return createMock();
  }
  if (request === "@/modules/pro") {
    return {
      getCurrentProStatus: () => ({ isPro: true }),
      initializeProStatus: async () => {},
      subscribeToProStatus: () => () => {},
    };
  }
  if (request.includes("drizzle/migrations") || request.endsWith("migrations")) {
    return {};
  }
  if (
    request.startsWith("expo") ||
    request.startsWith("@expo") ||
    request === "lucide-react-native"
  ) {
    return createMock();
  }
  return originalLoad.call(this, request, ...args);
};

require.extensions[".tsx"] = require.extensions[".ts"] = (module, filename) => {
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      jsx: ts.JsxEmit.React,
    },
    fileName: filename,
  }).outputText;
  module._compile(code, filename);
};

function aliasSelectColumns(query) {
  const selectMatch = query.match(/^\s*select\s+/i);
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
    if (char === '"' || char === "'" || char === "`") {
      quote = char;
      continue;
    }
    if (char === "(") depth += 1;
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
    .map((column, index) =>
      `${column.replace(/\s+as\s+"[^"]+"\s*$/i, "")} AS "__raw_${index}"`,
    )
    .join(", ")}${query.slice(fromStart)}`;
}

const { drizzle } = require("drizzle-orm/expo-sqlite");
const schema = require("@/infrastructure/database/schema");

function setupMigratedDb() {
  executedQueries = [];
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON;");

  const journal = require(path.join(root, "../drizzle/meta/_journal.json"));
  for (const entry of journal.entries) {
    const file = path.join(root, "../drizzle", `${entry.tag}.sql`);
    const sqlContent = fs.readFileSync(file, "utf-8");
    for (const stmt of sqlContent.split("--> statement-breakpoint")) {
      const trimmed = stmt.trim();
      if (trimmed) sqlite.exec(trimmed);
    }
  }

  database = drizzle(
    {
      prepareSync(query) {
        return {
          executeSync(params) {
            const stmt = sqlite.prepare(query);
            if (
              /^\s*(select|pragma|with)\b/i.test(query) ||
              /\breturning\b/i.test(query)
            ) {
              const rows = stmt.all(...params);
              executedQueries.push({ query, params, rows: rows.length });
              return {
                getAllSync: () => rows,
                getFirstSync: () => rows[0] ?? null,
              };
            }
            const result = stmt.run(...params);
            executedQueries.push({ query, params, rows: 0 });
            return {
              changes: Number(result.changes),
              lastInsertRowId: Number(result.lastInsertRowid),
            };
          },
          executeForRawResultSync(params) {
            const stmt = sqlite.prepare(aliasSelectColumns(query));
            const rows = stmt.all(...params);
            executedQueries.push({ query, params, rows: rows.length });
            return { getAllSync: () => rows.map((row) => Object.values(row)) };
          },
        };
      },
    },
    { schema },
  );

  return database;
}

const { getDashboardSummary } = require("../../dashboard/repositories/dashboard.repository.ts");
const {
  computeAndSaveFinancialSnapshot,
  updateDataWidgets,
} = require("../services/widget-snapshot.service.tsx");

const CLOCK_DATE = new Date(2026, 11, 1, 12, 0, 0, 0); // Dec 1, 2026 12:00 local

function seedComplexFixture() {
  const jan1 = new Date(2026, 0, 1, 0, 0, 0, 0).getTime();
  const nov15 = new Date(2026, 10, 15, 12, 0, 0, 0).getTime();
  const dec1 = CLOCK_DATE.getTime();

  // Base currency & FX rate (1 PHP = 0.02 USD -> 1 USD = 50 PHP)
  sqlite.exec(`
    INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES
      ('currency.default', 'PHP', ${dec1}),
      ('onboarding.status', 'completed', ${dec1}),
      ('onboarding.workspace_mode', 'personal', ${dec1});

    INSERT OR IGNORE INTO currencies (code, name, symbol, minor_unit_exponent, sort_order, is_active, is_custom, created_at, updated_at) VALUES
      ('PHP', 'Philippine Peso', '₱', 2, 0, 1, 0, ${jan1}, ${jan1}),
      ('USD', 'US Dollar', '$', 2, 1, 1, 0, ${jan1}, ${jan1});

    INSERT OR REPLACE INTO exchange_rates (id, base_currency, quote_currency, rate_basis_points, created_at, updated_at) VALUES
      ('fx_php_usd', 'PHP', 'USD', 200, ${dec1}, ${dec1});

    INSERT OR IGNORE INTO account_types (id, name, account_group, sort_order, icon_key, is_system, created_at, updated_at) VALUES
      ('act_w_cash', 'Widget Cash', 'asset', 10, 'wallet', 0, ${jan1}, ${jan1}),
      ('act_w_dep', 'Widget Bank', 'asset', 11, 'landmark', 0, ${jan1}, ${jan1}),
      ('act_w_cc', 'Widget Credit Card', 'liability', 12, 'credit-card', 0, ${jan1}, ${jan1});

    INSERT INTO accounts (id, account_type_id, name, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, hide_from_reports, sort_order, created_at, updated_at) VALUES
      ('acc_cash', 'act_w_cash', 'Cash', 'PHP', 100000, ${jan1}, 0, 0, 0, ${jan1}, ${jan1}),
      ('acc_bank', 'act_w_dep', 'Bank', 'PHP', 50000, ${jan1}, 0, 0, 1, ${jan1}, ${jan1}),
      ('acc_usd', 'act_w_dep', 'USD Savings', 'USD', 1000, ${jan1}, 0, 0, 2, ${jan1}, ${jan1}),
      ('acc_cc', 'act_w_cc', 'Card', 'PHP', -20000, ${jan1}, 0, 0, 3, ${jan1}, ${jan1}),
      ('acc_new_dec', 'act_w_dep', 'New Dec Account', 'PHP', 10000, ${dec1}, 0, 0, 4, ${dec1}, ${dec1}),
      ('acc_archived', 'act_w_dep', 'Archived', 'PHP', 999900, ${jan1}, 1, 0, 5, ${jan1}, ${jan1});

    INSERT OR IGNORE INTO categories (id, name, type, icon, is_system, sort_order, created_at, updated_at) VALUES
      ('cat_dining', 'Widget Dining', 'expense', 'utensils', 0, 10, ${jan1}, ${jan1}),
      ('cat_transport', 'Widget Transport', 'expense', 'car', 0, 11, ${jan1}, ${jan1});
  `);

  const insertTx = sqlite.prepare(
    `INSERT INTO transactions (id, account_id, category_id, transaction_group_id, type, amount_minor_units, occurred_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );

  // Prior-month activity (Nov 15): +200 PHP income on Cash
  insertTx.run("nov_inc", "acc_cash", null, null, "income", 20000, nov15, nov15, nov15);

  // Current-month activity (Dec 1): income +200, expense -100, refund +20, transfer 300 + fee -10, split -50
  insertTx.run("dec_inc", "acc_cash", null, null, "income", 20000, dec1, dec1, dec1);
  insertTx.run("dec_exp", "acc_cash", "cat_dining", null, "expense", -10000, dec1, dec1, dec1);
  insertTx.run("dec_ref", "acc_cash", "cat_dining", null, "expense", 2000, dec1, dec1, dec1);
  insertTx.run("dec_tr_out", "acc_cash", null, "grp_tr", "transfer", -30000, dec1, dec1, dec1);
  insertTx.run("dec_tr_in", "acc_bank", null, "grp_tr", "transfer", 30000, dec1, dec1, dec1);
  insertTx.run("dec_tr_fee", "acc_cash", "cat_dining", "grp_tr", "expense", -1000, dec1, dec1, dec1);
  insertTx.run("dec_split", "acc_cash", null, null, "expense", -5000, dec1, dec1, dec1);

  sqlite.exec(`
    INSERT INTO transaction_entries (id, transaction_id, category_id, amount_minor_units, created_at, updated_at) VALUES
      ('te_1', 'dec_split', 'cat_dining', 3000, ${dec1}, ${dec1}),
      ('te_2', 'dec_split', 'cat_transport', 2000, ${dec1}, ${dec1});

    INSERT INTO category_budgets (id, category_id, amount_minor_units, currency_code, frequency, is_enabled, allow_rollover, rollover_mode, notify_on_exceeded, start_date, created_at, updated_at) VALUES
      ('bud_dining', 'cat_dining', 15000, 'PHP', 'monthly', 1, 0, 'positive_only', 1, ${jan1}, ${dec1}, ${dec1});
  `);
}

test("NW-F07: widget snapshot achieves exact field-by-field parity with full Dashboard history across FX, liabilities, splits, refunds, transfers, and opening dates", () => {
  setupMigratedDb();
  try {
    seedComplexFixture();

    const fullSummary = getDashboardSummary(database, CLOCK_DATE, {
      includeNetWorthHistory: true,
      includeRecentTransactions: false,
      includeCategoryBreakdown: false,
    });

    executedQueries = [];
    const snapshot = computeAndSaveFinancialSnapshot(database, CLOCK_DATE);

    // Exact parity against full historical Dashboard summary
    assert.equal(snapshot.source, "live");
    assert.equal(snapshot.netWorthMinorUnits, fullSummary.netWorthMinorUnits);
    assert.equal(snapshot.totalAssetsMinorUnits, fullSummary.totalAssetsMinorUnits);
    assert.equal(
      snapshot.totalLiabilitiesMinorUnits,
      Math.abs(fullSummary.totalLiabilitiesMinorUnits),
    );
    assert.equal(
      snapshot.netWorthChangePercentage,
      fullSummary.netWorthChangePercentage,
      "Lightweight two-anchor trend must match full 1Y history trend exactly",
    );
    assert.equal(snapshot.inflowMinorUnits, fullSummary.monthlyCashflow.totalInflowMinorUnits);
    assert.equal(snapshot.outflowMinorUnits, fullSummary.monthlyCashflow.totalOutflowMinorUnits);
    assert.equal(snapshot.netSavingsMinorUnits, fullSummary.monthlyCashflow.netSavingsMinorUnits);
    assert.equal(snapshot.savingsRatePercentage, fullSummary.monthlyCashflow.savingsRatePercentage);

    // Verify independent budget arithmetic: dining spend = 100 - 20 (refund) + 10 (fee) + 30 (split) = 120 (12000), remaining = 30 (3000)
    assert.equal(snapshot.budgetSpentMinorUnits, 12000);
    assert.equal(snapshot.budgetRemainingMinorUnits, 3000);
  } finally {
    sqlite.close();
  }
});

test("NW-F07: adding 10,000 historical rows keeps widget snapshot hydration strictly bounded (no full-history row hydration)", () => {
  setupMigratedDb();
  try {
    seedComplexFixture();
    const baseline = computeAndSaveFinancialSnapshot(database, CLOCK_DATE);

    // Insert 10,000 nonzero prior-month rows in balanced +1/-1 minor-unit pairs (Oct 15, 2026)
    const oct15 = new Date(2026, 9, 15, 12, 0, 0, 0).getTime();
    const insertTx = sqlite.prepare(
      `INSERT INTO transactions (id, account_id, category_id, transaction_group_id, type, amount_minor_units, occurred_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    sqlite.exec("BEGIN");
    for (let i = 0; i < 10000; i += 1) {
      insertTx.run(
        `hist_${i}`,
        "acc_cash",
        null,
        null,
        i % 2 === 0 ? "income" : "expense",
        i % 2 === 0 ? 1 : -1,
        oct15,
        oct15,
        oct15,
      );
    }
    sqlite.exec("COMMIT");

    executedQueries = [];
    const scaled = computeAndSaveFinancialSnapshot(database, CLOCK_DATE);

    // Financial values and trend must remain bit-for-bit identical
    assert.equal(scaled.netWorthMinorUnits, baseline.netWorthMinorUnits);
    assert.equal(scaled.totalAssetsMinorUnits, baseline.totalAssetsMinorUnits);
    assert.equal(scaled.totalLiabilitiesMinorUnits, baseline.totalLiabilitiesMinorUnits);
    assert.equal(scaled.netWorthChangePercentage, baseline.netWorthChangePercentage);
    assert.equal(scaled.inflowMinorUnits, baseline.inflowMinorUnits);
    assert.equal(scaled.outflowMinorUnits, baseline.outflowMinorUnits);
    assert.equal(scaled.netSavingsMinorUnits, baseline.netSavingsMinorUnits);
    assert.equal(scaled.budgetSpentMinorUnits, baseline.budgetSpentMinorUnits);
    assert.equal(scaled.budgetRemainingMinorUnits, baseline.budgetRemainingMinorUnits);

    // Inspect every query touching the transactions table: ZERO unbounded hydration!
    const ledgerReads = executedQueries.filter((q) =>
      /from\s+["'`]?transactions["'`]?/i.test(q.query),
    );
    assert.ok(ledgerReads.length > 0, "Expected ledger queries to execute");

    for (const read of ledgerReads) {
      assert.ok(
        read.rows <= 20,
        `Unbounded ledger hydration detected: ${read.rows} rows returned for SQL: ${read.query.slice(0, 140)}`,
      );
      const plan = sqlite
        .prepare("EXPLAIN QUERY PLAN " + read.query)
        .all(...read.params)
        .map((row) => row.detail)
        .join(" | ");
      assert.match(plan, /USING (COVERING )?INDEX/i, `Expected indexed plan, got: ${plan}`);
    }
  } finally {
    sqlite.close();
  }
});

test("NW-F07: updateDataWidgets preserves zero-work gating without installed widgets and single shared snapshot when installed", async () => {
  setupMigratedDb();
  try {
    seedComplexFixture();
    widgetUpdateRequests.length = 0;

    // No data widgets installed -> zero SQL reads
    installedWidgetsActive = false;
    executedQueries = [];
    await updateDataWidgets();
    assert.equal(executedQueries.length, 0, "No SQL must run when zero data widgets are pinned");
    assert.equal(widgetUpdateRequests.length, 0);

    // Data widget installed -> one shared snapshot feeds all 3 data widget update requests
    installedWidgetsActive = true;
    executedQueries = [];
    await updateDataWidgets();
    assert.equal(widgetUpdateRequests.length, 3);
    const ledgerReads = executedQueries.filter((q) =>
      /from\s+["'`]?transactions["'`]?/i.test(q.query),
    );
    // Bounded to single snapshot (current balance GROUP BY, prev-month GROUP BY, current-month cashflow, monthly budget)
    assert.ok(ledgerReads.length <= 5, `Expected single shared snapshot reads, got ${ledgerReads.length}`);
  } finally {
    sqlite.close();
  }
});
