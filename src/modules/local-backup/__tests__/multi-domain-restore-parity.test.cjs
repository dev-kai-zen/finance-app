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
let snapshotBytes = new Uint8Array();

const sha256Hex = (bytes) =>
  crypto.createHash("sha256").update(bytes).digest("hex");

function cleanupDir(dir) {
  const target = path.resolve(dir);
  assert.ok(target.startsWith(path.resolve(os.tmpdir()) + path.sep));
  assert.ok(target.includes("finance-parity-"));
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
  create() {
    fs.mkdirSync(path.dirname(this.uri), { recursive: true });
    fs.writeFileSync(this.uri, new Uint8Array());
  }
  delete() {
    assert.ok(path.resolve(this.uri).startsWith(fixtureRoot + path.sep));
    fs.unlinkSync(this.uri);
  }
  async move(destination) {
    fs.mkdirSync(path.dirname(destination.uri), { recursive: true });
    assert.equal(destination.exists, false);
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
    return 1024 * 1024 * 1024;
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
      CryptoDigestAlgorithm: { SHA256: "sha256" },
      randomUUID: () => crypto.randomUUID(),
      getRandomBytesAsync: async (size) => crypto.randomBytes(size),
      digest: async (_, bytes) =>
        Uint8Array.from(crypto.createHash("sha256").update(bytes).digest()).buffer,
      AESEncryptionKey: { import: async (bytes) => bytes },
      AESSealedData: { fromCombined: (bytes) => bytes },
      aesEncryptAsync: async (bytes, key, options) => {
        const iv = crypto.randomBytes(12);
        const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
        cipher.setAAD(options.additionalData);
        const output = Buffer.concat([
          iv,
          cipher.update(bytes),
          cipher.final(),
          cipher.getAuthTag(),
        ]);
        return { combined: async () => output };
      },
      aesDecryptAsync: async (bytes, key, options) => {
        const cipher = crypto.createDecipheriv(
          "aes-256-gcm",
          key,
          bytes.subarray(0, 12),
        );
        cipher.setAAD(options.additionalData);
        cipher.setAuthTag(bytes.subarray(bytes.length - 16));
        return Buffer.concat([
          cipher.update(bytes.subarray(12, -16)),
          cipher.final(),
        ]);
      },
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
const { readDatabaseBackup } = require("../utils/backup-format.ts");
const { prepareBackupRestore } = require("../services/backup-attachments.service.ts");

function applyAllDrizzleMigrations(db) {
  const journalPath = path.join(root, "drizzle/meta/_journal.json");
  const journal = JSON.parse(fs.readFileSync(journalPath, "utf8"));
  db.exec("PRAGMA foreign_keys = OFF;");
  for (const entry of journal.entries) {
    const sqlText = fs.readFileSync(
      path.join(root, "drizzle", `${entry.tag}.sql`),
      "utf8",
    );
    const statements = sqlText
      .split("--> statement-breakpoint")
      .map((s) => s.trim())
      .filter(Boolean);
    for (const stmt of statements) {
      db.exec(stmt);
    }
  }
  db.exec("PRAGMA foreign_keys = ON;");
  return journal.entries.length;
}

function seedMultiDomainWorkspace() {
  fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), "finance-parity-"));
  const dbPath = path.join(fixtureRoot, "source.db");
  const db = new DatabaseSync(dbPath);
  const now = Date.UTC(2026, 11, 1, 8, 0, 0);
  const receiptBytes = new TextEncoder().encode("receipt-jpeg-payload-v180");
  const noteDocBytes = new TextEncoder().encode("note-pdf-payload-v180");
  const receiptHash = sha256Hex(receiptBytes);
  const noteDocHash = sha256Hex(noteDocBytes);

  let migrationCount;
  try {
    migrationCount = applyAllDrizzleMigrations(db);

    db.exec("BEGIN");

    // 1. Account types (asset + liability — use distinct names to avoid colliding with migration-seeded defaults)
    const insertType = db.prepare(
      "INSERT INTO account_types (id, name, account_group, icon_key, hex_colors_id, is_system, sort_order, created_at, updated_at) VALUES (?,?,?,?,NULL,0,?,?,?)",
    );
    insertType.run("type-cash", "Parity Cash", "asset", "wallet", 100, now, now);
    insertType.run("type-bank", "Parity Bank", "asset", "landmark", 101, now, now);
    insertType.run("type-cc", "Parity Credit Card", "liability", "credit-card", 102, now, now);

    // 2. Accounts (PHP, USD, 3-decimal BHD, 0-decimal JPY, Credit Card, Archived)
    const insertAccount = db.prepare(
      "INSERT INTO accounts (id, account_type_id, name, note, icon_key, currency_code, opening_balance_minor_units, opening_balance_at, starting_balance_locked, hide_from_selection, hide_from_reports, pocket_enabled, maintaining_balance_minor_units, is_archived, sort_order, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,0,0,0,?,?,?,?,?,?)",
    );
    insertAccount.run("acc-php-cash", "type-cash", "PHP Cash", "Daily wallet", "wallet", "PHP", 100000, now, 1, null, 0, 0, now, now);
    insertAccount.run("acc-php-savings", "type-bank", "PHP Savings", null, "landmark", "PHP", 200000, now, 1, 50000, 0, 1, now, now);
    insertAccount.run("acc-php-cc", "type-cc", "Visa Platinum", null, "credit-card", "PHP", 0, now, 0, null, 0, 2, now, now);
    insertAccount.run("acc-usd-travel", "type-bank", "USD Travel", null, "landmark", "USD", 50000, now, 0, null, 0, 3, now, now);
    insertAccount.run("acc-bhd", "type-cash", "BHD Wallet", null, "wallet", "BHD", 1001, now, 0, null, 0, 4, now, now);
    insertAccount.run("acc-jpy", "type-cash", "JPY Cash", null, "wallet", "JPY", 10000, now, 0, null, 0, 5, now, now);
    insertAccount.run("acc-archived", "type-bank", "Old Closed Bank", null, "landmark", "PHP", 5000, now, 0, null, 1, 6, now, now);

    // 3. Pockets
    const insertPocket = db.prepare(
      "INSERT INTO pockets (id, account_id, name, is_archived, sort_order, created_at, updated_at) VALUES (?,?,?,?,?,?,?)",
    );
    insertPocket.run("pkt-groceries", "acc-php-cash", "Groceries", 0, 0, now, now);
    insertPocket.run("pkt-emergency", "acc-php-savings", "Emergency Fund", 0, 0, now, now);
    insertPocket.run("pkt-archived", "acc-php-savings", "Old Pocket", 1, 1, now, now);

    // 4. Categories (parent + child hierarchy + income + protected system fallback)
    const insertCat = db.prepare(
      "INSERT INTO categories (id, name, type, parent_id, hex_colors_id, icon, is_system, sort_order, created_at, updated_at) VALUES (?,?,?,?,NULL,?,?,?,?,?)",
    );
    insertCat.run("cat-food", "Food", "expense", null, "utensils", 0, 0, now, now);
    insertCat.run("cat-dining", "Dining Out", "expense", "cat-food", "coffee", 0, 1, now, now);
    insertCat.run("cat-salary", "Salary", "income", null, "briefcase", 0, 0, now, now);
    insertCat.run("cat-other", "Other", "expense", null, "tag", 1, 99, now, now);

    // 5. Transactions (expense, refund, income, reversal, transfer + fee, split, FX, 3-dec, 0-dec, CC, soft-deleted)
    const insertTx = db.prepare(
      "INSERT INTO transactions (id, account_id, category_id, pocket_id, transaction_group_id, type, currency_code, amount_minor_units, original_amount_minor_units, exchange_rate_scaled, name, note, occurred_at, created_at, updated_at, deleted_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
    );
    // PHP Cash ledger: 100000 - 10000 + 2000 + 50000 - 1000 - 30000 - 200 - 15000 = 95800
    insertTx.run("tx-exp-1", "acc-php-cash", "cat-dining", "pkt-groceries", null, "expense", "PHP", -10000, null, null, "Lunch", "Team meal", now, now, now, null);
    insertTx.run("tx-ref-1", "acc-php-cash", "cat-dining", "pkt-groceries", null, "expense", "PHP", 2000, null, null, "Lunch refund", null, now + 1000, now, now, null);
    insertTx.run("tx-inc-1", "acc-php-cash", "cat-salary", null, null, "income", "PHP", 50000, null, null, "Payroll", null, now + 2000, now, now, null);
    insertTx.run("tx-inc-rev", "acc-php-cash", "cat-salary", null, null, "income", "PHP", -1000, null, null, "Payroll adjustment", null, now + 3000, now, now, null);
    insertTx.run("tx-xfer-out", "acc-php-cash", null, null, "grp-xfer-1", "transfer", "PHP", -30000, null, null, "Transfer to Savings", null, now + 4000, now, now, null);
    insertTx.run("tx-xfer-fee", "acc-php-cash", "cat-other", null, "grp-xfer-1", "expense", "PHP", -200, null, null, "Transfer fee", null, now + 4000, now, now, null);
    insertTx.run("tx-xfer-in", "acc-php-savings", null, "pkt-emergency", "grp-xfer-1", "transfer", "PHP", 30000, null, null, "Transfer from Cash", null, now + 4000, now, now, null);
    insertTx.run("tx-split-parent", "acc-php-cash", null, "pkt-groceries", null, "expense", "PHP", -15000, null, null, "Supermarket split", null, now + 5000, now, now, null);
    insertTx.run("tx-deleted", "acc-php-cash", "cat-food", null, null, "expense", "PHP", -77777, null, null, "Deleted mistake", null, now + 6000, now, now, now + 7000);
    // Multi-currency FX on USD Travel: 50000 - 2500 = 47500 USD (original PHP -140000 @ rate 56.0)
    insertTx.run("tx-fx-usd", "acc-usd-travel", "cat-food", null, null, "expense", "USD", -2500, -140000, 56000000, "Airport coffee", "FX preserved", now + 8000, now, now, null);
    // 3-decimal BHD: 1001 - 1 = 1000
    insertTx.run("tx-bhd-exp", "acc-bhd", "cat-food", null, null, "expense", "BHD", -1, null, null, "BHD test", null, now + 9000, now, now, null);
    // 0-decimal JPY: 10000 - 250 = 9750
    insertTx.run("tx-jpy-exp", "acc-jpy", "cat-food", null, null, "expense", "JPY", -250, null, null, "Onigiri", null, now + 10000, now, now, null);
    // Credit card installment purchase (-12000) + statement payment (+4000) -> net -8000
    insertTx.run("tx-cc-purchase", "acc-php-cc", "cat-other", null, null, "expense", "PHP", -12000, null, null, "Headphones 3-mo", null, now + 11000, now, now, null);
    insertTx.run("tx-cc-payment", "acc-php-cc", null, null, "grp-cc-pay", "transfer", "PHP", 4000, null, null, "Card Payment", null, now + 12000, now, now, null);

    // 6. Split transaction entries (-9000 + -6000 = -15000)
    const insertEntry = db.prepare(
      "INSERT INTO transaction_entries (id, transaction_id, category_id, amount_minor_units, note, created_at, updated_at) VALUES (?,?,?,?,?,?,?)",
    );
    insertEntry.run("split-1", "tx-split-parent", "cat-food", -9000, "Pantry", now, now);
    insertEntry.run("split-2", "tx-split-parent", "cat-dining", -6000, "Bakery", now, now);

    // 7. Credit Card details, statement, installment plan, installments, statement entries
    db.prepare(
      "INSERT INTO credit_card_details (account_id, credit_limit_minor_units, statement_day, payment_due_day) VALUES (?,?,?,?)",
    ).run("acc-php-cc", 500000, 15, 5);
    db.prepare(
      "INSERT INTO credit_card_statements (id, account_id, kind, cycle_start_on, cycle_end_on, statement_on, due_on, issued_amount_minor_units, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)",
    ).run("stmt-1", "acc-php-cc", "billing_cycle", "2026-10-16", "2026-11-15", "2026-11-15", "2026-12-05", 4000, now, now);
    db.prepare(
      "INSERT INTO credit_card_installment_plans (id, account_id, purchase_transaction_id, term_months, principal_minor_units, first_statement_on, deferred_months, status, created_at, updated_at) VALUES (?,?,?,?,?,?,0,'active',?,?)",
    ).run("plan-1", "acc-php-cc", "tx-cc-purchase", 3, 12000, "2026-11-15", now, now);
    const insertInst = db.prepare(
      "INSERT INTO credit_card_installments (id, plan_id, installment_number, scheduled_statement_on, principal_minor_units, interest_minor_units, fee_minor_units, created_at) VALUES (?,?,?,?,?,0,0,?)",
    );
    insertInst.run("inst-1", "plan-1", 1, "2026-11-15", 4000, now);
    insertInst.run("inst-2", "plan-1", 2, "2026-12-15", 4000, now);
    insertInst.run("inst-3", "plan-1", 3, "2027-01-15", 4000, now);
    const insertStmtEntry = db.prepare(
      "INSERT INTO credit_card_statement_entries (id, statement_id, transaction_id, installment_id, entry_type, amount_minor_units, description_snapshot, occurred_on_snapshot, reverses_entry_id, created_at) VALUES (?,?,?,?,?,?,?,?,NULL,?)",
    );
    insertStmtEntry.run("se-1", "stmt-1", "tx-cc-purchase", "inst-1", "installment", 4000, "Installment 1/3", "2026-11-15", now);
    insertStmtEntry.run("se-2", "stmt-1", "tx-cc-payment", null, "payment", -4000, "Payment", "2026-11-20", now);

    // 8. Scheduled transactions, occurrences, and idempotent postings
    const nextNominal = Date.UTC(2027, 0, 1, 8, 0, 0);
    db.prepare(
      "INSERT INTO transaction_schedules (id, status, transaction_type, account_id, pocket_id, category_id, to_account_id, to_pocket_id, amount_minor_units, currency_code, name, note, frequency, interval_count, starts_at, time_zone, end_mode, max_occurrences, ends_on, weekend_policy, auto_post, anchor_occurrence_number, next_occurrence_number, next_nominal_at, next_effective_at, archived_at, subscription_id, created_at, updated_at) VALUES (?,?,?,?,?,?,NULL,NULL,?,?,?,?,?,?,?,?,?,NULL,NULL,'exact',1,1,2,?,?,NULL,?,?,?)",
    ).run(
      "sched-1", "active", "expense", "acc-php-cash", "pkt-groceries", "cat-food",
      -10000, "PHP", "Monthly Club", null, "monthly", 1, now, "Asia/Manila", "never",
      nextNominal, nextNominal, "sub-1", now, now,
    );
    db.prepare(
      "INSERT INTO transaction_schedule_occurrences (id, schedule_id, sequence_number, nominal_due_at, effective_due_at, template_snapshot, status, processed_at, error_message, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,NULL,?,?)",
    ).run("occ-1", "sched-1", 1, now, now, '{"amountMinorUnits":-10000}', "posted", now, now, now);
    db.prepare(
      "INSERT INTO transaction_schedule_occurrences (id, schedule_id, sequence_number, nominal_due_at, effective_due_at, template_snapshot, status, processed_at, error_message, created_at, updated_at) VALUES (?,?,?,?,?,?,?,NULL,NULL,?,?)",
    ).run("occ-2", "sched-1", 2, nextNominal, nextNominal, '{"amountMinorUnits":-10000}', "due", now, now);
    db.prepare(
      "INSERT INTO transaction_schedule_postings (id, occurrence_id, transaction_id, created_at) VALUES (?,?,?,?)",
    ).run("post-1", "occ-1", "tx-exp-1", now);

    // 9. Subscriptions & subscription payments
    db.prepare(
      "INSERT INTO subscriptions (id, name, status, amount_minor_units, currency_code, billing_cycle, billing_cycle_interval, first_billing_date, next_renewal_date, account_id, pocket_id, category_id, schedule_id, auto_post, reminder_lead_days, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,'[1,3]',?,?)",
    ).run("sub-1", "Cloud Storage", "active", 49900, "PHP", "monthly", 1, now, nextNominal, "acc-php-cc", null, "cat-food", "sched-1", now, now);
    db.prepare(
      "INSERT INTO subscription_payments (id, subscription_id, transaction_id, paid_at, amount_minor_units, created_at) VALUES (?,?,?,?,?,?)",
    ).run("subpay-1", "sub-1", "tx-exp-1", now, 49900, now);

    // 10. Budgets & monthly target override
    db.prepare(
      "INSERT INTO category_budgets (id, category_id, is_enabled, amount_minor_units, currency_code, frequency, start_date, allow_rollover, rollover_mode, notify_on_exceeded, created_at, updated_at) VALUES (?,?,1,?,'PHP','monthly',?,1,'positive_only',1,?,?)",
    ).run("bud-food", "cat-food", 25000, now, now, now);
    db.prepare(
      "INSERT INTO budget_monthly_targets (id, budget_id, year, month, amount_minor_units, created_at, updated_at) VALUES (?,?,?,?,?,?,?)",
    ).run("bmt-dec", "bud-food", 2026, 12, 30000, now, now);

    // 11. Goals & account/pocket links
    db.prepare(
      "INSERT INTO goals (id, name, note, target_amount_minor_units, currency_code, account_id, pocket_id, target_date, icon_key, hex_colors_id, status, sort_order, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,NULL,'in_progress',0,?,?)",
    ).run("goal-japan", "Japan Trip", "2027 holiday", 500000, "PHP", "acc-php-savings", "pkt-emergency", nextNominal, "plane", now, now);
    db.prepare("INSERT INTO goal_accounts (goal_id, account_id) VALUES (?,?)").run("goal-japan", "acc-php-savings");
    db.prepare("INSERT INTO goal_pockets (goal_id, pocket_id) VALUES (?,?)").run("goal-japan", "pkt-emergency");

    // 12. Notes & active + soft-deleted attachments
    db.prepare(
      "INSERT INTO notes (id, title, content, color, is_pinned, created_at, updated_at, deleted_at) VALUES (?,?,?,NULL,1,?,?,NULL)",
    ).run("note-tax", "Tax Notes", "Keep receipts", now, now);
    db.prepare(
      "INSERT INTO note_attachments (id, note_id, original_name, storage_key, mime_type, size_bytes, sha256, sync_status, created_at, updated_at, deleted_at) VALUES (?,?,?,?,?,?,?,'pending',?,?,NULL)",
    ).run("natt-1", "note-tax", "tax.pdf", "note-doc-orig.pdf", "application/pdf", noteDocBytes.length, noteDocHash, now, now);
    db.prepare(
      "INSERT INTO transaction_attachments (id, transaction_id, original_name, storage_key, mime_type, size_bytes, sha256, sync_status, created_at, updated_at, deleted_at) VALUES (?,?,?,?,?,?,?,'pending',?,?,NULL)",
    ).run("tatt-1", "tx-exp-1", "lunch.jpg", "tx-receipt-orig.jpg", "image/jpeg", receiptBytes.length, receiptHash, now, now);
    db.prepare(
      "INSERT INTO transaction_attachments (id, transaction_id, original_name, storage_key, mime_type, size_bytes, sha256, sync_status, created_at, updated_at, deleted_at) VALUES (?,?,?,?,?,?,?,'pending',?,?,?)",
    ).run("tatt-deleted", "tx-deleted", "trashed.jpg", "trashed-missing.jpg", "image/jpeg", 99, "f".repeat(64), now, now, now + 7000);

    db.exec("COMMIT");

    assert.equal(db.prepare("PRAGMA integrity_check").get().integrity_check, "ok");
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  } finally {
    db.close();
  }

  fs.writeFileSync(attachmentUri("transaction", "tx-receipt-orig.jpg"), receiptBytes);
  fs.writeFileSync(attachmentUri("note", "note-doc-orig.pdf"), noteDocBytes);
  snapshotBytes = new Uint8Array(fs.readFileSync(dbPath));

  return { migrationCount, receiptBytes, noteDocBytes, receiptHash, noteDocHash };
}

