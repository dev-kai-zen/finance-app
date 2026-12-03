const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "../../..");
let sqlite;
let database;
let activeReact = null;
let serviceCallCounter = 0;
let beforeGuidedServiceHook = null;

const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

const createMock = () => {
  const fn = () => createMock();
  return new Proxy(fn, {
    get(_target, property) {
      if (property === Symbol.toPrimitive) return () => "";
      if (property === "create") return (value) => ({ panHandlers: {}, ...(value || {}) });
      if (property === "panHandlers") return {};
      return createMock();
    },
  });
};

function createDeferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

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
        throw new Error(`React.${String(prop)} called outside provider harness`);
      }
      return activeReact[prop];
    },
  },
);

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
      jsx: (type, props) => ({ type, props }),
      jsxs: (type, props) => ({ type, props }),
    };
  }
  if (
    request.startsWith("expo") ||
    request.startsWith("@expo") ||
    request.startsWith("react-native") ||
    request.startsWith("lucide-react-native")
  ) {
    return createMock();
  }
  if (request === "@/infrastructure/database/client") {
    return {
      get db() {
        return database;
      },
    };
  }
  if (request === "@/infrastructure/database") {
    return {
      subscribeToDatabaseReplacement: () => () => {},
    };
  }
  if (
    request.endsWith("database-provider") ||
    request.includes("drizzle/migrations")
  ) {
    return {};
  }
  if (request === "@/modules/accounts") {
    return originalLoad.call(
      this,
      path.join(root, "modules/accounts/services/workspace-accounts.service.ts"),
      parent,
      ...rest,
    );
  }
  if (request === "@/modules/categories") {
    return originalLoad.call(
      this,
      path.join(
        root,
        "modules/categories/services/prepare-workspace-categories.service.ts",
      ),
      parent,
      ...rest,
    );
  }
  if (request === "@/modules/transactions") {
    return originalLoad.call(
      this,
      path.join(
        root,
        "modules/transactions/services/workspace-transactions.service.ts",
      ),
      parent,
      ...rest,
    );
  }
  if (request === "@/modules/onboarding/services/workspace.service") {
    const realService = originalLoad.call(
      this,
      path.join(root, "modules/onboarding/services/workspace.service.ts"),
      parent,
      ...rest,
    );
    return {
      ...realService,
      completeGuidedSetup: async (input) => {
        serviceCallCounter += 1;
        if (beforeGuidedServiceHook) {
          await beforeGuidedServiceHook();
        }
        return realService.completeGuidedSetup(input);
      },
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
const { subscribeToCurrencyPreferences } = require("@/modules/currencies");
const { WorkspaceProvider } = require("@/modules/onboarding/providers/workspace-provider");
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
            return { getAllSync: () => rows.map((row) => Object.values(row)) };
          },
        };
      },
    },
    { schema },
  );
  database.dialect.migrate(migrations, database.session);
}

function mountWorkspaceProvider() {
  const states = [];
  const refs = [];
  const effects = [];
  let mounted = false;
  let stateIndex = 0;
  let refIndex = 0;
  let latestContextValue = null;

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
    activeReact = reactShim;
    const element = WorkspaceProvider({ children: null });
    latestContextValue = element.props.value;
    mounted = true;
    return latestContextValue;
  }

  render();

  return {
    get value() {
      return latestContextValue;
    },
    unmount() {
      effects.splice(0).forEach((cleanup) => cleanup());
    },
  };
}

beforeEach(() => {
  serviceCallCounter = 0;
  beforeGuidedServiceHook = null;
  connect();
});

afterEach(() => {
  sqlite.close();
});

test("ONB-F01: WorkspaceProvider blocks paired finish presses synchronously before first await", async () => {
  const gate = createDeferred();
  beforeGuidedServiceHook = () => gate.promise;

  const provider = mountWorkspaceProvider();
  try {
    const draft = {
      currencyCode: "USD",
      account: { name: "Audit wallet", template: "cash", openingAmount: "12.34" },
    };

    const firstPromise = provider.value.completeGuidedSetup(draft);
    const secondPromise = provider.value.completeGuidedSetup(draft);

    // Synchronous ref guard rejects the second tap immediately before commit.
    assert.equal(await secondPromise, false);
    assert.equal(serviceCallCounter, 1);

    gate.resolve();
    assert.equal(await firstPromise, true);
    assert.equal(serviceCallCounter, 1);

    assert.equal(provider.value.busy, false);
    assert.equal(provider.value.error, null);
    assert.deepEqual(provider.value.state, {
      status: "completed",
      mode: "personal",
      primaryCurrency: "USD",
      setupStrategy: "guided",
    });

    const accounts = sqlite
      .prepare("SELECT currency_code, opening_balance_minor_units FROM accounts")
      .all();
    assert.equal(accounts.length, 1);
    assert.equal(accounts[0].currency_code, "USD");
    assert.equal(accounts[0].opening_balance_minor_units, 1234);
  } finally {
    provider.unmount();
  }
});

test("ONB-F01: WorkspaceProvider completes UI on post-commit listener fault and recovers cleanly after pre-commit fault", async () => {
  const provider = mountWorkspaceProvider();
  const unsubscribeThrowing = subscribeToCurrencyPreferences(() => {
    throw new Error("widget listener crash");
  });

  try {
    sqlite.exec(
      "CREATE TRIGGER fail_before_commit BEFORE INSERT ON accounts BEGIN SELECT RAISE(ABORT, 'disk busy'); END;",
    );
    const draft = {
      currencyCode: "USD",
      account: { name: "Audit wallet", template: "cash", openingAmount: "12.34" },
    };

    const failed = await provider.value.completeGuidedSetup(draft);
    assert.equal(failed, false);
    assert.equal(provider.value.busy, false);
    assert.match(provider.value.error ?? "", /disk busy/);
    assert.equal(provider.value.state.status, "pending");
    assert.equal(sqlite.prepare("SELECT count(*) AS count FROM accounts").get().count, 0);

    // Clearing the pre-commit fault allows retry; throwing post-commit listener must NOT fail setup.
    sqlite.exec("DROP TRIGGER fail_before_commit");
    const succeeded = await provider.value.completeGuidedSetup(draft);
    assert.equal(succeeded, true);
    assert.equal(provider.value.busy, false);
    assert.equal(provider.value.error, null);
    assert.deepEqual(provider.value.state, {
      status: "completed",
      mode: "personal",
      primaryCurrency: "USD",
      setupStrategy: "guided",
    });

    const accounts = sqlite
      .prepare("SELECT currency_code, opening_balance_minor_units FROM accounts")
      .all();
    assert.equal(accounts.length, 1);
    assert.equal(accounts[0].opening_balance_minor_units, 1234);
  } finally {
    unsubscribeThrowing();
    provider.unmount();
  }
});
