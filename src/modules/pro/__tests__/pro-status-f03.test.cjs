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

const billingBehavior = {
  queryStoreEntitlementStatus: async () => null,
  purchaseLifetimePackage: async () => ({ success: true, isPro: true }),
  restorePurchasesFromStore: async () => ({
    success: true,
    isPro: false,
    restored: false,
  }),
};

let delayedQueryResolve = null;

async function flushAsyncWork() {
  await new Promise((resolve) => setImmediate(resolve));
  await new Promise((resolve) => setImmediate(resolve));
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

  if (request === "expo-secure-store") {
    const secureStorageMock = global.__proF03SecureStorage ?? new Map();
    global.__proF03SecureStorage = secureStorageMock;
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

  if (
    request.endsWith("pro-billing.service") ||
    request.endsWith("pro-billing.service.ts")
  ) {
    return {
      fetchProPackage: async () => ({
        identifier: "$rc_lifetime",
        productId: "lifetime",
        priceString: "$9.99",
        title: "Lifetime",
        description: "Lifetime",
        isCheckoutReady: true,
        showPhpLaunchPromo: false,
      }),
      isProStoreOperationInFlight: () => false,
      PRO_BILLING_OPERATION_BUSY_ERROR:
        "Another billing operation is already in progress.",
      purchaseLifetimePackage: async () => billingBehavior.purchaseLifetimePackage(),
      queryStoreEntitlementStatus: async () => billingBehavior.queryStoreEntitlementStatus(),
      restorePurchasesFromStore: async () => billingBehavior.restorePurchasesFromStore(),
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

const proRepo = require("../repositories/pro-storage.repository");
const proService = require("../services/pro-status.service");

beforeEach(async () => {
  global.__proF03SecureStorage = new Map();
  delayedQueryResolve = null;
  billingBehavior.queryStoreEntitlementStatus = async () => null;
  billingBehavior.purchaseLifetimePackage = async () => ({ success: true, isPro: true });
  billingBehavior.restorePurchasesFromStore = async () => ({
    success: true,
    isPro: false,
    restored: false,
  });
  await proService.resetProStatusForTesting();
});

afterEach(async () => {
  await proService.resetProStatusForTesting();
  global.__proF03SecureStorage = new Map();
});

test("PRO-F03: verified startup negative clears secure_store cache and snapshot", async () => {
  await proRepo.writeCachedProUnlock("kaizen_pro_lifetime");
  billingBehavior.queryStoreEntitlementStatus = async () => false;

  const initial = await proService.initializeProStatus();
  assert.equal(initial.isPro, true);
  assert.equal(initial.source, "secure_store");

  await flushAsyncWork();

  const status = proService.getCurrentProStatus();
  assert.equal(status.isPro, false);
  assert.equal(status.source, "none");

  const cache = await proRepo.readCachedProState();
  assert.equal(cache.isPro, false);
});

test("PRO-F03: empty restore reconciles shared state and durable cache", async () => {
  billingBehavior.queryStoreEntitlementStatus = async () => null;
  await proRepo.writeCachedProUnlock("kaizen_pro_lifetime");
  await proService.initializeProStatus();
  assert.equal(proService.getCurrentProStatus().isPro, true);

  const restore = await proService.restorePro();
  assert.equal(restore.success, true);
  assert.equal(restore.isPro, false);
  assert.equal(restore.restored, false);
  assert.equal(proService.getCurrentProStatus().isPro, false);

  const cache = await proRepo.readCachedProState();
  assert.equal(cache.isPro, false);
});

test("PRO-F03: unavailable store authority preserves cached paid snapshot", async () => {
  await proRepo.writeCachedProUnlock("kaizen_pro_lifetime");
  billingBehavior.queryStoreEntitlementStatus = async () => null;

  await proService.initializeProStatus();
  await flushAsyncWork();

  assert.equal(proService.getCurrentProStatus().isPro, true);
  assert.equal((await proRepo.readCachedProState()).isPro, true);
});

test("PRO-F03: purchase after startup query begins is not revoked by delayed negative", async () => {
  billingBehavior.queryStoreEntitlementStatus = () =>
    new Promise((resolve) => {
      delayedQueryResolve = () => resolve(false);
    });

  await proRepo.writeCachedProUnlock("kaizen_pro_lifetime");
  const initial = await proService.initializeProStatus();
  assert.equal(initial.isPro, true);

  const purchase = await proService.purchasePro();
  assert.equal(purchase.success, true);

  delayedQueryResolve();
  await flushAsyncWork();

  const status = proService.getCurrentProStatus();
  assert.equal(status.isPro, true);
  assert.equal(status.source, "revenuecat");
  assert.equal((await proRepo.readCachedProState()).isPro, true);
});