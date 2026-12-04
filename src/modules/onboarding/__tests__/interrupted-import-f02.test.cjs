const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "../../..");
let sqlite;
let database;
let activeReact = null;
let executedQueries = [];
let mockCurrencyPreferences = {
  defaultCurrency: "PHP",
  displayCurrency: true,
  colorAmounts: true,
  negativeFormat: "minus",
  decimalFormat: "automatic",
};

const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

const createMock = () => {
  const fn = () => createMock();
  return new Proxy(fn, {
    get(_target, property) {
      if (property === Symbol.toPrimitive) return () => "";
      if (property === "create") return (value) => value;
      if (property === "panHandlers") return {};
      return createMock();
    },
  });
};

const reactProxy = new Proxy(
  {},
  {
    get(_target, prop) {
      if (prop === "__esModule") return true;
      if (prop === "default") return reactProxy;
      if (prop === "forwardRef" || prop === "memo") return (component) => component;
      if (prop === "createContext") {
        return (defaultValue) => ({
          _currentValue: defaultValue,
          Provider({ value, children }) {
            this._currentValue = value;
            return children ?? null;
          },
        });
      }
      if (!activeReact) {
        throw new Error(`React.${String(prop)} called outside test harness`);
      }
      return activeReact[prop];
    },
  },
);

// Stub UI child components of OnboardingScreen so we can inspect rendered step props directly.
function makeStepStub(name) {
  function Stub(props) {
    return { type: name, props };
  }
  Stub.displayName = name;
  return Stub;
}

const guidedStepStubs = {
  GuidedWelcomeStep: makeStepStub("GuidedWelcomeStep"),
  GuidedNicknameStep: makeStepStub("GuidedNicknameStep"),
  GuidedLanguageStep: makeStepStub("GuidedLanguageStep"),
  GuidedCurrencyStep: makeStepStub("GuidedCurrencyStep"),
  GuidedAccountChoiceStep: makeStepStub("GuidedAccountChoiceStep"),
  GuidedAccountStep: makeStepStub("GuidedAccountStep"),
  GuidedNotificationsStep: makeStepStub("GuidedNotificationsStep"),
  GuidedReadyStep: makeStepStub("GuidedReadyStep"),
  PrimaryButton: makeStepStub("PrimaryButton"),
};

let currentWorkspaceContextValue = null;

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

