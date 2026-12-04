const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");
const { DatabaseSync } = require("node:sqlite");

const root = path.resolve(__dirname, "../../..");
let sqlite;
let database;
let sqlWrites = 0;

const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

Module._load = function (request, parent, ...rest) {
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
  if (
    request.startsWith("expo") ||
    request.startsWith("@expo") ||
    request.startsWith("react-native")
  ) {
    return new Proxy(() => ({}), { get: () => () => ({}) });
  }
  return originalLoad.call(this, request, parent, ...rest);
};

require.extensions[".ts"] = require.extensions[".tsx"] = (module, filename) => {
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
const { ensureDefaultChatKnowledgeSeeded } = require("../services/ensure-default-chat-knowledge-seeded.service.ts");
const {
  getCategoryKeywordMap,
  getAccountKeywordMap,
} = require("../repositories/chat-knowledge.repository.ts");
const { getActionKeywordMap } = require("../repositories/action-keywords.repository.ts");
const { getMerchantKeywordMap } = require("../repositories/merchants.repository.ts");

function connectAndMigrate() {
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  sqlWrites = 0;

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
      if (/^\s*(insert|update|delete)\b/i.test(sqlText)) sqlWrites += 1;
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
          if (/^\s*(insert|update|delete)\b/i.test(query)) {
            sqlWrites += 1;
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

function tableCount(tableName) {
  return sqlite.prepare(`SELECT COUNT(*) AS count FROM ${tableName}`).get()
    .count;
}

beforeEach(() => {
  connectAndMigrate();
});

afterEach(() => {
  sqlite.close();
});

test("KAI-F08: keyword map reads stay read-only before initialization", async () => {
  const before = {
    category: tableCount("category_keywords"),
    action: tableCount("action_keywords"),
    merchant: tableCount("merchants"),
  };

  const [catMap, accMap, actMap, merchMap] = await Promise.all([
    getCategoryKeywordMap(),
    getAccountKeywordMap(),
    getActionKeywordMap(),
    getMerchantKeywordMap(),
  ]);

  assert.equal(tableCount("category_keywords"), before.category);
  assert.equal(tableCount("action_keywords"), before.action);
  assert.equal(tableCount("merchants"), before.merchant);
  assert.equal(sqlWrites, 0);
  assert.equal(catMap.size, 0);
  assert.equal(accMap.size, 0);
  assert.equal(actMap.size, 0);
  assert.equal(merchMap.size, 0);
});

test("KAI-F08: chat keyword reload maps do not re-seed after one initialization", async () => {
  await ensureDefaultChatKnowledgeSeeded();
  assert.ok(tableCount("action_keywords") > 0);

  const snapshot = {
    category: tableCount("category_keywords"),
    action: tableCount("action_keywords"),
    merchant: tableCount("merchants"),
    merchantKeywords: tableCount("merchant_keywords"),
  };
  sqlWrites = 0;

  const [catMap, accMap, actMap, merchMap] = await Promise.all([
    getCategoryKeywordMap(),
    getAccountKeywordMap(),
    getActionKeywordMap(),
    getMerchantKeywordMap(),
  ]);

  assert.equal(tableCount("category_keywords"), snapshot.category);
  assert.equal(tableCount("action_keywords"), snapshot.action);
  assert.equal(tableCount("merchants"), snapshot.merchant);
  assert.equal(tableCount("merchant_keywords"), snapshot.merchantKeywords);
  assert.equal(sqlWrites, 0);
  assert.ok(actMap.size > 0);
});