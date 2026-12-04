const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const ts = require("typescript");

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

const { isBannerAdEligible } = require("../utils/ad-eligibility.ts");

test("PRO-F06: banner ads stay disabled while Pro status is loading", () => {
  assert.equal(
    isBannerAdEligible({
      isPro: false,
      isProStatusLoading: true,
      platformOs: "android",
    }),
    false,
  );
});

test("PRO-F06: paid users never receive banner eligibility", () => {
  assert.equal(
    isBannerAdEligible({
      isPro: true,
      isProStatusLoading: false,
      platformOs: "android",
    }),
    false,
  );
});

test("PRO-F06: resolved free users on native platforms may show banners", () => {
  assert.equal(
    isBannerAdEligible({
      isPro: false,
      isProStatusLoading: false,
      platformOs: "android",
    }),
    true,
  );
});

test("PRO-F06: root layout does not bootstrap Mobile Ads at module load", () => {
  const layoutPath = path.resolve(__dirname, "../../../app/_layout.tsx");
  const source = fs.readFileSync(layoutPath, "utf8");
  assert.doesNotMatch(source, /void\s+initializeAdsSdk\s*\(/);
  assert.doesNotMatch(source, /initializeAdsSdk\s*\(\s*\)\s*;/);
});