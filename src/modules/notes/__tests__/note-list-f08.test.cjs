const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");
const { DatabaseSync } = require("node:sqlite");

const root = path.resolve(__dirname, "../../..");
let sqlite;
let database;
let queries = [];
let directoryCreateCalls = 0;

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
      if (prop === "create") return () => ({});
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
  if (request === "expo-file-system") {
    class Directory {
      constructor() {}
      create() {
        directoryCreateCalls += 1;
      }
    }
    class File {
      constructor(_dir, name) {
        this.uri = `/mock/${name}`;
      }
    }
    return { Directory, File, Paths: { document: "/doc" } };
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
  queries = [];
  directoryCreateCalls = 0;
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
  database = drizzle({
    prepareSync(query) {
      queries.push(query);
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
    },
  }, { schema });
}

function seedNotes(count) {
  const insert = sqlite.prepare(
    "INSERT INTO notes (id, title, content, created_at, updated_at, deleted_at) VALUES (?, ?, ?, ?, ?, NULL)",
  );
  for (let i = 0; i < count; i += 1) {
    const body = `body-${i}-`.repeat(80);
    insert.run(`note_${i}`, `Title ${i}`, body, 1000 + i, 2000 + i);
  }
}

test("NOTE-F08: listNotesPage bounds rows and preview bodies for large fixtures", () => {
  setupTestDb();
  seedNotes(120);
  const { listNotes, listNotesPage } = require("../repositories/notes.repository");
  try {
    const full = listNotes({}, database);
    assert.equal(full.length, 120);
    const totalBodyChars = full.reduce((sum, note) => sum + note.content.length, 0);
    assert.ok(totalBodyChars > 120 * 200);

    queries.length = 0;
    const page = listNotesPage({ limit: 50 }, database);
    assert.equal(page.items.length, 50);
    assert.equal(page.hasMore, true);
    assert.ok(page.nextCursor?.id);
    const previewChars = page.items.reduce((sum, note) => sum + note.content.length, 0);
    assert.ok(previewChars < totalBodyChars / 2);
    assert.ok(queries.some((q) => /substr/i.test(q)));
    assert.ok(queries.some((q) => /limit/i.test(q)));
  } finally {
    sqlite.close();
  }
});

test("NOTE-F08: list attachment hydration for reads does not create attachment directories", () => {
  setupTestDb();
  sqlite.exec(
    "INSERT INTO notes (id, title, content, created_at, updated_at) VALUES ('n1', 'T', '', 1, 2)",
  );
  sqlite.exec(
    "INSERT INTO note_attachments (id, note_id, original_name, storage_key, mime_type, size_bytes, sha256, created_at, updated_at) VALUES ('a1', 'n1', 'x.jpg', 'k1', 'image/jpeg', 10, 'abc', 1, 2)",
  );
  const { listNotesPage } = require("../repositories/notes.repository");
  try {
    directoryCreateCalls = 0;
    const page = listNotesPage({}, database);
    assert.equal(page.items.length, 1);
    assert.equal(page.items[0].attachments.length, 1);
    assert.equal(page.items[0].attachmentCount, 1);
    assert.equal(directoryCreateCalls, 0);
  } finally {
    sqlite.close();
  }
});

test("NOTE-F08: notes screen uses virtualized list instead of mounting every row in ScrollView", () => {
  const source = fs.readFileSync(
    path.resolve(__dirname, "../screens/notes-screen.tsx"),
    "utf8",
  );
  assert.match(source, /FlatList/);
  assert.match(source, /loadMore/);
  assert.doesNotMatch(source, /notes\.map\(/);
});