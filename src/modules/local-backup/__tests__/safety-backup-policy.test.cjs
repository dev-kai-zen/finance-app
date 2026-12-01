const { test, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const crypto = require("node:crypto");
const Module = require("node:module");
const ts = require("typescript");
const { DatabaseSync } = require("node:sqlite");

const root = path.resolve(__dirname, "../../../..");
let fixtureRoot;
let availableSpace = 1024 * 1024 * 1024;
let snapshotBytes = new Uint8Array();
let snapshotOpenCount = 0;

const sha256Hex = (bytes) =>
  crypto.createHash("sha256").update(bytes).digest("hex");

function cleanupDir(dir) {
  const target = path.resolve(dir);
  assert.ok(target.startsWith(path.resolve(os.tmpdir()) + path.sep));
  assert.ok(target.includes("finance-impf05-"));
  fs.rmSync(target, { recursive: true, force: true });
}

class Directory {
  constructor(...parts) {
    this.uri = path.join(...parts.map((p) => p.uri ?? p));
  }
  get exists() {
    return fs.existsSync(this.uri);
  }
  create() {
    fs.mkdirSync(this.uri, { recursive: true });
  }
  list() {
    if (!this.exists) return [];
    return fs.readdirSync(this.uri).map((name) => new File(this.uri, name));
  }
  delete() {
    cleanupDir(this.uri);
  }
}

class File {
  constructor(...parts) {
    this.uri = path.join(...parts.map((p) => p.uri ?? p));
    this.name = path.basename(this.uri);
  }
  get exists() {
    return fs.existsSync(this.uri);
  }
  get size() {
    return fs.statSync(this.uri).size;
  }
  get lastModified() {
    return fs.statSync(this.uri).mtimeMs;
  }
  create() {
    fs.mkdirSync(path.dirname(this.uri), { recursive: true });
    fs.writeFileSync(this.uri, new Uint8Array());
  }
  write(bytes) {
    fs.writeFileSync(this.uri, bytes);
  }
  bytes() {
    return new Uint8Array(fs.readFileSync(this.uri));
  }
  delete() {
    assert.ok(path.resolve(this.uri).startsWith(fixtureRoot + path.sep));
    fs.unlinkSync(this.uri);
  }
  async move(destination) {
    fs.mkdirSync(path.dirname(destination.uri), { recursive: true });
    fs.renameSync(this.uri, destination.uri);
    this.uri = destination.uri;
  }
  open(mode) {
    const fd = fs.openSync(this.uri, mode);
    let offset = 0;
    return {
      readBytes(length) {
        const bytes = Buffer.alloc(length);
        const n = fs.readSync(fd, bytes, 0, length, offset);
        offset += n;
        return bytes.subarray(0, n);
      },
      writeBytes(bytes) {
        fs.writeSync(fd, bytes, 0, bytes.length, offset);
        offset += bytes.length;
      },
      close() {
        fs.closeSync(fd);
      },
    };
  }
}

const Paths = {
  get cache() {
    return path.join(fixtureRoot, "cache");
  },
  get document() {
    return path.join(fixtureRoot, "document");
  },
  get availableDiskSpace() {
    return availableSpace;
  },
};

function attachmentUri(kind, key) {
  const dir = new Directory(fixtureRoot, kind);
  dir.create();
  return new File(dir, key).uri;
}

const resolve = Module._resolveFilename;
const load = Module._load;
Module._resolveFilename = function (name, parent, ...args) {
  return resolve.call(
    this,
    name.startsWith("@/") ? path.join(root, "src", name.slice(2)) : name,
    parent,
    ...args,
  );
};
require.extensions[".ts"] = (module, file) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(file, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
      fileName: file,
    }).outputText,
    file,
  );

function makeDrizzleContext(db) {
  return drizzle({
    prepareSync(query) {
      return {
        executeSync(params) {
          const stmt = db.prepare(query);
          if (/^\s*select/i.test(query)) {
            const rows = stmt.all(...params);
            return { getAllSync: () => rows, getFirstSync: () => rows[0] };
          }
          return stmt.run(...params);
        },
        executeForRawResultSync(params) {
          const rows = db.prepare(query).all(...params);
          return { getAllSync: () => rows.map(Object.values) };
        },
      };
    },
  });
}

