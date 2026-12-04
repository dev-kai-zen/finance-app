const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");
const { DatabaseSync } = require("node:sqlite");

const root = path.resolve(__dirname, "../../..");
let sqlite;
let database;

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

require.extensions[".ts"] = function (module, filename) {
  const content = fs.readFileSync(filename, "utf8");
  const result = ts.transpileModule(content, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: filename,
  });
  module._compile(result.outputText, filename);
};

const { drizzle } = require("drizzle-orm/expo-sqlite");
const schema = require("@/infrastructure/database/schema");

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
          const stmt = sqlite.prepare(query);
          const rows = stmt.all(...params);
          return { getAllSync: () => rows.map((row) => Object.values(row)) };
        },
        finalizeSync() {},
      };
    },
  };

  database = drizzle(adapter, { schema });
}

function seedBaseAccounts(now) {
  const typeId = sqlite.prepare("SELECT id FROM account_types LIMIT 1").get().id;
  sqlite
    .prepare(
      "INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, sort_order, hide_from_selection, hide_from_reports, pocket_enabled, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 0, 0, 0, 0, 0, ?, ?)",
    )
    .run("acc_a", "Account A", typeId, "PHP", 0, now, now, now);
  sqlite
    .prepare(
      "INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, sort_order, hide_from_selection, hide_from_reports, pocket_enabled, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 0, 1, 0, 0, 0, ?, ?)",
    )
    .run("acc_b", "Account B", typeId, "PHP", 0, now, now, now);
  sqlite
    .prepare(
      "INSERT INTO categories (id, name, type, icon, is_system, sort_order, created_at, updated_at) VALUES (?, ?, 'expense', 'tag', 0, 0, ?, ?)",
    )
    .run("cat_fee", "Fees", now, now);
}

function insertExpense(id, now) {
  sqlite
    .prepare(
      "INSERT INTO transactions (id, account_id, category_id, type, currency_code, amount_minor_units, name, occurred_at, created_at, updated_at) VALUES (?, 'acc_a', 'cat_fee', 'expense', 'PHP', -100, ?, ?, ?, ?)",
    )
    .run(id, `Expense ${id}`, now, now, now);
}

test("SUP-F07: linked transfer fee counts as one activity with the transfer", () => {
  connectAndMigrate();
  const now = Date.UTC(2026, 0, 15);
  seedBaseAccounts(now);

  for (let i = 1; i <= 8; i += 1) {
    insertExpense(`exp_${i}`, now + i);
  }

  const groupId = "grp_transfer_fee";
  sqlite
    .prepare(
      "INSERT INTO transactions (id, account_id, transaction_group_id, type, currency_code, amount_minor_units, name, occurred_at, created_at, updated_at) VALUES ('tx_out', 'acc_a', ?, 'transfer', 'PHP', -5000, 'Transfer out', ?, ?, ?)",
    )
    .run(groupId, now + 20, now, now);
  sqlite
    .prepare(
      "INSERT INTO transactions (id, account_id, transaction_group_id, type, currency_code, amount_minor_units, name, occurred_at, created_at, updated_at) VALUES ('tx_in', 'acc_b', ?, 'transfer', 'PHP', 5000, 'Transfer in', ?, ?, ?)",
    )
    .run(groupId, now + 20, now, now);
  sqlite
    .prepare(
      "INSERT INTO transactions (id, account_id, category_id, transaction_group_id, type, currency_code, amount_minor_units, name, occurred_at, created_at, updated_at) VALUES ('tx_fee', 'acc_a', 'cat_fee', ?, 'expense', 'PHP', -250, 'Transfer Fee', ?, ?, ?)",
    )
    .run(groupId, now + 20, now, now);

  const {
    calculateTransactionStats,
    countReviewMilestoneActivityUnits,
  } = require("../repositories/transactions.repository");
  const { hasReviewMilestoneActivityThreshold } = require("../services/review-milestone-activity.service");

  const legacyCount = calculateTransactionStats().transactionCount;
  const activityUnits = countReviewMilestoneActivityUnits();

  assert.equal(legacyCount, 10);
  assert.equal(activityUnits, 9);
  assert.equal(hasReviewMilestoneActivityThreshold(10), false);
  assert.equal(hasReviewMilestoneActivityThreshold(9), true);
});

test("SUP-F07: trashed rows are excluded from milestone activity units", () => {
  connectAndMigrate();
  const now = Date.UTC(2026, 0, 16);
  seedBaseAccounts(now);
  for (let i = 1; i <= 10; i += 1) {
    insertExpense(`exp_${i}`, now + i);
  }
  sqlite
    .prepare("UPDATE transactions SET deleted_at = ? WHERE id = 'exp_10'")
    .run(now);

  const { countReviewMilestoneActivityUnits } = require("../repositories/transactions.repository");
  assert.equal(countReviewMilestoneActivityUnits(), 9);
});