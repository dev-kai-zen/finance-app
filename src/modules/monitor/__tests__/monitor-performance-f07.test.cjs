const { test, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const { DatabaseSync } = require("node:sqlite");
const { I18n } = require("i18n-js");
const ts = require("typescript");

const srcRoot = path.resolve(__dirname, "../../..");
const repoRoot = path.resolve(srcRoot, "..");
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

function createMigratedDb() {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON;");
  const journal = JSON.parse(
    fs.readFileSync(path.join(repoRoot, "drizzle/meta/_journal.json"), "utf8"),
  );
  for (const entry of journal.entries) {
    const sql = fs.readFileSync(
      path.join(repoRoot, "drizzle", `${entry.tag}.sql`),
      "utf8",
    );
    for (const stmt of sql.split("--> statement-breakpoint")) {
      const trimmed = stmt.trim();
      if (trimmed) db.exec(trimmed);
    }
  }
  return db;
}

function createReactRunner() {
  const statesById = new Map();
  const cleanupsById = new Map();
  let currentId = "root";
  let hookIdx = 0;
  let pendingEffects = [];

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
          const prevCleanups = cleanupsById.get(ownerId) || [];
          const cleanup = fn();
          if (typeof cleanup === "function") {
            prevCleanups.push(cleanup);
            cleanupsById.set(ownerId, prevCleanups);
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
    unmount() {
      for (const list of cleanupsById.values()) {
        for (const fn of list) fn();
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
    renderHook(hookFn) {
      currentId = "hook";
      hookIdx = 0;
      pendingEffects = [];
      const out = hookFn();
      const effs = [...pendingEffects];
      pendingEffects = [];
      for (const eff of effs) eff();
      return out;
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

function setupDeferredHarness(db) {
  const runner = createReactRunner();
  const scheduled = [];
  const queryLog = [];
  let safeAreaCalls = 0;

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

  Module._resolveFilename = function (request, parent, isMain, opts) {
    if (mockedIds.has(request)) return request;
    const aliased = resolveAlias(request);
    if (aliased) return aliased;
    return originalResolve.call(this, request, parent, isMain, opts);
  };

  Module._load = function (request, parent, isMain) {
    if (request === "expo-sqlite") return { openDatabaseSync: () => ({}) };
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
        DeviceEventEmitter: {
          addListener: () => ({ remove: () => {} }),
          emit: () => {},
        },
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
      return {
        useSafeAreaInsets: () => {
          safeAreaCalls += 1;
          return { top: 24, bottom: 16, left: 0, right: 0 };
        },
      };
    }
    if (request === "@/infrastructure/database/client") {
      return {
        DATABASE_NAME: "finance.db",
        sqliteDatabase: {
          getAllSync(sql) {
            queryLog.push({ op: "getAllSync", sql });
            return db.prepare(sql).all();
          },
          getFirstSync(sql) {
            queryLog.push({ op: "getFirstSync", sql });
            return db.prepare(sql).get() ?? null;
          },
          runSync(sql) {
            queryLog.push({ op: "runSync", sql });
            const info = db.prepare(sql).run();
            return {
              changes: Number(info.changes ?? 0),
              lastInsertRowId: Number(info.lastInsertRowid ?? 0),
            };
          },
        },
      };
    }
    if (request === "@/infrastructure/database") {
      return {
        isDatabaseReplacing: () => false,
        withDatabaseSnapshotLock: (fn) => fn(),
      };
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
        scheduleAfterPaint(fn) {
          const entry = { fn, cancelled: false };
          scheduled.push(entry);
          return () => {
            entry.cancelled = true;
          };
        },
      };
    }
    return originalLoad.call(this, request, parent, isMain);
  };

  for (const rel of [
    "modules/monitor/repositories/monitor.repository.ts",
    "modules/monitor/services/execute-monitor-query.service.ts",
    "modules/monitor/hooks/use-monitor.ts",
    "modules/monitor/screens/sqlite-monitor-screen.tsx",
  ]) {
    delete require.cache[path.join(srcRoot, rel)];
  }

  return {
    runner,
    queryLog,
    scheduled,
    getSafeAreaCalls: () => safeAreaCalls,
    flushPaint() {
      const batch = scheduled.splice(0, scheduled.length);
      for (const entry of batch) {
        if (!entry.cancelled) entry.fn();
      }
    },
    useMonitorMod: require(path.join(srcRoot, "modules/monitor/hooks/use-monitor.ts")),
    screenMod: require(path.join(
      srcRoot,
      "modules/monitor/screens/sqlite-monitor-screen.tsx",
    )),
  };
}

test("MON-F07: initial mount defers 85 SQLite queries after paint, shows PageLoadingState, and cancels cleanly on unmount", () => {
  const db = createMigratedDb();
  const { screenMod, runner, queryLog, flushPaint, getSafeAreaCalls } =
    setupDeferredHarness(db);

  // Frame 1 render: 0 synchronous SQLite queries, PageLoadingState shown, 0 hidden Modal elements
  const frame1Tree = runner.render(screenMod.SqliteMonitorScreen, {});
  assert.equal(
    queryLog.length,
    0,
    "Frame 1 must execute 0 synchronous SQLite queries before paint",
  );
  const frame1Nodes = collectNodes(frame1Tree);
  assert.ok(
    frame1Nodes.some((n) => n.type === "PageLoadingState"),
    "Frame 1 must render PageLoadingState skeleton while initial load is pending",
  );
  assert.equal(
    frame1Nodes.some((n) => n.type === "Modal"),
    false,
    "Closed Record Modal and idle Vacuum Modal must mount 0 Modal subtrees",
  );
  assert.equal(
    getSafeAreaCalls(),
    0,
    "Closed Record Modal must not run useSafeAreaInsets behind outer visibility guard",
  );

  // Unmounting before paint cancels deferred read -> still 0 SQLite queries
  runner.unmount();
  flushPaint();
  assert.equal(
    queryLog.length,
    0,
    "Cancelled deferred mount read must execute 0 SQLite queries after unmount",
  );
});

test("MON-F07: table modal defers record reads with skeleton, cancels on early close, and read-only runQuery executes 1 SQL query", () => {
  const db = createMigratedDb();
  const { screenMod, runner, queryLog, flushPaint } = setupDeferredHarness(db);

  // Mount + paint initial tables
  let tree = runner.render(screenMod.SqliteMonitorScreen, {});
  flushPaint();
  tree = runner.render(screenMod.SqliteMonitorScreen, {});
  assert.ok(queryLog.length > 0, "Initial tables loaded after paint");

  // Open accounts modal -> 0 sync queries on tap, modal shows PageLoadingState
  queryLog.length = 0;
  collectNodes(tree)
    .find((n) => n.type === "Pressable" && n.props.accessibilityLabel === "View table accounts")
    .props.onPress();
  tree = runner.render(screenMod.SqliteMonitorScreen, {});
  assert.equal(
    queryLog.length,
    0,
    "Opening table modal must defer SQLite reads until after paint",
  );
  assert.ok(
    collectNodes(tree).some((n) => n.type === "PageLoadingState"),
    "Record Modal must show PageLoadingState while deferred record load is pending",
  );

  // Close modal BEFORE paint -> deferred read is cancelled (0 SQLite queries)
  collectNodes(tree)
    .find((n) => n.type === "Pressable" && n.props.accessibilityLabel === "Close")
    .props.onPress();
  tree = runner.render(screenMod.SqliteMonitorScreen, {});
  flushPaint();
  assert.equal(
    queryLog.length,
    0,
    "Closing modal before paint must cancel pending table read",
  );

  // Switch to SQL Console and run read-only SELECT -> exactly 1 SQLite query (not 86!)
  collectNodes(tree)
    .find((n) => n.type === "Pressable" && n.props.accessibilityLabel === "SQL Console")
    .props.onPress();
  tree = runner.render(screenMod.SqliteMonitorScreen, {});
  collectNodes(tree)
    .find((n) => n.type === "TextInput")
    .props.onChangeText("SELECT 1 AS ok;");
  tree = runner.render(screenMod.SqliteMonitorScreen, {});

  queryLog.length = 0;
  collectNodes(tree)
    .find((n) => n.type === "Pressable" && n.props.accessibilityLabel === "Execute query")
    .props.onPress();
  flushPaint();
  assert.equal(
    queryLog.length,
    1,
    "Read-only SQL Console query must execute 1 SQLite query (no 85-query table refresh)",
  );
});

test("MON-F07: clearQueryError preserves referential identity across re-renders", () => {
  const db = createMigratedDb();
  const { useMonitorMod, runner, flushPaint } = setupDeferredHarness(db);

  const first = runner.renderHook(useMonitorMod.useMonitor);
  flushPaint();
  const second = runner.renderHook(useMonitorMod.useMonitor);
  assert.equal(
    first.clearQueryError,
    second.clearQueryError,
    "clearQueryError must be memoized with useCallback",
  );
});
