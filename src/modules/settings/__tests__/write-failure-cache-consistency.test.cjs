const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

global.__DEV__ = true;
global.requestAnimationFrame = (fn) => {
  fn();
  return 1;
};

const root = path.resolve(__dirname, "../../..");
let sqlite;
let database;
let syncCalls = [];
let consentCalls = [];
let scheduledJobs = [];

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

// Minimal stateful React hook runner that re-renders on setState
function createHookHarness(useHook) {
  let states = [];
  let refs = [];
  let effects = [];
  let mounted = false;
  let stateIndex = 0;
  let refIndex = 0;
  let currentResult;

  const reactShim = {
    useState(initial) {
      const idx = stateIndex++;
      if (!mounted) {
        states[idx] = typeof initial === "function" ? initial() : initial;
      }
      const setState = (next) => {
        const prev = states[idx];
        const value = typeof next === "function" ? next(prev) : next;
        if (!Object.is(prev, value)) {
          states[idx] = value;
          render();
        }
      };
      return [states[idx], setState];
    },
    useRef(initial) {
      const idx = refIndex++;
      if (!mounted) {
        refs[idx] = { current: initial };
      }
      return refs[idx];
    },
    useCallback(fn) {
      return fn;
    },
    useEffect(fn) {
      if (!mounted) {
        const cleanup = fn();
        if (typeof cleanup === "function") {
          effects.push(cleanup);
        }
      }
    },
  };

  function render() {
    stateIndex = 0;
    refIndex = 0;
    activeReact = reactShim;
    currentResult = useHook();
    mounted = true;
    return currentResult;
  }

  render();

  return {
    get current() {
      return currentResult;
    },
    unmount() {
      effects.splice(0).forEach((cleanup) => cleanup());
    },
  };
}

let activeReact = null;
const reactProxy = new Proxy(
  {},
  {
    get(_target, prop) {
      if (!activeReact) {
        throw new Error(`React hook ${String(prop)} called outside harness`);
      }
      return activeReact[prop];
    },
  },
);

function flushScheduledJobs() {
  const pending = scheduledJobs.splice(0);
  pending.forEach((job) => {
    if (!job.cancelled) {
      job.fn();
    }
  });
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
    return reactProxy;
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
    return {
      queueDebouncedQuickSync: (keys) => {
        syncCalls.push(keys);
      },
    };
  }
  if (request === "@/infrastructure/telemetry") {
    return {
      syncTelemetryConsent: async (prefs) => {
        consentCalls.push(prefs);
      },
    };
  }
  if (request === "@/utils/schedule-after-paint") {
    return {
      scheduleAfterPaint: (fn) => {
        const job = { fn, cancelled: false };
        scheduledJobs.push(job);
        return () => {
          job.cancelled = true;
        };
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
  CRASH_REPORTS_SETTING_KEY,
  PRIVACY_MODE_SETTING_KEY,
  SOUND_AND_HAPTICS_SETTING_KEY,
  USAGE_ANALYTICS_SETTING_KEY,
} = require("@/modules/settings/constants/settings.constants");
const {
  getPrivacyModeSetting,
  setPrivacyModeSetting,
  subscribeToPrivacyModeSetting,
} = require("@/modules/settings/services/privacy-mode.service");
const {
  getTelemetryPrivacySettings,
  setCrashReportsSetting,
  setUsageAnalyticsSetting,
  subscribeToTelemetrySettings,
} = require("@/modules/settings/services/telemetry-settings.service");
const {
  DEFAULT_SOUND_AND_HAPTICS_PREFERENCES,
  getSoundAndHapticsPreferences,
  setSoundAndHapticsPreferences,
  subscribeToSoundAndHapticsPreferences,
} = require("@/modules/settings/services/sound-and-haptics.service");
const { usePrivacyMode } = require("@/modules/settings/hooks/use-privacy-mode");
const {
  useTelemetryPrivacy,
} = require("@/modules/settings/hooks/use-telemetry-privacy");
const {
  useSoundAndHaptics,
} = require("@/modules/settings/hooks/use-sound-and-haptics");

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
            return {
              getAllSync: () => rows.map((row) => Object.values(row)),
              getFirstSync: () => (rows[0] ? Object.values(rows[0]) : null),
            };
          },
        };
      },
    },
    { schema },
  );
  database.dialect.migrate(migrations, database.session);
}

function readRawSetting(key) {
  return (
    sqlite.prepare("SELECT value FROM settings WHERE key = ?").get(key)
      ?.value ?? null
  );
}

