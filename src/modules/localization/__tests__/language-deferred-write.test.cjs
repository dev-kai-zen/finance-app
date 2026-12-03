const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

global.__DEV__ = true;

let rafQueue = [];
global.requestAnimationFrame = (fn) => {
  const id = rafQueue.length + 1;
  rafQueue.push({ id, fn, cancelled: false });
  return id;
};
global.cancelAnimationFrame = (id) => {
  const entry = rafQueue.find((item) => item.id === id);
  if (entry) entry.cancelled = true;
};

function flushAnimationFrames() {
  while (rafQueue.length > 0) {
    const batch = rafQueue.splice(0);
    for (const item of batch) {
      if (!item.cancelled) item.fn();
    }
  }
}

const root = path.resolve(__dirname, "../../..");
let sqlite;
let database;
let queryLog = [];
let syncCalls = [];
let syncQueueError = null;
let hapticCount = 0;
let keyboardDismissCount = 0;
let announcedMessages = [];
let scheduledJobs = [];
let activeReact = null;
let currentDeviceLanguageCode = "en";
let currentProviderState = {
  preference: "en",
  locale: "en",
  setPreferenceCalls: [],
};

const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

function createElement(type, props, ...children) {
  return {
    type,
    props: {
      ...(props || {}),
      children:
        children.length === 0
          ? props?.children
          : children.length === 1
            ? children[0]
            : children,
    },
  };
}