Module._load = function (name, ...args) {
  if (name === "expo-sqlite") return {};
  if (name === "expo-constants")
    return { default: { expoConfig: { version: "1.8.0" } } };
  if (name === "expo-crypto") {
    return {
      randomUUID: () => crypto.randomUUID(),
      getRandomBytesAsync: async (size) => crypto.randomBytes(size),
    };
  }
  if (name === "expo-file-system") {
    return {
      File,
      Directory,
      Paths,
      FileMode: { ReadOnly: "r", WriteOnly: "w" },
    };
  }
  if (name === "@/infrastructure/telemetry") {
    return { logTelemetryEvent: () => {} };
  }
  if (name === "@/infrastructure/database") {
    return {
      createDatabaseSnapshot: async () => snapshotBytes,
      withSnapshotDatabase: async (bytes, action) => {
        snapshotOpenCount++;
        const file = path.join(
          fixtureRoot,
          "snapshot-" + crypto.randomUUID() + ".db",
        );
        fs.writeFileSync(file, bytes);
        const db = new DatabaseSync(file);
        try {
          return await action(makeDrizzleContext(db), {
            serializeAsync: async () => new Uint8Array(fs.readFileSync(file)),
          });
        } finally {
          db.close();
        }
      },
    };
  }
  if (name === "@/modules/notes") {
    return {
      ...require("../../notes/services/backup-attachments.service.ts"),
      getNoteBackupAttachmentUri: (key) => attachmentUri("note", key),
    };
  }
  if (name === "@/modules/transactions") {
    return {
      ...require("../../transactions/services/backup-attachments.service.ts"),
      getTransactionBackupAttachmentUri: (key) =>
        attachmentUri("transaction", key),
    };
  }
  if (name === "./note-attachment-storage.service") {
    return { getNoteAttachmentLocalUri: (key) => attachmentUri("note", key) };
  }
  if (name === "./transaction-attachment-storage.service") {
    return {
      getTransactionAttachmentLocalUri: (key) =>
        attachmentUri("transaction", key),
    };
  }
  return load.call(this, name, ...args);
};

const { drizzle } = require("drizzle-orm/expo-sqlite");
const { createBackupArchive } = require("../services/create-backup-archive.service.ts");
const { createLocalBackup } = require("../services/create-local-backup.service.ts");
const { listLocalBackupFiles } = require("../repositories/local-backup-files.repository.ts");
const {
  PortableBackupError,
  isRecoverableAttachmentBackupError,
} = require("../utils/portable-backup.ts");
const { readDatabaseBackup } = require("../utils/backup-format.ts");

function createFixture({
  missingReceipt = false,
  changedReceipt = false,
  oversizedSizeBytes = null,
  invalidStorageKey = null,
} = {}) {
  fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), "finance-impf05-"));
  snapshotOpenCount = 0;
  availableSpace = 1024 * 1024 * 1024;

  const dbPath = path.join(fixtureRoot, "workspace.db");
  const db = new DatabaseSync(dbPath);
  const receiptBytes = new Uint8Array([10, 20, 30, 40]);
  db.exec(
    "CREATE TABLE note_attachments(id TEXT PRIMARY KEY,storage_key TEXT,size_bytes INTEGER,sha256 TEXT,deleted_at INTEGER)",
  );
  db.exec(
    "CREATE TABLE transaction_attachments(id TEXT PRIMARY KEY,storage_key TEXT,size_bytes INTEGER,sha256 TEXT,deleted_at INTEGER)",
  );
  const key = invalidStorageKey ?? "receipt.jpg";
  const size = oversizedSizeBytes ?? receiptBytes.length;
  db.prepare(
    "INSERT INTO transaction_attachments VALUES ('t1',?,?,?,NULL)",
  ).run(key, size, sha256Hex(receiptBytes));
  db.close();

  if (!missingReceipt && !invalidStorageKey) {
    fs.writeFileSync(
      attachmentUri("transaction", key),
      changedReceipt ? new Uint8Array([99, 98, 97, 96]) : receiptBytes,
    );
  }

  snapshotBytes = new Uint8Array(fs.readFileSync(dbPath));
}