Module._load = function (request, parent, ...rest) {
  if (request === "react") return reactProxy;
  if (request === "react/jsx-runtime") {
    return {
      jsx: (type, props) => ({ type, props: props ?? {} }),
      jsxs: (type, props) => ({ type, props: props ?? {} }),
      Fragment: "Fragment",
    };
  }
  if (request === "expo-crypto") {
    return { randomUUID: crypto.randomUUID };
  }
  if (request === "expo-router") {
    return { useRouter: () => ({ push: () => {}, replace: () => {}, back: () => {} }) };
  }
  if (
    request.startsWith("expo") ||
    request.startsWith("@expo") ||
    request.startsWith("react-native") ||
    request.startsWith("lucide-react-native")
  ) {
    return createMock();
  }
  if (
    request === "@/infrastructure/database/client" ||
    (request === "./client" && parent?.filename?.includes(path.join("infrastructure", "database")))
  ) {
    return {
      DATABASE_NAME: "finance.db",
      get db() {
        return database;
      },
    };
  }
  if (request === "@/infrastructure/database") {
    return { subscribeToDatabaseReplacement: () => () => {} };
  }
  if (request === "@/infrastructure/database/staged-transaction") {
    class StagedDatabaseChangedError extends Error {}
    return {
      StagedDatabaseChangedError,
      withStagedDatabaseTransaction: async (work) => {
        sqlite.exec("BEGIN");
        try {
          const result = await work(database);
          sqlite.exec("COMMIT");
          return result;
        } catch (error) {
          sqlite.exec("ROLLBACK");
          throw error;
        }
      },
    };
  }
  if (
    request.endsWith("database-provider") ||
    request.includes("drizzle/migrations")
  ) {
    return {};
  }
  if (request === "@/modules/local-backup") {
    return {
      PortableBackupError: class PortableBackupError extends Error {},
      isRecoverableAttachmentBackupError: () => false,
      createLocalBackup: async () => ({ attachmentCoverage: "included" }),
    };
  }
  if (request === "@/modules/pro") {
    return {
      PRO_LIMITS: { FREE_MAX_ACCOUNTS: 5 },
      getCurrentProStatus: () => ({ isPro: false }),
    };
  }
  if (request === "@/modules/onboarding/components/guided-onboarding-steps") {
    return guidedStepStubs;
  }
  if (request === "@/modules/onboarding/components/onboarding-option-card") {
    return { OnboardingOptionCard: makeStepStub("OnboardingOptionCard") };
  }
  if (request === "@/components/keyboard-aware-form") {
    return { KeyboardAwareForm: makeStepStub("KeyboardAwareForm") };
  }
  if (request === "@/components/notification-modal") {
    return { NotificationModal: makeStepStub("NotificationModal") };
  }
  if (request === "@/modules/google-drive-backup") {
    return { GoogleDriveBackupPanel: makeStepStub("GoogleDriveBackupPanel") };
  }
  if (request === "@/modules/walkthrough") {
    return { WalkthroughRegistryProvider: makeStepStub("WalkthroughRegistryProvider") };
  }
  if (request === "@/modules/data-import") {
    return { DataImportScreenContent: makeStepStub("DataImportScreenContent") };
  }
  if (request === "@/modules/notifications") {
    return {
      invalidateGoalReminders: () => {},
      invalidateScheduledReminders: () => {},
      useNotificationSettings: () => ({
        settings: { dailyReminderEnabled: false },
        updateSetting: async () => ({ ok: true }),
      }),
    };
  }
  if (request === "@/hooks/use-app-theme") {
    return {
      useAppTheme: () => ({
        colors: {
          primary: "#000",
          textSecondary: "#555",
          info: "#00f",
          success: "#0a0",
        },
      }),
      useThemeStyles: () => new Proxy({}, { get: () => ({}) }),
    };
  }
  if (request === "@/infrastructure/localization") {
    return {
      useLocalization: () => ({ t: (key) => key }),
    };
  }
  if (request === "@/modules/currencies") {
    const currencyService = originalLoad.call(
      this,
      path.join(root, "modules/currencies/services/currency-preferences.service.ts"),
      parent,
      ...rest,
    );
    const currencyConstants = originalLoad.call(
      this,
      path.join(root, "modules/currencies/constants/currency-preferences.constants.ts"),
      parent,
      ...rest,
    );
    const importCurrencies = originalLoad.call(
      this,
      path.join(root, "modules/currencies/services/get-import-currencies.service.ts"),
      parent,
      ...rest,
    );
    return {
      ...currencyService,
      ...currencyConstants,
      ...importCurrencies,
      useCurrencyPreferences: () => ({ preferences: mockCurrencyPreferences }),
    };
  }
  if (request === "@/modules/onboarding/providers/workspace-provider") {
    const realProvider = originalLoad.call(
      this,
      path.join(root, "modules/onboarding/providers/workspace-provider.tsx"),
      parent,
      ...rest,
    );
    return {
      ...realProvider,
      useWorkspace: () => currentWorkspaceContextValue,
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
require.extensions[".png"] = require.extensions[".jpg"] = (module) => {
  module.exports = "image";
};

const { drizzle } = require("drizzle-orm/expo-sqlite");
const schema = require("@/infrastructure/database/schema");
const workspace = require("@/modules/onboarding/services/workspace.service");
const { getCurrencyPreferences } = require("@/modules/currencies");
const { WorkspaceProvider } = require("@/modules/onboarding/providers/workspace-provider");
const { OnboardingScreen } = require("@/modules/onboarding/screens/onboarding-screen");
const { commitImport } = require("@/modules/data-import/services/commit-import.service");
const { getImportCatalog } = require("@/modules/data-import/services/import-catalog.service");
const { parseCsv, suggestColumns } = require("@/modules/data-import/utils/csv");
const { importDigest } = require("@/modules/data-import/utils/import-preview");
const { prepareImportPreview } = require("@/modules/data-import/services/prepare-import-preview.service");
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
  executedQueries = [];
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys=ON");
  database = drizzle(
    {
      prepareSync(query) {
        executedQueries.push(query);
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
            return { getAllSync: () => rows.map((row) => Object.values(row)) };
          },
        };
      },
    },
    { schema },
  );
  database.dialect.migrate(migrations, database.session);
  sqlite.exec(`
    INSERT OR IGNORE INTO currencies (code, name, symbol, minor_unit_exponent, is_active, created_at, updated_at)
    VALUES
      ('PHP', 'Philippine Peso', '₱', 2, 1, 0, 0),
      ('USD', 'US Dollar', '$', 2, 1, 0, 0),
      ('JPY', 'Japanese Yen', '¥', 0, 1, 0, 0),
      ('BHD', 'Bahraini Dinar', 'BD', 3, 1, 0, 0),
      ('EUR', 'Euro', '€', 2, 1, 0, 0);
  `);
  executedQueries = [];
}

