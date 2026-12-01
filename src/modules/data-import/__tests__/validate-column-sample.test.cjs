const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), Module = require("node:module"), ts = require("typescript");

const root = path.resolve(__dirname, "../../..");
const resolve = Module._resolveFilename, load = Module._load;

Module._resolveFilename = function (request, parent, ...args) {
  return resolve.call(this, request.startsWith("@/") ? path.join(root, request.slice(2)) : request, parent, ...args);
};

const EXPONENTS = { JPY: 0, PHP: 2, USD: 2, EUR: 2, GBP: 2, KWD: 3 };
Module._load = function (request, ...args) {
  if (request === "@/utils/currency") {
    return {
      getCurrencyMinorUnitExponent: (code) => EXPONENTS[code] ?? 2,
    };
  }
  return load.call(this, request, ...args);
};

require.extensions[".ts"] = require.extensions[".tsx"] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }, fileName: filename,
}).outputText, filename);

const { validateColumnSample } = require("../utils/validate-column-sample.ts");
const { parseImportAmount, parseImportDate, parseImportCreditLimit, parseImportBillingDay } = require("../utils/csv.ts");

const defaultOptions = {
  kind: "transactions",
  source: "",
  columns: {},
  dateFormat: "ymd",
  decimal: ".",
  defaultCurrency: "PHP",
  defaultAccount: "",
  transferMode: "single",
  accounts: {},
  categories: {},
  decisions: {},
};

test("date validation: returns null for valid format and suggests format for alternative formats", () => {
  assert.equal(validateColumnSample("date", "2026-05-11", defaultOptions), null);

  const dmyResult = validateColumnSample("date", "15/08/2026", defaultOptions);
  assert.ok(dmyResult);
  assert.equal(dmyResult.warningKey, "dataImport.wizard.formatMismatchDate");
  assert.equal(dmyResult.suggestedFormat, "dmy");

  const textResult = validateColumnSample("date", "Coffee at Starbucks", defaultOptions);
  assert.ok(textResult);
  assert.equal(textResult.warningKey, "dataImport.wizard.formatMismatchDate");
  assert.equal(textResult.suggestedFormat, undefined);
});

test("IMP-F08: time hints strictly match authoritative 24-hour parseImportDate rules", () => {
  const cases = [
    ["00:00", true],
    ["09:15:00", true],
    ["14:30", true],
    ["23:59:59", true],
    ["03:00 PM", false],
    ["02:30 am", false],
    ["9:15", false],
    ["24:00", false],
    ["12:60", false],
    ["Lunch time", false],
  ];

  for (const [sample, shouldPass] of cases) {
    let parserOk = true;
    try {
      parseImportDate("2026-01-02", "ymd", sample);
    } catch {
      parserOk = false;
    }
    assert.equal(parserOk, shouldPass, `Parser expectation mismatch for time "${sample}"`);

    const hint = validateColumnSample("time", sample, defaultOptions);
    if (shouldPass) {
      assert.equal(hint, null, `Hint must accept valid 24h time "${sample}"`);
    } else {
      assert.ok(hint, `Hint must warn on rejected time "${sample}"`);
      assert.equal(hint.warningKey, "dataImport.wizard.formatMismatchTime");
    }
  }
});

