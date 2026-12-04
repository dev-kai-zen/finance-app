const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const fs = require("node:fs");

global.__DEV__ = true;

const root = path.resolve(__dirname, "../../..");
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

let platformOs = "android";
let openedUrls = [];
let canOpenMarket = true;
let openUrlFailures = new Set();
let alertCalls = [];
let shareCalls = [];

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
    return {
      Platform: {
        get OS() {
          return platformOs;
        },
      },
      Alert: {
        alert: (...args) => {
          alertCalls.push(args);
        },
      },
      Share: {
        share: async (payload) => {
          shareCalls.push(payload);
        },
      },
    };
  }

  if (request === "expo-linking") {
    return {
      canOpenURL: async (url) =>
        canOpenMarket && url.startsWith("market://"),
      openURL: async (url) => {
        if (openUrlFailures.has(url)) {
          throw new Error(`launch_failed:${url}`);
        }
        openedUrls.push(url);
      },
    };
  }

  if (request === "@/infrastructure/localization") {
    return {
      getEffectiveAppLocale: () => "en",
      translateForLocale: (_locale, key) => key,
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

const { openStoreReviewPage } = require("../services/open-store-review.service");
const {
  launchStoreReviewWithRecovery,
} = require("../services/launch-store-review-with-recovery.service");
const {
  STORE_URL_MARKET,
  STORE_URL_WEB,
} = require("../constants/support-development.constants");

function clearServiceCache() {
  for (const key of Object.keys(require.cache)) {
    if (
      key.includes("support-development/services/") ||
      key.includes("support-development/types/")
    ) {
      delete require.cache[key];
    }
  }
}

beforeEach(() => {
  platformOs = "android";
  openedUrls = [];
  canOpenMarket = true;
  openUrlFailures = new Set();
  alertCalls = [];
  shareCalls = [];
  clearServiceCache();
});

afterEach(() => {
  clearServiceCache();
});

test("SUP-F02: Android market rejection falls back to HTTPS listing", async () => {
  openUrlFailures.add(STORE_URL_MARKET);

  const result = await openStoreReviewPage();

  assert.equal(result.success, true);
  assert.equal(result.openedUrl, STORE_URL_WEB);
  assert.deepEqual(openedUrls, [STORE_URL_WEB]);
});

test("SUP-F02: both handlers failing return structured failure with canonical listing URL", async () => {
  openUrlFailures.add(STORE_URL_MARKET);
  openUrlFailures.add(STORE_URL_WEB);

  const result = await openStoreReviewPage();

  assert.equal(result.success, false);
  assert.equal(result.listingUrl, STORE_URL_WEB);
  assert.deepEqual(openedUrls, []);
});

test("SUP-F02: missing Android market handler opens only the HTTPS listing", async () => {
  canOpenMarket = false;

  const result = await openStoreReviewPage();

  assert.equal(result.success, true);
  assert.deepEqual(openedUrls, [STORE_URL_WEB]);
});

test("SUP-F02: total launch failure shows localized recovery with retry and share link", async () => {
  openUrlFailures.add(STORE_URL_MARKET);
  openUrlFailures.add(STORE_URL_WEB);

  await launchStoreReviewWithRecovery();

  assert.equal(alertCalls.length, 1);
  const [title, message, actions] = alertCalls[0];
  assert.equal(title, "supportDevelopment.rateOpenFailedTitle");
  assert.equal(message, "supportDevelopment.rateOpenFailedMessage");
  assert.equal(actions.length, 3);
  assert.equal(actions[0].text, "common.cancel");
  assert.equal(actions[1].text, "supportDevelopment.rateCopyLinkAction");
  assert.equal(actions[2].text, "common.retry");

  void actions[1].onPress();
  assert.equal(shareCalls.length, 1);
  assert.equal(shareCalls[0].message, STORE_URL_WEB);
});

test("SUP-F02: Support rate action routes through launch recovery service", () => {
  const screenSource = fs.readFileSync(
    path.join(
      root,
      "modules/support-development/screens/support-development-screen.tsx",
    ),
    "utf8",
  );

  assert.match(screenSource, /launchStoreReviewWithRecovery/);
  assert.doesNotMatch(screenSource, /openStoreReviewPage/);
});