const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const Module = require("node:module");
const nodeCrypto = require("node:crypto");
const ts = require("typescript");
const fs = require("node:fs");

const root = path.resolve(__dirname, "../../..");
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

// Mock storage & fault-injection controls
const secureStorageMock = new Map();
let mockSecureStoreAvailable = true;
const failGetKeys = new Set();
const failSetKeys = new Set();
const failDeleteKeys = new Set();
let secureGetCalls = [];

// Mock biometrics state
let mockBiometricsHardware = true;
let mockBiometricsEnrolled = true;
let mockBiometricPromptSuccess = true;
let appStateListeners = [];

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
      Platform: { OS: "ios" },
      AppState: {
        addEventListener: (event, cb) => {
          appStateListeners.push(cb);
          return {
            remove: () => {
              appStateListeners = appStateListeners.filter((l) => l !== cb);
            },
          };
        },
      },
      StyleSheet: {
        create: (s) => s,
        absoluteFill: {},
      },
    };
  }

  if (request === "expo-secure-store") {
    return {
      isAvailableAsync: async () => mockSecureStoreAvailable,
      getItemAsync: async (key) => {
        secureGetCalls.push(key);
        if (failGetKeys.has(key)) {
          throw new Error(`Mock Keystore read failure for ${key}`);
        }
        return secureStorageMock.get(key) ?? null;
      },
      setItemAsync: async (key, value) => {
        if (failSetKeys.has(key)) {
          throw new Error(`Mock Keystore write failure for ${key}`);
        }
        secureStorageMock.set(key, String(value));
      },
      deleteItemAsync: async (key) => {
        if (failDeleteKeys.has(key)) {
          throw new Error(`Mock Keystore delete failure for ${key}`);
        }
        secureStorageMock.delete(key);
      },
      AFTER_FIRST_UNLOCK: "AFTER_FIRST_UNLOCK",
    };
  }

  if (request === "expo-crypto") {
    return {
      getRandomBytesAsync: async (count) => nodeCrypto.randomBytes(count),
      randomUUID: () => nodeCrypto.randomUUID(),
      digestStringAsync: async (algo, str) =>
        nodeCrypto.createHash("sha256").update(str).digest("hex"),
      CryptoDigestAlgorithm: { SHA256: "SHA-256" },
    };
  }

  if (request === "expo-local-authentication") {
    return {
      hasHardwareAsync: async () => mockBiometricsHardware,
      isEnrolledAsync: async () => mockBiometricsEnrolled,
      supportedAuthenticationTypesAsync: async () => [1],
      authenticateAsync: async () => ({
        success: mockBiometricPromptSuccess,
        error: mockBiometricPromptSuccess ? undefined : "Cancelled",
      }),
      AuthenticationType: {
        FINGERPRINT: 1,
        FACIAL_RECOGNITION: 2,
        IRIS: 3,
      },
    };
  }

  return originalLoad.call(this, request, parent, ...rest);
};

require.extensions[".ts"] = function (module, filename) {
  const content = fs.readFileSync(filename, "utf8");
  const transpiled = ts.transpileModule(content, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  });
  module._compile(transpiled.outputText, filename);
};

const {
  getSecurityConfig,
  subscribeSecurityConfigChanged,
  setPassword,
  verifyCurrentPassword,
  removePassword,
  setBiometricsEnabled,
  resetPasswordWithBiometrics,
  removePasswordWithBiometrics,
  clearAllSecurityCredentials,
} = require("../services/security-state.service");
const {
  SECURE_STORAGE_KEYS,
  SecureStorageError,
} = require("../repositories/secure-storage.repository");
const { hashPassword } = require("../services/security-crypto.service");
const { appLockLifecycle } = require("../services/app-lock-lifecycle.service");

beforeEach(() => {
  secureStorageMock.clear();
  mockSecureStoreAvailable = true;
  failGetKeys.clear();
  failSetKeys.clear();
  failDeleteKeys.clear();
  secureGetCalls = [];
  mockBiometricsHardware = true;
  mockBiometricsEnrolled = true;
  mockBiometricPromptSuccess = true;
  appLockLifecycle.resetSuspension();
  appLockLifecycle.unlock();
});

