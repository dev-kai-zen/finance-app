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
let copyPaused = false;
let copyResume;
let replacementGeneration = 0;
let announceReplacement;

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
      if (copyPaused) {
        await new Promise((resolve) => {
          copyResume = resolve;
        });
      }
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
  if (
    request === "@/infrastructure/database/database-replacement" ||
    request.endsWith("database-replacement")
  ) {
    return {
      getDatabaseReplacementGeneration: () => replacementGeneration,
      subscribeToDatabaseReplacement: () => () => {},
      announceDatabaseReplacement: () => {
        replacementGeneration += 1;
        announceReplacement?.();
      },
    };
  }
  if (request === "@/modules/pro") {
    return {
      PRO_LIMITS: { FREE_MAX_NOTES: 5 },
      // F02 probes workspace guards during attachment preparation, not Free/Pro entitlement.
      getCurrentProStatus: () => ({ isPro: true }),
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

function countNotes() {
  return sqlite.prepare("SELECT count(*) AS total FROM notes").get().total;
}

function countAttachments() {
  return sqlite
    .prepare("SELECT count(*) AS total FROM note_attachments")
    .get().total;
}

async function waitForCopyPause(timeoutMs = 5000) {
  const deadline = Date.now() + timeoutMs;
  while (typeof copyResume !== "function") {
    if (Date.now() > deadline) {
      throw new Error("Timed out waiting for attachment copy to pause");
    }
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
}

beforeEach(() => {
  tempDocDir = fs.mkdtempSync(path.join(os.tmpdir(), "note-f02-"));
  copyPaused = false;
  copyResume = undefined;
  replacementGeneration = 0;
  setupTestDb();
});

afterEach(() => {
  sqlite?.close();
  fs.rmSync(tempDocDir, { recursive: true, force: true });
});

const { createNote } = require("../services/create-note.service");
const { updateNote } = require("../services/update-note.service");
const { clearNoteWorkspace } = require("../services/delete-note.service");

test("NOTE-F02: clearNoteWorkspace during paused createNote does not repopulate notes", async () => {
  const sourceUri = writeTempPhoto("picker.jpg", Buffer.from("draft-photo"));

  copyPaused = true;
  const savePromise = createNote({
    title: "Pending draft",
    content: "Body",
    attachments: [{ uri: sourceUri, name: "photo.jpg", mimeType: "image/jpeg" }],
  });
  const expectRejected = assert.rejects(savePromise, /workspace changed/);
  await waitForCopyPause();

  database.transaction((tx) => {
    clearNoteWorkspace(tx);
  });
  assert.equal(countNotes(), 0);

  copyPaused = false;
  copyResume();
  await expectRejected;
  assert.equal(countNotes(), 0);
  assert.equal(countAttachments(), 0);
});

test("NOTE-F02: clearNoteWorkspace during paused updateNote does not resurrect a cleared note", async () => {
  const sourceUri = writeTempPhoto("picker.jpg", Buffer.from("draft-photo"));
  const note = await createNote({ title: "Before", content: "Body" });
  const addUri = writeTempPhoto("add.jpg", Buffer.from("new-photo"));

  copyPaused = true;
  const savePromise = updateNote({
    id: note.id,
    title: "After",
    content: "Body",
    addedAttachments: [{ uri: addUri, name: "add.jpg", mimeType: "image/jpeg" }],
  });
  const expectRejected = assert.rejects(savePromise, /workspace changed/);
  await waitForCopyPause();

  database.transaction((tx) => {
    clearNoteWorkspace(tx);
  });
  assert.equal(countNotes(), 0);

  copyPaused = false;
  copyResume();
  await expectRejected;
  assert.equal(countNotes(), 0);
  assert.equal(countAttachments(), 0);
});

test("NOTE-F02: database replacement during preparation blocks publish", async () => {
  const sourceUri = writeTempPhoto("picker.jpg", Buffer.from("draft-photo"));

  copyPaused = true;
  const savePromise = createNote({
    title: "Pending",
    content: "",
    attachments: [{ uri: sourceUri, name: "photo.jpg", mimeType: "image/jpeg" }],
  });
  const expectRejected = assert.rejects(savePromise, /workspace was replaced/);
  await waitForCopyPause();

  replacementGeneration += 1;

  copyPaused = false;
  copyResume();
  await expectRejected;
  assert.equal(countNotes(), 0);
});

test("NOTE-F02: ordinary create still commits when workspace stays stable", async () => {
  const sourceUri = writeTempPhoto("picker.jpg", Buffer.from("draft-photo"));
  const note = await createNote({
    title: "Saved",
    content: "Body",
    attachments: [{ uri: sourceUri, name: "photo.jpg", mimeType: "image/jpeg" }],
  });
  assert.equal(note.title, "Saved");
  assert.equal(countNotes(), 1);
  assert.equal(countAttachments(), 1);
});