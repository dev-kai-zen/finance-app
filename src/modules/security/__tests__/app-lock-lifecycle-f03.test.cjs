const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const nodeCrypto = require("node:crypto");
const ts = require("typescript");

const root = path.resolve(__dirname, "../../..");
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

let mockPlatformOS = "android";
const secureStorageMock = new Map();
let secureGetDelayMs = 0;
let secureGetCalls = [];
let onAuthenticateCallback = null;
let appStateListeners = [];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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
      get Platform() {
        return { OS: mockPlatformOS };
      },
      AppState: {
        addEventListener: (_event, cb) => {
          appStateListeners.push(cb);
          return {
            remove: () => {
              appStateListeners = appStateListeners.filter((l) => l !== cb);
            },
          };
        },
      },
      StyleSheet: { create: (s) => s, absoluteFill: {} },
    };
  }
  if (request === "expo-secure-store") {
    return {
      AFTER_FIRST_UNLOCK: "AFTER_FIRST_UNLOCK",
      isAvailableAsync: async () => true,
      getItemAsync: async (key) => {
        secureGetCalls.push(key);
        if (secureGetDelayMs > 0) await sleep(secureGetDelayMs);
        return secureStorageMock.get(key) ?? null;
      },
      setItemAsync: async (key, value) => {
        secureStorageMock.set(key, String(value));
      },
      deleteItemAsync: async (key) => {
        secureStorageMock.delete(key);
      },
    };
  }
  if (request === "expo-crypto") {
    return {
      getRandomBytesAsync: async (count) => nodeCrypto.randomBytes(count),
      randomUUID: () => nodeCrypto.randomUUID(),
      digestStringAsync: async (_algo, str) =>
        nodeCrypto.createHash("sha256").update(str).digest("hex"),
      CryptoDigestAlgorithm: { SHA256: "SHA-256" },
    };
  }
  if (request === "expo-local-authentication") {
    return {
      hasHardwareAsync: async () => true,
      isEnrolledAsync: async () => true,
      supportedAuthenticationTypesAsync: async () => [1],
      authenticateAsync: async (opts) => {
        if (onAuthenticateCallback) {
          await onAuthenticateCallback(opts);
        }
        return { success: true };
      },
      AuthenticationType: { FINGERPRINT: 1, FACIAL_RECOGNITION: 2, IRIS: 3 },
    };
  }
  return originalLoad.call(this, request, parent, ...rest);
};

require.extensions[".ts"] = (module, filename) => {
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: filename,
  }).outputText;
  module._compile(code, filename);
};

const {
  setPassword,
  setBiometricsEnabled,
} = require("../services/security-state.service");
const { authenticateWithBiometrics } = require("../services/biometrics.service");
const { appLockLifecycle } = require("../services/app-lock-lifecycle.service");
const { SECURE_STORAGE_KEYS } = require("../repositories/secure-storage.repository");

const flushMicrotasks = () => new Promise((resolve) => setImmediate(resolve));

beforeEach(() => {
  mockPlatformOS = "android";
  secureGetDelayMs = 0;
  secureGetCalls = [];
  onAuthenticateCallback = null;
});

afterEach(() => {
  secureGetDelayMs = 0;
  onAuthenticateCallback = null;
  appLockLifecycle.resetSuspension();
});

test("SEC-F03: concurrent initialize() calls coalesce to a single SecureStore read", async () => {
  await setPassword("coldStart123");
  secureGetCalls = [];
  secureGetDelayMs = 15;

  const [r1, r2, r3] = await Promise.all([
    appLockLifecycle.initialize(),
    appLockLifecycle.initialize(),
    appLockLifecycle.initialize(),
  ]);

  assert.equal(r1, true);
  assert.equal(r2, true);
  assert.equal(r3, true);
  // 1 getSecurityConfig() = 3 SecureStore.getItemAsync calls (not 9)
  assert.equal(
    secureGetCalls.length,
    3,
    `Expected 3 coalesced SecureStore reads, got ${secureGetCalls.length}`,
  );
});

