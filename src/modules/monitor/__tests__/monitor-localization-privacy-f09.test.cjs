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

function loadLocaleCatalog(locale) {
  const monitorMod = require(
    path.join(
      srcRoot,
      `infrastructure/localization/translations/locales/${locale}/monitor.ts`,
    ),
  );
  const commonMod = require(
    path.join(
      srcRoot,
      `infrastructure/localization/translations/locales/${locale}/common.ts`,
    ),
  );
  const settingsMod = require(
    path.join(
      srcRoot,
      `infrastructure/localization/translations/locales/${locale}/settings.ts`,
    ),
  );
  return {
    monitor: monitorMod.monitor,
    common: commonMod.common,
    settings: settingsMod.settings,
  };
}

const catalogs = {
  en: loadLocaleCatalog("en"),
  fil: loadLocaleCatalog("fil"),
  es: loadLocaleCatalog("es"),
};

function createTranslator(locale) {
  const i18n = new I18n({ [locale]: catalogs[locale] });
  i18n.locale = locale;
  return (key, options) => i18n.t(key, options);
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
    useMemo(fn, deps) {
      const s = slots();
      const idx = hookIdx++;
      const prev = s[idx];
      const changed =
        !prev || !deps || deps.some((d, i) => !Object.is(d, prev.deps[i]));
      if (changed) s[idx] = { value: fn(), deps: deps ? [...deps] : null };
      return s[idx].value;
    },
    useCallback(fn, deps) {
      return react.useMemo(() => fn, deps);
    },
    useEffect(fn, deps) {
      const s = slots();
      const idx = hookIdx++;
      const prev = s[idx];
      const changed =
        !prev || !deps || deps.some((d, i) => !Object.is(d, prev.deps[i]));
      if (changed) {
        pendingEffects.push({ id: currentId, idx, fn, deps, prev });
      }
    },
  };

  function expand(node, pathKey = "0") {
    if (node === null || node === undefined || typeof node === "boolean") {
      return null;
    }
    if (Array.isArray(node)) {
      return node.map((child, idx) => expand(child, `${pathKey}.${idx}`));
    }
    if (typeof node !== "object") return node;
    if (typeof node.type === "function") {
      const prevId = currentId;
      const prevIdx = hookIdx;
      const keySuffix =
        node.key !== undefined && node.key !== null ? `:${node.key}` : "";
      currentId = `${pathKey}:${node.type.name || "anon"}${keySuffix}`;
      hookIdx = 0;
      const out = node.type(node.props || {});
      currentId = prevId;
      hookIdx = prevIdx;
      return expand(out, `${pathKey}>`);
    }
    const nextProps = {};
    for (const [k, v] of Object.entries(node.props || {})) {
      if (k === "children") {
        nextProps.children = expand(v, `${pathKey}.c`);
      } else if (v && typeof v === "object" && "type" in v && "props" in v) {
        nextProps[k] = expand(v, `${pathKey}.p.${k}`);
      } else {
        nextProps[k] = v;
      }
    }
    return { type: node.type, props: nextProps };
  }

  function flushEffects() {
    let guard = 0;
    while (pendingEffects.length > 0 && guard < 20) {
      guard += 1;
      const batch = pendingEffects;
      pendingEffects = [];
      for (const eff of batch) {
        if (eff.prev && typeof eff.prev.cleanup === "function") {
          eff.prev.cleanup();
        }
        const cleanup = eff.fn();
        statesById.get(eff.id)[eff.idx] = {
          deps: eff.deps ? [...eff.deps] : null,
          cleanup,
        };
      }
    }
  }

  function render(Component, props = {}) {
    const tree = expand({ type: Component, props });
    flushEffects();
    return tree;
  }

  const jsxRuntime = {
    Fragment: react.Fragment,
    jsx(type, props, key) {
      return { type, props: props || {}, key };
    },
    jsxs(type, props, key) {
      return { type, props: props || {}, key };
    },
  };

  return { react, jsxRuntime, render };
}

