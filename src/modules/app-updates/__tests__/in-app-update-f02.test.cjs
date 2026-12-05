const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

globalThis.__DEV__ = false;

const root = path.resolve(__dirname, "../../..");
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

let appStateListeners = [];
let intentResultListeners = [];
let startUpdateImpl = async () => "Done";
const mockSecurityConfig = {
  isPasswordSet: true,
  isBiometricsEnabled: false,
  autoLockTimeoutMs: 0,
};

class FakeSpInAppUpdates {
  async checkNeedsUpdate() {
    return { shouldUpdate: false };
  }
  async startUpdate(opts) {
    return startUpdateImpl(opts);
  }
  installUpdate() {}
  addStatusUpdateListener() {}
  removeStatusUpdateListener() {}
  addIntentSelectionListener(cb) {
    intentResultListeners.push(cb);
  }
  removeIntentSelectionListener(cb) {
    intentResultListeners = intentResultListeners.filter((l) => l !== cb);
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
    };
  }
  if (request === "expo-application") {
    return { nativeApplicationVersion: "1.8.0", nativeBuildVersion: "22" };
  }
  if (request === "sp-react-native-in-app-updates") {
    return {
      __esModule: true,
      default: FakeSpInAppUpdates,
      IAUUpdateKind: { FLEXIBLE: 0, IMMEDIATE: 1 },
      IAUInstallStatus: {
        DOWNLOADING: 2,
        INSTALLED: 4,
        FAILED: 5,
        CANCELED: 6,
        DOWNLOADED: 11,
      },
    };
  }
  if (
    request === "./security-state.service" &&
    parent?.filename?.includes("app-lock-lifecycle.service")
  ) {
    return {
      getSecurityConfig: async () => mockSecurityConfig,
      registerBiometricPromptGuard: () => {},
      subscribeSecurityConfigChanged: () => () => {},
    };
  }
  if (request === "@/modules/security") {
    return {
      appLockLifecycle: realAppLockLifecycle,
    };
  }
  return originalLoad.call(this, request, parent, ...rest);
};

const {
  appLockLifecycle: realAppLockLifecycle,
} = require("@/modules/security/services/app-lock-lifecycle.service");
const {
  startAppUpdate,
  UPDATE_INTENT_RESULT_TIMEOUT_MS,
} = require("@/modules/app-updates/services/in-app-update.service");

async function emitAppState(nextState) {
  for (const listener of [...appStateListeners]) {
    await listener(nextState);
  }
}

async function flushMicrotasks() {
  for (let i = 0; i < 10; i += 1) {
    await Promise.resolve();
  }
}

beforeEach(async () => {
  intentResultListeners = [];
  startUpdateImpl = async () => "Done";
  await realAppLockLifecycle.initialize();
  realAppLockLifecycle.resetSuspension();
  realAppLockLifecycle.unlock();
});

afterEach(() => {
  realAppLockLifecycle.resetSuspension();
});

test("UPD-F02: keeps App Lock suspended while Play update Activity backgrounds MainActivity, then restores immediate auto-lock after onActivityResult", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });

  const startPromise = startAppUpdate({ immediate: false });
  await flushMicrotasks();

  // startUpdate resolved "Done" immediately, but Play Activity is still open
  assert.equal(intentResultListeners.length, 1);
  assert.equal(realAppLockLifecycle.isSuspended(), true);

  // Play Activity puts MainActivity into background -> must NOT self-lock
  await emitAppState("background");
  assert.equal(
    realAppLockLifecycle.getIsLocked(),
    false,
    "App must not self-lock when Play update Activity backgrounds MainActivity",
  );

  // User dismisses Play sheet -> onActivityResult emits CANCELED ("6")
  for (const cb of [...intentResultListeners]) {
    cb("6");
  }
  await startPromise;
  assert.equal(intentResultListeners.length, 0, "Intent listener must clean up after result");

  // MainActivity resumes shortly after onActivityResult (within 2.5s grace window) -> stays unlocked
  t.mock.timers.tick(100);
  await emitAppState("active");
  assert.equal(realAppLockLifecycle.getIsLocked(), false);

  // Subsequent genuine backgrounding must lock immediately as configured (autoLockTimeoutMs = 0)
  await emitAppState("background");
  assert.equal(
    realAppLockLifecycle.getIsLocked(),
    true,
    "Genuine backgrounding after Play prompt finishes must lock normally",
  );
});

test("UPD-F02: stays unlocked when transparent Play overlay holds inactive state for > 2.5s before returning", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });

  const startPromise = startAppUpdate({ immediate: false });
  await flushMicrotasks();

  await emitAppState("inactive");
  // User spends 5 seconds reading Play's Flexible update sheet (> 2.5s POST_SUSPENSION_GRACE_MS)
  t.mock.timers.tick(5000);
  assert.equal(realAppLockLifecycle.getIsLocked(), false);

  // User accepts -> onActivityResult emits INSTALLED ("4"), followed by AppState "active"
  for (const cb of [...intentResultListeners]) {
    cb("4");
  }
  await startPromise;

  t.mock.timers.tick(50);
  await emitAppState("active");
  assert.equal(
    realAppLockLifecycle.getIsLocked(),
    false,
    "Returning from a 5s Play update sheet must not trigger App Lock",
  );
});

test("UPD-F02: startUpdate rejection releases lock suspension and intent listener immediately without waiting for timeout", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
  startUpdateImpl = async () => {
    throw new Error("Update unavailable");
  };

  await startAppUpdate({ immediate: false });
  assert.equal(intentResultListeners.length, 0);

  // Since suspensionCount returned to 0, genuine backgrounding locks immediately
  await emitAppState("background");
  assert.equal(realAppLockLifecycle.getIsLocked(), true);
});

test("UPD-F02: safety timeout releases lock suspension and intent listener if onActivityResult never fires", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });

  const startPromise = startAppUpdate({ immediate: true });
  await flushMicrotasks();
  assert.equal(intentResultListeners.length, 1);

  t.mock.timers.tick(UPDATE_INTENT_RESULT_TIMEOUT_MS);
  await startPromise;
  assert.equal(intentResultListeners.length, 0);

  await emitAppState("background");
  assert.equal(
    realAppLockLifecycle.getIsLocked(),
    true,
    "Safety timeout must restore normal auto-lock if Play never delivers onActivityResult",
  );
});
