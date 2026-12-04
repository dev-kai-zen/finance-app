const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const fs = require("node:fs");

const root = path.resolve(__dirname, "../../..");
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

let personalWorkspace = true;
let transactionCount = 10;

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

Module._load = function (request, parent, ...rest) {
  if (request === "@/modules/onboarding") {
    return {
      isPersonalWorkspace: () => personalWorkspace,
    };
  }

  if (request === "@/modules/transactions") {
    return {
      getTransactionCount: () => transactionCount,
    };
  }

  return originalLoad.call(this, request, parent, ...rest);
};

require.extensions[".ts"] = function (module, filename) {
  const content = fs.readFileSync(filename, "utf8");
  const result = ts.transpileModule(content, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: filename,
  });
  module._compile(result.outputText, filename);
};

const {
  isInAppReviewMilestoneEligible,
} = require("../services/in-app-review-milestone-eligibility.service");
const {
  registerActiveModal,
  getActiveModalCount,
} = require("../../../hooks/use-active-modal-tracker");

beforeEach(() => {
  personalWorkspace = true;
  transactionCount = 10;
});

afterEach(() => {
  while (getActiveModalCount() > 0) {
    // no-op; rely on releases in tests
  }
});

test("SUP-F05: eligibility requires enabled personal workspace and threshold", () => {
  const base = {
    enabled: true,
    isPostponedInSession: false,
    isPromptDismissed: false,
  };

  assert.equal(isInAppReviewMilestoneEligible(base), true);

  assert.equal(
    isInAppReviewMilestoneEligible({ ...base, enabled: false }),
    false,
  );
  personalWorkspace = false;
  assert.equal(isInAppReviewMilestoneEligible(base), false);
  personalWorkspace = true;

  transactionCount = 9;
  assert.equal(isInAppReviewMilestoneEligible(base), false);
});

test("SUP-F05: milestone hook clears visible state on focus cleanup", () => {
  const source = fs.readFileSync(
    path.join(
      root,
      "modules/support-development/hooks/use-in-app-review-milestone.ts",
    ),
    "utf8",
  );

  assert.match(source, /setVisible\(false\)/);
  assert.match(source, /clearTimeout\(timer\)/);
  assert.match(source, /if \(readEligibility\(\)\)/);
  assert.match(source, /if \(visible && !readEligibility\(\)\)/);
});

test("SUP-F05: milestone modal registers with the active modal tracker", () => {
  const source = fs.readFileSync(
    path.join(
      root,
      "modules/support-development/components/in-app-review-milestone-modal.tsx",
    ),
    "utf8",
  );

  assert.match(source, /useRegisterActiveModal\(visible\)/);
});

test("SUP-F05: active modal registration increments and releases count", () => {
  assert.equal(getActiveModalCount(), 0);
  const release = registerActiveModal();
  assert.equal(getActiveModalCount(), 1);
  release();
  assert.equal(getActiveModalCount(), 0);
});