function blockWritesForKey(key) {
  sqlite.exec(
    `CREATE TEMP TRIGGER set_f03_block_insert BEFORE INSERT ON settings WHEN NEW.key = '${key}' BEGIN SELECT RAISE(ABORT, 'injected write failure'); END;`,
  );
  sqlite.exec(
    `CREATE TEMP TRIGGER set_f03_block_update BEFORE UPDATE ON settings WHEN NEW.key = '${key}' BEGIN SELECT RAISE(ABORT, 'injected write failure'); END;`,
  );
}

function unblockWrites() {
  sqlite.exec("DROP TRIGGER IF EXISTS set_f03_block_insert;");
  sqlite.exec("DROP TRIGGER IF EXISTS set_f03_block_update;");
}

beforeEach(() => {
  syncCalls = [];
  consentCalls = [];
  scheduledJobs = [];
  connect();
  announceDatabaseReplacement();
});

afterEach(() => {
  sqlite.close();
});

test("SET-F03: rejected privacy writes in both directions never poison cache, listeners, or sync", () => {
  for (const [initial, attempted] of [
    [true, false],
    [false, true],
  ]) {
    setPrivacyModeSetting(initial);
    assert.equal(getPrivacyModeSetting(), initial);

    syncCalls = [];
    let notified = 0;
    const unsubscribe = subscribeToPrivacyModeSetting(() => {
      notified += 1;
    });

    blockWritesForKey(PRIVACY_MODE_SETTING_KEY);
    try {
      assert.throws(
        () => setPrivacyModeSetting(attempted),
        /injected write failure/,
      );
    } finally {
      unblockWrites();
    }

    assert.equal(readRawSetting(PRIVACY_MODE_SETTING_KEY), String(initial));
    assert.equal(getPrivacyModeSetting(), initial);
    assert.equal(getPrivacyModeSetting(database), initial);
    assert.equal(notified, 0);
    assert.equal(syncCalls.length, 0);

    // Retry succeeds and persists across simulated restart
    setPrivacyModeSetting(attempted);
    unsubscribe();
    assert.equal(notified, 1);
    assert.equal(syncCalls.length, 1);
    assert.equal(readRawSetting(PRIVACY_MODE_SETTING_KEY), String(attempted));
    assert.equal(getPrivacyModeSetting(), attempted);

    announceDatabaseReplacement();
    assert.equal(getPrivacyModeSetting(), attempted);
  }
});

test("SET-F03: rejected telemetry writes in both directions never poison cache, consent, listeners, or sync", () => {
  for (const [initial, attempted] of [
    [true, false],
    [false, true],
  ]) {
    // Usage Analytics
    setUsageAnalyticsSetting(initial);
    assert.equal(getTelemetryPrivacySettings().usageAnalyticsEnabled, initial);

    syncCalls = [];
    consentCalls = [];
    let notified = 0;
    let unsubscribe = subscribeToTelemetrySettings(() => {
      notified += 1;
    });

    blockWritesForKey(USAGE_ANALYTICS_SETTING_KEY);
    try {
      assert.throws(
        () => setUsageAnalyticsSetting(attempted),
        /injected write failure/,
      );
    } finally {
      unblockWrites();
    }

    assert.equal(readRawSetting(USAGE_ANALYTICS_SETTING_KEY), String(initial));
    assert.equal(getTelemetryPrivacySettings().usageAnalyticsEnabled, initial);
    assert.equal(
      getTelemetryPrivacySettings(database).usageAnalyticsEnabled,
      initial,
    );
    assert.equal(notified, 0);
    assert.equal(syncCalls.length, 0);
    assert.equal(consentCalls.length, 0);

    setUsageAnalyticsSetting(attempted);
    unsubscribe();
    assert.equal(notified, 1);
    assert.equal(syncCalls.length, 1);
    assert.equal(consentCalls.length, 1);
    assert.equal(consentCalls[0].usageAnalyticsEnabled, attempted);

    announceDatabaseReplacement();
    assert.equal(getTelemetryPrivacySettings().usageAnalyticsEnabled, attempted);

    // Crash Reports
    setCrashReportsSetting(initial);
    assert.equal(getTelemetryPrivacySettings().crashReportsEnabled, initial);

    syncCalls = [];
    consentCalls = [];
    notified = 0;
    unsubscribe = subscribeToTelemetrySettings(() => {
      notified += 1;
    });

    blockWritesForKey(CRASH_REPORTS_SETTING_KEY);
    try {
      assert.throws(
        () => setCrashReportsSetting(attempted),
        /injected write failure/,
      );
    } finally {
      unblockWrites();
    }

    assert.equal(readRawSetting(CRASH_REPORTS_SETTING_KEY), String(initial));
    assert.equal(getTelemetryPrivacySettings().crashReportsEnabled, initial);
    assert.equal(
      getTelemetryPrivacySettings(database).crashReportsEnabled,
      initial,
    );
    assert.equal(notified, 0);
    assert.equal(syncCalls.length, 0);
    assert.equal(consentCalls.length, 0);

    setCrashReportsSetting(attempted);
    unsubscribe();
    assert.equal(notified, 1);
    assert.equal(syncCalls.length, 1);
    assert.equal(consentCalls.length, 1);
    assert.equal(consentCalls[0].crashReportsEnabled, attempted);

    announceDatabaseReplacement();
    assert.equal(getTelemetryPrivacySettings().crashReportsEnabled, attempted);
  }
});

