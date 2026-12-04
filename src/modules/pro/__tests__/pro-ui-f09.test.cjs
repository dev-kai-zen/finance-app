const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "../../..");
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

Module._load = function (request, parent, ...rest) {
  if (request === "react-native") {
    return { Platform: { OS: "android" }, NativeModules: { RNPurchases: {} } };
  }

  if (request === "react-native-purchases") {
    return {
      LOG_LEVEL: { DEBUG: "DEBUG" },
      default: {},
    };
  }

  if (request === "@/infrastructure/telemetry") {
    return { logTelemetryEvent: () => {} };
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

const { PRO_BILLING_OPERATION_BUSY_ERROR } = require("../services/pro-billing.service");
const { resolveProStoreUserMessage } = require("../utils/pro-store-user-message.ts");

test("PRO-F09: blur ProGate mounts restore feedback modal", () => {
  const gatePath = path.resolve(__dirname, "../components/pro-gate.tsx");
  const source = fs.readFileSync(gatePath, "utf8");
  const blurSection = source.slice(source.indexOf('if (mode === "blur")'));
  assert.match(blurSection, /\{feedbackModal\}/);
  assert.match(source, /const feedbackModal = \(\s*<NotificationModal/);
});

test("PRO-F09: paywall close control exposes 44px touch target", () => {
  const paywallPath = path.resolve(__dirname, "../screens/pro-paywall-modal.tsx");
  const source = fs.readFileSync(paywallPath, "utf8");
  assert.match(source, /hitSlop=\{\{ top: 12, bottom: 12, left: 12, right: 12 \}\}/);
  assert.match(source, /minHeight: 44/);
  assert.match(source, /minWidth: 44/);
});

test("PRO-F09: carousel copy resolves through localization keys", () => {
  const carouselPath = path.resolve(__dirname, "../components/pro-cards-carousel.tsx");
  const source = fs.readFileSync(carouselPath, "utf8");
  assert.match(source, /t\(card\.badgeKey/);
  assert.doesNotMatch(source, /card\.badge[^K]/);
});

test("PRO-F09: ads sponsored label uses localization catalog", () => {
  const dockPath = path.resolve(__dirname, "../../ads/components/anchored-ad-dock.tsx");
  const source = fs.readFileSync(dockPath, "utf8");
  assert.match(source, /common\.sponsoredAdLabel/);
  assert.doesNotMatch(source, />SPONSORED</);
});

test("PRO-F09: store errors map to localized user messaging", () => {
  const t = (key) => `localized:${key}`;
  assert.equal(
    resolveProStoreUserMessage(PRO_BILLING_OPERATION_BUSY_ERROR, t, "purchase"),
    "localized:pro.billingBusyMsg",
  );
  assert.equal(
    resolveProStoreUserMessage("native SDK exploded", t, "restore"),
    "localized:pro.restoreErrorMsg",
  );
});

test("PRO-F09: blur report gate scrolls locked preview content", () => {
  const gatePath = path.resolve(__dirname, "../components/pro-gate.tsx");
  const source = fs.readFileSync(gatePath, "utf8");
  const blurSection = source.slice(source.indexOf('if (mode === "blur")'));
  assert.match(blurSection, /blurGateScroll/);
  assert.match(blurSection, /<ScrollView/);
});

test("PRO-F09: purchase CTAs allow multi-line labels on narrow widths", () => {
  const paywallPath = path.resolve(__dirname, "../screens/pro-paywall-modal.tsx");
  const source = fs.readFileSync(paywallPath, "utf8");
  assert.match(source, /purchaseButton:[\s\S]*flexWrap: "wrap"/);
  assert.match(source, /purchaseButtonText:[\s\S]*flexShrink: 1/);
});

test("PRO-F09: compact feature modal scrolls and gates hooks when closed", () => {
  const featurePath = path.resolve(__dirname, "../components/pro-feature-modal.tsx");
  const source = fs.readFileSync(featurePath, "utf8");
  assert.match(source, /function ProFeatureModalContent/);
  assert.match(source, /<ScrollView/);
  assert.match(source, /if \(!props\.visible\)\s*\{\s*return null;/);
});