afterEach(() => {
  if (fixtureRoot) cleanupDir(fixtureRoot);
  fixtureRoot = undefined;
  availableSpace = 1024 * 1024 * 1024;
});

test("IMP-F05: strict policy rejects missing, changed, and oversized attachments with typed PortableBackupError", async () => {
  createFixture({ missingReceipt: true });
  await assert.rejects(
    createBackupArchive(null, new Date(), { attachmentPolicy: "strict" }),
    (error) =>
      error instanceof PortableBackupError &&
      isRecoverableAttachmentBackupError(error) &&
      error.code === "attachment-missing-or-changed",
  );

  cleanupDir(fixtureRoot);
  createFixture({ changedReceipt: true });
  await assert.rejects(
    createBackupArchive(null, new Date(), { attachmentPolicy: "strict" }),
    (error) =>
      error instanceof PortableBackupError &&
      isRecoverableAttachmentBackupError(error) &&
      error.code === "attachment-missing-or-changed",
  );

  cleanupDir(fixtureRoot);
  createFixture({ oversizedSizeBytes: 33 * 1024 * 1024 });
  await assert.rejects(
    createBackupArchive(null, new Date(), { attachmentPolicy: "strict" }),
    (error) =>
      error instanceof PortableBackupError &&
      isRecoverableAttachmentBackupError(error) &&
      error.code === "portable-size-limit",
  );
});

test("IMP-F05: allow-records-only-fallback degrades only for classified attachment errors, never for invalid metadata", async () => {
  createFixture({ missingReceipt: true });
  const archive = await createBackupArchive(null, new Date(), {
    attachmentPolicy: "allow-records-only-fallback",
  });
  assert.equal(archive.attachmentCoverage, "legacy-records-only");
  assert.equal(archive.attachmentFallbackReason, "attachment-missing-or-changed");
  const parsed = await readDatabaseBackup(archive.bytes, null);
  assert.equal(parsed.attachments, undefined);
  assert.deepEqual([...parsed.database], [...snapshotBytes]);

  cleanupDir(fixtureRoot);
  createFixture({ invalidStorageKey: "../escape.jpg" });
  await assert.rejects(
    createBackupArchive(null, new Date(), {
      attachmentPolicy: "allow-records-only-fallback",
    }),
    /invalid attachment/,
  );
});

test("IMP-F05: explicit records-only policy skips attachment packing work and produces readable records-only safety backup", async () => {
  createFixture({ missingReceipt: true });
  const saved = await createLocalBackup(null, "safety", {
    attachmentPolicy: "records-only",
  });
  assert.equal(snapshotOpenCount, 0, "records-only mode must skip withSnapshotDatabase attachment scan");
  assert.equal(saved.attachmentCoverage, "legacy-records-only");
  assert.equal(saved.attachmentFallbackReason, "skipped");
  const diskBytes = new Uint8Array(fs.readFileSync(saved.uri));
  const parsed = await readDatabaseBackup(diskBytes, null);
  assert.equal(parsed.attachments, undefined);
  assert.deepEqual([...parsed.database], [...snapshotBytes]);
});

test("IMP-F05: insufficient disk space throws typed insufficient-storage error and safety backups prune to retention limit", async () => {
  createFixture();
  availableSpace = 100;
  await assert.rejects(
    createLocalBackup(null, "safety", { attachmentPolicy: "strict" }),
    (error) =>
      error instanceof PortableBackupError &&
      error.code === "insufficient-storage",
  );

  availableSpace = 1024 * 1024 * 1024;
  for (let i = 0; i < 12; i++) {
    await createLocalBackup(null, "safety", { attachmentPolicy: "strict" });
  }
  const files = await listLocalBackupFiles();
  const safetyFiles = files.filter((file) => file.kind === "safety");
  assert.equal(safetyFiles.length, 10, "Safety backups must be bounded to latest 10 copies");
  assert.ok(safetyFiles.every((file) => file.attachmentCoverage === "included"));
});