afterEach(() => {
  if (fixtureRoot) cleanupDir(fixtureRoot);
  fixtureRoot = undefined;
});

for (const passphrase of [null, "correct-horse-battery-staple"]) {
  test(`LB-Parity: full multi-domain workspace survives ${passphrase ? "encrypted" : "unprotected"} archive + clean-device restore across all migrations`, async () => {
    const seed = seedMultiDomainWorkspace();
    assert.ok(seed.migrationCount >= 54, `Expected >=54 migrations, applied ${seed.migrationCount}`);

    // Create portable archive with strict attachment policy
    const archive = await createBackupArchive(passphrase, new Date("2026-12-01T12:00:00Z"), {
      attachmentPolicy: "strict",
    });
    assert.equal(archive.attachmentCoverage, "included");

    // Simulate clean device: delete original attachment files & plant unrelated live workspace file
    fs.unlinkSync(attachmentUri("transaction", "tx-receipt-orig.jpg"));
    fs.unlinkSync(attachmentUri("note", "note-doc-orig.pdf"));
    const liveKeeper = attachmentUri("note", "current-device-file.txt");
    fs.writeFileSync(liveKeeper, "must-not-be-overwritten");

    // Decrypt/unpack and prepare restore (copy-on-write UUID rebinding)
    const decrypted = await readDatabaseBackup(archive.bytes, passphrase);
    assert.equal(decrypted.attachments.length, 2, "Only active attachments bundled (Trash excluded)");
    const preparedDbBytes = await prepareBackupRestore(decrypted);

    const restoredPath = path.join(fixtureRoot, "restored.db");
    fs.writeFileSync(restoredPath, preparedDbBytes);
    const db = new DatabaseSync(restoredPath);
    try {
      db.exec("PRAGMA foreign_keys = ON;");
      assert.equal(db.prepare("PRAGMA integrity_check").get().integrity_check, "ok");
      assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);

      // 1. Independent exact money math per account (active rows only, zero cross-currency mixing)
      const balances = Object.fromEntries(
        db
          .prepare(
            `SELECT a.id, a.currency_code, a.is_archived,
                    a.opening_balance_minor_units + COALESCE(SUM(CASE WHEN t.deleted_at IS NULL THEN t.amount_minor_units ELSE 0 END), 0) AS balance
             FROM accounts a
             LEFT JOIN transactions t ON t.account_id = a.id
             GROUP BY a.id`,
          )
          .all()
          .map((row) => [row.id, row]),
      );
      assert.equal(balances["acc-php-cash"].balance, 95800);
      assert.equal(balances["acc-php-savings"].balance, 230000);
      assert.equal(balances["acc-php-cc"].balance, -8000);
      assert.equal(balances["acc-usd-travel"].balance, 47500);
      assert.equal(balances["acc-usd-travel"].currency_code, "USD");
      assert.equal(balances["acc-bhd"].balance, 1000);
      assert.equal(balances["acc-bhd"].currency_code, "BHD");
      assert.equal(balances["acc-jpy"].balance, 9750);
      assert.equal(balances["acc-jpy"].currency_code, "JPY");
      assert.equal(balances["acc-archived"].balance, 5000);
      assert.equal(balances["acc-archived"].is_archived, 1);

      // 2. Soft-deleted transaction preserved in storage
      const deletedRow = db.prepare("SELECT amount_minor_units, deleted_at FROM transactions WHERE id = 'tx-deleted'").get();
      assert.equal(deletedRow.amount_minor_units, -77777);
      assert.ok(deletedRow.deleted_at !== null);

      // 3. Transfers, FX metadata, and split entries
      const xferRows = db.prepare("SELECT id, amount_minor_units FROM transactions WHERE transaction_group_id = 'grp-xfer-1' ORDER BY id").all();
      assert.equal(xferRows.length, 3);
      const fxRow = db.prepare("SELECT amount_minor_units, original_amount_minor_units, exchange_rate_scaled FROM transactions WHERE id = 'tx-fx-usd'").get();
      assert.equal(fxRow.amount_minor_units, -2500);
      assert.equal(fxRow.original_amount_minor_units, -140000);
      assert.equal(fxRow.exchange_rate_scaled, 56000000);
      const splitSum = db.prepare("SELECT SUM(amount_minor_units) AS total, COUNT(*) AS cnt FROM transaction_entries WHERE transaction_id = 'tx-split-parent'").get();
      assert.equal(splitSum.cnt, 2);
      assert.equal(splitSum.total, -15000);

      // 4. Credit card details, issued statement, installments, and payment links
      const cc = db.prepare("SELECT * FROM credit_card_details WHERE account_id = 'acc-php-cc'").get();
      assert.equal(cc.credit_limit_minor_units, 500000);
      assert.equal(cc.statement_day, 15);
      assert.equal(cc.payment_due_day, 5);
      const stmt = db.prepare("SELECT issued_amount_minor_units, due_on FROM credit_card_statements WHERE id = 'stmt-1'").get();
      assert.equal(stmt.issued_amount_minor_units, 4000);
      assert.equal(stmt.due_on, "2026-12-05");
      assert.equal(db.prepare("SELECT COUNT(*) AS cnt FROM credit_card_installments WHERE plan_id = 'plan-1'").get().cnt, 3);
      assert.equal(db.prepare("SELECT SUM(amount_minor_units) AS net FROM credit_card_statement_entries WHERE statement_id = 'stmt-1'").get().net, 0);

      // 5. Scheduled transactions, occurrences, and idempotent posting link
      const sched = db.prepare("SELECT next_occurrence_number, next_nominal_at, subscription_id FROM transaction_schedules WHERE id = 'sched-1'").get();
      assert.equal(sched.next_occurrence_number, 2);
      assert.equal(sched.next_nominal_at, Date.UTC(2027, 0, 1, 8, 0, 0));
      assert.equal(sched.subscription_id, "sub-1");
      assert.equal(db.prepare("SELECT transaction_id FROM transaction_schedule_postings WHERE occurrence_id = 'occ-1'").get().transaction_id, "tx-exp-1");

      // 6. Subscriptions & payments
      const sub = db.prepare("SELECT status, amount_minor_units, schedule_id FROM subscriptions WHERE id = 'sub-1'").get();
      assert.equal(sub.status, "active");
      assert.equal(sub.amount_minor_units, 49900);
      assert.equal(sub.schedule_id, "sched-1");
      assert.equal(db.prepare("SELECT amount_minor_units FROM subscription_payments WHERE id = 'subpay-1'").get().amount_minor_units, 49900);

      // 7. Budgets & monthly target override
      const budget = db.prepare("SELECT amount_minor_units, allow_rollover, rollover_mode FROM category_budgets WHERE id = 'bud-food'").get();
      assert.equal(budget.amount_minor_units, 25000);
      assert.equal(budget.allow_rollover, 1);
      assert.equal(budget.rollover_mode, "positive_only");
      assert.equal(db.prepare("SELECT amount_minor_units FROM budget_monthly_targets WHERE id = 'bmt-dec'").get().amount_minor_units, 30000);

      // 8. Goals, linked accounts/pockets, and category hierarchy
      const goal = db.prepare("SELECT target_amount_minor_units, status, account_id, pocket_id FROM goals WHERE id = 'goal-japan'").get();
      assert.equal(goal.target_amount_minor_units, 500000);
      assert.equal(goal.status, "in_progress");
      assert.equal(db.prepare("SELECT COUNT(*) AS cnt FROM goal_accounts WHERE goal_id = 'goal-japan'").get().cnt, 1);
      assert.equal(db.prepare("SELECT COUNT(*) AS cnt FROM goal_pockets WHERE goal_id = 'goal-japan'").get().cnt, 1);
      assert.equal(db.prepare("SELECT parent_id FROM categories WHERE id = 'cat-dining'").get().parent_id, "cat-food");
      assert.equal(db.prepare("SELECT is_system FROM categories WHERE id = 'cat-other'").get().is_system, 1);

      // 9. Notes & copy-on-write UUID-rebound attachments (live device files untouched)
      const noteAtt = db.prepare("SELECT storage_key, sha256, size_bytes FROM note_attachments WHERE id = 'natt-1'").get();
      const txAtt = db.prepare("SELECT storage_key, sha256, size_bytes FROM transaction_attachments WHERE id = 'tatt-1'").get();
      assert.notEqual(noteAtt.storage_key, "note-doc-orig.pdf");
      assert.notEqual(txAtt.storage_key, "tx-receipt-orig.jpg");
      assert.deepEqual([...fs.readFileSync(attachmentUri("note", noteAtt.storage_key))], [...seed.noteDocBytes]);
      assert.deepEqual([...fs.readFileSync(attachmentUri("transaction", txAtt.storage_key))], [...seed.receiptBytes]);
      assert.equal(noteAtt.sha256, seed.noteDocHash);
      assert.equal(txAtt.sha256, seed.receiptHash);
      assert.equal(fs.readFileSync(liveKeeper, "utf8"), "must-not-be-overwritten");
    } finally {
      db.close();
    }
  });
}
