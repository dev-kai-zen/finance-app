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

let releasePurchase;
let purchaseBridgeCalls = 0;
let restoreBridgeCalls = 0;

const billingBehavior = {
  queryStoreEntitlementStatus: async () => null,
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

  if (request === "expo-secure-store") {
    const secureStorageMock = global.__proF04SecureStorage ?? new Map();
    global.__proF04SecureStorage = secureStorageMock;
    return {
      isAvailableAsync: async () => true,
      getItemAsync: async (key) => secureStorageMock.get(key) ?? null,
      setItemAsync: async (key, value) => {
        secureStorageMock.set(key, String(value));
      },
      deleteItemAsync: async (key) => {
        secureStorageMock.delete(key);
      },
      AFTER_FIRST_UNLOCK: "AFTER_FIRST_UNLOCK",
    };
  }

  if (request === "@/infrastructure/telemetry") {
    return { logTelemetryEvent: () => {} };
  }

  if (request === "react-native-purchases") {
    return {
      LOG_LEVEL: { DEBUG: "DEBUG" },
      setLogLevel: () => {},
      configure: () => {},
      getOfferings: async () => ({
        current: {
          lifetime: {
            identifier: "$rc_lifetime",
            product: {
              identifier: "lifetime",
              priceString: "$9.99",
              title: "Lifetime",
              description: "Lifetime",
            },
          },
          availablePackages: [
            {
              identifier: "$rc_lifetime",
              product: {
                identifier: "lifetime",
                priceString: "$9.99",
                title: "Lifetime",
                description: "Lifetime",
              },
            },
          ],
        },
      }),
      purchasePackage: async () => {
        purchaseBridgeCalls += 1;
        await new Promise((resolve) => {
          releasePurchase = resolve;
        });
        return {
          customerInfo: {
            entitlements: { active: { kaizen_finance_pro: {} } },
          },
        };
      },
      restorePurchases: async () => {
        restoreBridgeCalls += 1;
        return { entitlements: { active: {} } };
      },
      getCustomerInfo: async () => ({ entitlements: { active: {} } }),
    };
  }

  return originalLoad.call(this, request, parent, ...rest);
};

function clearProServiceModuleCache() {
  for (const cacheKey of Object.keys(require.cache)) {
    if (
      cacheKey.includes("pro-status.service") ||
      cacheKey.includes("pro-billing.service")
    ) {
      delete require.cache[cacheKey];
    }
  }
}

clearProServiceModuleCache();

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
const proService = require("../services/pro-status.service");

beforeEach(async () => {
  global.__proF04SecureStorage = new Map();
  purchaseBridgeCalls = 0;
  restoreBridgeCalls = 0;
  releasePurchase = undefined;
  proBilling.resetProBillingStateForTesting();
  process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY = "test_fixture_google";
  await proService.resetProStatusForTesting();
});

async function waitForNextTurn() {
  await new Promise((resolve) => setImmediate(resolve));
}

afterEach(async () => {
  if (typeof releasePurchase === "function") {
    releasePurchase();
  }
  proBilling.resetProBillingStateForTesting();
  await proService.resetProStatusForTesting();
  global.__proF04SecureStorage = new Map();
});

test("PRO-F04: overlapping purchases invoke the native purchase bridge once", async () => {
  const first = proService.purchasePro();
  const second = proService.purchasePro();
  await waitForNextTurn();
  assert.equal(purchaseBridgeCalls, 1);

  releasePurchase();
  const [resultA, resultB] = await Promise.all([first, second]);
  const busyResults = [resultA, resultB].filter(
    (result) =>
      !result.success &&
      result.error === proBilling.PRO_BILLING_OPERATION_BUSY_ERROR,
  );
  assert.equal(busyResults.length, 1);
  assert.equal(purchaseBridgeCalls, 1);
});

test("PRO-F04: restore is rejected while purchase is in flight", async () => {
  const purchasePromise = proService.purchasePro();
  await waitForNextTurn();
  assert.equal(purchaseBridgeCalls, 1);

  const restoreResult = await proService.restorePro();
  assert.equal(restoreResult.success, false);
  assert.equal(restoreResult.error, proBilling.PRO_BILLING_OPERATION_BUSY_ERROR);
  assert.equal(restoreBridgeCalls, 0);

  releasePurchase();
  await purchasePromise;
});

test("PRO-F04: billing service exposes in-flight state until operation settles", async () => {
  const purchasePromise = proBilling.purchaseLifetimePackage();
  await waitForNextTurn();
  assert.equal(proBilling.isProStoreOperationInFlight(), true);

  releasePurchase();
  await purchasePromise;
  assert.equal(proBilling.isProStoreOperationInFlight(), false);
});