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

function flattenStyle(style) {
  if (!style) return {};
  if (Array.isArray(style)) {
    return Object.assign({}, ...style.filter(Boolean).map(flattenStyle));
  }
  if (typeof style === "function") return flattenStyle(style({ pressed: false }));
  return style;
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

function setupLayoutHarness(db, options = {}) {
  const runner = createReactRunner();
  let keyboardDismissCount = 0;
  let viewport = options.viewport || { width: 320, height: 568 };
  let vacuumPending = options.vacuumPending || null;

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
    if (request === "expo-sqlite") {
      return {
        openDatabaseSync: () => ({
          runAsync: async (sql) => {
            if (sql === "VACUUM;" && vacuumPending) await vacuumPending();
          },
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
        Keyboard: {
          dismiss: () => {
            keyboardDismissCount += 1;
          },
        },
        Modal: "Modal",
        Platform: { OS: "android" },
        Pressable: "Pressable",
        ScrollView: "ScrollView",
        StyleSheet: { create: (s) => s },
        Text: "Text",
        TextInput: "TextInput",
        View: "View",
        useWindowDimensions: () => viewport,
      };
    }
    if (request === "react-native-safe-area-context") {
      return { useSafeAreaInsets: () => ({ top: 24, bottom: 16, left: 0, right: 0 }) };
    }
    if (request === "@/infrastructure/database/client") {
      return {
        DATABASE_NAME: "finance.db",
        sqliteDatabase: {
          getAllSync: (sql) => db.prepare(sql).all(),
          getFirstSync: (sql) => db.prepare(sql).get() ?? null,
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
    "modules/monitor/services/vacuum-database.service.ts",
    "modules/monitor/components/monitor-query-result-grid.tsx",
    "modules/monitor/hooks/use-monitor.ts",
    "modules/monitor/screens/sqlite-monitor-screen.tsx",
  ]) {
    delete require.cache[path.join(srcRoot, rel)];
  }

  return {
    runner,
    getKeyboardDismissCount: () => keyboardDismissCount,
    screenMod: require(path.join(
      srcRoot,
      "modules/monitor/screens/sqlite-monitor-screen.tsx",
    )),
  };
}

test("MON-F08: Tables & Schema headers wrap/shrink cleanly, tabs have ARIA tab roles + >=44px targets, and Schema DDL scrolls horizontally with selectable DDL", () => {
  const db = createMigratedDb();
  const { screenMod, runner } = setupLayoutHarness(db);

  let tree = runner.render(screenMod.SqliteMonitorScreen, {});
  tree = runner.render(screenMod.SqliteMonitorScreen, {});
  const nodes = collectNodes(tree);

  // Metric values use adjustsFontSizeToFit + numberOfLines={1}
  const metricValues = nodes.filter(
    (n) => n.type === "Text" && n.props.adjustsFontSizeToFit === true,
  );
  assert.equal(metricValues.length, 3);
  assert.ok(metricValues.every((m) => m.props.numberOfLines === 1));

  // Tab bar has tablist + tab roles + selected state + flexWrap + minHeight >= 44
  const tabBar = nodes.find((n) => n.props?.accessibilityRole === "tablist");
  assert.ok(tabBar, "Tab bar must declare accessibilityRole='tablist'");
  assert.equal(flattenStyle(tabBar.props.style).flexWrap, "wrap");

  const tabs = nodes.filter((n) => n.props?.accessibilityRole === "tab");
  assert.equal(tabs.length, 3);
  assert.deepEqual(tabs[0].props.accessibilityState, { selected: true });
  assert.deepEqual(tabs[1].props.accessibilityState, { selected: false });
  assert.ok(
    tabs.every((tab) => flattenStyle(tab.props.style).minHeight >= 44),
    "Every tab must have minHeight >= 44",
  );

  // Table card for 32-char transaction_schedule_occurrences has shrinkable name + wrapping/gapped header
  const longTableName = nodes.find(
    (n) => n.type === "Text" && n.props.children === "transaction_schedule_occurrences",
  );
  assert.ok(longTableName);
  const nameStyle = flattenStyle(longTableName.props.style);
  assert.equal(nameStyle.flex, 1);
  assert.equal(nameStyle.flexShrink, 1);
  assert.equal(nameStyle.minWidth, 0);

  // Switch to Schema DDL tab -> check horizontal scroll table, shrinkable title, and selectable DDL
  tabs[2].props.onPress();
  tree = runner.render(screenMod.SqliteMonitorScreen, {});
  const schemaNodes = collectNodes(tree);

  const schemaLongName = schemaNodes.find(
    (n) => n.type === "Text" && n.props.children === "transaction_schedule_occurrences",
  );
  assert.ok(schemaLongName);
  assert.equal(flattenStyle(schemaLongName.props.style).flexShrink, 1);
  assert.equal(flattenStyle(schemaLongName.props.style).minWidth, 0);

  const schemaHScroll = schemaNodes.find(
    (n) => n.type === "HorizontalScrollView" && n.props.showArrows === false,
  );
  assert.ok(schemaHScroll, "Schema column table must scroll horizontally with showArrows={false}");

  const ddlText = schemaNodes.find(
    (n) =>
      n.type === "Text" &&
      Array.isArray(n.props.children) &&
      String(n.props.children[0]).startsWith("CREATE TABLE"),
  );
  assert.ok(ddlText);
  assert.equal(ddlText.props.selectable, true, "DDL SQL text must be selectable");
});

test("MON-F08: SQL Console has >=44px presets, sqlInput accessibilityLabel, Keyboard.dismiss(), and grid showArrows={false}", () => {
  const db = createMigratedDb();
  const { screenMod, runner, getKeyboardDismissCount } = setupLayoutHarness(db);

  let tree = runner.render(screenMod.SqliteMonitorScreen, {});
  tree = runner.render(screenMod.SqliteMonitorScreen, {});
  collectNodes(tree)
    .find((n) => n.props?.accessibilityRole === "tab" && n.props.accessibilityLabel === "SQL Console")
    .props.onPress();
  tree = runner.render(screenMod.SqliteMonitorScreen, {});
  const consoleNodes = collectNodes(tree);

  // Presets >= 44px minHeight
  const presets = consoleNodes.filter(
    (n) => n.type === "Pressable" && String(n.props.accessibilityLabel || "").startsWith("Run preset "),
  );
  assert.ok(presets.length >= 6);
  assert.ok(presets.every((p) => flattenStyle(p.props.style).minHeight >= 44));

  // sqlInput has accessibilityLabel
  const sqlInput = consoleNodes.find((n) => n.type === "TextInput");
  assert.equal(sqlInput.props.accessibilityLabel, "SQL query input");

  // writeToggleRow shrinks and stays bounded inside narrow/localized viewports
  const writeToggleRow = consoleNodes.find(
    (n) =>
      n.type === "View" &&
      Array.isArray(n.props.children) &&
      n.props.children.some((c) => c && c.type === "ThemedSwitch"),
  );
  assert.ok(writeToggleRow);
  const writeToggleStyle = flattenStyle(writeToggleRow.props.style);
  assert.equal(writeToggleStyle.flexShrink, 1);
  assert.equal(writeToggleStyle.maxWidth, "100%");

  // Running Database Info preset dismisses keyboard and grid disables floating arrows
  const dbInfoPreset = presets.find(
    (p) => p.props.accessibilityLabel === "Run preset Database Info",
  );
  assert.ok(dbInfoPreset);
  dbInfoPreset.props.onPress();
  assert.equal(getKeyboardDismissCount(), 1);
  tree = runner.render(screenMod.SqliteMonitorScreen, {});
  const gridScroll = collectNodes(tree).find(
    (n) => n.type === "HorizontalScrollView" && n.props.showArrows === false,
  );
  assert.ok(gridScroll, "MonitorQueryResultGrid must set showArrows={false}");
});

test("MON-F08: Record Modal has >=44px close button + hitSlop + Keyboard.dismiss() + responsive landscape height, and Vacuum Modal has ScrollView + ARIA", async () => {
  const db = createMigratedDb();
  let resolveVacuum;
  const { screenMod, runner, getKeyboardDismissCount } = setupLayoutHarness(db, {
    viewport: { width: 640, height: 360 }, // short landscape viewport
    vacuumPending: () =>
      new Promise((resolve) => {
        resolveVacuum = resolve;
      }),
  });

  let tree = runner.render(screenMod.SqliteMonitorScreen, {});
  tree = runner.render(screenMod.SqliteMonitorScreen, {});

  // Open Record Modal on settings (which has rows) to verify compact landscape FlatList cap + shrinkable wrapper
  const settingsBtn = collectNodes(tree).find(
    (n) => n.type === "Pressable" && n.props.accessibilityLabel === "View table settings",
  );
  assert.ok(settingsBtn);
  settingsBtn.props.onPress();
  tree = runner.render(screenMod.SqliteMonitorScreen, {});
  tree = runner.render(screenMod.SqliteMonitorScreen, {});

  const modalNodes = collectNodes(tree);
  assert.ok(
    modalNodes.some((n) => n.props?.accessibilityViewIsModal === true),
    "Record Modal must set accessibilityViewIsModal",
  );
  const modalFlatList = modalNodes.find((n) => n.type === "FlatList");
  assert.ok(modalFlatList, "Record Modal renders FlatList for settings rows");
  assert.ok(
    flattenStyle(modalFlatList.props.style).maxHeight <= 120,
    "Landscape 360dp viewport must cap Record Modal FlatList height <= 120 so pagination stays visible",
  );

  const closeBtn = modalNodes.find(
    (n) => n.type === "Pressable" && n.props.accessibilityLabel === "Close",
  );
  assert.ok(closeBtn);
  assert.equal(closeBtn.props.accessibilityRole, "button");
  const closeStyle = flattenStyle(closeBtn.props.style);
  assert.ok(closeStyle.minHeight >= 44 && closeStyle.minWidth >= 44);
  assert.deepEqual(closeBtn.props.hitSlop, {
    top: 12,
    bottom: 12,
    left: 12,
    right: 12,
  });

  const dismissBefore = getKeyboardDismissCount();
  closeBtn.props.onPress();
  assert.equal(getKeyboardDismissCount(), dismissBefore + 1);
  tree = runner.render(screenMod.SqliteMonitorScreen, {});

  // Trigger Vacuum Modal -> verify ScrollView, maxHeight: "90%", and alert ARIA props
  const header = collectNodes(tree).find((n) => n.type === "PageHeader");
  const vacPromise = header.props.primaryAction.onPress();
  await new Promise((r) => setImmediate(r));
  tree = runner.render(screenMod.SqliteMonitorScreen, {});

  const vacNodes = collectNodes(tree);
  const vacAlert = vacNodes.find(
    (n) =>
      n.props?.accessibilityRole === "alert" &&
      n.props?.accessibilityLiveRegion === "polite" &&
      n.props?.accessibilityViewIsModal === true,
  );
  assert.ok(vacAlert, "Vacuum modal must declare alert + polite live region + accessibilityViewIsModal");
  assert.ok(
    vacNodes.some((n) => n.type === "ScrollView"),
    "Vacuum modal card must wrap contents in ScrollView for 200% font scale / landscape",
  );

  resolveVacuum();
  await vacPromise;
});
