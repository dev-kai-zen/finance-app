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
let statements = 0;
let queries = [];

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
      get sqliteDatabase() {
        return sqlite;
      },
    };
  }
  if (request.includes("drizzle/migrations") || request.endsWith("migrations")) {
    return {};
  }
  if (request === "expo-crypto") {
    return { randomUUID: () => require("node:crypto").randomUUID() };
  }
  if (request === "expo-file-system") {
    class MockFile {
      constructor(dir, name) {
        this.uri = typeof dir === "string" ? dir : (dir?.uri || "file:///mock/") + (name || "");
        this.exists = true;
        this.size = 100;
      }
      delete() {}
      copy() {}
    }
    class MockDirectory {
      constructor(base, name) {
        this.uri = (base?.uri || "file:///mock/") + (name || "");
        this.exists = true;
      }
      create() {}
      delete() {}
    }
    return {
      File: MockFile,
      Directory: MockDirectory,
      Paths: { document: { uri: "file:///mock/doc/" }, availableDiskSpace: 100000000 },
    };
  }
  if (
    request.startsWith("expo") ||
    request.startsWith("@expo") ||
    request.startsWith("react-native") ||
    request.startsWith("react") ||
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
      jsx: ts.JsxEmit.ReactJSX,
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
    .map(
      (column, index) =>
        `${column.replace(/\s+as\s+"[^"]+"\s*$/i, "")} AS "__raw_${index}"`,
    )
    .join(", ")}${query.slice(fromStart)}`;
}

const { drizzle } = require("drizzle-orm/expo-sqlite");
const schema = require("@/infrastructure/database/schema");
const {
  listTransactions,
  listTransactionsPage,
  listDeletedTransactions,
  listAllFilteredTransactions,
  findTransactionListItemById,
} = require("../repositories/transactions.repository");
const {
  getTransactionsForExport,
} = require("../services/get-transactions-for-export.service");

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
      if (statement.trim()) sqlite.exec(statement);
    }
  }

  const adapter = {
    execSync(sqlText) {
      sqlite.exec(sqlText);
    },
    prepareSync(query) {
      statements += 1;
      const trace = { sql: query, params: [] };
      queries.push(trace);
      return {
        executeSync(params = []) {
          trace.params = params;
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
        executeForRawResultSync(params = []) {
          trace.params = params;
          const stmt = sqlite.prepare(aliasSelectColumns(query));
          const rows = stmt.all(...params);
          return {
            getAllSync: () => rows.map((row) => Object.values(row)),
          };
        },
        finalizeSync() {},
      };
    },
  };

  database = drizzle(adapter, { schema });
}

function seedMixedLedger() {
  const baseTime = Date.UTC(2026, 9, 1, 12, 0, 0);
  const typeId = sqlite.prepare("SELECT id FROM account_types LIMIT 1").get().id;

  sqlite
    .prepare(
      "INSERT OR IGNORE INTO hex_colors (id, name, hex, is_system, created_at, updated_at) VALUES (?, ?, ?, 1, ?, ?)",
    )
    .run("color_blue", "Blue", "#2563EB", baseTime, baseTime);

  const insertAccount = sqlite.prepare(
    "INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, sort_order, hide_from_selection, hide_from_reports, pocket_enabled, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?, 0, 0, ?, ?, ?)",
  );
  insertAccount.run("acc_main", "Main Bank", typeId, "PHP", 100000, baseTime, 0, 1, baseTime, baseTime);
  insertAccount.run("acc_save", "Savings Vault", typeId, "PHP", 50000, baseTime, 1, 1, baseTime, baseTime);
  insertAccount.run("acc_card", "Visa Card", typeId, "PHP", -20000, baseTime, 2, 0, baseTime, baseTime);

  const insertPocket = sqlite.prepare(
    "INSERT INTO pockets (id, account_id, name, is_archived, sort_order, created_at, updated_at) VALUES (?, ?, ?, 0, ?, ?, ?)",
  );
  insertPocket.run("poc_travel", "acc_main", "Travel Pocket", 0, baseTime, baseTime);
  insertPocket.run("poc_emerg", "acc_save", "Emergency Pocket", 1, baseTime, baseTime);

  const insertCat = sqlite.prepare(
    "INSERT INTO categories (id, name, type, icon, hex_colors_id, parent_id, sort_order, is_system, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)",
  );
  insertCat.run("cat_food", "Food", "expense", "utensils", "color_blue", null, 0, baseTime, baseTime);
  insertCat.run("cat_coffee", "Coffee", "expense", "coffee", "color_blue", "cat_food", 1, baseTime, baseTime);
  insertCat.run("cat_fee", "Bank Fee", "expense", "receipt", "color_blue", null, 2, baseTime, baseTime);
  insertCat.run("cat_salary", "Salary", "income", "wallet", "color_blue", null, 3, baseTime, baseTime);

  sqlite
    .prepare(
      "INSERT INTO labels (id, name, sort_order, is_archived, created_at, updated_at) VALUES (?, ?, 0, 0, ?, ?)",
    )
    .run("lbl_work", "Work Trip", baseTime, baseTime);
  sqlite
    .prepare(
      "INSERT INTO labels (id, name, sort_order, is_archived, created_at, updated_at) VALUES (?, ?, 1, 0, ?, ?)",
    )
    .run("lbl_pct", "50% Promo", baseTime, baseTime);

  const insertTx = sqlite.prepare(
    "INSERT INTO transactions (id, account_id, category_id, pocket_id, transaction_group_id, type, currency_code, amount_minor_units, name, note, occurred_at, created_at, updated_at, deleted_at) VALUES (?, ?, ?, ?, ?, ?, 'PHP', ?, ?, ?, ?, ?, ?, ?)",
  );

  // 1. Income into Main Bank + Travel Pocket
  insertTx.run("tx_01", "acc_main", "cat_salary", "poc_travel", null, "income", 50000, "Monthly Pay", "October payroll", baseTime + 1000, baseTime + 1000, baseTime + 1000, null);

  // 2 & 3. Tied timestamps (exact same occurredAt and createdAt!)
  insertTx.run("tx_02a", "acc_main", "cat_coffee", "poc_travel", null, "expense", -450, "Latte A", "Morning 50% off", baseTime + 2000, baseTime + 2000, baseTime + 2000, null);
  insertTx.run("tx_02b", "acc_main", "cat_food", null, null, "expense", -1200, "Lunch B", "Team lunch", baseTime + 2000, baseTime + 2000, baseTime + 2000, null);

  // 4. 2-leg transfer from Main Bank (Travel Pocket) -> Savings Vault (Emergency Pocket) + independent fee paid from Visa Card!
  insertTx.run("tx_tr_out", "acc_main", null, "poc_travel", "grp_1", "transfer", -15000, "Move to vault", "Monthly save", baseTime + 3000, baseTime + 3000, baseTime + 3000, null);
  insertTx.run("tx_tr_in", "acc_save", null, "poc_emerg", "grp_1", "transfer", 15000, "Move to vault", "Monthly save", baseTime + 3000, baseTime + 3000, baseTime + 3000, null);
  insertTx.run("tx_tr_fee", "acc_card", "cat_fee", null, "grp_1", "expense", -25, "Transfer Fee", "Instapay fee", baseTime + 3000, baseTime + 3001, baseTime + 3001, null);

  // 5. Split expense on Visa Card (Food + Coffee)
  insertTx.run("tx_split", "acc_card", null, null, null, "expense", -3500, "Supermarket Split", "Split receipt", baseTime + 4000, baseTime + 4000, baseTime + 4000, null);
  sqlite
    .prepare(
      "INSERT INTO transaction_entries (id, transaction_id, category_id, amount_minor_units, note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
    .run("ent_1", "tx_split", "cat_food", 2500, "Groceries", baseTime + 4000, baseTime + 4000);
  sqlite
    .prepare(
      "INSERT INTO transaction_entries (id, transaction_id, category_id, amount_minor_units, note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
    .run("ent_2", "tx_split", "cat_coffee", 1000, "Beans", baseTime + 4000, baseTime + 4000);

  // 6. Orphaned 1-leg partial transfer (must remain visible as standalone)
  insertTx.run("tx_orphan_tr", "acc_save", null, null, "grp_orphan", "transfer", -2000, "Partial Transfer", null, baseTime + 5000, baseTime + 5000, baseTime + 5000, null);

  // 7. Soft-deleted transaction (must NEVER appear in active pages or affect balances)
  insertTx.run("tx_deleted", "acc_main", "cat_food", null, null, "expense", -99999, "Deleted Row", null, baseTime + 6000, baseTime + 6000, baseTime + 6000, baseTime + 6500);

  // Labels & Attachments
  sqlite
    .prepare("INSERT INTO transaction_labels (transaction_id, label_id, created_at) VALUES (?, ?, ?)")
    .run("tx_02a", "lbl_pct", baseTime + 2000);
  sqlite
    .prepare("INSERT INTO transaction_labels (transaction_id, label_id, created_at) VALUES (?, ?, ?)")
    .run("tx_tr_out", "lbl_work", baseTime + 3000);

  sqlite
    .prepare(
      "INSERT INTO transaction_attachments (id, transaction_id, original_name, storage_key, mime_type, size_bytes, sha256, sync_status, created_at, updated_at, deleted_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'synced', ?, ?, ?)",
    )
    .run("att_1", "tx_tr_out", "r1.jpg", "r1.jpg", "image/jpeg", 500, "h1", baseTime, baseTime, null);
  sqlite
    .prepare(
      "INSERT INTO transaction_attachments (id, transaction_id, original_name, storage_key, mime_type, size_bytes, sha256, sync_status, created_at, updated_at, deleted_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'synced', ?, ?, ?)",
    )
    .run("att_2", "tx_tr_in", "r2.jpg", "r2.jpg", "image/jpeg", 500, "h2", baseTime, baseTime, null);
  sqlite
    .prepare(
      "INSERT INTO transaction_attachments (id, transaction_id, original_name, storage_key, mime_type, size_bytes, sha256, sync_status, created_at, updated_at, deleted_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'synced', ?, ?, ?)",
    )
    .run("att_del", "tx_02b", "del.jpg", "del.jpg", "image/jpeg", 500, "h3", baseTime, baseTime, baseTime + 10);

  return { baseTime };
}

function collectAllPages(filter, pageSize = 3) {
  const collected = [];
  let cursor = null;
  let totalCount;
  let pageCount = 0;

  while (true) {
    const page = listTransactionsPage(
      { filter, limit: pageSize, cursor, includeTotalCount: cursor === null },
      database,
    );
    pageCount += 1;
    if (totalCount === undefined) {
      totalCount = page.totalCount;
    }
    collected.push(...page.items);
    if (!page.hasMore) break;
    assert.ok(page.nextCursor, "hasMore=true must provide nextCursor");
    cursor = page.nextCursor;
    assert.ok(pageCount < 50, "pagination loop guard");
  }

  return { items: collected, totalCount, pageCount };
}

test("F03: concatenated keyset pages match baseline listTransactions & full CSV export across all 4 sort modes", () => {
  connectAndMigrate();
  seedMixedLedger();

  const baseline = listTransactions(undefined, database);
  const baselineById = new Map(baseline.map((item) => [item.id, item]));
  // Expect 7 logical active items: tx_01, tx_02a, tx_02b, tx_tr_out (grouped), tx_tr_fee, tx_split, tx_orphan_tr
  assert.equal(baseline.length, 7);

  const modes = [
    { sortBy: "date", sortOrder: "desc" },
    { sortBy: "date", sortOrder: "asc" },
    { sortBy: "amount", sortOrder: "desc" },
    { sortBy: "amount", sortOrder: "asc" },
  ];

  for (const mode of modes) {
    const { items, totalCount, pageCount } = collectAllPages(mode, 2);
    assert.equal(totalCount, 7, `totalCount mismatch for ${mode.sortBy} ${mode.sortOrder}`);
    assert.equal(items.length, 7, `items.length mismatch for ${mode.sortBy} ${mode.sortOrder}`);
    assert.ok(pageCount >= 4, "pageSize=2 over 7 items should take 4 pages");

    // Verify exact field-by-field parity with baseline (including historical balances, transfer fee, splits, labels, attachments)
    for (const item of items) {
      const expected = baselineById.get(item.id);
      assert.ok(expected, `Unexpected item id ${item.id}`);
      assert.deepEqual(item, expected, `Item mismatch for ${item.id} under ${mode.sortBy} ${mode.sortOrder}`);
    }

    // Verify export service returns the exact same items in exact same order
    const exportRows = getTransactionsForExport(mode, database);
    assert.deepEqual(
      exportRows.map((r) => r.id),
      items.map((r) => r.id),
      `Export order mismatch for ${mode.sortBy} ${mode.sortOrder}`,
    );
  }

  // Verify transfer grouped item has both legs' attachments (2), fee metadata (25 from acc_card), and destination pocket balance (15000)
  const groupedTransfer = baselineById.get("tx_tr_out");
  assert.equal(groupedTransfer.attachmentCount, 2);
  assert.equal(groupedTransfer.transferFeeAmountMinorUnits, 25);
  assert.equal(groupedTransfer.transferFeeAccountId, "acc_card");
  assert.equal(groupedTransfer.destinationLocationBalanceAfterMinorUnits, 15000);
  assert.equal(groupedTransfer.destinationBalanceAfterMinorUnits, 65000);

  sqlite.close();
});

test("F03: SQLite filter predicates match account, category+split, label, search (with wildcards), date range, and emptyResult", () => {
  connectAndMigrate();
  const { baseTime } = seedMixedLedger();

  // Account filter on acc_save matches grouped transfer (inLeg) + orphan transfer, NOT standalone acc_main items
  const saveAcc = collectAllPages({ accountIds: ["acc_save"] }, 2);
  assert.deepEqual(
    saveAcc.items.map((i) => i.id).sort(),
    ["tx_orphan_tr", "tx_tr_out"],
  );

  // Account filter on acc_card matches tx_tr_fee and tx_split, NOT the transfer tx_tr_out (whose fee was paid from acc_card)
  const cardAcc = collectAllPages({ accountIds: ["acc_card"] }, 2);
  assert.deepEqual(
    cardAcc.items.map((i) => i.id).sort(),
    ["tx_split", "tx_tr_fee"],
  );

  // Category filter on Food + subcategory Coffee matches tx_02a, tx_02b, AND split tx_split
  const foodCat = collectAllPages({ categoryIds: ["cat_food", "cat_coffee"] }, 2);
  assert.deepEqual(
    foodCat.items.map((i) => i.id).sort(),
    ["tx_02a", "tx_02b", "tx_split"],
  );

  // Label filter
  const labeled = collectAllPages({ labelIds: ["lbl_work"] }, 2);
  assert.deepEqual(
    labeled.items.map((i) => i.id),
    ["tx_tr_out"],
  );

  // Search matching destination account name ("Savings Vault") finds grouped transfer + orphan
  const destSearch = collectAllPages({ searchQuery: "savings vault" }, 2);
  assert.deepEqual(
    destSearch.items.map((i) => i.id).sort(),
    ["tx_orphan_tr", "tx_tr_out"],
  );

  // Search with literal SQL wildcard "%" matches ONLY "50% Promo" / "50% off" (tx_02a), not everything!
  const wildcardSearch = collectAllPages({ searchQuery: "50%" }, 2);
  assert.deepEqual(
    wildcardSearch.items.map((i) => i.id),
    ["tx_02a"],
  );

  // Date range filter
  const ranged = collectAllPages(
    { startDate: new Date(baseTime + 2000), endDate: new Date(baseTime + 3000) },
    2,
  );
  assert.deepEqual(
    ranged.items.map((i) => i.id).sort(),
    ["tx_02a", "tx_02b", "tx_tr_fee", "tx_tr_out"],
  );

  // emptyResult short-circuit
  statements = 0;
  const empty = listTransactionsPage({ filter: { emptyResult: true } }, database);
  assert.equal(statements, 0);
  assert.equal(empty.items.length, 0);
  assert.equal(empty.totalCount, 0);

  sqlite.close();
});

test("D-F04: flow direction filter and uncategorized category queries match signed amounts and NULL categories", () => {
  connectAndMigrate();
  const baseTime = Date.UTC(2026, 9, 1, 12, 0, 0);
  const typeId = sqlite.prepare("SELECT id FROM account_types LIMIT 1").get().id;

  sqlite
    .prepare(
      "INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, sort_order, hide_from_selection, hide_from_reports, pocket_enabled, created_at, updated_at) VALUES (?, ?, ?, 'PHP', 100000, ?, 0, 0, 0, 0, 0, ?, ?)",
    )
    .run("acc_test", "Main Account", typeId, baseTime, baseTime, baseTime);

  const insertCat = sqlite.prepare(
    "INSERT INTO categories (id, name, type, icon, hex_colors_id, parent_id, sort_order, is_system, created_at, updated_at) VALUES (?, ?, ?, 'tag', NULL, NULL, 0, 0, ?, ?)",
  );
  insertCat.run("cat_food", "Food", "expense", baseTime, baseTime);
  insertCat.run("cat_salary", "Salary", "income", baseTime, baseTime);

  const insertTx = sqlite.prepare(
    "INSERT INTO transactions (id, account_id, category_id, pocket_id, transaction_group_id, type, currency_code, amount_minor_units, name, note, occurred_at, created_at, updated_at, deleted_at) VALUES (?, 'acc_test', ?, NULL, ?, ?, 'PHP', ?, ?, NULL, ?, ?, ?, NULL)",
  );

  // Normal income (+50000)
  insertTx.run("tx_inc", "cat_salary", null, "income", 50000, "Salary", baseTime + 1000, baseTime + 1000, baseTime + 1000);
  // Normal expense (-1000)
  insertTx.run("tx_exp_normal", "cat_food", null, "expense", -1000, "Dinner", baseTime + 2000, baseTime + 2000, baseTime + 2000);
  // Expense refund (+200) -> positive amount on an expense
  insertTx.run("tx_exp_refund", "cat_food", null, "expense", 200, "Dinner Refund", baseTime + 3000, baseTime + 3000, baseTime + 3000);
  // Negative income deduction (-50) -> negative amount on an income
  insertTx.run("tx_inc_negative", "cat_salary", null, "income", -50, "Tax Adjustment", baseTime + 4000, baseTime + 4000, baseTime + 4000);
  // Uncategorized expense (-300) -> category_id is NULL
  insertTx.run("tx_uncategorized", null, null, "expense", -300, "Unknown Item", baseTime + 5000, baseTime + 5000, baseTime + 5000);
  // Transfer legs
  insertTx.run("tx_tr_out", null, "grp_flow", "transfer", -5000, "Transfer Out", baseTime + 6000, baseTime + 6000, baseTime + 6000);
  insertTx.run("tx_tr_in", null, "grp_flow", "transfer", 5000, "Transfer In", baseTime + 6000, baseTime + 6000, baseTime + 6000);

  // 1. Flow Inflow: matches income (+50000) AND expense refund (+200), excludes transfers & negative rows
  const inflowResult = collectAllPages({ flow: "inflow" }, 10);
  assert.deepEqual(
    inflowResult.items.map((i) => i.id).sort(),
    ["tx_exp_refund", "tx_inc"],
  );

  // 2. Flow Outflow: matches normal expense (-1000), deduction (-50), and uncategorized expense (-300)
  const outflowResult = collectAllPages({ flow: "outflow" }, 10);
  assert.deepEqual(
    outflowResult.items.map((i) => i.id).sort(),
    ["tx_exp_normal", "tx_inc_negative", "tx_uncategorized"],
  );

  // 3. Category "uncategorized": matches tx_uncategorized where categoryId IS NULL
  const uncatResult = collectAllPages({ categoryIds: ["uncategorized"] }, 10);
  assert.deepEqual(
    uncatResult.items.map((i) => i.id),
    ["tx_uncategorized"],
  );

  // 4. Combined real category and "uncategorized"
  const combinedCatResult = collectAllPages({ categoryIds: ["cat_food", "uncategorized"] }, 10);
  assert.deepEqual(
    combinedCatResult.items.map((i) => i.id).sort(),
    ["tx_exp_normal", "tx_exp_refund", "tx_uncategorized"],
  );

  // 5. listTransactions baseline compatibility
  const baselineInflow = listTransactions({ flow: "inflow" }, database);
  assert.deepEqual(
    baselineInflow.map((i) => i.id).sort(),
    ["tx_exp_refund", "tx_inc"],
  );

  const baselineUncat = listTransactions({ categoryId: "uncategorized" }, database);
  assert.deepEqual(
    baselineUncat.map((i) => i.id),
    ["tx_uncategorized"],
  );

  sqlite.close();
});

test("LAB-F02: transfer-family labels on in or fee legs match filters and hydrate on the canonical out leg", () => {
  connectAndMigrate();
  const { baseTime } = seedMixedLedger();

  sqlite.prepare("DELETE FROM transaction_labels WHERE transaction_id = 'tx_tr_out'").run();
  sqlite
    .prepare(
      "INSERT INTO transaction_labels (transaction_id, label_id, created_at) VALUES ('tx_tr_in', 'lbl_work', ?)",
    )
    .run(baseTime + 3000);

  const labeled = collectAllPages({ labelIds: ["lbl_work"] }, 2);
  assert.deepEqual(labeled.items.map((i) => i.id), ["tx_tr_out"]);
  assert.equal(labeled.items[0].labels[0].name, "Work Trip");

  const detail = findTransactionListItemById("tx_tr_out", database);
  assert.equal(detail.labels[0].name, "Work Trip");

  const exported = listAllFilteredTransactions({ labelIds: ["lbl_work"] }, database);
  assert.equal(exported.length, 1);
  assert.equal(exported[0].labels[0].name, "Work Trip");

  sqlite.prepare("DELETE FROM transaction_labels WHERE transaction_id = 'tx_tr_in'").run();
  sqlite
    .prepare(
      "INSERT INTO labels (id, name, sort_order, is_archived, created_at, updated_at) VALUES ('lbl_fee', 'Fee Tag', 2, 0, ?, ?)",
    )
    .run(baseTime, baseTime);
  sqlite
    .prepare(
      "INSERT INTO transaction_labels (transaction_id, label_id, created_at) VALUES ('tx_tr_fee', 'lbl_fee', ?)",
    )
    .run(baseTime + 3000);

  const feeLabeled = collectAllPages({ labelIds: ["lbl_fee"] }, 2);
  const feeTaggedTransfer = feeLabeled.items.find((item) => item.id === "tx_tr_out");
  assert.ok(feeTaggedTransfer, "Canonical transfer inherits fee-leg labels for filtering");
  assert.ok(feeTaggedTransfer.labels.some((label) => label.name === "Fee Tag"));
  assert.equal(feeTaggedTransfer.amountMinorUnits, 15000);

  sqlite.close();
});

test("F03: findTransactionListItemById hydrates standalone, split, outLeg, and inLeg transfer IDs", () => {
  connectAndMigrate();
  seedMixedLedger();

  const baseline = listTransactions(undefined, database);
  const baselineById = new Map(baseline.map((i) => [i.id, i]));

  const fromOutLeg = findTransactionListItemById("tx_tr_out", database);
  const fromInLeg = findTransactionListItemById("tx_tr_in", database);
  const fromSplit = findTransactionListItemById("tx_split", database);

  assert.deepEqual(fromOutLeg, baselineById.get("tx_tr_out"));
  assert.deepEqual(fromInLeg, baselineById.get("tx_tr_out"));
  assert.deepEqual(fromSplit, baselineById.get("tx_split"));
  assert.equal(findTransactionListItemById("tx_deleted", database), null);

  sqlite.close();
});

test("F03: 10,000-row ledger uses transactions_active_feed_index, bounds SQL statements, and matches exact historical balances", () => {
  connectAndMigrate();
  const baseTime = Date.UTC(2026, 0, 1, 0, 0, 0);
  const typeId = sqlite.prepare("SELECT id FROM account_types LIMIT 1").get().id;

  sqlite
    .prepare(
      "INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, sort_order, hide_from_selection, hide_from_reports, pocket_enabled, created_at, updated_at) VALUES (?, ?, ?, 'PHP', ?, ?, 0, 0, 0, 0, 0, ?, ?)",
    )
    .run("acc_big", "Big Ledger", typeId, 1000000, baseTime, baseTime, baseTime);

  const insertTx = sqlite.prepare(
    "INSERT INTO transactions (id, account_id, type, currency_code, amount_minor_units, occurred_at, created_at, updated_at) VALUES (?, 'acc_big', 'expense', 'PHP', ?, ?, ?, ?)",
  );
  sqlite.exec("BEGIN");
  for (let i = 0; i < 10000; i += 1) {
    const t = baseTime + i * 60000;
    const amt = -((i % 500) + 1);
    insertTx.run(`t_${String(i).padStart(5, "0")}`, amt, t, t, t);
  }
  sqlite.exec("COMMIT");

  // 1. Verify SQLite uses partial index transactions_active_feed_index with NO temp B-tree sort
  const plan = sqlite
    .prepare(
      `EXPLAIN QUERY PLAN
       SELECT id FROM transactions
       WHERE deleted_at IS NULL
       ORDER BY occurred_at DESC, created_at DESC, id DESC
       LIMIT 51`,
    )
    .all();
  const planText = plan.map((row) => row.detail).join(" | ");
  assert.match(
    planText,
    /transactions_active_feed_index/,
    `Expected transactions_active_feed_index in query plan, got: ${planText}`,
  );
  assert.doesNotMatch(
    planText,
    /USE TEMP B-TREE FOR ORDER BY/i,
    `Expected zero temp B-tree sort, got: ${planText}`,
  );

  // 2. Verify Page 1 on 10,000 rows uses bounded statement count (<= 12 vs 49+ before!)
  statements = 0;
  const page1 = listTransactionsPage(
    { filter: { sortBy: "date", sortOrder: "desc" }, limit: 50 },
    database,
  );
  const page1Statements = statements;
  assert.equal(page1.items.length, 50);
  assert.equal(page1.totalCount, 10000);
  assert.equal(page1.hasMore, true);
  assert.ok(
    page1Statements <= 12,
    `Expected <= 12 SQL statements for 10k-row Page 1, got ${page1Statements}`,
  );

  // 3. Verify exact historical balance on newest row (t_09999) and 50th row (t_09950)
  let totalDelta = 0;
  let deltaAt9950 = 0;
  for (let i = 0; i < 10000; i += 1) {
    totalDelta += -((i % 500) + 1);
    if (i === 9950) deltaAt9950 = totalDelta;
  }
  assert.equal(page1.items[0].id, "t_09999");
  assert.equal(page1.items[0].accountBalanceAfterMinorUnits, 1000000 + totalDelta);
  assert.equal(page1.items[49].id, "t_09950");
  assert.equal(page1.items[49].accountBalanceAfterMinorUnits, 1000000 + deltaAt9950);

  // 4. Verify wide-span amount DESC (exercises Branch B correlated aggregate over 10k rows!)
  const amountPage1 = listTransactionsPage(
    { filter: { sortBy: "amount", sortOrder: "desc" }, limit: 50 },
    database,
  );
  assert.equal(amountPage1.items.length, 50);
  // First item should be the newest row with amount -500: i = 9999? No, (i % 500) + 1 === 500 => i = 9999 (9999 % 500 = 499 => 500!)
  assert.equal(amountPage1.items[0].id, "t_09999");
  assert.equal(amountPage1.items[0].accountBalanceAfterMinorUnits, 1000000 + totalDelta);
  // 20th item with amount -500 is i = 499 (all i = 499, 999, ..., 9999 => 20 items of -500!)
  let deltaAt499 = 0;
  for (let i = 0; i <= 499; i += 1) deltaAt499 += -((i % 500) + 1);
  assert.equal(amountPage1.items[19].id, "t_00499");
  assert.equal(amountPage1.items[19].accountBalanceAfterMinorUnits, 1000000 + deltaAt499);

  // 5. Verify live backdate/insert between Page 1 and Page 2 stays consistent
  const midTime = baseTime + 9950 * 60000;
  sqlite
    .prepare(
      "INSERT INTO transactions (id, account_id, type, currency_code, amount_minor_units, occurred_at, created_at, updated_at) VALUES ('t_new_top', 'acc_big', 'income', 'PHP', 500, ?, ?, ?)",
    )
    .run(baseTime + 20000 * 60000, baseTime + 20000 * 60000, baseTime + 20000 * 60000);

  const page2 = listTransactionsPage(
    {
      filter: { sortBy: "date", sortOrder: "desc" },
      limit: 50,
      cursor: page1.nextCursor,
      includeTotalCount: false,
    },
    database,
  );
  assert.equal(page2.items.length, 50);
  assert.equal(page2.items[0].id, "t_09949", "Newer insert must not shift Page 2 cursor or duplicate t_09950");
  assert.ok(midTime > 0);

  // The budget scope must retain bounded page hydration on the same 10k ledger.
  sqlite.prepare("INSERT INTO categories(id,name,type,created_at,updated_at) VALUES ('cat_big','Big','expense',?,?)").run(baseTime,baseTime);
  sqlite.exec("UPDATE transactions SET category_id='cat_big' WHERE account_id='acc_big'");
  statements=0;queries=[];
  const scoped=listTransactionsPage({filter:{type:"expense",categoryIds:["cat_big"],categoryAmountScope:true,startDate:new Date(baseTime),endDate:new Date(baseTime+10000*60000)},limit:50},database);
  assert.equal(scoped.items.length,50);assert.equal(scoped.totalCount,10000);
  assert.ok(statements<=12,"Scoped page statement count: "+statements);
  assert.ok(scoped.items.every(item=>item.categoryAmountMinorUnits===item.amountMinorUnits));
  const scopedQuery=queries.find(query=>query.sql.includes("json_each")&&query.sql.includes("order by"));
  const scopedPlan=sqlite.prepare("EXPLAIN QUERY PLAN "+scopedQuery.sql).all(...scopedQuery.params).map(row=>row.detail).join(" | ");
  assert.doesNotMatch(scopedPlan,/TEMP B-TREE/i,scopedPlan);
  assert.match(scopedPlan,/transactions_active_feed_index/,scopedPlan);

  sqlite.close();
});

test("Chat with Kai transfer edit and delete by transactionGroupId (P1-07): findTransactionListItemById, updateTransfer, and removeTransaction accept tgrp_... IDs", async () => {
  const {
    findTransactionListItemById,
    findTransactionsByGroupId,
  } = require("../repositories/transactions.repository");
  const { updateTransferInContext } = require("../services/update-transfer.service");
  const { removeTransaction } = require("../services/delete-transaction.service");

  connectAndMigrate();
  seedMixedLedger();

  // Seed a 2-leg transfer with transactionGroupId = 'tgrp_kai_1' (what recordTransfer returns to Kai)
  const now = Date.now();
  const groupId = "tgrp_kai_1";
  sqlite
    .prepare(
      "INSERT INTO transactions (id, account_id, transaction_group_id, type, currency_code, amount_minor_units, name, occurred_at, created_at, updated_at) VALUES (?, ?, ?, 'transfer', 'PHP', ?, 'Kai Transfer', ?, ?, ?)",
    )
    .run("tx_kai_out", "acc_main", groupId, -200000, now, now, now);
  sqlite
    .prepare(
      "INSERT INTO transactions (id, account_id, transaction_group_id, type, currency_code, amount_minor_units, name, occurred_at, created_at, updated_at) VALUES (?, ?, ?, 'transfer', 'PHP', ?, 'Kai Transfer', ?, ?, ?)",
    )
    .run("tx_kai_in", "acc_save", groupId, 200000, now, now, now);

  // 1. findTransactionListItemById resolves the canonical transfer item when given tgrp_kai_1
  const resolvedByGroup = findTransactionListItemById(groupId, database);
  assert.ok(resolvedByGroup);
  assert.equal(resolvedByGroup.id, "tx_kai_out");
  assert.equal(resolvedByGroup.transactionGroupId, groupId);
  assert.equal(resolvedByGroup.accountId, "acc_main");
  assert.equal(resolvedByGroup.transferAccountId, "acc_save");
  assert.equal(resolvedByGroup.amountMinorUnits, 200000);

  // 2. updateTransferInContext updates both legs when editing the saved Kai transfer
  updateTransferInContext(
    {
      transactionGroupId: groupId,
      fromAccountId: "acc_main",
      toAccountId: "acc_save",
      amountMinorUnits: 250000,
      name: "Kai Transfer Edited",
      occurredAt: new Date(now),
    },
    database,
  );
  const afterUpdate = findTransactionListItemById(groupId, database);
  assert.ok(afterUpdate);
  assert.equal(afterUpdate.amountMinorUnits, 250000);
  assert.equal(afterUpdate.name, "Kai Transfer Edited");

  // 3. removeTransaction soft-deletes both legs when given tgrp_kai_1 (as Kai passes proposal.transactionId)
  removeTransaction(groupId);
  const afterDelete = findTransactionListItemById(groupId, database);
  assert.equal(afterDelete, null);
  const groupRows = findTransactionsByGroupId(groupId, database);
  assert.equal(groupRows.length, 2);
  assert.ok(groupRows.every((leg) => leg.deletedAt !== null));

  sqlite.close();
});

test("R1: updateTransactionInContext successfully updates transfer fee expenses and preserves transactionGroupId", async () => {
  const {
    findTransactionListItemById,
    findTransactionsByGroupId,
  } = require("../repositories/transactions.repository");
  const { updateTransactionInContext } = require("../services/update-transaction.service");

  connectAndMigrate();
  seedMixedLedger();

  const now = Date.now();
  const groupId = "tgrp_fee_test";

  // Seed 2-leg transfer + 1 fee expense
  sqlite
    .prepare(
      "INSERT INTO transactions (id, account_id, transaction_group_id, type, currency_code, amount_minor_units, name, occurred_at, created_at, updated_at) VALUES (?, ?, ?, 'transfer', 'PHP', ?, 'Bank Transfer Out', ?, ?, ?)",
    )
    .run("tx_fee_out", "acc_main", groupId, -50000, now, now, now);
  sqlite
    .prepare(
      "INSERT INTO transactions (id, account_id, transaction_group_id, type, currency_code, amount_minor_units, name, occurred_at, created_at, updated_at) VALUES (?, ?, ?, 'transfer', 'PHP', ?, 'Bank Transfer In', ?, ?, ?)",
    )
    .run("tx_fee_in", "acc_save", groupId, 50000, now, now, now);
  sqlite
    .prepare(
      "INSERT INTO transactions (id, account_id, category_id, transaction_group_id, type, currency_code, amount_minor_units, name, occurred_at, created_at, updated_at) VALUES (?, ?, 'cat_fee', ?, 'expense', 'PHP', ?, 'Transfer Fee', ?, ?, ?)",
    )
    .run("tx_fee_expense", "acc_main", groupId, -2500, now, now, now);

  // 1. Updating transfer leg with updateTransactionInContext is blocked
  assert.throws(
    () => {
      updateTransactionInContext(
        "tx_fee_out",
        {
          accountId: "acc_main",
          categoryId: "cat_fee",
          type: "expense",
          amountMinorUnits: -50000,
          occurredAt: new Date(now),
        },
        database,
      );
    },
    /Transfers cannot be updated with updateTransaction\. Use updateTransfer\./,
  );

  // 2. Converting fee to income is blocked
  assert.throws(
    () => {
      updateTransactionInContext(
        "tx_fee_expense",
        {
          accountId: "acc_main",
          categoryId: "cat_salary",
          type: "income",
          amountMinorUnits: 2500,
          occurredAt: new Date(now),
        },
        database,
      );
    },
    /Grouped transactions cannot change their transaction type\./,
  );

  // 3. Converting fee to transfer is blocked
  assert.throws(
    () => {
      updateTransactionInContext(
        "tx_fee_expense",
        {
          accountId: "acc_main",
          categoryId: "cat_fee",
          type: "transfer",
          amountMinorUnits: -2500,
          occurredAt: new Date(now),
        },
        database,
      );
    },
    /Grouped transactions cannot change their transaction type\./,
  );

  // 4. Updating the fee expense succeeds
  updateTransactionInContext(
    "tx_fee_expense",
    {
      accountId: "acc_main",
      categoryId: "cat_fee",
      type: "expense",
      amountMinorUnits: -3500,
      name: "Transfer Fee",
      note: "Updated ATM Fee",
      occurredAt: new Date(now),
    },
    database,
  );

  // 5. Verify the fee record in SQLite
  const feeRow = sqlite
    .prepare("SELECT * FROM transactions WHERE id = 'tx_fee_expense'")
    .get();
  assert.ok(feeRow);
  assert.equal(feeRow.amount_minor_units, -3500);
  assert.equal(feeRow.note, "Updated ATM Fee");
  assert.equal(feeRow.transaction_group_id, groupId); // preserved!

  // 6. Canonical transfer group item reflects updated fee
  const resolvedTransfer = findTransactionListItemById(groupId, database);
  assert.ok(resolvedTransfer);
  assert.equal(resolvedTransfer.transferFeeAmountMinorUnits, 3500);

  sqlite.close();
});

test("R3: editing note on cross-currency transfer preserves custom destination amount", async () => {
  const {
    findTransactionListItemById,
  } = require("../repositories/transactions.repository");
  const { createTransferInContext } = require("../services/create-transfer.service");
  const { updateTransferInContext } = require("../services/update-transfer.service");

  connectAndMigrate();
  seedMixedLedger();

  // Create USD account
  const typeId = sqlite.prepare("SELECT id FROM account_types LIMIT 1").get().id;
  sqlite
    .prepare(
      "INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, sort_order, hide_from_selection, hide_from_reports, pocket_enabled, created_at, updated_at) VALUES (?, ?, ?, 'USD', 1000000, ?, 0, 0, 0, 0, 0, ?, ?)",
    )
    .run("acc_usd", "US Bank", typeId, Date.now(), Date.now(), Date.now());

  const now = new Date();

  // 1. Create FX transfer with custom destination amount (e.g. $100 USD -> 5,850.00 PHP)
  const createdGroup = createTransferInContext(
    {
      fromAccountId: "acc_usd",
      toAccountId: "acc_main",
      amountMinorUnits: 10000,
      destinationAmountMinorUnits: 585000,
      note: "Initial remittance memo",
      occurredAt: now,
    },
    database,
  );

  assert.ok(createdGroup.transactionGroupId);

  // 2. Fetch canonical transaction item
  const item = findTransactionListItemById(createdGroup.transactionGroupId, database);
  assert.ok(item);
  assert.equal(item.transferDestinationAmountMinorUnits, 585000);
  assert.equal(item.note, "Initial remittance memo");

  // 3. User edits only the note (simulating Form submission with preserved destination amount)
  updateTransferInContext(
    {
      transactionGroupId: createdGroup.transactionGroupId,
      fromAccountId: "acc_usd",
      toAccountId: "acc_main",
      amountMinorUnits: 10000,
      destinationAmountMinorUnits: item.transferDestinationAmountMinorUnits,
      note: "Updated memo only",
      occurredAt: now,
    },
    database,
  );

  // 4. Verify in database that the destination amount is strictly preserved
  const inLeg = sqlite
    .prepare("SELECT * FROM transactions WHERE transaction_group_id = ? AND amount_minor_units > 0")
    .get(createdGroup.transactionGroupId);
  assert.ok(inLeg);
  assert.equal(inLeg.amount_minor_units, 585000);
  assert.equal(inLeg.currency_code, "PHP");
  assert.equal(inLeg.note, "Updated memo only");

  const outLeg = sqlite
    .prepare("SELECT * FROM transactions WHERE transaction_group_id = ? AND amount_minor_units < 0")
    .get(createdGroup.transactionGroupId);
  assert.ok(outLeg);
  assert.equal(outLeg.amount_minor_units, -10000);
  assert.equal(outLeg.currency_code, "USD");
  assert.equal(outLeg.note, "Updated memo only");

  sqlite.close();
});

test("P1-26: buildTransactionSections keeps amount-sorted feeds flat across pages without retro-merging into earlier date headers", () => {
  const {
    buildTransactionSections,
  } = require("@/modules/transactions/utils/group-transactions-sections");

  const makeTx = (id, amountMinorUnits, type, isoDate) => ({
    id,
    type,
    amountMinorUnits: type === "expense" ? -amountMinorUnits : amountMinorUnits,
    accountCurrency: "PHP",
    currencyCode: "PHP",
    occurredAt: new Date(isoDate),
  });

  // Page 1 (amount DESC): Nov 18 (50,000), Nov 15 (40,000)
  // Page 2 (amount DESC): Nov 18 (200), Nov 15 (100)
  const amountSortedPages = [
    makeTx("tx_p1_a", 5000000, "expense", "2026-11-18T10:00:00.000Z"),
    makeTx("tx_p1_b", 4000000, "expense", "2026-11-15T10:00:00.000Z"),
    makeTx("tx_p2_a", 20000, "expense", "2026-11-18T08:00:00.000Z"),
    makeTx("tx_p2_b", 10000, "income", "2026-11-15T08:00:00.000Z"),
  ];

  const amountSections = buildTransactionSections(
    amountSortedPages,
    "amount",
    "PHP",
  );
  assert.equal(amountSections.length, 1);
  assert.equal(amountSections[0].isFlat, true);
  assert.deepEqual(
    amountSections[0].data.map((t) => t.id),
    ["tx_p1_a", "tx_p1_b", "tx_p2_a", "tx_p2_b"],
    "Page 2 items must append strictly below Page 1 in exact amount order",
  );

  // Date-sorted feed still groups by date with accurate net totals and counts
  const dateSorted = [
    makeTx("tx_d1", 5000000, "expense", "2026-11-18T10:00:00.000Z"),
    makeTx("tx_d2", 20000, "income", "2026-11-18T08:00:00.000Z"),
    makeTx("tx_d3", 4000000, "expense", "2026-11-15T10:00:00.000Z"),
  ];
  const dateSections = buildTransactionSections(dateSorted, "date", "PHP");
  assert.equal(dateSections.length, 2);
  assert.equal(dateSections[0].isFlat, false);
  assert.equal(dateSections[0].count, 2);
  assert.equal(dateSections[0].netMinorUnits, -4980000);
  assert.equal(dateSections[1].count, 1);
  assert.equal(dateSections[1].netMinorUnits, -4000000);

  // Empty list returns []
  assert.deepEqual(buildTransactionSections([], "amount", "PHP"), []);
  assert.deepEqual(buildTransactionSections([], "date", "PHP"), []);
});


test("P3-03: empty Trash executes only its row query", () => {
  connectAndMigrate();
  try {
    seedMixedLedger();
    sqlite.exec("UPDATE transactions SET deleted_at = NULL");
    queries = [];
    assert.deepEqual(listDeletedTransactions(database), []);
    assert.equal(queries.length, 1);
  } finally { sqlite.close(); }
});

test("P3-03: Trash preserves transfer/fee/split metadata without active-ledger reads as the ledger grows", () => {
  connectAndMigrate();
  try {
    const { baseTime } = seedMixedLedger();
    sqlite.prepare("UPDATE transactions SET deleted_at = ? WHERE id IN ('tx_tr_out', 'tx_tr_in', 'tx_tr_fee', 'tx_split', 'tx_orphan_tr', 'tx_02a')").run(baseTime + 10000);
    sqlite.exec("UPDATE transaction_attachments SET transaction_id = 'tx_tr_out' WHERE id = 'att_del'");
    queries = [];
    const before = listDeletedTransactions(database);
    const countBefore = queries.length;
    assert.equal(before.length, 6);
    const transfer = before.find(item => item.id === "tx_tr_out");
    assert.equal(transfer.transferAccountId, "acc_save");
    assert.equal(transfer.transferPocketId, "poc_emerg");
    assert.equal(transfer.transferFeeAccountId, "acc_card");
    assert.equal(transfer.transferFeeAmountMinorUnits, 25);
    assert.equal(transfer.amountMinorUnits, 15000);
    assert.equal(transfer.attachmentCount, 2, "Both transfer legs count; deleted attachments do not");
    assert.equal(transfer.labels[0].name, "Work Trip");
    const split = before.find(item => item.id === "tx_split");
    assert.equal(split.isSplit, true);
    assert.deepEqual(split.splitEntries.map(entry => entry.amountMinorUnits), [2500, 1000]);
    assert.equal(before.find(item => item.id === "tx_02a").labels[0].name, "50% Promo");
    assert.ok(before.some(item => item.id === "tx_orphan_tr"));
    for (const item of before) {
      assert.ok(item.deletedAt);
      for (const field of ["accountBalanceAfterMinorUnits", "locationBalanceAfterMinorUnits", "destinationBalanceAfterMinorUnits", "destinationLocationBalanceAfterMinorUnits"]) assert.equal(item[field], null);
    }

    // Leave Trash fixed while adding a large active ledger and unrelated attachments.
    sqlite.exec(`WITH RECURSIVE n(x) AS (VALUES(1) UNION ALL SELECT x+1 FROM n WHERE x<10000)
      INSERT INTO transactions (id, account_id, pocket_id, type, currency_code, amount_minor_units, name, occurred_at, created_at, updated_at)
      SELECT 'active_'||x, 'acc_main', 'poc_travel', 'expense', 'PHP', -100, 'Active row', x, x, x FROM n`);
    sqlite.exec(`INSERT INTO transaction_attachments (id, transaction_id, original_name, storage_key, mime_type, size_bytes, sha256, sync_status, created_at, updated_at)
      SELECT 'att_'||id, id, 'receipt.jpg', id, 'image/jpeg', 1, id, 'synced', 1, 1 FROM transactions WHERE id LIKE 'active_%'`);
    queries = [];
    assert.deepEqual(listDeletedTransactions(database), before, "Every returned field must remain unchanged");
    assert.equal(queries.length, countBefore);
    assert.equal(queries.length, 4, "Only Trash rows and scoped attachments, labels, and splits are queried");
    assert.ok(queries.every(query => !query.sql.includes('"transactions"."deleted_at" is null')));
    const attachmentQuery = queries.find(query => query.sql.includes('from "transaction_attachments"'));
    assert.ok(attachmentQuery.sql.includes('"transaction_attachments"."transaction_id" in'));
    assert.ok(attachmentQuery.params.every(id => !id.startsWith('active_')));
    const plan = sqlite.prepare("EXPLAIN QUERY PLAN " + attachmentQuery.sql).all(...attachmentQuery.params);
    assert.ok(plan.some(row => row.detail.includes("transaction_attachments_transaction_index")));
    assert.ok(plan.every(row => !row.detail.includes("TEMP B-TREE")));
  } finally { sqlite.close(); }
});

test("P3-03: large Trash hydrates metadata in batches of at most 500 IDs", () => {
  connectAndMigrate();
  try {
    seedMixedLedger();
    sqlite.exec(`WITH RECURSIVE n(x) AS (VALUES(1) UNION ALL SELECT x+1 FROM n WHERE x<1001)
      INSERT INTO transactions (id, account_id, type, currency_code, amount_minor_units, name, occurred_at, created_at, updated_at, deleted_at)
      SELECT 'trash_'||x, 'acc_main', 'expense', 'PHP', -1, 'Deleted', 1, 1, 1, 2 FROM n`);
    queries = [];
    const rows = listDeletedTransactions(database);
    assert.equal(rows.length, 1002);
    assert.ok(queries.every(query => query.params.length <= 500));
    assert.equal(queries.filter(query => query.sql.includes('from "transaction_attachments"')).length, 3);
    assert.ok(queries.every(query => !query.sql.includes('"transactions"."deleted_at" is null')));
  } finally { sqlite.close(); }
});


test("P3-05: CSV export skips balance hydration and preserves all CSV fields", () => {
  connectAndMigrate();
  try {
    seedMixedLedger();
    const { buildTransactionsCsv } = require("../utils/transactions-csv");
    const filter = { sortBy: "date", sortOrder: "desc", includeBalances: true };
    queries = [];
    const baseline = listAllFilteredTransactions(filter, database);
    const baselineQueries = queries.length;
    queries = [];
    const exported = getTransactionsForExport(filter, database);
    assert.equal(buildTransactionsCsv(exported), buildTransactionsCsv(baseline));
    assert.ok(queries.length < baselineQueries, "No historical balance queries for CSV");
    assert.ok(exported.every(row => row.accountBalanceAfterMinorUnits === null));
    assert.ok(!queries.some(query => /sum\(/i.test(query.sql)), "No balance sum scans");
    assert.equal(filter.includeBalances, true, "Never mutate the screen filter");
    const withoutBalances = row => Object.fromEntries(Object.entries(row).filter(([key]) => !key.includes("BalanceAfter") && !key.includes("LocationBalanceAfter")));
    assert.deepEqual(exported.map(withoutBalances), baseline.map(withoutBalances));
  } finally { sqlite.close(); }
});

test("B08: fee and transfer restore scope respects independent deletion boundaries", () => {
  connectAndMigrate();
  try {
    seedMixedLedger();
    const { createTransferInContext } = require("../services/create-transfer.service");
    const { removeTransaction } = require("../services/delete-transaction.service");
    const { restoreTransaction } = require("../services/restore-transaction.service");

    const created = createTransferInContext(
      {
        fromAccountId: "acc_main",
        toAccountId: "acc_save",
        amountMinorUnits: 50000,
        fee: {
          accountId: "acc_main",
          categoryId: "cat_food",
          amountMinorUnits: 2500,
        },
        occurredAt: new Date(),
      },
      database,
    );

    const feeId = created.feeLeg.id;
    const transferId = created.outLeg.id;

    // 1. Delete fee independently at T1
    removeTransaction(feeId, database);
    let feeRow = sqlite.prepare("SELECT deleted_at FROM transactions WHERE id = ?").get(feeId);
    let outRow = sqlite.prepare("SELECT deleted_at FROM transactions WHERE id = ?").get(transferId);
    assert.ok(feeRow.deleted_at !== null, "Fee should be soft-deleted");
    assert.equal(outRow.deleted_at, null, "Transfer leg should still be active");

    const feeDeletedTime = feeRow.deleted_at;

    // Wait a tick then delete transfer at T2
    sqlite.prepare("UPDATE transactions SET deleted_at = ? WHERE id = ?").run(feeDeletedTime - 5000, feeId);
    removeTransaction(transferId, database);

    feeRow = sqlite.prepare("SELECT deleted_at FROM transactions WHERE id = ?").get(feeId);
    outRow = sqlite.prepare("SELECT deleted_at FROM transactions WHERE id = ?").get(transferId);
    assert.ok(outRow.deleted_at !== null, "Transfer should be soft-deleted");
    assert.ok(feeRow.deleted_at < outRow.deleted_at, "Fee must retain its earlier independent deletion timestamp");

    // 2. Scenario A: Restore fee -> only fee is revived, transfer stays in Trash
    restoreTransaction(feeId, database);
    feeRow = sqlite.prepare("SELECT deleted_at FROM transactions WHERE id = ?").get(feeId);
    outRow = sqlite.prepare("SELECT deleted_at FROM transactions WHERE id = ?").get(transferId);
    assert.equal(feeRow.deleted_at, null, "Fee must be restored to active ledger");
    assert.ok(outRow.deleted_at !== null, "Transfer leg must remain in Trash");

    // 3. Scenario B: Delete fee independently again, then restore transfer -> transfer is revived, fee stays in Trash
    removeTransaction(feeId, database);
    sqlite.prepare("UPDATE transactions SET deleted_at = ? WHERE id = ?").run(Date.now() - 5000, feeId);
    restoreTransaction(transferId, database);

    feeRow = sqlite.prepare("SELECT deleted_at FROM transactions WHERE id = ?").get(feeId);
    outRow = sqlite.prepare("SELECT deleted_at FROM transactions WHERE id = ?").get(transferId);
    assert.equal(outRow.deleted_at, null, "Transfer leg must be restored");
    assert.ok(feeRow.deleted_at !== null, "Independently deleted fee must remain in Trash");
  } finally { sqlite.close(); }
});

test("B08: independently deleted fee can be permanently deleted without blocking or deleting active transfer", () => {
  connectAndMigrate();
  try {
    seedMixedLedger();
    const { createTransferInContext } = require("../services/create-transfer.service");
    const { removeTransaction } = require("../services/delete-transaction.service");
    const { permanentlyDeleteTransaction } = require("../services/permanently-delete-transaction.service");

    const created = createTransferInContext(
      {
        fromAccountId: "acc_main",
        toAccountId: "acc_save",
        amountMinorUnits: 50000,
        fee: {
          accountId: "acc_main",
          categoryId: "cat_food",
          amountMinorUnits: 2500,
        },
        occurredAt: new Date(),
      },
      database,
    );

    const feeId = created.feeLeg.id;
    const transferId = created.outLeg.id;

    // Delete fee independently while transfer is active
    removeTransaction(feeId, database);

    // Permanently delete fee — must NOT throw "This transfer must be fully moved to Trash..."
    permanentlyDeleteTransaction(feeId, database);

    const feeRow = sqlite.prepare("SELECT id FROM transactions WHERE id = ?").get(feeId);
    const outRow = sqlite.prepare("SELECT id, deleted_at FROM transactions WHERE id = ?").get(transferId);
    assert.equal(feeRow, undefined, "Fee record must be permanently purged from database");
    assert.ok(outRow, "Transfer leg must still exist");
    assert.equal(outRow.deleted_at, null, "Transfer leg must remain active");
  } finally { sqlite.close(); }
});

test("B08: deleting transfer with fee soft-deletes both, and restoring transfer revives both", () => {
  connectAndMigrate();
  try {
    seedMixedLedger();
    const { createTransferInContext } = require("../services/create-transfer.service");
    const { removeTransaction } = require("../services/delete-transaction.service");
    const { restoreTransaction } = require("../services/restore-transaction.service");

    const created = createTransferInContext(
      {
        fromAccountId: "acc_main",
        toAccountId: "acc_save",
        amountMinorUnits: 50000,
        fee: {
          accountId: "acc_main",
          categoryId: "cat_food",
          amountMinorUnits: 2500,
        },
        occurredAt: new Date(),
      },
      database,
    );

    const feeId = created.feeLeg.id;
    const transferId = created.outLeg.id;

    // Delete transfer -> soft-deletes both transfer and fee together
    removeTransaction(transferId, database);

    let feeRow = sqlite.prepare("SELECT deleted_at FROM transactions WHERE id = ?").get(feeId);
    let outRow = sqlite.prepare("SELECT deleted_at FROM transactions WHERE id = ?").get(transferId);
    assert.ok(feeRow.deleted_at !== null, "Fee should be soft-deleted with transfer");
    assert.ok(outRow.deleted_at !== null, "Transfer leg should be soft-deleted");

    // Restore transfer -> restores both transfer and co-deleted fee
    restoreTransaction(transferId, database);

    feeRow = sqlite.prepare("SELECT deleted_at FROM transactions WHERE id = ?").get(feeId);
    outRow = sqlite.prepare("SELECT deleted_at FROM transactions WHERE id = ?").get(transferId);
    assert.equal(feeRow.deleted_at, null, "Co-deleted fee must be restored with transfer");
    assert.equal(outRow.deleted_at, null, "Transfer leg must be restored");
  } finally { sqlite.close(); }
});

test("B07: post-commit old-file cleanup failure does not discard newly committed files or fail update", async () => {
  connectAndMigrate();
  try {
    seedMixedLedger();
    const { updateTransaction } = require("../services/update-transaction.service");
    const attachmentService = require("../services/transaction-attachments.service");

    const originalFinalize = attachmentService.finalizeRemovedAttachmentFiles;
    const originalDiscard = attachmentService.discardPreparedAttachmentChanges;
    const originalPrepare = attachmentService.prepareAttachmentChanges;

    let discardCalled = false;
    let finalizeAttempted = false;

    // Spy on discardPreparedAttachmentChanges to verify it is NEVER called when SQL commits
    attachmentService.discardPreparedAttachmentChanges = async (changes) => {
      discardCalled = true;
      return originalDiscard(changes);
    };

    // Inject failure into finalizeRemovedAttachmentFiles to simulate disk cleanup error on old files
    attachmentService.finalizeRemovedAttachmentFiles = (removed) => {
      finalizeAttempted = true;
      throw new Error("Disk cleanup failure: file locked by background process");
    };

    // Mock prepareAttachmentChanges to stage a mock added attachment
    attachmentService.prepareAttachmentChanges = async (changes) => {
      return {
        added: [
          {
            localUri: "file:///mock/new_receipt.jpg",
            record: {
              id: "att_new_receipt",
              originalName: "new_receipt.jpg",
              storageKey: "att_new_receipt.jpg",
              mimeType: "image/jpeg",
              sizeBytes: 12345,
              sha256: "mocksha256",
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          },
        ],
        removedIds: changes?.removedIds ?? [],
      };
    };

    try {
      // Seed an existing attachment on tx_01 to be removed
      sqlite
        .prepare(
          "INSERT INTO transaction_attachments (id, transaction_id, original_name, storage_key, mime_type, size_bytes, sha256, sync_status, created_at, updated_at, deleted_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'synced', ?, ?, ?)",
        )
        .run("att_old", "tx_01", "old_receipt.jpg", "old_receipt.jpg", "image/jpeg", 500, "h_old", Date.now(), Date.now(), null);

      // Execute updateTransaction with existing tx_01, removing old attachment and adding new one
      await updateTransaction(
        "tx_01",
        {
          accountId: "acc_main",
          categoryId: "cat_food",
          type: "expense",
          amountMinorUnits: -1500,
          occurredAt: new Date(),
          name: "Updated Grocery with Receipt",
        },
        {
          added: [{ uri: "mock_uri", name: "new_receipt.jpg", mimeType: "image/jpeg" }],
          removedIds: ["att_old"],
        },
        database,
      );

      // Assert post-commit cleanup was reached
      assert.ok(finalizeAttempted, "finalizeRemovedAttachmentFiles must be called post-commit");

      // Assert newly committed files were NOT discarded
      assert.equal(discardCalled, false, "Committed attachments must NEVER be discarded on post-commit cleanup failure");

      // Assert database transaction committed successfully
      const txRow = sqlite.prepare("SELECT name, amount_minor_units FROM transactions WHERE id = ?").get("tx_01");
      assert.equal(txRow.name, "Updated Grocery with Receipt");
      assert.equal(txRow.amount_minor_units, -1500);

      // Assert new attachment is in SQLite
      const newAtt = sqlite.prepare("SELECT id, original_name FROM transaction_attachments WHERE id = ?").get("att_new_receipt");
      assert.ok(newAtt, "New attachment record must exist in database");
      assert.equal(newAtt.original_name, "new_receipt.jpg");

      // Assert old attachment was soft-deleted in SQLite
      const oldAtt = sqlite.prepare("SELECT deleted_at FROM transaction_attachments WHERE id = ?").get("att_old");
      assert.ok(oldAtt.deleted_at !== null, "Old attachment must be soft-deleted in database");
    } finally {
      attachmentService.finalizeRemovedAttachmentFiles = originalFinalize;
      attachmentService.discardPreparedAttachmentChanges = originalDiscard;
      attachmentService.prepareAttachmentChanges = originalPrepare;
    }
  } finally { sqlite.close(); }
});

test("B07: pre-commit SQL failure DOES discard uncommitted prepared files", async () => {
  connectAndMigrate();
  try {
    seedMixedLedger();
    const { updateTransaction } = require("../services/update-transaction.service");
    const attachmentService = require("../services/transaction-attachments.service");

    const originalDiscard = attachmentService.discardPreparedAttachmentChanges;
    const originalPrepare = attachmentService.prepareAttachmentChanges;

    let discardCalled = false;

    attachmentService.discardPreparedAttachmentChanges = async (changes) => {
      discardCalled = true;
      return originalDiscard(changes);
    };

    attachmentService.prepareAttachmentChanges = async (changes) => {
      return {
        added: [
          {
            localUri: "file:///mock/uncommitted.jpg",
            record: {
              id: "att_uncommitted",
              originalName: "uncommitted.jpg",
              storageKey: "att_uncommitted.jpg",
              mimeType: "image/jpeg",
              sizeBytes: 12345,
              sha256: "mocksha256",
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          },
        ],
        removedIds: [],
      };
    };

    try {
      // Pass non-existent account to trigger pre-commit failure
      await assert.rejects(
        () =>
          updateTransaction(
            "tx_01",
            {
              accountId: "non_existent_account",
              categoryId: "cat_food",
              type: "expense",
              amountMinorUnits: -1500,
              occurredAt: new Date(),
            },
            {
              added: [{ uri: "mock_uri", name: "uncommitted.jpg" }],
            },
            database,
          ),
        /This account no longer exists/,
      );

      // Pre-commit failure MUST discard staged files
      assert.equal(discardCalled, true, "Uncommitted staged attachments must be discarded on pre-commit failure");

      // Assert attachment was NOT inserted into SQLite
      const attRow = sqlite.prepare("SELECT id FROM transaction_attachments WHERE id = ?").get("att_uncommitted");
      assert.equal(attRow, undefined, "Uncommitted attachment must not be saved to database");
    } finally {
      attachmentService.discardPreparedAttachmentChanges = originalDiscard;
      attachmentService.prepareAttachmentChanges = originalPrepare;
    }
  } finally { sqlite.close(); }
});

test("R2: transfer fee currency code is hydrated and formatted with fee currency instead of source currency", () => {
  connectAndMigrate();
  try {
    seedMixedLedger();
    const { createTransferInContext } = require("../services/create-transfer.service");
    const { findTransactionListItemById } = require("../repositories/transactions.repository");
    const { buildTransactionsCsv } = require("../utils/transactions-csv");
    const { formatCurrency } = require("../../../utils/currency");

    // Create a USD account
    const typeId = sqlite.prepare("SELECT id FROM account_types LIMIT 1").get().id;
    sqlite
      .prepare(
        "INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, sort_order, hide_from_selection, hide_from_reports, pocket_enabled, created_at, updated_at) VALUES (?, ?, ?, 'USD', 1000000, ?, 0, 0, 0, 0, 0, ?, ?)",
      )
      .run("acc_usd_fee", "US Dollar Account", typeId, Date.now(), Date.now(), Date.now());

    // Transfer PHP to PHP, fee paid from USD account ($5.00 = 500 minor units)
    const created = createTransferInContext(
      {
        fromAccountId: "acc_main",
        toAccountId: "acc_save",
        amountMinorUnits: 100000, // ₱1,000.00
        fee: {
          accountId: "acc_usd_fee",
          categoryId: "cat_fee",
          amountMinorUnits: 500, // $5.00
        },
        occurredAt: new Date(),
      },
      database,
    );

    const item = findTransactionListItemById(created.transactionGroupId, database);
    assert.ok(item, "Grouped transfer item must exist");
    assert.equal(item.accountCurrency, "PHP", "Source account currency is PHP");
    assert.equal(item.transferFeeAmountMinorUnits, 500);
    assert.equal(item.transferFeeCurrencyCode, "USD", "Fee currency must be hydrated as USD");

    // Verify row & modal formatting
    const formatted = formatCurrency(
      item.transferFeeAmountMinorUnits,
      item.transferFeeCurrencyCode ?? item.accountCurrency ?? "PHP",
      false,
    );
    assert.ok(formatted.includes("$"), `Expected '$' in formatted fee, got: ${formatted}`);
    assert.ok(!formatted.includes("₱"), `Should not contain '₱' in fee formatted string: ${formatted}`);

    // Verify CSV export
    const csv = buildTransactionsCsv([item]);
    assert.ok(csv.includes("5.00"), `CSV should include formatted fee 5.00: ${csv}`);
  } finally { sqlite.close(); }
});

test("R4: optional preset handles foreign-currency typed amount and safely ignores split or cross-currency transfer", () => {
  connectAndMigrate();
  try {
    seedMixedLedger();
    const { recordTransactionInContext } = require("../services/record-transaction.service");

    // 1. Cross-currency typed expense: Account is PHP (acc_main).
    // Typed in USD: 1000 minor units ($10.00), exchangeRateScaled = 5600000000 (56.00000000 with 8-decimal scale).
    // Account amount resolves to 56,000 minor units (₱560.00).
    // Preset saved with includeAmount: true must store amount 56000 and currency PHP (not raw 1000).
    const tx = recordTransactionInContext(
      {
        kind: "transaction",
        input: {
          accountId: "acc_main",
          categoryId: "cat_food",
          type: "expense",
          amountMinorUnits: 1000,
          currencyCode: "USD",
          exchangeRateScaled: 5600000000,
          name: "Tokyo Ramen Foreign",
          occurredAt: new Date(),
        },
        preset: {
          saveRequest: {
            includeAmount: true,
          },
        },
      },
      database,
    );
    assert.ok(tx.id, "Transaction must record successfully");

    const presetRow = sqlite
      .prepare("SELECT * FROM transaction_presets WHERE transaction_name = ?")
      .get("Tokyo Ramen Foreign");
    assert.ok(presetRow, "Preset row must be created");
    assert.equal(presetRow.currency_code, "PHP", "Preset currency must match account currency");
    assert.equal(
      presetRow.amount_minor_units,
      56000,
      "Preset amount must be stored in resolved account minor units (56000 PHP, not 1000 USD)",
    );

    // 2. Split transaction with preset saveRequest:
    // Split transaction has categoryId: null on parent; preset creation must safely be skipped
    // without throwing or rolling back the transaction.
    const splitTx = recordTransactionInContext(
      {
        kind: "transaction",
        input: {
          accountId: "acc_main",
          categoryId: null,
          type: "expense",
          amountMinorUnits: 20000,
          name: "Split Groceries",
          occurredAt: new Date(),
          splitEntries: [
            { categoryId: "cat_food", amountMinorUnits: 12000 },
            { categoryId: "cat_coffee", amountMinorUnits: 8000 },
          ],
        },
        preset: {
          saveRequest: {
            includeAmount: true,
          },
        },
      },
      database,
    );
    assert.ok(splitTx.id, "Split transaction must succeed even with preset saveRequest");
    const splitPresetRow = sqlite
      .prepare("SELECT * FROM transaction_presets WHERE transaction_name = ?")
      .get("Split Groceries");
    assert.equal(splitPresetRow, undefined, "Split transaction must not create invalid preset");

    // 3. Cross-currency transfer with preset saveRequest:
    // Create USD account
    const typeId = sqlite.prepare("SELECT id FROM account_types LIMIT 1").get().id;
    sqlite
      .prepare(
        "INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, sort_order, hide_from_selection, hide_from_reports, pocket_enabled, created_at, updated_at) VALUES (?, ?, ?, 'USD', 1000000, ?, 0, 0, 0, 0, 0, ?, ?)",
      )
      .run("acc_usd_r4", "US Bank R4", typeId, Date.now(), Date.now(), Date.now());

    const fxTransfer = recordTransactionInContext(
      {
        kind: "transfer",
        input: {
          fromAccountId: "acc_usd_r4",
          toAccountId: "acc_main",
          amountMinorUnits: 10000,
          destinationAmountMinorUnits: 580000,
          name: "USD to PHP Transfer",
          occurredAt: new Date(),
        },
        preset: {
          saveRequest: {
            includeAmount: true,
          },
        },
      },
      database,
    );
    assert.ok(fxTransfer.transactionGroupId, "Cross-currency transfer must succeed even with preset saveRequest");
    const fxPresetRow = sqlite
      .prepare("SELECT * FROM transaction_presets WHERE transaction_name = ?")
      .get("USD to PHP Transfer");
    assert.equal(fxPresetRow, undefined, "Cross-currency transfer must not create unsupported preset");
  } finally {
    sqlite.close();
  }
});

test("Q3: receipt attachment sync stops when Quick Sync is disabled or syncAttachments is disabled", async () => {
  connectAndMigrate();
  try {
    const { saveQuickSyncConfig } = require("@/infrastructure/sync");
    const attachmentService = require("../services/transaction-attachments.service");

    // 1. When Quick Sync is disabled, syncPendingTransactionAttachments resolves immediately
    saveQuickSyncConfig({ enabled: false, syncAttachments: true });
    let syncPromise = attachmentService.syncPendingTransactionAttachments();
    assert.equal(typeof syncPromise.then, "function");
    await syncPromise;

    // 2. When Quick Sync is enabled but syncAttachments is false, resolves immediately
    saveQuickSyncConfig({ enabled: true, syncAttachments: false });
    syncPromise = attachmentService.syncPendingTransactionAttachments();
    await syncPromise;

    // Reset settings
    saveQuickSyncConfig({ enabled: false, syncAttachments: true });
  } finally {
    sqlite.close();
  }
});





test("BUD-F02: scoped pages expose split category shares without changing full transaction amounts or balances", () => {
  connectAndMigrate();
  const { baseTime } = seedMixedLedger();
  const filter = { type: "expense", categoryIds: ["cat_food", "cat_fee"], categoryAmountScope: true,
    startDate: new Date(baseTime), endDate: new Date(baseTime + 10000) };
  const page = collectAllPages(filter, 1);
  const split = page.items.find(item => item.id === "tx_split");
  assert.equal(split.categoryAmountMinorUnits, -2500);
  assert.equal(split.amountMinorUnits, -3500);
  assert.equal(page.items.find(item => item.id === "tx_tr_fee").categoryAmountMinorUnits, -25);
  assert.ok(page.items.every(item => item.type === "expense"), "Transfer principal never consumes a budget");
  const original = findTransactionListItemById("tx_split", database);
  assert.equal(split.accountBalanceAfterMinorUnits, original.accountBalanceAfterMinorUnits);
  assert.equal(original.categoryAmountMinorUnits, undefined, "Inspection retains full transaction data");
  assert.equal(new Set(page.items.map(item => item.id)).size, page.items.length);
  assert.equal(page.totalCount, page.items.length);
  const exported = getTransactionsForExport(filter, database);
  assert.equal(exported.find(item => item.id === "tx_split").categoryAmountMinorUnits, -2500);
  const ordinary = listTransactionsPage({ filter: { categoryIds: ["cat_food"] } }, database);
  assert.ok(ordinary.items.every(item => item.categoryAmountMinorUnits === undefined));
});

test("BUD-F02: split refunds, legacy parent categories, exact bounds and large category scopes match expense aggregates", () => {
  connectAndMigrate();
  const { baseTime } = seedMixedLedger();
  // A legacy split parent must not match Food when every allocation belongs to Coffee.
  sqlite.prepare("UPDATE transactions SET category_id='cat_food', amount_minor_units=3500 WHERE id='tx_split'").run();
  sqlite.prepare("UPDATE transaction_entries SET category_id='cat_coffee' WHERE transaction_id='tx_split'").run();
  const scope = { type: "expense", categoryIds: ["cat_food"], categoryAmountScope: true,
    startDate: new Date(baseTime), endDate: new Date(baseTime + 10000) };
  assert.ok(listTransactionsPage({ filter: scope }, database).items.every(item => item.id !== "tx_split"));
  sqlite.prepare("UPDATE transaction_entries SET category_id='cat_food' WHERE id='ent_1'").run();
  statements=0;queries=[];
  const large = { ...scope, categoryIds: ["cat_food", ...Array.from({ length: 1001 }, (_, i) => "missing_"+i)] };
  const page=listTransactionsPage({ filter: large, includeTotalCount: true }, database);
  assert.equal(page.items.find(item => item.id === "tx_split").categoryAmountMinorUnits, 2500);
  assert.ok(queries.every(query => query.params.length < 500), "Category scopes use bounded bindings");
  assert.ok(statements < 20, "Supporting reads stay bounded to the page");
  const scopedQuery = queries.find(query => query.sql.includes("json_each") && query.sql.includes("order by"));
  const scopedPlan = sqlite.prepare("EXPLAIN QUERY PLAN " + scopedQuery.sql).all(...scopedQuery.params).map(row => row.detail).join(" | ");
  assert.doesNotMatch(scopedPlan, /TEMP B-TREE/i, scopedPlan);
  assert.match(scopedPlan, /transaction_entries_transaction_id_index/, scopedPlan);
  const { buildTransactionSections } = require("../utils/group-transactions-sections");
  const sections = buildTransactionSections(page.items, "date", "PHP");
  assert.equal(sections.reduce((sum,section)=>sum+section.netMinorUnits,0), page.items.reduce((sum,item)=>sum+item.categoryAmountMinorUnits,0));
  const { getCategoryExpenseTotal } = require("../services/get-category-expense-summary.service");
  const total=getCategoryExpenseTotal({ categoryIds: scope.categoryIds, startDate: scope.startDate, endDate: scope.endDate, targetCurrencyCode: "PHP" }, database);
  assert.equal(-page.items.reduce((sum,item)=>sum+item.categoryAmountMinorUnits,0), total);
  const outside=listTransactionsPage({ filter: { ...scope, startDate: new Date(baseTime+10001) } },database);
  assert.equal(outside.items.length,0);
  const { buildTransactionsCsv }=require("../utils/transactions-csv");
  const csv=buildTransactionsCsv(getTransactionsForExport(scope,database));
  assert.ok(csv.split("\r\n")[0].endsWith(",Selected Category Amount"));
});
