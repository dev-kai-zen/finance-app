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
let isPro = false;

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
      getCurrentProStatus: () => ({ isPro }),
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

const {
  createHexColor,
  CUSTOM_HEX_COLOR_PRO_REQUIRED,
} = require("../services/create-hex-color.service.ts");
const { updateHexColor } = require("../services/update-hex-color.service.ts");
const { deleteHexColor } = require("../services/delete-hex-color.service.ts");
const { listHexColors } = require("../repositories/hex-colors.repository.ts");
const { resolveHexColor } = require("../utils/resolve-hex-color.ts");

test("HEX-F03: free users cannot create custom palette colors via createHexColor", () => {
  connectAndMigrate();
  isPro = false;
  assert.throws(
    () => createHexColor({ name: "Free inline", hex: "#654321" }),
    (error) =>
      error instanceof Error &&
      error.message === CUSTOM_HEX_COLOR_PRO_REQUIRED,
  );
  assert.equal(
    sqlite.prepare("SELECT count(*) as count FROM hex_colors WHERE is_system = 0").get().count,
    0,
  );
});

test("HEX-F03: pro users create through the same service path used by inline forms", () => {
  connectAndMigrate();
  isPro = true;
  const created = createHexColor({ name: "Pro inline", hex: "#654321" });
  assert.equal(created.hex, "#654321");
  assert.ok(listHexColors().some((entry) => entry.id === created.id));
});

test("HEX-F03: free users keep catalog reads and can edit/delete existing custom colors", () => {
  connectAndMigrate();
  const now = Date.now();
  sqlite
    .prepare(
      `INSERT INTO hex_colors (id, name, hex, is_system, created_at, updated_at)
       VALUES (?, ?, ?, 0, ?, ?)`,
    )
    .run("hex_f03_legacy", "Legacy custom", "#A1B2C3", now, now);

  isPro = false;
  const snapshot = listHexColors();
  const resolved = resolveHexColor("hex_f03_legacy", { colors: snapshot });
  assert.equal(resolved, "#A1B2C3");

  updateHexColor("hex_f03_legacy", { name: "Renamed legacy" });
  deleteHexColor("hex_f03_legacy");
  assert.equal(
    sqlite.prepare("SELECT id FROM hex_colors WHERE id = ?").get("hex_f03_legacy"),
    undefined,
  );
});