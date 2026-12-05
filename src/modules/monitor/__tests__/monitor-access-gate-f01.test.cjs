const { test, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const { DatabaseSync } = require("node:sqlite");
const ts = require("typescript");

const srcRoot = path.resolve(__dirname, "../../..");
const repoRoot = path.resolve(srcRoot, "..");
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

let activeDevGlobal = false;
let activeEnvDevMode = "false";
let mockExperience = { isDevModeAllowed: false, developerMode: false };
let mockLocale = "en";
let mockSqliteDb = null;
let mockOpenDbCalls = 0;
let mockRouterCalls = [];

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

function createCountingSqliteBridge(db) {
  const queries = [];
  return {
    queries,
    sqliteDatabase: {
      getAllSync(sql) {
        queries.push({ op: "getAllSync", sql });
        return db.prepare(sql).all();
      },
      getFirstSync(sql) {
        queries.push({ op: "getFirstSync", sql });
        return db.prepare(sql).get() ?? null;
      },
      runSync(sql) {
        queries.push({ op: "runSync", sql });
        const info = db.prepare(sql).run();
        return {
          changes: Number(info.changes ?? 0),
          lastInsertRowId: Number(info.lastInsertRowid ?? 0),
        };
      },
      async runAsync(sql) {
        queries.push({ op: "runAsync", sql });
        const info = db.prepare(sql).run();
        return {
          changes: Number(info.changes ?? 0),
          lastInsertRowId: Number(info.lastInsertRowid ?? 0),
        };
      },
    },
  };
}

// Load real translation catalogs for en/fil/es parity assertions
function loadLocaleCatalogs() {
  const savedResolve = Module._resolveFilename;
  const savedLoad = Module._load;
  Module._resolveFilename = function (req, parent, isMain, opts) {
    const aliased = resolveAlias(req);
    if (aliased) return aliased;
    return savedResolve.call(this, req, parent, isMain, opts);
  };
  try {
    const en = require(path.join(
      srcRoot,
      "infrastructure/localization/translations/locales/en/index.ts",
    ));
    const fil = require(path.join(
      srcRoot,
      "infrastructure/localization/translations/locales/fil/index.ts",
    ));
    const es = require(path.join(
      srcRoot,
      "infrastructure/localization/translations/locales/es/index.ts",
    ));
    return {
      en: en.en,
      fil: fil.fil,
      es: es.es,
    };
  } finally {
    Module._resolveFilename = savedResolve;
    Module._load = savedLoad;
  }
}

const CATALOGS = loadLocaleCatalogs();

function lookupKey(locale, key) {
  const parts = key.split(".");
  let current = CATALOGS[locale] || CATALOGS.en;
  for (const part of parts) {
    if (current && typeof current === "object" && part in current) {
      current = current[part];
    } else {
      return key;
    }
  }
  return typeof current === "string" ? current : key;
}

// Minimal React hook runner with child component expansion
function createReactRunner() {
  const statesByInstance = new Map();
  let currentId = "root";
  let hookIdx = 0;
  let pendingEffects = [];

  function reset() {
    statesByInstance.clear();
    pendingEffects = [];
  }

  function getSlots() {
    if (!statesByInstance.has(currentId)) {
      statesByInstance.set(currentId, []);
    }
    return statesByInstance.get(currentId);
  }

  const react = {
    Fragment: "Fragment",
    memo: (c) => c,
    createElement(type, props, ...children) {
      return { type, props: { ...(props || {}), children } };
    },
    useState(init) {
      const slots = getSlots();
      const idx = hookIdx++;
      if (!(idx in slots)) {
        slots[idx] = typeof init === "function" ? init() : init;
      }
      const id = currentId;
      const setState = (next) => {
        const target = statesByInstance.get(id);
        target[idx] = typeof next === "function" ? next(target[idx]) : next;
      };
      return [slots[idx], setState];
    },
    useCallback(fn, deps) {
      const slots = getSlots();
      const idx = hookIdx++;
      const prev = slots[idx];
      const changed =
        !prev ||
        !deps ||
        deps.length !== prev.deps.length ||
        deps.some((d, i) => !Object.is(d, prev.deps[i]));
      if (changed) {
        slots[idx] = { fn, deps: deps ? [...deps] : null };
      }
      return slots[idx].fn;
    },
    useMemo(fn, deps) {
      const slots = getSlots();
      const idx = hookIdx++;
      const prev = slots[idx];
      const changed =
        !prev ||
        !deps ||
        deps.length !== prev.deps.length ||
        deps.some((d, i) => !Object.is(d, prev.deps[i]));
      if (changed) {
        slots[idx] = { value: fn(), deps: deps ? [...deps] : null };
      }
      return slots[idx].value;
    },
    useRef(init) {
      const slots = getSlots();
      const idx = hookIdx++;
      if (!(idx in slots)) {
        slots[idx] = { current: init };
      }
      return slots[idx];
    },
    useEffect(fn, deps) {
      const slots = getSlots();
      const idx = hookIdx++;
      const prev = slots[idx];
      const changed =
        !prev ||
        !deps ||
        deps.length !== prev.deps.length ||
        deps.some((d, i) => !Object.is(d, prev.deps[i]));
      if (changed) {
        slots[idx] = { deps: deps ? [...deps] : null };
        pendingEffects.push(fn);
      }
    },
  };
  react.default = react;

  const jsxRuntime = {
    jsx(type, props) {
      return { type, props: props || {} };
    },
    jsxs(type, props) {
      return { type, props: props || {} };
    },
    Fragment: "Fragment",
  };

  function expand(node, pathKey = "root") {
    if (!node || typeof node !== "object") return node;
    if (Array.isArray(node)) {
      return node.map((child, i) => expand(child, `${pathKey}.${i}`));
    }
    if (typeof node.type === "function") {
      currentId = `${pathKey}:${node.type.name || "fn"}`;
      hookIdx = 0;
      const rendered = node.type(node.props || {});
      return expand(rendered, currentId);
    }
    if (node.props && node.props.children !== undefined) {
      return {
        ...node,
        props: {
          ...node.props,
          children: expand(node.props.children, `${pathKey}.c`),
        },
      };
    }
    return node;
  }

  function render(Component, props = {}) {
    pendingEffects = [];
    const tree = expand({ type: Component, props }, "root");
    const effects = [...pendingEffects];
    pendingEffects = [];
    for (const eff of effects) eff();
    return tree;
  }

  function renderHook(hookFn, ...args) {
    currentId = "hook";
    hookIdx = 0;
    pendingEffects = [];
    const value = hookFn(...args);
    const effects = [...pendingEffects];
    pendingEffects = [];
    for (const eff of effects) eff();
    return value;
  }

  return { react, jsxRuntime, render, renderHook, reset };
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
  if (savedEnv === undefined) {
    delete process.env.EXPO_PUBLIC_ENABLE_DEV_MODE;
  } else {
    process.env.EXPO_PUBLIC_ENABLE_DEV_MODE = savedEnv;
  }
  globalThis.__DEV__ = savedDev;
});

