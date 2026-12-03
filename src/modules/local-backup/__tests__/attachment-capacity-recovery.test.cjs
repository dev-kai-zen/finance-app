const { loadTranslations } = require("../../../../scripts/load-translation-module.cjs");
const { test, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const crypto = require("node:crypto");
const vm = require("node:vm");
const Module = require("node:module");
const ts = require("typescript");
const { DatabaseSync } = require("node:sqlite");

const root = path.resolve(__dirname, "../../../..");
let fixtureRoot;
let availableSpace = 1024 * 1024 * 1024;
let snapshotBytes = new Uint8Array();
let observedQueries = [];

const sha256Hex = (bytes) =>
  crypto.createHash("sha256").update(bytes).digest("hex");

function cleanupDir(dir) {
  const target = path.resolve(dir);
  assert.ok(target.startsWith(path.resolve(os.tmpdir()) + path.sep));
  assert.ok(target.includes("finance-lbf05-"));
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
    fs.mkdirSync(path.dirname(this.uri), { recursive: true });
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
          observedQueries.push({ query, params });
          const stmt = db.prepare(query);
          if (/^\s*select/i.test(query)) {
            const rows = stmt.all(...params);
            return { getAllSync: () => rows, getFirstSync: () => rows[0] };
          }
          return stmt.run(...params);
        },
        executeForRawResultSync(params) {
          observedQueries.push({ query, params });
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
const {
  createPortableSnapshot,
  prepareBackupRestore,
} = require("../services/backup-attachments.service.ts");
const {
  PortableBackupError,
  isRecoverableAttachmentBackupError,
  packPortableBackup,
  unpackPortableBackup,
} = require("../utils/portable-backup.ts");
const { readDatabaseBackup } = require("../utils/backup-format.ts");

function createWorkspaceFixture({
  noteCount = 0,
  transactionCount = 0,
  writeFiles = false,
  longIds = false,
  corruptRow = null,
} = {}) {
  fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), "finance-lbf05-"));
  observedQueries = [];
  availableSpace = 1024 * 1024 * 1024;

  const emptyBytes = new Uint8Array(0);
  const emptyHash = sha256Hex(emptyBytes);
  const dbPath = path.join(fixtureRoot, "workspace.db");
  const db = new DatabaseSync(dbPath);
  db.exec(
    "CREATE TABLE note_attachments(id TEXT PRIMARY KEY,storage_key TEXT,size_bytes INTEGER,sha256 TEXT,deleted_at INTEGER)",
  );
  db.exec(
    "CREATE TABLE transaction_attachments(id TEXT PRIMARY KEY,storage_key TEXT,size_bytes INTEGER,sha256 TEXT,deleted_at INTEGER)",
  );

  const insertNote = db.prepare(
    "INSERT INTO note_attachments VALUES (?,?,?,?,NULL)",
  );
  const insertTx = db.prepare(
    "INSERT INTO transaction_attachments VALUES (?,?,?,?,NULL)",
  );

  db.exec("BEGIN");
  for (let i = 0; i < noteCount; i++) {
    const suffix = String(i).padStart(4, "0");
    const id = longIds ? `note-attachment-uuid-00000000-${suffix}` : `n${suffix}`;
    const key = longIds
      ? `note-storage-key-00000000-${suffix}.jpg`
      : `n${suffix}.jpg`;
    insertNote.run(id, key, 0, emptyHash);
    if (writeFiles) {
      fs.writeFileSync(attachmentUri("note", key), emptyBytes);
    }
  }
  for (let i = 0; i < transactionCount; i++) {
    const suffix = String(i).padStart(4, "0");
    const id = longIds ? `tx-attachment-uuid-0000000000-${suffix}` : `t${suffix}`;
    const key = longIds
      ? `tx-storage-key-0000000000-${suffix}.jpg`
      : `t${suffix}.jpg`;
    insertTx.run(id, key, 0, emptyHash);
    if (writeFiles) {
      fs.writeFileSync(attachmentUri("transaction", key), emptyBytes);
    }
  }
  if (corruptRow) {
    const stmt = corruptRow.kind === "note" ? insertNote : insertTx;
    stmt.run(
      corruptRow.id,
      corruptRow.storageKey,
      corruptRow.sizeBytes ?? 0,
      corruptRow.sha256 ?? emptyHash,
    );
  }
  db.exec("COMMIT");
  db.close();

  snapshotBytes = new Uint8Array(fs.readFileSync(dbPath));
  return { emptyHash };
}