test("IMP-F08: amount, debit/credit, and openingBalance hints strictly match parseImportAmount (symbols, decimals, zero, JPY/PHP/KWD precision)", () => {
  // Plain valid amounts pass
  assert.equal(validateColumnSample("amount", "1250.50", defaultOptions), null);
  assert.equal(validateColumnSample("amount", "1,250.50", defaultOptions), null);
  assert.equal(validateColumnSample("amount", "-45.00", defaultOptions), null);

  // Currency symbols and letters must warn (parser rejects them)
  for (const bad of ["₱350.00", "$1,200.50", "USD 50.00", "Salary", "0", "0.00"]) {
    const hint = validateColumnSample("amount", bad, defaultOptions);
    assert.ok(hint, `Expected warning for amount "${bad}"`);
    assert.equal(hint.warningKey, "dataImport.wizard.formatMismatchAmount");
  }

  // Opposite decimal format still suggests switching when it parses cleanly
  const decimalMismatch = validateColumnSample("amount", "1.250,50", defaultOptions);
  assert.ok(decimalMismatch);
  assert.equal(decimalMismatch.warningKey, "dataImport.wizard.formatMismatchDecimal");
  assert.equal(decimalMismatch.suggestedDecimal, ",");

  // Precision parity across JPY (0), PHP (2), and KWD (3)
  const precisionCases = [
    ["JPY", "1000", true],
    ["JPY", "1000.50", false],
    ["PHP", "1000.50", true],
    ["PHP", "1000.505", false],
    ["KWD", "1000.125", true],
    ["KWD", "1000.1255", false],
  ];
  for (const [currency, sample, shouldPass] of precisionCases) {
    let parserOk = true;
    try {
      parseImportAmount(sample, currency, ".");
    } catch {
      parserOk = false;
    }
    assert.equal(parserOk, shouldPass, `Parser mismatch for ${currency} "${sample}"`);

    const hint = validateColumnSample("amount", sample, defaultOptions, null, currency);
    assert.equal(hint === null, shouldPass, `Hint mismatch for ${currency} "${sample}"`);
  }

  // Zero is valid for openingBalance and debit/credit, negative is valid for openingBalance only
  assert.equal(validateColumnSample("openingBalance", "0", defaultOptions), null);
  assert.equal(validateColumnSample("openingBalance", "-500.00", defaultOptions), null);
  assert.ok(validateColumnSample("openingBalance", "₱500.00", defaultOptions));
  assert.equal(validateColumnSample("debit", "0", defaultOptions), null);
  assert.equal(validateColumnSample("debit", "150.00", defaultOptions), null);
  const negativeDebit = validateColumnSample("debit", "-150.00", defaultOptions);
  assert.ok(negativeDebit);
  assert.equal(negativeDebit.warningKey, "dataImport.wizard.formatMismatchDebitCredit");
});

test("IMP-F08: currency validation enforces active catalog currencies when catalog is loaded", () => {
  const catalog = { currencies: ["PHP", "USD", "EUR"] };
  assert.equal(validateColumnSample("currency", "USD", defaultOptions, catalog), null);
  assert.equal(validateColumnSample("currency", "php", defaultOptions, catalog), null);

  // Inactive 3-letter currency must warn when catalog is present
  const inactive = validateColumnSample("currency", "GBP", defaultOptions, catalog);
  assert.ok(inactive, "Inactive 3-letter currency GBP must warn against active catalog");
  assert.equal(inactive.warningKey, "dataImport.wizard.formatMismatchCurrencyInactive");
  assert.equal(inactive.warningParams.value, "GBP");

  // Non-3-letter string warns with formatMismatchCurrency
  const invalid = validateColumnSample("currency", "Cash", defaultOptions, catalog);
  assert.ok(invalid);
  assert.equal(invalid.warningKey, "dataImport.wizard.formatMismatchCurrency");

  // Without a loaded catalog, valid 3-letter ISO-shaped code is tolerated
  assert.equal(validateColumnSample("currency", "GBP", defaultOptions, null), null);
});

test("account and category validation: flags samples that look like amounts or dates", () => {
  assert.equal(validateColumnSample("account", "BDO Savings", defaultOptions), null);
  assert.equal(validateColumnSample("category", "Food & Dining", defaultOptions), null);

  const numericAccount = validateColumnSample("account", "1500.00", defaultOptions);
  assert.ok(numericAccount);
  assert.equal(numericAccount.warningKey, "dataImport.wizard.formatMismatchAccount");

  const dateCategory = validateColumnSample("category", "2026-01-15", defaultOptions);
  assert.ok(dateCategory);
  assert.equal(dateCategory.warningKey, "dataImport.wizard.formatMismatchCategory");
});

test("credit card column validation: matches parseImportCreditLimit and parseImportBillingDay", () => {
  assert.equal(validateColumnSample("creditLimit", "50000.00", defaultOptions), null);
  assert.equal(validateColumnSample("creditLimit", "0", defaultOptions), null);
  assert.ok(validateColumnSample("creditLimit", "₱50,000.00", defaultOptions));
  assert.throws(() => parseImportCreditLimit("₱50,000.00", "PHP", "."));

  const negLimit = validateColumnSample("creditLimit", "-5000", defaultOptions);
  assert.ok(negLimit);
  assert.equal(negLimit.warningKey, "dataImport.wizard.formatMismatchCreditLimit");

  for (const [sample, shouldPass] of [["1", true], ["15", true], ["31", true], ["0", false], ["35", false], ["15.5", false]]) {
    let parserOk = true;
    try { parseImportBillingDay(sample); } catch { parserOk = false; }
    assert.equal(parserOk, shouldPass);
    const hint = validateColumnSample("statementDay", sample, defaultOptions);
    assert.equal(hint === null, shouldPass, `Billing day hint mismatch for "${sample}"`);
  }
});