function createScreenHarness(Component, componentProps = {}) {
  let states = [];
  let refs = [];
  let memos = [];
  let callbacks = [];
  let effects = [];
  let mounted = false;
  let unmounted = false;
  let setStateAfterUnmountCount = 0;
  let stateIndex = 0;
  let refIndex = 0;
  let memoIndex = 0;
  let callbackIndex = 0;
  let currentTree = null;

  const depsChanged = (prev, next) => {
    if (!prev || !next || prev.length !== next.length) return true;
    for (let i = 0; i < prev.length; i += 1) {
      if (!Object.is(prev[i], next[i])) return true;
    }
    return false;
  };

  const reactShim = {
    createElement,
    Fragment: Symbol.for("react.fragment"),
    useState(initial) {
      const idx = stateIndex++;
      if (!mounted) {
        states[idx] = typeof initial === "function" ? initial() : initial;
      }
      const setState = (next) => {
        if (unmounted) {
          setStateAfterUnmountCount += 1;
          return;
        }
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
    useMemo(factory, deps) {
      const idx = memoIndex++;
      if (!mounted || depsChanged(memos[idx]?.deps, deps)) {
        memos[idx] = { deps, value: factory() };
      }
      return memos[idx].value;
    },
    useCallback(fn, deps) {
      const idx = callbackIndex++;
      if (!mounted || depsChanged(callbacks[idx]?.deps, deps)) {
        callbacks[idx] = { deps, value: fn };
      }
      return callbacks[idx].value;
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
    memoIndex = 0;
    callbackIndex = 0;
    activeReact = reactShim;
    currentTree = Component(componentProps);
    mounted = true;
    return currentTree;
  }

  render();

  function walkTree(node, visitor) {
    if (!node) return;
    if (Array.isArray(node)) {
      for (const child of node) {
        walkTree(child, visitor);
      }
      return;
    }
    if (typeof node !== "object") return;
    visitor(node);
    const props = node.props;
    if (!props) return;
    const branches = [
      props.children,
      props.ListHeaderComponent,
      props.ListFooterComponent,
      props.ListEmptyComponent,
      props.footer,
    ];
    for (const branch of branches) {
      walkTree(branch, visitor);
    }
  }

  function findAll(predicate) {
    const matches = [];
    walkTree(currentTree, (node) => {
      if (predicate(node)) matches.push(node);
    });
    return matches;
  }

  function findFlatList(node) {
    if (!node || typeof node !== "object") return null;
    if (node.type === "FlatList") return node;
    const children = node.props?.children;
    if (Array.isArray(children)) {
      for (const child of children) {
        const found = findFlatList(child);
        if (found) return found;
      }
    } else if (children && typeof children === "object") {
      return findFlatList(children);
    }
    return null;
  }

  function getRows() {
    const flatList = findFlatList(currentTree);
    assert.ok(flatList, "Expected FlatList in LanguageScreen tree");
    return flatList.props.data.map((item) => {
      const element = flatList.props.renderItem({ item });
      return {
        key: item.key,
        props: element.props,
      };
    });
  }

  return {
    render,
    findAll,
    findOne(predicate) {
      return findAll(predicate)[0] ?? null;
    },
    getRows,
    getRow(key) {
      const row = getRows().find((entry) => entry.key === key);
      assert.ok(row, `Expected row for key "${key}"`);
      return row;
    },
    get setStateAfterUnmountCount() {
      return setStateAfterUnmountCount;
    },
    unmount() {
      unmounted = true;
      effects.splice(0).forEach((cleanup) => cleanup());
    },
  };
}

const reactProxy = new Proxy(
  {},
  {
    get(_target, prop) {
      if (prop === "__esModule") return true;
      if (prop === "default") return reactProxy;
      if (prop === "createElement") return createElement;
      if (prop === "Fragment") return Symbol.for("react.fragment");
      if (!activeReact) {
        throw new Error(`React hook ${String(prop)} called outside harness`);
      }
      return activeReact[prop];
    },
  },
);

function flushScheduledJobs({ ignoreCancelled = false } = {}) {
  const pending = scheduledJobs.splice(0);
  for (const job of pending) {
    if (ignoreCancelled || !job.cancelled) {
      job.fn();
    }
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

const jsxRuntimeShim = {
  jsx: (type, props) => createElement(type, props),
  jsxs: (type, props) => createElement(type, props),
  Fragment: Symbol.for("react.fragment"),
};

const rnShim = {
  AccessibilityInfo: {
    announceForAccessibility: (message) => {
      announcedMessages.push(message);
    },
  },
  ActivityIndicator: "ActivityIndicator",
  FlatList: "FlatList",
  Keyboard: {
    dismiss: () => {
      keyboardDismissCount += 1;
    },
  },
  Pressable: "Pressable",
  Text: "Text",
  TextInput: "TextInput",
  View: "View",
  StyleSheet: {
    create: (styles) => styles,
    hairlineWidth: 1,
  },
  useWindowDimensions: () => ({ width: 390, height: 844 }),
};

const iconShim = new Proxy(
  {},
  {
    get: (_target, prop) => String(prop),
  },
);

Module._load = function (request, parent, ...rest) {
  if (request === "react") return reactProxy;
  if (request === "react/jsx-runtime") return jsxRuntimeShim;
  if (request === "react-native") return rnShim;
  if (request === "expo-sqlite") return {};
  if (request === "expo-localization") {
    return {
      useLocales: () =>
        currentDeviceLanguageCode
          ? [{ languageCode: currentDeviceLanguageCode }]
          : [],
    };
  }
  if (request === "lucide-react-native") return iconShim;
  if (request === "react-native-safe-area-context") {
    return {
      useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
    };
  }
  if (request === "@/components") {
    return {
      AmountCalculatorField: "AmountCalculatorField",
      AmountCalculatorModal: "AmountCalculatorModal",
      InfoModal: "InfoModal",
      ModalScreenHeader: "ModalScreenHeader",
      ThemedSwitch: "ThemedSwitch",
    };
  }
  if (request === "@/utils/currency") {
    return { CURRENCY_SYMBOLS: {} };
  }
  if (request === "@/modules/currencies") {
    return { CURRENCY_NAMES: {}, SUPPORTED_CURRENCY_CODES: [] };
  }
  if (request === "@/modules/onboarding/components/onboarding-option-card") {
    return { OnboardingOptionCard: "OnboardingOptionCard" };
  }
  if (request === "@/modules/onboarding/components/onboarding-step-shell") {
    return { OnboardingStepShell: "OnboardingStepShell" };
  }
  if (request === "@/hooks/use-app-theme") {
    const theme = {
      colors: {
        background: "#fff",
        surface: "#fff",
        surfaceElevated: "#f5f5f5",
        border: "#ddd",
        borderStrong: "#bbb",
        primary: "#007aff",
        onPrimary: "#fff",
        danger: "#ff3b30",
        info: "#007aff",
        textPrimary: "#111",
        textSecondary: "#444",
        textMuted: "#666",
      },
      spacing: { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxxl: 48 },
      borderRadius: { medium: 8, large: 12, round: 999 },
      typography: {
        fontSize: { xs: 12, sm: 14, base: 16 },
        fontWeight: { medium: "500", semibold: "600", bold: "700" },
        lineHeight: { sm: 18 },
      },
    };
    return {
      useAppTheme: () => theme,
      useThemeStyles: (factory) => factory(theme),
    };
  }
  if (request === "@/modules/settings") {
    return {
      triggerHaptic: () => {
        hapticCount += 1;
      },
    };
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
    return {
      queueDebouncedQuickSync: (keys) => {
        syncCalls.push(keys);
        if (syncQueueError) {
          throw syncQueueError;
        }
      },
    };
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
  if (request === "@/infrastructure/localization/localization-provider") {
    const constants = originalLoad.call(
      this,
      "@/infrastructure/localization/constants/localization.constants",
      parent,
      ...rest,
    );
    const service = originalLoad.call(
      this,
      "@/infrastructure/localization/services/language-preference.service",
      parent,
      ...rest,
    );
    return {
      useLocalization: () => ({
        activeLanguage: constants.getSupportedLanguage(
          currentProviderState.locale,
        ),
        locale: currentProviderState.locale,
        preference: currentProviderState.preference,
        setLanguagePreference: (next) => {
          service.setLanguagePreference(next);
          currentProviderState.preference = next;
          currentProviderState.locale = service.resolveSupportedLocale(
            next,
            currentDeviceLanguageCode,
          );
          currentProviderState.setPreferenceCalls.push(next);
        },
        t: (key, options) => {
          if (
            key === "language.systemDefaultDescription" &&
            options &&
            options.language !== undefined
          ) {
            const template =
              translations[currentProviderState.locale]?.language
                ?.systemDefaultDescription ?? key;
            return template.replace("%{language}", String(options.language));
          }
          return key;
        },
      }),
    };
  }
  if (request === "@/infrastructure/localization") {
    const constants = originalLoad.call(
      this,
      "@/infrastructure/localization/constants/localization.constants",
      parent,
      ...rest,
    );
    const filter = originalLoad.call(
      this,
      "@/infrastructure/localization/utils/filter-languages",
      parent,
      ...rest,
    );
    const service = originalLoad.call(
      this,
      "@/infrastructure/localization/services/language-preference.service",
      parent,
      ...rest,
    );
    const provider = Module._load.call(
      this,
      "@/infrastructure/localization/localization-provider",
      parent,
      ...rest,
    );
    const selectionHook = originalLoad.call(
      this,
      "@/infrastructure/localization/hooks/use-language-selection",
      parent,
      ...rest,
    );
    const backgroundService = originalLoad.call(
      this,
      "@/infrastructure/localization/services/background-localization.service",
      parent,
      ...rest,
    );
    return {
      ...constants,
      ...filter,
      ...service,
      ...provider,
      ...selectionHook,
      ...backgroundService,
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
const {
  getLanguagePreference,
  setLanguagePreference,
  subscribeToLanguagePreference,
} = require("@/infrastructure/localization/services/language-preference.service");
const {
  cancelAllPendingPreferenceWrites,
} = require("@/utils/deferred-preference-write");
const {
  LanguageScreen,
} = require("@/modules/localization/screens/language-screen");
const {
  GuidedLanguageStep,
} = require("@/modules/onboarding/components/guided-onboarding-steps");
const { translations } = require("@/infrastructure/localization/translations");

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
      execSync: (query) => sqlite.exec(query),
      prepareSync(query) {
        return {
          executeSync(params) {
            queryLog.push(query);
            const args = Array.isArray(params) ? params : [];
            const statement = sqlite.prepare(query);
            if (
              /^\s*(select|pragma|with)\b/i.test(query) ||
              /\breturning\b/i.test(query)
            ) {
              const rows = statement.all(...args);
              return {
                getAllSync: () => rows,
                getFirstSync: () => rows[0] ?? null,
              };
            }
            const result = statement.run(...args);
            return {
              changes: Number(result.changes ?? 0),
              lastInsertRowId: Number(result.lastInsertRowid ?? 0),
            };
          },
          executeForRawResultSync(params) {
            queryLog.push(query);
            const args = Array.isArray(params) ? params : [];
            const rows = sqlite
              .prepare(aliasSelectColumns(query))
              .all(...args);
            return {
              getAllSync: () => rows.map((row) => Object.values(row)),
              getFirstSync: () => (rows[0] ? Object.values(rows[0]) : null),
            };
          },
          finalizeSync: () => {},
        };
      },
      withTransactionSync: (fn) => {
        sqlite.exec("BEGIN");
        try {
          fn();
          sqlite.exec("COMMIT");
        } catch (error) {
          sqlite.exec("ROLLBACK");
          throw error;
        }
      },
    },
    { schema },
  );

  for (const migration of migrations) {
    for (const statement of migration.sql) {
      const trimmed = statement.trim();
      if (trimmed) sqlite.exec(trimmed);
    }
  }
}

function countLanguageUpserts() {
  return queryLog.filter((q) => /^\s*insert\s+into\s+"settings"/i.test(q))
    .length;
}

function installLanguageWriteAbortTrigger() {
  sqlite.exec(`
    CREATE TRIGGER abort_language_insert
    BEFORE INSERT ON settings
    WHEN NEW.key = 'app_language_preference'
    BEGIN
      SELECT RAISE(ABORT, 'disk full');
    END;
    CREATE TRIGGER abort_language_update
    BEFORE UPDATE ON settings
    WHEN NEW.key = 'app_language_preference'
    BEGIN
      SELECT RAISE(ABORT, 'disk full');
    END;
  `);
}

function removeLanguageWriteAbortTrigger() {
  sqlite.exec(`
    DROP TRIGGER IF EXISTS abort_language_insert;
    DROP TRIGGER IF EXISTS abort_language_update;
  `);
}

function collectText(node) {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(collectText).join(" ").trim();
  }
  if (!node || typeof node !== "object") return "";
  return collectText(node.props?.children);
}

beforeEach(() => {
  cancelAllPendingPreferenceWrites();
  scheduledJobs = [];
  rafQueue = [];
  queryLog = [];
  syncCalls = [];
  syncQueueError = null;
  hapticCount = 0;
  keyboardDismissCount = 0;
  announcedMessages = [];
  currentDeviceLanguageCode = "en";
  currentProviderState = {
    preference: "en",
    locale: "en",
    setPreferenceCalls: [],
  };
  connect();
  setLanguagePreference("en");
  queryLog = [];
  syncCalls = [];
});

afterEach(() => {
  cancelAllPendingPreferenceWrites();
  scheduledJobs = [];
  rafQueue = [];
  if (sqlite) sqlite.close();
});

test("LOC-F01: database replacement (restore / Quick Sync apply) cancels and blocks queued language write", () => {
  const notified = [];
  const unsubscribe = subscribeToLanguagePreference((value) =>
    notified.push(value),
  );

  try {
    const screen = createScreenHarness(LanguageScreen);
    screen.getRow("es").props.onPress();

    assert.equal(scheduledJobs.length, 1);
    assert.equal(scheduledJobs[0].cancelled, false);

    // Unmount old screen, swap in replacement DB containing Filipino, announce replacement
    screen.unmount();
    sqlite.close();
    connect();
    setLanguagePreference("fil");
    queryLog = [];
    syncCalls = [];
    notified.length = 0;

    announceDatabaseReplacement();

    // Cancel handle must have been invoked synchronously on replacement
    assert.equal(scheduledJobs[0].cancelled, true);

    // Even if a runtime ignores cancellation and invokes the callback, generation check blocks it
    flushScheduledJobs({ ignoreCancelled: true });
    flushAnimationFrames();

    assert.equal(getLanguagePreference(), "fil");
    assert.equal(countLanguageUpserts(), 0);
    assert.equal(syncCalls.length, 0);
    assert.deepEqual(notified, []);
    assert.deepEqual(currentProviderState.setPreferenceCalls, []);
    assert.equal(screen.setStateAfterUnmountCount, 0);
  } finally {
    unsubscribe();
  }
});

test("LOC-F01: database replacement (Reset App Data) discards queued language write", () => {
  const notified = [];
  const unsubscribe = subscribeToLanguagePreference((value) =>
    notified.push(value),
  );

  try {
    const screen = createScreenHarness(LanguageScreen);
    screen.getRow("es").props.onPress();
    screen.unmount();

    // Simulate Reset wiping settings table
    sqlite.exec('DELETE FROM "settings";');
    queryLog = [];
    syncCalls = [];
    announceDatabaseReplacement();

    flushScheduledJobs({ ignoreCancelled: true });
    flushAnimationFrames();

    assert.equal(getLanguagePreference(), "system");
    assert.equal(countLanguageUpserts(), 0);
    assert.equal(syncCalls.length, 0);
    assert.deepEqual(notified, []);
    assert.equal(screen.setStateAfterUnmountCount, 0);
  } finally {
    unsubscribe();
  }
});

test("LOC-F01 / Q-SET01: ordinary same-workspace navigation preserves queued save without post-unmount state updates", () => {
  const notified = [];
  const unsubscribe = subscribeToLanguagePreference((value) =>
    notified.push(value),
  );

  try {
    const screen = createScreenHarness(LanguageScreen);
    screen.getRow("es").props.onPress();

    // User immediately taps Back in the same workspace (no replacement)
    screen.unmount();

    flushScheduledJobs();
    flushAnimationFrames();

    assert.equal(getLanguagePreference(), "es");
    assert.equal(countLanguageUpserts(), 1);
    assert.deepEqual(syncCalls, [["app_language_preference"]]);
    assert.deepEqual(notified, ["es"]);
    assert.deepEqual(currentProviderState.setPreferenceCalls, ["es"]);
    assert.equal(screen.setStateAfterUnmountCount, 0);
  } finally {
    unsubscribe();
  }
});

test("LOC-F01: unmounting after write commits but before pending-reset rAF skips post-unmount setState", () => {
  const screen = createScreenHarness(LanguageScreen);
  screen.getRow("es").props.onPress();

  // Execute the deferred write; onSettled is now queued on requestAnimationFrame
  flushScheduledJobs();
  assert.equal(getLanguagePreference(), "es");

  // Unmount before the pending cleanup frame runs
  screen.unmount();
  flushAnimationFrames();

  assert.equal(screen.setStateAfterUnmountCount, 0);
});

test("LOC-F01: same-render repeated taps on the same language execute only one upsert and one haptic", () => {
  const notified = [];
  const unsubscribe = subscribeToLanguagePreference((value) =>
    notified.push(value),
  );

  try {
    const screen = createScreenHarness(LanguageScreen);
    const spanishOnPress = screen.getRow("es").props.onPress;

    // Invoke the same pre-render handler closure twice
    spanishOnPress();
    spanishOnPress();

    assert.equal(hapticCount, 0);
    assert.equal(scheduledJobs.length, 1);

    flushScheduledJobs();
    flushAnimationFrames();

    assert.equal(hapticCount, 1);
    assert.equal(getLanguagePreference(), "es");
    assert.equal(countLanguageUpserts(), 1);
    assert.equal(syncCalls.length, 1);
    assert.deepEqual(notified, ["es"]);
  } finally {
    unsubscribe();
  }
});

test("LOC-F01: rapid different choices in the same render coalesce to the final choice", () => {
  const notified = [];
  const unsubscribe = subscribeToLanguagePreference((value) =>
    notified.push(value),
  );

  try {
    const screen = createScreenHarness(LanguageScreen);
    const spanishOnPress = screen.getRow("es").props.onPress;
    const filipinoOnPress = screen.getRow("fil").props.onPress;

    spanishOnPress();
    filipinoOnPress();

    assert.equal(scheduledJobs.length, 2);
    assert.equal(scheduledJobs[0].cancelled, true);
    assert.equal(scheduledJobs[1].cancelled, false);

    // Flushing rAF from the cancelled first write must NOT clear the second write's pending state
    flushAnimationFrames();
    assert.equal(screen.getRow("fil").props.disabled, true);

    flushScheduledJobs();
    flushAnimationFrames();

    assert.equal(getLanguagePreference(), "fil");
    assert.equal(countLanguageUpserts(), 1);
    assert.equal(syncCalls.length, 1);
    assert.deepEqual(notified, ["fil"]);
    assert.equal(screen.getRow("fil").props.disabled, false);
  } finally {
    unsubscribe();
  }
});

test("LOC-F01: tapping a new language then reverting to the current preference before paint cancels with zero writes", () => {
  const notified = [];
  const unsubscribe = subscribeToLanguagePreference((value) =>
    notified.push(value),
  );

  try {
    const screen = createScreenHarness(LanguageScreen);
    const spanishOnPress = screen.getRow("es").props.onPress;
    const englishOnPress = screen.getRow("en").props.onPress;

    spanishOnPress();
    assert.equal(scheduledJobs.length, 1);
    assert.equal(scheduledJobs[0].cancelled, false);

    englishOnPress();
    assert.equal(scheduledJobs[0].cancelled, true);

    flushScheduledJobs();
    flushAnimationFrames();

    assert.equal(getLanguagePreference(), "en");
    assert.equal(countLanguageUpserts(), 0);
    assert.equal(syncCalls.length, 0);
    assert.deepEqual(notified, []);
    assert.equal(screen.getRow("en").props.disabled, false);
  } finally {
    unsubscribe();
  }
});

test("LOC-F01: closing and reopening LanguageScreen before paint coalesces to the latest selection", () => {
  const notified = [];
  const unsubscribe = subscribeToLanguagePreference((value) =>
    notified.push(value),
  );

  try {
    const firstScreen = createScreenHarness(LanguageScreen);
    firstScreen.getRow("es").props.onPress();
    firstScreen.unmount();

    const secondScreen = createScreenHarness(LanguageScreen);
    secondScreen.getRow("fil").props.onPress();

    assert.equal(scheduledJobs.length, 2);
    assert.equal(scheduledJobs[0].cancelled, true);
    assert.equal(scheduledJobs[1].cancelled, false);

    flushScheduledJobs();
    flushAnimationFrames();

    assert.equal(getLanguagePreference(), "fil");
    assert.equal(countLanguageUpserts(), 1);
    assert.deepEqual(notified, ["fil"]);
    assert.equal(firstScreen.setStateAfterUnmountCount, 0);
    assert.equal(secondScreen.setStateAfterUnmountCount, 0);
  } finally {
    unsubscribe();
  }
});

test("LOC-F02: LanguageScreen write failure keeps prior selection, immediately unlocks controls, suppresses haptic, and retries cleanly", () => {
  const notified = [];
  const unsubscribe = subscribeToLanguagePreference((value) =>
    notified.push(value),
  );

  try {
    installLanguageWriteAbortTrigger();
    const screen = createScreenHarness(LanguageScreen);

    // Tap Filipino while SQLite trigger aborts writes
    screen.getRow("fil").props.onPress();
    assert.equal(hapticCount, 0);
    assert.equal(screen.getRow("fil").props.disabled, true);
    assert.equal(screen.getRow("fil").props.accessibilityState.checked, false);
    assert.equal(screen.getRow("fil").props.accessibilityState.busy, true);
    assert.equal(screen.getRow("en").props.accessibilityState.checked, true);

    // Execute deferred write — trigger aborts
    flushScheduledJobs();

    // Immediately after onError (before rAF settles), pending must already be cleared and controls unlocked
    assert.equal(getLanguagePreference(), "en");
    assert.equal(currentProviderState.preference, "en");
    assert.equal(hapticCount, 0);
    assert.deepEqual(notified, []);
    assert.equal(screen.getRow("fil").props.disabled, false);
    assert.equal(screen.getRow("en").props.disabled, false);
    assert.equal(screen.getRow("fil").props.accessibilityState.checked, false);
    assert.equal(screen.getRow("fil").props.accessibilityState.busy, false);
    assert.equal(screen.getRow("en").props.accessibilityState.checked, true);

    const alertBanner = screen.findOne(
      (node) => node.props?.accessibilityRole === "alert",
    );
    assert.ok(alertBanner, "Expected accessible error alert banner after failed write");
    assert.match(collectText(alertBanner), /language\.saveErrorMessage/);

    const retryButton = screen.findOne(
      (node) =>
        node.props?.accessibilityRole === "button" &&
        node.props?.accessibilityLabel === "common.retry",
    );
    assert.ok(retryButton, "Expected localized Retry button inside error banner");

    // Flushing pending rAF must remain a safe no-op and keep the error visible
    flushAnimationFrames();
    assert.ok(
      screen.findOne((node) => node.props?.accessibilityRole === "alert"),
      "Error banner should remain visible until user retries or selects another choice",
    );

    // Remove the failure trigger and tap Retry
    removeLanguageWriteAbortTrigger();
    queryLog = [];
    syncCalls = [];

    retryButton.props.onPress();
    assert.equal(
      screen.findOne((node) => node.props?.accessibilityRole === "alert"),
      null,
      "Error banner should clear immediately when retry starts",
    );
    assert.equal(screen.getRow("fil").props.disabled, true);

    flushScheduledJobs();
    flushAnimationFrames();

    assert.equal(getLanguagePreference(), "fil");
    assert.equal(currentProviderState.preference, "fil");
    assert.equal(countLanguageUpserts(), 1);
    assert.equal(hapticCount, 1);
    assert.deepEqual(notified, ["fil"]);
    assert.equal(screen.getRow("fil").props.disabled, false);
    assert.equal(screen.getRow("fil").props.accessibilityState.checked, true);
    assert.equal(screen.getRow("en").props.accessibilityState.checked, false);
  } finally {
    removeLanguageWriteAbortTrigger();
    unsubscribe();
  }
});

test("LOC-F02: GuidedLanguageStep write failure does not throw, preserves prior language, and recovers via Retry", () => {
  const notified = [];
  const unsubscribe = subscribeToLanguagePreference((value) =>
    notified.push(value),
  );

  try {
    installLanguageWriteAbortTrigger();
    const step = createScreenHarness(GuidedLanguageStep, {
      nickname: "Alex",
      onContinue: () => {},
    });

    const getChoiceButton = (label) =>
      step.findOne(
        (node) =>
          node.type === "Pressable" &&
          node.props?.accessibilityRole === "button" &&
          collectText(node).includes(label),
      );

    const filipinoButton = getChoiceButton("Filipino");
    assert.ok(filipinoButton, "Expected Filipino choice row in GuidedLanguageStep");

    // Must not throw synchronously on press
    assert.doesNotThrow(() => {
      filipinoButton.props.onPress();
    });

    const continueButtonWhilePending = step.findOne(
      (node) => node.props?.label === "onboarding.continue",
    );
    assert.equal(continueButtonWhilePending.props.disabled, true);
    assert.equal(getChoiceButton("Filipino").props.disabled, true);
    assert.equal(getChoiceButton("Filipino").props.accessibilityState.busy, true);
    assert.equal(getChoiceButton("Filipino").props.accessibilityState.selected, false);

    // Flush failing deferred write — must not throw
    assert.doesNotThrow(() => {
      flushScheduledJobs();
    });

    // Authoritative selection stays English, controls unlock immediately, error + Retry appear
    assert.equal(getLanguagePreference(), "en");
    assert.equal(currentProviderState.preference, "en");
    assert.deepEqual(notified, []);
    assert.equal(getChoiceButton("Filipino").props.disabled, false);
    assert.equal(
      step.findOne((node) => node.props?.label === "onboarding.continue").props
        .disabled,
      false,
    );

    const alertBanner = step.findOne(
      (node) => node.props?.accessibilityRole === "alert",
    );
    assert.ok(alertBanner, "Expected accessible error alert in GuidedLanguageStep");
    assert.match(collectText(alertBanner), /language\.saveErrorMessage/);

    const retryButton = step.findOne(
      (node) =>
        node.props?.accessibilityRole === "button" &&
        node.props?.accessibilityLabel === "common.retry",
    );
    assert.ok(retryButton, "Expected Retry button in GuidedLanguageStep");

    // Remove trigger and retry
    removeLanguageWriteAbortTrigger();
    queryLog = [];
    syncCalls = [];

    retryButton.props.onPress();
    flushScheduledJobs();
    flushAnimationFrames();

    assert.equal(getLanguagePreference(), "fil");
    assert.equal(currentProviderState.preference, "fil");
    assert.equal(countLanguageUpserts(), 1);
    assert.deepEqual(notified, ["fil"]);
    assert.equal(
      step.findOne((node) => node.props?.accessibilityRole === "alert"),
      null,
    );
    assert.equal(getChoiceButton("Filipino").props.disabled, false);
    assert.equal(
      getChoiceButton("Filipino").props.accessibilityState.selected,
      true,
    );
  } finally {
    removeLanguageWriteAbortTrigger();
    unsubscribe();
  }
});

test("LOC-F02: unmounting LanguageScreen before a failing write produces zero post-unmount state updates or haptics", () => {
  try {
    installLanguageWriteAbortTrigger();
    const screen = createScreenHarness(LanguageScreen);
    screen.getRow("fil").props.onPress();
    screen.unmount();

    assert.doesNotThrow(() => {
      flushScheduledJobs();
      flushAnimationFrames();
    });

    assert.equal(getLanguagePreference(), "en");
    assert.equal(hapticCount, 0);
    assert.equal(screen.setStateAfterUnmountCount, 0);
  } finally {
    removeLanguageWriteAbortTrigger();
  }
});

test("LOC-F02: database replacement during in-flight GuidedLanguageStep write cancels cleanly without error state", () => {
  const step = createScreenHarness(GuidedLanguageStep, {
    onContinue: () => {},
  });

  const spanishButton = step.findOne(
    (node) =>
      node.type === "Pressable" &&
      node.props?.accessibilityRole === "button" &&
      collectText(node).includes("Español"),
  );
  assert.ok(spanishButton, "Expected Spanish choice row in GuidedLanguageStep");

  spanishButton.props.onPress();
  assert.equal(scheduledJobs.length, 1);

  announceDatabaseReplacement();
  flushScheduledJobs({ ignoreCancelled: true });
  flushAnimationFrames();

  assert.equal(getLanguagePreference(), "en");
  assert.equal(countLanguageUpserts(), 0);
  assert.equal(
    step.findOne((node) => node.props?.accessibilityRole === "alert"),
    null,
  );
  assert.equal(
    step.findOne((node) => node.props?.label === "onboarding.continue").props
      .disabled,
    false,
  );
});

test("LOC-F02: error and retry strings are localized across English, Filipino, and Spanish", () => {
  for (const locale of ["en", "fil", "es"]) {
    const catalog = translations[locale];
    assert.ok(catalog, `Missing translation catalog for ${locale}`);
    assert.equal(typeof catalog.language?.saveErrorMessage, "string");
    assert.ok(
      catalog.language.saveErrorMessage.trim().length > 0,
      `Blank language.saveErrorMessage in ${locale}`,
    );
    assert.equal(typeof catalog.common?.retry, "string");
    assert.ok(
      catalog.common.retry.trim().length > 0,
      `Blank common.retry in ${locale}`,
    );
  }
});

test("LOC-F03: LanguageScreen and GuidedLanguageStep publish committed local selection even when queueDebouncedQuickSync throws", () => {
  const notified = [];
  const unsubscribe = subscribeToLanguagePreference((value) =>
    notified.push(value),
  );

  try {
    syncQueueError = new Error("Simulated Quick Sync queue failure");

    const screen = createScreenHarness(LanguageScreen);
    screen.getRow("fil").props.onPress();
    flushScheduledJobs();
    flushAnimationFrames();

    assert.equal(getLanguagePreference(), "fil");
    assert.equal(currentProviderState.preference, "fil");
    assert.deepEqual(notified, ["fil"]);
    assert.equal(hapticCount, 1);
    assert.equal(
      screen.findOne((node) => node.props?.accessibilityRole === "alert"),
      null,
      "Committed local save must not show a failure banner when sync queueing throws",
    );
    assert.equal(screen.getRow("fil").props.accessibilityState.checked, true);
    assert.equal(screen.getRow("fil").props.disabled, false);

    const step = createScreenHarness(GuidedLanguageStep, {
      onContinue: () => {},
    });
    const spanishButton = step.findOne(
      (node) =>
        node.type === "Pressable" &&
        node.props?.accessibilityRole === "button" &&
        collectText(node).includes("Español"),
    );
    assert.ok(spanishButton, "Expected Spanish choice row in GuidedLanguageStep");

    spanishButton.props.onPress();
    flushScheduledJobs();
    flushAnimationFrames();

    assert.equal(getLanguagePreference(), "es");
    assert.equal(currentProviderState.preference, "es");
    assert.deepEqual(notified, ["fil", "es"]);
    assert.equal(
      step.findOne((node) => node.props?.accessibilityRole === "alert"),
      null,
    );
  } finally {
    syncQueueError = null;
    unsubscribe();
  }
});

test("LOC-F04: System default subtitle previews device-resolved language across explicit en/es/fil, tl alias, unsupported fallback, and live device changes with zero SQL", () => {
  // 1. Explicit English on Spanish device -> must preview Español and select es
  currentDeviceLanguageCode = "es";
  currentProviderState.preference = "en";
  currentProviderState.locale = "en";
  queryLog = [];

  const screen = createScreenHarness(LanguageScreen);
  assert.match(collectText(screen.getRow("system")), /Currently Español/);
  assert.equal(queryLog.length, 0);

  screen.getRow("system").props.onPress();
  flushScheduledJobs();
  flushAnimationFrames();
  assert.equal(getLanguagePreference(), "system");
  assert.equal(currentProviderState.locale, "es");

  // 2. Explicit Spanish on Tagalog (tl) device -> must preview Filipino and select fil
  currentDeviceLanguageCode = "tl";
  currentProviderState.preference = "es";
  currentProviderState.locale = "es";
  queryLog = [];

  screen.render();
  assert.match(collectText(screen.getRow("system")), /Actualmente Filipino/);
  assert.equal(queryLog.length, 0);

  // Also verify explicit fil device code
  currentDeviceLanguageCode = "fil";
  screen.render();
  assert.match(collectText(screen.getRow("system")), /Actualmente Filipino/);
  assert.equal(queryLog.length, 0);

  screen.getRow("system").props.onPress();
  flushScheduledJobs();
  flushAnimationFrames();
  assert.equal(getLanguagePreference(), "system");
  assert.equal(currentProviderState.locale, "fil");

  // 3. Explicit Filipino on unsupported device (fr / missing) -> must preview English fallback and select en
  currentDeviceLanguageCode = "fr";
  currentProviderState.preference = "fil";
  currentProviderState.locale = "fil";
  queryLog = [];

  screen.render();
  assert.match(collectText(screen.getRow("system")), /Kasalukuyang English/);
  assert.equal(queryLog.length, 0);

  currentDeviceLanguageCode = null;
  screen.render();
  assert.match(collectText(screen.getRow("system")), /Kasalukuyang English/);
  assert.equal(queryLog.length, 0);

  screen.getRow("system").props.onPress();
  flushScheduledJobs();
  flushAnimationFrames();
  assert.equal(getLanguagePreference(), "system");
  assert.equal(currentProviderState.locale, "en");

  // 4. Live device-language change while mounted on explicit English -> preview updates immediately with 0 SQL
  currentProviderState.preference = "en";
  currentProviderState.locale = "en";
  currentDeviceLanguageCode = "en";
  queryLog = [];

  screen.render();
  assert.match(collectText(screen.getRow("system")), /Currently English/);

  currentDeviceLanguageCode = "es";
  screen.render();
  assert.match(collectText(screen.getRow("system")), /Currently Español/);
  assert.equal(queryLog.length, 0);
});

test("LOC-F06: LanguageScreen dismisses keyboard on Help open/close and selection, and announces confirmed saves truthfully without announcing failures", () => {
  try {
    installLanguageWriteAbortTrigger();
    const screen = createScreenHarness(LanguageScreen);

    // Help open and close must dismiss keyboard
    const header = screen.findOne((node) => node.type === "ModalScreenHeader");
    const infoModal = screen.findOne((node) => node.type === "InfoModal");
    assert.ok(header && infoModal);

    header.props.onPressHelp();
    assert.equal(keyboardDismissCount, 1);

    const openInfoModal = screen.findOne((node) => node.type === "InfoModal");
    assert.equal(openInfoModal.props.visible, true);
    openInfoModal.props.onClose();
    assert.equal(keyboardDismissCount, 2);

    // Failed language save must dismiss keyboard on tap, emit ZERO success announcements
    screen.getRow("fil").props.onPress();
    assert.equal(keyboardDismissCount, 3);
    assert.deepEqual(announcedMessages, []);

    flushScheduledJobs();
    flushAnimationFrames();
    assert.deepEqual(announcedMessages, []);

    // After recovery, confirmed save announces localized selection once
    removeLanguageWriteAbortTrigger();
    screen.getRow("fil").props.onPress();
    assert.equal(keyboardDismissCount, 4);
    flushScheduledJobs();
    flushAnimationFrames();

    assert.deepEqual(announcedMessages, ["Filipino, napili"]);

    // Confirm Spanish announcement in GuidedLanguageStep as well
    announcedMessages = [];
    const step = createScreenHarness(GuidedLanguageStep, {
      onContinue: () => {},
    });
    const spanishButton = step.findOne(
      (node) =>
        node.type === "Pressable" &&
        node.props?.accessibilityRole === "button" &&
        collectText(node).includes("Español"),
    );
    spanishButton.props.onPress();
    flushScheduledJobs();
    flushAnimationFrames();

    assert.deepEqual(announcedMessages, ["Español, seleccionado"]);
  } finally {
    removeLanguageWriteAbortTrigger();
  }
});

test("LOC-F07: LanguageScreen imports triggerHaptic via public @/modules/settings boundary without deep cross-module imports or cycles", () => {
  const screenSource = fs.readFileSync(
    path.join(root, "modules/localization/screens/language-screen.tsx"),
    "utf8",
  );
  const settingsBarrelSource = fs.readFileSync(
    path.join(root, "modules/settings/index.ts"),
    "utf8",
  );

  // Must use public Settings entry point
  assert.match(
    screenSource,
    /import\s*\{\s*triggerHaptic\s*\}\s*from\s*["']@\/modules\/settings["']/,
  );

  // Must not deep-import into any other feature module's internal files
  const deepCrossModuleImports = [
    ...screenSource.matchAll(/from\s+["']@\/modules\/([^/"']+)\/[^"']+["']/g),
  ].filter((match) => match[1] !== "localization");
  assert.deepEqual(
    deepCrossModuleImports.map((m) => m[0]),
    [],
    "LanguageScreen must not deep-import internal files of another feature module",
  );

  // Settings barrel must export triggerHaptic and never import @/modules/localization (no cycle)
  assert.match(settingsBarrelSource, /\btriggerHaptic\b/);
  assert.doesNotMatch(settingsBarrelSource, /@\/modules\/localization/);
});

test("LOC-F08: LanguageScreen rows and search bar enforce minWidth/flexShrink containment bounds for narrow widths and large system text", () => {
  const screen = createScreenHarness(LanguageScreen);

  const searchInput = screen.findOne((node) => node.type === "TextInput");
  assert.ok(searchInput, "Expected search TextInput");
  assert.equal(searchInput.props.style.flex, 1);
  assert.equal(searchInput.props.style.minWidth, 0);

  const filRow = screen.getRow("fil");
  const rowChildren = filRow.props.children;
  assert.equal(Array.isArray(rowChildren), true);
  assert.equal(rowChildren.length, 3);

  const [iconBox, copyCol, indicator] = rowChildren;
  // Leading code badge grows with large text instead of rigid fixed width/height clipping
  assert.equal(iconBox.props.style.flexShrink, 0);
  assert.equal(iconBox.props.style.minWidth, 42);
  assert.equal(iconBox.props.style.minHeight, 42);
  assert.equal(iconBox.props.style.width, undefined);
  assert.equal(iconBox.props.style.height, undefined);

  // Center copy column shrinks cleanly within remaining width
  assert.equal(copyCol.props.style.flex, 1);
  assert.equal(copyCol.props.style.minWidth, 0);
  const [nameText, descText] = copyCol.props.children;
  assert.equal(nameText.props.style.flexShrink, 1);
  assert.equal(descText.props.style.flexShrink, 1);

  // Trailing selection circle never shrinks
  const indicatorBaseStyle = Array.isArray(indicator.props.style)
    ? indicator.props.style[0]
    : indicator.props.style;
  assert.equal(indicatorBaseStyle.flexShrink, 0);

  // GuidedLanguageStep choice rows must also enforce gap + flex:1/minWidth:0/flexShrink:1 bounds
  const step = createScreenHarness(GuidedLanguageStep, {
    nickname: "A".repeat(40),
    onContinue: () => {},
  });
  const systemChoice = step.findOne(
    (node) =>
      node.type === "Pressable" &&
      node.props?.accessibilityRole === "button" &&
      collectText(node).includes("language.systemDefault"),
  );
  assert.ok(systemChoice, "Expected System default row in GuidedLanguageStep");
  const rowStyle = systemChoice.props.style({ pressed: false })[0];
  assert.ok(rowStyle.gap > 0);
  const [choiceCopyBox] = systemChoice.props.children;
  assert.equal(choiceCopyBox.props.style.flex, 1);
  assert.equal(choiceCopyBox.props.style.minWidth, 0);
  assert.equal(choiceCopyBox.props.children.props.style.flexShrink, 1);
});
