const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "../../..");
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

const consentCalls = {
  gatherConsent: 0,
  requestInfoUpdate: 0,
  initialize: 0,
};

let consentInfo = {
  canRequestAds: true,
  privacyOptionsRequirementStatus: "NOT_REQUIRED",
};

let gatherConsentShouldReject = false;

const AdsConsentPrivacyOptionsRequirementStatus = {
  REQUIRED: "REQUIRED",
  NOT_REQUIRED: "NOT_REQUIRED",
};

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
    return { Platform: { OS: "android" } };
  }

  if (request === "react-native-google-mobile-ads") {
  const mobileAds = () => ({
    setRequestConfiguration: async () => {},
    initialize: async () => {
      consentCalls.initialize += 1;
    },
  });
  return {
    __esModule: true,
    default: mobileAds,
    AdsConsent: {
      gatherConsent: async () => {
        consentCalls.gatherConsent += 1;
        if (gatherConsentShouldReject) {
          throw new Error("UMP gather failed");
        }
      },
      requestInfoUpdate: async () => {
        consentCalls.requestInfoUpdate += 1;
      },
      getConsentInfo: async () => ({ ...consentInfo }),
      showPrivacyOptionsForm: async () => {},
    },
    AdsConsentPrivacyOptionsRequirementStatus,
    MaxAdContentRating: { G: "G" },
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

const consentServicePath = path.resolve(
  __dirname,
  "../services/ads-consent.service.ts",
);
const adsServicePath = path.resolve(__dirname, "../services/ads.service.ts");

function unloadAdsModules() {
  for (const key of Object.keys(require.cache)) {
    if (key.includes("ads-consent.service") || key.includes("ads.service")) {
      delete require.cache[key];
    }
  }
}

beforeEach(() => {
  consentCalls.gatherConsent = 0;
  consentCalls.requestInfoUpdate = 0;
  consentCalls.initialize = 0;
  gatherConsentShouldReject = false;
  consentInfo = {
    canRequestAds: true,
    privacyOptionsRequirementStatus: "NOT_REQUIRED",
  };
  unloadAdsModules();
});

afterEach(() => {
  unloadAdsModules();
});

test("PRO-F07: ensureAdsConsentReady gathers UMP consent once and caches result", async () => {
  const consent = require(consentServicePath);
  consent.resetAdsConsentStateForTesting();

  const first = await consent.ensureAdsConsentReady();
  const second = await consent.ensureAdsConsentReady();

  assert.equal(consentCalls.gatherConsent, 1);
  assert.equal(first.canRequestAds, true);
  assert.equal(second.canRequestAds, true);
  assert.equal(first.resolved, true);
});

test("PRO-F07: consent errors fail closed and block ad SDK initialization", async () => {
  gatherConsentShouldReject = true;

  const consent = require(consentServicePath);
  const ads = require(adsServicePath);
  consent.resetAdsConsentStateForTesting();
  ads.resetAdsSdkStateForTesting();

  const snapshot = await consent.ensureAdsConsentReady();
  assert.equal(snapshot.canRequestAds, false);

  const ready = await ads.initializeAdsSdk();
  assert.equal(ready, false);
  assert.equal(consentCalls.initialize, 0);
  assert.equal(ads.isAdsSdkInitialized(), false);
});

test("PRO-F07: initializeAdsSdk runs only after canRequestAds is true", async () => {
  const consent = require(consentServicePath);
  const ads = require(adsServicePath);
  consent.resetAdsConsentStateForTesting();
  ads.resetAdsSdkStateForTesting();

  const ready = await ads.initializeAdsSdk();
  assert.equal(ready, true);
  assert.equal(consentCalls.gatherConsent, 1);
  assert.equal(consentCalls.initialize, 1);
  assert.equal(ads.isAdsSdkInitialized(), true);
});

test("PRO-F07: refreshAdsConsentInfo marks privacy options when required", async () => {
  consentInfo = {
    canRequestAds: true,
    privacyOptionsRequirementStatus: "REQUIRED",
  };

  const consent = require(consentServicePath);
  consent.resetAdsConsentStateForTesting();

  const snapshot = await consent.refreshAdsConsentInfo();
  assert.equal(snapshot.privacyOptionsRequired, true);
  assert.equal(consentCalls.requestInfoUpdate, 1);
  assert.equal(consentCalls.gatherConsent, 0);
});

test("PRO-F07: denied canRequestAds skips Mobile Ads initialize", async () => {
  consentInfo = {
    canRequestAds: false,
    privacyOptionsRequirementStatus: "NOT_REQUIRED",
  };

  const consent = require(consentServicePath);
  const ads = require(adsServicePath);
  consent.resetAdsConsentStateForTesting();
  ads.resetAdsSdkStateForTesting();

  const ready = await ads.initializeAdsSdk();
  assert.equal(ready, false);
  assert.equal(consentCalls.initialize, 0);
});

test("PRO-F07: ad banner mounts only when SDK initialization succeeds", () => {
  const bannerPath = path.resolve(__dirname, "../components/ad-banner.tsx");
  const source = fs.readFileSync(bannerPath, "utf8");
  assert.match(source, /initializeAdsSdk\(\)\.then\(\(ready\)/);
  assert.match(source, /if \(!cancelled && ready\)/);
});