afterEach(() => {
  secureStorageMock.clear();
  mockSecureStoreAvailable = true;
  failGetKeys.clear();
  failSetKeys.clear();
  failDeleteKeys.clear();
  secureGetCalls = [];
});

test("security: initial state has no password and biometrics disabled", async () => {
  const config = await getSecurityConfig();
  assert.equal(config.isPasswordSet, false);
  assert.equal(config.isBiometricsEnabled, false);
});

test("security: setting password enables isPasswordSet and validates verification", async () => {
  const setRes = await setPassword("testPassword123");
  assert.equal(setRes.success, true);

  const config = await getSecurityConfig();
  assert.equal(config.isPasswordSet, true);
  assert.equal(config.isBiometricsEnabled, false);

  const valid = await verifyCurrentPassword("testPassword123");
  assert.equal(valid.success, true);

  const invalid = await verifyCurrentPassword("wrongPassword");
  assert.equal(invalid.success, false);
});

test("security: changing password requires valid current password", async () => {
  await setPassword("initialPassword");

  const wrongChange = await setPassword("newPassword", "badCurrent");
  assert.equal(wrongChange.success, false);

  const validChange = await setPassword("newPassword", "initialPassword");
  assert.equal(validChange.success, true);

  const testNew = await verifyCurrentPassword("newPassword");
  assert.equal(testNew.success, true);

  const testOld = await verifyCurrentPassword("initialPassword");
  assert.equal(testOld.success, false);
});

test("security: cannot enable fingerprint without a password", async () => {
  const result = await setBiometricsEnabled(true);
  assert.equal(result.success, false);
  assert.match(result.error, /set a password/i);
});

test("security: enabling fingerprint works after password is set", async () => {
  await setPassword("securePass");
  const result = await setBiometricsEnabled(true);
  assert.equal(result.success, true);

  const config = await getSecurityConfig();
  assert.equal(config.isBiometricsEnabled, true);
});

test("security: disabling fingerprint turns it off", async () => {
  await setPassword("securePass");
  await setBiometricsEnabled(true);

  const disableRes = await setBiometricsEnabled(false);
  assert.equal(disableRes.success, true);

  const config = await getSecurityConfig();
  assert.equal(config.isBiometricsEnabled, false);
  assert.equal(config.isPasswordSet, true);
});

test("security: removing password clears credentials and disables fingerprint", async () => {
  await setPassword("securePass");
  await setBiometricsEnabled(true);

  const removeFail = await removePassword("wrongPassword");
  assert.equal(removeFail.success, false);

  const removeOk = await removePassword("securePass");
  assert.equal(removeOk.success, true);

  const config = await getSecurityConfig();
  assert.equal(config.isPasswordSet, false);
  assert.equal(config.isBiometricsEnabled, false);
});

test("security: appLockLifecycle manages lock state and subscription", async () => {
  let latestLocked = false;
  const unsubscribe = appLockLifecycle.subscribe((locked) => {
    latestLocked = locked;
  });

  appLockLifecycle.lock();
  assert.equal(appLockLifecycle.getIsLocked(), true);
  assert.equal(latestLocked, true);

  appLockLifecycle.unlock();
  assert.equal(appLockLifecycle.getIsLocked(), false);
  assert.equal(latestLocked, false);

  unsubscribe();
});

