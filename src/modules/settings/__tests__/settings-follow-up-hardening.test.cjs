const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const { DatabaseSync } = require("node:sqlite");
const ts = require("typescript");

global.__DEV__ = true;

const root = path.resolve(__dirname, "../../..");
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

let sqlite;
let database;
let quickSyncCalls = [];
const kvStore = new Map();
let rejectNextHaptic = false;

Module._resolveFilename = function (request, parent, ...rest) {
  if (request.startsWith("@/")) {
    return originalResolve.call(
      this,
      path.join(root, request.slice(2)),
      parent,
      ...rest,
    );
  }
  return originalResolve.call(this, request, parent, ...rest);
};

Module._load = function (request, parent, ...rest) {
  if (request === "@/infrastructure/database/client") {
    return {
      get db() {
        return database;
      },
    };
  }
  if (request === "@/infrastructure/sync/quick-sync-debounce") {
    return {
      queueDebouncedQuickSync: (keys) => {
        quickSyncCalls.push(keys);
      },
    };
  }
  if (request === "react-native") {
    return {
      Platform: { OS: "android", select: (obj) => obj.android ?? obj.default },
      StyleSheet: { create: (styles) => styles, hairlineWidth: 1 },
    };
  }
  if (request === "expo-sqlite/kv-store") {
    return {
      default: {
        getItemSync: (key) => kvStore.get(key) ?? null,
        setItemSync: (key, value) => {
          kvStore.set(key, value);
        },
      },
    };
  }
  if (request === "expo-haptics") {
    return {
      ImpactFeedbackStyle: { Light: "light", Medium: "medium", Heavy: "heavy" },
      NotificationFeedbackType: {
        Success: "success",
        Warning: "warning",
        Error: "error",
      },
      impactAsync: () =>
        rejectNextHaptic
          ? Promise.reject(new Error("haptics unavailable"))
          : Promise.resolve(),
      notificationAsync: () =>
        rejectNextHaptic
          ? Promise.reject(new Error("haptics unavailable"))
          : Promise.resolve(),
      selectionAsync: () =>
        rejectNextHaptic
          ? Promise.reject(new Error("haptics unavailable"))
          : Promise.resolve(),
    };
  }
  if (
    request === "expo" ||
    request.startsWith("expo/") ||
    request.startsWith("expo-")
  ) {
    return {};
  }
  return originalLoad.call(this, request, parent, ...rest);
};

require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  module._compile(transpiled, filename);
};

const { drizzle } = require("drizzle-orm/expo-sqlite");
const schema = require("@/infrastructure/database/schema");
const {
  announceDatabaseReplacement,
} = require("@/infrastructure/database/database-replacement");
const {
  THEME_SELECTION_KEY,
  CUSTOM_THEME_CONFIG_KEY,
  writeThemeSelection,
  writeSavedCustomThemeConfig,
} = require("@/infrastructure/preferences/theme-preference.storage");
const {
  MAX_USER_NICKNAME_LENGTH,
} = require("@/modules/settings/constants/settings.constants");
const {
  getUserNickname,
  setUserNickname,
} = require("@/modules/settings/services/user-profile.service");
const {
  testHapticFeedback,
  triggerHaptic,
} = require("@/modules/settings/services/sound-and-haptics.service");

function createExpoSqliteShim(rawDb) {
  return {
    prepareSync(query) {
      return {
        executeSync(params) {
          const statement = rawDb.prepare(query);
          if (
            /^\s*(select|pragma|with)\b/i.test(query) ||
            /\breturning\b/i.test(query)
          ) {
            const rows = statement.all(...params);
            return {
              getAllSync: () => rows,
              getFirstSync: () => rows[0] ?? null,
            };
          }
          const result = statement.run(...params);
          return {
            changes: Number(result.changes),
            lastInsertRowId: Number(result.lastInsertRowid),
          };
        },
        executeForRawResultSync(params) {
          const rows = rawDb.prepare(query).all(...params);
          return { getAllSync: () => rows.map((row) => Object.values(row)) };
        },
      };
    },
  };
}

