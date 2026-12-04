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

const secureStorageMock = new Map();
let failingSecureKey = null;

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
    return {
      isAvailableAsync: async () => true,
      getItemAsync: async (key) => secureStorageMock.get(key) ?? null,
      setItemAsync: async (key, value) => {
        if (failingSecureKey === key) {
          throw new Error(`Injected secure write failure for ${key}`);
        }
        secureStorageMock.set(key, String(value));
      },
      deleteItemAsync: async (key) => {
        secureStorageMock.delete(key);
      },
      AFTER_FIRST_UNLOCK: "AFTER_FIRST_UNLOCK",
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

const { PRO_SECURE_KEYS } = require("../constants/pro.constants");
const proRepo = require("../repositories/pro-storage.repository");

beforeEach(() => {
  secureStorageMock.clear();
  failingSecureKey = null;
});

afterEach(() => {
  secureStorageMock.clear();
  failingSecureKey = null;
});

test("PRO-F05: durable write succeeds and reads back as Pro", async () => {
  const result = await proRepo.writeCachedProUnlock("kaizen_pro_lifetime");
  assert.equal(result.durable, true);

  const state = await proRepo.readCachedProState();
  assert.equal(state.isPro, true);
  assert.equal(state.productId, "kaizen_pro_lifetime");
});

test("PRO-F05: failed IS_PRO write does not leave a misleading paid cache", async () => {
  failingSecureKey = PRO_SECURE_KEYS.IS_PRO;

  const result = await proRepo.writeCachedProUnlock("kaizen_pro_lifetime");
  assert.equal(result.durable, false);

  const state = await proRepo.readCachedProState();
  assert.equal(state.isPro, false);
  assert.equal(state.productId, null);
});

test("PRO-F05: legacy product/date pair without unlock flag still reads as Pro", async () => {
  secureStorageMock.set(PRO_SECURE_KEYS.PRODUCT_ID, "kaizen_pro_lifetime");
  secureStorageMock.set(PRO_SECURE_KEYS.UNLOCKED_AT, "2026-12-04T00:00:00.000Z");

  const state = await proRepo.readCachedProState();
  assert.equal(state.isPro, true);
  assert.equal(state.productId, "kaizen_pro_lifetime");
});