test("security: appLockLifecycle suspends lock during external operations and suppresses lock on active return", async () => {
  await setPassword("testPass123");
  await appLockLifecycle.initialize();
  appLockLifecycle.unlock();
  assert.equal(appLockLifecycle.getIsLocked(), false);
  assert.equal(appLockLifecycle.isSuspended(), false);

  // When suspended (e.g. system share or image picker is open)
  let ranAction = false;
  await appLockLifecycle.withLockSuspended(async () => {
    ranAction = true;
    assert.equal(appLockLifecycle.isSuspended(), true);

    // Simulate backgrounding during picker
    for (const listener of appStateListeners) {
      await listener("background");
    }

    // Simulate returning to active while still in operation
    for (const listener of appStateListeners) {
      await listener("active");
    }

    // App should NOT be locked!
    assert.equal(appLockLifecycle.getIsLocked(), false);
  });

  assert.equal(ranAction, true);
  // Post-suspension grace period is active
  assert.equal(appLockLifecycle.isSuspended(), true);

  // Returning to active within grace period still suppresses lock
  for (const listener of appStateListeners) {
    await listener("active");
  }
  assert.equal(appLockLifecycle.getIsLocked(), false);

  // After resetting suspension, leaving the app and returning DOES lock
  appLockLifecycle.resetSuspension();
  assert.equal(appLockLifecycle.isSuspended(), false);

  for (const listener of appStateListeners) {
    await listener("background");
  }
  for (const listener of appStateListeners) {
    await listener("active");
  }
  // Now it locks
  assert.equal(appLockLifecycle.getIsLocked(), true);

  // Clean up
  appLockLifecycle.unlock();
});

test("security (Option 1): resetPasswordWithBiometrics resets password without current password when biometric succeeds", async () => {
  await setPassword("oldPassword123");
  await setBiometricsEnabled(true);

  // Biometric reset should succeed without requiring old password
  mockBiometricPromptSuccess = true;
  const resetRes = await resetPasswordWithBiometrics("newPassword999");
  assert.equal(resetRes.success, true);

  // Verify new password is active and old password fails
  const newCheck = await verifyCurrentPassword("newPassword999");
  assert.equal(newCheck.success, true);

  const oldCheck = await verifyCurrentPassword("oldPassword123");
  assert.equal(oldCheck.success, false);
});

test("security (Option 1): resetPasswordWithBiometrics fails if biometric prompt is cancelled or rejected", async () => {
  await setPassword("existingPass");
  await setBiometricsEnabled(true);

  mockBiometricPromptSuccess = false;
  const resetRes = await resetPasswordWithBiometrics("anotherPass");
  assert.equal(resetRes.success, false);

  // Original password remains untouched
  const check = await verifyCurrentPassword("existingPass");
  assert.equal(check.success, true);
});

test("security (Option 1): removePasswordWithBiometrics removes password with biometric verification", async () => {
  await setPassword("tempPass");
  await setBiometricsEnabled(true);

  mockBiometricPromptSuccess = true;
  const removeRes = await removePasswordWithBiometrics();
  assert.equal(removeRes.success, true);

  const config = await getSecurityConfig();
  assert.equal(config.isPasswordSet, false);
  assert.equal(config.isBiometricsEnabled, false);
});

test("security (Option 3): clearAllSecurityCredentials wipes all security keys from storage", async () => {
  await setPassword("secret123");
  await setBiometricsEnabled(true);

  let config = await getSecurityConfig();
  assert.equal(config.isPasswordSet, true);
  assert.equal(config.isBiometricsEnabled, true);

  await clearAllSecurityCredentials();

  config = await getSecurityConfig();
  assert.equal(config.isPasswordSet, false);
  assert.equal(config.isBiometricsEnabled, false);
});


function mountAppLock(configReader = getSecurityConfig) {
  const slots = [];
  const effects = [];
  const cleanups = [];
  let cursor = 0;
  let unmounted = false;
  const sameDeps = (a, b) => a && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
  const react = {
    createContext(defaultValue) {
      return { _currentValue: defaultValue };
    },
    useContext(ctx) {
      return ctx._currentValue;
    },
    useMemo(factory, deps) {
      const i = cursor++;
      if (!sameDeps(slots[i]?.deps, deps)) slots[i] = { deps, value: factory() };
      return slots[i].value;
    },
    useState(initial) {
      const i = cursor++;
      if (!(i in slots)) slots[i] = typeof initial === "function" ? initial() : initial;
      return [slots[i], value => {
        assert.equal(unmounted, false, "No state updates after unmount");
        slots[i] = typeof value === "function" ? value(slots[i]) : value;
      }];
    },
    useRef(initial) {
      const i = cursor++;
      return slots[i] ?? (slots[i] = { current: initial });
    },
    useCallback(callback, deps) {
      const i = cursor++;
      if (!sameDeps(slots[i]?.deps, deps)) slots[i] = { deps, callback };
      return slots[i].callback;
    },
    useEffect(callback, deps) {
      const i = cursor++;
      if (!sameDeps(slots[i], deps)) { slots[i] = deps; effects.push(callback); }
    },
  };
  const filename = path.resolve(__dirname, "../hooks/use-app-lock.ts");
  const localRequire = Module.createRequire(filename);
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  require("node:vm").runInNewContext(code, {
    exports,
    console,
    require: name => name === "react" ? react : name === "../services/security-state.service"
      ? { ...localRequire(name), getSecurityConfig: configReader } : localRequire(name),
  });
  return {
    render() {
      cursor = 0;
      const state = exports.useAppLock();
      effects.splice(0).forEach(effect => cleanups.push(effect()));
      return state;
    },
    unmount() {
      cleanups.forEach(cleanup => cleanup?.());
      unmounted = true;
    },
  };
}

