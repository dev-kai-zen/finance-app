const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const { DatabaseSync } = require("node:sqlite");

const root = path.resolve(__dirname, "../../..");
let sqlite;
let database;
let tempDocDir;

const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

const createMock = () => {
  const fn = () => createMock();
  return new Proxy(fn, {
    get(_target, property) {
      if (property === Symbol.toPrimitive) return () => "";
      if (property === "create") return (value) => value;
      return createMock();
    },
  });
};

function makeFileSystemMock() {
  function toFsPath(parts) {
    const resolved = parts
      .filter((p) => p !== undefined && p !== null)
      .map((p) => (typeof p === "string" ? p : p.uri));
    return path.join(...resolved);
  }

  class MockDirectory {
    constructor(...parts) {
      this.uri = toFsPath(parts);
    }
    get exists() {
      return fs.existsSync(this.uri);
    }
    create() {
      fs.mkdirSync(this.uri, { recursive: true });
    }
  }

  class MockFile {
    constructor(...parts) {
      this.uri = toFsPath(parts);
    }
    get exists() {
      return fs.existsSync(this.uri);
    }
    get size() {
      return fs.statSync(this.uri).size;
    }
    async copy(dest) {
      fs.mkdirSync(path.dirname(dest.uri), { recursive: true });
      fs.copyFileSync(this.uri, dest.uri);
    }
    delete() {
      if (fs.existsSync(this.uri)) {
        fs.unlinkSync(this.uri);
      }
    }
  }

  return {
    Directory: MockDirectory,
    File: MockFile,
    Paths: {
      get document() {
        return tempDocDir;
      },
      get availableDiskSpace() {
        return 1024 * 1024 * 1024;
      },
    },
  };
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
  if (request === "expo-crypto") {
    return { randomUUID: crypto.randomUUID };
  }
  if (request === "expo-file-system") {
    return makeFileSystemMock();
  }
  if (request === "@/infrastructure/files/hash-file") {
    return {
      hashFileIncrementally: async (file) =>
        crypto.createHash("sha256").update(fs.readFileSync(file.uri)).digest("hex"),
    };
  }
  if (request === "@/infrastructure/database/database-replacement") {
    return {
      getDatabaseReplacementGeneration: () => 0,
      subscribeToDatabaseReplacement: () => () => {},
    };
  }
  if (request === "@/modules/pro") {
    return {
      PRO_LIMITS: { FREE_MAX_NOTES: 5 },
      getCurrentProStatus: () => ({ isPro: false }),
    };
  }
  if (request === "@/infrastructure/database/client") {
    return {
      get db() {
        return database;
      },
    };
  }
  if (
    request.startsWith("expo") ||
    request.startsWith("@expo") ||
    request.startsWith("react-native") ||
    request === "lucide-react-native"
  ) {
    return createMock();
  }
  if (request.includes("drizzle/migrations")) {
    return {};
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

function writeTempPhoto(name, bytes) {
  const uri = path.join(tempDocDir, name);
  fs.mkdirSync(tempDocDir, { recursive: true });
  fs.writeFileSync(uri, bytes);
  return uri;
}

function attachmentsForNote(noteId) {
  return sqlite
    .prepare(
      "SELECT id, note_id, storage_key FROM note_attachments WHERE note_id = ?",
    )
    .all(noteId);
}

beforeEach(() => {
  tempDocDir = fs.mkdtempSync(path.join(os.tmpdir(), "note-f03-"));
  setupTestDb();
});

afterEach(() => {
  sqlite?.close();
  fs.rmSync(tempDocDir, { recursive: true, force: true });
});

const { createNote } = require("../services/create-note.service");
const { updateNote } = require("../services/update-note.service");

async function createNoteWithPhoto(title, fileLabel) {
  const sourceUri = writeTempPhoto(
    `${fileLabel}.jpg`,
    Buffer.from(`bytes-${fileLabel}`),
  );
  return createNote({
    title,
    content: "",
    attachments: [{ uri: sourceUri, name: `${fileLabel}.jpg`, mimeType: "image/jpeg" }],
  });
}

test("NOTE-F03: foreign attachment removal IDs do not delete sibling note files", async () => {
  const noteA = await createNoteWithPhoto("A", "a-photo");
  const noteB = await createNoteWithPhoto("B", "b-photo");
  const foreignAttachmentId = noteB.attachments[0].id;
  const foreignUri = noteB.attachments[0].uri;

  await updateNote({
    id: noteA.id,
    title: "A edited",
    content: "",
    removedAttachmentIds: [foreignAttachmentId],
  });

  assert.equal(attachmentsForNote(noteB.id).length, 1);
  assert.ok(fs.existsSync(foreignUri), "Sibling attachment bytes must survive");
  assert.equal(attachmentsForNote(noteA.id).length, 1);
});

test("NOTE-F03: own, unknown, repeated and already-removed attachment IDs behave safely", async () => {
  const note = await createNoteWithPhoto("Owner", "own-photo");
  const ownId = note.attachments[0].id;
  const ownUri = note.attachments[0].uri;

  await updateNote({
    id: note.id,
    title: "Still has photo",
    content: "",
    removedAttachmentIds: [ownId, "00000000-0000-0000-0000-000000000099", ownId],
  });

  assert.equal(attachmentsForNote(note.id).length, 0);
  assert.equal(fs.existsSync(ownUri), false, "Owned attachment file must delete after commit");

  await updateNote({
    id: note.id,
    title: "Retry after removed",
    content: "",
    removedAttachmentIds: [ownId],
  });
  assert.equal(attachmentsForNote(note.id).length, 0);
});

test("NOTE-F03: foreign removal during rollback keeps sibling attachment rows", async () => {
  sqlite.exec(`
    CREATE TRIGGER note_f03_abort
    AFTER UPDATE ON notes
    WHEN NEW.title = 'rollback probe'
    BEGIN
      SELECT RAISE(ABORT, 'NOTE-F03 rollback');
    END;
  `);

  const noteA = await createNoteWithPhoto("A", "a");
  const noteB = await createNoteWithPhoto("B", "b");
  const foreignAttachmentId = noteB.attachments[0].id;

  await assert.rejects(
    () =>
      updateNote({
        id: noteA.id,
        title: "rollback probe",
        content: "",
        removedAttachmentIds: [foreignAttachmentId],
      }),
    /NOTE-F03 rollback/,
  );

  assert.equal(attachmentsForNote(noteB.id).length, 1);
  assert.equal(
    sqlite.prepare("SELECT title FROM notes WHERE id = ?").get(noteA.id).title,
    "A",
  );
});