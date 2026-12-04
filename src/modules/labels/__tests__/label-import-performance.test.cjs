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
const { listLabels } = require("../repositories/labels.repository.ts");
const {
  createImportLabelCatalog,
  resolveImportLabels,
} = require("../services/resolve-import-labels.service.ts");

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

function countLabelCatalogQueries() {
  return executedQueries.filter(
    (query) =>
      /\bfrom\s+["']?labels["']?\b/i.test(query) &&
      !/\binsert\s+into\s+["']?labels["']?\b/i.test(query),
  ).length;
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

function seedLabels(count) {
  const now = Date.now();
  const stmt = sqlite.prepare(
    `INSERT INTO labels (id, name, name_compare_key, sort_order, is_archived, created_at, updated_at)
     VALUES (?, ?, ?, ?, 0, ?, ?)`,
  );
  for (let index = 0; index < count; index += 1) {
    const name = `label_${index}`;
    stmt.run(
      `lbl_${index}`,
      name,
      name.toLowerCase(),
      index,
      now,
      now,
    );
  }
}

test("LAB-F08: resolveImportLabels with no names does not scan the catalog", () => {
  connectAndMigrate();
  seedLabels(3);
  executedQueries = [];
  for (let index = 0; index < 100; index += 1) {
    assert.deepEqual(resolveImportLabels([], database), []);
  }
  assert.equal(countLabelCatalogQueries(), 0);
});

test("LAB-F08: import commit reuses one catalog map across rows", () => {
  connectAndMigrate();
  seedLabels(5);
  executedQueries = [];
  const catalog = createImportLabelCatalog(database);
  const firstCatalogQueries = countLabelCatalogQueries();
  executedQueries = [];

  for (let index = 0; index < 100; index += 1) {
    const ids = resolveImportLabels(["label_0", "label_1"], database, catalog);
    assert.equal(ids.length, 2);
    assert.equal(ids[0], "lbl_0");
    assert.equal(ids[1], "lbl_1");
  }

  assert.equal(firstCatalogQueries, 1);
  assert.equal(countLabelCatalogQueries(), 0);
});

test("LAB-F08: picker catalog read omits per-label usage probes", () => {
  connectAndMigrate();
  seedLabels(2);
  executedQueries = [];
  listLabels({ includeArchived: true, includeUsageCount: false }, database);
  const query = executedQueries.find((entry) =>
    /\bfrom\s+["']?labels["']?\b/i.test(entry),
  );
  assert.ok(query);
  assert.doesNotMatch(query, /transaction_labels/);
});

test("LAB-F08: nested label form gates heavy hooks on visibility", () => {
  const formSrc = fs.readFileSync(
    path.join(root, "modules/labels/components/label-form-modal.tsx"),
    "utf8",
  );
  const pickerSrc = fs.readFileSync(
    path.join(root, "modules/labels/components/label-picker-modal.tsx"),
    "utf8",
  );

  assert.match(formSrc, /if \(!props\.visible\) return null/);
  assert.match(pickerSrc, /includeUsageCount: false/);

  const formModalSrc = fs.readFileSync(
    path.join(root, "modules/transactions/components/transaction-form-modal.tsx"),
    "utf8",
  );
  assert.match(formModalSrc, /scheduleAfterPaint\(\(\) => \{\s*if \(cancelled\) return;\s*setChipFallbackLabels\(findLabelsByIds/);
});