function findElement(node, predicate) {
  if (!node || typeof node !== "object") return null;
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findElement(child, predicate);
      if (found) return found;
    }
    return null;
  }
  if (predicate(node)) return node;
  if (node.props && node.props.children) {
    return findElement(node.props.children, predicate);
  }
  return null;
}

function mountComponent(Component) {
  const states = [];
  const refs = [];
  const effectCleanups = [];
  const effectDeps = [];
  let mounted = false;
  let stateIndex = 0;
  let refIndex = 0;
  let effectIndex = 0;
  let tree = null;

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
    useMemo(factory) {
      return factory();
    },
    useEffect(fn, deps) {
      const idx = effectIndex++;
      const prevDeps = effectDeps[idx];
      const changed =
        !mounted ||
        !deps ||
        !prevDeps ||
        deps.length !== prevDeps.length ||
        deps.some((dep, i) => !Object.is(dep, prevDeps[i]));
      if (changed) {
        if (typeof effectCleanups[idx] === "function") {
          effectCleanups[idx]();
        }
        effectDeps[idx] = deps;
        effectCleanups[idx] = fn();
      }
    },
  };

  function render() {
    stateIndex = 0;
    refIndex = 0;
    effectIndex = 0;
    activeReact = reactShim;
    tree = Component({ children: null });
    mounted = true;
    return tree;
  }

  render();

  return {
    get tree() {
      return tree;
    },
    rerender: render,
    unmount() {
      effectCleanups.forEach((cleanup) => {
        if (typeof cleanup === "function") cleanup();
      });
    },
  };
}

function mountFreshOnboardingSession() {
  const provider = mountComponent(WorkspaceProvider);
  currentWorkspaceContextValue = provider.tree.props.value;
  // Keep latest provider value wired whenever provider re-renders.
  const originalRerender = provider.rerender;
  const screen = mountComponent(OnboardingScreen);

  return {
    get providerValue() {
      currentWorkspaceContextValue = provider.tree.props.value;
      return currentWorkspaceContextValue;
    },
    get tree() {
      currentWorkspaceContextValue = provider.tree.props.value;
      return screen.tree;
    },
    findStep(stub) {
      return findElement(screen.tree, (node) => node.type === stub);
    },
    findBackButton() {
      return findElement(
        screen.tree,
        (node) =>
          node.props &&
          (node.props.accessibilityLabel === "onboarding.backToPreviousStep" ||
            node.props.accessibilityLabel === "onboarding.backToWelcome"),
      );
    },
    syncProvider() {
      currentWorkspaceContextValue = provider.tree.props.value;
      screen.rerender();
    },
    unmount() {
      screen.unmount();
      provider.unmount();
      void originalRerender;
    },
  };
}

async function runAccountOnlyCsvImport({ accountName, openingBalance, defaultCurrency }) {
  // CSV deliberately has NO Currency column so accounts inherit guided defaultCurrency.
  const csv = [
    "Account,Opening Balance,Opening Date",
    `${accountName},${openingBalance},2026-01-01`,
  ].join("\n");
  const document = parseCsv(csv);
  const hash = importDigest(csv);
  const catalog = getImportCatalog();
  const assetType =
    catalog.accountTypes.find((t) => t.accountGroup === "asset") ??
    catalog.accountTypes[0];
  const typeId = assetType.id;
  const key = accountName.trim().toLowerCase();

  const options = {
    kind: "accounts",
    source: "CSV",
    columns: suggestColumns(document.headers),
    dateFormat: "ymd",
    decimal: ".",
    defaultCurrency,
    defaultAccount: "",
    transferMode: "single",
    decisions: {},
    accounts: {
      [key]: {
        existingId: "",
        name: accountName,
        accountTypeId: typeId,
        currency: defaultCurrency,
        openingBalance,
        balanceDate: "2026-01-01",
      },
    },
    categories: {},
  };

  const preview = prepareImportPreview(document, options, catalog, hash, {
    isPro: false,
    maxActiveAccounts: 5,
  });
  assert.equal(preview.ready, true);

  return commitImport(document, options, hash, "accounts.csv", preview.signature, {
    allowOnboarding: true,
  });
}

