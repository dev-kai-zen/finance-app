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
let cacheInvalidations = 0;

const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

const createMock = () => {
  const fn = () => createMock();
  return new Proxy(fn, {
    get: (_target, property) => {
      if (property === Symbol.toPrimitive) return () => "";
      if (property === "create") return (value) => value || {};
      return createMock();
    },
  });
};

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

function isChatKeywordsCacheModule(request) {
  const normalized = String(request).replace(/\\/g, "/");
  return (
    request === "@/modules/chat-with-kai/utils/chat-keywords-cache" ||
    normalized.endsWith("/chat-with-kai/utils/chat-keywords-cache.ts") ||
    normalized.endsWith("/chat-with-kai/utils/chat-keywords-cache.js")
  );
}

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
  if (isChatKeywordsCacheModule(request)) {
    return {
      invalidateChatKeywordsCache: () => {
        cacheInvalidations += 1;
      },
      getChatKeywordsCacheVersion: () => 0,
      getCachedChatKeywords: () => null,
      setCachedChatKeywords: () => {},
      subscribeChatKeywordsCacheInvalidation: () => () => {},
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
    return createMock();
  }
  return originalLoad.call(this, request, parent, ...rest);
};

require.extensions[".ts"] = require.extensions[".tsx"] = (module, filename) => {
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

const { drizzle } = require("drizzle-orm/expo-sqlite");
const schema = require("@/infrastructure/database/schema");
const { DEFAULT_ACTION_SEED_KEYWORDS } = require("../constants/default-action-seed-keywords.ts");
const { resetToDefaultActionKeywords } = require("../repositories/action-keywords.repository.ts");
const cacheModule = require("../utils/chat-keywords-cache.ts");
const originalInvalidateChatKeywordsCache =
  cacheModule.invalidateChatKeywordsCache.bind(cacheModule);
cacheModule.invalidateChatKeywordsCache = () => {
  cacheInvalidations += 1;
  originalInvalidateChatKeywordsCache();
};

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
        executeForRawResultSync() {
          throw new Error("raw not needed");
        },
        finalizeSync() {},
      };
    },
  };

  database = drizzle(adapter, { schema });
}

function actionKeywordCount() {
  return sqlite.prepare("SELECT COUNT(*) AS count FROM action_keywords").get()
    .count;
}

function expectedDefaultSeedCount() {
  const seen = new Set();
  for (const item of DEFAULT_ACTION_SEED_KEYWORDS) {
    seen.add(item.keyword.trim().toLowerCase());
  }
  return seen.size;
}

beforeEach(() => {
  cacheInvalidations = 0;
  connectAndMigrate();
});

afterEach(() => {
  sqlite.close();
});

test("KAI-F06: failed action reset keeps the prior catalog when reseed is blocked", async () => {
  await resetToDefaultActionKeywords();
  cacheInvalidations = 0;
  const beforeResetCount = actionKeywordCount();
  assert.ok(beforeResetCount > 0);

  sqlite
    .prepare(
      "INSERT INTO action_keywords (id, action_type, keyword, language, created_at) VALUES (?, ?, ?, ?, ?)",
    )
    .run(
      "actkw_custom_audit",
      "expense",
      "auditstore",
      "en",
      Date.now(),
    );

  sqlite.exec(`
    CREATE TRIGGER kai_f06_block_action_keyword_insert
    BEFORE INSERT ON action_keywords
    BEGIN
      SELECT RAISE(ABORT, 'seed blocked');
    END;
  `);

  await assert.rejects(
    () => resetToDefaultActionKeywords(),
    /seed blocked/,
  );

  assert.equal(actionKeywordCount(), beforeResetCount + 1);
  assert.equal(
    sqlite
      .prepare(
        "SELECT COUNT(*) AS count FROM action_keywords WHERE keyword = ?",
      )
      .get("auditstore").count,
    1,
  );
  assert.equal(cacheInvalidations, 0);

  sqlite.exec("DROP TRIGGER kai_f06_block_action_keyword_insert");
});

test("KAI-F06: successful action reset replaces custom verbs with defaults and invalidates once", async () => {
  await resetToDefaultActionKeywords();
  cacheInvalidations = 0;
  sqlite
    .prepare(
      "INSERT INTO action_keywords (id, action_type, keyword, language, created_at) VALUES (?, ?, ?, ?, ?)",
    )
    .run("actkw_custom", "expense", "auditstore", "en", Date.now());

  const seeded = await resetToDefaultActionKeywords();

  assert.equal(seeded, expectedDefaultSeedCount());
  assert.equal(actionKeywordCount(), expectedDefaultSeedCount());
  assert.equal(
    sqlite
      .prepare(
        "SELECT COUNT(*) AS count FROM action_keywords WHERE keyword = ?",
      )
      .get("auditstore").count,
    0,
  );
  assert.equal(cacheInvalidations, 1);
});

const {
  clearKaiKnowledgeForSampleWorkspace,
} = require("../services/clear-sample-workspace-kai.service.ts");

test("KAI-F06: sample Kai cleanup participates in caller-owned import transaction", () => {
  const now = Date.now();
  sqlite
    .prepare(
      "INSERT INTO merchants (id, name, created_at, updated_at) VALUES (?, ?, ?, ?)",
    )
    .run("merch_sample", "Sample Merchant", now, now);
  sqlite
    .prepare(
      "INSERT INTO merchant_keywords (id, merchant_id, keyword, created_at) VALUES (?, ?, ?, ?)",
    )
    .run("mkw_sample", "merch_sample", "coffee shop", now);

  database.transaction((tx) => {
    clearKaiKnowledgeForSampleWorkspace(tx);
  });

  assert.equal(
    sqlite.prepare("SELECT COUNT(*) AS count FROM merchants").get().count,
    0,
  );
  assert.equal(
    sqlite.prepare("SELECT COUNT(*) AS count FROM merchant_keywords").get()
      .count,
    0,
  );
  assert.ok(actionKeywordCount() > 0);
  assert.equal(cacheInvalidations, 1);

  const stickyAt = Date.now();
  sqlite
    .prepare(
      "INSERT INTO merchants (id, name, created_at, updated_at) VALUES (?, ?, ?, ?)",
    )
    .run("merch_sticky", "Sticky Merchant", stickyAt, stickyAt);

  assert.throws(() => {
    database.transaction((tx) => {
      clearKaiKnowledgeForSampleWorkspace(tx);
      throw new Error("import aborted");
    });
  }, /import aborted/);

  assert.equal(
    sqlite.prepare("SELECT COUNT(*) AS count FROM merchants").get().count,
    1,
  );
  assert.equal(
    sqlite
      .prepare("SELECT COUNT(*) AS count FROM merchants WHERE id = ?")
      .get("merch_sticky").count,
    1,
  );
});