afterEach(() => {
  if (fixtureRoot) cleanupDir(fixtureRoot);
  fixtureRoot = undefined;
  observedQueries = [];
  availableSpace = 1024 * 1024 * 1024;
});

test("LB-F05: exact 5,000 per-owner boundary passes count and manifest checks for notes and transactions", async () => {
  for (const spec of [
    { noteCount: 5000, transactionCount: 0, label: "notes" },
    { noteCount: 0, transactionCount: 5000, label: "transactions" },
  ]) {
    if (fixtureRoot) cleanupDir(fixtureRoot);
    // Keep files unwritten so we verify all 5,000 rows clear both the per-owner
    // count check and the 1 MiB manifest check and reach file reading cleanly.
    createWorkspaceFixture({ ...spec, writeFiles: false, longIds: false });

    await assert.rejects(
      createBackupArchive(null, new Date(), { attachmentPolicy: "strict" }),
      (error) =>
        error instanceof PortableBackupError &&
        error.code === "attachment-missing-or-changed",
      `${spec.label} 5,000 attachments must pass count and manifest limits and reach file read`,
    );

    const completionProbe = observedQueries.find(
      (q) => q.params.at(-1) === 1 && /limit \?/i.test(q.query),
    );
    assert.ok(
      completionProbe,
      `${spec.label} exact 5,000 boundary should probe at most 1 row for overflow`,
    );
  }
});

test("LB-F05: 5,001 per owner throws recoverable portable-attachment-limit and degrades under allow-records-only-fallback", async () => {
  for (const spec of [
    { noteCount: 5001, transactionCount: 0, label: "notes" },
    { noteCount: 0, transactionCount: 5001, label: "transactions" },
  ]) {
    if (fixtureRoot) cleanupDir(fixtureRoot);
    createWorkspaceFixture({ ...spec, writeFiles: false, longIds: false });

    await assert.rejects(
      createBackupArchive(null, new Date(), { attachmentPolicy: "strict" }),
      (error) =>
        error instanceof PortableBackupError &&
        error.code === "portable-attachment-limit" &&
        isRecoverableAttachmentBackupError(error),
      `${spec.label} 5,001 attachments must classify as recoverable portable-attachment-limit`,
    );

    const overflowProbe = observedQueries.find(
      (q) => q.params.at(-1) === 1 && /limit \?/i.test(q.query),
    );
    assert.ok(
      overflowProbe,
      `${spec.label} overflow check should probe at most 1 row past 5,000`,
    );

    const fallback = await createBackupArchive(null, new Date(), {
      attachmentPolicy: "allow-records-only-fallback",
    });
    assert.equal(fallback.attachmentCoverage, "legacy-records-only");
    assert.equal(
      fallback.attachmentFallbackReason,
      "portable-attachment-limit",
    );
    const parsed = await readDatabaseBackup(fallback.bytes, null);
    assert.equal(parsed.attachments, undefined);
    assert.deepEqual([...parsed.database], [...snapshotBytes]);
  }
});