beforeEach(() => {
  mockCurrencyPreferences = {
    defaultCurrency: "PHP",
    displayCurrency: true,
    colorAmounts: true,
    negativeFormat: "minus",
    decimalFormat: "automatic",
  };
  connect();
});

afterEach(() => {
  sqlite.close();
});

test("ONB-F02: interrupted USD account-only CSV import resumes with USD, opens Currency at USD, and finishes without re-importing", async () => {
  const importResult = await runAccountOnlyCsvImport({
    accountName: "Imported USD Checking",
    openingBalance: "25.50",
    defaultCurrency: "USD",
  });
  assert.equal(importResult.imported, 1);

  const beforeRestartAccount = sqlite
    .prepare("SELECT id, name, currency_code, opening_balance_minor_units FROM accounts")
    .get();
  assert.equal(beforeRestartAccount.currency_code, "USD");
  assert.equal(beforeRestartAccount.opening_balance_minor_units, 2550);
  const beforeRestartBatches = sqlite
    .prepare("SELECT id, file_name, imported_count FROM import_batches")
    .all();
  assert.equal(beforeRestartBatches.length, 1);
  // App-wide currency preference is still PHP prior to Finish Setup.
  assert.equal(getCurrencyPreferences().defaultCurrency, "PHP");

  // Simulate process restart: mount fresh WorkspaceProvider + OnboardingScreen with PHP app default.
  const session = mountFreshOnboardingSession();
  try {
    // Resumes right after Account Choice (Notifications) with USD and retained count = 1.
    const notifStep = session.findStep(guidedStepStubs.GuidedNotificationsStep);
    assert.ok(notifStep, "Expected resumed session to open on GuidedNotificationsStep");
    assert.equal(notifStep.props.resumedImportedAccountCount, 1);
    assert.equal(notifStep.props.currencyCode, "USD");

    // Navigate Back -> AccountChoice -> Currency to verify currency selection is USD (not PHP).
    session.findBackButton().props.onPress();
    const choiceStep = session.findStep(guidedStepStubs.GuidedAccountChoiceStep);
    assert.ok(choiceStep, "Expected Back from Notifications to open GuidedAccountChoiceStep");
    assert.equal(choiceStep.props.importedAccountCount, 1);
    assert.equal(typeof choiceStep.props.onContinueWithImported, "function");

    session.findBackButton().props.onPress();
    const currencyStep = session.findStep(guidedStepStubs.GuidedCurrencyStep);
    assert.ok(currencyStep, "Expected Back from AccountChoice to open GuidedCurrencyStep");
    assert.equal(currencyStep.props.selectedCode, "USD");

    // Continue forward without re-running CSV import -> AccountChoice -> Continue with imported -> Notifications -> Ready -> Finish.
    currencyStep.props.onContinue();
    const choiceStepAgain = session.findStep(guidedStepStubs.GuidedAccountChoiceStep);
    choiceStepAgain.props.onContinueWithImported();

    const notifAgain = session.findStep(guidedStepStubs.GuidedNotificationsStep);
    notifAgain.props.onContinue();

    const readyStep = session.findStep(guidedStepStubs.GuidedReadyStep);
    assert.ok(readyStep);
    assert.equal(readyStep.props.currencyCode, "USD");
    assert.equal(readyStep.props.accountStrategy, "import");
    assert.equal(readyStep.props.importedAccountCount, 1);

    await readyStep.props.onFinish();

    // Verify existing account ID, denomination, minor units, import history, and workspace defaults.
    const accountsAfter = sqlite
      .prepare("SELECT id, name, currency_code, opening_balance_minor_units FROM accounts")
      .all();
    assert.equal(accountsAfter.length, 1);
    assert.deepEqual(accountsAfter[0], beforeRestartAccount);
    assert.deepEqual(
      sqlite.prepare("SELECT id, file_name, imported_count FROM import_batches").all(),
      beforeRestartBatches,
    );
    assert.equal(getCurrencyPreferences().defaultCurrency, "USD");
    assert.equal(
      sqlite.prepare("SELECT value FROM settings WHERE key = 'default_expense_account_id'").get().value,
      beforeRestartAccount.id,
    );
    assert.equal(
      sqlite.prepare("SELECT value FROM settings WHERE key = 'default_income_account_id'").get().value,
      beforeRestartAccount.id,
    );
    assert.equal(
      sqlite.prepare("SELECT value FROM settings WHERE key = 'workspace.setupStrategy'").get().value,
      "import",
    );
    assert.deepEqual(sqlite.prepare("PRAGMA foreign_key_check").all(), []);
  } finally {
    session.unmount();
  }
});

