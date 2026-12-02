const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

global.__DEV__ = true;

const root = path.resolve(__dirname, "../../..");
let sqlite;
let database;
let hapticImpacts = 0;
let activeCleanups = [];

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

const hookRuntime = {
  useState(initial) {
    let value = typeof initial === "function" ? initial() : initial;
    return [
      value,
      (next) => {
        value = typeof next === "function" ? next(value) : next;
      },
    ];
  },
  useRef(initial) {
    return { current: initial };
  },
  useCallback(fn) {
    return fn;
  },
  useEffect(fn) {
    const cleanup = fn();
    if (typeof cleanup === "function") {
      activeCleanups.push(cleanup);
    }
  },
};

function unmountHooks() {
  activeCleanups.splice(0).forEach((cleanup) => cleanup());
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
  if (request === "react") {
    return hookRuntime;
  }
  if (request === "expo-haptics") {
    return {
      ImpactFeedbackStyle: { Light: "light", Medium: "medium", Heavy: "heavy" },
      NotificationFeedbackType: {
        Success: "success",
        Warning: "warning",
        Error: "error",
      },
      impactAsync: async () => {
        hapticImpacts += 1;
      },
      notificationAsync: async () => {
        hapticImpacts += 1;
      },
      selectionAsync: async () => {
        hapticImpacts += 1;
      },
    };
  }
  if (
    request === "react-native" ||
    request === "expo" ||
    request === "expo-sqlite" ||
    request === "expo-router" ||
    request === "expo-constants" ||
    request === "expo-modules-core" ||
    request === "@expo/ui" ||
    request === "lucide-react-native"
  ) {
    return createMock();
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
    return { queueDebouncedQuickSync: () => {} };
  }
  if (request === "@/utils/schedule-after-paint") {
    return {
      scheduleAfterPaint: (fn) => {
        fn();
        return () => {};
      },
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
      jsx: ts.JsxEmit.ReactJSX,
    },
    fileName: filename,
  }).outputText;
  module._compile(code, filename);
};

const { drizzle } = require("drizzle-orm/expo-sqlite");
const schema = require("@/infrastructure/database/schema");
const {
  announceDatabaseReplacement,
} = require("@/infrastructure/database/database-replacement");
const {
  PRIVACY_MODE_SETTING_KEY,
  SOUND_AND_HAPTICS_SETTING_KEY,
} = require("@/modules/settings/constants/settings.constants");
const {
  formatPrivacyAmount,
  getPrivacyModeSetting,
  setPrivacyModeSetting,
} = require("@/modules/settings/services/privacy-mode.service");
const {
  DEFAULT_SOUND_AND_HAPTICS_PREFERENCES,
  getSoundAndHapticsPreferences,
  setSoundAndHapticsPreferences,
  triggerHaptic,
} = require("@/modules/settings/services/sound-and-haptics.service");
const { usePrivacyMode } = require("@/modules/settings/hooks/use-privacy-mode");
const {
  useSoundAndHaptics,
} = require("@/modules/settings/hooks/use-sound-and-haptics");
const {
  deleteAllUserData,
} = require("@/modules/settings/repositories/reset-data.repository");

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

function connect() {
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys=ON");
  database = drizzle(
    {
      prepareSync(query) {
        return {
          executeSync(params) {
            const statement = sqlite.prepare(query);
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
            const rows = sqlite
              .prepare(aliasSelectColumns(query))
              .all(...params);
            return { getAllSync: () => rows.map((row) => Object.values(row)) };
          },
        };
      },
    },
    { schema },
  );
  database.dialect.migrate(migrations, database.session);
}

function putRawSetting(key, value) {
  sqlite
    .prepare(
      "INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, ?)",
    )
    .run(key, value, Date.now());
}

beforeEach(() => {
  hapticImpacts = 0;
  connect();
  announceDatabaseReplacement();
});

afterEach(() => {
  unmountHooks();
  sqlite.close();
});