test("LB-F05: combined manifest >1 MiB with <=5,000 per owner classifies as recoverable portable-attachment-limit", async () => {
  // 2,800 notes + 2,800 transactions = 5,600 total entries, each owner <= 5,000,
  // 0 bytes of file payloads, serialized JSON manifest > 1 MiB.
  createWorkspaceFixture({
    noteCount: 2800,
    transactionCount: 2800,
    writeFiles: false,
    longIds: true,
  });

  await assert.rejects(
    createBackupArchive(null, new Date(), { attachmentPolicy: "strict" }),
    (error) =>
      error instanceof PortableBackupError &&
      error.code === "portable-attachment-limit" &&
      isRecoverableAttachmentBackupError(error),
  );

  const fallback = await createBackupArchive(null, new Date(), {
    attachmentPolicy: "allow-records-only-fallback",
  });
  assert.equal(fallback.attachmentCoverage, "legacy-records-only");
  assert.equal(fallback.attachmentFallbackReason, "portable-attachment-limit");
  const parsed = await readDatabaseBackup(fallback.bytes, null);
  assert.equal(parsed.attachments, undefined);
  assert.deepEqual([...parsed.database], [...snapshotBytes]);
});

test("LB-F05: zero-byte valid attachments round-trip through pack, unpack, and prepareBackupRestore", async () => {
  const { emptyHash } = createWorkspaceFixture({
    noteCount: 1,
    transactionCount: 1,
    writeFiles: true,
  });

  const packed = await createPortableSnapshot(snapshotBytes);
  const unpacked = await unpackPortableBackup(packed);
  assert.equal(unpacked.attachments.length, 2);
  assert.equal(unpacked.attachments[0].bytes.length, 0);
  assert.equal(unpacked.attachments[1].bytes.length, 0);

  const restoredDbBytes = await prepareBackupRestore({
    ...unpacked,
    createdAt: new Date(),
    appVersion: "1.8.0",
  });
  const restoredPath = path.join(fixtureRoot, "restored-zero.db");
  fs.writeFileSync(restoredPath, restoredDbBytes);
  const db = new DatabaseSync(restoredPath);
  try {
    const noteRow = db.prepare("SELECT * FROM note_attachments").get();
    const txRow = db.prepare("SELECT * FROM transaction_attachments").get();
    assert.equal(noteRow.size_bytes, 0);
    assert.equal(noteRow.sha256, emptyHash);
    assert.equal(fs.statSync(attachmentUri("note", noteRow.storage_key)).size, 0);
    assert.equal(txRow.size_bytes, 0);
    assert.equal(txRow.sha256, emptyHash);
    assert.equal(
      fs.statSync(attachmentUri("transaction", txRow.storage_key)).size,
      0,
    );
  } finally {
    db.close();
  }
});

test("LB-F05: corrupt metadata and tampered unpack/restore manifests remain strictly non-recoverable", async () => {
  // 1. Corrupt storage key even when combined manifest would also exceed 1 MiB
  createWorkspaceFixture({
    noteCount: 2800,
    transactionCount: 2800,
    writeFiles: false,
    longIds: true,
    corruptRow: {
      kind: "transaction",
      id: "corrupt-1",
      storageKey: "../escape.jpg",
    },
  });
  await assert.rejects(
    createBackupArchive(null, new Date(), {
      attachmentPolicy: "allow-records-only-fallback",
    }),
    (error) =>
      !isRecoverableAttachmentBackupError(error) &&
      /invalid attachment/i.test(error.message),
  );

  // 2. Duplicate storage key remains non-recoverable
  const emptyHash = sha256Hex(new Uint8Array(0));
  const dup = {
    id: "a1",
    kind: "note",
    storageKey: "dup.jpg",
    sizeBytes: 0,
    sha256: emptyHash,
  };
  await assert.rejects(
    packPortableBackup(new Uint8Array([1, 2, 3]), [dup, { ...dup, id: "a2" }], async () => {}),
    (error) =>
      !isRecoverableAttachmentBackupError(error) &&
      /duplicate/i.test(error.message),
  );

  // 3. Tampered unpack header claiming >1 MiB manifest remains invalid
  const tampered = new Uint8Array(32);
  tampered.set(new TextEncoder().encode("KAIZENF2"), 0);
  new DataView(tampered.buffer).setUint32(8, 1024 * 1024 + 1);
  await assert.rejects(
    unpackPortableBackup(tampered),
    (error) =>
      !isRecoverableAttachmentBackupError(error) &&
      /manifest is invalid/i.test(error.message),
  );

  // 4. Tampered restore DB with 5,001 attachment rows still fails prepareBackupRestore
  cleanupDir(fixtureRoot);
  createWorkspaceFixture({ noteCount: 5001, transactionCount: 0 });
  await assert.rejects(
    prepareBackupRestore({
      database: snapshotBytes,
      attachments: [],
      createdAt: new Date(),
      appVersion: "1.8.0",
    }),
    (error) =>
      !isRecoverableAttachmentBackupError(error) &&
      /too many attachments/i.test(error.message),
  );
});

