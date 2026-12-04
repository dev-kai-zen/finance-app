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
    delete() {
      fs.rmSync(this.uri, { recursive: true, force: true });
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

function attachmentRows() {
  return sqlite.prepare("SELECT id, note_id, storage_key FROM note_attachments").all();
}

function noteRow(id) {
  return sqlite.prepare("SELECT id, title FROM notes WHERE id = ?").get(id);
}

beforeEach(() => {
  tempDocDir = fs.mkdtempSync(path.join(os.tmpdir(), "note-f01-"));
  setupTestDb();
});

afterEach(() => {
  sqlite?.close();
  fs.rmSync(tempDocDir, { recursive: true, force: true });
});

const { createNote } = require("../services/create-note.service");
const { updateNote } = require("../services/update-note.service");

test("NOTE-F01: pre-commit failure rolls back note changes and discards prepared files", async () => {
  const note = await createNote({ title: "Before", content: "Body" });
  const sourceUri = writeTempPhoto("picker.jpg", Buffer.from("receipt-bytes"));

  sqlite.exec(`
    CREATE TRIGGER note_f01_precommit_abort
    BEFORE INSERT ON note_attachments
    BEGIN
      SELECT RAISE(ABORT, 'NOTE-F01 pre-commit fault');
    END;
  `);

  await assert.rejects(
  () =>
    updateNote({
      id: note.id,
      title: "After",
      content: "Body",
      addedAttachments: [
        { uri: sourceUri, name: "receipt.jpg", mimeType: "image/jpeg" },
      ],
    }),
    /NOTE-F01 pre-commit fault/,
  );

  assert.equal(noteRow(note.id).title, "Before");
  assert.equal(attachmentRows().length, 0);
  const attachmentsDir = path.join(tempDocDir, "Kaizen Finance", "Notes Attachments");
  const staged = fs.existsSync(attachmentsDir)
    ? fs.readdirSync(attachmentsDir, { withFileTypes: true }).filter((entry) => entry.isFile())
    : [];
  assert.equal(staged.length, 0, "Prepared attachment bytes must not remain after rollback");
});

test("NOTE-F01: committed attachment bytes survive successful update", async () => {
  const note = await createNote({ title: "Before", content: "Body" });
  const sourceUri = writeTempPhoto("receipt.jpg", Buffer.from("receipt-bytes"));

  const updated = await updateNote({
    id: note.id,
    title: "After",
    content: "Body",
    addedAttachments: [
      { uri: sourceUri, name: "receipt.jpg", mimeType: "image/jpeg" },
    ],
  });

  assert.equal(updated.title, "After");
  assert.equal(updated.attachments.length, 1);
  assert.equal(noteRow(note.id).title, "After");
  assert.equal(attachmentRows().length, 1);
  assert.ok(
    fs.existsSync(updated.attachments[0].uri),
    "Committed attachment file must remain on disk",
  );
});

test("NOTE-F01: retry after successful save does not duplicate attachment rows", async () => {
  const note = await createNote({ title: "Before", content: "Body" });
  const sourceUri = writeTempPhoto("receipt.jpg", Buffer.from("receipt-bytes"));

  await updateNote({
    id: note.id,
    title: "After",
    content: "Body",
    addedAttachments: [
      { uri: sourceUri, name: "receipt.jpg", mimeType: "image/jpeg" },
    ],
  });

  const retried = await updateNote({
    id: note.id,
    title: "After",
    content: "Body touched",
  });

  assert.equal(retried.attachments.length, 1);
  assert.equal(attachmentRows().length, 1);
});