test("SET-F01: privacy mode cache invalidates on database replacement in both directions and on reset", () => {
  // Direction 1: false -> true (restoring a masked workspace)
  setPrivacyModeSetting(false);
  assert.equal(getPrivacyModeSetting(), false);
  putRawSetting(PRIVACY_MODE_SETTING_KEY, "true");
  announceDatabaseReplacement();

  assert.equal(getPrivacyModeSetting(), true);
  assert.equal(getPrivacyModeSetting(database), true);
  assert.equal(
    formatPrivacyAmount("PHP 10,000.00", getPrivacyModeSetting()),
    "••••••",
  );

  // Direction 2: true -> false (restoring an unmasked workspace)
  putRawSetting(PRIVACY_MODE_SETTING_KEY, "false");
  announceDatabaseReplacement();

  assert.equal(getPrivacyModeSetting(), false);
  assert.equal(getPrivacyModeSetting(database), false);
  assert.equal(
    formatPrivacyAmount("PHP 10,000.00", getPrivacyModeSetting()),
    "PHP 10,000.00",
  );

  // Direction 3: true -> reset (settings table cleared)
  setPrivacyModeSetting(true);
  assert.equal(getPrivacyModeSetting(), true);
  database.transaction((tx) => {
    deleteAllUserData(tx);
  });
  announceDatabaseReplacement();

  assert.equal(getPrivacyModeSetting(), false);
  assert.equal(getPrivacyModeSetting(database), false);
});

test("SET-F01: sound and haptics cache invalidates on database replacement and reset", () => {
  // Direction 1: disabled -> enabled with customized category toggles
  setSoundAndHapticsPreferences({
    ...DEFAULT_SOUND_AND_HAPTICS_PREFERENCES,
    hapticsEnabled: false,
    soundEnabled: false,
    soundOnSaveEnabled: false,
  });
  assert.equal(getSoundAndHapticsPreferences().hapticsEnabled, false);
  assert.equal(getSoundAndHapticsPreferences().soundEnabled, false);

  const restoredEnabled = {
    ...DEFAULT_SOUND_AND_HAPTICS_PREFERENCES,
    hapticsEnabled: true,
    subToggles: {
      transactions: true,
      calculator: false,
      alerts: true,
      destructive: false,
    },
    soundEnabled: true,
    soundOnSaveEnabled: true,
    soundSubToggles: {
      transactions: true,
      calculator: true,
      alerts: false,
      destructive: true,
    },
  };
  putRawSetting(SOUND_AND_HAPTICS_SETTING_KEY, JSON.stringify(restoredEnabled));
  announceDatabaseReplacement();

  const cachedAfterRestore = getSoundAndHapticsPreferences();
  const explicitAfterRestore = getSoundAndHapticsPreferences(database);
  assert.deepEqual(cachedAfterRestore, restoredEnabled);
  assert.deepEqual(explicitAfterRestore, restoredEnabled);

  // Direction 2: enabled -> disabled
  const restoredDisabled = {
    ...DEFAULT_SOUND_AND_HAPTICS_PREFERENCES,
    hapticsEnabled: false,
    soundEnabled: false,
    soundOnSaveEnabled: false,
  };
  putRawSetting(
    SOUND_AND_HAPTICS_SETTING_KEY,
    JSON.stringify(restoredDisabled),
  );
  announceDatabaseReplacement();

  assert.equal(getSoundAndHapticsPreferences().hapticsEnabled, false);
  assert.equal(getSoundAndHapticsPreferences().soundEnabled, false);
  assert.equal(getSoundAndHapticsPreferences(database).soundEnabled, false);

  // Direction 3: enabled -> reset (settings table cleared -> defaults)
  setSoundAndHapticsPreferences(restoredEnabled);
  assert.equal(getSoundAndHapticsPreferences().hapticsEnabled, true);
  database.transaction((tx) => {
    deleteAllUserData(tx);
  });
  announceDatabaseReplacement();

  assert.deepEqual(
    getSoundAndHapticsPreferences(),
    DEFAULT_SOUND_AND_HAPTICS_PREFERENCES,
  );
  assert.deepEqual(
    getSoundAndHapticsPreferences(database),
    DEFAULT_SOUND_AND_HAPTICS_PREFERENCES,
  );
});

