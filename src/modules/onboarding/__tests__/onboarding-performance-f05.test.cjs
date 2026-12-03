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
let executedStatements = [];
let activeReact = null;
let replacementListeners = new Set();
let serviceCallCounts = { sample: 0, recommended: 0 };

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
  if (request === "react") return reactProxy;
  if (request === "react/jsx-runtime") {
    return {
      jsx: (type, props) => ({ type, props: props ?? {} }),
      jsxs: (type, props) => ({ type, props: props ?? {} }),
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
      subscribeToDatabaseReplacement: (listener) => {
        replacementListeners.add(listener);
        return () => replacementListeners.delete(listener);
      },
    };
  }
  if (
    request.endsWith("database-provider") ||
    request.includes("drizzle/migrations")
  ) {
    return {};
  }
  if (request === "@/modules/onboarding/services/workspace.service") {
    const real = originalLoad.call(
      this,
      path.join(root, "modules/onboarding/services/workspace.service.ts"),
      parent,
      ...rest,
    );
    return {
      ...real,
      loadSampleWorkspace: async () => {
        serviceCallCounts.sample += 1;
        return real.loadSampleWorkspace();
      },
      completeRecommendedSetup: async () => {
        serviceCallCounts.recommended += 1;
        return real.completeRecommendedSetup();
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
const workspace = require("@/modules/onboarding/services/workspace.service");
const accountsWorkspace = require("@/modules/accounts/services/workspace-accounts.service");
const accountsRepo = require("@/modules/accounts/repositories/accounts.repository");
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
  executedStatements = [];
  replacementListeners = new Set();
  serviceCallCounts = { sample: 0, recommended: 0 };
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys=ON");
  database = drizzle(
    {
      prepareSync(query) {
        return {
          executeSync(params) {
            executedStatements.push({ query, params });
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
            executedStatements.push({ query, params });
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
  executedStatements = [];
}

function explainPlan(query, params) {
  return sqlite
    .prepare(`EXPLAIN QUERY PLAN ${query}`)
    .all(...params)
    .map((row) => row.detail)
    .join(" | ");
}

function mountWorkspaceProvider() {
  const states = [];
  const refs = [];
  const effects = [];
  let mounted = false;
  let unmounted = false;
  let stateWritesAfterUnmount = 0;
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
        if (unmounted) {
          stateWritesAfterUnmount += 1;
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
    get stateWritesAfterUnmount() {
      return stateWritesAfterUnmount;
    },
    unmount() {
      unmounted = true;
      effects.splice(0).forEach((cleanup) => cleanup());
    },
  };
}

function installControlledRaf() {
  const originalRaf = globalThis.requestAnimationFrame;
  const originalCancel = globalThis.cancelAnimationFrame;
  let nextId = 1;
  const queue = new Map();

  globalThis.requestAnimationFrame = (cb) => {
    const id = nextId++;
    queue.set(id, cb);
    return id;
  };
  globalThis.cancelAnimationFrame = (id) => {
    queue.delete(id);
  };

  return {
    get pendingCount() {
      return queue.size;
    },
    flushOneFrame() {
      const entries = Array.from(queue.entries());
      queue.clear();
      for (const [, cb] of entries) {
        cb(Date.now());
      }
    },
    flushAll() {
      while (queue.size > 0) {
        this.flushOneFrame();
      }
    },
    restore() {
      globalThis.requestAnimationFrame = originalRaf;
      globalThis.cancelAnimationFrame = originalCancel;
    },
  };
}

beforeEach(connect);
afterEach(() => sqlite.close());

test("ONB-F05: fresh initialization runs bounded LIMIT 1 existence queries with zero joins and zero temp B-trees", () => {
  executedStatements = [];
  const state = workspace.initializeWorkspaceState();
  assert.equal(state.status, "pending");
  assert.equal(executedStatements.length, 3);

  const [settingsStmt, accountsStmt, typesStmt] = executedStatements;
  assert.match(settingsStmt.query, /from "settings"/i);

  assert.match(accountsStmt.query, /select "id" from "accounts" limit \?/i);
  assert.doesNotMatch(accountsStmt.query, /join|order by/i);
  assert.doesNotMatch(
    explainPlan(accountsStmt.query, accountsStmt.params),
    /TEMP B-TREE/i,
  );

  assert.match(typesStmt.query, /select "id" from "account_types" where .* limit \?/i);
  assert.doesNotMatch(typesStmt.query, /join|order by/i);
  assert.doesNotMatch(
    explainPlan(typesStmt.query, typesStmt.params),
    /TEMP B-TREE/i,
  );
});

test("ONB-F05: archived-only, custom-type-only, and 200-account fixtures keep bounded probes and exact first-active parity", () => {
  const assetType = sqlite
    .prepare("SELECT id FROM account_types WHERE account_group = 'asset' LIMIT 1")
    .get();

  // 1. Custom-type-only fixture (0 accounts, 1 custom account type)
  sqlite.prepare(`
    INSERT INTO account_types (id, name, account_group, icon_key, hex_colors_id, is_system, sort_order, created_at, updated_at)
    VALUES ('custom-type-1', 'Investments', 'asset', 'wallet', 'color_blue', 0, 5, 1, 1)
  `).run();
  executedStatements = [];
  assert.equal(accountsWorkspace.hasAccountWorkspaceData(database), true);
  assert.equal(executedStatements.length, 2);
  assert.equal(accountsWorkspace.getFirstActiveAccountId(database), null);

  // 2. Archived-only fixture (1 archived account) -> short-circuits after 1 LIMIT 1 accounts query
  sqlite.exec("DELETE FROM account_types WHERE is_system = 0");
  sqlite.prepare(`
    INSERT INTO accounts (
      id, account_type_id, name, currency_code, opening_balance_minor_units,
      opening_balance_at, starting_balance_locked, hide_from_selection,
      hide_from_reports, pocket_enabled, is_archived, sort_order, created_at, updated_at
    ) VALUES (
      'acct-archived', ?, 'AAA Archived', 'PHP', 0,
      1700000000000, 0, 0, 0, 0, 1, 0, 1, 1
    )
  `).run(assetType.id);
  executedStatements = [];
  assert.equal(accountsWorkspace.hasAccountWorkspaceData(database), true);
  assert.equal(executedStatements.length, 1);
  assert.equal(accountsWorkspace.getFirstActiveAccountId(database), null);

  // 3. Large 200-account restore fixture with tied sort orders and archived entries
  const insertAcct = sqlite.prepare(`
    INSERT INTO accounts (
      id, account_type_id, name, currency_code, opening_balance_minor_units,
      opening_balance_at, starting_balance_locked, hide_from_selection,
      hide_from_reports, pocket_enabled, is_archived, sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, 'USD', ?, 1700000000000, 0, 0, 0, 0, ?, ?, 1, 1)
  `);
  sqlite.exec("BEGIN");
  for (let i = 0; i < 200; i += 1) {
    const isArchived = i < 10 ? 1 : 0;
    const sortOrder = i % 5;
    const name = `Account ${String(200 - i).padStart(3, "0")}`;
    insertAcct.run(`acct-${String(i).padStart(3, "0")}`, assetType.id, name, i * 100, isArchived, sortOrder);
  }
  sqlite.exec("COMMIT");

  // Parity: bounded getFirstActiveAccountId must match full listAccounts().find(a => !a.isArchived)?.id
  const expectedFirstActive = accountsRepo
    .listAccounts(database)
    .find((a) => !a.isArchived)?.id;

  executedStatements = [];
  const boundedFirstActive = accountsWorkspace.getFirstActiveAccountId(database);
  assert.equal(boundedFirstActive, expectedFirstActive);
  assert.equal(executedStatements.length, 1);
  assert.match(executedStatements[0].query, /select "id" from "accounts" where .* limit \?/i);
  assert.doesNotMatch(executedStatements[0].query, /join/i);

  // Restored pending workspace finalization uses bounded existence probe (1 SELECT on accounts)
  workspace.markOnboardingPendingInContext(database, "USD");
  executedStatements = [];
  const finalized = workspace.finalizeRestoredWorkspace(database);
  assert.equal(finalized.status, "completed");
  assert.equal(finalized.mode, "personal");
  const accountSelects = executedStatements.filter((s) => /from "accounts"/i.test(s.query));
  assert.equal(accountSelects.length, 1);
  assert.match(accountSelects[0].query, /limit \?/i);
  assert.doesNotMatch(
    explainPlan(accountSelects[0].query, accountSelects[0].params),
    /TEMP B-TREE/i,
  );
});

test("ONB-F05: WorkspaceProvider lets busy paint before sample write and blocks duplicate taps during paint window", async () => {
  const raf = installControlledRaf();
  const provider = mountWorkspaceProvider();
  try {
    const firstPromise = provider.value.loadSampleWorkspace();

    // Busy UI is already committed before synchronous sample seeding begins.
    assert.equal(provider.value.busy, true);
    assert.equal(serviceCallCounts.sample, 0);
    assert.equal(raf.pendingCount, 1);

    // Paired tap during the paint window is blocked synchronously.
    const secondResult = await provider.value.loadSampleWorkspace();
    assert.equal(secondResult, false);
    assert.equal(serviceCallCounts.sample, 0);

    // Flush the two rAF paint frames -> single atomic sample creation runs.
    raf.flushAll();
    const firstResult = await firstPromise;
    assert.equal(firstResult, true);
    assert.equal(serviceCallCounts.sample, 1);
    assert.equal(provider.value.busy, false);
    assert.equal(provider.value.state.mode, "sample");
    assert.equal(sqlite.prepare("SELECT count(*) AS count FROM accounts").get().count, 8);
    assert.equal(sqlite.prepare("SELECT count(*) AS count FROM pockets").get().count, 2);
    assert.equal(sqlite.prepare("SELECT count(*) AS count FROM transactions").get().count, 31);
  } finally {
    provider.unmount();
    raf.restore();
  }
});

test("ONB-F05: WorkspaceProvider cancels deferred setup cleanly on unmount and on database replacement", async () => {
  // 1. Unmount while waiting for paint
  const raf = installControlledRaf();
  const provider1 = mountWorkspaceProvider();
  try {
    const pendingPromise = provider1.value.completeRecommendedSetup();
    assert.equal(provider1.value.busy, true);
    assert.equal(serviceCallCounts.recommended, 0);

    provider1.unmount();
    raf.flushAll();
    assert.equal(await pendingPromise, false);
    assert.equal(serviceCallCounts.recommended, 0);
    assert.equal(provider1.stateWritesAfterUnmount, 0);
    assert.equal(sqlite.prepare("SELECT count(*) AS count FROM accounts").get().count, 0);
  } finally {
    raf.restore();
  }

  // 2. Database replacement while waiting for paint
  const raf2 = installControlledRaf();
  const provider2 = mountWorkspaceProvider();
  try {
    const pendingPromise = provider2.value.completeRecommendedSetup();
    assert.equal(provider2.value.busy, true);
    assert.equal(serviceCallCounts.recommended, 0);

    for (const listener of replacementListeners) {
      listener();
    }
    raf2.flushAll();
    assert.equal(await pendingPromise, false);
    assert.equal(serviceCallCounts.recommended, 0);
    assert.equal(provider2.value.busy, false);
    assert.equal(sqlite.prepare("SELECT count(*) AS count FROM accounts").get().count, 0);
  } finally {
    provider2.unmount();
    raf2.restore();
  }
});
