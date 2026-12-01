const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");
const { DatabaseSync } = require("node:sqlite");

const root = path.resolve(__dirname, "../../..");
let sqlite;
let database;
let statements = 0;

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
      if (prop === "create") return (s) => s || {};
      return createMock();
    },
  });
};

const originalLoad = Module._load;
Module._load = function (request, ...args) {
  if (request === "@/infrastructure/database/client") {
    return {
      get db() {
        return database;
      },
      get sqliteDatabase() {
        return sqlite;
      },
    };
  }
  if (request === "@/infrastructure/sync") {
    return {
      queueDebouncedQuickSync: () => {},
      queueSyncOperation: () => {},
      registerQuickSyncDebouncedExecutor: () => {},
      isQuickSyncReplacementPending: () => false,
      getQuickSyncConfig: () => ({ enabled: false, syncAttachments: false }),
    };
  }
  if (request.includes("drizzle/migrations") || request.endsWith("migrations")) {
    return {};
  }
  if (request === "expo-crypto") {
    return { randomUUID: () => require("node:crypto").randomUUID() };
  }
  if (request === "expo-file-system") {
    class MockFile {
      constructor(dir, name) {
        this.uri =
          typeof dir === "string"
            ? dir
            : (dir?.uri || "file:///mock/") + (name || "");
        this.exists = true;
        this.size = 100;
      }
      delete() {}
      copy() {}
    }
    class MockDirectory {
      constructor(base, name) {
        this.uri = (base?.uri || "file:///mock/") + (name || "");
        this.exists = true;
      }
      create() {}
      delete() {}
    }
    return {
      File: MockFile,
      Directory: MockDirectory,
      Paths: {
        document: { uri: "file:///mock/doc/" },
        availableDiskSpace: 100000000,
      },
    };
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

function aliasSelectColumns(query) {
  const selectMatch = query.match(/^\s*select\s+/i);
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
    if (char === '"' || char === "'" || char === "`") {
      quote = char;
      continue;
    }
    if (char === "(") depth += 1;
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

const { drizzle } = require("drizzle-orm/expo-sqlite");
const schema = require("@/infrastructure/database/schema");
const {
  createTransaction,
} = require("@/modules/transactions/services/create-transaction.service.ts");
const {
  updateTransaction,
} = require("@/modules/transactions/services/update-transaction.service.ts");
const {
  createTransfer,
} = require("@/modules/transactions/services/create-transfer.service.ts");
const {
  updateTransfer,
} = require("@/modules/transactions/services/update-transfer.service.ts");
const {
  removeTransaction,
} = require("@/modules/transactions/services/delete-transaction.service.ts");
const {
  getTransactionById,
} = require("@/modules/transactions/services/get-transaction-by-id.service.ts");
const {
  getAccountBalanceDeltas,
} = require("@/modules/transactions/services/get-account-balance-deltas.service.ts");
const {
  buildChatProposalUpdateFromSaved,
  buildChatSavedTransactionResult,
  buildChatSavedTransferResult,
  resolveChatEditTarget,
  resolveChatProposalSignedAmount,
} = require("../utils/chat-saved-transaction.ts");
const {
  appendChatSessionMessage,
  getChatSessionSnapshot,
  resetChatSession,
  updateChatSessionProposalData,
} = require("../utils/chat-session-store.ts");

function connectAndMigrate() {
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON;");

  const journal = require("../../../../drizzle/meta/_journal.json");
  for (const entry of journal.entries) {
    const sqlText = fs.readFileSync(
      path.join(__dirname, "../../../../drizzle", `${entry.tag}.sql`),
      "utf-8",
    );
    for (const statement of sqlText.split("--> statement-breakpoint")) {
      if (statement.trim()) sqlite.exec(statement);
    }
  }

  const adapter = {
    execSync(sqlText) {
      sqlite.exec(sqlText);
    },
    prepareSync(query) {
      statements += 1;
      return {
        executeSync(params = []) {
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
          const info = stmt.run(...params);
          return {
            changes: Number(info.changes ?? 0),
            lastInsertRowId: Number(info.lastInsertRowid ?? 0),
          };
        },
        executeForRawResultSync(params = []) {
          const stmt = sqlite.prepare(aliasSelectColumns(query));
          const rows = stmt.all(...params);
          return {
            getAllSync: () => rows.map((row) => Object.values(row)),
          };
        },
        finalizeSync() {},
      };
    },
  };

  database = drizzle(adapter, { schema });
}

function seedFixture() {
  connectAndMigrate();
  resetChatSession();

  const now = Date.UTC(2026, 11, 1, 9, 0, 0);
  const typeId = sqlite.prepare("SELECT id FROM account_types LIMIT 1").get().id;

  sqlite
    .prepare(
      "INSERT OR IGNORE INTO hex_colors (id, name, hex, is_system, created_at, updated_at) VALUES (?, ?, ?, 1, ?, ?)",
    )
    .run("color_blue", "Blue", "#2563EB", now, now);

  const insertAccount = sqlite.prepare(
    "INSERT INTO accounts (id, name, account_type_id, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, sort_order, hide_from_selection, hide_from_reports, pocket_enabled, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?, 0, 0, ?, ?, ?)",
  );
  insertAccount.run("acc_php", "Cash PHP", typeId, "PHP", 100000, now, 0, 1, now, now);
  insertAccount.run("acc_bank", "Bank PHP", typeId, "PHP", 50000, now, 1, 1, now, now);
  insertAccount.run("acc_usd", "USD Wallet", typeId, "USD", 20000, now, 2, 0, now, now);
  insertAccount.run("acc_jpy", "JPY Wallet", typeId, "JPY", 10000, now, 3, 0, now, now);
  insertAccount.run("acc_bhd", "BHD Wallet", typeId, "BHD", 50000, now, 4, 0, now, now);

  const insertPocket = sqlite.prepare(
    "INSERT INTO pockets (id, account_id, name, is_archived, sort_order, created_at, updated_at) VALUES (?, ?, ?, 0, ?, ?, ?)",
  );
  insertPocket.run("poc_daily", "acc_php", "Daily", 0, now, now);
  insertPocket.run("poc_save", "acc_bank", "Reserve", 1, now, now);

  const insertCategory = sqlite.prepare(
    "INSERT INTO categories (id, name, type, icon, hex_colors_id, is_system, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, 'color_blue', 0, ?, ?, ?)",
  );
  insertCategory.run("cat_food", "Food", "expense", "utensils", 0, now, now);
  insertCategory.run("cat_shop", "Shopping", "expense", "shopping-bag", 1, now, now);
  insertCategory.run("cat_fee", "Bank Fees", "expense", "percent", 2, now, now);
  insertCategory.run("cat_salary", "Salary", "income", "briefcase", 3, now, now);

  const insertLabel = sqlite.prepare(
    "INSERT INTO labels (id, name, color, sort_order, is_archived, created_at, updated_at) VALUES (?, ?, '#2563EB', ?, 0, ?, ?)",
  );
  insertLabel.run("lbl_work", "Work", 0, now, now);
  insertLabel.run("lbl_reimb", "Reimbursable", 1, now, now);

  return {
    accounts: [
      { id: "acc_php", name: "Cash PHP", currencyCode: "PHP" },
      { id: "acc_bank", name: "Bank PHP", currencyCode: "PHP" },
      { id: "acc_usd", name: "USD Wallet", currencyCode: "USD" },
      { id: "acc_jpy", name: "JPY Wallet", currencyCode: "JPY" },
      { id: "acc_bhd", name: "BHD Wallet", currencyCode: "BHD" },
    ],
    pockets: [
      { id: "poc_daily", name: "Daily" },
      { id: "poc_save", name: "Reserve" },
    ],
    categories: [
      { id: "cat_food", name: "Food", icon: "utensils", hexColorsId: "color_blue", subcategories: [] },
      { id: "cat_shop", name: "Shopping", icon: "shopping-bag", hexColorsId: "color_blue", subcategories: [] },
      { id: "cat_fee", name: "Bank Fees", icon: "percent", hexColorsId: "color_blue", subcategories: [] },
      { id: "cat_salary", name: "Salary", icon: "briefcase", hexColorsId: "color_blue", subcategories: [] },
    ],
  };
}

function toUnchangedTransactionInput(item) {
  const isCrossCurrency =
    item.originalAmountMinorUnits !== null &&
    item.originalAmountMinorUnits !== undefined;
  const sign = item.amountMinorUnits < 0 ? -1 : 1;
  const entryAmountSigned = isCrossCurrency
    ? sign * Math.abs(item.originalAmountMinorUnits)
    : item.amountMinorUnits;

  return {
    accountId: item.accountId,
    pocketId: item.pocketId,
    categoryId: item.isSplit ? null : item.categoryId,
    splitEntries:
      item.isSplit && item.splitEntries?.length
        ? item.splitEntries.map((e) => ({
            categoryId: e.categoryId,
            amountMinorUnits: e.amountMinorUnits,
            note: e.note ?? null,
          }))
        : [],
    type: item.type,
    amountMinorUnits: entryAmountSigned,
    typedAmountMinorUnitsAbs: Math.abs(entryAmountSigned),
    currencyCode: item.currencyCode,
    exchangeRateScaled: isCrossCurrency ? item.exchangeRateScaled : null,
    exchangeLastEdited: isCrossCurrency ? "typed" : undefined,
    name: item.name,
    note: item.note,
    occurredAt: item.occurredAt,
    labelIds: (item.labels ?? []).map((l) => l.id),
  };
}

function toUnchangedTransferInput(item) {
  return {
    transactionGroupId: item.transactionGroupId,
    fromAccountId: item.accountId,
    toAccountId: item.transferAccountId,
    fromPocketId: item.pocketId ?? null,
    toPocketId: item.transferPocketId ?? null,
    amountMinorUnits: Math.abs(item.amountMinorUnits),
    destinationAmountMinorUnits:
      item.transferDestinationAmountMinorUnits ?? undefined,
    exchangeRateScaled: item.transferExchangeRateScaled ?? null,
    fee: item.transferFeeAmountMinorUnits
      ? {
          amountMinorUnits: item.transferFeeAmountMinorUnits,
          accountId: item.transferFeeAccountId ?? item.accountId,
          pocketId: item.transferFeePocketId ?? null,
          categoryId: item.transferFeeCategoryId ?? null,
        }
      : null,
    name: item.name,
    note: item.note,
    occurredAt: item.occurredAt,
    labelIds: (item.labels ?? []).map((l) => l.id),
  };
}

test("GSQE-F01: expense refund (+2,000 PHP) and income reversal (-1,000 PHP) survive Chat -> Form -> Chat -> Re-Edit -> Save without sign flip", () => {
  const catalog = seedFixture();
  const occurredAt = new Date(Date.UTC(2026, 11, 1, 10, 0, 0));

  const cases = [
    {
      label: "expense refund",
      initialType: "expense",
      input: {
        accountId: "acc_php",
        pocketId: "poc_daily",
        categoryId: "cat_food",
        type: "expense",
        amountMinorUnits: 2000,
        currencyCode: "PHP",
        name: "Coffee Refund",
        note: "Overcharge refund",
        occurredAt,
      },
      expectedDelta: 2000,
    },
    {
      label: "income reversal",
      initialType: "income",
      input: {
        accountId: "acc_php",
        pocketId: null,
        categoryId: "cat_salary",
        type: "income",
        amountMinorUnits: -1000,
        currencyCode: "PHP",
        name: "Bonus Clawback",
        note: "Adjustment",
        occurredAt,
      },
      expectedDelta: -1000,
    },
    {
      label: "normal expense",
      initialType: "expense",
      input: {
        accountId: "acc_php",
        pocketId: null,
        categoryId: "cat_food",
        type: "expense",
        amountMinorUnits: -5000,
        currencyCode: "PHP",
        name: "Lunch",
        note: null,
        occurredAt,
      },
      expectedDelta: -5000,
    },
    {
      label: "normal income",
      initialType: "income",
      input: {
        accountId: "acc_php",
        pocketId: null,
        categoryId: "cat_salary",
        type: "income",
        amountMinorUnits: 50000,
        currencyCode: "PHP",
        name: "Payroll",
        note: null,
        occurredAt,
      },
      expectedDelta: 50000,
    },
  ];

  let runningExpectedDelta = 0;

  for (let i = 0; i < cases.length; i += 1) {
    const tc = cases[i];
    const msgId = `assistant-${i}`;
    const initialProposal = {
      type: tc.initialType,
      amountMinorUnits: Math.abs(tc.input.amountMinorUnits),
      currencyCode: tc.input.currencyCode,
      name: tc.input.name,
      note: tc.input.note,
      occurredAt,
      accountId: tc.input.accountId,
      accountName: "Cash PHP",
      categoryId: tc.input.categoryId,
      categoryName: "Food",
      isSaved: false,
      transactionId: null,
    };
    appendChatSessionMessage({
      id: msgId,
      role: "assistant",
      text: tc.label,
      timestamp: occurredAt,
      proposal: initialProposal,
    });

    // Step 1: Initial save from form + host callback -> updates Chat session proposal
    const created = createTransaction(tc.input);
    const hostSavedPayload = buildChatSavedTransactionResult({
      id: created.id,
      input: tc.input,
      ...catalog,
    });
    assert.equal(hostSavedPayload.signedAmountMinorUnits, tc.input.amountMinorUnits);
    assert.equal(hostSavedPayload.amountMinorUnits, Math.abs(tc.input.amountMinorUnits));

    updateChatSessionProposalData(
      msgId,
      buildChatProposalUpdateFromSaved(initialProposal, hostSavedPayload),
    );

    const savedProposal = getChatSessionSnapshot().messages.find((m) => m.id === msgId).proposal;
    assert.equal(savedProposal.isSaved, true);
    assert.equal(savedProposal.transactionId, created.id);
    assert.equal(resolveChatProposalSignedAmount(savedProposal), tc.input.amountMinorUnits);

    // Step 2: Re-edit from Chat -> resolves authoritative DB record
    const editTarget = resolveChatEditTarget(savedProposal, (id) =>
      getTransactionById(id, { includeBalances: false }),
    );
    assert.equal(editTarget.ok, true, `${tc.label}: edit target should resolve`);
    assert.equal(editTarget.isEditing, true);
    assert.equal(editTarget.item.id, created.id);
    assert.equal(editTarget.item.amountMinorUnits, tc.input.amountMinorUnits);
    assert.equal(editTarget.item.type, tc.input.type);

    // Step 3: Save unchanged a second time via updateTransaction
    const unchangedInput = toUnchangedTransactionInput(editTarget.item);
    updateTransaction(editTarget.item.id, unchangedInput);
    const secondSavedPayload = buildChatSavedTransactionResult({
      id: editTarget.item.id,
      input: unchangedInput,
      ...catalog,
    });
    updateChatSessionProposalData(
      msgId,
      buildChatProposalUpdateFromSaved(savedProposal, secondSavedPayload),
    );

    const afterSecondSave = getTransactionById(created.id, { includeBalances: false });
    assert.equal(afterSecondSave.amountMinorUnits, tc.input.amountMinorUnits);
    assert.equal(afterSecondSave.type, tc.input.type);

    runningExpectedDelta += tc.expectedDelta;
    const deltas = getAccountBalanceDeltas();
    assert.equal(
      deltas.acc_php,
      runningExpectedDelta,
      `${tc.label}: Cash PHP balance delta must remain exact`,
    );
  }
});

test("GSQE-F01: FX entry (USD on PHP), JPY (0 dec), BHD (3 dec), split + labels survive double-save unchanged", () => {
  const catalog = seedFixture();
  const occurredAt = new Date(Date.UTC(2026, 11, 1, 11, 0, 0));

  // 1. Foreign-currency USD refund on PHP account ($12.50 at 56.00000000 -> +70,000 PHP minor units)
  const fxInput = {
    accountId: "acc_php",
    pocketId: "poc_daily",
    categoryId: "cat_shop",
    type: "expense",
    amountMinorUnits: 1250,
    typedAmountMinorUnitsAbs: 1250,
    currencyCode: "USD",
    exchangeRateScaled: 5_600_000_000,
    exchangeLastEdited: "typed",
    name: "Amazon Refund",
    note: "FX refund",
    occurredAt,
    labelIds: ["lbl_work"],
  };
  const fxCreated = createTransaction(fxInput);
  const fxProposal = {
    type: "expense",
    amountMinorUnits: 1250,
    currencyCode: "USD",
    name: "Amazon Refund",
    note: "FX refund",
    occurredAt,
    accountId: "acc_php",
    accountName: "Cash PHP",
    isSaved: true,
    transactionId: fxCreated.id,
  };
  const fxTarget = resolveChatEditTarget(fxProposal, (id) =>
    getTransactionById(id, { includeBalances: false }),
  );
  assert.equal(fxTarget.ok, true);
  assert.equal(fxTarget.item.amountMinorUnits, 70000);
  assert.equal(fxTarget.item.originalAmountMinorUnits, 1250);
  assert.equal(fxTarget.item.currencyCode, "USD");
  assert.equal(fxTarget.item.accountCurrency, "PHP");
  assert.equal(fxTarget.item.exchangeRateScaled, 5_600_000_000);
  assert.deepEqual(
    fxTarget.item.labels.map((l) => l.id),
    ["lbl_work"],
  );

  updateTransaction(fxTarget.item.id, toUnchangedTransactionInput(fxTarget.item));
  const fxAfter = getTransactionById(fxCreated.id, { includeBalances: false });
  assert.equal(fxAfter.amountMinorUnits, 70000);
  assert.equal(fxAfter.originalAmountMinorUnits, 1250);
  assert.equal(fxAfter.exchangeRateScaled, 5_600_000_000);
  assert.deepEqual(
    fxAfter.labels.map((l) => l.id),
    ["lbl_work"],
  );

  // 2. JPY (0 decimals) refund (+1,500 JPY) and BHD (3 decimals) refund (+2.345 BHD = +2345 fils)
  const jpyCreated = createTransaction({
    accountId: "acc_jpy",
    categoryId: "cat_food",
    type: "expense",
    amountMinorUnits: 1500,
    currencyCode: "JPY",
    name: "Ramen refund",
    occurredAt,
  });
  const bhdCreated = createTransaction({
    accountId: "acc_bhd",
    categoryId: "cat_food",
    type: "expense",
    amountMinorUnits: 2345,
    currencyCode: "BHD",
    name: "BHD refund",
    occurredAt,
  });

  for (const [created, expectedAmount, expectedCurrency] of [
    [jpyCreated, 1500, "JPY"],
    [bhdCreated, 2345, "BHD"],
  ]) {
    const target = resolveChatEditTarget(
      {
        type: "expense",
        amountMinorUnits: expectedAmount,
        currencyCode: expectedCurrency,
        name: created.name,
        note: null,
        occurredAt,
        accountId: created.accountId,
        accountName: expectedCurrency,
        isSaved: true,
        transactionId: created.id,
      },
      (id) => getTransactionById(id, { includeBalances: false }),
    );
    assert.equal(target.ok, true);
    assert.equal(target.item.amountMinorUnits, expectedAmount);
    assert.equal(target.item.currencyCode, expectedCurrency);
    updateTransaction(target.item.id, toUnchangedTransactionInput(target.item));
    const reloaded = getTransactionById(created.id, { includeBalances: false });
    assert.equal(reloaded.amountMinorUnits, expectedAmount);
  }

  // 3. Split expense (-8,000 PHP across 2 categories + 2 labels)
  const splitInput = {
    accountId: "acc_php",
    categoryId: null,
    splitEntries: [
      { categoryId: "cat_food", amountMinorUnits: 5000, note: "Dinner" },
      { categoryId: "cat_shop", amountMinorUnits: 3000, note: "Snacks" },
    ],
    type: "expense",
    amountMinorUnits: -8000,
    currencyCode: "PHP",
    name: "Mall Run",
    note: "Split receipt",
    occurredAt,
    labelIds: ["lbl_work", "lbl_reimb"],
  };
  const splitCreated = createTransaction(splitInput);
  const splitSavedResult = buildChatSavedTransactionResult({
    id: splitCreated.id,
    input: splitInput,
    ...catalog,
  });
  const updatedSplitProposal = {
    type: "expense",
    amountMinorUnits: 8000,
    currencyCode: "PHP",
    name: "Mall Run",
    note: "Split receipt",
    occurredAt,
    accountId: "acc_php",
    accountName: "Cash PHP",
    categoryId: "cat_food",
    categoryName: "Food",
    isSaved: true,
    transactionId: splitCreated.id,
    ...buildChatProposalUpdateFromSaved(
      {
        type: "expense",
        amountMinorUnits: 8000,
        currencyCode: "PHP",
        name: "Mall Run",
        note: "Split receipt",
        occurredAt,
        accountId: "acc_php",
        accountName: "Cash PHP",
        categoryId: "cat_food",
        categoryName: "Food",
      },
      splitSavedResult,
    ),
  };
  // Clearing top-level category for a split must not keep stale categoryName
  assert.equal(updatedSplitProposal.categoryId, null);
  assert.equal(updatedSplitProposal.categoryName, null);

  const splitTarget = resolveChatEditTarget(updatedSplitProposal, (id) =>
    getTransactionById(id, { includeBalances: false }),
  );
  assert.equal(splitTarget.ok, true);
  assert.equal(splitTarget.item.isSplit, true);
  assert.equal(splitTarget.item.splitEntries.length, 2);
  assert.equal(splitTarget.item.amountMinorUnits, -8000);
  assert.deepEqual(
    splitTarget.item.labels.map((l) => l.id).sort(),
    ["lbl_reimb", "lbl_work"],
  );

  updateTransaction(splitTarget.item.id, toUnchangedTransactionInput(splitTarget.item));
  const splitAfter = getTransactionById(splitCreated.id, { includeBalances: false });
  assert.equal(splitAfter.isSplit, true);
  assert.equal(splitAfter.splitEntries.length, 2);
  assert.equal(splitAfter.amountMinorUnits, -8000);
  assert.deepEqual(
    splitAfter.labels.map((l) => l.id).sort(),
    ["lbl_reimb", "lbl_work"],
  );
});

test("GSQE-F01: same-currency and cross-currency transfers with fees survive Chat re-edit by transactionGroupId", () => {
  const catalog = seedFixture();
  const occurredAt = new Date(Date.UTC(2026, 11, 1, 12, 0, 0));

  // Cross-currency transfer (PHP -> USD) with transfer fee and pockets
  const transferInput = {
    fromAccountId: "acc_php",
    toAccountId: "acc_usd",
    fromPocketId: "poc_daily",
    toPocketId: null,
    amountMinorUnits: 56000,
    destinationAmountMinorUnits: 1000,
    exchangeRateScaled: 17_857,
    fee: {
      amountMinorUnits: 500,
      accountId: "acc_php",
      pocketId: "poc_daily",
      categoryId: "cat_fee",
    },
    name: "USD top-up",
    note: "FX transfer with fee",
    occurredAt,
    labelIds: ["lbl_work"],
  };

  const created = createTransfer(transferInput);
  const groupId = created.outLeg.transactionGroupId;
  assert.ok(groupId);

  const savedTransferPayload = buildChatSavedTransferResult({
    id: groupId,
    input: transferInput,
    ...catalog,
    defaultCurrency: "PHP",
  });
  assert.equal(savedTransferPayload.id, groupId);
  assert.equal(savedTransferPayload.currencyCode, "PHP");
  assert.equal(savedTransferPayload.pocketId, "poc_daily");
  assert.equal(savedTransferPayload.pocketName, "Daily");

  const savedProposal = {
    type: "transfer",
    amountMinorUnits: 56000,
    signedAmountMinorUnits: -56000,
    currencyCode: "PHP",
    name: "USD top-up",
    note: "FX transfer with fee",
    occurredAt,
    accountId: "acc_php",
    accountName: "Cash PHP",
    transferAccountId: "acc_usd",
    transferAccountName: "USD Wallet",
    isSaved: true,
    transactionId: groupId,
  };

  const editTarget = resolveChatEditTarget(savedProposal, (id) =>
    getTransactionById(id, { includeBalances: false }),
  );
  assert.equal(editTarget.ok, true);
  assert.equal(editTarget.isEditing, true);
  assert.equal(editTarget.item.transactionGroupId, groupId);
  assert.equal(editTarget.item.accountId, "acc_php");
  assert.equal(editTarget.item.transferAccountId, "acc_usd");
  assert.equal(editTarget.item.amountMinorUnits, 56000);
  assert.equal(editTarget.item.transferDestinationAmountMinorUnits, 1000);
  assert.equal(editTarget.item.transferFeeAmountMinorUnits, 500);
  assert.equal(editTarget.item.transferFeeCategoryId, "cat_fee");
  assert.equal(editTarget.item.pocketId, "poc_daily");

  // Re-save unchanged via updateTransfer
  const deltasBefore = getAccountBalanceDeltas();
  updateTransfer(toUnchangedTransferInput(editTarget.item));
  const deltasAfter = getAccountBalanceDeltas();

  assert.equal(deltasAfter.acc_php, deltasBefore.acc_php);
  assert.equal(deltasAfter.acc_usd, deltasBefore.acc_usd);
  assert.equal(deltasAfter.acc_php, -56500);
  assert.equal(deltasAfter.acc_usd, 1000);

  const after = getTransactionById(groupId, { includeBalances: false });
  assert.equal(after.transferFeeAmountMinorUnits, 500);
  assert.equal(after.transferDestinationAmountMinorUnits, 1000);
});

test("GSQE-F01: deleted saved transaction fails safely and includeBalances:false skips balance scans", () => {
  seedFixture();
  const occurredAt = new Date(Date.UTC(2026, 11, 1, 13, 0, 0));

  const created = createTransaction({
    accountId: "acc_php",
    categoryId: "cat_food",
    type: "expense",
    amountMinorUnits: 2000,
    currencyCode: "PHP",
    name: "Refund",
    occurredAt,
  });

  // Measure statement count with includeBalances: false vs true
  statements = 0;
  const withoutBalances = getTransactionById(created.id, { includeBalances: false });
  const withoutBalancesStatements = statements;
  assert.ok(withoutBalances);
  assert.equal(withoutBalances.accountBalanceAfterMinorUnits, null);

  statements = 0;
  const withBalances = getTransactionById(created.id, { includeBalances: true });
  const withBalancesStatements = statements;
  assert.ok(withBalances);
  assert.equal(withBalances.accountBalanceAfterMinorUnits, 102000);
  assert.ok(
    withoutBalancesStatements < withBalancesStatements,
    `includeBalances:false (${withoutBalancesStatements}) must execute fewer queries than includeBalances:true (${withBalancesStatements})`,
  );

  // Soft delete -> Chat edit lookup must return not_found rather than a fabricated draft
  removeTransaction(created.id);
  const missingResult = resolveChatEditTarget(
    {
      type: "expense",
      amountMinorUnits: 2000,
      signedAmountMinorUnits: 2000,
      currencyCode: "PHP",
      name: "Refund",
      note: null,
      occurredAt,
      accountId: "acc_php",
      accountName: "Cash PHP",
      isSaved: true,
      transactionId: created.id,
    },
    (id) => getTransactionById(id, { includeBalances: false }),
  );
  assert.deepEqual(missingResult, { ok: false, reason: "not_found" });
});

test("GSQE-F01: all three Chat hosts use shared signed saved-result builders", () => {
  const hostFiles = [
    path.join(root, "modules/gestures/components/global-quick-entry-host.tsx"),
    path.join(root, "modules/dashboard/screens/dashboard-screen.tsx"),
    path.join(root, "modules/transactions/screens/transactions-screen.tsx"),
  ];

  for (const filePath of hostFiles) {
    const content = fs.readFileSync(filePath, "utf8");
    assert.match(
      content,
      /buildChatSavedTransactionResult/,
      `${path.basename(filePath)} must use buildChatSavedTransactionResult`,
    );
    assert.match(
      content,
      /buildChatSavedTransferResult/,
      `${path.basename(filePath)} must use buildChatSavedTransferResult`,
    );
    assert.doesNotMatch(
      content,
      /onChatEditSaved\?\.\(\{[\s\S]*?Math\.abs\(input\.amountMinorUnits\)/,
      `${path.basename(filePath)} must not strip sign via Math.abs in onChatEditSaved`,
    );
  }
});