function findNodes(tree, predicate, acc = []) {
  if (!tree) return acc;
  if (Array.isArray(tree)) {
    for (const item of tree) findNodes(item, predicate, acc);
    return acc;
  }
  if (typeof tree !== "object") return acc;
  if (predicate(tree)) acc.push(tree);
  if (tree.props) {
    for (const [k, v] of Object.entries(tree.props)) {
      if (k === "children") {
        findNodes(v, predicate, acc);
      } else if (v && typeof v === "object" && "type" in v) {
        findNodes(v, predicate, acc);
      }
    }
  }
  return acc;
}

function collectText(node, acc = []) {
  if (node === null || node === undefined || typeof node === "boolean") return acc;
  if (typeof node === "string" || typeof node === "number") {
    acc.push(String(node));
    return acc;
  }
  if (Array.isArray(node)) {
    for (const item of node) collectText(item, acc);
    return acc;
  }
  if (typeof node === "object" && node.props) {
    if ("children" in node.props) collectText(node.props.children, acc);
    if ("header" in node.props) collectText(node.props.header, acc);
  }
  return acc;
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
  const locale = options.locale || "en";
  const t = createTranslator(locale);
  let isPrivate = Boolean(options.isPrivate);
  let failGetAllTables = Boolean(options.failGetAllTables);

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
      warning: "#F59E0B",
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
    if (request === "expo-sqlite") {
      return {
        openDatabaseSync: () => ({
          runAsync: async () => {},
          closeAsync: async () => {},
        }),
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
        useWindowDimensions: () => ({ width: 390, height: 844 }),
      };
    }
    if (request === "react-native-safe-area-context") {
      return { useSafeAreaInsets: () => ({ top: 0, bottom: 20, left: 0, right: 0 }) };
    }
    if (request === "@/infrastructure/database/client") {
      return {
        DATABASE_NAME: "finance.db",
        sqliteDatabase: {
          getFirstSync: (sql) => db.prepare(sql).get() ?? null,
          getAllSync: (sql) => {
            if (failGetAllTables && sql.includes("sqlite_master")) {
              throw new Error("");
            }
            return db.prepare(sql).all();
          },
          prepareSync: (sql) => {
            const stmt = db.prepare(sql);
            return {
              getColumnNamesSync: () => stmt.columns().map((c) => c.name),
              finalizeSync: () => {},
            };
          },
          runSync: (sql) => {
            const info = db.prepare(sql).run();
            return {
              changes: Number(info.changes ?? 0),
              lastInsertRowId: Number(info.lastInsertRowid ?? 0),
            };
          },
          runAsync: async () => {},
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
      return { useLocalization: () => ({ locale, t }) };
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
        usePrivacyMode: () => ({ isPrivate }),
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
    "modules/monitor/services/vacuum-database.service.ts",
    "modules/monitor/hooks/use-monitor.ts",
    "modules/monitor/components/monitor-query-result-grid.tsx",
    "modules/monitor/screens/sqlite-monitor-screen.tsx",
  ]) {
    delete require.cache[path.join(srcRoot, rel)];
  }

  const { SqliteMonitorScreen } = require(
    path.join(srcRoot, "modules/monitor/screens/sqlite-monitor-screen.tsx"),
  );
  const { MonitorQueryResultGrid } = require(
    path.join(srcRoot, "modules/monitor/components/monitor-query-result-grid.tsx"),
  );

  return {
    runner,
    t,
    SqliteMonitorScreen,
    MonitorQueryResultGrid,
    setPrivate(next) {
      isPrivate = next;
    },
  };
}

test("MON-F09: monitor translation catalog has matching keys/placeholders and localized strings across en, fil, es", () => {
  const enKeys = Object.keys(catalogs.en.monitor).sort();
  assert.ok(enKeys.length >= 45, "Expected full monitor catalog");

  const { placeholder } = new I18n();
  const extractVars = (str) =>
    [...new Set(Array.from(str.matchAll(placeholder), (m) => m[1]))].sort();

  for (const locale of ["fil", "es"]) {
    const localeKeys = Object.keys(catalogs[locale].monitor).sort();
    assert.deepEqual(localeKeys, enKeys, `${locale} monitor keys must match en`);
    for (const key of enKeys) {
      const enVal = catalogs.en.monitor[key];
      const locVal = catalogs[locale].monitor[key];
      assert.ok(locVal.trim().length > 0, `${locale}.monitor.${key} non-empty`);
      assert.deepEqual(
        extractVars(locVal),
        extractVars(enVal),
        `${locale}.monitor.${key} placeholders must match en`,
      );
    }
  }

  // Distinct translations for key UI chrome in fil and es
  assert.notEqual(catalogs.fil.monitor.browseRecords, catalogs.en.monitor.browseRecords);
  assert.notEqual(catalogs.es.monitor.browseRecords, catalogs.en.monitor.browseRecords);
  assert.notEqual(catalogs.fil.monitor.runQueryAction, catalogs.en.monitor.runQueryAction);
  assert.notEqual(catalogs.es.monitor.runQueryAction, catalogs.en.monitor.runQueryAction);
  assert.notEqual(catalogs.fil.monitor.stealthModeWarningTitle, catalogs.en.monitor.stealthModeWarningTitle);
  assert.notEqual(catalogs.es.monitor.stealthModeWarningTitle, catalogs.en.monitor.stealthModeWarningTitle);
});

test("MON-F09: SqliteMonitorScreen and MonitorQueryResultGrid render localized Filipino and Spanish copy with zero leftover English UI chrome", () => {
  for (const locale of ["fil", "es"]) {
    const db = createMigratedDb();
    for (let i = 0; i < 60; i += 1) {
      db.prepare(
        "INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?);",
      ).run(`f09_key_${i}`, `val_${i}`, "2026-12-05T00:00:00.000Z");
    }

    const { runner, t, SqliteMonitorScreen, MonitorQueryResultGrid } =
      setupHarness(db, { locale });

    let tree = runner.render(SqliteMonitorScreen);
    tree = runner.render(SqliteMonitorScreen);

    // Header + Tables tab
    const header = findNodes(tree, (n) => n.type === "PageHeader")[0];
    assert.equal(header.props.breadcrumb, t("monitor.breadcrumb"));
    assert.equal(header.props.primaryAction.label, t("monitor.vacuumDbAction"));
    assert.equal(header.props.secondaryActions[0].label, t("monitor.refreshAction"));

    const tablesText = collectText(tree).join(" | ");
    assert.ok(tablesText.includes(t("monitor.metricTotalTables")));
    assert.ok(tablesText.includes(t("monitor.browseRecords")));
    assert.ok(!tablesText.includes("TOTAL TABLES"));
    assert.ok(!tablesText.includes("Browse Records ➔"));

    // Open settings table modal (has > 50 rows so pagination bar renders)
    const settingsCard = findNodes(
      tree,
      (n) =>
        n.type === "Pressable" &&
        n.props.accessibilityLabel ===
          t("monitor.viewTableAccessibility", { name: "settings" }),
    )[0];
    assert.ok(settingsCard, `${locale}: settings table card localized accessibilityLabel`);
    settingsCard.props.onPress();
    tree = runner.render(SqliteMonitorScreen);
    tree = runner.render(SqliteMonitorScreen);

    const modalText = collectText(tree).join(" | ");
    assert.ok(modalText.includes(t("monitor.previousPageAction")));
    assert.ok(modalText.includes(t("monitor.nextPageAction")));
    assert.ok(!modalText.includes("← Previous"));
    assert.ok(!modalText.includes("Next →"));

    // Close modal & switch to SQL Console
    const closeBtn = findNodes(
      tree,
      (n) =>
        n.type === "Pressable" &&
        n.props.accessibilityLabel === t("common.close"),
    )[0];
    assert.ok(closeBtn, `${locale}: close button uses localized common.close`);
    closeBtn.props.onPress();
    tree = runner.render(SqliteMonitorScreen);

    const consoleTab = findNodes(
      tree,
      (n) =>
        n.type === "Pressable" &&
        n.props.accessibilityRole === "tab" &&
        n.props.accessibilityLabel === t("monitor.tabConsole"),
    )[0];
    consoleTab.props.onPress();
    tree = runner.render(SqliteMonitorScreen);

    const consoleText = collectText(tree).join(" | ");
    assert.ok(consoleText.includes(t("monitor.executeRawSqlTitle")));
    assert.ok(consoleText.includes(t("monitor.allowWriteQueries")));
    assert.ok(consoleText.includes(t("monitor.runQueryAction")));
    assert.ok(consoleText.includes(t("monitor.presetDatabaseInfo")));
    assert.ok(!consoleText.includes("EXECUTE RAW SQL QUERY"));
    assert.ok(!consoleText.includes("Allow write queries"));
    assert.ok(!consoleText.includes("▶ Run Query"));

    // Switch to Schema DDL tab
    const schemaTab = findNodes(
      tree,
      (n) =>
        n.type === "Pressable" &&
        n.props.accessibilityRole === "tab" &&
        n.props.accessibilityLabel === t("monitor.tabSchema"),
    )[0];
    schemaTab.props.onPress();
    tree = runner.render(SqliteMonitorScreen);

    const schemaText = collectText(tree).join(" | ");
    assert.ok(schemaText.includes(t("monitor.schemaTypeHeader")));
    // SQL keywords remain untranslated
    assert.ok(schemaText.includes("PK"));
    assert.ok(schemaText.includes("NOT NULL"));

    // Empty MonitorQueryResultGrid states
    const emptyZero = runner.render(MonitorQueryResultGrid, {
      columns: [],
      rows: [],
    });
    assert.ok(collectText(emptyZero).join(" ").includes(t("monitor.emptyZeroColumns")));

    const emptyRows = runner.render(MonitorQueryResultGrid, {
      columns: ["id"],
      rows: [],
    });
    assert.ok(collectText(emptyRows).join(" ").includes(t("monitor.emptyNoRows")));

    db.close();
  }
});

test("MON-F09: Privacy/Stealth Mode renders non-blocking localized warning banner and useMonitor localizes fallback read errors", () => {
  const db = createMigratedDb();
  const { runner, t, SqliteMonitorScreen, setPrivate } = setupHarness(db, {
    locale: "es",
    isPrivate: false,
  });

  // Off -> no warning banner
  let tree = runner.render(SqliteMonitorScreen);
  tree = runner.render(SqliteMonitorScreen);
  assert.equal(
    collectText(tree).join(" ").includes(t("monitor.stealthModeWarningTitle")),
    false,
    "Warning banner must not render when Privacy Mode is off",
  );

  // On -> non-blocking warning banner renders alongside tables
  setPrivate(true);
  tree = runner.render(SqliteMonitorScreen);
  const textWithPrivacy = collectText(tree).join(" | ");
  assert.ok(
    textWithPrivacy.includes(t("monitor.stealthModeWarningTitle")),
    "Warning title must render when Privacy Mode is active",
  );
  assert.ok(
    textWithPrivacy.includes(t("monitor.stealthModeWarningMessage")),
    "Warning message must render when Privacy Mode is active",
  );
  assert.ok(
    textWithPrivacy.includes("accounts"),
    "Raw table list must remain accessible (non-blocking banner)",
  );

  db.close();

  // Fallback read error localization when SQLite error has empty message
  const dbErr = createMigratedDb();
  const errHarness = setupHarness(dbErr, {
    locale: "fil",
    failGetAllTables: true,
  });
  let errTree = errHarness.runner.render(errHarness.SqliteMonitorScreen);
  errTree = errHarness.runner.render(errHarness.SqliteMonitorScreen);
  const errText = collectText(errTree).join(" | ");
  assert.ok(
    errText.includes(errHarness.t("monitor.loadTablesFailed")),
    `Expected Filipino fallback error, got: ${errText}`,
  );
  assert.ok(
    errText.includes(errHarness.t("common.retry")),
    "Inline Retry button must use localized common.retry",
  );
  dbErr.close();
});
