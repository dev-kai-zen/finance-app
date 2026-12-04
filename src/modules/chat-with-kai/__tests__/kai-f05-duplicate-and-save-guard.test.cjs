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

const {
  buildDuplicateCheckInputFromProposal,
  getProposalDuplicateFlags,
  shouldBlockChatProposalAutoSave,
} = require("../utils/check-chat-proposal-duplicate.ts");

const baseProposal = {
  type: "expense",
  amountMinorUnits: 4100,
  currencyCode: "PHP",
  accountId: "acc-php",
  accountName: "Cash PHP",
  categoryId: "cat-food",
  categoryName: "Food",
  name: "Lunch",
  note: null,
  occurredAt: new Date(),
};

test("KAI-F05: duplicate check input carries account, currency, type, and signed amount", () => {
  const input = buildDuplicateCheckInputFromProposal(baseProposal);
  assert.equal(input.accountId, "acc-php");
  assert.equal(input.currencyCode, "PHP");
  assert.equal(input.type, "expense");
  assert.equal(input.signedAmountMinorUnits, -4100);
});

test("KAI-F05: duplicate flags only match the scoped ledger candidate", () => {
  const checks = [];
  const checker = (input) => {
    checks.push(input);
    const matches =
      input.accountId === "acc-usd" &&
      input.currencyCode === "USD" &&
      input.signedAmountMinorUnits === -4100;
    return {
      isDuplicate: matches,
      duplicateCount: matches ? 1 : 0,
      lastOccurredAt: matches ? new Date() : null,
    };
  };

  const phpFlags = getProposalDuplicateFlags(
    baseProposal,
    checker,
    "dup",
  );
  assert.equal(phpFlags.isPotentialDuplicate, false);

  const usdFlags = getProposalDuplicateFlags(
    {
      ...baseProposal,
      accountId: "acc-usd",
      currencyCode: "USD",
    },
    checker,
    "dup",
  );
  assert.equal(usdFlags.isPotentialDuplicate, true);
  assert.equal(checks.length, 2);
  assert.equal(checks[1].accountId, "acc-usd");
});

test("KAI-F05: flagged duplicate proposals block Auto-save gating", () => {
  assert.equal(
    shouldBlockChatProposalAutoSave({
      type: "expense",
      amountMinorUnits: 4100,
      currencyCode: "PHP",
      isPotentialDuplicate: true,
      duplicateWarningMessage: "dup",
      name: null,
      note: null,
      occurredAt: new Date(),
      accountId: "acc-php",
      accountName: "Cash PHP",
    }),
    true,
  );
  assert.equal(
    shouldBlockChatProposalAutoSave({
      type: "expense",
      amountMinorUnits: 4100,
      currencyCode: "PHP",
      name: null,
      note: null,
      occurredAt: new Date(),
      accountId: "acc-php",
      accountName: "Cash PHP",
    }),
    false,
  );
});

test("KAI-F05: synchronous save guard blocks overlapping save attempts", async () => {
  let inFlight = false;
  let writes = 0;

  const trySave = async () => {
    if (inFlight) return false;
    inFlight = true;
  try {
      await new Promise((resolve) => setTimeout(resolve, 10));
      writes += 1;
      return true;
    } finally {
      inFlight = false;
    }
  };

  const results = await Promise.all([trySave(), trySave()]);
  assert.deepEqual(results, [true, false]);
  assert.equal(writes, 1);
});