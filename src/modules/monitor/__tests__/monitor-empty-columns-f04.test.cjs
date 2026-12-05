const { test, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const { DatabaseSync } = require("node:sqlite");
const { I18n } = require("i18n-js");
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

const enI18n = new I18n({
  en: {
    monitor: require(path.join(srcRoot, "infrastructure/localization/translations/locales/en/monitor.ts")).monitor,
    common: require(path.join(srcRoot, "infrastructure/localization/translations/locales/en/common.ts")).common,
  },
});
enI18n.locale = "en";
const enT = (key, options) => enI18n.t(key, options);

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

function createMigratedDb() {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON;");
  const journal = JSON.parse(
    fs.readFileSync(path.join(repoRoot, "drizzle/meta/_journal.json"), "utf8"),
  );
  for (const entry of journal.entries) {
    const sql = fs.readFileSync(
      path.join(repoRoot, "drizzle", `${entry.tag}.sql`),
      "utf8",
    );
    for (const stmt of sql.split("--> statement-breakpoint")) {
      const trimmed = stmt.trim();
      if (trimmed) db.exec(trimmed);
    }
  }
  return db;
}

function collectNodes(node, out = []) {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const item of node) collectNodes(item, out);
    return out;
  }
  out.push(node);
  if (node.props && node.props.children !== undefined) {
    collectNodes(node.props.children, out);
  }
  return out;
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

function setupExpoSqliteHarness(db, options = {}) {
  const createdStatements = [];
  const throwOnGetColumnNames = Boolean(options.throwOnGetColumnNames);

  globalThis.__DEV__ = true;
  process.env.EXPO_PUBLIC_ENABLE_DEV_MODE = "true";

  class FaithfulExpoStatement {
    constructor(nodeStmt) {
      this._nodeStmt = nodeStmt;
      this.finalized = false;
      this.columnNamesCalled = false;
      createdStatements.push(this);
    }
    // Mirrors Expo SDK 57 SQLiteStatement: ONLY getColumnNamesSync() exists (no getColumnNames)
    getColumnNamesSync() {
      this.columnNamesCalled = true;
      if (throwOnGetColumnNames) {
        throw new Error("Simulated getColumnNamesSync error");
      }
      return this._nodeStmt.columns().map((c) => c.name);
    }
    finalizeSync() {
      this.finalized = true;
    }
  }

  class FaithfulExpoDatabase {
    constructor(nodeDb) {
      this.nativeDatabase = nodeDb;
    }
    getAllSync(sql) {
      return this.nativeDatabase.prepare(sql).all();
    }
    getFirstSync(sql) {
      return this.nativeDatabase.prepare(sql).get() ?? null;
    }
    runSync(sql) {
      const info = this.nativeDatabase.prepare(sql).run();
      return {
        changes: Number(info.changes ?? 0),
        lastInsertRowId: Number(info.lastInsertRowid ?? 0),
      };
    }
    prepareSync(sql) {
      // Explicitly requires bound `this` just like expo-sqlite SQLiteDatabase.js
      if (!this || !this.nativeDatabase) {
        throw new TypeError(
          "Cannot read properties of undefined (reading 'nativeDatabase')",
        );
      }
      return new FaithfulExpoStatement(this.nativeDatabase.prepare(sql));
    }
  }

  const sqliteDatabase = new FaithfulExpoDatabase(db);
  const theme = {
    colors: {
      border: "#E5E7EB",
      surfaceMuted: "#F3F4F6",
      textPrimary: "#111827",
      textSecondary: "#4B5563",
    },
  };
  const jsxRuntime = {
    jsx: (type, props) => ({ type, props: props || {} }),
    jsxs: (type, props) => ({ type, props: props || {} }),
    Fragment: "Fragment",
  };

  const mockedIds = new Set([
    "expo-sqlite",
    "react",
    "react/jsx-runtime",
    "react-native",
    "@/infrastructure/database/client",
    "@/infrastructure/localization",
    "@/components",
    "@/hooks/use-app-theme",
  ]);

  Module._resolveFilename = function (request, parent, isMain, opts) {
    if (mockedIds.has(request)) return request;
    const aliased = resolveAlias(request);
    if (aliased) return aliased;
    return originalResolve.call(this, request, parent, isMain, opts);
  };

  Module._load = function (request, parent, isMain) {
    if (request === "expo-sqlite") return { openDatabaseSync: () => ({}) };
    if (request === "react") {
      return {
        memo: (c) => c,
        useCallback: (fn) => fn,
      };
    }
    if (request === "react/jsx-runtime") return jsxRuntime;
    if (request === "react-native") {
      return {
        FlatList: "FlatList",
        ScrollView: "ScrollView",
        StyleSheet: { create: (s) => s },
        Text: "Text",
        View: "View",
      };
    }
    if (request === "@/infrastructure/database/client") {
      return { DATABASE_NAME: "finance.db", sqliteDatabase };
    }
    if (request === "@/infrastructure/localization") {
      return { useLocalization: () => ({ locale: "en", t: enT }) };
    }
    if (request === "@/components") {
      return { HorizontalScrollView: "HorizontalScrollView" };
    }
    if (request === "@/hooks/use-app-theme") {
      return { useThemeStyles: (factory) => factory(theme) };
    }
    return originalLoad.call(this, request, parent, isMain);
  };

  for (const rel of [
    "modules/monitor/repositories/monitor.repository.ts",
    "modules/monitor/components/monitor-query-result-grid.tsx",
  ]) {
    delete require.cache[path.join(srcRoot, rel)];
  }

  return {
    createdStatements,
    repo: require(path.join(
      srcRoot,
      "modules/monitor/repositories/monitor.repository.ts",
    )),
    gridMod: require(path.join(
      srcRoot,
      "modules/monitor/components/monitor-query-result-grid.tsx",
    )),
  };
}

