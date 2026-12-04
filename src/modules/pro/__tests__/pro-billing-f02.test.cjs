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

let revenueCatOfferings = { current: null };
let purchasePackageCalls = [];

function lifetimeOffering(priceString) {
  return {
    current: {
      lifetime: {
        identifier: "$rc_lifetime",
        product: {
          identifier: "lifetime",
          priceString,
          title: "Lifetime",
          description: "One-time",
        },
      },
      availablePackages: [
        {
          identifier: "$rc_lifetime",
          product: {
            identifier: "lifetime",
            priceString,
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
    return { Platform: { OS: "android" } };
  }

  if (request === "@/infrastructure/telemetry") {
    return { logTelemetryEvent: () => {} };
  }

  if (request === "react-native-purchases") {
    return {
      LOG_LEVEL: { DEBUG: "DEBUG" },
      setLogLevel: () => {},
      configure: () => {},
      getOfferings: async () => revenueCatOfferings,
      purchasePackage: async (pkg) => {
        purchasePackageCalls.push({
          identifier: pkg.identifier,
          priceString: pkg.product.priceString,
        });
        return {
          customerInfo: {
            entitlements: { active: { kaizen_finance_pro: {} } },
          },
        };
      },
      restorePurchases: async () => ({ entitlements: { active: {} } }),
      getCustomerInfo: async () => ({ entitlements: { active: {} } }),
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

beforeEach(() => {
  revenueCatOfferings = lifetimeOffering("$9.99");
  purchasePackageCalls = [];
  proBilling.resetProBillingStateForTesting();
  process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY = "test_fixture_google";
});

afterEach(() => {
  proBilling.resetProBillingStateForTesting();
  if (originalGoogleKey !== undefined) {
    process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY = originalGoogleKey;
  } else {
    delete process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY;
  }
});

test("PRO-F02: store price and checkout package stay aligned on purchase", async () => {
  const pkg = await proBilling.fetchProPackage();
  assert.equal(pkg.priceString, "$9.99");
  assert.equal(pkg.isCheckoutReady, true);

  const purchase = await proBilling.purchaseLifetimePackage();
  assert.equal(purchase.success, true);
  assert.deepEqual(purchasePackageCalls, [
    { identifier: "$rc_lifetime", priceString: "$9.99" },
  ]);
});

test("PRO-F02: removed offering shows unavailable UI snapshot and skips purchase bridge", async () => {
  await proBilling.fetchProPackage();
  revenueCatOfferings = { current: null };

  const refreshed = await proBilling.fetchProPackage({ force: true });
  assert.equal(refreshed.isCheckoutReady, false);
  assert.equal(refreshed.priceString, "");
  assert.equal(refreshed.showPhpLaunchPromo, false);
  assert.notEqual(refreshed.priceString, PRO_CONSTANTS.FALLBACK_PRICE);

  const purchase = await proBilling.purchaseLifetimePackage();
  assert.equal(purchase.success, false);
  assert.equal(purchasePackageCalls.length, 0);
});

test("PRO-F02: non-PHP storefront hides PHP launch promo metadata", async () => {
  revenueCatOfferings = lifetimeOffering("¥1,200");
  const pkg = await proBilling.fetchProPackage();
  assert.equal(pkg.isCheckoutReady, true);
  assert.equal(pkg.showPhpLaunchPromo, false);
  assert.equal(pkg.priceString, "¥1,200");
});