const flushSecurityUpdates = () => new Promise(resolve => setImmediate(resolve));

test("security: successful mutations notify after writes; rejected mutations do not notify", async () => {
  const snapshots = [];
  const unsubscribe = subscribeSecurityConfigChanged(() => {
    snapshots.push({
      hash: secureStorageMock.get("kaizen_security_password_hash"),
      salt: secureStorageMock.get("kaizen_security_password_salt"),
      biometrics: secureStorageMock.get("kaizen_security_biometrics_enabled"),
    });
  });
  try {
    await setPassword("");
    assert.equal(snapshots.length, 0);
    await setPassword("secret");
    assert.match(snapshots[0].hash, /^v2:\d+:[a-f0-9]+:[a-f0-9]+$/);
    assert.equal(snapshots[0].salt, undefined);
    await setPassword("changed", "wrong");
    await removePassword("wrong");
    assert.equal(snapshots.length, 1);
    await setBiometricsEnabled(true);
    assert.equal(snapshots.at(-1).biometrics, "true");
    mockBiometricPromptSuccess = false;
    await removePasswordWithBiometrics();
    assert.equal(snapshots.length, 2);
    mockBiometricPromptSuccess = true;
    await resetPasswordWithBiometrics("changed");
    assert.equal(snapshots.length, 3, "Biometric reset publishes once via setPassword");
    await setBiometricsEnabled(false);
    assert.equal(snapshots.at(-1).biometrics, "false");
    await removePassword("changed");
    assert.equal(snapshots.at(-1).hash, undefined);
    assert.equal(snapshots.at(-1).salt, undefined);
    assert.equal(snapshots.at(-1).biometrics, undefined);
    await setPassword("another");
    await setBiometricsEnabled(true);
    await removePasswordWithBiometrics();
    assert.equal(snapshots.at(-1).hash, undefined);
    await clearAllSecurityCredentials();
    assert.equal(snapshots.length, 9);
  } finally {
    unsubscribe();
  }
  await setPassword("after-unsubscribe");
  assert.equal(snapshots.length, 9);
});

test("security: mounted app-lock gate activates on password setup without restart", async () => {
  const hook = mountAppLock();
  try {
    hook.render();
    await flushSecurityUpdates();
    assert.equal(hook.render().config.isPasswordSet, false);
    await setPassword("new-lock-password");
    await flushSecurityUpdates();
    assert.equal(hook.render().config.isPasswordSet, true);
    assert.equal(hook.render().isLocked, false, "Setup does not lock the active session");
    for (const listener of appStateListeners) await listener("background");
    for (const listener of appStateListeners) await listener("active");
    assert.equal(hook.render().isLocked, true);
    await setBiometricsEnabled(true);
    await flushSecurityUpdates();
    assert.equal(hook.render().config.isBiometricsEnabled, true);
    await removePasswordWithBiometrics();
    await flushSecurityUpdates();
    assert.equal(hook.render().config.isPasswordSet, false);
    assert.equal(hook.render().isLocked, false);
  } finally {
    hook.unmount();
  }
});

