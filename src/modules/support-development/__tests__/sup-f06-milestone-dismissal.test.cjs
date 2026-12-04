const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const fs = require("node:fs");

const root = path.resolve(__dirname, "../../..");
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

let personalWorkspace = true;
let activityUnitCount = 10;
let promptDismissed = false;
let lastPromptedMs = null;

const COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000;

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
    return { isPersonalWorkspace: () => personalWorkspace };
  }

  if (request === "@/modules/transactions") {
    return {
      hasReviewMilestoneActivityThreshold: (threshold) =>
        activityUnitCount >= threshold,
    };
  }

  if (request === "@/modules/settings") {
    return {
      isPromptDismissed: () => promptDismissed,
      getInAppReviewLastPromptedTimestamp: () => lastPromptedMs,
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
  isInAppReviewCooldownActive,
  isInAppReviewMilestoneEligible,
} = require("../services/in-app-review-milestone-eligibility.service");
const {
  REVIEW_PROMPT_COOLDOWN_MS,
} = require("../constants/support-development.constants");

beforeEach(() => {
  personalWorkspace = true;
  activityUnitCount = 10;
  promptDismissed = false;
  lastPromptedMs = null;
});

test("SUP-F06: cooldown blocks eligibility until three days pass", () => {
  const now = Date.UTC(2026, 0, 10);
  lastPromptedMs = now - 2 * 24 * 60 * 60 * 1000;

  assert.equal(
    isInAppReviewCooldownActive(lastPromptedMs, now, COOLDOWN_MS),
    true,
  );
  assert.equal(
    isInAppReviewMilestoneEligible({ enabled: true, nowMs: now }),
    false,
  );

  const afterCooldown = now + COOLDOWN_MS;
  assert.equal(
    isInAppReviewCooldownActive(lastPromptedMs, afterCooldown, COOLDOWN_MS),
    false,
  );
  assert.equal(
    isInAppReviewMilestoneEligible({ enabled: true, nowMs: afterCooldown }),
    true,
  );
});

test("SUP-F06: permanent dismissal overrides cooldown eligibility", () => {
  promptDismissed = true;
  lastPromptedMs = Date.UTC(2026, 0, 1);

  assert.equal(isInAppReviewMilestoneEligible({ enabled: true }), false);
});

test("SUP-F06: milestone hook defers durable dismissal until store handoff succeeds", () => {
  const source = fs.readFileSync(
    path.join(
      root,
      "modules/support-development/hooks/use-in-app-review-milestone.ts",
    ),
    "utf8",
  );

  assert.match(source, /isRateNowInFlight/);
  assert.match(source, /if \(result\.success\)/);
  assert.doesNotMatch(
    source,
    /setVisible\(false\);\s*\n\s*experience\.dismissPrompt\("inAppReview10MilestoneDismissed"\);\s*\n\s*await launchStoreReviewWithRecovery/s,
  );
  assert.match(source, /postponeInAppReviewMilestone/);
});

test("SUP-F06: Settings exposes persisted Maybe Later timestamp write", () => {
  const source = fs.readFileSync(
    path.join(
      root,
      "modules/settings/hooks/use-experience-preferences.ts",
    ),
    "utf8",
  );

  assert.match(source, /postponeInAppReviewMilestone/);
  assert.match(source, /setInAppReviewLastPromptedTimestamp\(Date\.now\(\)\)/);
});

test("SUP-F06: cooldown constant matches three-day policy", () => {
  assert.equal(REVIEW_PROMPT_COOLDOWN_MS, COOLDOWN_MS);
});