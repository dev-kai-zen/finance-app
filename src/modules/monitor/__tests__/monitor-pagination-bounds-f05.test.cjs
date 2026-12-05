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

function setupHarness(db) {
  const runner = createReactRunner();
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
          getAllSync: (sql) => db.prepare(sql).all(),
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
    "modules/monitor/components/monitor-query-result-grid.tsx",
    "modules/monitor/hooks/use-monitor.ts",
    "modules/monitor/screens/sqlite-monitor-screen.tsx",
  ]) {
    delete require.cache[path.join(srcRoot, rel)];
  }

  return {
    runner,
    repo: require(path.join(
      srcRoot,
      "modules/monitor/repositories/monitor.repository.ts",
    )),
    gridMod: require(path.join(
      srcRoot,
      "modules/monitor/components/monitor-query-result-grid.tsx",
    )),
    screenMod: require(path.join(
      srcRoot,
      "modules/monitor/screens/sqlite-monitor-screen.tsx",
    )),
  };
}

test("MON-F05: escapes quoted table identifiers, rejects non-existent/injection table names, and clamps limit/offset", () => {
  const db = createMigratedDb();
  const now = 1765000000000;
  db.exec(`
    INSERT INTO account_types (id, name, account_group, is_system, created_at, updated_at)
    VALUES ('at_1', 'Cash', 'asset', 0, ${now}, ${now});
    INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, created_at, updated_at)
    VALUES ('acc_1', 'Wallet', 'at_1', 'PHP', 10000, ${now}, 0, ${now}, ${now});
    CREATE TABLE "odd""table" (id INTEGER PRIMARY KEY, label TEXT);
    INSERT INTO "odd""table" (id, label) VALUES (1, 'double-quote-ok');
    CREATE TABLE "odd'table" (id INTEGER PRIMARY KEY, label TEXT);
    INSERT INTO "odd'table" (id, label) VALUES (1, 'single-quote-ok');
  `);

  const { repo } = setupHarness(db);

  // Injection string must be rejected with 0 rows (must NOT leak accounts!)
  const injected = repo.getTableData('accounts"; SELECT 1; --');
  assert.deepEqual(injected, { rows: [], columns: [], totalCount: 0 });

  // Valid tables with embedded double/single quotes work in both getAllTables and getTableData
  const allTables = repo.getAllTables();
  const dblTable = allTables.find((t) => t.name === 'odd"table');
  const sglTable = allTables.find((t) => t.name === "odd'table");
  assert.equal(dblTable?.rowCount, 1);
  assert.equal(sglTable?.rowCount, 1);

  const dblData = repo.getTableData('odd"table');
  assert.equal(dblData.totalCount, 1);
  assert.equal(dblData.rows[0].label, "double-quote-ok");

  const sglData = repo.getTableData("odd'table");
  assert.equal(sglData.totalCount, 1);
  assert.equal(sglData.rows[0].label, "single-quote-ok");

  // Non-finite / negative / oversized limit & offset clamp safely
  const clamped = repo.getTableData("accounts", Number.NaN, -100);
  assert.equal(clamped.rows.length, 1);
  const minLimit = repo.getTableData("accounts", 0, 0);
  assert.equal(minLimit.rows.length, 1);
});

