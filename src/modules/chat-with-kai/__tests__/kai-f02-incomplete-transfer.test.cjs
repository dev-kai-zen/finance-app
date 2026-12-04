const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const ts = require("typescript");
const fs = require("node:fs");
const Module = require("node:module");
const originalResolve = Module._resolveFilename;

const root = path.resolve(__dirname, "../../../");

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

require.extensions[".ts"] = function (module, filename) {
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  module._compile(code, filename);
};

const { parseChatTransaction } = require("../services/parse-chat-transaction.service.ts");
const { matchAccounts } = require("../services/match-accounts.service.ts");

function buildCashBankAccounts(cashSortOrder = 0) {
  return [
    {
      id: "acc-cash",
      name: "Cash PHP",
      currencyCode: "PHP",
      sortOrder: cashSortOrder,
      accountType: { accountGroup: "asset" },
    },
    {
      id: "acc-bank",
      name: "Bank PHP",
      currencyCode: "PHP",
      sortOrder: 1 - cashSortOrder,
      accountType: { accountGroup: "asset" },
    },
  ];
}

const baseContext = {
  categories: [
    {
      id: "cat-food",
      name: "Food",
      type: "expense",
      icon: "utensils",
    },
  ],
  defaultExpenseAccountId: "acc-cash",
  defaultCurrency: "PHP",
  language: "en",
};

test("KAI-F02: source-only transfer does not invent a destination account", () => {
  const accounts = buildCashBankAccounts();
  const matched = matchAccounts(
    "Transfer 100 from Cash PHP",
    accounts,
    "transfer",
    "acc-cash",
  );

  assert.equal(matched.sourceAccount?.id, "acc-cash");
  assert.equal(matched.destinationAccount, null);

  const parsed = parseChatTransaction("Transfer 100 from Cash PHP", {
    ...baseContext,
    accounts,
  });

  assert.equal(parsed.success, false);
  if (!parsed.success) {
    assert.equal(parsed.reason, "missing_transfer_destination");
  }
});

test("KAI-F02: destination-only transfer does not invent a source account", () => {
  const accounts = buildCashBankAccounts();
  const matched = matchAccounts(
    "Transfer 100 to Bank PHP",
    accounts,
    "transfer",
    "acc-cash",
  );

  assert.equal(matched.sourceAccount, null);
  assert.equal(matched.destinationAccount?.id, "acc-bank");

  const parsed = parseChatTransaction("Transfer 100 to Bank PHP", {
    ...baseContext,
    accounts,
  });

  assert.equal(parsed.success, false);
  if (!parsed.success) {
    assert.equal(parsed.reason, "missing_transfer_destination");
  }
});

test("KAI-F02: explicit from/to transfer still parses when both legs are present", () => {
  const accounts = buildCashBankAccounts(1);
  const parsed = parseChatTransaction(
    "Transfer 100 from Cash PHP to Bank PHP",
    {
      ...baseContext,
      accounts,
    },
  );

  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.proposal.type, "transfer");
    assert.equal(parsed.proposal.accountId, "acc-cash");
    assert.equal(parsed.proposal.transferAccountId, "acc-bank");
    assert.equal(parsed.proposal.amountMinorUnits, 10000);
  }
});

test("KAI-F02: reversed account sort order still blocks single-leg Auto-save candidates", () => {
  const accounts = buildCashBankAccounts(5);
  const parsed = parseChatTransaction("Transfer 100 from Bank PHP", {
    ...baseContext,
    accounts,
    defaultExpenseAccountId: "acc-bank",
  });

  assert.equal(parsed.success, false);
  if (!parsed.success) {
    assert.equal(parsed.reason, "missing_transfer_destination");
  }
});