test("ONB-F02: fresh setup and cancel-before-import keep regular app currency default and start on Welcome", () => {
  const freshSession = mountFreshOnboardingSession();
  try {
    const welcome = freshSession.findStep(guidedStepStubs.GuidedWelcomeStep);
    assert.ok(welcome, "Clean setup should start on Welcome");
    assert.deepEqual(freshSession.providerValue.pendingResume, {
      explicitCurrency: null,
      importedAccountCount: 0,
      hasRetainedImport: false,
    });

    // Walk to Currency, pick USD, open Import, then cancel without committing.
    welcome.props.onGetStarted();
    freshSession.findStep(guidedStepStubs.GuidedNicknameStep).props.onContinue();
    freshSession.findStep(guidedStepStubs.GuidedLanguageStep).props.onContinue();
    const currencyStep = freshSession.findStep(guidedStepStubs.GuidedCurrencyStep);
    assert.equal(currencyStep.props.selectedCode, "PHP");
    currencyStep.props.onChange("USD");
    currencyStep.props.onContinue();
    freshSession
      .findStep(guidedStepStubs.GuidedAccountChoiceStep)
      .props.onChooseStrategy("import");
    const importStep = findElement(
      freshSession.tree,
      (node) => node.type?.displayName === "DataImportScreenContent",
    );
    assert.ok(importStep);
    assert.equal(importStep.props.defaultCurrency, "USD");
    importStep.props.onCancel();
  } finally {
    freshSession.unmount();
  }

  // Restart after cancelling before import commit -> still clean PHP Welcome.
  const restarted = mountFreshOnboardingSession();
  try {
    assert.ok(restarted.findStep(guidedStepStubs.GuidedWelcomeStep));
    assert.deepEqual(restarted.providerValue.pendingResume, {
      explicitCurrency: null,
      importedAccountCount: 0,
      hasRetainedImport: false,
    });
    assert.equal(sqlite.prepare("SELECT count(*) AS count FROM accounts").get().count, 0);
  } finally {
    restarted.unmount();
  }
});

test("ONB-F02: sample conversion -> interrupted USD import -> restart finishes with USD and zero sample records", async () => {
  await workspace.loadSampleWorkspace();
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM accounts").get().count, 8);
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM transactions").get().count, 31);

  await runAccountOnlyCsvImport({
    accountName: "Sample Exit USD",
    openingBalance: "42.75",
    defaultCurrency: "USD",
  });
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM accounts").get().count, 1);
  assert.equal(sqlite.prepare("SELECT count(*) AS count FROM transactions").get().count, 0);

  const session = mountFreshOnboardingSession();
  try {
    const notifStep = session.findStep(guidedStepStubs.GuidedNotificationsStep);
    assert.ok(notifStep);
    assert.equal(notifStep.props.currencyCode, "USD");
    assert.equal(notifStep.props.resumedImportedAccountCount, 1);

    notifStep.props.onContinue();
    await session.findStep(guidedStepStubs.GuidedReadyStep).props.onFinish();

    assert.equal(getCurrencyPreferences().defaultCurrency, "USD");
    const row = sqlite
      .prepare("SELECT name, currency_code, opening_balance_minor_units FROM accounts")
      .get();
    assert.deepEqual({ ...row }, {
      name: "Sample Exit USD",
      currency_code: "USD",
      opening_balance_minor_units: 4275,
    });
    assert.equal(sqlite.prepare("SELECT count(*) AS count FROM transactions").get().count, 0);
  } finally {
    session.unmount();
  }
});

