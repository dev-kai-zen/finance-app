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

function createSeededDb() {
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

  const now = 1765000000000;
  db.exec(`
    INSERT INTO account_types (id, name, account_group, is_system, created_at, updated_at)
    VALUES ('at_cash', 'Cash', 'asset', 0, ${now}, ${now}),
           ('at_bank', 'Bank', 'asset', 0, ${now}, ${now});

    INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, created_at, updated_at)
    VALUES ('acc_cash', 'Cash Wallet', 'at_cash', 'PHP', 100000, ${now}, 0, ${now}, ${now}),
           ('acc_bank', 'Main Bank', 'at_bank', 'PHP', 50000, ${now}, 0, ${now}, ${now});

    INSERT INTO categories (id, name, type, icon, is_system, created_at, updated_at)
    VALUES ('cat_food', 'Food', 'expense', 'utensils', 0, ${now}, ${now}),
           ('cat_sal', 'Salary', 'income', 'briefcase', 0, ${now}, ${now});

    INSERT INTO transactions (id, account_id, category_id, transaction_group_id, type, amount_minor_units, currency_code, occurred_at, note, created_at, updated_at)
    VALUES
      ('tx_exp', 'acc_cash', 'cat_food', NULL, 'expense', -10000, 'PHP', ${now + 1000}, 'Lunch', ${now}, ${now}),
      ('tx_inc', 'acc_cash', 'cat_sal', NULL, 'income', 20000, 'PHP', ${now + 2000}, 'Bonus', ${now}, ${now}),
      ('tx_tr_out', 'acc_cash', NULL, 'grp_1', 'transfer', -30000, 'PHP', ${now + 3000}, 'To bank', ${now}, ${now}),
      ('tx_tr_in', 'acc_bank', NULL, 'grp_1', 'transfer', 30000, 'PHP', ${now + 3000}, 'From cash', ${now}, ${now}),
      ('tx_fee', 'acc_cash', NULL, 'grp_1', 'expense', -1000, 'PHP', ${now + 3000}, 'Transfer fee', ${now}, ${now}),
      ('tx_ref', 'acc_cash', 'cat_food', NULL, 'refund', 2000, 'PHP', ${now + 4000}, 'Lunch refund', ${now}, ${now});
  `);
  return db;
}

function getBalances(db) {
  const rows = db
    .prepare(
      `SELECT a.id, a.opening_balance_minor_units + COALESCE(SUM(t.amount_minor_units), 0) AS balance
       FROM accounts a
       LEFT JOIN transactions t ON t.account_id = a.id AND t.deleted_at IS NULL
       GROUP BY a.id
       ORDER BY a.id ASC`,
    )
    .all();
  return Object.fromEntries(rows.map((r) => [r.id, Number(r.balance)]));
}