test("SEC-F03: Android unlocked biometric prompts suspend auto-lock across inactive -> active, while genuine backgrounding still locks", async () => {
  mockPlatformOS = "android";
  await setPassword("androidPass123");
  await flushMicrotasks();
  appLockLifecycle.unlock();
  appLockLifecycle.resetSuspension();
  assert.equal(appLockLifecycle.getIsLocked(), false);

  // Simulate Android BiometricPrompt triggering inactive -> active during setBiometricsEnabled(true)
  onAuthenticateCallback = async () => {
    for (const listener of appStateListeners) await listener("inactive");
    for (const listener of appStateListeners) await listener("active");
  };

  const enableRes = await setBiometricsEnabled(true);
  assert.equal(enableRes.success, true);
  assert.equal(
    appLockLifecycle.getIsLocked(),
    false,
    "Enabling biometrics on Android must not self-lock the app",
  );

  // Also test late active event arriving right after authenticateWithBiometrics resolves (within grace window)
  onAuthenticateCallback = async () => {
    for (const listener of appStateListeners) await listener("inactive");
  };
  const modalPrompt = await authenticateWithBiometrics("Verify to change password");
  assert.equal(modalPrompt.success, true);
  for (const listener of appStateListeners) await listener("active");
  assert.equal(
    appLockLifecycle.getIsLocked(),
    false,
    "Post-prompt active transition on Android must not self-lock",
  );

  // Genuinely backgrounding the app afterward must clear grace window and lock immediately
  for (const listener of appStateListeners) await listener("background");
  assert.equal(
    appLockLifecycle.getIsLocked(),
    true,
    "Genuine backgrounding after biometric prompt must lock immediately",
  );
  for (const listener of appStateListeners) await listener("active");
  assert.equal(appLockLifecycle.getIsLocked(), true);
});

test("SEC-F03: locks synchronously on background (timeout=0) and on active (timeout>0) before async SecureStore reads resolve", async () => {
  await setPassword("noFlashPass123");
  await flushMicrotasks();
  appLockLifecycle.unlock();
  appLockLifecycle.resetSuspension();

  // Case 1: Immediate lock (autoLockTimeoutMs = 0) locks synchronously on background before active even runs
  secureGetDelayMs = 25;
  const bgRun = Promise.all(appStateListeners.map((l) => l("background")));
  assert.equal(
    appLockLifecycle.getIsLocked(),
    true,
    "Immediate lock must flip isLocked synchronously on background",
  );
  await bgRun;

  const activeRun = Promise.all(appStateListeners.map((l) => l("active")));
  assert.equal(
    appLockLifecycle.getIsLocked(),
    true,
    "App must already be locked synchronously on frame 0 of active resume",
  );
  await activeRun;

  // Case 2: Non-zero timeout (10ms) stays unlocked on background, then locks synchronously on active before async reads finish
  secureGetDelayMs = 0;
  secureStorageMock.set(SECURE_STORAGE_KEYS.AUTO_LOCK_TIMEOUT_MS, "10");
  // Trigger config reconciliation via active so cachedConfig picks up 10ms timeout
  for (const listener of appStateListeners) await listener("active");
  appLockLifecycle.unlock();
  appLockLifecycle.resetSuspension();

  for (const listener of appStateListeners) await listener("background");
  assert.equal(
    appLockLifecycle.getIsLocked(),
    false,
    "Non-zero timeout must not lock immediately on background",
  );

  await sleep(20);
  secureGetDelayMs = 25;
  const delayedActiveRun = Promise.all(appStateListeners.map((l) => l("active")));
  assert.equal(
    appLockLifecycle.getIsLocked(),
    true,
    "Expired timeout must flip isLocked synchronously on active before 25ms SecureStore reads resolve",
  );
  await delayedActiveRun;
});
