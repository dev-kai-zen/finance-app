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
let activeReact = null;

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

function createHookHarness(useHook) {
  let states = [];
  let refs = [];
  let effects = [];
  let mounted = false;
  let unmounted = false;
  let setStateAfterUnmountCount = 0;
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
        if (unmounted) {
          setStateAfterUnmountCount += 1;
          return;
        }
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
    get setStateAfterUnmountCount() {
      return setStateAfterUnmountCount;
    },
    unmount() {
      unmounted = true;
      effects.splice(0).forEach((cleanup) => cleanup());
    },
  };
}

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

function flushScheduledJobs({ ignoreCancelled = false } = {}) {
  const pending = scheduledJobs.splice(0);
  for (const job of pending) {
    if (ignoreCancelled || !job.cancelled) {
      job.fn();
    }
  }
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
  DASHBOARD_LAYOUT_SETTING_KEY,
  GENERAL_SEARCH_SETTING_KEY,
  PRIVACY_MODE_SETTING_KEY,
  USAGE_ANALYTICS_SETTING_KEY,
} = require("@/modules/settings/constants/settings.constants");
const {
  DEFAULT_DASHBOARD_LAYOUT,
  getExperiencePreferencesSnapshot,
  setGeneralSearchEnabled,
  subscribeToExperiencePreferences,
} = require("@/modules/settings/services/experience-preferences.service");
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
  deleteAllUserData,
} = require("@/modules/settings/repositories/reset-data.repository");
const {
  useExperiencePreferences,
} = require("@/modules/settings/hooks/use-experience-preferences");
const { usePrivacyMode } = require("@/modules/settings/hooks/use-privacy-mode");
const {
  useTelemetryPrivacy,
} = require("@/modules/settings/hooks/use-telemetry-privacy");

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

function putRawSetting(key, value) {
  sqlite
    .prepare(
      "INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, ?)",
    )
    .run(key, value, Date.now());
}

function readRawSetting(key) {
  return (
    sqlite.prepare("SELECT value FROM settings WHERE key = ?").get(key)
      ?.value ?? null
  );
}

function blockWritesForKey(key) {
  sqlite.exec(
    `CREATE TEMP TRIGGER set_f04_block_insert BEFORE INSERT ON settings WHEN NEW.key = '${key}' BEGIN SELECT RAISE(ABORT, 'injected write failure'); END;`,
  );
  sqlite.exec(
    `CREATE TEMP TRIGGER set_f04_block_update BEFORE UPDATE ON settings WHEN NEW.key = '${key}' BEGIN SELECT RAISE(ABORT, 'injected write failure'); END;`,
  );
}

