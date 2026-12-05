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

const { HEX_COLOR_ERROR_CODE, HexColorError } = require("../constants/hex-color-errors.ts");
const { createHexColor, validateHexCode } = require("../services/create-hex-color.service.ts");
const { updateHexColor } = require("../services/update-hex-color.service.ts");
const { resolveHexColor } = require("../utils/resolve-hex-color.ts");
const { composeHexWithAlpha } = require("../utils/compose-hex-alpha.ts");
const { normalizeLabelColor } = require("@/modules/labels/utils/label-name.ts");

test("HEX-F02: new palette entries reject 8-digit transparency hex", () => {
  connectAndMigrate();
  assert.throws(
    () => createHexColor({ name: "Alpha", hex: "#12345680" }),
    (error) =>
      error instanceof HexColorError &&
      error.code === HEX_COLOR_ERROR_CODE.INVALID_FORMAT,
  );
  assert.throws(
    () => validateHexCode("12345680"),
    (error) =>
      error instanceof HexColorError &&
      error.code === HEX_COLOR_ERROR_CODE.INVALID_FORMAT,
  );
  const saved = createHexColor({ name: "Solid", hex: "123abc" });
  assert.equal(saved.hex, "#123ABC");
});

test("HEX-F02: existing saved 8-digit colors remain readable and editable by name", () => {
  connectAndMigrate();
  const now = Date.now();
  sqlite
    .prepare(
      `INSERT INTO hex_colors (id, name, hex, is_system, created_at, updated_at)
       VALUES (?, ?, ?, 0, ?, ?)`,
    )
    .run("hex_f02_legacy", "Legacy alpha", "#12345680", now, now);

  const resolved = resolveHexColor("hex_f02_legacy", {
    colors: [
      {
        id: "hex_f02_legacy",
        name: "Legacy alpha",
        hex: "#12345680",
        isSystem: false,
        createdAt: new Date(now),
        updatedAt: new Date(now),
      },
    ],
  });
  assert.equal(resolved, "#12345680");

  updateHexColor("hex_f02_legacy", { name: "Renamed alpha" });
  updateHexColor("hex_f02_legacy", { hex: "#12345680" });
  assert.throws(
    () => updateHexColor("hex_f02_legacy", { hex: "#AABBCCDD" }),
    (error) =>
      error instanceof HexColorError &&
      error.code === HEX_COLOR_ERROR_CODE.INVALID_FORMAT,
  );
  updateHexColor("hex_f02_legacy", { hex: "#AABBCC" });
  assert.equal(
    sqlite.prepare("SELECT hex FROM hex_colors WHERE id = ?").get("hex_f02_legacy").hex,
    "#AABBCC",
  );
});

test("HEX-F02: composeHexWithAlpha replaces alpha instead of appending", () => {
  assert.equal(composeHexWithAlpha("#2563EB", "1E"), "#2563EB1E");
  assert.equal(composeHexWithAlpha("#12345680", "1E"), "#1234561E");
  assert.equal(composeHexWithAlpha("#12345680", "22"), "#12345622");
  assert.equal(composeHexWithAlpha("#12345680", "44"), "#12345644");
});

test("HEX-F02 Probe B: label normalizer still rejects shared 8-digit palette value", () => {
  let labelError;
  try {
    normalizeLabelColor("#12345680");
  } catch (error) {
    labelError = error.message;
  }
  assert.match(labelError, /6-digit/);
});