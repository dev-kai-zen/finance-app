const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "../../..");
let sqlite;
let database;
let tempDocDir;
let reminderInvalidations = [];

const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

const createMock = () => {
  const fn = () => createMock();
  return new Proxy(fn, {
    get(_target, property) {
      if (property === Symbol.toPrimitive) return () => "";
      if (property === "create") return (value) => value;
      if (property === "panHandlers") return {};
      return createMock();
    },
  });
};

// Lightweight real-filesystem shim for expo-file-system so createNote & post-commit
// attachment deletion exercise real files on disk in a temp directory.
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
  if (
    request.startsWith("expo") ||
    request.startsWith("@expo") ||
    request.startsWith("react-native") ||
    request.startsWith("lucide-react-native")
  ) {
    return createMock();
  }
  if (
    request === "@/infrastructure/database/client" ||
    (request === "./client" && parent?.filename?.includes(path.join("infrastructure", "database")))
  ) {
    return {
      DATABASE_NAME: "finance.db",
      get db() {
        return database;
      },
    };
  }
  if (request === "@/infrastructure/database/staged-transaction") {
    class StagedDatabaseChangedError extends Error {}
    return {
      StagedDatabaseChangedError,
      withStagedDatabaseTransaction: async (work) => {
        sqlite.exec("BEGIN");
        try {
          const result = await work(database);
          sqlite.exec("COMMIT");
          return result;
        } catch (error) {
          sqlite.exec("ROLLBACK");
          throw error;
        }
      },
    };
  }
  if (
    request.endsWith("database-provider") ||
    request.includes("drizzle/migrations")
  ) {
    return {};
  }
  if (request === "@/modules/local-backup") {
    return {
      PortableBackupError: class PortableBackupError extends Error {},
      isRecoverableAttachmentBackupError: () => false,
      createLocalBackup: async () => ({ attachmentCoverage: "included" }),
    };
  }
  if (request === "@/modules/pro") {
    return {
      PRO_LIMITS: { FREE_MAX_ACCOUNTS: 5, FREE_MAX_NOTES: 20 },
      getCurrentProStatus: () => ({ isPro: false }),
    };
  }
  if (request === "@/modules/notifications") {
    return {
      cancelGoalReminder: async () => {},
      invalidateGoalReminders: () => {
        reminderInvalidations.push("goals");
      },
      invalidateScheduledReminders: () => {
        reminderInvalidations.push("scheduledTransactions");
      },
      invalidateReminderDomains: (domains) => {
        reminderInvalidations.push(...domains);
      },
    };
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
const workspace = require("@/modules/onboarding/services/workspace.service");
const { createNote } = require("@/modules/notes");
const { prepareWorkspaceCategories } = require("@/modules/categories");
const { commitImport } = require("@/modules/data-import/services/commit-import.service");
const { getImportCatalog } = require("@/modules/data-import/services/import-catalog.service");
const { parseCsv, suggestColumns } = require("@/modules/data-import/utils/csv");
const { importDigest } = require("@/modules/data-import/utils/import-preview");
const { prepareImportPreview } = require("@/modules/data-import/services/prepare-import-preview.service");
const journal = require(path.join(root, "../drizzle/meta/_journal.json"));
const migrations = journal.entries.map((entry) => ({
  sql: fs
    .readFileSync(path.join(root, "../drizzle", `${entry.tag}.sql`), "utf8")
    .split("--> statement-breakpoint"),
  folderMillis: entry.when,
  hash: "",
  bps: true,
}));

function aliasSelectColumns(query) {
  const selectMatch = /^\s*select\s+/i.exec(query);
  if (!selectMatch) return query;
  const selectStart = selectMatch[0].length;
  let depth = 0;
  let quote = null;
  let fromStart = -1;

  for (let index = selectStart; index < query.length; index += 1) {
    const char = query[index];
    if (quote) {
      if (char === quote && query[index - 1] !== "\\") quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") quote = char;
    else if (char === "(") depth += 1;
    else if (char === ")") depth -= 1;
    else if (depth === 0 && /^\sfrom\s/i.test(query.slice(index))) {
      fromStart = index;
      break;
    }
  }

  if (fromStart < 0) return query;
  const selectList = query.slice(selectStart, fromStart);
  const columns = [];
  let columnStart = 0;
  depth = 0;
  quote = null;
  for (let index = 0; index <= selectList.length; index += 1) {
    const char = selectList[index];
    if (quote) {
      if (char === quote && selectList[index - 1] !== "\\") quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") quote = char;
    else if (char === "(") depth += 1;
    else if (char === ")") depth -= 1;
    else if ((char === "," && depth === 0) || index === selectList.length) {
      columns.push(selectList.slice(columnStart, index).trim());
      columnStart = index + 1;
    }
  }

  return `${query.slice(0, selectStart)}${columns
    .map(
      (column, index) =>
        `${column.replace(/\s+as\s+"[^"]+"\s*$/i, "")} AS "__raw_${index}"`,
    )
    .join(", ")}${query.slice(fromStart)}`;
}

function connect() {
  tempDocDir = fs.mkdtempSync(path.join(os.tmpdir(), "kaizen-onb-f03-"));
  reminderInvalidations = [];
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys=ON");
  database = drizzle(
    {
      prepareSync(query) {
        return {
          executeSync(params) {
            const statement = sqlite.prepare(query);
            if (
              /^\s*(select|pragma|with)\b/i.test(query) ||
              /\breturning\b/i.test(query)
            ) {
              const rows = statement.all(...params);
              return {
                getAllSync: () => rows,
                getFirstSync: () => rows[0] ?? null,
              };
            }
            const result = statement.run(...params);
            return {
              changes: Number(result.changes),
              lastInsertRowId: Number(result.lastInsertRowid),
            };
          },
          executeForRawResultSync(params) {
            const rows = sqlite
              .prepare(aliasSelectColumns(query))
              .all(...params);
            return { getAllSync: () => rows.map((row) => Object.values(row)) };
          },
        };
      },
    },
    { schema },
  );
  database.dialect.migrate(migrations, database.session);
  sqlite.exec(`
    INSERT OR IGNORE INTO currencies (code, name, symbol, minor_unit_exponent, is_active, created_at, updated_at)
    VALUES
      ('PHP', 'Philippine Peso', '₱', 2, 1, 0, 0),
      ('USD', 'US Dollar', '$', 2, 1, 0, 0);
  `);
}

function countTable(table) {
  return sqlite.prepare(`SELECT count(*) AS count FROM "${table}"`).get().count;
}

async function seedPracticeRecordsInCurrentWorkspace() {
  // 1. Plain note via real createNote
  const plainNote = await createNote({
    title: "Practice only",
    content: "Fictional sample note",
  });

  // 2. Note with real attachment file on disk via real createNote
  const sourceImage = path.join(tempDocDir, "source-receipt.jpg");
  fs.writeFileSync(sourceImage, Buffer.from("fake-jpeg-bytes-for-test"));
  const attachedNote = await createNote({
    title: "Practice receipt",
    content: "Attached image",
    attachments: [
      {
        uri: sourceImage,
        name: "receipt.jpg",
        mimeType: "image/jpeg",
        sizeBytes: 24,
      },
    ],
  });
  assert.equal(attachedNote.attachments.length, 1);
  const storedAttachmentUri = attachedNote.attachments[0].uri;
  assert.equal(fs.existsSync(storedAttachmentUri), true);

  // 3. Practice label, subscription, and budget on protected system "Others" category
  const systemCategory = sqlite
    .prepare("SELECT id FROM categories WHERE is_system = 1 LIMIT 1")
    .get();
  assert.ok(systemCategory, "Expected seeded system Others category");

  sqlite.prepare(`
    INSERT INTO labels (id, name, color, sort_order, is_archived, created_at, updated_at)
    VALUES ('lbl-sample-1', 'Practice Tag', '#ff0000', 0, 0, 1, 1)
  `).run();
  sqlite.prepare(`
    INSERT INTO subscriptions (
      id, name, status, amount_minor_units, currency_code, billing_cycle,
      billing_cycle_interval, first_billing_date, next_renewal_date,
      auto_post, reminder_lead_days, created_at, updated_at
    ) VALUES (
      'sub-sample-1', 'Practice Stream', 'active', 49900, 'PHP', 'monthly',
      1, 1700000000000, 1702592000000, 0, '[1,3]', 1, 1
    )
  `).run();
  sqlite.prepare(`
    INSERT INTO category_budgets (
      id, category_id, is_enabled, amount_minor_units, currency_code,
      frequency, start_date, allow_rollover, rollover_mode, notify_on_exceeded,
      created_at, updated_at
    ) VALUES (
      'bud-sys-others', ?, 1, 500000, 'PHP',
      'monthly', 1700000000000, 0, 'positive_only', 1, 1, 1
    )
  `).run(systemCategory.id);
  sqlite.exec(`
    INSERT OR REPLACE INTO settings (key, value, updated_at)
    VALUES
      ('app_language', 'es', 1),
      ('default_expense_account_id', 'sample:account:wallet', 1);
  `);

  return { plainNote, attachedNote, storedAttachmentUri };
}

beforeEach(connect);

afterEach(() => {
  sqlite.close();
  fs.rmSync(tempDocDir, { recursive: true, force: true });
});

test("ONB-F03: rollback during sample exit preserves sample notes, attachment files, subscriptions, labels, and budgets; manual exit clears them atomically", async () => {
  await workspace.loadSampleWorkspace();
  const { storedAttachmentUri } = await seedPracticeRecordsInCurrentWorkspace();

  // Pre-commit fault during Manual transition -> full rollback AND attachment file survives!
  sqlite.exec(
    "CREATE TRIGGER fail_manual_transition BEFORE INSERT ON settings WHEN NEW.key = 'onboarding.status' AND NEW.value = 'completed' BEGIN SELECT RAISE(ABORT, 'transition aborted'); END;",
  );
  await assert.rejects(workspace.completeManualSetup(), /transition aborted/);
  assert.equal(countTable("notes"), 2);
  assert.equal(countTable("note_attachments"), 1);
  assert.equal(fs.existsSync(storedAttachmentUri), true, "Attachment file must survive rolled-back transition");
  assert.equal(countTable("subscriptions"), 1);
  assert.equal(countTable("labels"), 1);
  assert.equal(countTable("category_budgets"), 1);
  assert.equal(workspace.initializeWorkspaceState().mode, "sample");

  // Clear fault and complete Manual setup -> all sample practice records & files removed; app preferences kept.
  sqlite.exec("DROP TRIGGER fail_manual_transition");
  const state = await workspace.completeManualSetup();
  assert.equal(state.mode, "personal");
  assert.equal(state.setupStrategy, "manual");
  assert.equal(countTable("notes"), 0);
  assert.equal(countTable("note_attachments"), 0);
  assert.equal(fs.existsSync(storedAttachmentUri), false, "Attachment file must be deleted after commit");
  assert.equal(countTable("subscriptions"), 0);
  assert.equal(countTable("labels"), 0);
  assert.equal(countTable("category_budgets"), 0);
  assert.equal(
    sqlite.prepare("SELECT value FROM settings WHERE key = 'app_language'").get().value,
    "es",
  );
  assert.equal(
    sqlite.prepare("SELECT value FROM settings WHERE key = 'default_expense_account_id'").get(),
    undefined,
  );
  assert.ok(reminderInvalidations.includes("subscriptions"));
  assert.deepEqual(sqlite.prepare("PRAGMA foreign_key_check").all(), []);
});

test("ONB-F03: sample exit via Recommended and Guided Custom clears sample notes, attachment files, subscriptions, labels, and budgets", async () => {
  // 1. Recommended exit
  await workspace.loadSampleWorkspace();
  const first = await seedPracticeRecordsInCurrentWorkspace();
  await workspace.completeRecommendedSetup();
  assert.equal(countTable("notes"), 0);
  assert.equal(countTable("note_attachments"), 0);
  assert.equal(fs.existsSync(first.storedAttachmentUri), false);
  assert.equal(countTable("subscriptions"), 0);
  assert.equal(countTable("labels"), 0);
  assert.equal(countTable("category_budgets"), 0);
  assert.deepEqual(sqlite.prepare("PRAGMA foreign_key_check").all(), []);

  // 2. Guided Custom exit
  sqlite.close();
  fs.rmSync(tempDocDir, { recursive: true, force: true });
  connect();
  await workspace.loadSampleWorkspace();
  const second = await seedPracticeRecordsInCurrentWorkspace();
  await workspace.completeGuidedSetup({
    currencyCode: "USD",
    account: { name: "Personal Wallet", template: "cash", openingAmount: "50.00" },
  });
  assert.equal(countTable("notes"), 0);
  assert.equal(countTable("note_attachments"), 0);
  assert.equal(fs.existsSync(second.storedAttachmentUri), false);
  assert.equal(countTable("subscriptions"), 0);
  assert.equal(countTable("labels"), 0);
  assert.equal(countTable("category_budgets"), 0);
  assert.equal(countTable("accounts"), 1);
  assert.deepEqual(sqlite.prepare("PRAGMA foreign_key_check").all(), []);
});

test("ONB-F03: sample exit via Guided Import clears sample notes, attachment files, and sibling records after commit while surviving rollback", async () => {
  await workspace.loadSampleWorkspace();
  const { storedAttachmentUri } = await seedPracticeRecordsInCurrentWorkspace();

  const csv = [
    "Account,Opening Balance,Opening Date",
    "Imported Cash,100.00,2026-01-01",
  ].join("\n");
  const document = parseCsv(csv);
  const hash = importDigest(csv);
  const catalog = getImportCatalog();
  const assetType = catalog.accountTypes.find((t) => t.accountGroup === "asset");
  const options = {
    kind: "accounts",
    source: "CSV",
    columns: suggestColumns(document.headers),
    dateFormat: "ymd",
    decimal: ".",
    defaultCurrency: "USD",
    defaultAccount: "",
    transferMode: "single",
    decisions: {},
    accounts: {
      "imported cash": {
        existingId: "",
        name: "Imported Cash",
        accountTypeId: assetType.id,
        currency: "USD",
        openingBalance: "100.00",
        balanceDate: "2026-01-01",
      },
    },
    categories: {},
  };
  const preview = prepareImportPreview(document, options, catalog, hash, {
    isPro: false,
    maxActiveAccounts: 5,
  });
  assert.equal(preview.ready, true);

  // Inject rollback during import commit -> sample notes & attachment file must stay intact.
  sqlite.exec(
    "CREATE TRIGGER fail_import_batch BEFORE INSERT ON import_batches BEGIN SELECT RAISE(ABORT, 'import rollback'); END;",
  );
  await assert.rejects(
    commitImport(document, options, hash, "accounts.csv", preview.signature, {
      allowOnboarding: true,
    }),
    /import rollback/,
  );
  assert.equal(countTable("notes"), 2);
  assert.equal(countTable("note_attachments"), 1);
  assert.equal(fs.existsSync(storedAttachmentUri), true);

  // Clear trigger and commit import -> sample records & files cleared; imported USD account kept.
  sqlite.exec("DROP TRIGGER fail_import_batch");
  const result = await commitImport(document, options, hash, "accounts.csv", preview.signature, {
    allowOnboarding: true,
  });
  assert.equal(result.imported, 1);
  assert.equal(countTable("notes"), 0);
  assert.equal(countTable("note_attachments"), 0);
  assert.equal(fs.existsSync(storedAttachmentUri), false);
  assert.equal(countTable("subscriptions"), 0);
  assert.equal(countTable("labels"), 0);
  assert.equal(countTable("category_budgets"), 0);
  assert.equal(countTable("accounts"), 1);
  assert.deepEqual(sqlite.prepare("PRAGMA foreign_key_check").all(), []);
});

test("ONB-F03: fresh and legacy personal workspaces never clear existing notes, attachment files, subscriptions, labels, or budgets", async () => {
  // Fresh pending workspace (NOT sample mode) with existing records
  prepareWorkspaceCategories("manual", database);
  const { storedAttachmentUri } = await seedPracticeRecordsInCurrentWorkspace();
  await workspace.completeGuidedSetup({
    currencyCode: "USD",
    account: { name: "Fresh Cash", template: "cash", openingAmount: "10.00" },
  });

  assert.equal(countTable("notes"), 2);
  assert.equal(countTable("note_attachments"), 1);
  assert.equal(fs.existsSync(storedAttachmentUri), true);
  assert.equal(countTable("subscriptions"), 1);
  assert.equal(countTable("labels"), 1);
  assert.equal(countTable("category_budgets"), 1);

  // Legacy adoption workspace (no onboarding.status row, existing account + note)
  sqlite.close();
  fs.rmSync(tempDocDir, { recursive: true, force: true });
  connect();
  prepareWorkspaceCategories("manual", database);
  const legacy = await seedPracticeRecordsInCurrentWorkspace();
  const legacyAccountType = sqlite
    .prepare("SELECT id FROM account_types WHERE account_group = 'asset' LIMIT 1")
    .get();
  sqlite.prepare(`
    INSERT INTO accounts (
      id, account_type_id, name, currency_code, opening_balance_minor_units,
      opening_balance_at, starting_balance_locked, hide_from_selection,
      hide_from_reports, pocket_enabled, is_archived, sort_order, created_at, updated_at
    ) VALUES (
      'legacy-acct', ?, 'Legacy Bank', 'PHP', 100000,
      1700000000000, 0, 0, 0, 0, 0, 0, 1, 1
    )
  `).run(legacyAccountType.id);
  const adopted = workspace.initializeWorkspaceState();
  assert.equal(adopted.status, "completed");
  assert.equal(adopted.mode, "personal");
  assert.equal(countTable("notes"), 2);
  assert.equal(countTable("note_attachments"), 1);
  assert.equal(fs.existsSync(legacy.storedAttachmentUri), true);
  assert.equal(countTable("subscriptions"), 1);
  assert.equal(countTable("labels"), 1);
  assert.equal(countTable("category_budgets"), 1);
});