test("SET-F03: rejected sound and haptics writes in both directions never poison cache, listeners, or sync", () => {
  const enabledPrefs = {
    ...DEFAULT_SOUND_AND_HAPTICS_PREFERENCES,
    hapticsEnabled: true,
    soundEnabled: true,
    soundOnSaveEnabled: true,
  };
  const disabledPrefs = {
    ...DEFAULT_SOUND_AND_HAPTICS_PREFERENCES,
    hapticsEnabled: false,
    soundEnabled: false,
    soundOnSaveEnabled: false,
  };

  for (const [initial, attempted] of [
    [enabledPrefs, disabledPrefs],
    [disabledPrefs, enabledPrefs],
  ]) {
    setSoundAndHapticsPreferences(initial);
    assert.equal(
      getSoundAndHapticsPreferences().hapticsEnabled,
      initial.hapticsEnabled,
    );

    syncCalls = [];
    let notified = 0;
    const unsubscribe = subscribeToSoundAndHapticsPreferences(() => {
      notified += 1;
    });

    blockWritesForKey(SOUND_AND_HAPTICS_SETTING_KEY);
    try {
      assert.throws(
        () => setSoundAndHapticsPreferences(attempted),
        /injected write failure/,
      );
    } finally {
      unblockWrites();
    }

    assert.equal(
      JSON.parse(readRawSetting(SOUND_AND_HAPTICS_SETTING_KEY)).hapticsEnabled,
      initial.hapticsEnabled,
    );
    assert.equal(
      getSoundAndHapticsPreferences().hapticsEnabled,
      initial.hapticsEnabled,
    );
    assert.equal(
      getSoundAndHapticsPreferences().soundEnabled,
      initial.soundEnabled,
    );
    assert.equal(
      getSoundAndHapticsPreferences(database).hapticsEnabled,
      initial.hapticsEnabled,
    );
    assert.equal(notified, 0);
    assert.equal(syncCalls.length, 0);

    // Retry succeeds and holds across simulated restart
    setSoundAndHapticsPreferences(attempted);
    unsubscribe();
    assert.equal(notified, 1);
    assert.equal(syncCalls.length, 1);

    announceDatabaseReplacement();
    assert.equal(
      getSoundAndHapticsPreferences().hapticsEnabled,
      attempted.hapticsEnabled,
    );
    assert.equal(
      getSoundAndHapticsPreferences().soundEnabled,
      attempted.soundEnabled,
    );
  }
});

test("SET-F03: usePrivacyMode rolls back optimistic state, settles onComplete, exposes error, and recovers on retry", () => {
  setPrivacyModeSetting(true);
  const hook = createHookHarness(usePrivacyMode);
  assert.equal(hook.current.isPrivate, true);
  assert.equal(hook.current.error, null);

  let completed = 0;
  blockWritesForKey(PRIVACY_MODE_SETTING_KEY);
  hook.current.togglePrivacyMode(() => {
    completed += 1;
  });

  // Optimistic before scheduled persistence runs
  assert.equal(hook.current.isPrivate, false);

  flushScheduledJobs();
  unblockWrites();

  // Rolled back to true, error captured, onComplete still settled (prevents stuck header spinner)
  assert.equal(hook.current.isPrivate, true);
  assert.ok(hook.current.error instanceof Error);
  assert.equal(completed, 1);
  assert.equal(getPrivacyModeSetting(), true);
  assert.equal(readRawSetting(PRIVACY_MODE_SETTING_KEY), "true");

  // Retry succeeds, clears error, and survives simulated restart
  hook.current.togglePrivacyMode(() => {
    completed += 1;
  });
  flushScheduledJobs();

  assert.equal(hook.current.isPrivate, false);
  assert.equal(hook.current.error, null);
  assert.equal(completed, 2);
  assert.equal(readRawSetting(PRIVACY_MODE_SETTING_KEY), "false");

  hook.unmount();
  announceDatabaseReplacement();
  assert.equal(getPrivacyModeSetting(), false);
});

