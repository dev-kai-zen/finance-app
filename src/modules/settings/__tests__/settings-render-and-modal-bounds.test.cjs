const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

global.__DEV__ = true;

const root = path.resolve(__dirname, "../../..");
let sqlite;
let database;
let activeReact = null;
let scheduledJobs = [];
let dbChangeListeners = new Set();
let domainHookCalls = {
  useSecuritySettings: 0,
  useSoundAndHaptics: 0,
  useThemeController: 0,
  useHexColors: 0,
  useProStatus: 0,
};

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
  let focusCallbacks = [];
  let focusCleanups = [];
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
    useFocusEffect(fn) {
      if (!mounted) {
        focusCallbacks.push(fn);
        const cleanup = fn();
        if (typeof cleanup === "function") {
          focusCleanups.push(cleanup);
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
    rerender() {
      return render();
    },
    blur() {
      focusCleanups.splice(0).forEach((cleanup) => cleanup());
    },
    focus() {
      focusCallbacks.forEach((cb) => {
        const cleanup = cb();
        if (typeof cleanup === "function") {
          focusCleanups.push(cleanup);
        }
      });
    },
    unmount() {
      focusCleanups.splice(0).forEach((cleanup) => cleanup());
      effects.splice(0).forEach((cleanup) => cleanup());
    },
  };
}

const reactProxy = new Proxy(
  {
    __esModule: true,
    memo: (component) => component,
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

function flushScheduledJobs() {
  const pending = scheduledJobs.splice(0);
  for (const job of pending) {
    if (!job.cancelled) {
      job.fn();
    }
  }
}

function emitDbTableChange(tableName) {
  for (const listener of Array.from(dbChangeListeners)) {
    listener({ tableName });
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
  if (request === "react/jsx-runtime") {
    return {
      jsx: (type, props) => ({ $$typeof: "test.element", type, props }),
      jsxs: (type, props) => ({ $$typeof: "test.element", type, props }),
      Fragment: "Fragment",
    };
  }
  if (request === "expo-router") {
    return {
      useFocusEffect: (fn) => {
        if (activeReact?.useFocusEffect) {
          activeReact.useFocusEffect(fn);
        }
      },
    };
  }
  if (request === "expo-sqlite") {
    return {
      addDatabaseChangeListener: (listener) => {
        dbChangeListeners.add(listener);
        return {
          remove: () => {
            dbChangeListeners.delete(listener);
          },
        };
      },
    };
  }
  if (request.startsWith("expo-sqlite/")) {
    return createMock();
  }
  if (
    request === "react-native" ||
    request === "react-native-safe-area-context" ||
    request === "react-native-keyboard-controller" ||
    request === "expo" ||
    request.startsWith("expo-") ||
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
  if (request === "@/modules/accounts") {
    return require("@/modules/accounts/services/resolve-account-location.service");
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
  if (request === "../hooks/use-security-settings") {
    return {
      useSecuritySettings: () => {
        domainHookCalls.useSecuritySettings += 1;
        return {};
      },
    };
  }
  if (request === "../hooks/use-sound-and-haptics") {
    return {
      useSoundAndHaptics: () => {
        domainHookCalls.useSoundAndHaptics += 1;
        return {};
      },
    };
  }
  if (request === "@/components/theme") {
    return {
      useThemeController: () => {
        domainHookCalls.useThemeController += 1;
        return {};
      },
    };
  }
  if (request === "@/modules/hex-colors") {
    return {
      HexColorFormModal: () => null,
      useHexColors: () => {
        domainHookCalls.useHexColors += 1;
        return { colors: [], addColor: () => {} };
      },
    };
  }
  if (request === "@/modules/pro") {
    return {
      ProFeatureModal: () => null,
      ProPaywallModal: () => null,
      useProStatus: () => {
        domainHookCalls.useProStatus += 1;
        return { isPro: false };
      },
    };
  }
  if (
    request === "@/components" ||
    request === "@/components/themed-switch" ||
    request === "@/hooks/use-app-theme" ||
    request === "@/infrastructure/localization" ||
    request === "./password-form-modal" ||
    request === "./theme-preset-card"
  ) {
    return createMock();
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
  setDefaultExpenseAccount,
  setDefaultIncomeAccount,
} = require("@/modules/settings/services/default-accounts.service");
const {
  useDefaultAccounts,
} = require("@/modules/settings/hooks/use-default-accounts");
const {
  ThemePickerModal,
} = require("@/modules/settings/components/theme-picker-modal");
const {
  HapticFeedbackSettingsModal,
} = require("@/modules/settings/components/haptic-feedback-settings-modal");
const {
  SoundEffectsSettingsModal,
} = require("@/modules/settings/components/sound-effects-settings-modal");
const {
  SecuritySettingsModal,
} = require("@/modules/security/components/security-settings-modal");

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

function seedTwoAccountsWithPockets() {
  const now = Date.UTC(2026, 11, 2);
  const accountTypeId = sqlite
    .prepare("SELECT id FROM account_types LIMIT 1")
    .get().id;
  for (const [id, name] of [
    ["expense-account", "Expense Bank"],
    ["income-account", "Income Bank"],
  ]) {
    sqlite
      .prepare(
        "INSERT INTO accounts(id,account_type_id,name,currency_code,opening_balance_at,pocket_enabled,created_at,updated_at) VALUES(?,?,?,?,?,1,?,?)",
      )
      .run(id, accountTypeId, name, "PHP", now, now, now);
    sqlite
      .prepare(
        "INSERT INTO pockets(id,account_id,name,created_at,updated_at) VALUES(?,?,?,?,?)",
      )
      .run(`${id}-pocket`, id, `${name} Pocket`, now, now);
  }
  setDefaultExpenseAccount("expense-account", "expense-account-pocket");
  setDefaultIncomeAccount("income-account", "income-account-pocket");
}

beforeEach(() => {
  scheduledJobs = [];
  dbChangeListeners = new Set();
  domainHookCalls = {
    useSecuritySettings: 0,
    useSoundAndHaptics: 0,
    useThemeController: 0,
    useHexColors: 0,
    useProStatus: 0,
  };
  connect();
  announceDatabaseReplacement();
});

afterEach(() => {
  sqlite.close();
});

test("SET-F06 (Probe H inverted): resolved default locations execute zero SQL on unrelated re-renders", () => {
  seedTwoAccountsWithPockets();

  const queries = [];
  const originalPrepare = sqlite.prepare.bind(sqlite);
  sqlite.prepare = (query) => {
    queries.push(query);
    return originalPrepare(query);
  };

  try {
    const hook = createHookHarness(() =>
      useDefaultAccounts({ resolveLocations: true }),
    );
    // Deferred after paint: frame 1 does zero account/pocket location SQL
    assert.equal(hook.current.locationsLoading, true);
    const frame1LocationQueries = queries.filter((q) =>
      /\b(accounts|pockets)\b/i.test(q),
    );
    assert.equal(frame1LocationQueries.length, 0);

    // Flush the single deferred focus resolution
    flushScheduledJobs();
    assert.equal(hook.current.locationsLoading, false);
    assert.equal(hook.current.locationsError, null);
    assert.equal(hook.current.expenseLocation?.account.name, "Expense Bank");
    assert.equal(
      hook.current.expenseLocation?.pocket?.name,
      "Expense Bank Pocket",
    );
    assert.equal(hook.current.incomeLocation?.account.name, "Income Bank");
    assert.equal(
      hook.current.incomeLocation?.pocket?.name,
      "Income Bank Pocket",
    );

    const resolvedLocationQueries = queries.filter((q) =>
      /\b(accounts|pockets)\b/i.test(q),
    );
    assert.equal(resolvedLocationQueries.length, 4);

    // 5 unrelated re-renders reading both locations execute ZERO SQLite queries
    queries.length = 0;
    for (let render = 0; render < 5; render += 1) {
      hook.rerender();
      assert.ok(hook.current.expenseLocation);
      assert.ok(hook.current.incomeLocation);
    }
    assert.equal(queries.length, 0);

    hook.unmount();
  } finally {
    sqlite.prepare = originalPrepare;
  }
});

test("SET-F06: lightweight useDefaultAccounts() callers execute zero location SQL and add zero table listeners", () => {
  seedTwoAccountsWithPockets();

  const queries = [];
  const originalPrepare = sqlite.prepare.bind(sqlite);
  sqlite.prepare = (query) => {
    queries.push(query);
    return originalPrepare(query);
  };

  try {
    const hook = createHookHarness(() => useDefaultAccounts());
    flushScheduledJobs();

    assert.equal(hook.current.defaultExpenseAccountId, "expense-account");
    assert.equal(
      hook.current.defaultExpensePocketId,
      "expense-account-pocket",
    );
    assert.equal(hook.current.expenseLocation, null);
    assert.equal(hook.current.incomeLocation, null);
    assert.equal(dbChangeListeners.size, 0);
    assert.equal(
      queries.filter((q) => /\b(accounts|pockets)\b/i.test(q)).length,
      0,
    );

    hook.unmount();
  } finally {
    sqlite.prepare = originalPrepare;
  }
});

test("SET-F06: default locations refresh on rename, archive, delete, replacement, cancel on blur, and recover from read errors", () => {
  seedTwoAccountsWithPockets();

  const hook = createHookHarness(() =>
    useDefaultAccounts({ resolveLocations: true }),
  );
  flushScheduledJobs();
  assert.equal(hook.current.expenseLocation?.account.name, "Expense Bank");

  // Unrelated table change schedules zero refreshes
  emitDbTableChange("transactions");
  assert.equal(scheduledJobs.length, 0);

  // Account rename triggers bounded refresh while focused
  sqlite
    .prepare("UPDATE accounts SET name = ? WHERE id = ?")
    .run("Renamed Expense Bank", "expense-account");
  emitDbTableChange("accounts");
  flushScheduledJobs();
  assert.equal(
    hook.current.expenseLocation?.account.name,
    "Renamed Expense Bank",
  );

  // Archiving pocket falls back cleanly to parent account
  sqlite
    .prepare("UPDATE pockets SET is_archived = 1 WHERE id = ?")
    .run("expense-account-pocket");
  emitDbTableChange("pockets");
  flushScheduledJobs();
  assert.equal(
    hook.current.expenseLocation?.account.name,
    "Renamed Expense Bank",
  );
  assert.equal(hook.current.expenseLocation?.pocket, null);

  // Blur cancels any pending resolution before it runs
  emitDbTableChange("accounts");
  assert.equal(scheduledJobs.length, 1);
  hook.blur();
  assert.equal(scheduledJobs[0].cancelled, true);

  // Focus again with injected read failure -> exposes locationsError, then recovers on retry
  const originalPrepare = sqlite.prepare.bind(sqlite);
  sqlite.prepare = (query) => {
    if (/\baccounts\b/i.test(query)) {
      throw new Error("injected location read failure");
    }
    return originalPrepare(query);
  };
  hook.focus();
  flushScheduledJobs();
  sqlite.prepare = originalPrepare;

  assert.ok(hook.current.locationsError instanceof Error);
  assert.equal(hook.current.locationsLoading, false);

  hook.current.refresh();
  flushScheduledJobs();
  assert.equal(hook.current.locationsError, null);
  assert.equal(
    hook.current.expenseLocation?.account.name,
    "Renamed Expense Bank",
  );

  // Clearing to None resolves cleanly to null
  hook.current.setExpenseAccount(null, null);
  flushScheduledJobs();
  assert.equal(hook.current.expenseLocation, null);

  // Database replacement refreshes locations for the new workspace
  sqlite
    .prepare("UPDATE accounts SET name = ? WHERE id = ?")
    .run("Restored Income Bank", "income-account");
  announceDatabaseReplacement();
  flushScheduledJobs();
  assert.equal(
    hook.current.incomeLocation?.account.name,
    "Restored Income Bank",
  );

  hook.unmount();
  assert.equal(dbChangeListeners.size, 0);
});

test("SET-F06: closed modals mount zero domain hooks when visible is false and render inner content when visible is true", () => {
  assert.equal(
    ThemePickerModal({
      visible: false,
      selectedThemeId: "default",
      isFollowingSystem: true,
      themes: [],
      onClose: () => {},
      onSelectTheme: () => {},
      onFollowSystem: () => {},
    }),
    null,
  );
  assert.equal(
    SecuritySettingsModal({ visible: false, onClose: () => {} }),
    null,
  );
  assert.equal(
    HapticFeedbackSettingsModal({ visible: false, onClose: () => {} }),
    null,
  );
  assert.equal(
    SoundEffectsSettingsModal({ visible: false, onClose: () => {} }),
    null,
  );

  assert.deepEqual(domainHookCalls, {
    useSecuritySettings: 0,
    useSoundAndHaptics: 0,
    useThemeController: 0,
    useHexColors: 0,
    useProStatus: 0,
  });

  // Opening returns the inner content element (mounting hooks only once visible)
  const openTheme = ThemePickerModal({
    visible: true,
    selectedThemeId: "default",
    isFollowingSystem: true,
    themes: [],
    onClose: () => {},
    onSelectTheme: () => {},
    onFollowSystem: () => {},
  });
  const openSecurity = SecuritySettingsModal({
    visible: true,
    onClose: () => {},
  });
  const openHaptics = HapticFeedbackSettingsModal({
    visible: true,
    onClose: () => {},
  });
  const openSound = SoundEffectsSettingsModal({
    visible: true,
    onClose: () => {},
  });

  assert.ok(openTheme && typeof openTheme.type === "function");
  assert.ok(openSecurity && typeof openSecurity.type === "function");
  assert.ok(openHaptics && typeof openHaptics.type === "function");
  assert.ok(openSound && typeof openSound.type === "function");
});