function unblockWrites() {
  sqlite.exec("DROP TRIGGER IF EXISTS set_f04_block_insert;");
  sqlite.exec("DROP TRIGGER IF EXISTS set_f04_block_update;");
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

test("SET-F04 (Probe E): deferred experience, privacy, and telemetry writes never touch a replaced workspace", () => {
  // Seed workspace A
  setGeneralSearchEnabled(true);
  setPrivacyModeSetting(false);
  setUsageAnalyticsSetting(false);
  setCrashReportsSetting(false);
  syncCalls = [];
  consentCalls = [];

  const experienceHook = createHookHarness(useExperiencePreferences);
  const privacyHook = createHookHarness(usePrivacyMode);
  const telemetryHook = createHookHarness(useTelemetryPrivacy);

  let settledCount = 0;
  // Queue deferred mutations in workspace A
  experienceHook.current.setGeneralSearch(false);
  experienceHook.current.toggleDashboardWidget("netWorth", false);
  privacyHook.current.setPrivacyMode(false, () => {
    settledCount += 1;
  });
  telemetryHook.current.setUsageAnalytics(true, () => {
    settledCount += 1;
  });
  telemetryHook.current.setCrashReports(true, () => {
    settledCount += 1;
  });

  assert.equal(scheduledJobs.length, 5);

  // Unmount old workspace hooks, install replacement workspace B values, announce replacement
  experienceHook.unmount();
  privacyHook.unmount();
  telemetryHook.unmount();

  putRawSetting(GENERAL_SEARCH_SETTING_KEY, "true");
  putRawSetting(
    DASHBOARD_LAYOUT_SETTING_KEY,
    JSON.stringify(DEFAULT_DASHBOARD_LAYOUT),
  );
  putRawSetting(PRIVACY_MODE_SETTING_KEY, "true");
  putRawSetting(USAGE_ANALYTICS_SETTING_KEY, "false");
  putRawSetting(CRASH_REPORTS_SETTING_KEY, "false");

  let expNotified = 0;
  let privNotified = 0;
  let telNotified = 0;
  const unsubExp = subscribeToExperiencePreferences(() => {
    expNotified += 1;
  });
  const unsubPriv = subscribeToPrivacyModeSetting(() => {
    privNotified += 1;
  });
  const unsubTel = subscribeToTelemetrySettings(() => {
    telNotified += 1;
  });

  announceDatabaseReplacement();

  // Even if raw scheduled callbacks are forcibly flushed after cancellation, generation guard blocks all writes
  flushScheduledJobs({ ignoreCancelled: true });

  unsubExp();
  unsubPriv();
  unsubTel();

  // Zero writes, zero notifications, zero syncs, zero consent updates in workspace B
  assert.equal(readRawSetting(GENERAL_SEARCH_SETTING_KEY), "true");
  assert.deepEqual(
    JSON.parse(readRawSetting(DASHBOARD_LAYOUT_SETTING_KEY)).hidden,
    DEFAULT_DASHBOARD_LAYOUT.hidden,
  );
  assert.equal(readRawSetting(PRIVACY_MODE_SETTING_KEY), "true");
  assert.equal(readRawSetting(USAGE_ANALYTICS_SETTING_KEY), "false");
  assert.equal(readRawSetting(CRASH_REPORTS_SETTING_KEY), "false");

  assert.equal(getExperiencePreferencesSnapshot().generalSearchEnabled, true);
  assert.equal(getPrivacyModeSetting(), true);
  assert.equal(getTelemetryPrivacySettings().usageAnalyticsEnabled, false);
  assert.equal(getTelemetryPrivacySettings().crashReportsEnabled, false);

  assert.equal(expNotified, 0);
  assert.equal(privNotified, 0);
  assert.equal(telNotified, 0);
  assert.equal(syncCalls.length, 0);
  assert.equal(consentCalls.length, 0);
  assert.equal(settledCount, 3);
});

test("SET-F04: deferred writes queued right before Reset All Data do not leak into the freshly wiped database", () => {
  const experienceHook = createHookHarness(useExperiencePreferences);
  const privacyHook = createHookHarness(usePrivacyMode);

  experienceHook.current.setGeneralSearch(false);
  privacyHook.current.setPrivacyMode(true);

  experienceHook.unmount();
  privacyHook.unmount();

  database.transaction((tx) => {
    deleteAllUserData(tx);
  });
  announceDatabaseReplacement();
  flushScheduledJobs({ ignoreCancelled: true });

  assert.equal(
    sqlite.prepare("SELECT count(*) AS count FROM settings").get().count,
    0,
  );
  assert.equal(syncCalls.length, 0);
});

test("SET-F04 (Q-SET01): ordinary same-workspace navigation preserves queued edits without updating unmounted hooks", () => {
  setGeneralSearchEnabled(true);
  setPrivacyModeSetting(false);
  setUsageAnalyticsSetting(true);
  syncCalls = [];
  consentCalls = [];

  const experienceHook = createHookHarness(useExperiencePreferences);
  const privacyHook = createHookHarness(usePrivacyMode);
  const telemetryHook = createHookHarness(useTelemetryPrivacy);

  // User flips preferences and immediately navigates back (unmount WITHOUT replacement)
  experienceHook.current.setGeneralSearch(false);
  privacyHook.current.setPrivacyMode(true);
  telemetryHook.current.setUsageAnalytics(false);

  experienceHook.unmount();
  privacyHook.unmount();
  telemetryHook.unmount();

  flushScheduledJobs();

  assert.equal(readRawSetting(GENERAL_SEARCH_SETTING_KEY), "false");
  assert.equal(readRawSetting(PRIVACY_MODE_SETTING_KEY), "true");
  assert.equal(readRawSetting(USAGE_ANALYTICS_SETTING_KEY), "false");

  assert.equal(getExperiencePreferencesSnapshot().generalSearchEnabled, false);
  assert.equal(getPrivacyModeSetting(), true);
  assert.equal(getTelemetryPrivacySettings().usageAnalyticsEnabled, false);
  assert.equal(syncCalls.length, 3);
  assert.equal(consentCalls.length, 1);

  // Unmounted hooks never received setState after unmount
  assert.equal(experienceHook.setStateAfterUnmountCount, 0);
  assert.equal(privacyHook.setStateAfterUnmountCount, 0);
  assert.equal(telemetryHook.setStateAfterUnmountCount, 0);
});

test("SET-F04: rapid toggles coalesce to one final write per key and settle every onComplete callback", () => {
  setGeneralSearchEnabled(true);
  setPrivacyModeSetting(false);
  syncCalls = [];

  const experienceHook = createHookHarness(useExperiencePreferences);
  const privacyHook = createHookHarness(usePrivacyMode);

  // Rapidly toggle General Search 3 times before frame flush
  experienceHook.current.setGeneralSearch(false);
  experienceHook.current.setGeneralSearch(true);
  experienceHook.current.setGeneralSearch(false);

  // Rapidly edit Dashboard layout twice in the same frame -> coalesces both edits into 1 write
  experienceHook.current.toggleDashboardWidget("cashflow", false);
  experienceHook.current.setShowGreetingQuote(false);

  // Rapidly toggle Privacy Mode 3 times with onComplete callbacks
  let completed = 0;
  privacyHook.current.togglePrivacyMode(() => {
    completed += 1;
  });
  privacyHook.current.togglePrivacyMode(() => {
    completed += 1;
  });
  privacyHook.current.togglePrivacyMode(() => {
    completed += 1;
  });

  flushScheduledJobs();

  // Only 3 total writes committed (1 generalSearch + 1 dashboardLayout + 1 privacy), not 8
  assert.equal(syncCalls.length, 3);
  assert.equal(readRawSetting(GENERAL_SEARCH_SETTING_KEY), "false");
  assert.equal(readRawSetting(PRIVACY_MODE_SETTING_KEY), "true");
  assert.equal(completed, 3);

  const persistedLayout = JSON.parse(
    readRawSetting(DASHBOARD_LAYOUT_SETTING_KEY),
  );
  assert.ok(persistedLayout.hidden.includes("cashflow"));
  assert.equal(persistedLayout.showGreetingQuote, false);

  experienceHook.unmount();
  privacyHook.unmount();
});

test("SET-F04: layout actions stay pure outside state updaters and roll back with error recovery on write failure", () => {
  setGeneralSearchEnabled(true);
  const hook = createHookHarness(useExperiencePreferences);
  assert.equal(hook.current.generalSearchEnabled, true);
  assert.equal(hook.current.error, null);

  // All 5 layout mutations schedule cleanly without side-effectful state updaters
  hook.current.toggleDashboardWidget("netWorth", false);
  hook.current.moveDashboardWidget("cashflow", "up");
  hook.current.reorderDashboardWidgets([
    "greeting",
    "cashflow",
    "netWorth",
    "quickActions",
    "accountsStrip",
    "topCategories",
    "recentTransactions",
  ]);
  hook.current.setShowGreetingQuote(false);
  hook.current.setQuoteColors("#111111", "#ffffff");
  flushScheduledJobs();

  const savedLayout = getExperiencePreferencesSnapshot().dashboardLayout;
  assert.ok(savedLayout.hidden.includes("netWorth"));
  assert.equal(savedLayout.order[1], "cashflow");
  assert.equal(savedLayout.showGreetingQuote, false);
  assert.equal(savedLayout.quoteBackgroundColor, "#111111");
  assert.equal(savedLayout.quoteTextColor, "#ffffff");

  // Write failure rolls back optimistic snapshot and exposes error; retry succeeds
  blockWritesForKey(GENERAL_SEARCH_SETTING_KEY);
  hook.current.setGeneralSearch(false);
  assert.equal(hook.current.generalSearchEnabled, false);
  flushScheduledJobs();
  unblockWrites();

  assert.equal(hook.current.generalSearchEnabled, true);
  assert.ok(hook.current.error instanceof Error);
  assert.equal(readRawSetting(GENERAL_SEARCH_SETTING_KEY), "true");

  hook.current.setGeneralSearch(false);
  flushScheduledJobs();
  assert.equal(hook.current.generalSearchEnabled, false);
  assert.equal(hook.current.error, null);
  assert.equal(readRawSetting(GENERAL_SEARCH_SETTING_KEY), "false");

  hook.unmount();
});