test("security: hook ignores stale reads and pending reads after unmount", async () => {
  const reads = [];
  const hook = mountAppLock(() => new Promise(resolve => reads.push(resolve)));
  hook.render();
  await setPassword("fresh-password");
  assert.equal(reads.length, 2);
  reads[1]({ isPasswordSet: true, isBiometricsEnabled: false, autoLockTimeoutMs: 0 });
  await flushSecurityUpdates();
  assert.equal(hook.render().config.isPasswordSet, true);
  reads[0]({ isPasswordSet: false, isBiometricsEnabled: false, autoLockTimeoutMs: 0 });
  await flushSecurityUpdates();
  assert.equal(hook.render().config.isPasswordSet, true);
  await clearAllSecurityCredentials();
  assert.equal(reads.length, 3);
  hook.unmount();
  reads[2]({ isPasswordSet: false, isBiometricsEnabled: false, autoLockTimeoutMs: 0 });
  await flushSecurityUpdates();
  await setPassword("after-unmount");
  assert.equal(reads.length, 3, "Unmount removes the config subscription");
});

test("SEC-F01: native SecureStore read failure propagates and fails closed without unlocking", async () => {
  await setPassword("secret1234");
  await appLockLifecycle.initialize();
  appLockLifecycle.unlock();

  // Direct read error must throw SecureStorageError (never fail open as isPasswordSet: false)
  failGetKeys.add(SECURE_STORAGE_KEYS.PASSWORD_HASH);
  await assert.rejects(() => getSecurityConfig(), (err) => {
    assert.ok(err instanceof SecureStorageError);
    assert.equal(err.operation, "read");
    assert.equal(err.key, SECURE_STORAGE_KEYS.PASSWORD_HASH);
    return true;
  });

  // verifyCurrentPassword surfaces a structured storage_error instead of crashing or returning success
  const verifyFail = await verifyCurrentPassword("secret1234");
  assert.equal(verifyFail.success, false);
  assert.equal(verifyFail.errorCode, "storage_error");

  // Foreground resume during read failure must fail closed
  for (const listener of appStateListeners) await listener("background");
  for (const listener of appStateListeners) await listener("active");
  assert.equal(appLockLifecycle.getIsLocked(), true);
  assert.equal(appLockLifecycle.getHasStorageError(), true);

  // Hook startup under read error becomes ready in fail-closed storageError state and recovers via retry
  const hook = mountAppLock();
  try {
    hook.render();
    await flushSecurityUpdates();
    const failedState = hook.render();
    assert.equal(failedState.isReady, true);
    assert.equal(failedState.isLocked, true);
    assert.equal(failedState.storageError, true);

    // Keystore recovers -> retryStorageCheck transitions cleanly to normal locked LockScreen
    failGetKeys.clear();
    const recovered = await failedState.retryStorageCheck();
    assert.equal(recovered, true);
    await flushSecurityUpdates();
    const recoveredState = hook.render();
    assert.equal(recoveredState.storageError, false);
    assert.equal(recoveredState.config.isPasswordSet, true);
    assert.equal(recoveredState.isLocked, true);
  } finally {
    hook.unmount();
  }
});

test("SEC-F01: atomic credential write failure preserves prior password without torn hash/salt lockout", async () => {
  await setPassword("oldPass1234");
  let notifyCount = 0;
  const unsub = subscribeSecurityConfigChanged(() => {
    notifyCount += 1;
  });

  try {
    failSetKeys.add(SECURE_STORAGE_KEYS.PASSWORD_HASH);
    const changeRes = await setPassword("newPass5678", "oldPass1234");
    assert.equal(changeRes.success, false);
    assert.equal(changeRes.errorCode, "storage_error");
    assert.equal(notifyCount, 0, "Failed write must not notify config subscribers");
    failSetKeys.clear();

    // Old password still unlocks cleanly; new password is not active
    const oldCheck = await verifyCurrentPassword("oldPass1234");
    assert.equal(oldCheck.success, true);
    const newCheck = await verifyCurrentPassword("newPass5678");
    assert.equal(newCheck.success, false);
  } finally {
    unsub();
  }
});

