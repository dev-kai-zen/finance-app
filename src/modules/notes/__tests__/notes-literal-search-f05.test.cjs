const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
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
    return {
      get db() {
        return database;
      },
    };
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

require.extensions[".ts"] = require.extensions[".tsx"] = (module, filename) => {
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: filename,
  }).outputText;
  module._compile(code, filename);
};

const { drizzle } = require("drizzle-orm/expo-sqlite");
const schema = require("@/infrastructure/database/schema");
const journal = require(path.join(root, "../drizzle/meta/_journal.json"));

function setupTestDb() {
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  for (const entry of journal.entries) {
    const sqlContent = fs.readFileSync(
      path.join(root, "../drizzle", `${entry.tag}.sql`),
      "utf8",
    );
    for (const stmt of sqlContent.split("--> statement-breakpoint")) {
      const trimmed = stmt.trim();
      if (trimmed) sqlite.exec(trimmed);
    }
  }

  database = drizzle(
    {
      prepareSync(query) {
        return {
          executeSync(params) {
            const stmt = sqlite.prepare(query);
            if (
              /^\s*(select|pragma|with)\b/i.test(query) ||
              /\breturning\b/i.test(query)
            ) {
              const rows = stmt.all(...params);
              return {
                getAllSync: () => rows,
                getFirstSync: () => rows[0] ?? null,
              };
            }
            const result = stmt.run(...params);
            return {
              changes: Number(result.changes),
              lastInsertRowId: Number(result.lastInsertRowid),
            };
          },
          executeForRawResultSync(params) {
            const stmt = sqlite.prepare(query);
            const rows = stmt.all(...params);
            return { getAllSync: () => rows.map((row) => Object.values(row)) };
          },
        };
      },
    },
    { schema },
  );
}

const fixtures = [
  { id: "note_percent", title: "Interest 5% / Review", content: "rate review" },
  { id: "note_underscore", title: "Codes / Check A_B", content: "milk run" },
  { id: "note_backslash", title: "Files / Folder A\\B", content: "plain" },
  { id: "note_noise_a", title: "Tax report / Annual filing", content: "noise" },
  { id: "note_noise_b", title: "Shopping / Milk", content: "noise" },
  { id: "note_deleted", title: "Interest 5% / Trash", content: "gone", deleted: true },
];

function seedNotes() {
  const now = Date.now();
  const insert = sqlite.prepare(
    "INSERT INTO notes (id, title, content, is_pinned, created_at, updated_at, deleted_at) VALUES (?, ?, ?, 0, ?, ?, ?)",
  );
  for (const row of fixtures) {
    insert.run(
      row.id,
      row.title,
      row.content,
      now,
      now,
      row.deleted ? now : null,
    );
  }
}

beforeEach(() => {
  setupTestDb();
  seedNotes();
});

afterEach(() => {
  sqlite?.close();
});

const { listNotes, countNotes } = require("../repositories/notes.repository");
const { searchNotes } = require("../services/search-notes.service");

function titlesFor(query) {
  return listNotes({ search: query }, database)
    .map((note) => note.id)
    .sort();
}

function searchIdsFor(query) {
  return searchNotes(query, 20, database).map((row) => row.id).sort();
}

test("NOTE-F05: listNotes treats % _ and \\ as literals matching Global Search", () => {
  assert.deepEqual(titlesFor("%"), ["note_percent"]);
  assert.deepEqual(searchIdsFor("%"), ["note_percent"]);

  assert.deepEqual(titlesFor("_"), ["note_underscore"]);
  assert.deepEqual(searchIdsFor("_"), ["note_underscore"]);

  assert.deepEqual(titlesFor("\\"), ["note_backslash"]);
  assert.deepEqual(searchIdsFor("\\"), ["note_backslash"]);
});

test("NOTE-F05: empty, substring, case, deleted, and active count behavior", () => {
  assert.equal(listNotes({ search: "   " }, database).length, fixtures.length - 1);
  assert.equal(listNotes({ search: "annual filing" }, database).length, 1);
  assert.equal(listNotes({ search: "ANNUAL FILING" }, database).length, 1);

  assert.equal(countNotes(database), fixtures.length - 1);
  assert.equal(listNotes({ search: "zzzz" }, database).length, 0);
  assert.equal(countNotes(database), fixtures.length - 1);

  assert.equal(
    listNotes({ search: "%", includeDeleted: true }, database).length,
    2,
    "Deleted row with literal % in title remains addressable when includeDeleted",
  );
});