function installMonitorMocks(reactRunner, options = {}) {
  const omitUseExperienceInSettings = Boolean(
    options.omitUseExperienceInSettings,
  );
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
    typography: {
      fontSize: { sm: 13, lg: 18 },
      fontWeight: { bold: "700" },
    },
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
    "@/modules/accounts",
    "@/modules/categories",
    "@/modules/transactions",
    "@/modules/budgets",
    "@/modules/goals",
    "@/modules/notes",
    "@/modules/scheduled-transactions",
    "@/modules/labels",
    "@/modules/subscriptions",
    "@/hooks/use-app-theme",
    "@/constants/layout",
    "@/utils/schedule-after-paint",
    "@/utils/currency",
  ]);

  Module._resolveFilename = function (request, parent, isMain, opts) {
    if (mockedIds.has(request)) return request;
    const aliased = resolveAlias(request);
    if (aliased) return aliased;
    return originalResolve.call(this, request, parent, isMain, opts);
  };

  Module._load = function (request, parent, isMain) {
    if (request === "expo-sqlite") {
      return {
        openDatabaseSync: () => {
          mockOpenDbCalls += 1;
          return {
            runAsync: async () => {},
            closeAsync: async () => {},
          };
        },
      };
    }
    if (request === "expo-router") {
      return {
        useRouter: () => ({
          replace: (target) => mockRouterCalls.push({ op: "replace", target }),
          push: (target) => mockRouterCalls.push({ op: "push", target }),
        }),
        useFocusEffect: (cb) => reactRunner.react.useEffect(cb, [cb]),
      };
    }
    if (request === "react") return reactRunner.react;
    if (request === "react/jsx-runtime") return reactRunner.jsxRuntime;
    if (request === "react-native") {
      return {
        ActivityIndicator: "ActivityIndicator",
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
        useSafeAreaInsets: () => ({ top: 24, bottom: 16, left: 0, right: 0 }),
      };
    }
    if (request === "@/infrastructure/database/client") {
      return {
        DATABASE_NAME: "finance.db",
        get sqliteDatabase() {
          return mockSqliteDb;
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
      return {
        useLocalization: () => ({
          locale: mockLocale,
          t: (key) => lookupKey(mockLocale, key),
        }),
      };
    }
    if (request === "@/components") {
      return {
        HorizontalScrollView: "HorizontalScrollView",
        InfoModal: "InfoModal",
        NotificationModal: "NotificationModal",
        PageContainer: "PageContainer",
        PageEmptyState: "PageEmptyState",
        PageErrorState: "PageErrorState",
        PageHeader: "PageHeader",
        PageLoadingState: "PageLoadingState",
        ThemedSwitch: "ThemedSwitch",
        ConfirmModal: "ConfirmModal",
      };
    }
    if (request === "@/modules/settings") {
      const base = {
        usePrivacyMode: () => ({ isPrivate: false }),
        formatPrivacyAmount: (v) => v,
      };
      if (!omitUseExperienceInSettings) {
        base.useExperiencePreferences = () => mockExperience;
      }
      return base;
    }
    if (request === "@/modules/accounts") {
      return { searchAccounts: () => [], searchPockets: () => [] };
    }
    if (request === "@/modules/categories") {
      return { searchCategories: () => [] };
    }
    if (request === "@/modules/transactions") {
      return { searchTransactions: () => [] };
    }
    if (request === "@/modules/budgets") {
      return { searchBudgets: () => [] };
    }
    if (request === "@/modules/goals") {
      return { searchGoals: () => [] };
    }
    if (request === "@/modules/notes") {
      return { searchNotes: () => [] };
    }
    if (request === "@/modules/scheduled-transactions") {
      return { searchScheduledTransactions: () => [] };
    }
    if (request === "@/modules/labels") {
      return { searchLabels: () => [] };
    }
    if (request === "@/modules/subscriptions") {
      return { searchSubscriptions: () => [] };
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
    if (request === "@/utils/currency") {
      return { formatCurrency: (n, c) => `${c} ${n}` };
    }
    return originalLoad.call(this, request, parent, isMain);
  };
}

function clearFreshModules(paths) {
  for (const rel of paths) {
    const abs = path.join(srcRoot, rel);
    delete require.cache[abs];
  }
}

test("MON-F01: Global Search hides SQLite Monitor unless isDevModeAllowed && developerMode are both true", () => {
  const runner = createReactRunner();
  installMonitorMocks(runner);
  clearFreshModules([
    "modules/search/constants/search-catalog.ts",
    "modules/search/hooks/use-general-search.ts",
  ]);

  const origSetTimeout = global.setTimeout;
  const origClearTimeout = global.clearTimeout;
  global.setTimeout = (fn) => {
    fn();
    return 1;
  };
  global.clearTimeout = () => {};

  try {
    const { useGeneralSearch } = require(path.join(
      srcRoot,
      "modules/search/hooks/use-general-search.ts",
    ));

    const runSearch = (query, exp) => {
      mockExperience = exp;
      runner.reset();
      runner.renderHook(useGeneralSearch, query, true);
      const res = runner.renderHook(useGeneralSearch, query, true);
      return res.sections.flatMap((s) => s.data);
    };

    for (const query of ["database", "tables", "logs", "sqlite", "monitor", "developer"]) {
      const prodItems = runSearch(query, {
        isDevModeAllowed: false,
        developerMode: false,
      });
      assert.equal(
        prodItems.some((item) => item.id === "setting_sqlite_monitor"),
        false,
        `Production build must hide SQLite Monitor for query "${query}"`,
      );

      const devOffItems = runSearch(query, {
        isDevModeAllowed: true,
        developerMode: false,
      });
      assert.equal(
        devOffItems.some((item) => item.id === "setting_sqlite_monitor"),
        false,
        `Dev build with Developer Mode OFF must hide SQLite Monitor for query "${query}"`,
      );
    }

    const devOnItems = runSearch("sqlite", {
      isDevModeAllowed: true,
      developerMode: true,
    });
    assert.equal(
      devOnItems.some((item) => item.id === "setting_sqlite_monitor"),
      true,
      "Dev build with Developer Mode ON must include SQLite Monitor in search",
    );
  } finally {
    global.setTimeout = origSetTimeout;
    global.clearTimeout = origClearTimeout;
  }
});

test("MON-F01: Global Search fails closed when useExperiencePreferences is omitted in settings mock", () => {
  const runner = createReactRunner();
  installMonitorMocks(runner, { omitUseExperienceInSettings: true });
  clearFreshModules(["modules/search/hooks/use-general-search.ts"]);

  const origSetTimeout = global.setTimeout;
  const origClearTimeout = global.clearTimeout;
  global.setTimeout = (fn) => {
    fn();
    return 1;
  };
  global.clearTimeout = () => {};

  try {
    const { useGeneralSearch } = require(path.join(
      srcRoot,
      "modules/search/hooks/use-general-search.ts",
    ));
    runner.reset();
    runner.renderHook(useGeneralSearch, "sqlite", true);
    const res = runner.renderHook(useGeneralSearch, "sqlite", true);
    const items = res.sections.flatMap((s) => s.data);
    assert.equal(
      items.some((item) => item.id === "setting_sqlite_monitor"),
      false,
    );
  } finally {
    global.setTimeout = origSetTimeout;
    global.clearTimeout = origClearTimeout;
  }
});

test("MON-F01: SqliteMonitorScreen executes 0 SQLite queries when denied and renders localized fallback across en/fil/es", () => {
  const db = createMigratedDb();
  const bridge = createCountingSqliteBridge(db);
  mockSqliteDb = bridge.sqliteDatabase;
  globalThis.__DEV__ = true;
  process.env.EXPO_PUBLIC_ENABLE_DEV_MODE = "true";

  const runner = createReactRunner();
  installMonitorMocks(runner);
  clearFreshModules([
    "modules/monitor/repositories/monitor.repository.ts",
    "modules/monitor/hooks/use-monitor.ts",
    "modules/monitor/screens/sqlite-monitor-screen.tsx",
  ]);

  const { SqliteMonitorScreen } = require(path.join(
    srcRoot,
    "modules/monitor/screens/sqlite-monitor-screen.tsx",
  ));

  for (const locale of ["en", "fil", "es"]) {
    for (const exp of [
      { isDevModeAllowed: false, developerMode: false },
      { isDevModeAllowed: true, developerMode: false },
    ]) {
      mockLocale = locale;
      mockExperience = exp;
      mockRouterCalls = [];
      bridge.queries.length = 0;
      runner.reset();

      const tree = runner.render(SqliteMonitorScreen, {});
      assert.equal(
        bridge.queries.length,
        0,
        `Denied access (${locale}, ${JSON.stringify(exp)}) must execute 0 SQLite queries`,
      );

      const nodes = collectNodes(tree);
      assert.equal(
        nodes.some((n) => n.type === "PageErrorState"),
        false,
        "Must not render misleading PageErrorState ('Something went wrong' / 'Retry')",
      );

      const emptyState = nodes.find((n) => n.type === "PageEmptyState");
      assert.ok(emptyState, "Must render localized PageEmptyState fallback");
      assert.equal(
        emptyState.props.title,
        lookupKey(locale, "settings.sqliteMonitorUnavailableTitle"),
      );
      assert.equal(
        emptyState.props.description,
        lookupKey(locale, "settings.sqliteMonitorUnavailableMessage"),
      );
      assert.equal(
        emptyState.props.actionLabel,
        lookupKey(locale, "settings.sqliteMonitorReturnHome"),
      );

      emptyState.props.onAction();
      assert.deepEqual(mockRouterCalls, [{ op: "replace", target: "/" }]);
    }
  }

  // Authorized mount still loads Monitor tables normally
  mockLocale = "en";
  mockExperience = { isDevModeAllowed: true, developerMode: true };
  bridge.queries.length = 0;
  runner.reset();
  const allowedTree = runner.render(SqliteMonitorScreen, {});
  const allowedNodes = collectNodes(allowedTree);
  assert.equal(
    allowedNodes.some((n) => n.type === "PageEmptyState"),
    false,
  );
  assert.ok(
    bridge.queries.length > 0,
    "Authorized dev-mode mount must load tables normally",
  );
});

test("MON-F01: monitor.repository fails closed when isDevModeAllowed() is false and works when allowed", async () => {
  const db = createMigratedDb();
  const now = 1765000000000;
  db.exec(`
    INSERT INTO account_types (id, name, account_group, is_system, created_at, updated_at)
    VALUES ('at_1', 'Cash', 'asset', 0, ${now}, ${now});
    INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, created_at, updated_at)
    VALUES ('acc_1', 'Wallet', 'at_1', 'PHP', 50000, ${now}, 0, ${now}, ${now});
  `);

  const bridge = createCountingSqliteBridge(db);
  mockSqliteDb = bridge.sqliteDatabase;
  mockOpenDbCalls = 0;

  const runner = createReactRunner();
  installMonitorMocks(runner);
  clearFreshModules([
    "utils/dev-mode.ts",
    "modules/monitor/repositories/monitor.repository.ts",
  ]);

  const repo = require(path.join(
    srcRoot,
    "modules/monitor/repositories/monitor.repository.ts",
  ));

  // Production build: __DEV__ = false, EXPO_PUBLIC_ENABLE_DEV_MODE = "false"
  globalThis.__DEV__ = false;
  process.env.EXPO_PUBLIC_ENABLE_DEV_MODE = "false";
  bridge.queries.length = 0;

  assert.deepEqual(repo.getAllTables(), []);
  assert.deepEqual(repo.getTableData("accounts"), {
    rows: [],
    columns: [],
    totalCount: 0,
  });
  assert.throws(
    () => repo.executeRawQuery("SELECT * FROM accounts;"),
    /not available in this build/i,
  );
  await assert.rejects(
    () => repo.vacuumDatabase(),
    /not available in this build/i,
  );
  assert.equal(
    bridge.queries.length,
    0,
    "Blocked repository calls must execute 0 SQLite statements",
  );
  assert.equal(
    mockOpenDbCalls,
    0,
    "Blocked vacuumDatabase must not open a second SQLite connection",
  );

  // Authorized dev build: EXPO_PUBLIC_ENABLE_DEV_MODE = "true"
  process.env.EXPO_PUBLIC_ENABLE_DEV_MODE = "true";
  const tables = repo.getAllTables();
  assert.ok(tables.some((t) => t.name === "accounts"));
  const data = repo.getTableData("accounts");
  assert.equal(data.totalCount, 1);
  assert.equal(data.rows[0].name, "Wallet");
  const rawRes = repo.executeRawQuery("SELECT id, name FROM accounts;");
  assert.equal(rawRes.rowCount, 1);
  assert.equal(rawRes.rows[0].id, "acc_1");
});
