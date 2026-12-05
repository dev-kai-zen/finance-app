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
  if (request === "@/modules/pro") {
    return {
      getCurrentProStatus: () => ({ isPro: true }),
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

const {
  HEX_COLOR_ERROR_CODE,
  HexColorError,
} = require("../constants/hex-color-errors.ts");
const { createHexColor } = require("../services/create-hex-color.service.ts");
const { deleteHexColor } = require("../services/delete-hex-color.service.ts");
const { countHexColorUsages } = require("../repositories/hex-colors.repository.ts");
const { countGoalsByHexColorId } = require("@/modules/goals/services/hex-color-usage.service.ts");

function assertDeleteBlockedByUsage(fn, expected) {
  assert.throws(fn, (error) => {
    if (!(error instanceof HexColorError)) return false;
    if (error.code !== HEX_COLOR_ERROR_CODE.IN_USE) return false;
    return Object.entries(expected).every(
      ([key, value]) => error.payload[key] === value,
    );
  });
}

function insertGoal(id, colorId, status = "in_progress") {
  const now = Date.now();
  sqlite
    .prepare(
      `INSERT INTO goals (id, name, target_amount_minor_units, currency_code, hex_colors_id, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(id, `Goal ${id}`, 100_000, "PHP", colorId, status, now, now);
}

test("HEX-F01: goal-only palette reference blocks delete and preserves goal color", () => {
  connectAndMigrate();
  const custom = createHexColor({ name: "Audit custom", hex: "#123ABC" });
  insertGoal("hex_f01_goal", custom.id);

  const catalogUsages = countHexColorUsages(custom.id);
  assert.equal(catalogUsages.total, 0);
  assert.equal(countGoalsByHexColorId(custom.id), 1);

  assertDeleteBlockedByUsage(() => deleteHexColor(custom.id), { goals: 1 });
  assert.ok(sqlite.prepare("SELECT id FROM hex_colors WHERE id = ?").get(custom.id));
  const goal = sqlite.prepare("SELECT hex_colors_id, target_amount_minor_units FROM goals WHERE id = ?").get("hex_f01_goal");
  assert.equal(goal.hex_colors_id, custom.id);
  assert.equal(goal.target_amount_minor_units, 100_000);
});

test("HEX-F01: paused and completed goals still block palette delete", () => {
  connectAndMigrate();
  const pausedColor = createHexColor({ name: "Paused tint", hex: "#AABBCC" });
  const completedColor = createHexColor({ name: "Done tint", hex: "#CCBBAA" });
  insertGoal("hex_f01_paused", pausedColor.id, "paused");
  insertGoal("hex_f01_completed", completedColor.id, "completed");

  assertDeleteBlockedByUsage(() => deleteHexColor(pausedColor.id), { goals: 1 });
  assertDeleteBlockedByUsage(() => deleteHexColor(completedColor.id), { goals: 1 });
});

test("HEX-F01: unused custom color deletes; mixed category and goal usage reports both", () => {
  connectAndMigrate();
  const unused = createHexColor({ name: "Spare", hex: "#112233" });
  deleteHexColor(unused.id);
  assert.equal(
    sqlite.prepare("SELECT id FROM hex_colors WHERE id = ?").get(unused.id),
    undefined,
  );

  const mixed = createHexColor({ name: "Mixed", hex: "#445566" });
  const now = Date.now();
  sqlite
    .prepare(
      `INSERT INTO categories (id, name, type, hex_colors_id, sort_order, is_system, created_at, updated_at)
       VALUES (?, ?, ?, ?, 0, 0, ?, ?)`,
    )
    .run("hex_f01_cat", "Audit category", "expense", mixed.id, now, now);
  insertGoal("hex_f01_mixed_goal", mixed.id);

  assertDeleteBlockedByUsage(() => deleteHexColor(mixed.id), {
    categories: 1,
    goals: 1,
  });
  assert.ok(sqlite.prepare("SELECT id FROM hex_colors WHERE id = ?").get(mixed.id));
});