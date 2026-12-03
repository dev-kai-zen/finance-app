const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "../../..");

let sqlite;
let database;
let failQuickSyncConfigRead = false;
let quickSyncConfigReadAttempts = 0;
let scheduledTimers = [];
let nextTimerId = 1;

const originalSetTimeout = global.setTimeout;
const originalClearTimeout = global.clearTimeout;
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

global.setTimeout = (fn, delay) => {
  const id = nextTimerId++;
  scheduledTimers.push({ id, fn, delay, cancelled: false, fired: false });
  return id;
};

global.clearTimeout = (id) => {
  const entry = scheduledTimers.find((item) => item.id === id);
  if (entry) entry.cancelled = true;
};

function flushTimers() {
  const active = scheduledTimers.filter((item) => !item.cancelled && !item.fired);
  for (const item of active) {
    item.fired = true;
    item.fn();
  }
}

function activeTimerCount() {
  return scheduledTimers.filter((item) => !item.cancelled && !item.fired).length;
}

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

Module._load = function (request, parent, ...rest) {
  if (request === "expo-sqlite") return {};
  if (request === "expo-crypto") {
    return { randomUUID: () => "test-uuid-0001" };
  }
  if (request === "expo-device") {
    return { brand: "Test", modelName: "Device", osName: "Android" };
  }
  if (request === "expo-file-system") {
    // Stub disk access so device metadata stays in-memory with zero disk side effects
    return { File: undefined, Paths: {} };
  }
  if (request === "@/infrastructure/database/client") {
    return {
      get db() {
        return database;
      },
      openDatabase: () => database,
      closeDatabase: () => {},
    };
  }
  if (request === "@/infrastructure/sync") {
    const debounce = originalLoad.call(
      this,
      "@/infrastructure/sync/quick-sync-debounce",
      parent,
      ...rest,
    );
    const settingsRepo = originalLoad.call(
      this,
      "@/infrastructure/sync/quick-sync-settings.repository",
      parent,
      ...rest,
    );
    const deviceStorage = originalLoad.call(
      this,
      "@/infrastructure/sync/quick-sync-device.storage",
      parent,
      ...rest,
    );
    return {
      ...debounce,
      ...settingsRepo,
      ...deviceStorage,
    };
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
const {
  getLanguagePreference,
  setLanguagePreference,
  subscribeToLanguagePreference,
} = require("@/infrastructure/localization/services/language-preference.service");
const {
  flushDebouncedQuickSync,
  registerQuickSyncDebouncedExecutor,
  resetQuickSyncDebounceForTests,
} = require("@/infrastructure/sync/quick-sync-debounce");
const {
  getQuickSyncConfig,
  saveQuickSyncConfig,
} = require("@/infrastructure/sync/quick-sync-settings.repository");
const {
  getQuickSyncDeviceMetadata,
  getQuickSyncLocalChangeGeneration,
  resetQuickSyncDeviceMetadataForTests,
} = require("@/infrastructure/sync/quick-sync-device.storage");

const journal = require(path.join(root, "../drizzle/meta/_journal.json"));
const migrations = journal.entries.map((entry) => ({
  sql: fs
    .readFileSync(path.join(root, "../drizzle", `${entry.tag}.sql`), "utf8")
    .split("--> statement-breakpoint"),
  folderMillis: entry.when,
  hash: "",
  bps: true,
}));

function aliasSelectColumns(query) {
  const selectMatch = /^\s*select\s+/i.exec(query);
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

function isQuickSyncConfigQuery(query, args) {
  return (
    /^\s*select\b/i.test(query) &&
    /"settings"/i.test(query) &&
    Array.isArray(args) &&
    args.includes("quick_sync_enabled")
  );
}

function connect() {
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys=ON");
  database = drizzle(
    {
      execSync: (query) => sqlite.exec(query),
      prepareSync(query) {
        return {
          executeSync(params) {
            const args = Array.isArray(params) ? params : [];
            if (isQuickSyncConfigQuery(query, args)) {
              quickSyncConfigReadAttempts += 1;
              if (failQuickSyncConfigRead) {
                throw new Error("Simulated SQLITE_BUSY reading quick_sync config");
              }
            }
            const statement = sqlite.prepare(query);
            if (
              /^\s*(select|pragma|with)\b/i.test(query) ||
              /\breturning\b/i.test(query)
            ) {
              const rows = statement.all(...args);
              return {
                getAllSync: () => rows,
                getFirstSync: () => rows[0] ?? null,
              };
            }
            const result = statement.run(...args);
            return {
              changes: Number(result.changes ?? 0),
              lastInsertRowId: Number(result.lastInsertRowId ?? 0),
            };
          },
          executeForRawResultSync(params) {
            const args = Array.isArray(params) ? params : [];
            if (isQuickSyncConfigQuery(query, args)) {
              quickSyncConfigReadAttempts += 1;
              if (failQuickSyncConfigRead) {
                throw new Error("Simulated SQLITE_BUSY reading quick_sync config");
              }
            }
            const rows = sqlite
              .prepare(aliasSelectColumns(query))
              .all(...args);
            return {
              getAllSync: () => rows.map((row) => Object.values(row)),
              getFirstSync: () => (rows[0] ? Object.values(rows[0]) : null),
            };
          },
          finalizeSync: () => {},
        };
      },
      withTransactionSync: (fn) => {
        sqlite.exec("BEGIN");
        try {
          fn();
          sqlite.exec("COMMIT");
        } catch (error) {
          sqlite.exec("ROLLBACK");
          throw error;
        }
      },
    },
    { schema },
  );

  for (const migration of migrations) {
    for (const statement of migration.sql) {
      const trimmed = statement.trim();
      if (trimmed) sqlite.exec(trimmed);
    }
  }
}

beforeEach(() => {
  failQuickSyncConfigRead = false;
  quickSyncConfigReadAttempts = 0;
  scheduledTimers = [];
  nextTimerId = 1;
  resetQuickSyncDebounceForTests();
  resetQuickSyncDeviceMetadataForTests();
  connect();
  setLanguagePreference("en");
  // Reset sync metadata/timers after seed write
  scheduledTimers = [];
  resetQuickSyncDebounceForTests();
  resetQuickSyncDeviceMetadataForTests();
  quickSyncConfigReadAttempts = 0;
});

afterEach(() => {
  failQuickSyncConfigRead = false;
  resetQuickSyncDebounceForTests();
  resetQuickSyncDeviceMetadataForTests();
  if (sqlite) sqlite.close();
});

test.after(() => {
  global.setTimeout = originalSetTimeout;
  global.clearTimeout = originalClearTimeout;
});

test("LOC-F03: pre-upsert SQLite failure throws and does not queue sync or notify listeners", () => {
  const notified = [];
  const unsubscribe = subscribeToLanguagePreference((value) =>
    notified.push(value),
  );

  try {
    saveQuickSyncConfig({ enabled: true });
    sqlite.exec(`
      CREATE TRIGGER abort_language_update
      BEFORE UPDATE ON settings
      WHEN NEW.key = 'app_language_preference'
      BEGIN
        SELECT RAISE(ABORT, 'disk full');
      END;
    `);

    const generationBefore = getQuickSyncLocalChangeGeneration();
    assert.throws(() => setLanguagePreference("fil"), /disk full/);

    assert.equal(getLanguagePreference(), "en");
    assert.deepEqual(notified, []);
    assert.equal(getQuickSyncDeviceMetadata().hasUnsyncedLocalChanges, false);
    assert.equal(getQuickSyncLocalChangeGeneration(), generationBefore);
    assert.equal(activeTimerCount(), 0);
  } finally {
    unsubscribe();
  }
});

test("LOC-F03: post-upsert getQuickSyncConfig failure still commits, notifies listeners, preserves dirty intent, and retries via debounced executor", () => {
  const notified = [];
  const unsubscribe = subscribeToLanguagePreference((value) =>
    notified.push(value),
  );
  let executorRuns = 0;

  try {
    saveQuickSyncConfig({ enabled: true });
    registerQuickSyncDebouncedExecutor(() => {
      executorRuns += 1;
      // Simulates triggerQuickSync re-reading config when the timer fires
      assert.equal(getQuickSyncConfig().enabled, true);
    });

    const generationBefore = getQuickSyncLocalChangeGeneration();
    failQuickSyncConfigRead = true;

    assert.doesNotThrow(() => {
      setLanguagePreference("fil");
    });

    // Local SQLite write and listener publication succeeded despite config read failure
    assert.equal(getLanguagePreference(), "fil");
    assert.deepEqual(notified, ["fil"]);
    assert.equal(quickSyncConfigReadAttempts, 1);

    // Dirty sync intent is preserved and a retryable debounced timer is armed
    assert.equal(getQuickSyncDeviceMetadata().hasUnsyncedLocalChanges, true);
    assert.equal(getQuickSyncLocalChangeGeneration(), generationBefore + 1);
    assert.equal(activeTimerCount(), 1);

    // Once config read recovers and the debounce timer fires, background sync retries
    failQuickSyncConfigRead = false;
    flushTimers();
    assert.equal(executorRuns, 1);
  } finally {
    unsubscribe();
  }
});

test("LOC-F03: flushDebouncedQuickSync handles transient getQuickSyncConfig failure without throwing and still triggers executor", () => {
  let executorRuns = 0;
  saveQuickSyncConfig({ enabled: true });
  registerQuickSyncDebouncedExecutor(() => {
    executorRuns += 1;
  });

  setLanguagePreference("es");
  assert.equal(activeTimerCount(), 1);

  failQuickSyncConfigRead = true;
  assert.doesNotThrow(() => {
    flushDebouncedQuickSync();
  });

  assert.equal(executorRuns, 1);
  assert.equal(activeTimerCount(), 0);
});

test("LOC-F03: throwing language subscriber does not prevent subsequent listeners or local save completion", () => {
  const notified = [];
  const unsubscribeFirst = subscribeToLanguagePreference(() => {
    throw new Error("Simulated widget repaint failure");
  });
  const unsubscribeSecond = subscribeToLanguagePreference((value) => {
    notified.push(value);
  });

  try {
    assert.doesNotThrow(() => {
      setLanguagePreference("es");
    });

    assert.equal(getLanguagePreference(), "es");
    assert.deepEqual(notified, ["es"]);
  } finally {
    unsubscribeFirst();
    unsubscribeSecond();
  }
});

test("LOC-F03: local selection succeeds offline and when Quick Sync is disabled without arming a debounce timer", () => {
  const notified = [];
  const unsubscribe = subscribeToLanguagePreference((value) =>
    notified.push(value),
  );
  let executorRuns = 0;

  try {
    saveQuickSyncConfig({ enabled: false });
    registerQuickSyncDebouncedExecutor(() => {
      executorRuns += 1;
    });

    assert.doesNotThrow(() => {
      setLanguagePreference("fil");
    });

    assert.equal(getLanguagePreference(), "fil");
    assert.deepEqual(notified, ["fil"]);
    assert.equal(getQuickSyncDeviceMetadata().hasUnsyncedLocalChanges, true);
    assert.equal(activeTimerCount(), 0);
    flushTimers();
    assert.equal(executorRuns, 0);
  } finally {
    unsubscribe();
  }
});
