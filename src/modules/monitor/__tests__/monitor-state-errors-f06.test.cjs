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
        pendingEffects.push(fn);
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

function extractTexts(tree) {
  return collectNodes(tree)
    .filter((n) => n.type === "Text")
    .map((n) =>
      Array.isArray(n.props.children)
        ? n.props.children.filter((c) => c !== null && c !== undefined && c !== false).join("")
        : String(n.props.children ?? ""),
    );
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

function setupHarness(db, options = {}) {
  const runner = createReactRunner();
  const listeners = new Map();
  let failMasterQuery = Boolean(options.failMasterQuery);
  let failTableSelect = Boolean(options.failTableSelect);
  let masterQueryCount = 0;

  globalThis.__DEV__ = Boolean(options.devFlag);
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
          addListener(event, handler) {
            if (!listeners.has(event)) listeners.set(event, new Set());
            listeners.get(event).add(handler);
            return { remove: () => listeners.get(event)?.delete(handler) };
          },
          emit(event, payload) {
            for (const fn of listeners.get(event) || []) fn(payload);
          },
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
      return { useSafeAreaInsets: () => ({ top: 24, bottom: 16, left: 0, right: 0 }) };
    }
    if (request === "@/infrastructure/database/client") {
      return {
        DATABASE_NAME: "finance.db",
        sqliteDatabase: {
          getAllSync(sql) {
            if (sql.includes("FROM sqlite_master")) {
              masterQueryCount += 1;
              if (failMasterQuery) throw new Error("SQLITE_CORRUPT: master read failed");
            }
            if (failTableSelect && sql.startsWith("SELECT * FROM")) {
              throw new Error("SQLITE_IOERR: table read failed");
            }
            return db.prepare(sql).all();
          },
          getFirstSync: (sql) => db.prepare(sql).get() ?? null,
          runSync: (sql) => {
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
        scheduleAfterPaint: (fn) => {
          fn();
          return () => {};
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
    setFailMasterQuery: (v) => {
      failMasterQuery = v;
    },
    setFailTableSelect: (v) => {
      failTableSelect = v;
    },
    getMasterQueryCount: () => masterQueryCount,
    emitMutation(payload) {
      for (const fn of listeners.get("FINANCE_APP_TRANSACTION_MUTATED") || []) {
        fn(payload);
      }
    },
    screenMod: require(path.join(
      srcRoot,
      "modules/monitor/screens/sqlite-monitor-screen.tsx",
    )),
  };
}

test("MON-F06: displays live PRAGMA journal_mode instead of hardcoded WAL and refreshes same-table modal reopen", () => {
  const db = createMigratedDb();
  const now = 1765000000000;
  db.exec(`
    INSERT INTO account_types (id, name, account_group, is_system, created_at, updated_at)
    VALUES ('at_1', 'Cash', 'asset', 0, ${now}, ${now});
    INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, created_at, updated_at)
    VALUES ('acc_1', 'Cash 1', 'at_1', 'PHP', 10000, ${now}, 0, ${now}, ${now}),
           ('acc_2', 'Cash 2', 'at_1', 'PHP', 20000, ${now}, 0, ${now}, ${now});
  `);

  const { screenMod, runner } = setupHarness(db);
  let tree = runner.render(screenMod.SqliteMonitorScreen, {});
  tree = runner.render(screenMod.SqliteMonitorScreen, {});

  // Live journal mode of in-memory SQLite is MEMORY (NOT hardcoded "WAL")
  const texts = extractTexts(tree);
  assert.ok(texts.includes("MEMORY"), "Expected live journal mode MEMORY");
  assert.equal(texts.includes("WAL"), false, "Must not display hardcoded WAL");

  // Open accounts modal (2 rows)
  collectNodes(tree)
    .find((n) => n.type === "Pressable" && n.props.accessibilityLabel === "View table accounts")
    .props.onPress();
  tree = runner.render(screenMod.SqliteMonitorScreen, {});
  tree = runner.render(screenMod.SqliteMonitorScreen, {});
  assert.ok(extractTexts(tree).includes("2 total records"));

  // Close modal -> clears selectedTable
  collectNodes(tree)
    .find((n) => n.type === "Pressable" && n.props.accessibilityLabel === "Close")
    .props.onPress();
  tree = runner.render(screenMod.SqliteMonitorScreen, {});

  // Mutate accounts table externally (insert 3rd account)
  db.exec(`
    INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, created_at, updated_at)
    VALUES ('acc_3', 'Cash 3', 'at_1', 'PHP', 30000, ${now}, 0, ${now}, ${now});
  `);

  // Reopen the SAME accounts table -> must reload fresh 3 records (not stale 2)
  collectNodes(tree)
    .find((n) => n.type === "Pressable" && n.props.accessibilityLabel === "View table accounts")
    .props.onPress();
  tree = runner.render(screenMod.SqliteMonitorScreen, {});
  tree = runner.render(screenMod.SqliteMonitorScreen, {});
  assert.ok(
    extractTexts(tree).includes("3 total records"),
    "Reopening same table must load fresh 3 records",
  );
});

test("MON-F06: wires manual Refresh, pull-to-refresh, and external mutation events while ignoring self-echo", () => {
  const db = createMigratedDb();
  const { screenMod, runner, getMasterQueryCount, emitMutation } =
    setupHarness(db);

  let tree = runner.render(screenMod.SqliteMonitorScreen, {});
  tree = runner.render(screenMod.SqliteMonitorScreen, {});
  const afterMountCount = getMasterQueryCount();
  assert.equal(afterMountCount, 1);

  // PageHeader has Refresh action and PageContainer has onRefresh
  const pageHeader = collectNodes(tree).find((n) => n.type === "PageHeader");
  const refreshAction = pageHeader.props.secondaryActions.find(
    (a) => a.accessibilityLabel === "Refresh tables",
  );
  assert.ok(refreshAction, "PageHeader must wire Refresh secondary action");
  const pageContainer = collectNodes(tree).find((n) => n.type === "PageContainer");
  assert.equal(typeof pageContainer.props.onRefresh, "function");

  refreshAction.onPress();
  assert.equal(getMasterQueryCount(), 2);

  // Self-echo mutation from sqlite-monitor does not double-refresh
  emitMutation({ sourceId: "sqlite-monitor" });
  assert.equal(getMasterQueryCount(), 2);

  // External mutation (e.g. Quick Entry) refreshes Monitor tables
  emitMutation({ sourceId: "quick-entry" });
  assert.equal(getMasterQueryCount(), 3);
});

test("MON-F06: surfaces SQLite read errors with Retry controls and avoids production console.error", () => {
  const db = createMigratedDb();
  const origConsoleError = console.error;
  let consoleErrorCalls = 0;
  console.error = () => {
    consoleErrorCalls += 1;
  };

  try {
    const {
      screenMod,
      runner,
      setFailMasterQuery,
      setFailTableSelect,
    } = setupHarness(db, { failMasterQuery: true, devFlag: false });

    let tree = runner.render(screenMod.SqliteMonitorScreen, {});
    tree = runner.render(screenMod.SqliteMonitorScreen, {});

    assert.ok(
      extractTexts(tree).some((t) => t.includes("SQLITE_CORRUPT: master read failed")),
      "Table list read failure must surface visible error message",
    );

    // Retry succeeds once DB recovers
    setFailMasterQuery(false);
    collectNodes(tree)
      .find((n) => n.type === "Pressable" && n.props.accessibilityLabel === "Retry loading tables")
      .props.onPress();
    tree = runner.render(screenMod.SqliteMonitorScreen, {});
    assert.equal(
      extractTexts(tree).some((t) => t.includes("SQLITE_CORRUPT")),
      false,
    );

    // Record modal read failure surfaces error + working Retry
    setFailTableSelect(true);
    collectNodes(tree)
      .find((n) => n.type === "Pressable" && n.props.accessibilityLabel === "View table accounts")
      .props.onPress();
    tree = runner.render(screenMod.SqliteMonitorScreen, {});
    tree = runner.render(screenMod.SqliteMonitorScreen, {});
    assert.ok(
      extractTexts(tree).some((t) => t.includes("SQLITE_IOERR: table read failed")),
      "Table record read failure must surface visible modal error",
    );

    setFailTableSelect(false);
    collectNodes(tree)
      .find((n) => n.type === "Pressable" && n.props.accessibilityLabel === "Retry loading records")
      .props.onPress();
    tree = runner.render(screenMod.SqliteMonitorScreen, {});
    tree = runner.render(screenMod.SqliteMonitorScreen, {});
    assert.equal(
      extractTexts(tree).some((t) => t.includes("SQLITE_IOERR")),
      false,
    );

    assert.equal(
      consoleErrorCalls,
      0,
      "Production (__DEV__=false) read failures must not spam console.error",
    );
  } finally {
    console.error = origConsoleError;
  }
});