test("MON-F04: 0-row SELECT preserves column names using bound prepareSync + getColumnNamesSync and finalizes statement", () => {
  const db = createMigratedDb();
  const { repo, gridMod, createdStatements } = setupExpoSqliteHarness(db);

  const res = repo.executeRawQuery(
    "SELECT id, name, currency_code FROM accounts WHERE 1 = 0;",
  );

  assert.deepEqual(res.columns, ["id", "name", "currency_code"]);
  assert.deepEqual(res.rows, []);
  assert.equal(res.rowCount, 0);
  assert.equal(createdStatements.length, 1);
  assert.equal(createdStatements[0].columnNamesCalled, true);
  assert.equal(createdStatements[0].finalized, true);

  // MonitorQueryResultGrid renders the column headers and "No rows returned." (not "0 columns returned.")
  const tree = gridMod.MonitorQueryResultGrid({
    columns: res.columns,
    rows: res.rows,
  });
  const texts = collectNodes(tree)
    .filter((n) => n.type === "Text")
    .map((n) => String(n.props.children));

  assert.ok(texts.includes("id"));
  assert.ok(texts.includes("name"));
  assert.ok(texts.includes("currency_code"));
  assert.ok(texts.includes("No rows returned."));
  assert.equal(
    texts.some((t) => t.includes("0 columns returned")),
    false,
  );
});

test("MON-F04: 0-row WITH CTE and 0-row UPDATE RETURNING also preserve column names and finalize statements", () => {
  const db = createMigratedDb();
  const { repo, createdStatements } = setupExpoSqliteHarness(db);

  const cteRes = repo.executeRawQuery(
    "WITH empty_cte AS (SELECT id, name FROM accounts WHERE 1 = 0) SELECT * FROM empty_cte;",
  );
  assert.deepEqual(cteRes.columns, ["id", "name"]);
  assert.equal(cteRes.rowCount, 0);

  const retRes = repo.executeRawQuery(
    "UPDATE accounts SET name = 'None' WHERE id = 'missing' RETURNING id, name;",
    { allowWrites: true },
  );
  assert.deepEqual(retRes.columns, ["id", "name"]);
  assert.equal(retRes.rowCount, 0);
  assert.equal(createdStatements.length, 2);
  assert.ok(createdStatements.every((s) => s.finalized));
});

test("MON-F04: statement is still finalized and degrades cleanly if getColumnNamesSync throws", () => {
  const db = createMigratedDb();
  const { repo, createdStatements } = setupExpoSqliteHarness(db, {
    throwOnGetColumnNames: true,
  });

  const res = repo.executeRawQuery("SELECT id, name FROM accounts WHERE 1 = 0;");
  assert.deepEqual(res.columns, []);
  assert.equal(res.rowCount, 0);
  assert.equal(createdStatements.length, 1);
  assert.equal(createdStatements[0].finalized, true);
});
