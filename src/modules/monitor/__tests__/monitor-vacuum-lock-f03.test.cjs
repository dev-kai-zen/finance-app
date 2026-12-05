const { test, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const { I18n } = require("i18n-js");
const ts = require("typescript");

const srcRoot = path.resolve(__dirname, "../../..");
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

function registerTsLoader() {
  for (const ext of [".ts", ".tsx"]) {
    require.extensions[ext] = function (mod, filename) {
      const source = fs.readFileSync(filename, "utf8");
      const { outputText } = ts.transpileModule(source, {
        fileName: filename,
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
          jsx: ts.JsxEmit.ReactJSX,
          esModuleInterop: true,
        },
      });
      mod._compile(outputText, filename);
    };
  }
}
registerTsLoader();

const enI18n = new I18n({
  en: {
    monitor: require(path.join(srcRoot, "infrastructure/localization/translations/locales/en/monitor.ts")).monitor,
    common: require(path.join(srcRoot, "infrastructure/localization/translations/locales/en/common.ts")).common,
  },
});
enI18n.locale = "en";
const enT = (key, options) => enI18n.t(key, options);

function resolveAlias(request) {
  if (!request.startsWith("@/")) return null;
  const base = path.join(srcRoot, request.slice(2));
  for (const candidate of [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.js`,
    path.join(base, "index.ts"),
    path.join(base, "index.tsx"),
  ]) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

function createReactRunner() {
  const statesById = new Map();
  const cleanupsById = new Map();
  let currentId = "root";
  let hookIdx = 0;
  let pendingEffects = [];
  let postUnmountStateWrites = 0;
  let isUnmounted = false;

  function slots() {
    if (!statesById.has(currentId)) statesById.set(currentId, []);
    return statesById.get(currentId);
  }

  const react = {
    Fragment: "Fragment",
    memo: (c) => c,
    createElement(type, props, ...children) {
      return { type, props: { ...(props || {}), children } };
    },
    useState(init) {
      const s = slots();
      const idx = hookIdx++;
      if (!(idx in s)) s[idx] = typeof init === "function" ? init() : init;
      const id = currentId;
      const setState = (next) => {
        if (isUnmounted) {
          postUnmountStateWrites += 1;
          return;
        }
        const target = statesById.get(id);
        target[idx] = typeof next === "function" ? next(target[idx]) : next;
      };
      return [s[idx], setState];
    },
    useRef(init) {
      const s = slots();
      const idx = hookIdx++;
      if (!(idx in s)) s[idx] = { current: init };
      return s[idx];
    },
    useCallback(fn, deps) {
      const s = slots();
      const idx = hookIdx++;
      const prev = s[idx];
      const changed =
        !prev ||
        !deps ||
        deps.length !== prev.deps.length ||
        deps.some((d, i) => !Object.is(d, prev.deps[i]));
      if (changed) s[idx] = { fn, deps: deps ? [...deps] : null };
      return s[idx].fn;
    },
    useMemo(fn, deps) {
      const s = slots();
      const idx = hookIdx++;
      const prev = s[idx];
      const changed =
        !prev ||
        !deps ||
        deps.length !== prev.deps.length ||
        deps.some((d, i) => !Object.is(d, prev.deps[i]));
      if (changed) s[idx] = { value: fn(), deps: deps ? [...deps] : null };
      return s[idx].value;
    },
    useEffect(fn, deps) {
      const s = slots();
      const idx = hookIdx++;
      const prev = s[idx];
      const changed =
        !prev ||
        !deps ||
        deps.length !== prev.deps.length ||
        deps.some((d, i) => !Object.is(d, prev.deps[i]));
      if (changed) {
        s[idx] = { deps: deps ? [...deps] : null };
        const ownerId = currentId;
        pendingEffects.push(() => {
          const cleanup = fn();
          if (typeof cleanup === "function") {
            if (!cleanupsById.has(ownerId)) cleanupsById.set(ownerId, []);
            cleanupsById.get(ownerId).push(cleanup);
          }
        });
      }
    },
  };
  react.default = react;

  const jsxRuntime = {
    jsx: (type, props) => ({ type, props: props || {} }),
    jsxs: (type, props) => ({ type, props: props || {} }),
    Fragment: "Fragment",
  };

  function expand(node, key = "root") {
    if (!node || typeof node !== "object") return node;
    if (Array.isArray(node)) return node.map((c, i) => expand(c, `${key}.${i}`));
    if (typeof node.type === "function") {
      currentId = `${key}:${node.type.name || "fn"}`;
      hookIdx = 0;
      return expand(node.type(node.props || {}), currentId);
    }
    if (node.props && node.props.children !== undefined) {
      return {
        ...node,
        props: { ...node.props, children: expand(node.props.children, `${key}.c`) },
      };
    }
    return node;
  }

  return {
    react,
    jsxRuntime,
    getPostUnmountStateWrites: () => postUnmountStateWrites,
    unmount() {
      isUnmounted = true;
      for (const fns of cleanupsById.values()) {
        for (const fn of fns) fn();
      }
      cleanupsById.clear();
    },
    render(Component, props = {}) {
      pendingEffects = [];
      const tree = expand({ type: Component, props }, "root");
      const effs = [...pendingEffects];
      pendingEffects = [];
      for (const eff of effs) eff();
      return tree;
    },
  };
}

function collectNodes(node, out = []) {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const item of node) collectNodes(item, out);
    return out;
  }
  out.push(node);
  if (node.props && node.props.header !== undefined) {
    collectNodes(node.props.header, out);
  }
  if (node.props && node.props.children !== undefined) {
    collectNodes(node.props.children, out);
  }
  return out;
}

const savedEnv = process.env.EXPO_PUBLIC_ENABLE_DEV_MODE;
const savedDev = globalThis.__DEV__;

afterEach(() => {
  Module._resolveFilename = originalResolve;
  Module._load = originalLoad;
  if (savedEnv === undefined) delete process.env.EXPO_PUBLIC_ENABLE_DEV_MODE;
  else process.env.EXPO_PUBLIC_ENABLE_DEV_MODE = savedEnv;
  globalThis.__DEV__ = savedDev;
});

function setupVacuumHarness(options = {}) {
  const events = [];
  const runner = createReactRunner();
  let vacuumHandler = options.vacuumHandler || (async () => {});
  let closeHandler = options.closeHandler || (async () => {});

  globalThis.__DEV__ = true;
  process.env.EXPO_PUBLIC_ENABLE_DEV_MODE = "true";

  const theme = {
    colors: {
      primary: "#10B981",
      onPrimary: "#FFFFFF",
      surface: "#FFFFFF",
      surfaceMuted: "#F3F4F6",
      border: "#E5E7EB",
      textPrimary: "#111827",
      textSecondary: "#4B5563",
      textMuted: "#6B7280",
      overlay: "rgba(0,0,0,0.5)",
      danger: "#EF4444",
    },
    spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 },
    borderRadius: { small: 6, medium: 10, large: 14, round: 999 },
    shadows: { card: {} },
    typography: { fontSize: { sm: 13, lg: 18 }, fontWeight: { bold: "700" } },
  };

  const mockedIds = new Set([
    "expo-sqlite",
    "expo-router",
    "drizzle-orm/expo-sqlite",
    "react",
    "react/jsx-runtime",
    "react-native",
    "react-native-safe-area-context",
    "@/infrastructure/database/client",
    "@/infrastructure/database",
    "@/infrastructure/localization",
    "@/components",
    "@/modules/settings",
    "@/hooks/use-app-theme",
    "@/constants/layout",
    "@/utils/schedule-after-paint",
  ]);

  // Load real snapshot.ts lock state with lightweight stubs for its own imports
  const snapshotPath = path.join(srcRoot, "infrastructure/database/snapshot.ts");
  let realSnapshotMod = null;

  const snapshotStubs = new Set([
    "../../../drizzle/migrations",
    "./schema",
    "./client",
    "./migrator",
  ]);

  Module._resolveFilename = function (request, parent, isMain, opts) {
    if (parent && parent.filename === snapshotPath && snapshotStubs.has(request)) {
      return `snapshot-stub:${request}`;
    }
    if (mockedIds.has(request)) return request;
    const aliased = resolveAlias(request);
    if (aliased) return aliased;
    return originalResolve.call(this, request, parent, isMain, opts);
  };

  Module._load = function (request, parent, isMain) {
    if (parent && parent.filename === snapshotPath && snapshotStubs.has(request)) {
      return {};
    }
    if (request === "drizzle-orm/expo-sqlite") return { drizzle: () => ({}) };
    if (request === "expo-sqlite") {
      return {
        openDatabaseSync: (name, opts) => {
          events.push({ op: "openDatabaseSync", name, opts });
          return {
            async runAsync(sql) {
              events.push({ op: "vacuumConn.runAsync", sql });
              if (sql === "VACUUM;") {
                await vacuumHandler();
              }
            },
            async closeAsync() {
              events.push({ op: "vacuumConn.closeAsync" });
              await closeHandler();
            },
          };
        },
      };
    }
    if (request === "expo-router") {
      return {
        useRouter: () => ({ replace: () => {}, push: () => {} }),
        useFocusEffect: (cb) => runner.react.useEffect(cb, [cb]),
      };
    }
    if (request === "react") return runner.react;
    if (request === "react/jsx-runtime") return runner.jsxRuntime;
    if (request === "react-native") {
      return {
        ActivityIndicator: "ActivityIndicator",
        DeviceEventEmitter: { emit: () => {} },
        FlatList: "FlatList",
        Keyboard: { dismiss: () => {} },
        Modal: "Modal",
        Platform: { OS: "android" },
        Pressable: "Pressable",
        ScrollView: "ScrollView",
        StyleSheet: { create: (s) => s },
        Text: "Text",
        TextInput: "TextInput",
        View: "View",
        useWindowDimensions: () => ({ width: 360, height: 800 }),
      };
    }
    if (request === "react-native-safe-area-context") {
      return { useSafeAreaInsets: () => ({ top: 24, bottom: 16, left: 0, right: 0 }) };
    }
    if (request === "@/infrastructure/database/client") {
      return {
        DATABASE_NAME: "finance.db",
        sqliteDatabase: {
          getAllSync: () => [],
          getFirstSync: () => ({ count: 0 }),
          runSync: () => ({ changes: 0, lastInsertRowId: 0 }),
          async runAsync(sql) {
            events.push({ op: "mainDb.runAsync", sql });
          },
        },
      };
    }
    if (request === "@/infrastructure/database") {
      if (!realSnapshotMod) {
        delete require.cache[snapshotPath];
        realSnapshotMod = require(snapshotPath);
      }
      return realSnapshotMod;
    }
    if (request === "@/infrastructure/localization") {
      return { useLocalization: () => ({ locale: "en", t: enT }) };
    }
    if (request === "@/components") {
      return {
        ConfirmModal: "ConfirmModal",
        HorizontalScrollView: "HorizontalScrollView",
        InfoModal: "InfoModal",
        NotificationModal: "NotificationModal",
        PageContainer: "PageContainer",
        PageEmptyState: "PageEmptyState",
        PageHeader: "PageHeader",
        PageLoadingState: "PageLoadingState",
        ThemedSwitch: "ThemedSwitch",
      };
    }
    if (request === "@/modules/settings") {
      return {
        useExperiencePreferences: () => ({
          isDevModeAllowed: true,
          developerMode: true,
        }),
        usePrivacyMode: () => ({ isPrivate: false }),
        invalidateExperiencePreferencesCache: () => {},
      };
    }
    if (request === "@/hooks/use-app-theme") {
      return {
        useAppTheme: () => theme,
        useThemeStyles: (factory) => factory(theme),
      };
    }
    if (request === "@/constants/layout") {
      return { isTabletOrDesktop: (w) => w >= 768 };
    }
    if (request === "@/utils/schedule-after-paint") {
      return {
        scheduleAfterPaint: (fn) => {
          fn();
          return () => {};
        },
      };
    }
    return originalLoad.call(this, request, parent, isMain);
  };

  for (const rel of [
    "infrastructure/database/snapshot.ts",
    "modules/monitor/repositories/monitor.repository.ts",
    "modules/monitor/services/vacuum-database.service.ts",
    "modules/monitor/services/execute-monitor-query.service.ts",
    "modules/monitor/hooks/use-monitor.ts",
    "modules/monitor/screens/sqlite-monitor-screen.tsx",
  ]) {
    delete require.cache[path.join(srcRoot, rel)];
  }

  const snapshotMod = require(snapshotPath);
  realSnapshotMod = snapshotMod;

  return {
    events,
    runner,
    snapshotMod,
    vacuumService: require(path.join(
      srcRoot,
      "modules/monitor/services/vacuum-database.service.ts",
    )),
    screenMod: require(path.join(
      srcRoot,
      "modules/monitor/screens/sqlite-monitor-screen.tsx",
    )),
  };
}

test("MON-F03: vacuumMonitorDatabase serializes behind active withDatabaseSnapshotLock holder", async () => {
  const { events, snapshotMod, vacuumService } = setupVacuumHarness();

  let releaseBackupLock;
  const backupHoldingPromise = snapshotMod.withDatabaseSnapshotLock(
    () =>
      new Promise((resolve) => {
        events.push({ op: "backup.lockAcquired" });
        releaseBackupLock = () => {
          events.push({ op: "backup.lockReleasing" });
          resolve();
        };
      }),
  );

  // Wait one microtask so backup holds the lock
  await Promise.resolve();
  assert.equal(events.length, 1);
  assert.equal(events[0].op, "backup.lockAcquired");

  // Start vacuum while backup holds lock
  const vacuumPromise = vacuumService.vacuumMonitorDatabase();
  await Promise.resolve();
  await Promise.resolve();

  // No WAL checkpoint or openDatabaseSync may run while lock is held!
  assert.equal(
    events.length,
    1,
    "VACUUM must wait for withDatabaseSnapshotLock before checkpointing or opening a second connection",
  );

  releaseBackupLock();
  await Promise.all([backupHoldingPromise, vacuumPromise]);

  assert.deepEqual(
    events.map((e) => e.op),
    [
      "backup.lockAcquired",
      "backup.lockReleasing",
      "mainDb.runAsync",
      "openDatabaseSync",
      "vacuumConn.runAsync",
      "vacuumConn.runAsync",
      "vacuumConn.closeAsync",
    ],
  );
});

test("MON-F03: vacuumMonitorDatabase aborts cleanly with 0 SQLite calls when isDatabaseReplacing() is true", async () => {
  const { events, snapshotMod, vacuumService } = setupVacuumHarness();

  // Case 1: already replacing before vacuum starts
  snapshotMod.setDatabaseReplacing(true);
  await assert.rejects(
    () => vacuumService.vacuumMonitorDatabase(),
    /restore or reset is in progress/i,
  );
  assert.equal(events.length, 0);
  snapshotMod.setDatabaseReplacing(false);

  // Case 2: replacement starts while vacuum is waiting on snapshot lock
  let releaseLock;
  const holder = snapshotMod.withDatabaseSnapshotLock(
    () =>
      new Promise((resolve) => {
        releaseLock = resolve;
      }),
  );
  await Promise.resolve();

  const queuedVacuum = vacuumService.vacuumMonitorDatabase();
  await Promise.resolve();

  snapshotMod.setDatabaseReplacing(true);
  releaseLock();
  await holder;

  await assert.rejects(
    () => queuedVacuum,
    /restore or reset is in progress/i,
  );
  assert.equal(events.length, 0);
  snapshotMod.setDatabaseReplacing(false);
});

test("MON-F03: retries SQLITE_BUSY with backoff and never lets closeAsync() mask primary outcome", async () => {
  let attempts = 0;
  const { vacuumService } = setupVacuumHarness({
    vacuumHandler: async () => {
      attempts += 1;
      if (attempts < 3) {
        throw new Error("SQLITE_BUSY: database is locked");
      }
    },
    closeHandler: async () => {
      throw new Error("closeAsync cleanup failed");
    },
  });

  const delays = [];
  const origSetTimeout = global.setTimeout;
  global.setTimeout = (fn, ms) => {
    delays.push(ms);
    fn();
    return 0;
  };
  try {
    // Should resolve cleanly despite closeAsync throwing
    await vacuumService.vacuumMonitorDatabase();
    assert.equal(attempts, 3);
    assert.deepEqual(delays, [300, 600]);
  } finally {
    global.setTimeout = origSetTimeout;
  }

  // Non-retryable VACUUM error is preserved even when closeAsync also throws
  const harness2 = setupVacuumHarness({
    vacuumHandler: async () => {
      throw new Error("SQLITE_FULL: disk is full");
    },
    closeHandler: async () => {
      throw new Error("secondary close error");
    },
  });
  await assert.rejects(
    () => harness2.vacuumService.vacuumMonitorDatabase(),
    /SQLITE_FULL: disk is full/,
  );
});

test("MON-F03: SqliteMonitorScreen disables VACUUM button while running, blocks double-tap, and ignores state writes after unmount", async () => {
  let resolveVacuum;
  let vacuumStartCount = 0;
  const { screenMod, runner } = setupVacuumHarness({
    vacuumHandler: () =>
      new Promise((resolve) => {
        vacuumStartCount += 1;
        resolveVacuum = resolve;
      }),
  });

  let tree = runner.render(screenMod.SqliteMonitorScreen, {});
  const headerBefore = collectNodes(tree).find((n) => n.type === "PageHeader");
  assert.equal(headerBefore.props.primaryAction.disabled, false);

  // Trigger rapid double-tap before re-render
  const firstRun = headerBefore.props.primaryAction.onPress();
  const secondRun = headerBefore.props.primaryAction.onPress();
  await new Promise((r) => setImmediate(r));

  assert.equal(
    vacuumStartCount,
    1,
    "Rapid double-tap must execute vacuum only once",
  );

  // Re-render while vacuum is in flight -> button disabled
  tree = runner.render(screenMod.SqliteMonitorScreen, {});
  const headerDuring = collectNodes(tree).find((n) => n.type === "PageHeader");
  assert.equal(headerDuring.props.primaryAction.disabled, true);

  // Unmount screen while vacuum is still pending, then resolve vacuum
  runner.unmount();
  resolveVacuum();
  await Promise.all([firstRun, secondRun]);

  assert.equal(
    runner.getPostUnmountStateWrites(),
    0,
    "Resolving vacuum after unmount must perform 0 React state updates",
  );
});
