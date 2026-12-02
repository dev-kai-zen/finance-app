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
let loggedEvents = [];
let recordedErrors = [];
let perfTraces = [];
let analyticsCollectionCalls = [];
let crashlyticsCollectionCalls = [];
let perfState = { dataCollectionEnabled: true, instrumentationEnabled: true };
let scheduledPaintJobs = [];
let interactionCallbacks = [];
let activeReact = null;
let appStateListeners = new Set();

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

const reactProxy = new Proxy(
  {
    __esModule: true,
    createElement(type, props, ...children) {
      return { $$typeof: "test.element", type, props: { ...props, children } };
    },
  },
  {
    get(target, prop) {
      if (prop === "default") return reactProxy;
      if (prop in target) return target[prop];
      if (!activeReact) {
        throw new Error(`React hook ${String(prop)} called outside harness`);
      }
      return activeReact[prop];
    },
  },
);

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

function flushPaintJobs() {
  const pending = scheduledPaintJobs.splice(0);
  for (const job of pending) {
    if (!job.cancelled) job.fn();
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
  if (request === "@react-native-firebase/app") {
    return {
      getApps: () => [{ name: "[DEFAULT]" }],
      getApp: () => ({ name: "[DEFAULT]" }),
    };
  }
  if (request === "@react-native-firebase/analytics") {
    return {
      getAnalytics: () => ({}),
      logEvent: (_inst, name, params) => {
        loggedEvents.push({ name, params });
      },
      setAnalyticsCollectionEnabled: async (_inst, enabled) => {
        analyticsCollectionCalls.push(enabled);
      },
    };
  }
  if (request === "@react-native-firebase/crashlytics") {
    return {
      getCrashlytics: () => ({}),
      recordError: (_inst, error) => {
        recordedErrors.push(error);
      },
      setAttribute: async () => {},
      setCrashlyticsCollectionEnabled: async (_inst, enabled) => {
        crashlyticsCollectionCalls.push(enabled);
      },
    };
  }
  if (request === "@react-native-firebase/perf") {
    return {
      getPerformance: () => perfState,
      trace: (_inst, name) => {
        perfTraces.push(name);
        return {
          start: () => {},
          stop: () => {},
          putMetric: () => {},
          putAttribute: () => {},
        };
      },
    };
  }
  if (request === "react-native") {
    return {
      Platform: { OS: "android" },
      AppState: {
        addEventListener: (_event, cb) => {
          appStateListeners.add(cb);
          return {
            remove: () => {
              appStateListeners.delete(cb);
            },
          };
        },
      },
      InteractionManager: {
        runAfterInteractions: (cb) => {
          cb();
          return { cancel: () => {} };
        },
      },
    };
  }
  if (request === "expo-constants") {
    return { expoConfig: { version: "1.8.0" } };
  }
  if (
    request === "expo" ||
    request === "expo-sqlite" ||
    request === "expo-router" ||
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
        const job = { fn, cancelled: false };
        scheduledPaintJobs.push(job);
        return () => {
          job.cancelled = true;
        };
      },
    };
  }
  if (request === "@/utils/schedule-after-interactions") {
    return {
      scheduleAfterInteractions: (fn) => {
        const job = { fn, cancelled: false };
        interactionCallbacks.push(job);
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
const telemetryInfra = require("@/infrastructure/telemetry");
const {
  getTelemetryPrivacySettings,
  initializeTelemetrySettings,
  readTelemetryPrivacySettings,
  setCrashReportsSetting,
  setUsageAnalyticsSetting,
} = require("@/modules/settings/services/telemetry-settings.service");
const {
  useTelemetryPrivacy,
} = require("@/modules/settings/hooks/use-telemetry-privacy");
const {
  TelemetryProcessor,
} = require("@/modules/settings/components/telemetry-processor");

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

beforeEach(() => {
  loggedEvents = [];
  recordedErrors = [];
  perfTraces = [];
  analyticsCollectionCalls = [];
  crashlyticsCollectionCalls = [];
  perfState = { dataCollectionEnabled: true, instrumentationEnabled: true };
  scheduledPaintJobs = [];
  interactionCallbacks = [];
  appStateListeners = new Set();
  connect();
  announceDatabaseReplacement();
});

afterEach(() => {
  sqlite.close();
});

test("SET-F10 (Probe J inverted): stored opt-outs fail closed on read error and never enable collection", async () => {
  // Pre-init consent defaults fail closed before initialization runs
  setUsageAnalyticsSetting(false);
  setCrashReportsSetting(false);
  announceDatabaseReplacement();

  // Simulate previously enabled native consent from an earlier workspace
  await telemetryInfra.syncTelemetryConsent({
    usageAnalyticsEnabled: true,
    crashReportsEnabled: true,
  });
  analyticsCollectionCalls = [];
  crashlyticsCollectionCalls = [];

  const originalPrepare = sqlite.prepare.bind(sqlite);
  sqlite.prepare = (query) => {
    if (/^\s*select\b/i.test(query)) {
      throw new Error("injected cold-start/replacement SELECT failure");
    }
    return originalPrepare(query);
  };

  try {
    const readResult = readTelemetryPrivacySettings();
    assert.equal(readResult.ok, false);
    assert.ok(readResult.error instanceof Error);
    assert.equal(readResult.preferences.usageAnalyticsEnabled, false);
    assert.equal(readResult.preferences.crashReportsEnabled, false);

    const prefs = getTelemetryPrivacySettings();
    assert.equal(prefs.usageAnalyticsEnabled, false);
    assert.equal(prefs.crashReportsEnabled, false);

    const initialized = initializeTelemetrySettings();
    assert.equal(initialized, false);
    await Promise.resolve();
    await Promise.resolve();

    // Collection is actively disabled across analytics, crashlytics, and performance
    assert.equal(telemetryInfra.isUsageAnalyticsEnabled(), false);
    assert.equal(telemetryInfra.isCrashReportsEnabled(), false);
    assert.equal(analyticsCollectionCalls.at(-1), false);
    assert.equal(crashlyticsCollectionCalls.at(-1), false);
    assert.equal(perfState.dataCollectionEnabled, false);
    assert.equal(perfState.instrumentationEnabled, false);

    telemetryInfra.logTelemetryEvent("app_launched", {
      is_first_launch: false,
      app_version: "1.8.0",
    });
    telemetryInfra.recordCrashlyticsError(new Error("should not record"));
    const trace = telemetryInfra.startPerformanceTrace("startup");
    trace.stop();

    assert.equal(loggedEvents.length, 0);
    assert.equal(recordedErrors.length, 0);
    assert.equal(perfTraces.length, 0);
  } finally {
    sqlite.prepare = originalPrepare;
  }

  // Once storage recovers, reload returns exact stored opt-outs (failed read was not cached)
  assert.equal(initializeTelemetrySettings(), true);
  assert.equal(getTelemetryPrivacySettings().usageAnalyticsEnabled, false);
  assert.equal(getTelemetryPrivacySettings().crashReportsEnabled, false);
  assert.equal(telemetryInfra.isUsageAnalyticsEnabled(), false);
  assert.equal(telemetryInfra.isCrashReportsEnabled(), false);
});

test("SET-F10 / Q-SET03: distinguishes genuinely absent first-install opt-in keys from read errors and reloads mixed stored choices", () => {
  // Fresh DB with absent keys defaults strictly to opt-in (false) with ok: true (Q-SET03 settled)
  const freshRead = readTelemetryPrivacySettings();
  assert.equal(freshRead.ok, true);
  assert.equal(freshRead.error, null);
  assert.equal(freshRead.preferences.usageAnalyticsEnabled, false);
  assert.equal(freshRead.preferences.crashReportsEnabled, false);

  // Mixed choices: usage=true, crash=false -> fail read -> fail closed -> recover -> exact mixed values
  setUsageAnalyticsSetting(true);
  setCrashReportsSetting(false);
  announceDatabaseReplacement();

  const originalPrepare = sqlite.prepare.bind(sqlite);
  sqlite.prepare = (query) => {
    if (/^\s*select\b/i.test(query)) {
      throw new Error("transient read failure");
    }
    return originalPrepare(query);
  };
  assert.equal(initializeTelemetrySettings(), false);
  assert.equal(telemetryInfra.isUsageAnalyticsEnabled(), false);
  assert.equal(telemetryInfra.isCrashReportsEnabled(), false);

  sqlite.prepare = originalPrepare;
  assert.equal(initializeTelemetrySettings(), true);
  assert.equal(getTelemetryPrivacySettings().usageAnalyticsEnabled, true);
  assert.equal(getTelemetryPrivacySettings().crashReportsEnabled, false);
  assert.equal(telemetryInfra.isUsageAnalyticsEnabled(), true);
  assert.equal(telemetryInfra.isCrashReportsEnabled(), false);
});

test("SET-F10: independent switch write after transient pre-read failure never enables sibling opt-out", () => {
  setUsageAnalyticsSetting(false);
  setCrashReportsSetting(false);
  announceDatabaseReplacement();

  const originalPrepare = sqlite.prepare.bind(sqlite);
  let failSelectCount = 1;
  sqlite.prepare = (query) => {
    if (/^\s*select\b/i.test(query) && failSelectCount > 0) {
      failSelectCount -= 1;
      throw new Error("transient pre-read failure");
    }
    return originalPrepare(query);
  };

  try {
    setUsageAnalyticsSetting(true);
  } finally {
    sqlite.prepare = originalPrepare;
  }

  // Usage enabled, sibling Crash Reports stayed false
  assert.equal(getTelemetryPrivacySettings().usageAnalyticsEnabled, true);
  assert.equal(getTelemetryPrivacySettings().crashReportsEnabled, false);
  assert.equal(telemetryInfra.isUsageAnalyticsEnabled(), true);
  assert.equal(telemetryInfra.isCrashReportsEnabled(), false);

  // Rapid independent toggles through useTelemetryPrivacy retain final intended values
  const hook = createHookHarness(useTelemetryPrivacy);
  hook.current.setUsageAnalytics(false);
  hook.current.setUsageAnalytics(true);
  hook.current.setUsageAnalytics(false);
  flushPaintJobs();

  assert.equal(hook.current.usageAnalyticsEnabled, false);
  assert.equal(hook.current.crashReportsEnabled, false);
  assert.equal(getTelemetryPrivacySettings(database).usageAnalyticsEnabled, false);
  assert.equal(getTelemetryPrivacySettings(database).crashReportsEnabled, false);
  hook.unmount();
});

test("SET-F10: TelemetryProcessor suppresses app_launched on read failure and retries cleanly upon recovery", () => {
  // Store usage=true, crash=false so we can verify recovery loads exact choices
  setUsageAnalyticsSetting(true);
  setCrashReportsSetting(false);
  announceDatabaseReplacement();

  const originalSetTimeout = global.setTimeout;
  const originalClearTimeout = global.clearTimeout;
  const timers = new Map();
  let nextId = 0;
  global.setTimeout = (fn, ms) => {
    const id = ++nextId;
    timers.set(id, { fn, ms });
    return id;
  };
  global.clearTimeout = (id) => {
    timers.delete(id);
  };

  const originalPrepare = sqlite.prepare.bind(sqlite);
  let blockReads = true;
  sqlite.prepare = (query) => {
    if (blockReads && /^\s*select\b/i.test(query)) {
      throw new Error("startup storage busy");
    }
    return originalPrepare(query);
  };

  try {
    const processor = createHookHarness(TelemetryProcessor);
    assert.equal(interactionCallbacks.length, 1);
    interactionCallbacks.splice(0)[0].fn();

    // Failed init: app_launched NOT dispatched, retry scheduled, consent disabled
    assert.equal(loggedEvents.length, 0);
    assert.equal(telemetryInfra.isUsageAnalyticsEnabled(), false);
    assert.equal(timers.size, 1);

    // Recover storage and run scheduled retry
    blockReads = false;
    const [[id, timer]] = [...timers.entries()];
    timers.delete(id);
    timer.fn();

    // Flush deferred logTelemetryEvent interaction callback
    const pendingInteractions = interactionCallbacks.splice(0);
    for (const job of pendingInteractions) {
      if (!job.cancelled) job.fn();
    }

    assert.equal(telemetryInfra.isUsageAnalyticsEnabled(), true);
    assert.equal(telemetryInfra.isCrashReportsEnabled(), false);
    assert.equal(loggedEvents.length, 1);
    assert.equal(loggedEvents[0].name, "app_launched");
    assert.equal(timers.size, 0);
    assert.equal(appStateListeners.size, 0);

    processor.unmount();
  } finally {
    sqlite.prepare = originalPrepare;
    global.setTimeout = originalSetTimeout;
    global.clearTimeout = originalClearTimeout;
  }
});