test("ONB-F02: JPY (0 decimals) and BHD (3 decimals) interrupted imports preserve exact minor units and resume currency", async () => {
  for (const fixture of [
    { code: "JPY", amount: "1234", expectedMinor: 1234 },
    { code: "BHD", amount: "1.234", expectedMinor: 1234 },
  ]) {
    sqlite.close();
    connect();

    await runAccountOnlyCsvImport({
      accountName: `${fixture.code} Account`,
      openingBalance: fixture.amount,
      defaultCurrency: fixture.code,
    });

    const session = mountFreshOnboardingSession();
    try {
      const notifStep = session.findStep(guidedStepStubs.GuidedNotificationsStep);
      assert.ok(notifStep);
      assert.equal(notifStep.props.currencyCode, fixture.code);
      notifStep.props.onContinue();

      const readyStep = session.findStep(guidedStepStubs.GuidedReadyStep);
      assert.equal(readyStep.props.currencyCode, fixture.code);
      await readyStep.props.onFinish();

      assert.equal(getCurrencyPreferences().defaultCurrency, fixture.code);
      const row = sqlite
        .prepare("SELECT currency_code, opening_balance_minor_units FROM accounts")
        .get();
      assert.equal(row.currency_code, fixture.code);
      assert.equal(row.opening_balance_minor_units, fixture.expectedMinor);
    } finally {
      session.unmount();
    }
  }
});

test("ONB-F02: deliberate currency override on resumed import updates workspace default while preserving imported USD account denomination", async () => {
  await runAccountOnlyCsvImport({
    accountName: "Imported USD",
    openingBalance: "25.50",
    defaultCurrency: "USD",
  });
  const importedBefore = sqlite
    .prepare("SELECT id, currency_code, opening_balance_minor_units FROM accounts")
    .get();

  const session = mountFreshOnboardingSession();
  try {
    // Back to AccountChoice -> Back to Currency -> deliberately override USD -> EUR.
    session.findBackButton().props.onPress();
    session.findBackButton().props.onPress();
    const currencyStep = session.findStep(guidedStepStubs.GuidedCurrencyStep);
    assert.equal(currencyStep.props.selectedCode, "USD");
    currencyStep.props.onChange("EUR");
    currencyStep.props.onContinue();

    session.findStep(guidedStepStubs.GuidedAccountChoiceStep).props.onContinueWithImported();
    session.findStep(guidedStepStubs.GuidedNotificationsStep).props.onContinue();

    const readyStep = session.findStep(guidedStepStubs.GuidedReadyStep);
    assert.equal(readyStep.props.currencyCode, "EUR");
    assert.equal(readyStep.props.accountStrategy, "import");
    await readyStep.props.onFinish();

    // Workspace default switches to EUR, while imported account keeps USD 2550 intact.
    assert.equal(getCurrencyPreferences().defaultCurrency, "EUR");
    assert.equal(workspace.initializeWorkspaceState().primaryCurrency, "EUR");
    const importedAfter = sqlite
      .prepare("SELECT id, currency_code, opening_balance_minor_units FROM accounts")
      .get();
    assert.deepEqual(importedAfter, importedBefore);
  } finally {
    session.unmount();
  }
});

test("ONB-F02 performance: initializeWorkspaceSnapshot executes 1 SELECT on completed startup and bounded count(*) on pending import", async () => {
  await runAccountOnlyCsvImport({
    accountName: "Bounded Probe",
    openingBalance: "10.00",
    defaultCurrency: "USD",
  });

  executedQueries = [];
  const pendingSnap = workspace.initializeWorkspaceSnapshot();
  assert.equal(pendingSnap.state.status, "pending");
  assert.equal(pendingSnap.pendingResume.explicitCurrency, "USD");
  assert.equal(pendingSnap.pendingResume.importedAccountCount, 1);
  assert.equal(executedQueries.length, 2);
  assert.match(executedQueries[0], /from "settings"/i);
  assert.match(executedQueries[1], /select count\(\*\) from "accounts"/i);
  assert.doesNotMatch(executedQueries[1], /order by/i);

  await workspace.completeGuidedSetup({
    currencyCode: "USD",
    accountStrategy: "import",
  });

  executedQueries = [];
  const completedSnap = workspace.initializeWorkspaceSnapshot();
  assert.equal(completedSnap.state.status, "completed");
  assert.equal(completedSnap.pendingResume.hasRetainedImport, false);
  assert.equal(executedQueries.length, 1);
  assert.match(executedQueries[0], /from "settings"/i);
});