test("MON-F05: Table Browser paginates 81 3-column settings rows and always shows range notice", () => {
  const db = createMigratedDb();
  const now = 1765000000000;
  const insertSetting = db.prepare(
    "INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, ?);",
  );
  for (let i = 0; i < 80; i++) {
    insertSetting.run(`k_${String(i).padStart(3, "0")}`, `v_${i}`, now);
  }

  const { screenMod, runner } = setupHarness(db);
  let tree = runner.render(screenMod.SqliteMonitorScreen, {});
  tree = runner.render(screenMod.SqliteMonitorScreen, {}); // flush initial table list

  // Open 3-column settings table
  const settingsCard = collectNodes(tree).find(
    (n) => n.type === "Pressable" && n.props.accessibilityLabel === "View table settings",
  );
  assert.ok(settingsCard);
  settingsCard.props.onPress();
  tree = runner.render(screenMod.SqliteMonitorScreen, {}); // triggers loadTableData effect
  tree = runner.render(screenMod.SqliteMonitorScreen, {}); // renders loaded page 1

  const textsPage1 = extractTexts(tree);
  assert.ok(
    textsPage1.some((t) => t.includes("Showing 1–50 of 81 rows")),
    `Expected unconditional range hint on 3-column table, got: ${textsPage1.join(" | ")}`,
  );
  assert.ok(textsPage1.some((t) => t.includes("Page 1 of 2")));

  const prevBtn1 = collectNodes(tree).find(
    (n) => n.type === "Pressable" && n.props.accessibilityLabel === "Previous page",
  );
  const nextBtn1 = collectNodes(tree).find(
    (n) => n.type === "Pressable" && n.props.accessibilityLabel === "Next page",
  );
  assert.equal(prevBtn1.props.disabled, true);
  assert.equal(nextBtn1.props.disabled, false);

  // Advance to page 2
  nextBtn1.props.onPress();
  tree = runner.render(screenMod.SqliteMonitorScreen, {}); // effect loads page 2
  tree = runner.render(screenMod.SqliteMonitorScreen, {}); // renders page 2

  const textsPage2 = extractTexts(tree);
  assert.ok(textsPage2.some((t) => t.includes("Showing 51–81 of 81 rows")));
  assert.ok(textsPage2.some((t) => t.includes("Page 2 of 2")));

  const prevBtn2 = collectNodes(tree).find(
    (n) => n.type === "Pressable" && n.props.accessibilityLabel === "Previous page",
  );
  const nextBtn2 = collectNodes(tree).find(
    (n) => n.type === "Pressable" && n.props.accessibilityLabel === "Next page",
  );
  assert.equal(prevBtn2.props.disabled, false);
  assert.equal(nextBtn2.props.disabled, true);
});

test("MON-F05: SQL Console caps results at 200 rows, reports truncation, virtualizes with FlatList, and formats BLOBs safely", () => {
  const db = createMigratedDb();
  const now = 1765000000000;
  db.exec(`
    INSERT INTO account_types (id, name, account_group, is_system, created_at, updated_at)
    VALUES ('at_1', 'Cash', 'asset', 0, ${now}, ${now});
    INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, created_at, updated_at)
    VALUES ('acc_1', 'Wallet', 'at_1', 'PHP', 100000, ${now}, 0, ${now}, ${now});
  `);
  const insertTx = db.prepare(
    `INSERT INTO transactions (id, account_id, type, amount_minor_units, currency_code, occurred_at, note, created_at, updated_at)
     VALUES (?, 'acc_1', 'expense', -100, 'PHP', ?, ?, ?, ?)`,
  );
  db.exec("BEGIN");
  for (let i = 0; i < 350; i++) {
    insertTx.run(`tx_${i}`, now + i, `Note ${i}`, now, now);
  }
  db.exec("COMMIT");

  const { repo, gridMod, runner } = setupHarness(db);

  const res = repo.executeRawQuery("SELECT * FROM transactions;");
  assert.equal(res.rowCount, 200);
  assert.equal(res.rows.length, 200);
  assert.equal(res.totalRowCount, 350);
  assert.equal(res.truncated, true);

  // MonitorQueryResultGrid uses virtualized FlatList rather than mounting all rows eagerly
  const gridTree = runner.render(gridMod.MonitorQueryResultGrid, {
    columns: res.columns,
    rows: res.rows,
  });
  const flatList = collectNodes(gridTree).find((n) => n.type === "FlatList");
  assert.ok(flatList, "MonitorQueryResultGrid must virtualize rows with FlatList");
  assert.equal(flatList.props.data.length, 200);
  assert.equal(typeof flatList.props.renderItem, "function");

  // BLOB and long-string cell formatting
  assert.equal(
    gridMod.formatCellValue(new Uint8Array(64).fill(255)),
    "<BLOB 64 bytes>",
  );
  assert.equal(
    gridMod.formatCellValue(new ArrayBuffer(128)),
    "<BLOB 128 bytes>",
  );
  const longFormatted = gridMod.formatCellValue("x".repeat(2000));
  assert.equal(longFormatted.length, 501);
  assert.ok(longFormatted.endsWith("…"));
  assert.equal(gridMod.formatCellValue(null), "NULL");
});
