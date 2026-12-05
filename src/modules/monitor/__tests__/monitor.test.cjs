const { test, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const Module = require("node:module");
const { DatabaseSync } = require("node:sqlite");
const ts = require("typescript");

const srcRoot = path.resolve(__dirname, "../../..");
const repoRoot = path.resolve(srcRoot, "..");
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

function registerTsLoader() {
  for (const ext of [".ts", ".tsx"]) {
    require.extensions[ext] = function (mod, filename) {
      const source = fs.readFileSync(filename, "utf8");
      const { outputText } = ts.transpileModule(source, {
        fileName: filename,
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
          jsx: ts.JsxEmit.ReactJSX,
          esModuleInterop: true,
        },
      });
      mod._compile(outputText, filename);
    };
  }
}
registerTsLoader();

function resolveAlias(request) {
  if (!request.startsWith("@/")) return null;
  const base = path.join(srcRoot, request.slice(2));
  for (const candidate of [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.js`,
    path.join(base, "index.ts"),
    path.join(base, "index.tsx"),
  ]) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

const savedEnv = process.env.EXPO_PUBLIC_ENABLE_DEV_MODE;
const savedDev = globalThis.__DEV__;

afterEach(() => {
  Module._resolveFilename = originalResolve;
  Module._load = originalLoad;
  if (savedEnv === undefined) delete process.env.EXPO_PUBLIC_ENABLE_DEV_MODE;
  else process.env.EXPO_PUBLIC_ENABLE_DEV_MODE = savedEnv;
  globalThis.__DEV__ = savedDev;
});

function setupTestDb() {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON;");

  const journal = JSON.parse(
    fs.readFileSync(path.join(repoRoot, "drizzle/meta/_journal.json"), "utf8"),
  );
  for (const entry of journal.entries) {
    const file = path.join(repoRoot, "drizzle", `${entry.tag}.sql`);
    const sql = fs.readFileSync(file, "utf8");
    for (const stmt of sql.split("--> statement-breakpoint")) {
      const trimmed = stmt.trim();
      if (trimmed) {
        db.exec(trimmed);
      }
    }
  }

  return db;
}

function loadProductionMonitor(db) {
  globalThis.__DEV__ = true;
  process.env.EXPO_PUBLIC_ENABLE_DEV_MODE = "true";

  const mockedIds = new Set([
    "expo-sqlite",
    "react-native",
    "@/infrastructure/database/client",
    "@/modules/settings",
  ]);

  Module._resolveFilename = function (request, parent, isMain, opts) {
    if (mockedIds.has(request)) return request;
    const aliased = resolveAlias(request);
    if (aliased) return aliased;
    return originalResolve.call(this, request, parent, isMain, opts);
  };

  Module._load = function (request, parent, isMain) {
    if (request === "expo-sqlite") return { openDatabaseSync: () => ({}) };
    if (request === "react-native") {
      return { DeviceEventEmitter: { emit: () => {} } };
    }
    if (request === "@/infrastructure/database/client") {
      return {
        DATABASE_NAME: "finance.db",
        sqliteDatabase: {
          getFirstSync: (sql) => db.prepare(sql).get() ?? null,
          getAllSync: (sql) => db.prepare(sql).all(),
          prepareSync: (sql) => {
            const stmt = db.prepare(sql);
            return {
              getColumnNamesSync: () => stmt.columns().map((c) => c.name),
              finalizeSync: () => {},
            };
          },
          runSync: (sql) => {
            const info = db.prepare(sql).run();
            return {
              changes: Number(info.changes ?? 0),
              lastInsertRowId: Number(info.lastInsertRowid ?? 0),
            };
          },
        },
      };
    }
    if (request === "@/modules/settings") {
      return { invalidateExperiencePreferencesCache: () => {} };
    }
    return originalLoad.call(this, request, parent, isMain);
  };

  for (const rel of [
    "modules/monitor/utils/collect-query-result-columns.ts",
    "modules/monitor/repositories/monitor.repository.ts",
    "modules/monitor/services/execute-monitor-query.service.ts",
  ]) {
    delete require.cache[path.join(srcRoot, rel)];
  }

  return {
    ...require(
      path.join(srcRoot, "modules/monitor/utils/collect-query-result-columns.ts"),
    ),
    ...require(
      path.join(srcRoot, "modules/monitor/repositories/monitor.repository.ts"),
    ),
    ...require(
      path.join(
        srcRoot,
        "modules/monitor/services/execute-monitor-query.service.ts",
      ),
    ),
  };
}

test("monitor: getAllTables discovers schema tables and row/column metadata through monitor.repository", () => {
  const db = setupTestDb();
  const { getAllTables } = loadProductionMonitor(db);

  const tables = getAllTables();
  const tableNames = tables.map((t) => t.name);

  assert.ok(tableNames.includes("accounts"), "Must include accounts table");
  assert.ok(tableNames.includes("account_types"), "Must include account_types table");
  assert.ok(tableNames.includes("categories"), "Must include categories table");
  assert.ok(tableNames.includes("transactions"), "Must include transactions table");
  assert.ok(tableNames.includes("settings"), "Must include settings table");
  assert.ok(
    !tableNames.some((n) => n.startsWith("sqlite_")),
    "Must exclude internal sqlite_ tables",
  );

  const txTable = tables.find((t) => t.name === "transactions");
  assert.ok(txTable, "transactions metadata must be present");
  assert.ok(txTable.sql.toUpperCase().includes("CREATE TABLE"));
  const colNames = txTable.columns.map((c) => c.name);
  for (const requiredCol of [
    "id",
    "account_id",
    "category_id",
    "transaction_group_id",
    "type",
    "amount_minor_units",
    "occurred_at",
  ]) {
    assert.ok(colNames.includes(requiredCol), `Missing column ${requiredCol}`);
  }
  const idCol = txTable.columns.find((c) => c.name === "id");
  assert.equal(idCol.pk, 1, "id must be primary key");
  db.close();
});

test("monitor: getTableData and executeMonitorQuery read rows, columns, and timing through production service/repository", () => {
  const db = setupTestDb();
  const now = Date.now();
  db.exec(`
    INSERT INTO categories (id, name, type, icon, is_system, created_at, updated_at)
    VALUES ('cat_t1', 'Dining Out', 'expense', 'utensils', 0, ${now}, ${now}),
           ('cat_t2', 'Internet', 'expense', 'wifi', 0, ${now}, ${now});
  `);

  const { getTableData, executeMonitorQuery } = loadProductionMonitor(db);

  const page = getTableData("categories", 50, 0);
  assert.ok(page.totalCount >= 2);
  assert.ok(page.columns.includes("id"));
  assert.ok(page.columns.includes("name"));

  const queryRes = executeMonitorQuery(
    "SELECT id, name, type FROM categories WHERE is_system = 0 ORDER BY id ASC;",
  );
  assert.equal(queryRes.isWrite, false);
  assert.equal(queryRes.rowCount, 2);
  assert.deepEqual(queryRes.columns, ["id", "name", "type"]);
  assert.equal(queryRes.rows[0].id, "cat_t1");
  assert.equal(queryRes.rows[1].id, "cat_t2");
  assert.equal(typeof queryRes.executionTimeMs, "number");
  db.close();
});

test("monitor: collectQueryResultColumns merges sparse row keys in first-seen order", () => {
  const db = setupTestDb();
  const { collectQueryResultColumns } = loadProductionMonitor(db);

  assert.deepEqual(collectQueryResultColumns([]), []);
  assert.deepEqual(
    collectQueryResultColumns([
      { id: "1", name: "Cash" },
      { id: "2", name: "Bank", note: "Main", archived: 0 },
      { id: "3", currency_code: "PHP", note: "Extra" },
    ]),
    ["id", "name", "note", "archived", "currency_code"],
  );
  db.close();
});

test("Q-MON02: monitor public barrel exports only SqliteMonitorScreen and types (no raw repository exports)", () => {
  const barrelSource = fs.readFileSync(
    path.join(srcRoot, "modules/monitor/index.ts"),
    "utf8",
  );
  assert.ok(barrelSource.includes("SqliteMonitorScreen"));
  assert.ok(!barrelSource.includes("monitor.repository"));
  assert.ok(!barrelSource.includes("executeRawQuery"));
  assert.ok(!barrelSource.includes("getAllTables"));
  assert.ok(!barrelSource.includes("getTableData"));
});
