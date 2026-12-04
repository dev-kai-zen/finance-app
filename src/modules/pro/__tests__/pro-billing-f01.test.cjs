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
let revenueCatOfferings = { current: null };
let purchasePackageCalls = [];
let restoreCustomerInfo = { entitlements: { active: {} } };
let queryCustomerInfo = { entitlements: { active: {} } };
let configureApiKey = null;

function monthlyOnlyOffering() {
  return {
    current: {
      lifetime: null,
      availablePackages: [
        {
          identifier: "$rc_monthly",
          product: {
            identifier: "premium_monthly",
            priceString: "$4.99",
            title: "Monthly",
            description: "Monthly sub",
          },
        },
      ],
    },
  };
}

function lifetimeOffering() {
  return {
    current: {
      lifetime: {
        identifier: "$rc_lifetime",
        product: {
          identifier: "lifetime",
          priceString: "$9.99",
          title: "Lifetime",
          description: "One-time",
        },
      },
      availablePackages: [
        {
          identifier: "$rc_lifetime",
          product: {
            identifier: "lifetime",
            priceString: "$9.99",
            title: "Lifetime",
            description: "One-time",
          },
        },
      ],
    },
  };
}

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

  if (request === "@/infrastructure/telemetry") {
    return { logTelemetryEvent: () => {} };
  }

  if (request === "react-native-purchases") {
    return {
      LOG_LEVEL: { DEBUG: "DEBUG" },
      setLogLevel: () => {},
      configure: (options) => {
        configureApiKey = options.apiKey;
      },
      getOfferings: async () => revenueCatOfferings,
      purchasePackage: async (pkg) => {
        purchasePackageCalls.push(pkg.identifier);
        return { customerInfo: queryCustomerInfo };
      },
      restorePurchases: async () => restoreCustomerInfo,
      getCustomerInfo: async () => queryCustomerInfo,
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

const proBilling = require("../services/pro-billing.service");
const { PRO_CONSTANTS } = require("../constants/pro.constants");

const originalGoogleKey = process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY;
const originalAppleKey = process.env.EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY;

beforeEach(() => {
  platformOs = "android";
  revenueCatOfferings = { current: null };
  purchasePackageCalls = [];
  restoreCustomerInfo = { entitlements: { active: {} } };
  queryCustomerInfo = { entitlements: { active: {} } };
  configureApiKey = null;
  proBilling.resetProBillingStateForTesting();
  process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY = "test_fixture_google";
  delete process.env.EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY;
});

afterEach(() => {
  proBilling.resetProBillingStateForTesting();
  if (originalGoogleKey !== undefined) {
    process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY = originalGoogleKey;
  } else {
    delete process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY;
  }
  if (originalAppleKey !== undefined) {
    process.env.EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY = originalAppleKey;
  } else {
    delete process.env.EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY;
  }
});

test("PRO-F01: monthly-only offering does not cache a purchasable package", async () => {
  revenueCatOfferings = monthlyOnlyOffering();

  const pkg = await proBilling.fetchProPackage();
  assert.equal(pkg.productId, PRO_CONSTANTS.LIFETIME_PRODUCT_ID);
  assert.equal(pkg.priceString, PRO_CONSTANTS.FALLBACK_PRICE);

  const purchase = await proBilling.purchaseLifetimePackage();
  assert.equal(purchase.success, false);
  assert.equal(purchasePackageCalls.length, 0);
});

test("PRO-F01: unrelated active entitlement is not treated as Pro", async () => {
  revenueCatOfferings = lifetimeOffering();
  queryCustomerInfo = {
    entitlements: {
      active: { unrelated_subscription: { identifier: "unrelated_subscription" } },
    },
  };

  const status = await proBilling.queryStoreEntitlementStatus();
  assert.equal(status, false);

  restoreCustomerInfo = queryCustomerInfo;
  const restore = await proBilling.restorePurchasesFromStore();
  assert.equal(restore.isPro, false);
  assert.equal(restore.restored, false);
});

test("PRO-F01: legacy and current entitlement identifiers still unlock Pro", async () => {
  revenueCatOfferings = lifetimeOffering();

  queryCustomerInfo = {
    entitlements: { active: { [PRO_CONSTANTS.LEGACY_ENTITLEMENT_ID]: {} } },
  };
  assert.equal(await proBilling.queryStoreEntitlementStatus(), true);

  queryCustomerInfo = {
    entitlements: { active: { [PRO_CONSTANTS.ENTITLEMENT_ID]: {} } },
  };
  assert.equal(await proBilling.queryStoreEntitlementStatus(), true);
});

test("PRO-F01: approved lifetime purchase uses the lifetime package id", async () => {
  revenueCatOfferings = lifetimeOffering();
  queryCustomerInfo = {
    entitlements: { active: { [PRO_CONSTANTS.ENTITLEMENT_ID]: {} } },
  };

  const purchase = await proBilling.purchaseLifetimePackage();
  assert.equal(purchase.success, true);
  assert.deepEqual(purchasePackageCalls, ["$rc_lifetime"]);
});

test("PRO-F01: iOS configuration uses the Apple RevenueCat key", async () => {
  platformOs = "ios";
  delete process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY;
  process.env.EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY = "test_fixture_apple";

  await proBilling.fetchProPackage();
  assert.equal(configureApiKey, "test_fixture_apple");
});