test("SET-F01: triggerHaptic respects replaced workspace preferences without stale cache", () => {
  // Warm with enabled, then restore disabled workspace
  setSoundAndHapticsPreferences({
    ...DEFAULT_SOUND_AND_HAPTICS_PREFERENCES,
    hapticsEnabled: true,
  });
  triggerHaptic("light", "transactions");
  assert.equal(hapticImpacts, 1);

  putRawSetting(
    SOUND_AND_HAPTICS_SETTING_KEY,
    JSON.stringify({
      ...DEFAULT_SOUND_AND_HAPTICS_PREFERENCES,
      hapticsEnabled: false,
    }),
  );
  announceDatabaseReplacement();

  triggerHaptic("light", "transactions");
  assert.equal(hapticImpacts, 1);

  // Restore enabled workspace with transactions disabled, calculator enabled
  putRawSetting(
    SOUND_AND_HAPTICS_SETTING_KEY,
    JSON.stringify({
      ...DEFAULT_SOUND_AND_HAPTICS_PREFERENCES,
      hapticsEnabled: true,
      subToggles: {
        transactions: false,
        calculator: true,
        alerts: true,
        destructive: true,
      },
    }),
  );
  announceDatabaseReplacement();

  triggerHaptic("light", "transactions");
  assert.equal(hapticImpacts, 1);
  triggerHaptic("light", "calculator");
  assert.equal(hapticImpacts, 2);
});

test("SET-F01: remounted privacy and sound/haptics hooks read restored workspace and preserve it on partial updates", () => {
  // Initial workspace A: everything disabled
  setPrivacyModeSetting(false);
  setSoundAndHapticsPreferences({
    ...DEFAULT_SOUND_AND_HAPTICS_PREFERENCES,
    hapticsEnabled: false,
    soundEnabled: false,
    soundOnSaveEnabled: false,
  });

  const privacyBefore = usePrivacyMode();
  const feedbackBefore = useSoundAndHaptics();
  assert.equal(privacyBefore.isPrivate, false);
  assert.equal(feedbackBefore.preferences.hapticsEnabled, false);
  assert.equal(feedbackBefore.preferences.soundEnabled, false);

  // Simulate DatabaseProvider unmount -> restore workspace B -> remount
  unmountHooks();
  putRawSetting(PRIVACY_MODE_SETTING_KEY, "true");
  putRawSetting(
    SOUND_AND_HAPTICS_SETTING_KEY,
    JSON.stringify({
      ...DEFAULT_SOUND_AND_HAPTICS_PREFERENCES,
      hapticsEnabled: true,
      soundEnabled: true,
      soundOnSaveEnabled: true,
    }),
  );
  announceDatabaseReplacement();

  const privacyAfter = usePrivacyMode();
  const feedbackAfter = useSoundAndHaptics();
  assert.equal(privacyAfter.isPrivate, true);
  assert.equal(privacyAfter.formatPrivacy("PHP 5,000.00"), "••••••");
  assert.equal(feedbackAfter.preferences.hapticsEnabled, true);
  assert.equal(feedbackAfter.preferences.soundEnabled, true);

  // Toggling one sub-toggle after restore must build on workspace B, not stale workspace A
  feedbackAfter.setSubToggle("calculator", false);
  const persisted = getSoundAndHapticsPreferences(database);
  assert.equal(persisted.hapticsEnabled, true);
  assert.equal(persisted.soundEnabled, true);
  assert.equal(persisted.subToggles.calculator, false);
});

test("SET-F01: replacement invalidation stays O(1) and bounds subsequent reads to one indexed SELECT per cache", () => {
  putRawSetting(PRIVACY_MODE_SETTING_KEY, "true");
  putRawSetting(
    SOUND_AND_HAPTICS_SETTING_KEY,
    JSON.stringify({
      ...DEFAULT_SOUND_AND_HAPTICS_PREFERENCES,
      soundEnabled: true,
      soundOnSaveEnabled: true,
    }),
  );

  const queries = [];
  const originalPrepare = sqlite.prepare.bind(sqlite);
  sqlite.prepare = (query) => {
    queries.push(query);
    return originalPrepare(query);
  };

  try {
    // Invalidation itself performs zero SQLite queries
    announceDatabaseReplacement();
    assert.equal(queries.length, 0);

    // 50 repeated reads warm once (1 SELECT) and serve the remaining 49 from cache
    for (let i = 0; i < 50; i += 1) {
      assert.equal(getPrivacyModeSetting(), true);
    }
    assert.equal(queries.length, 1);

    for (let i = 0; i < 50; i += 1) {
      assert.equal(getSoundAndHapticsPreferences().soundEnabled, true);
    }
    assert.equal(queries.length, 2);

    const plan = originalPrepare(`EXPLAIN QUERY PLAN ${queries[0]}`).all(
      PRIVACY_MODE_SETTING_KEY,
    );
    assert.ok(
      plan.some((row) => /sqlite_autoindex_settings_1/i.test(row.detail)),
      `Expected primary-key index lookup, got: ${JSON.stringify(plan)}`,
    );
  } finally {
    sqlite.prepare = originalPrepare;
  }
});
