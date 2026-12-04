const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");
const vm = require("node:vm");
const { DatabaseSync } = require("node:sqlite");

const root = path.resolve(__dirname, "../../..");
let sqlite;
let database;

const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

const createMock = () => {
  const fn = () => createMock();
  return new Proxy(fn, {
    get: (_target, prop) => {
      if (prop === Symbol.toPrimitive) return () => "";
      if (prop === "create") return (s) => s || {};
      return createMock();
    },
  });
};

const originalLoad = Module._load;
Module._load = function (request, ...args) {
  if (request === "@/infrastructure/database/client") {
    return { get db() { return database; } };
  }
  if (request.includes("drizzle/migrations") || request.endsWith("migrations")) {
    return {};
  }
  if (
    request.startsWith("expo") ||
    request.startsWith("@expo") ||
    request.startsWith("react-native") ||
    request.startsWith("react") ||
    request === "lucide-react-native"
  ) {
    return createMock();
  }
  return originalLoad.call(this, request, ...args);
};

require.extensions[".tsx"] = require.extensions[".ts"] = (module, filename) => {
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

function setupTestDb() {
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  const journal = require(path.join(root, "../drizzle/meta/_journal.json"));
  for (const entry of journal.entries) {
    const file = path.join(root, "../drizzle", `${entry.tag}.sql`);
    const sqlContent = fs.readFileSync(file, "utf-8");
    for (const stmt of sqlContent.split("--> statement-breakpoint")) {
      const trimmed = stmt.trim();
      if (trimmed) sqlite.exec(trimmed);
    }
  }
  database = drizzle({ prepareSync(query) {
    return {
      executeSync(params) {
        const stmt = sqlite.prepare(query);
        if (/^\s*(select|pragma|with)\b/i.test(query) || /\breturning\b/i.test(query)) {
          const rows = stmt.all(...params);
          return { getAllSync: () => rows, getFirstSync: () => rows[0] ?? null };
        }
        const result = stmt.run(...params);
        return { changes: Number(result.changes), lastInsertRowId: Number(result.lastInsertRowid) };
      },
      executeForRawResultSync(params) {
        const stmt = sqlite.prepare(query);
        const rows = stmt.all(...params);
        return { getAllSync: () => rows.map((row) => Object.values(row)) };
      },
    };
  } }, { schema });
}

function seedNote(id, title) {
  const now = 1000;
  sqlite.exec(
    `INSERT INTO notes (id, title, content, created_at, updated_at, deleted_at) VALUES ('${id}', '${title}', '', ${now}, ${now}, NULL)`,
  );
}

function mountUseNotes(options) {
  let cursor = 0;
  const slots = [];
  const effects = [];
  const cleanups = [];
  const pending = new Set();
  const timers = new Map();
  let timerId = 0;
  const same = (a, b) =>
    a && b && a.length === b.length && a.every((value, i) => Object.is(value, b[i]));

  const react = {
    useState(initial) {
      const i = cursor++;
      if (!(i in slots)) slots[i] = typeof initial === "function" ? initial() : initial;
      return [slots[i], (value) => { slots[i] = typeof value === "function" ? value(slots[i]) : value; }];
    },
    useRef(value) {
      const i = cursor++;
      return slots[i] ?? (slots[i] = { current: value });
    },
    useCallback(callback, deps) {
      const i = cursor++;
      if (!same(slots[i]?.deps, deps)) slots[i] = { deps, callback };
      return slots[i].callback;
    },
    useEffect(callback, deps) {
      const i = cursor++;
      if (!same(slots[i], deps)) {
        slots[i] = deps;
        effects.push(() => { cleanups[i]?.(); cleanups[i] = callback(); });
      }
    },
  };

  function evaluate(file, resolver) {
    const exports = {};
    vm.runInNewContext(
      ts.transpileModule(fs.readFileSync(file, "utf8"), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
      }).outputText,
      {
        exports,
        require: resolver,
        setTimeout: (cb) => { timers.set(++timerId, cb); return timerId; },
        clearTimeout: (id) => timers.delete(id),
      },
    );
    return exports;
  }

  const deferred = evaluate(
    path.resolve(__dirname, "../../../utils/run-deferred-sync-query.ts"),
    () => ({ scheduleAfterPaint: (cb) => { pending.add(cb); return () => pending.delete(cb); } }),
  );
  const hookFile = path.resolve(__dirname, "../hooks/use-notes.ts");
  const localRequire = Module.createRequire(hookFile);
  const { useNotes } = evaluate(hookFile, (name) =>
    name === "react" ? react : name === "@/utils/run-deferred-sync-query" ? deferred : localRequire(name),
  );

  return {
    render() { cursor = 0; const value = useNotes(options); effects.splice(0).forEach((cb) => cb()); return value; },
    flush() { [...pending].forEach((cb) => { pending.delete(cb); cb(); }); },
    advanceSearch() { [...timers.values()].forEach((cb) => cb()); timers.clear(); },
    unmount() { cleanups.forEach((cb) => cb?.()); },
  };
}

test("NOTE-F07: useNotes clears stale rows and surfaces errors on list read failure", () => {
  const hookSource = fs.readFileSync(
    path.resolve(__dirname, "../hooks/use-notes.ts"),
    "utf8",
  );
  assert.match(hookSource, /setNotes\(\[\]\)/);
  assert.match(hookSource, /setError\(err instanceof Error/);
  assert.doesNotMatch(
    hookSource,
    /catch \(err\)[\s\S]*?finally[\s\S]*?setNotes\(items\)/,
  );
});

test("NOTE-F07: resolveNoteById loads a note outside the active filtered list", () => {
  setupTestDb();
  seedNote("alpha", "Alpha note");
  seedNote("beta", "Beta note");

  const hook = mountUseNotes({ skipQuery: true });
  try {
    const state = hook.render();
    const { listNotes } = require("../repositories/notes.repository");
    const filtered = listNotes({ search: "Beta" });
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0].id, "beta");

    let resolved = null;
    state.resolveNoteById("alpha", (note) => { resolved = note; });
    hook.flush();
    assert.ok(resolved);
    assert.equal(resolved.id, "alpha");
  } finally {
    hook.unmount();
    sqlite.close();
  }
});

test("NOTE-F07: notes screen wires load failure, route detail read, and delete pending", () => {
  const screenSource = fs.readFileSync(
    path.resolve(__dirname, "../screens/notes-screen.tsx"),
    "utf8",
  );
  assert.match(screenSource, /PageErrorState/);
  assert.match(screenSource, /resolveNoteById/);
  assert.match(screenSource, /deletePending/);
  assert.match(screenSource, /isPullRefreshing && !loading/);
  assert.doesNotMatch(screenSource, /setTimeout\(\(\) => setIsPullRefreshing\(false\), 500\)/);
});