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
const { resolveChatProposalSignedAmount } = require("../utils/chat-saved-transaction.ts");

const accounts = [
  { id: "acc-php", name: "Cash PHP", currencyCode: "PHP" },
  { id: "acc-usd", name: "USD Wallet", currencyCode: "USD" },
];

const categories = [
  { id: "cat-food", name: "Food", type: "expense", icon: "utensils" },
];

const baseContext = {
  accounts,
  categories,
  defaultExpenseAccountId: "acc-php",
  defaultCurrency: "PHP",
  language: "en",
};

test("KAI-F03: explicit USD amount on a PHP account is rejected instead of silent conversion", () => {
  const parsed = parseChatTransaction(
    "Spent USD 25 on lunch using Cash PHP",
    baseContext,
  );

  assert.equal(parsed.success, false);
  if (!parsed.success) {
    assert.equal(parsed.reason, "explicit_currency_mismatch");
  }
});

test("KAI-F03: explicit negative expense sets a refund signed amount", () => {
  const parsed = parseChatTransaction(
    "Spent -25 on lunch using Cash PHP",
    baseContext,
  );

  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.proposal.amountMinorUnits, 2500);
    assert.equal(parsed.proposal.signedAmountMinorUnits, 2500);
    assert.equal(resolveChatProposalSignedAmount(parsed.proposal), 2500);
  }
});

test("KAI-F03: yesterday modifier shifts occurredAt off the current day", () => {
  const parsed = parseChatTransaction(
    "Spent 25 on lunch yesterday using Cash PHP",
    baseContext,
  );

  assert.equal(parsed.success, true);
  if (parsed.success) {
    const today = new Date();
    const expected = new Date(today);
    expected.setDate(expected.getDate() - 1);
    assert.equal(
      parsed.proposal.occurredAt.getDate(),
      expected.getDate(),
    );
    assert.notEqual(parsed.proposal.occurredAt.getDate(), today.getDate());
  }
});

test("KAI-F03: Spanish decimal comma parses as a single amount", () => {
  const parsed = parseChatTransaction(
    "Gasté 25,50 en almuerzo usando Cash PHP",
    { ...baseContext, language: "es" },
  );

  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.proposal.amountMinorUnits, 2550);
  }
});

test("KAI-F03: ordinary unmodified prompt still parses", () => {
  const parsed = parseChatTransaction(
    "Spent 25 on lunch using Cash PHP",
    baseContext,
  );

  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.proposal.currencyCode, "PHP");
    assert.equal(parsed.proposal.amountMinorUnits, 2500);
    assert.equal(parsed.proposal.signedAmountMinorUnits, undefined);
  }
});