test("SEC-F01: legacy split-key credentials verify cleanly and migrate to atomic v1 format on change", async () => {
  const legacySalt = "0123456789abcdef0123456789abcdef";
  const legacyHash = await hashPassword("legacyPass!", legacySalt);
  secureStorageMock.set(SECURE_STORAGE_KEYS.PASSWORD_HASH, legacyHash);
  secureStorageMock.set(SECURE_STORAGE_KEYS.PASSWORD_SALT, legacySalt);

  // Legacy password verifies transparently
  const verifyLegacy = await verifyCurrentPassword("legacyPass!");
  assert.equal(verifyLegacy.success, true);

  // Changing password migrates to single bundled v2 record and cleans up legacy salt
  const migrateRes = await setPassword("upgradedPass!", "legacyPass!");
  assert.equal(migrateRes.success, true);
  assert.match(
    secureStorageMock.get(SECURE_STORAGE_KEYS.PASSWORD_HASH),
    /^v2:\d+:[a-f0-9]+:[a-f0-9]+$/,
  );
  assert.equal(secureStorageMock.get(SECURE_STORAGE_KEYS.PASSWORD_SALT), undefined);

  // Verifying upgraded bundled credential reads PASSWORD_HASH without touching legacy PASSWORD_SALT
  secureGetCalls = [];
  const verifyUpgraded = await verifyCurrentPassword("upgradedPass!");
  assert.equal(verifyUpgraded.success, true);
  assert.equal(
    secureGetCalls.includes(SECURE_STORAGE_KEYS.PASSWORD_SALT),
    false,
    "Upgraded v2 credential must never read legacy PASSWORD_SALT",
  );
  assert.equal(
    secureGetCalls.filter((k) => k === SECURE_STORAGE_KEYS.PASSWORD_HASH).length,
    1,
  );
});

test("SEC-F01: delete failure on PASSWORD_HASH reports error, prevents zombie/half-deleted lockout, and preserves legacy salt", async () => {
  const legacySalt = "fedcba9876543210fedcba9876543210";
  const legacyHash = await hashPassword("keepMe1234", legacySalt);
  secureStorageMock.set(SECURE_STORAGE_KEYS.PASSWORD_HASH, legacyHash);
  secureStorageMock.set(SECURE_STORAGE_KEYS.PASSWORD_SALT, legacySalt);
  secureStorageMock.set(SECURE_STORAGE_KEYS.BIOMETRICS_ENABLED, "true");

  let notifyCount = 0;
  const unsub = subscribeSecurityConfigChanged(() => {
    notifyCount += 1;
  });

  try {
    failDeleteKeys.add(SECURE_STORAGE_KEYS.PASSWORD_HASH);

    const removeRes = await removePassword("keepMe1234");
    assert.equal(removeRes.success, false);
    assert.equal(removeRes.errorCode, "storage_error");
    assert.equal(notifyCount, 0);

    const removeBioRes = await removePasswordWithBiometrics();
    assert.equal(removeBioRes.success, false);
    assert.equal(removeBioRes.errorCode, "storage_error");
    assert.equal(notifyCount, 0);

    await assert.rejects(
      () => clearAllSecurityCredentials(),
      (err) => err instanceof SecureStorageError && err.operation === "delete",
    );
    assert.equal(notifyCount, 0);

    failDeleteKeys.clear();

    // Legacy salt and hash must both remain intact so user is never locked out
    assert.equal(secureStorageMock.get(SECURE_STORAGE_KEYS.PASSWORD_SALT), legacySalt);
    assert.equal((await getSecurityConfig()).isPasswordSet, true);
    assert.equal((await verifyCurrentPassword("keepMe1234")).success, true);
  } finally {
    unsub();
  }
});

test("SEC-F01: memoryStore fallback still works when SecureStore is genuinely unavailable", async () => {
  mockSecureStoreAvailable = false;
  try {
    assert.equal((await getSecurityConfig()).isPasswordSet, false);
    const setRes = await setPassword("webFallbackPass");
    assert.equal(setRes.success, true);
    assert.equal(secureStorageMock.size, 0, "Native mock must not be written when unavailable");
    assert.equal((await verifyCurrentPassword("webFallbackPass")).success, true);
    await clearAllSecurityCredentials();
    assert.equal((await getSecurityConfig()).isPasswordSet, false);
  } finally {
    mockSecureStoreAvailable = true;
  }
});
