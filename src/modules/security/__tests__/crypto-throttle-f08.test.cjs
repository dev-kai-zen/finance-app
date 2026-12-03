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

const secureStorageMock = new Map();
const setItemOptionsLog = [];
const failSetKeys = new Set();

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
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

Module._load = function (request, parent, ...rest) {
  if (request === "react-native") {
    return {
      Platform: { OS: "ios" },
      AppState: { addEventListener: () => ({ remove: () => {} }) },
      StyleSheet: { create: (s) => s, absoluteFill: {} },
    };
  }
  if (request === "expo-secure-store") {
    return {
      AFTER_FIRST_UNLOCK: 1,
      AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 2,
      isAvailableAsync: async () => true,
      getItemAsync: async (key) => secureStorageMock.get(key) ?? null,
      setItemAsync: async (key, value, options) => {
        setItemOptionsLog.push({ key, options });
        if (failSetKeys.has(key)) {
          throw new Error(`Simulated write error for ${key}`);
        }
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
      authenticateAsync: async () => ({ success: true }),
      AuthenticationType: { FINGERPRINT: 1, FACIAL_RECOGNITION: 2, IRIS: 3 },
    };
  }
  return originalLoad.call(this, request, parent, ...rest);
};

const {
  PBKDF2_ITERATIONS,
  constantTimeEqual,
  hashPassword,
  hashPasswordV2,
  verifyPasswordHashV2,
} = require("../services/security-crypto.service");
const {
  SECURE_STORAGE_KEYS,
} = require("../repositories/secure-storage.repository");
const {
  clearPasswordLockout,
  getPasswordLockoutStatus,
  setPassword,
  verifyCurrentPassword,
} = require("../services/security-state.service");

beforeEach(() => {
  secureStorageMock.clear();
  setItemOptionsLog.length = 0;
  failSetKeys.clear();
});

afterEach(() => {
  secureStorageMock.clear();
  failSetKeys.clear();
});

test("SEC-F08: hashPasswordV2 matches Node RFC 2898 PBKDF2-HMAC-SHA256 bit-for-bit across ASCII, >64-byte, and Unicode inputs", async () => {
  const cases = [
    { password: "password1234", salt: "0123456789abcdef0123456789abcdef", iterations: 1000 },
    { password: "x".repeat(120), salt: "fedcba9876543210fedcba9876543210", iterations: 600 },
    { password: "🔑 café пароль 日本語 💸", salt: "abcdef0123456789abcdef0123456789", iterations: 505 },
  ];

  for (const c of cases) {
    const actual = await hashPasswordV2(c.password, c.salt, c.iterations);
    const expected = nodeCrypto
      .pbkdf2Sync(c.password, c.salt, c.iterations, 32, "sha256")
      .toString("hex");
    assert.equal(actual, expected, `PBKDF2 mismatch for password length ${c.password.length}`);
    assert.equal(
      await verifyPasswordHashV2(c.password, c.salt, expected, c.iterations),
      true,
    );
    assert.equal(
      await verifyPasswordHashV2(`${c.password}!`, c.salt, expected, c.iterations),
      false,
    );
  }
});

test("SEC-F08: constantTimeEqual handles matching, mismatched, and different-length strings accurately", () => {
  assert.equal(constantTimeEqual("abcdef0123", "abcdef0123"), true);
  assert.equal(constantTimeEqual("abcdef0123", "bbcdef0123"), false);
  assert.equal(constantTimeEqual("abcdef0123", "abcdef0124"), false);
  assert.equal(constantTimeEqual("abcdef", "abcdef0"), false);
  assert.equal(constantTimeEqual("abcdef0", "abcdef"), false);
  assert.equal(constantTimeEqual("", ""), true);
  assert.equal(constantTimeEqual("", "a"), false);
});

test("SEC-F08: legacy v1 SHA-256 credentials verify cleanly and transparently upgrade to v2 PBKDF2 on unlock", async () => {
  const salt = "00112233445566778899aabbccddeeff";
  const legacyDigest = await hashPassword("legacyUnlock123", salt);
  secureStorageMock.set(SECURE_STORAGE_KEYS.PASSWORD_HASH, `v1:${salt}:${legacyDigest}`);

  // Even if opportunistic upgrade write fails, valid unlock must still succeed
  failSetKeys.add(SECURE_STORAGE_KEYS.PASSWORD_HASH);
  const resWithUpgradeError = await verifyCurrentPassword("legacyUnlock123");
  assert.equal(resWithUpgradeError.success, true);
  assert.equal(
    secureStorageMock.get(SECURE_STORAGE_KEYS.PASSWORD_HASH),
    `v1:${salt}:${legacyDigest}`,
  );

  // When storage write succeeds, valid unlock upgrades in place to v2 PBKDF2
  failSetKeys.clear();
  const resUpgraded = await verifyCurrentPassword("legacyUnlock123");
  assert.equal(resUpgraded.success, true);
  const storedAfter = secureStorageMock.get(SECURE_STORAGE_KEYS.PASSWORD_HASH);
  assert.match(
    storedAfter,
    new RegExp(`^v2:${PBKDF2_ITERATIONS}:[a-f0-9]+:[a-f0-9]{64}$`),
  );

  // Subsequent verification succeeds against the upgraded v2 record
  assert.equal((await verifyCurrentPassword("legacyUnlock123")).success, true);
  assert.equal((await verifyCurrentPassword("wrongPass")).success, false);
});

test("SEC-F08: persisted progressive failed-attempt throttling locks out after 5 wrong guesses, escalates cooldowns, clamps clock skew, and clears on valid unlock", async () => {
  await setPassword("strongPass123!");

  // Attempts 1-4 fail normally with incorrect_password
  for (let i = 1; i <= 4; i += 1) {
    const res = await verifyCurrentPassword(`wrong-${i}`);
    assert.equal(res.success, false);
    assert.equal(res.errorCode, "incorrect_password");
    assert.equal(res.retryAfterSeconds, undefined);
  }

  // Attempt 5 triggers 30s persisted lockout
  const fifth = await verifyCurrentPassword("wrong-5");
  assert.equal(fifth.success, false);
  assert.equal(fifth.errorCode, "too_many_attempts");
  assert.equal(fifth.retryAfterSeconds, 30);

  // Status persists in SecureStore (survives restart) and blocks even the correct password during cooldown
  const persisted = await getPasswordLockoutStatus();
  assert.equal(persisted.failedAttempts, 5);
  assert.ok(persisted.retryAfterSeconds >= 29 && persisted.retryAfterSeconds <= 30);

  const blockedDuringCooldown = await verifyCurrentPassword("strongPass123!");
  assert.equal(blockedDuringCooldown.success, false);
  assert.equal(blockedDuringCooldown.errorCode, "too_many_attempts");

  // Simulate cooldown expiration -> 6th failure escalates to 60s
  secureStorageMock.set(
    SECURE_STORAGE_KEYS.LOCKOUT_STATE,
    JSON.stringify({ failedAttempts: 5, lockedUntilMs: Date.now() - 1000 }),
  );
  const sixth = await verifyCurrentPassword("wrong-6");
  assert.equal(sixth.success, false);
  assert.equal(sixth.errorCode, "too_many_attempts");
  assert.equal(sixth.retryAfterSeconds, 60);

  // Backward clock skew (far-future lockedUntilMs) is safely clamped to <= 300s
  secureStorageMock.set(
    SECURE_STORAGE_KEYS.LOCKOUT_STATE,
    JSON.stringify({ failedAttempts: 8, lockedUntilMs: Date.now() + 999_999_999 }),
  );
  const clamped = await getPasswordLockoutStatus();
  assert.equal(clamped.retryAfterSeconds, 300);

  // Once cooldown expires, valid password succeeds and clears lockout state
  secureStorageMock.set(
    SECURE_STORAGE_KEYS.LOCKOUT_STATE,
    JSON.stringify({ failedAttempts: 6, lockedUntilMs: Date.now() - 1000 }),
  );
  const valid = await verifyCurrentPassword("strongPass123!");
  assert.equal(valid.success, true);
  const cleared = await getPasswordLockoutStatus();
  assert.equal(cleared.failedAttempts, 0);
  assert.equal(cleared.retryAfterSeconds, 0);
  assert.equal(secureStorageMock.has(SECURE_STORAGE_KEYS.LOCKOUT_STATE), false);

  await clearPasswordLockout();
});

test("SEC-F08: SecureStore writes use AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY for device-bound iOS Keychain items", async () => {
  await setPassword("deviceBound123");
  const hashWrite = setItemOptionsLog.find(
    (entry) => entry.key === SECURE_STORAGE_KEYS.PASSWORD_HASH,
  );
  assert.ok(hashWrite, "Expected PASSWORD_HASH write");
  assert.equal(hashWrite.options?.keychainAccessible, 2);
});
