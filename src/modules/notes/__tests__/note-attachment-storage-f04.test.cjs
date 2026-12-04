const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "../../..");
let tempDocDir;
let hashAttempts = 0;
let hashFailOnAttempt = 0;
let deleteFailUri = null;
let availableDiskSpace = 1024 * 1024 * 1024;

const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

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
      if (deleteFailUri === this.uri) {
        throw new Error("NOTE-F04 simulated delete failure");
      }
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
        return availableDiskSpace;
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
      hashFileIncrementally: async (file) => {
        hashAttempts += 1;
        if (hashAttempts === hashFailOnAttempt) {
          throw new Error("NOTE-F04 simulated hash failure");
        }
        return crypto
          .createHash("sha256")
          .update(fs.readFileSync(file.uri))
          .digest("hex");
      },
    };
  }
  if (
    request.startsWith("expo") ||
    request.startsWith("@expo") ||
    request.startsWith("react-native")
  ) {
    return () => {};
  }
  return originalLoad.call(this, request, parent, ...rest);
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

function writeTempPhoto(name, bytes) {
  const uri = path.join(tempDocDir, name);
  fs.mkdirSync(tempDocDir, { recursive: true });
  fs.writeFileSync(uri, bytes);
  return uri;
}

function listStagedAttachmentFiles() {
  const attachmentsDir = path.join(
    tempDocDir,
    "Kaizen Finance",
    "Notes Attachments",
  );
  if (!fs.existsSync(attachmentsDir)) return [];
  return fs.readdirSync(attachmentsDir);
}

beforeEach(() => {
  tempDocDir = fs.mkdtempSync(path.join(os.tmpdir(), "note-f04-"));
  hashAttempts = 0;
  hashFailOnAttempt = 0;
  deleteFailUri = null;
  availableDiskSpace = 1024 * 1024 * 1024;
});

afterEach(() => {
  fs.rmSync(tempDocDir, { recursive: true, force: true });
});

const {
  prepareNoteAttachments,
  discardPreparedNoteAttachments,
} = require("../services/note-attachment-storage.service");

test("NOTE-F04: hash failure after copy removes the staged destination", async () => {
  hashFailOnAttempt = 1;
  const sourceUri = writeTempPhoto("one.jpg", Buffer.from("photo-bytes"));

  await assert.rejects(
    () =>
      prepareNoteAttachments([
        { uri: sourceUri, name: "one.jpg", mimeType: "image/jpeg" },
      ]),
    /NOTE-F04 simulated hash failure/,
  );

  assert.equal(listStagedAttachmentFiles().length, 0);
});

test("NOTE-F04: hash failure on the second draft cleans every staged destination", async () => {
  hashFailOnAttempt = 2;
  const firstUri = writeTempPhoto("first.jpg", Buffer.from("first"));
  const secondUri = writeTempPhoto("second.jpg", Buffer.from("second"));

  await assert.rejects(
    () =>
      prepareNoteAttachments([
        { uri: firstUri, name: "first.jpg", mimeType: "image/jpeg" },
        { uri: secondUri, name: "second.jpg", mimeType: "image/jpeg" },
      ]),
    /NOTE-F04 simulated hash failure/,
  );

  assert.equal(listStagedAttachmentFiles().length, 0);
});

test("NOTE-F04: reserve exhaustion does not copy or leave staged files", async () => {
  availableDiskSpace = 1024;
  const sourceUri = writeTempPhoto("huge.jpg", Buffer.alloc(2 * 1024 * 1024));

  await assert.rejects(
    () =>
      prepareNoteAttachments([
        { uri: sourceUri, name: "huge.jpg", mimeType: "image/jpeg" },
      ]),
    /not enough device storage/,
  );

  assert.equal(listStagedAttachmentFiles().length, 0);
});

test("NOTE-F04: one cleanup failure does not block remaining staged deletes", async () => {
  const firstUri = writeTempPhoto("a.jpg", Buffer.from("a"));
  const secondUri = writeTempPhoto("b.jpg", Buffer.from("b"));

  const firstPrepared = await prepareNoteAttachments([
    { uri: firstUri, name: "a.jpg", mimeType: "image/jpeg" },
  ]);
  const secondPrepared = await prepareNoteAttachments([
    { uri: secondUri, name: "b.jpg", mimeType: "image/jpeg" },
  ]);
  deleteFailUri = firstPrepared[0].localUri;

  await discardPreparedNoteAttachments([...firstPrepared, ...secondPrepared]);

  assert.equal(
    fs.existsSync(firstPrepared[0].localUri),
    true,
    "A failed delete must not abort cleanup for later staged files",
  );
  assert.equal(fs.existsSync(secondPrepared[0].localUri), false);

  deleteFailUri = null;
  await discardPreparedNoteAttachments(firstPrepared);
  assert.equal(fs.existsSync(firstPrepared[0].localUri), false);
});