function rawSetting(key) {
  const row = sqlite
    .prepare("SELECT value FROM settings WHERE key = ?")
    .get(key);
  return row ? row.value : null;
}

function flushMicrotasks() {
  return new Promise((resolve) => setImmediate(resolve));
}

beforeEach(() => {
  if (sqlite) sqlite.close();
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec(`
    CREATE TABLE settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `);
  database = drizzle(createExpoSqliteShim(sqlite), { schema });
  quickSyncCalls = [];
  kvStore.clear();
  rejectNextHaptic = false;
  announceDatabaseReplacement();
});

test("theme storage: drops queued DB microtask writes when workspace replacement occurs", async () => {
  const selection = { kind: "preset", presetId: "ocean" };
  const customConfig = {
    primary: "#112233",
    background: "#FFFFFF",
    surface: "#F5F5F5",
    mode: "light",
  };

  writeThemeSelection(selection);
  writeSavedCustomThemeConfig(customConfig);
  announceDatabaseReplacement();

  await flushMicrotasks();

  assert.equal(rawSetting(THEME_SELECTION_KEY), null);
  assert.equal(rawSetting(CUSTOM_THEME_CONFIG_KEY), null);
  assert.equal(quickSyncCalls.length, 0);
});

test("theme storage: persists queued DB microtask writes within the same workspace generation", async () => {
  const selection = { kind: "preset", presetId: "forest" };

  writeThemeSelection(selection);
  await flushMicrotasks();

  assert.equal(rawSetting(THEME_SELECTION_KEY), JSON.stringify(selection));
  assert.equal(quickSyncCalls.length, 1);
});

test("user-profile service: clamps oversized nicknames to MAX_USER_NICKNAME_LENGTH and clears whitespace", () => {
  const oversized = `  ${"A".repeat(35)} ${"B".repeat(25)}  `;
  setUserNickname(oversized);

  const stored = getUserNickname();
  assert.ok(stored !== null);
  assert.equal(stored.length, MAX_USER_NICKNAME_LENGTH);
  assert.equal(stored, `${"A".repeat(35)} ${"B".repeat(4)}`);

  setUserNickname("   ");
  assert.equal(getUserNickname(), null);
});

test("haptics/sound hardening: rejected native haptic promises are caught and modals clean up test timers", async () => {
  let unhandledCount = 0;
  const onUnhandled = () => {
    unhandledCount += 1;
  };
  process.on("unhandledRejection", onUnhandled);
  const originalWarn = console.warn;
  console.warn = () => {};

  try {
    rejectNextHaptic = true;
    assert.equal(testHapticFeedback(), true);
    triggerHaptic("light", "transactions");
    await flushMicrotasks();
    assert.equal(unhandledCount, 0);
  } finally {
    console.warn = originalWarn;
    process.off("unhandledRejection", onUnhandled);
  }

  const hapticModalSrc = fs.readFileSync(
    path.join(
      root,
      "modules/settings/components/haptic-feedback-settings-modal.tsx",
    ),
    "utf8",
  );
  const soundModalSrc = fs.readFileSync(
    path.join(
      root,
      "modules/settings/components/sound-effects-settings-modal.tsx",
    ),
    "utf8",
  );

  assert.match(hapticModalSrc, /testTimerRef\s*=\s*useRef/);
  assert.match(hapticModalSrc, /clearTimeout\(testTimerRef\.current\)/);
  assert.match(
    hapticModalSrc,
    /const triggered = soundAndHaptics\.testHapticFeedback\(\)/,
  );
  assert.match(hapticModalSrc, /if \(!triggered\)/);

  assert.match(soundModalSrc, /testTimerRef\s*=\s*useRef/);
  assert.match(soundModalSrc, /isMountedRef\s*=\s*useRef\(true\)/);
  assert.match(soundModalSrc, /clearTimeout\(testTimerRef\.current\)/);
  assert.match(
    soundModalSrc,
    /const played = await soundAndHaptics\.testSoundPlayback\(\)/,
  );
  assert.match(soundModalSrc, /if \(!played\)/);
});
