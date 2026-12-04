const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const ts = require("typescript");
const fs = require("node:fs");
const Module = require("node:module");

const root = path.resolve(__dirname, "../../../");
const originalResolve = Module._resolveFilename;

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
const { applySelectedAmountToUserText } = require("../services/extract-amount.service.ts");

const mockAccounts = [
  { id: "acc-wallet", name: "Wallet", currencyCode: "PHP" },
];

const mockCategories = [
  { id: "cat-food", name: "Food & Dining", type: "expense", icon: "utensils" },
  { id: "cat-salary", name: "Salary", type: "income", icon: "briefcase" },
];

const defaultContext = {
  accounts: mockAccounts,
  categories: mockCategories,
  defaultExpenseAccountId: "acc-wallet",
  defaultCurrency: "PHP",
  language: "en",
};

test("KAI-F07: merchant default income category is not proposed for an expense", () => {
  const result = parseChatTransaction("Spent 100 at AuditStore from wallet", {
    ...defaultContext,
    merchantKeywordsMap: new Map([
      [
        "auditstore",
        {
          merchantId: "m_audit",
          name: "AuditStore",
          defaultCategoryId: "cat-salary",
          defaultAccountId: null,
        },
      ],
    ]),
  });

  assert.equal(result.success, false);
  assert.equal(result.reason, "missing_category");
  assert.equal(result.partialProposal?.type, "expense");
  assert.equal(result.partialProposal?.categoryId, null);
});

test("KAI-F07: merchant history income category is not inferred for an expense", () => {
  const result = parseChatTransaction("Spent 250 at AuditStore from wallet", {
    ...defaultContext,
    merchantKeywordsMap: new Map([
      [
        "auditstore",
        {
          merchantId: "m_audit",
          name: "AuditStore",
          defaultCategoryId: null,
          defaultAccountId: null,
        },
      ],
    ]),
    getMerchantHistory: () => ({
      mostFrequentCategoryId: "cat-salary",
      mostFrequentAccountId: null,
    }),
  });

  assert.equal(result.success, false);
  assert.equal(result.reason, "missing_category");
  assert.equal(result.partialProposal?.categoryName, null);
});

test("KAI-F07: choosing one amount keeps phrase context for parsing", () => {
  const sourceText =
    "Spent 500 on lunch and 100 on tip using my wallet";
  const resolved = applySelectedAmountToUserText(sourceText, 500, {
    language: "en",
  });
  const result = parseChatTransaction(resolved, defaultContext);

  assert.equal(result.success, true);
  if (result.success) {
    assert.equal(result.proposal.amountMinorUnits, 50000);
    assert.equal(result.proposal.type, "expense");
    assert.equal(result.proposal.accountId, "acc-wallet");
  }
});