test("SET-F03: useTelemetryPrivacy rolls back optimistic switches, settles onComplete, and recovers on retry", () => {
  setUsageAnalyticsSetting(true);
  setCrashReportsSetting(true);
  consentCalls = [];

  const hook = createHookHarness(useTelemetryPrivacy);
  assert.equal(hook.current.usageAnalyticsEnabled, true);
  assert.equal(hook.current.crashReportsEnabled, true);

  let completed = 0;
  blockWritesForKey(USAGE_ANALYTICS_SETTING_KEY);
  hook.current.setUsageAnalytics(false, () => {
    completed += 1;
  });
  assert.equal(hook.current.usageAnalyticsEnabled, false);

  flushScheduledJobs();
  unblockWrites();

  assert.equal(hook.current.usageAnalyticsEnabled, true);
  assert.ok(hook.current.error instanceof Error);
  assert.equal(completed, 1);
  assert.equal(consentCalls.length, 0);
  assert.equal(getTelemetryPrivacySettings().usageAnalyticsEnabled, true);

  // Retry succeeds
  hook.current.setUsageAnalytics(false, () => {
    completed += 1;
  });
  flushScheduledJobs();

  assert.equal(hook.current.usageAnalyticsEnabled, false);
  assert.equal(hook.current.error, null);
  assert.equal(completed, 2);
  assert.equal(consentCalls.length, 1);
  assert.equal(consentCalls[0].usageAnalyticsEnabled, false);

  // Crash reports failure + rollback + retry
  blockWritesForKey(CRASH_REPORTS_SETTING_KEY);
  hook.current.setCrashReports(false, () => {
    completed += 1;
  });
  flushScheduledJobs();
  unblockWrites();

  assert.equal(hook.current.crashReportsEnabled, true);
  assert.ok(hook.current.error instanceof Error);
  assert.equal(completed, 3);
  assert.equal(consentCalls.length, 1);

  hook.current.setCrashReports(false, () => {
    completed += 1;
  });
  flushScheduledJobs();

  assert.equal(hook.current.crashReportsEnabled, false);
  assert.equal(hook.current.error, null);
  assert.equal(completed, 4);
  assert.equal(consentCalls.length, 2);
  assert.equal(consentCalls[1].crashReportsEnabled, false);

  hook.unmount();
  announceDatabaseReplacement();
  assert.equal(getTelemetryPrivacySettings().usageAnalyticsEnabled, false);
  assert.equal(getTelemetryPrivacySettings().crashReportsEnabled, false);
});

test("SET-F03: useSoundAndHaptics handles write failures without crashing, keeps state truthful, and recovers on retry", () => {
  setSoundAndHapticsPreferences({
    ...DEFAULT_SOUND_AND_HAPTICS_PREFERENCES,
    hapticsEnabled: true,
    soundEnabled: true,
    soundOnSaveEnabled: true,
  });

  const hook = createHookHarness(useSoundAndHaptics);
  assert.equal(hook.current.preferences.hapticsEnabled, true);
  assert.equal(hook.current.preferences.soundEnabled, true);
  assert.equal(hook.current.error, null);

  blockWritesForKey(SOUND_AND_HAPTICS_SETTING_KEY);
  assert.doesNotThrow(() => {
    hook.current.setHapticsEnabled(false);
    hook.current.setSoundEnabled(false);
  });
  unblockWrites();

  assert.equal(hook.current.preferences.hapticsEnabled, true);
  assert.equal(hook.current.preferences.soundEnabled, true);
  assert.ok(hook.current.error instanceof Error);
  assert.equal(getSoundAndHapticsPreferences().hapticsEnabled, true);
  assert.equal(getSoundAndHapticsPreferences().soundEnabled, true);

  // Retry succeeds, clears error, and matches after simulated restart
  hook.current.setHapticsEnabled(false);
  assert.equal(hook.current.preferences.hapticsEnabled, false);
  assert.equal(hook.current.error, null);

  hook.current.setSoundEnabled(false);
  assert.equal(hook.current.preferences.soundEnabled, false);
  assert.equal(hook.current.error, null);

  hook.unmount();
  announceDatabaseReplacement();
  assert.equal(getSoundAndHapticsPreferences().hapticsEnabled, false);
  assert.equal(getSoundAndHapticsPreferences().soundEnabled, false);
});
