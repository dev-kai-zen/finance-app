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

const metrics = {
  secureAvailabilityChecks: 0,
  secureReads: 0,
  getCustomerInfo: 0,
  getOfferings: 0,
  configure: 0,
};

const secureStorageMock = new Map();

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

  if (request === "@/utils/dev-mode") {
    return { isDevModeAllowed: () => false };
  }

  if (request === "@/infrastructure/telemetry") {
    return { logTelemetryEvent: () => {} };
  }

  if (request === "expo-secure-store") {
    return {
      isAvailableAsync: async () => {
        metrics.secureAvailabilityChecks += 1;
        return true;
      },
      getItemAsync: async (key) => {
        metrics.secureReads += 1;
        return secureStorageMock.get(key) ?? null;
      },
      setItemAsync: async (key, value) => {
        secureStorageMock.set(key, String(value));
      },
      deleteItemAsync: async (key) => {
        secureStorageMock.delete(key);
      },
      AFTER_FIRST_UNLOCK: "AFTER_FIRST_UNLOCK",
    };
  }

  if (request === "react-native-purchases") {
    return {
      LOG_LEVEL: { DEBUG: "DEBUG" },
      setLogLevel: () => {},
      configure: () => {
        metrics.configure += 1;
      },
      getOfferings: async () => {
        metrics.getOfferings += 1;
        return { current: null };
      },
      getCustomerInfo: async () => {
        metrics.getCustomerInfo += 1;
        return { entitlements: { active: {} } };
      },
      purchasePackage: async () => ({
        customerInfo: { entitlements: { active: {} } },
      }),
      restorePurchases: async () => ({ entitlements: { active: {} } }),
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

const proStatusPath = path.resolve(
  __dirname,
  "../services/pro-status.service.ts",
);
const proBillingPath = path.resolve(
  __dirname,
  "../services/pro-billing.service.ts",
);

function unloadProModules() {
  for (const key of Object.keys(require.cache)) {
    if (
      key.includes("pro-status.service") ||
      key.includes("pro-billing.service") ||
      key.includes("pro-storage.repository")
    ) {
      delete require.cache[key];
    }
  }
}

function resetMetrics() {
  metrics.secureAvailabilityChecks = 0;
  metrics.secureReads = 0;
  metrics.getCustomerInfo = 0;
  metrics.getOfferings = 0;
  metrics.configure = 0;
  secureStorageMock.clear();
}

beforeEach(() => {
  resetMetrics();
  unloadProModules();
  process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY = "test_fixture_google";
});

afterEach(() => {
  unloadProModules();
  delete process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_API_KEY;
});

test("PRO-F08: concurrent status initialization coalesces cache reads and store checks", async () => {
  const proStatus = require(proStatusPath);

  await Promise.all([
    proStatus.initializeProStatus(),
    proStatus.initializeProStatus(),
    proStatus.initializeProStatus(),
    proStatus.initializeProStatus(),
    proStatus.initializeProStatus(),
    proStatus.initializeProStatus(),
  ]);

  assert.equal(metrics.secureReads, 4, "one coalesced SecureStore read pass");
  assert.equal(metrics.getCustomerInfo, 1, "one background entitlement probe");
  assert.equal(metrics.configure, 1, "one RevenueCat configuration");
  assert.equal(metrics.getOfferings, 0, "status-only init skips offerings");
});

test("PRO-F08: shared offering load serves concurrent purchase surfaces once", async () => {
  const proStatus = require(proStatusPath);

  await Promise.all([
    proStatus.loadProOffering(),
    proStatus.loadProOffering(),
    proStatus.loadProOffering(),
  ]);

  assert.equal(metrics.getOfferings, 1);
  assert.equal(metrics.configure, 1);
});

test("PRO-F08: warm offering subscribers reuse cached snapshot without new store calls", async () => {
  const proStatus = require(proStatusPath);

  await proStatus.loadProOffering();
  resetMetrics();

  await proStatus.loadProOffering();

  assert.equal(metrics.getOfferings, 0);
  assert.equal(metrics.secureReads, 0);
});

test("PRO-F08: hidden paywall shell does not mount purchase hooks at module level", () => {
  const paywallPath = path.resolve(
    __dirname,
    "../screens/pro-paywall-modal.tsx",
  );
  const source = fs.readFileSync(paywallPath, "utf8");
  assert.match(source, /if \(!visible\)\s*\{\s*return null;/);
  assert.match(source, /loadOffering:\s*true/);
});

test("PRO-F08: status hook defaults skip offering loads", () => {
  const hookPath = path.resolve(__dirname, "../hooks/use-pro-status.ts");
  const source = fs.readFileSync(hookPath, "utf8");
  assert.match(source, /loadOffering = options\.loadOffering === true/);
  assert.doesNotMatch(source, /getProPackage\(\)/);
});