test("LB-F05: useLocalBackup opens explicit records-only consent for portable-attachment-limit on create and restore", async () => {
  const slots = [];
  let cursor = 0;
  let effects = [];
  const react = {
    useState(initial) {
      const idx = cursor++;
      if (!(idx in slots)) {
        slots[idx] = typeof initial === "function" ? initial() : initial;
      }
      return [
        slots[idx],
        (next) => {
          slots[idx] = typeof next === "function" ? next(slots[idx]) : next;
        },
      ];
    },
    useRef(initial) {
      const idx = cursor++;
      if (!(idx in slots)) slots[idx] = { current: initial };
      return slots[idx];
    },
    useCallback(fn) {
      return fn;
    },
    useEffect(fn) {
      effects.push(fn);
    },
  };

  let createCalls = [];
  let restoreCalls = [];
  const code = ts.transpileModule(
    fs.readFileSync(
      path.join(root, "src/modules/local-backup/hooks/use-local-backup.ts"),
      "utf8",
    ),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    },
  ).outputText;

  const imports = {
    react,
    "expo-router": {
      useFocusEffect: react.useEffect,
    },
    "@/infrastructure/database": {
      subscribeToDatabaseReplacement: () => () => {},
    },
    "@/utils/schedule-after-paint": {
      scheduleAfterPaint: (fn) => {
        fn();
        return () => {};
      },
    },
    "@/modules/local-backup/repositories/local-backup-settings.repository": {
      DEFAULT_AUTOMATIC_BACKUP_CONFIG: {
        enabled: false,
        frequency: "daily",
        timeOfDay: "02:00",
        weekday: 0,
        dayOfMonth: 1,
      },
      getAutomaticBackupConfig: () => ({
        enabled: false,
        frequency: "daily",
        timeOfDay: "02:00",
        weekday: 0,
        dayOfMonth: 1,
      }),
    },
    "@/modules/local-backup/repositories/local-backup-files.repository": {
      listLocalBackupFiles: async () => [],
      getLatestLocalBackupSummary: async () => ({
        latestBackup: null,
        totalCount: 0,
      }),
    },
    "@/modules/local-backup/services/configure-automatic-local-backup.service": {
      configureAutomaticLocalBackup: async () => ({
        config: { enabled: false },
        initialBackupPromise: null,
      }),
    },
    "@/modules/local-backup/services/create-local-backup.service": {
      createLocalBackup: async (passphrase, kind, options) => {
        createCalls.push({ passphrase, kind, options });
        if (options?.attachmentPolicy === "strict") {
          throw new PortableBackupError(
            "portable-attachment-limit",
            "There are too many attachments for one portable backup.",
          );
        }
        return {
          id: "b1",
          uri: "/tmp/b1.kfb",
          name: "b1.kfb",
          createdAt: new Date(),
          size: 4096,
          kind,
          passwordProtected: Boolean(passphrase),
          attachmentCoverage: "legacy-records-only",
          attachmentFallbackReason: "skipped",
          valid: true,
        };
      },
    },
    "@/modules/local-backup/services/delete-local-backup.service": {
      deleteLocalBackup: async () => {},
    },
    "@/modules/local-backup/services/local-backup-events": {
      getAutomaticBackupStatus: () => ({ status: "idle", message: null, updatedAt: null }),
      clearAutomaticBackupStatus: () => {},
      subscribeToAutomaticBackupStatus: () => () => {},
      subscribeToLocalBackupChanges: () => () => {},
    },
    "@/modules/local-backup/services/pick-local-backup.service": {
      pickLocalBackupForRestore: async () => null,
    },
    "@/modules/local-backup/services/restore-local-backup.service": {
      consumeLocalRestoreNotice: () => null,
      restoreLocalBackup: async (uri, passphrase, options) => {
        restoreCalls.push({ uri, passphrase, options });
        if (!options?.allowRecordsOnlySafetyBackup) {
          throw new PortableBackupError(
            "portable-attachment-limit",
            "There are too many attachments for one portable backup.",
          );
        }
      },
    },
    "@/modules/local-backup/services/share-local-backup.service": {
      shareLocalBackup: async () => {},
    },
    "@/modules/local-backup/utils/portable-backup": {
      isRecoverableAttachmentBackupError,
    },
  };

  const exportsObj = {};
  vm.runInNewContext(code, {
    exports: exportsObj,
    Promise,
    Error,
    Date,
    Object,
    String,
    Boolean,
    Number,
    Array,
    require(name) {
      assert.ok(name in imports, `Unexpected import ${name}`);
      return imports[name];
    },
  });

  const render = () => {
    cursor = 0;
    effects = [];
    return exportsObj.useLocalBackup();
  };

  let hook = render();
  const initialEffects = effects;
  for (const fn of initialEffects) fn();
  await new Promise((r) => setTimeout(r, 0));

  // 1. Strict manual create triggers recordsOnlyPrompt with reason "portable-attachment-limit"
  const createFirst = await hook.createBackup(null);
  assert.equal(createFirst, false);
  hook = render();
  assert.equal(hook.recordsOnlyPrompt?.action, "create");
  assert.equal(hook.recordsOnlyPrompt?.reason, "portable-attachment-limit");
  assert.equal(hook.recordsOnlyPrompt?.passphrase, null);

  // 2. Explicit records-only retry succeeds with warning notice
  const createRetry = await hook.createBackup(null, { allowRecordsOnly: true });
  assert.equal(createRetry, true);
  assert.equal(createCalls.at(-1).options.attachmentPolicy, "records-only");
  hook = render();
  assert.equal(hook.recordsOnlyPrompt, null);
  assert.equal(hook.notice.variant, "warning");
  assert.match(hook.notice.message, /records-only/i);

  // 3. Strict local restore safety backup triggers recordsOnlyPrompt and succeeds after consent
  const candidate = {
    name: "older.kfb",
    uri: "/tmp/older.kfb",
    createdAt: new Date(),
    passwordProtected: false,
  };
  const restoreFirst = await hook.restoreBackup(candidate, null);
  assert.equal(restoreFirst, false);
  hook = render();
  assert.equal(hook.recordsOnlyPrompt?.action, "restore");
  assert.equal(hook.recordsOnlyPrompt?.reason, "portable-attachment-limit");
  assert.equal(hook.recordsOnlyPrompt?.passphrase, null);
  assert.equal(hook.recordsOnlyPrompt?.candidate, candidate);

  const restoreRetry = await hook.restoreBackup(candidate, null, {
    allowRecordsOnlySafetyBackup: true,
  });
  assert.equal(restoreRetry, true);
  assert.equal(restoreCalls.at(-1).options.allowRecordsOnlySafetyBackup, true);
});

test("LB-F05: data-import backupAttachmentLimit localization keys exist in en, fil, and es", () => {
  for (const [locale, { dataImport }] of Object.entries(loadTranslations())) {
    assert.match(dataImport.backupRecovery.messageAttachmentLimit, /\S/, `${locale} missing messageAttachmentLimit`);
    assert.match(dataImport.errors.backupAttachmentLimit, /\S/, `${locale} missing backupAttachmentLimit`);
  }
});
