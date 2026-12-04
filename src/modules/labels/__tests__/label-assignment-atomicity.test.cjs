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

require.extensions[".ts"] = (module, filename) => {
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: filename,
  }).outputText;
  module._compile(code, filename);
};

const { drizzle } = require("drizzle-orm/expo-sqlite");
const schema = require("@/infrastructure/database/schema");
const { assignTransactionLabels } = require("../services/assign-transaction-labels.service.ts");
const { reorderLabels } = require("../services/reorder-labels.service.ts");
const { setTransactionLabels } = require("../repositories/transaction-labels.repository.ts");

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
  executedQueries = [];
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

function seedBaseTransaction() {
  const now = Date.now();
  const typeId = sqlite.prepare("SELECT id FROM account_types LIMIT 1").get().id;
  sqlite
    .prepare(
      "INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, sort_order, created_at, updated_at) VALUES ('acc_1', 'Cash', ?, 'PHP', 0, ?, 0, 0, ?, ?)",
    )
    .run(typeId, now, now, now);
  sqlite
    .prepare(
      "INSERT INTO categories (id, name, type, icon, is_system, created_at, updated_at) VALUES ('cat_1', 'Food', 'expense', 'utensils', 1, ?, ?)",
    )
    .run(now, now);
  sqlite
    .prepare(
      "INSERT INTO transactions (id, account_id, category_id, type, amount_minor_units, name, occurred_at, created_at, updated_at) VALUES ('tx_1', 'acc_1', 'cat_1', 'expense', -100, 'Coffee', ?, ?, ?)",
    )
    .run(now, now, now);
}

function listLinkedLabelIds(transactionId = "tx_1") {
  return sqlite
    .prepare(
      "SELECT label_id FROM transaction_labels WHERE transaction_id = ? ORDER BY label_id",
    )
    .all(transactionId)
    .map((row) => row.label_id);
}

function listLabelSortOrders() {
  return sqlite
    .prepare("SELECT id, sort_order FROM labels ORDER BY sort_order")
    .all();
}

test("LAB-F05: standalone assignment rolls back when a link insert fails", () => {
  connectAndMigrate();
  seedBaseTransaction();
  const now = Date.now();
  sqlite
    .prepare(
      "INSERT INTO labels (id, name, name_compare_key, sort_order, is_archived, created_at, updated_at) VALUES ('lbl_work', 'Work', 'work', 1, 0, ?, ?), ('lbl_bad', 'Bad', 'bad', 2, 0, ?, ?)",
    )
    .run(now, now, now, now);
  sqlite
    .prepare(
      "INSERT INTO transaction_labels (transaction_id, label_id, created_at) VALUES ('tx_1', 'lbl_work', ?)",
    )
    .run(now);
  sqlite.exec(
    "CREATE TEMP TRIGGER lab_f05_block_bad BEFORE INSERT ON transaction_labels WHEN NEW.label_id = 'lbl_bad' BEGIN SELECT RAISE(ABORT, 'blocked link'); END;",
  );

  assert.throws(
    () => assignTransactionLabels("tx_1", ["lbl_bad", "lbl_work"]),
    /blocked link/,
  );
  assert.deepEqual(listLinkedLabelIds(), ["lbl_work"]);
});

test("LAB-F05: caller-owned assignment participates in outer rollback without nested transactions", () => {
  connectAndMigrate();
  seedBaseTransaction();
  const now = Date.now();
  sqlite
    .prepare(
      "INSERT INTO labels (id, name, name_compare_key, sort_order, is_archived, created_at, updated_at) VALUES ('lbl_work', 'Work', 'work', 1, 0, ?, ?), ('lbl_travel', 'Travel', 'travel', 2, 0, ?, ?)",
    )
    .run(now, now, now, now);
  sqlite
    .prepare(
      "INSERT INTO transaction_labels (transaction_id, label_id, created_at) VALUES ('tx_1', 'lbl_work', ?)",
    )
    .run(now);
  sqlite.exec(
    "CREATE TEMP TRIGGER lab_f05_block_travel BEFORE INSERT ON transaction_labels WHEN NEW.label_id = 'lbl_travel' BEGIN SELECT RAISE(ABORT, 'blocked link'); END;",
  );

  assert.throws(() => {
    database.transaction((tx) => {
      assignTransactionLabels("tx_1", ["lbl_travel", "lbl_work"], tx);
    });
  }, /blocked link/);
  assert.deepEqual(listLinkedLabelIds(), ["lbl_work"]);

  sqlite.exec("DROP TRIGGER IF EXISTS lab_f05_block_travel;");
  database.transaction((tx) => {
    assignTransactionLabels("tx_1", ["lbl_travel", "lbl_work"], tx);
  });
  assert.deepEqual(listLinkedLabelIds(), ["lbl_travel", "lbl_work"]);
});

test("LAB-F05: standalone reorder rolls back when a later sort update fails", () => {
  connectAndMigrate();
  const now = Date.now();
  sqlite
    .prepare(
      "INSERT INTO labels (id, name, name_compare_key, sort_order, is_archived, created_at, updated_at) VALUES ('lbl_a', 'A', 'a', 1, 0, ?, ?), ('lbl_b', 'B', 'b', 2, 0, ?, ?), ('lbl_c', 'C', 'c', 3, 0, ?, ?)",
    )
    .run(now, now, now, now, now, now);
  sqlite.exec(
    "CREATE TEMP TRIGGER lab_f05_block_sort_2 BEFORE UPDATE ON labels WHEN NEW.sort_order = 2 BEGIN SELECT RAISE(ABORT, 'blocked sort'); END;",
  );

  assert.throws(
    () => reorderLabels(["lbl_c", "lbl_a", "lbl_b"]),
    /blocked sort/,
  );
  assert.deepEqual(
    listLabelSortOrders().map((row) => [row.id, row.sort_order]),
    [
      ["lbl_a", 1],
      ["lbl_b", 2],
      ["lbl_c", 3],
    ],
  );
});

test("LAB-F05: label membership lookup chunks at 500 IDs", () => {
  connectAndMigrate();
  seedBaseTransaction();
  const now = Date.now();
  const insertLabel = sqlite.prepare(
    "INSERT INTO labels (id, name, name_compare_key, sort_order, is_archived, created_at, updated_at) VALUES (?, ?, ?, ?, 0, ?, ?)",
  );
  const ids = [];
  sqlite.exec("BEGIN;");
  for (let i = 0; i < 501; i += 1) {
    const id = `lbl_${String(i).padStart(4, "0")}`;
    ids.push(id);
    insertLabel.run(id, `Tag ${i}`, `tag ${i}`, i + 1, now, now);
  }
  sqlite.exec("COMMIT;");

  executedQueries = [];
  setTransactionLabels("tx_1", ids, database);
  const lookupQueries = executedQueries.filter(
    (query) => /labels/i.test(query) && /\bin\s*\(/i.test(query),
  );
  assert.equal(
    lookupQueries.length,
    2,
    `expected 2 chunked label lookups, got ${lookupQueries.length}`,
  );
  assert.equal(listLinkedLabelIds().length, 501);
});