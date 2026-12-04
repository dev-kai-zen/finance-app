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
  buildChatTransactionInputFromProposal,
  buildChatTransferInputFromProposal,
} = require("../utils/build-chat-save-input-from-proposal.ts");
const {
  validateProposalReferences,
} = require("../utils/validate-proposal-references.ts");

const occurredAt = new Date(Date.UTC(2026, 11, 4, 8, 0, 0));

const accounts = [
  { id: "acc-cash", name: "Cash PHP", isArchived: false },
  { id: "acc-bank", name: "Bank PHP", isArchived: false },
  { id: "acc-arch", name: "Archived Cash", isArchived: true },
];

const pockets = [
  { id: "poc-daily", accountId: "acc-cash", name: "Daily", isArchived: false },
  { id: "poc-save", accountId: "acc-bank", name: "Reserve", isArchived: false },
];

const categories = [
  { id: "cat-food", name: "Food", subcategories: [] },
];

function simulateReviewSave(proposal) {
  const referenceError = validateProposalReferences(
    proposal,
    accounts,
    pockets,
    categories,
  );
  if (referenceError) {
    return { ok: false, referenceError };
  }
  if (proposal.type === "transfer") {
    return {
      ok: true,
      input: buildChatTransferInputFromProposal(proposal),
    };
  }
  return {
    ok: true,
    input: buildChatTransactionInputFromProposal(proposal),
  };
}

function simulateAutoSave(proposal) {
  if (!validateProposalReferences(proposal, accounts, pockets, categories)) {
    if (proposal.type === "transfer") {
      const input = buildChatTransferInputFromProposal(proposal);
      return input ? { saved: true, input } : { saved: false };
    }
    const input = buildChatTransactionInputFromProposal(proposal);
    return input ? { saved: true, input } : { saved: false };
  }
  return { saved: false };
}

test("KAI-F04: transfer Auto-save input includes both pocket ids like Review", () => {
  const proposal = {
    type: "transfer",
    amountMinorUnits: 10000,
    currencyCode: "PHP",
    name: null,
    note: null,
    occurredAt,
    accountId: "acc-cash",
    accountName: "Cash PHP",
    pocketId: "poc-daily",
    pocketName: "Daily",
    transferAccountId: "acc-bank",
    transferAccountName: "Bank PHP",
    transferPocketId: "poc-save",
    transferPocketName: "Reserve",
  };

  const review = simulateReviewSave(proposal);
  const auto = simulateAutoSave(proposal);

  assert.equal(review.ok, true);
  assert.equal(auto.saved, true);
  assert.deepEqual(auto.input, review.input);
  assert.equal(review.input.fromPocketId, "poc-daily");
  assert.equal(review.input.toPocketId, "poc-save");
});

test("KAI-F04: archived source account blocks Auto-save the same as Review", () => {
  const proposal = {
    type: "expense",
    amountMinorUnits: 5900,
    currencyCode: "PHP",
    name: "Snack",
    note: null,
    occurredAt,
    accountId: "acc-arch",
    accountName: "Archived Cash",
    categoryId: "cat-food",
    categoryName: "Food",
  };

  const review = simulateReviewSave(proposal);
  const auto = simulateAutoSave(proposal);

  assert.equal(review.ok, false);
  assert.match(review.referenceError, /Archived Cash/);
  assert.equal(auto.saved, false);
});

test("KAI-F04: expense with active pocket maps identical transaction inputs", () => {
  const proposal = {
    type: "expense",
    amountMinorUnits: 2500,
    currencyCode: "PHP",
    name: "Lunch",
    note: null,
    occurredAt,
    accountId: "acc-cash",
    accountName: "Cash PHP",
    pocketId: "poc-daily",
    pocketName: "Daily",
    categoryId: "cat-food",
    categoryName: "Food",
  };

  const review = simulateReviewSave(proposal);
  const auto = simulateAutoSave(proposal);

  assert.deepEqual(auto.input, review.input);
  assert.equal(review.input.pocketId, "poc-daily");
});