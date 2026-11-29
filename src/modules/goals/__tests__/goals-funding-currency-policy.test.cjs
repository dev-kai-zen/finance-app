const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

function readSource(relPath) {
  const fullPath = path.resolve(__dirname, relPath);
  return fs.readFileSync(fullPath, "utf8").replace(/\r\n/g, "\n");
}

function scaleTargetMinorUnits(prev, oldDecimals, newDecimals) {
  const decimalDiff = newDecimals - oldDecimals;
  if (decimalDiff === 0 || prev <= 0) return prev;
  const scaled =
    decimalDiff > 0
      ? Math.round(prev * 10 ** decimalDiff)
      : Math.round(prev / 10 ** -decimalDiff);
  return Math.max(1, scaled);
}

test("Q-G07: Currency switch preserves major units across differing decimal exponents", () => {
  // 10,000 PHP (2 decimals) -> 1,000,000 minor units
  const phpMinorUnits = 1000000;

  // Switching PHP (2) -> JPY (0)
  const jpyMinorUnits = scaleTargetMinorUnits(phpMinorUnits, 2, 0);
  assert.equal(jpyMinorUnits, 10000, "10,000 PHP must scale to 10,000 JPY minor units (¥10,000)");

  // Switching JPY (0) -> USD (2)
  const usdMinorUnits = scaleTargetMinorUnits(jpyMinorUnits, 0, 2);
  assert.equal(usdMinorUnits, 1000000, "10,000 JPY must scale to 1,000,000 USD minor units ($10,000.00)");

  // Switching USD (2) -> BHD (3)
  const bhdMinorUnits = scaleTargetMinorUnits(usdMinorUnits, 2, 3);
  assert.equal(bhdMinorUnits, 10000000, "10,000 USD must scale to 10,000,000 BHD minor units (10,000.000 BHD)");

  // Switching USD (2) -> EUR (2)
  const eurMinorUnits = scaleTargetMinorUnits(usdMinorUnits, 2, 2);
  assert.equal(eurMinorUnits, 1000000, "Same-exponent currency switch must leave minor units unchanged");

  // Zero amount stays zero
  assert.equal(scaleTargetMinorUnits(0, 2, 0), 0, "Zero amount must remain zero");

  // Small fractional amount (5 cents in 2 decimals -> 0.05) clamped to minimum 1 in 0-decimal currency
  assert.equal(scaleTargetMinorUnits(5, 2, 0), 1, "Small fractional amount must be clamped to at least 1 minor unit");
});

test("Q-G07: GoalFormModal implements decimal exponent scaling on currency change", () => {
  const source = readSource("../components/goal-form-modal.tsx");

  assert.ok(
    source.includes("getCurrencyMinorUnitExponent"),
    "GoalFormModal must import and use getCurrencyMinorUnitExponent",
  );
  assert.ok(
    source.includes("const oldDecimals = getCurrencyMinorUnitExponent(currencyCode);") &&
    source.includes("const newDecimals = getCurrencyMinorUnitExponent(code);"),
    "Currency picker handler must determine decimal exponents for both old and new currencies",
  );
  assert.ok(
    source.includes("setTargetAmountMinorUnits((prev) =>") &&
    source.includes("decimalDiff > 0"),
    "Currency picker handler must rescale targetAmountMinorUnits proportionally to decimal difference",
  );
});

test("Q-G02: GoalFundingModal supports both Income and Transfer funding methods", () => {
  const source = readSource("../components/goal-funding-modal.tsx");

  assert.ok(source.includes("export function GoalFundingModal"), "GoalFundingModal component must be exported");
  assert.ok(source.includes("ArrowDownLeft"), "Income option must use ArrowDownLeft icon");
  assert.ok(source.includes("ArrowRightLeft"), "Transfer option must use ArrowRightLeft icon");
  assert.ok(source.includes('handleAction("income")'), "Must provide action trigger for income");
  assert.ok(source.includes('handleAction("transfer")'), "Must provide action trigger for transfer");
  assert.ok(source.includes("destinations.length > 1"), "Must support multi-destination selection");
});

test("Q-G02: GoalsScreen routes Add Funds with appropriate parameters for Income and Transfer", () => {
  const source = readSource("../screens/goals-screen.tsx");

  assert.ok(source.includes("GoalFundingModal"), "GoalsScreen must render GoalFundingModal");
  assert.ok(
    source.includes('queryParts.push(`toAccountId=${encodeURIComponent(destination.accountId)}`)'),
    "Transfer funding method must route to toAccountId for destination account",
  );
  assert.ok(
    source.includes('queryParts.push(`accountId=${encodeURIComponent(destination.accountId)}`)'),
    "Income funding method must route to accountId for destination account",
  );
  assert.ok(
    source.includes('toPocketId=${encodeURIComponent(destination.pocketId)}'),
    "Transfer funding method must route to toPocketId for destination pocket",
  );
});

test("Q-G02: Transactions route and TransactionFormModal handle destination prefilling", () => {
  const routeSource = readSource("../../../app/transactions/index.tsx");
  const screenSource = readSource("../../transactions/screens/transactions-screen.tsx");
  const modalSource = readSource("../../transactions/components/transaction-form-modal.tsx");

  // Route accepts toAccountId and toPocketId
  assert.ok(routeSource.includes("toAccountId"), "TransactionsRoute must parse toAccountId");
  assert.ok(routeSource.includes("toPocketId"), "TransactionsRoute must parse toPocketId");

  // Screen forwards to modal
  assert.ok(screenSource.includes("defaultTransferToAccountId"), "TransactionsScreen must forward defaultTransferToAccountId");
  assert.ok(screenSource.includes("defaultTransferToPocketId"), "TransactionsScreen must forward defaultTransferToPocketId");

  // Modal initializes destination
  assert.ok(modalSource.includes("setTransferToAccountId(defaultTransferToAccountId)"), "TransactionFormModal must initialize transfer destination account");
});
