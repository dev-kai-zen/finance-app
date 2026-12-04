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

const { searchNotes } = require("@/modules/notes/services/search-notes.service.ts");
const {
  searchAccounts,
  searchPockets,
} = require("@/modules/accounts/services/search-accounts.service.ts");
const {
  searchCategories,
} = require("@/modules/categories/services/search-categories.service.ts");
const {
  searchBudgets,
} = require("@/modules/budgets/services/search-budgets.service.ts");
const {
  searchGoals,
} = require("@/modules/goals/services/search-goals.service.ts");
const {
  searchSubscriptions,
} = require("@/modules/subscriptions/services/search-subscriptions.service.ts");
const {
  searchScheduledTransactions,
} = require("@/modules/scheduled-transactions/services/search-scheduled-transactions.service.ts");
const {
  searchLabels,
} = require("@/modules/labels/services/search-labels.service.ts");
const {
  searchTransactions,
} = require("@/modules/transactions/services/search-transactions.service.ts");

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
      executedQueries.push(query);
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
        executeForRawResultSync(params = []) {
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

function seedLargeMixedFixture() {
  connectAndMigrate();

  const now = Date.UTC(2026, 11, 1, 10, 0, 0);
  const typeId = sqlite.prepare("SELECT id FROM account_types LIMIT 1").get().id;

  sqlite
    .prepare(
      "INSERT OR IGNORE INTO hex_colors (id, name, hex, is_system, created_at, updated_at) VALUES (?, ?, ?, 1, ?, ?)",
    )
    .run("color_blue", "Blue", "#2563EB", now, now);

  // Seed 15 accounts + 15 pockets
  const insertAccount = sqlite.prepare(
    "INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, sort_order, hide_from_selection, hide_from_reports, pocket_enabled, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?, 0, 0, 1, ?, ?)",
  );
  const insertPocket = sqlite.prepare(
    "INSERT INTO pockets (id, account_id, name, is_archived, sort_order, created_at, updated_at) VALUES (?, ?, ?, 0, ?, ?, ?)",
  );
  for (let i = 1; i <= 15; i += 1) {
    const pad = String(i).padStart(2, "0");
    insertAccount.run(`acc_${pad}`, `Match Account ${pad}`, typeId, "PHP", 100000, now, i, now, now);
    insertPocket.run(`poc_${pad}`, `acc_${pad}`, `Match Pocket ${pad}`, i, now, now);
  }
  insertAccount.run("acc_wild", "50% _Bonus\\Wallet", typeId, "USD", 5000, now, 99, now, now);

  // Seed 15 categories + 15 budgets
  const insertCategory = sqlite.prepare(
    "INSERT INTO categories (id, name, type, icon, hex_colors_id, is_system, sort_order, created_at, updated_at) VALUES (?, ?, 'expense', 'tag', 'color_blue', 0, ?, ?, ?)",
  );
  const insertBudget = sqlite.prepare(
    "INSERT INTO category_budgets (id, category_id, is_enabled, amount_minor_units, currency_code, frequency, start_date, allow_rollover, rollover_mode, notify_on_exceeded, created_at, updated_at) VALUES (?, ?, 1, ?, 'PHP', 'monthly', ?, 0, 'positive_only', 1, ?, ?)",
  );
  for (let i = 1; i <= 15; i += 1) {
    const pad = String(i).padStart(2, "0");
    insertCategory.run(`cat_${pad}`, `Match Category ${pad}`, i, now, now);
    insertBudget.run(`bud_${pad}`, `cat_${pad}`, 10000 * i, now, now, now);
  }

  // Seed 15 goals
  const insertGoal = sqlite.prepare(
    "INSERT INTO goals (id, name, target_amount_minor_units, currency_code, status, sort_order, created_at, updated_at) VALUES (?, ?, ?, 'PHP', 'in_progress', ?, ?, ?)",
  );
  for (let i = 1; i <= 15; i += 1) {
    const pad = String(i).padStart(2, "0");
    insertGoal.run(`goal_${pad}`, `Match Goal ${pad}`, 50000 * i, i, now, now);
  }

  // Seed 1,500 active notes (each with a 2KB body) + 1 deleted note + 1 wildcard note
  const longBody = "Match body ".repeat(200); // > 2KB each
  sqlite.exec("BEGIN;");
  const insertNote = sqlite.prepare(
    "INSERT INTO notes (id, title, content, color, is_pinned, created_at, updated_at, deleted_at) VALUES (?, ?, ?, '#F59E0B', ?, ?, ?, ?)",
  );
  for (let i = 1; i <= 1500; i += 1) {
    const pad = String(i).padStart(4, "0");
    insertNote.run(
      `note_${pad}`,
      `Match Note ${pad}`,
      longBody,
      i === 1 ? 1 : 0,
      now + i,
      now + i,
      null,
    );
  }
  insertNote.run("note_deleted", "Match Deleted Note", "Match hidden", 0, now + 9999, now + 9999, now + 9999);
  insertNote.run("note_wild", "Tax 100% _literal\\path", "Special chars", 0, now + 5000, now + 5000, null);
  sqlite.exec("COMMIT;");

  // Seed 12 subscriptions (10 active + 2 archived)
  const insertSub = sqlite.prepare(
    "INSERT INTO subscriptions (id, name, status, amount_minor_units, currency_code, billing_cycle, billing_cycle_interval, first_billing_date, next_renewal_date, account_id, category_id, auto_post, reminder_lead_days, notes, created_at, updated_at, archived_at) VALUES (?, ?, 'active', ?, 'PHP', 'monthly', 1, ?, ?, 'acc_01', 'cat_01', 0, '[1,3]', ?, ?, ?, ?)",
  );
  for (let i = 1; i <= 10; i += 1) {
    const pad = String(i).padStart(2, "0");
    insertSub.run(`sub_${pad}`, `Match Sub ${pad}`, 49900, now, now + i * 86400000, "Match note", now, now, null);
  }
  insertSub.run("sub_arch_1", "ArchivedOnlySub", 19900, now, now, "archived", now, now, now);

  // Seed 12 scheduled transactions (10 active + 1 archived)
  const insertSched = sqlite.prepare(
    "INSERT INTO transaction_schedules (id, status, transaction_type, account_id, category_id, amount_minor_units, currency_code, name, note, frequency, interval_count, starts_at, time_zone, end_mode, weekend_policy, auto_post, anchor_occurrence_number, next_occurrence_number, archived_at, created_at, updated_at) VALUES (?, 'active', 'expense', 'acc_01', 'cat_01', -1500, 'PHP', ?, ?, 'monthly', 1, ?, 'Asia/Manila', 'never', 'exact', 0, 1, 1, ?, ?, ?)",
  );
  for (let i = 1; i <= 10; i += 1) {
    const pad = String(i).padStart(2, "0");
    insertSched.run(`sched_${pad}`, `Match Schedule ${pad}`, "recurring", now, null, now + i, now + i);
  }
  insertSched.run("sched_arch_1", "ArchivedOnlySched", "old", now, now, now, now);

  // Seed 12 active labels + 1 archived label
  const insertLabel = sqlite.prepare(
    "INSERT INTO labels (id, name, name_compare_key, color, sort_order, is_archived, created_at, updated_at) VALUES (?, ?, ?, '#6366F1', ?, ?, ?, ?)",
  );
  for (let i = 1; i <= 12; i += 1) {
    const pad = String(i).padStart(2, "0");
    const name = `Match Label ${pad}`;
    insertLabel.run(`lbl_${pad}`, name, name.toLowerCase(), i, 0, now, now);
  }
  insertLabel.run(
    "lbl_arch",
    "Match Archived Label",
    "match archived label",
    99,
    1,
    now,
    now,
  );

  // Seed 20 transactions
  const insertTx = sqlite.prepare(
    "INSERT INTO transactions (id, account_id, category_id, type, amount_minor_units, currency_code, name, note, occurred_at, created_at, updated_at, deleted_at) VALUES (?, 'acc_01', 'cat_01', 'expense', -1000, 'PHP', ?, 'match tx', ?, ?, ?, NULL)",
  );
  for (let i = 1; i <= 20; i += 1) {
    const pad = String(i).padStart(2, "0");
    insertTx.run(`tx_${pad}`, `Match Tx ${pad}`, now + i * 1000, now + i * 1000, now + i * 1000);
  }
}

test("GSQE-F03: 1,500 notes search executes 1 bounded SQL statement, 0 attachment reads, <=8 rows, and bounded snippet", () => {
  seedLargeMixedFixture();
  executedQueries = [];

  const results = searchNotes("match", 8, database);

  assert.equal(executedQueries.length, 1, "searchNotes must run exactly 1 SQL statement");
  assert.doesNotMatch(
    executedQueries[0],
    /note_attachments/i,
    "searchNotes must never query note_attachments",
  );
  assert.equal(results.length, 8, "searchNotes must enforce SQL LIMIT 8");
  assert.equal(results[0].id, "note_0001", "Pinned note sorts first deterministically");
  assert.ok(
    results.every((n) => n.id !== "note_deleted"),
    "Deleted notes must be excluded",
  );
  assert.ok(
    results.every((n) => n.contentPreview.length <= 80),
    "Note content must be SQL-truncated (never hydrating full 2KB bodies)",
  );
  assert.equal("attachments" in results[0], false, "No attachments array hydrated");
});

test("GSQE-F03: all 10 bounded search services execute 1 SQL statement each with zero balance/spending/attachment side queries", () => {
  seedLargeMixedFixture();
  executedQueries = [];

  const accountsRes = searchAccounts("match", 8, database);
  const pocketsRes = searchPockets("match", 8, database);
  const categoriesRes = searchCategories("match", 8, database);
  const budgetsRes = searchBudgets("match", 8, database);
  const goalsRes = searchGoals("match", 8, database);
  const notesRes = searchNotes("match", 8, database);
  const subsRes = searchSubscriptions("match", 8, database);
  const schedsRes = searchScheduledTransactions("match", 8, database);
  const labelsRes = searchLabels("match", 8, database);
  const txRes = searchTransactions("match", 8, database);

  assert.equal(
    executedQueries.length,
    10,
    `Whole-modal search across all 10 domains must execute exactly 10 SQL statements (got ${executedQueries.length})`,
  );

  // Every domain enforces LIMIT 8
  assert.equal(accountsRes.length, 8);
  assert.equal(pocketsRes.length, 8);
  assert.equal(categoriesRes.length, 8);
  assert.equal(budgetsRes.length, 8);
  assert.equal(goalsRes.length, 8);
  assert.equal(notesRes.length, 8);
  assert.equal(subsRes.length, 8);
  assert.equal(schedsRes.length, 8);
  assert.equal(labelsRes.length, 8);
  assert.equal(txRes.length, 8);

  // Non-transaction queries (first 9) must never touch transactions, note_attachments, budget_monthly_targets, goal_accounts, subscription_payments, or transaction_labels
  const nonTxSql = executedQueries.slice(0, 9).join("\n");
  assert.doesNotMatch(nonTxSql, /\btransactions\b/i, "Non-tx searches must not scan transactions ledger");
  assert.doesNotMatch(nonTxSql, /note_attachments/i, "Notes search must not touch note_attachments");
  assert.doesNotMatch(nonTxSql, /budget_monthly_targets/i, "Budgets search must not read monthly targets");
  assert.doesNotMatch(nonTxSql, /goal_accounts|goal_pockets/i, "Goals search must not read goal links");
  assert.doesNotMatch(nonTxSql, /subscription_payments/i, "Subscriptions search must not read payments");
  assert.doesNotMatch(nonTxSql, /transaction_labels/i, "Labels search must not run usage subqueries");
  assert.doesNotMatch(nonTxSql, /transaction_schedule_occurrences/i, "Schedules search must stay read-only");

  // Archived visibility parity preserved
  assert.ok(labelsRes.every((l) => l.id !== "lbl_arch"), "Archived labels excluded");
  assert.equal(searchSubscriptions("ArchivedOnlySub", 8, database).length, 1, "Archived subscriptions remain searchable");
  assert.equal(searchScheduledTransactions("ArchivedOnlySched", 8, database).length, 1, "Archived schedules remain searchable");
});

test("GSQE-F03: literal wildcard escaping (%, _, \\) works across bounded domain searches", () => {
  seedLargeMixedFixture();

  // Searching "%" must match only literal "%" rows, NOT all 1,500 notes or all 16 accounts
  const percentNotes = searchNotes("%", 8, database);
  assert.deepEqual(
    percentNotes.map((n) => n.id),
    ["note_wild"],
  );

  const underscoreNotes = searchNotes("_literal", 8, database);
  assert.deepEqual(
    underscoreNotes.map((n) => n.id),
    ["note_wild"],
  );

  const backslashNotes = searchNotes("\\path", 8, database);
  assert.deepEqual(
    backslashNotes.map((n) => n.id),
    ["note_wild"],
  );

  const percentAccounts = searchAccounts("50% _bonus\\wallet", 8, database);
  assert.deepEqual(
    percentAccounts.map((a) => a.id),
    ["acc_wild"],
  );
});
