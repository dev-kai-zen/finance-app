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
let storeReviewAvailable = true;
let requestReviewCalls = 0;
let openedUrls = [];
let canOpenMarket = true;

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
    };
  }

  if (request === "expo-store-review") {
    return {
      isAvailableAsync: async () => storeReviewAvailable,
      requestReview: async () => {
        requestReviewCalls += 1;
      },
    };
  }

  if (request === "expo-linking") {
    return {
      canOpenURL: async (url) =>
        canOpenMarket && url.startsWith("market://"),
      openURL: async (url) => {
        openedUrls.push(url);
      },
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

const { requestInAppReview } = require("../services/request-in-app-review.service");
const { openStoreReviewPage } = require("../services/open-store-review.service");
const {
  STORE_URL_MARKET,
  STORE_URL_WEB,
} = require("../constants/support-development.constants");

beforeEach(() => {
  platformOs = "android";
  storeReviewAvailable = true;
  requestReviewCalls = 0;
  openedUrls = [];
  canOpenMarket = true;
});

afterEach(() => {
  delete require.cache[
    require.resolve("../services/request-in-app-review.service")
  ];
  delete require.cache[require.resolve("../services/open-store-review.service")];
  delete require.cache[
    require.resolve("../services/request-in-app-review.service")
  ];
});

test("SUP-F01: suppressed in-app review resolves without opening the store listing", async () => {
  await requestInAppReview();

  assert.equal(requestReviewCalls, 1);
  assert.deepEqual(openedUrls, []);
});

test("SUP-F01: explicit store handoff opens one Android market URL per action", async () => {
  const result = await openStoreReviewPage();

  assert.equal(requestReviewCalls, 0);
  assert.equal(result.success, true);
  assert.equal(result.openedUrl, STORE_URL_MARKET);
  assert.deepEqual(openedUrls, [STORE_URL_MARKET]);
});

test("SUP-F01: milestone Rate Now uses store launch recovery after explicit handoff", () => {
  const source = fs.readFileSync(
    path.join(
      root,
      "modules/support-development/hooks/use-in-app-review-milestone.ts",
    ),
    "utf8",
  );

  assert.match(source, /launchStoreReviewWithRecovery/);
  assert.doesNotMatch(source, /requestInAppReview/);
});

test("SUP-F01: Support rate subtitles stay neutral in en, fil, and es", () => {
  const localesDir = path.join(
    root,
    "infrastructure/localization/translations/locales",
  );

  for (const locale of ["en", "fil", "es"]) {
    const source = fs.readFileSync(
      path.join(localesDir, locale, "app-info.ts"),
      "utf8",
    );
    const match = source.match(/rateSubtitle:\s*("([^"]+)"|(\s*"[^"]+"\s*,?\s*)+)/);
    assert.ok(match, `rateSubtitle missing in ${locale}`);
    const block = source.slice(
      source.indexOf("rateSubtitle:"),
      source.indexOf("rateAction:"),
    );
    assert.doesNotMatch(block, /5.star|5-star|5 estrella/i, locale);
  }
});