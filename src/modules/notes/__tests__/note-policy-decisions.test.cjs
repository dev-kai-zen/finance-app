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
let proEnabled = false;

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
  if (request === "@/modules/pro") {
    return {
      PRO_LIMITS: { FREE_MAX_NOTES: 5 },
      getCurrentProStatus: () => ({ isPro: proEnabled }),
    };
  }
  if (request === "@/infrastructure/database/client") {
    return {
      get db() {
        return database;
      },
    };
  }
  if (request.includes("drizzle/migrations")) {
    return {};
  }
  if (
    request.startsWith("expo") ||
    request.startsWith("@expo") ||
    request.startsWith("react-native") ||
    request === "lucide-react-native"
  ) {
    return createMock();
  }
  return originalLoad.call(this, request, parent, ...rest);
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

function seedDraftFile() {
  const sourcePath = path.join(tempDocDir, "picker.jpg");
  fs.mkdirSync(tempDocDir, { recursive: true });
  fs.writeFileSync(sourcePath, Buffer.from("draft-image-bytes"));
  return {
    uri: sourcePath,
    name: "picker.jpg",
    mimeType: "image/jpeg",
  };
}

const { createNote } = require("../services/create-note.service");
const { updateNote } = require("../services/update-note.service");

beforeEach(() => {
  proEnabled = false;
  tempDocDir = fs.mkdtempSync(path.join(os.tmpdir(), "notes-policy-"));
  setupTestDb();
});

afterEach(() => {
  if (sqlite) sqlite.close();
  if (tempDocDir) fs.rmSync(tempDocDir, { recursive: true, force: true });
});

test("policy: Free users cannot publish new attachment bytes on create", async () => {
  const {
    NOTE_ATTACHMENTS_PRO_REQUIRED,
  } = require("../services/note-attachment-entitlement.service");
  const draft = seedDraftFile();

  await assert.rejects(
  () =>
      createNote({
        title: "Receipt",
        content: "Body",
        attachments: [draft],
      }),
    (error) => {
      assert.equal(error.message, NOTE_ATTACHMENTS_PRO_REQUIRED);
      return true;
    },
  );

  const countRow = sqlite.prepare("SELECT COUNT(*) AS c FROM notes").get();
  assert.equal(countRow.c, 0);
});

test("policy: Pro users can create notes with new attachments", async () => {
  proEnabled = true;
  const draft = seedDraftFile();

  const created = await createNote({
    title: "Receipt",
    content: "Body",
    attachments: [draft],
  });

  assert.equal(created.attachments.length, 1);
});

test("policy: Free users can update note text without adding new attachment bytes", async () => {
  proEnabled = true;
  const draft = seedDraftFile();
  const created = await createNote({
    title: "Keep",
    content: "Original",
    attachments: [draft],
  });

  proEnabled = false;
  const updated = await updateNote({
    id: created.id,
    title: "Keep",
    content: "  indented line\n",
    isPinned: true,
  });

  assert.equal(updated.content, "  indented line\n");
  assert.equal(updated.attachments.length, 1);
});

test("policy: Free users cannot add new attachments on update", async () => {
  proEnabled = true;
  const {
    NOTE_ATTACHMENTS_PRO_REQUIRED,
  } = require("../services/note-attachment-entitlement.service");
  const created = await createNote({
    title: "Base",
    content: "",
    attachments: [],
  });

  proEnabled = false;
  const secondDraft = seedDraftFile();
  await assert.rejects(
    () =>
      updateNote({
        id: created.id,
        title: "Base",
        content: "",
        addedAttachments: [secondDraft],
      }),
    (error) => {
      assert.equal(error.message, NOTE_ATTACHMENTS_PRO_REQUIRED);
      return true;
    },
  );
});

test("policy: privacy mode and body whitespace wiring in list/editor UI", () => {
  const tileSrc = fs.readFileSync(
    path.resolve(__dirname, "../components/note-card-tile.tsx"),
    "utf8",
  );
  const rowSrc = fs.readFileSync(
    path.resolve(__dirname, "../components/note-table-row.tsx"),
    "utf8",
  );
  const editorSrc = fs.readFileSync(
    path.resolve(__dirname, "../components/note-editor-modal.tsx"),
    "utf8",
  );

  assert.match(tileSrc, /usePrivacyMode/);
  assert.match(rowSrc, /isPrivate/);
  assert.match(editorSrc, /NOTE_ATTACHMENTS_PRO_REQUIRED/);
  assert.match(editorSrc, /content,\s*\n\s*color,/);
  assert.doesNotMatch(editorSrc, /content:\s*content\.trim\(\)/);
});