function createSqliteBridge(db) {
  const log = [];
  return {
    log,
    sqliteDatabase: {
      getAllSync(sql) {
        log.push({ op: "getAllSync", sql });
        return db.prepare(sql).all();
      },
      getFirstSync(sql) {
        log.push({ op: "getFirstSync", sql });
        return db.prepare(sql).get() ?? null;
      },
      runSync(sql) {
        log.push({ op: "runSync", sql });
        const info = db.prepare(sql).run();
        return {
          changes: Number(info.changes ?? 0),
          lastInsertRowId: Number(info.lastInsertRowid ?? 0),
        };
      },
    },
  };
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
    reset() {
      statesById.clear();
      pendingEffects = [];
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

function setupMonitorHarness(db) {
  const bridge = createSqliteBridge(db);
  const emittedEvents = [];
  let cacheInvalidations = 0;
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
        DeviceEventEmitter: {
          emit: (event, payload) => emittedEvents.push({ event, payload }),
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
      return { DATABASE_NAME: "finance.db", sqliteDatabase: bridge.sqliteDatabase };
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
        invalidateExperiencePreferencesCache: () => {
          cacheInvalidations += 1;
        },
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
    "modules/monitor/utils/inspect-monitor-sql.ts",
    "modules/monitor/repositories/monitor.repository.ts",
    "modules/monitor/services/execute-monitor-query.service.ts",
    "modules/monitor/hooks/use-monitor.ts",
    "modules/monitor/screens/sqlite-monitor-screen.tsx",
  ]) {
    delete require.cache[path.join(srcRoot, rel)];
  }

  return {
    bridge,
    runner,
    emittedEvents,
    getCacheInvalidations: () => cacheInvalidations,
    inspectMod: require(path.join(
      srcRoot,
      "modules/monitor/utils/inspect-monitor-sql.ts",
    )),
    repo: require(path.join(
      srcRoot,
      "modules/monitor/repositories/monitor.repository.ts",
    )),
    service: require(path.join(
      srcRoot,
      "modules/monitor/services/execute-monitor-query.service.ts",
    )),
    screenMod: require(path.join(
      srcRoot,
      "modules/monitor/screens/sqlite-monitor-screen.tsx",
    )),
  };
}

test("MON-F02: classifies and executes CTEs, leading comments, VALUES, EXPLAIN, read-only PRAGMAs, and single-statement Database Info preset", () => {
  const db = createSeededDb();
  const { service, bridge, emittedEvents, getCacheInvalidations } =
    setupMonitorHarness(db);

  // 1. Single-statement Database Info preset returns all 3 columns
  const dbInfo = service.executeMonitorQuery(
    "SELECT (SELECT page_count FROM pragma_page_count) AS page_count, (SELECT page_size FROM pragma_page_size) AS page_size, (SELECT journal_mode FROM pragma_journal_mode) AS journal_mode;",
  );
  assert.deepEqual(dbInfo.columns, ["page_count", "page_size", "journal_mode"]);
  assert.equal(dbInfo.rowCount, 1);
  assert.equal(dbInfo.isWrite, false);
  assert.ok(typeof dbInfo.rows[0].page_size === "number" && dbInfo.rows[0].page_size > 0);

  // 2. WITH CTE returns real rows (not stale changes/lastInsertRowId)
  const cteRes = service.executeMonitorQuery(
    "WITH cte AS (SELECT id, name FROM accounts ORDER BY id ASC) SELECT * FROM cte;",
  );
  assert.deepEqual(cteRes.columns, ["id", "name"]);
  assert.equal(cteRes.rowCount, 2);
  assert.equal(cteRes.rows[0].id, "acc_bank");
  assert.equal(cteRes.rows[1].id, "acc_cash");
  assert.equal(cteRes.isWrite, false);

  // 3. Leading line & block comments + parenthesized SELECT + semicolon in string literal
  const lineCommentRes = service.executeMonitorQuery(
    "-- inspect cash\nSELECT id FROM accounts WHERE id = 'acc_cash' AND name != 'a; DELETE FROM accounts;'; -- trailing",
  );
  assert.deepEqual(lineCommentRes.columns, ["id"]);
  assert.equal(lineCommentRes.rowCount, 1);
  assert.equal(lineCommentRes.rows[0].id, "acc_cash");

  const blockCommentRes = service.executeMonitorQuery(
    "/* block comment */ SELECT id, name FROM accounts WHERE id = 'acc_bank';",
  );
  assert.deepEqual(blockCommentRes.columns, ["id", "name"]);
  assert.equal(blockCommentRes.rowCount, 1);

  // 4. VALUES and EXPLAIN QUERY PLAN
  const valuesRes = service.executeMonitorQuery("VALUES (1, 'ok'), (2, 'ready');");
  assert.equal(valuesRes.rowCount, 2);
  assert.equal(valuesRes.isWrite, false);

  const explainRes = service.executeMonitorQuery(
    "EXPLAIN QUERY PLAN SELECT * FROM accounts WHERE id = 'acc_cash';",
  );
  assert.ok(explainRes.rowCount >= 1);
  assert.equal(explainRes.isWrite, false);

  // 5. Read-only PRAGMAs work cleanly
  const fkRead = service.executeMonitorQuery("PRAGMA foreign_keys;");
  assert.deepEqual(fkRead.columns, ["foreign_keys"]);
  assert.equal(fkRead.rows[0].foreign_keys, 1);

  const tableInfo = service.executeMonitorQuery("PRAGMA table_info('accounts');");
  assert.ok(tableInfo.rows.some((r) => r.name === "opening_balance_minor_units"));

  // None of the read queries emitted mutation events or invalidated caches
  assert.equal(emittedEvents.length, 0);
  assert.equal(getCacheInvalidations(), 0);
  assert.ok(bridge.log.every((entry) => entry.op === "getAllSync"));
});

test("MON-F02: blocks multi-statement SQL, connection-mutating PRAGMAs, and transaction/attach control without touching live DB", () => {
  const db = createSeededDb();
  const { service, bridge } = setupMonitorHarness(db);
  bridge.log.length = 0;

  const blockedStatements = [
    "PRAGMA page_count; PRAGMA page_size;",
    "SELECT 1; DELETE FROM accounts;",
    "PRAGMA foreign_keys = OFF;",
    "PRAGMA main.foreign_keys = 0;",
    "PRAGMA foreign_keys(0);",
    "PRAGMA journal_mode = DELETE;",
    "PRAGMA busy_timeout = 0;",
    "PRAGMA writable_schema = ON;",
    "PRAGMA wal_checkpoint(TRUNCATE);",
    "PRAGMA optimize;",
    "BEGIN TRANSACTION;",
    "COMMIT;",
    "ROLLBACK;",
    "ATTACH DATABASE ':memory:' AS extra;",
    "VACUUM;",
  ];

  for (const sql of blockedStatements) {
    assert.throws(
      () => service.executeMonitorQuery(sql, { allowWrites: true }),
      /not supported|blocked|not allowed/i,
      `Expected statement to be blocked even with allowWrites=true: ${sql}`,
    );
  }

  assert.equal(bridge.log.length, 0, "Blocked statements must run 0 SQLite queries");
  assert.equal(
    db.prepare("PRAGMA foreign_keys;").get().foreign_keys,
    1,
    "Live connection foreign_keys must remain ON (1)",
  );
});

test("MON-F02: blocks writes by default, supports RETURNING and post-write cache/event invalidation when confirmed", () => {
  const db = createSeededDb();
  const { service, emittedEvents, getCacheInvalidations } =
    setupMonitorHarness(db);
  const balancesBefore = getBalances(db);
  assert.deepEqual(balancesBefore, { acc_bank: 80000, acc_cash: 81000 });

  // Blocked in default read-only mode
  for (const sql of [
    "UPDATE accounts SET opening_balance_minor_units = 0 WHERE id = 'acc_cash';",
    "DELETE FROM transactions WHERE id = 'tx_exp';",
    "WITH target AS (SELECT id FROM accounts WHERE id = 'acc_cash') UPDATE accounts SET opening_balance_minor_units = 0 WHERE id IN (SELECT id FROM target);",
    "INSERT INTO labels (id, name, created_at, updated_at) VALUES ('lbl_1', 'Test', 1765000000000, 1765000000000) RETURNING id, name;",
  ]) {
    assert.throws(
      () => service.executeMonitorQuery(sql),
      /read-only mode/i,
      `Must block write in default read-only mode: ${sql}`,
    );
  }

  assert.deepEqual(getBalances(db), balancesBefore);
  assert.equal(emittedEvents.length, 0);
  assert.equal(getCacheInvalidations(), 0);

  // Confirmed write with RETURNING preserves returned rows and invalidates caches/listeners
  const insertRet = service.executeMonitorQuery(
    "INSERT INTO labels (id, name, created_at, updated_at) VALUES ('lbl_1', 'AuditTag', 1765000000000, 1765000000000) RETURNING id, name;",
    { allowWrites: true },
  );
  assert.equal(insertRet.isWrite, true);
  assert.deepEqual(insertRet.columns, ["id", "name"]);
  assert.equal(insertRet.rowCount, 1);
  assert.deepEqual({ ...insertRet.rows[0] }, { id: "lbl_1", name: "AuditTag" });
  assert.equal(getCacheInvalidations(), 1);
  assert.deepEqual(emittedEvents[0], {
    event: "FINANCE_APP_TRANSACTION_MUTATED",
    payload: { sourceId: "sqlite-monitor" },
  });

  // Confirmed non-returning UPDATE reports changes and invalidates again
  const updateRes = service.executeMonitorQuery(
    "UPDATE labels SET name = 'AuditTag2' WHERE id = 'lbl_1';",
    { allowWrites: true },
  );
  assert.equal(updateRes.isWrite, true);
  assert.deepEqual(updateRes.columns, ["changes", "lastInsertRowId"]);
  assert.equal(updateRes.rowCount, 1);
  assert.equal(getCacheInvalidations(), 2);
  assert.equal(emittedEvents.length, 2);
});

test("MON-F02: SqliteMonitorScreen defaults to read-only, prompts ConfirmModal for confirmed writes, and runs single-statement Database Info preset", () => {
  const db = createSeededDb();
  const { screenMod, runner, emittedEvents, getCacheInvalidations } =
    setupMonitorHarness(db);

  // Mount and switch to SQL Console tab
  let tree = runner.render(screenMod.SqliteMonitorScreen, {});
  const consoleTab = collectNodes(tree).find(
    (n) => n.type === "Pressable" && n.props.accessibilityLabel === "SQL Console",
  );
  assert.ok(consoleTab, "SQL Console tab must exist");
  consoleTab.props.onPress();
  tree = runner.render(screenMod.SqliteMonitorScreen, {});

  // 1. Tap Database Info preset -> single-statement SELECT succeeds with page_count, page_size, journal_mode
  const dbInfoPreset = collectNodes(tree).find(
    (n) =>
      n.type === "Pressable" &&
      n.props.accessibilityLabel === "Run preset Database Info",
  );
  assert.ok(dbInfoPreset, "Database Info preset must exist");
  dbInfoPreset.props.onPress();
  tree = runner.render(screenMod.SqliteMonitorScreen, {});
  const renderedTexts = collectNodes(tree)
    .filter((n) => n.type === "Text")
    .map((n) => (Array.isArray(n.props.children) ? n.props.children.join("") : String(n.props.children)));
  assert.ok(renderedTexts.includes("page_count"), "Database Info preset must display page_count column");
  assert.ok(renderedTexts.includes("page_size"), "Database Info preset must display page_size column");
  assert.ok(renderedTexts.includes("journal_mode"), "Database Info preset must display journal_mode column");

  // 2. Enter write SQL with Allow write queries OFF -> blocked with error modal, ConfirmModal stays closed
  const sqlInput = collectNodes(tree).find((n) => n.type === "TextInput");
  const writeSql = "UPDATE accounts SET opening_balance_minor_units = 0 WHERE id = 'acc_cash';";
  sqlInput.props.onChangeText(writeSql);
  tree = runner.render(screenMod.SqliteMonitorScreen, {});

  const runBtn = collectNodes(tree).find(
    (n) => n.type === "Pressable" && n.props.accessibilityLabel === "Execute query",
  );
  runBtn.props.onPress();
  tree = runner.render(screenMod.SqliteMonitorScreen, {});

  const confirmClosed = collectNodes(tree).find((n) => n.type === "ConfirmModal");
  const errorModal = collectNodes(tree).find((n) => n.type === "NotificationModal");
  assert.equal(confirmClosed.props.visible, false);
  assert.equal(errorModal.props.visible, true);
  assert.match(errorModal.props.message, /read-only mode/i);
  assert.equal(getBalances(db).acc_cash, 81000);

  // 3. Toggle Allow write queries ON -> Run Query opens ConfirmModal (does NOT execute yet)
  const writeSwitch = collectNodes(tree).find(
    (n) => n.type === "ThemedSwitch" && n.props.accessibilityLabel === "Allow write queries",
  );
  assert.equal(writeSwitch.props.value, false);
  writeSwitch.props.onValueChange(true);
  tree = runner.render(screenMod.SqliteMonitorScreen, {});

  const runBtn2 = collectNodes(tree).find(
    (n) => n.type === "Pressable" && n.props.accessibilityLabel === "Execute query",
  );
  runBtn2.props.onPress();
  tree = runner.render(screenMod.SqliteMonitorScreen, {});

  const confirmOpen = collectNodes(tree).find((n) => n.type === "ConfirmModal");
  assert.equal(confirmOpen.props.visible, true);
  assert.equal(getBalances(db).acc_cash, 81000, "Must not execute before confirmation");

  // Cancel leaves DB untouched
  confirmOpen.props.onCancel();
  tree = runner.render(screenMod.SqliteMonitorScreen, {});
  assert.equal(
    collectNodes(tree).find((n) => n.type === "ConfirmModal").props.visible,
    false,
  );
  assert.equal(getBalances(db).acc_cash, 81000);

  // Re-trigger and confirm -> executes write, invalidates cache, emits mutation event
  collectNodes(tree)
    .find((n) => n.type === "Pressable" && n.props.accessibilityLabel === "Execute query")
    .props.onPress();
  tree = runner.render(screenMod.SqliteMonitorScreen, {});
  collectNodes(tree)
    .find((n) => n.type === "ConfirmModal")
    .props.onConfirm();
  tree = runner.render(screenMod.SqliteMonitorScreen, {});

  assert.equal(getBalances(db).acc_cash, -19000);
  assert.equal(getCacheInvalidations(), 1);
  assert.equal(emittedEvents.length, 1);
});
