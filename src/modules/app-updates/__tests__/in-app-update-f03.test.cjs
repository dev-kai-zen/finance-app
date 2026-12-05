const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

globalThis.__DEV__ = false;

const root = path.resolve(__dirname, "../../..");
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

let mockNativeApplicationVersion = "1.8.0";
let mockNativeBuildVersion = "22";
let mockPlayInfo = {
  updateAvailability: 2, // UPDATE_AVAILABLE
  versionCode: 23,
  isFlexibleUpdateAllowed: true,
  isImmediateUpdateAllowed: true,
  updatePriority: 2,
};

const fakeNativeSpInAppUpdates = {
  setStatusUpdateSubscription() {},
  async checkNeedsUpdate() {
    return mockPlayInfo;
  },
  async startUpdate() {
    return "Done";
  },
  installUpdate() {},
  addListener() {},
  removeListeners() {},
};

class FakeNativeEventEmitter {
  addListener() {
    return { remove() {} };
  }
}

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

require.extensions[".ts"] = require.extensions[".tsx"] = (module, filename) => {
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
      Platform: { OS: "android" },
      NativeEventEmitter: FakeNativeEventEmitter,
    };
  }
  if (request === "expo-application") {
    return {
      get nativeApplicationVersion() {
        return mockNativeApplicationVersion;
      },
      get nativeBuildVersion() {
        return mockNativeBuildVersion;
      },
    };
  }
  if (request === "react-native-device-info") {
    return {
      getVersion: () => mockNativeApplicationVersion,
      getBundleId: () => "com.kaizen.finance.app",
    };
  }
  if (
    request === "./NativeSpInAppUpdates" &&
    parent?.filename?.includes("sp-react-native-in-app-updates")
  ) {
    return { __esModule: true, default: fakeNativeSpInAppUpdates };
  }
  if (request === "sp-react-native-in-app-updates") {
    const AndroidInAppUpdates = originalLoad.call(
      this,
      "sp-react-native-in-app-updates/lib/commonjs/InAppUpdates.android.js",
      parent,
      ...rest,
    ).default;
    const types = originalLoad.call(
      this,
      "sp-react-native-in-app-updates/lib/commonjs/types.js",
      parent,
      ...rest,
    );
    return {
      __esModule: true,
      default: AndroidInAppUpdates,
      IAUUpdateKind: types.AndroidUpdateType,
      IAUInstallStatus: types.AndroidInstallStatus,
    };
  }
  if (request === "@/modules/security") {
    return {
      appLockLifecycle: {
        getIsLocked: () => false,
        withLockSuspended: async (fn) => fn(),
      },
    };
  }
  return originalLoad.call(this, request, parent, ...rest);
};

const {
  checkAppUpdate,
  compareAndroidVersionCodes,
} = require("@/modules/app-updates/services/in-app-update.service");

beforeEach(() => {
  mockNativeApplicationVersion = "1.8.0";
  mockNativeBuildVersion = "22";
  mockPlayInfo = {
    updateAvailability: 2,
    versionCode: 23,
    isFlexibleUpdateAllowed: true,
    isImmediateUpdateAllowed: true,
    updatePriority: 2,
  };
});

test("UPD-F03: compareAndroidVersionCodes compares integer version codes numerically and fails closed on non-numeric strings", () => {
  assert.equal(compareAndroidVersionCodes("23", "22"), 1);
  assert.equal(compareAndroidVersionCodes("100", "99"), 1);
  assert.equal(compareAndroidVersionCodes("22", "22"), 0);
  assert.equal(compareAndroidVersionCodes("21", "22"), -1);
  assert.equal(compareAndroidVersionCodes(" 23 ", " 22 "), 1);
  assert.equal(compareAndroidVersionCodes("23", "1.8.0"), 0);
  assert.equal(compareAndroidVersionCodes("1.9.0", "22"), 0);
  assert.equal(compareAndroidVersionCodes("", "22"), 0);
  assert.equal(compareAndroidVersionCodes("-1", "0"), 0);
});

test("UPD-F03: checkAppUpdate compares Play availableVersionCode against nativeBuildVersion via real Android library", async () => {
  // Standard upgrade: versionCode 23 > nativeBuildVersion "22"
  const upgrade = await checkAppUpdate();
  assert.equal(upgrade.shouldUpdate, true);
  assert.equal(upgrade.storeVersion, "23");
  assert.equal(upgrade.isFlexible, true);
  assert.equal(upgrade.isImmediate, false);

  // Equal build code: versionCode 22 === nativeBuildVersion "22"
  mockPlayInfo = { ...mockPlayInfo, versionCode: 22 };
  const same = await checkAppUpdate();
  assert.equal(same.shouldUpdate, false);
  assert.equal(same.storeVersion, "22");

  // Lower build code: versionCode 21 < nativeBuildVersion "22"
  mockPlayInfo = { ...mockPlayInfo, versionCode: 21 };
  const lower = await checkAppUpdate();
  assert.equal(lower.shouldUpdate, false);
});

test("UPD-F03: checkAppUpdate succeeds even when semver major version exceeds integer versionCode", async () => {
  // Pre-fix bug: semver.compare("2.0.0", "2.5.0") === -1 -> false negative
  mockNativeApplicationVersion = "2.5.0";
  mockNativeBuildVersion = "1";
  mockPlayInfo = { ...mockPlayInfo, versionCode: 2, updatePriority: 5 };
  const lowVcUpgrade = await checkAppUpdate();
  assert.equal(lowVcUpgrade.shouldUpdate, true);
  assert.equal(lowVcUpgrade.storeVersion, "2");
  assert.equal(lowVcUpgrade.isImmediate, true);

  // Pre-fix bug: semver.compare("23.0.0", "25.0.0") === -1 -> false negative
  mockNativeApplicationVersion = "25.0.0";
  mockNativeBuildVersion = "22";
  mockPlayInfo = { ...mockPlayInfo, versionCode: 23, updatePriority: 4 };
  const highMajorUpgrade = await checkAppUpdate();
  assert.equal(highMajorUpgrade.shouldUpdate, true);
  assert.equal(highMajorUpgrade.storeVersion, "23");
  assert.equal(highMajorUpgrade.isImmediate, true);
});

test("UPD-F03: checkAppUpdate fails closed without throwing when nativeBuildVersion is null", async () => {
  mockNativeBuildVersion = null;
  mockNativeApplicationVersion = "1.8.0";
  mockPlayInfo = { ...mockPlayInfo, versionCode: 23 };

  const result = await checkAppUpdate();
  assert.equal(result.shouldUpdate, false);
  assert.equal(result.storeVersion, "23");
});
