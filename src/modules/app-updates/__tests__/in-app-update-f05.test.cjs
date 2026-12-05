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

let activeReact = null;
let statusListeners = [];
let intentResultListeners = [];
let startUpdateCalls = [];
let checkNeedsUpdateImpl = async () => ({
  shouldUpdate: true,
  storeVersion: "23",
  other: {
    isFlexibleUpdateAllowed: true,
    isImmediateUpdateAllowed: true,
    updatePriority: 2,
  },
});
let startUpdateImpl = async (opts) => {
  startUpdateCalls.push(opts);
  return "Done";
};
let installUpdateImpl = () => {};

const reactProxy = new Proxy(
  {},
  {
    get(_target, prop) {
      if (prop === "__esModule") return true;
      if (prop === "default") return reactProxy;
      if (!activeReact) {
        throw new Error(`React hook ${String(prop)} called outside harness`);
      }
      return activeReact[prop];
    },
  },
);

class FakeSpInAppUpdates {
  async checkNeedsUpdate(opts) {
    return checkNeedsUpdateImpl(opts);
  }
  async startUpdate(opts) {
    return startUpdateImpl(opts);
  }
  installUpdate() {
    return installUpdateImpl();
  }
  addStatusUpdateListener(cb) {
    statusListeners.push(cb);
  }
  removeStatusUpdateListener(cb) {
    statusListeners = statusListeners.filter((l) => l !== cb);
  }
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
  if (request === "react") return reactProxy;
  if (request === "react-native") {
    return { Platform: { OS: "android" } };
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
        UNKNOWN: 0,
        PENDING: 1,
        DOWNLOADING: 2,
        INSTALLING: 3,
        INSTALLED: 4,
        FAILED: 5,
        CANCELED: 6,
        DOWNLOADED: 11,
      },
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
  startAppUpdate,
  completeFlexibleUpdate,
  resetAppUpdateSessionState,
} = require("@/modules/app-updates/services/in-app-update.service");
const {
  useInAppUpdate,
} = require("@/modules/app-updates/hooks/use-in-app-update");

function createHookHarness(renderFn) {
  const states = [];
  const refs = [];
  const effects = [];
  const callbacks = [];
  let sC = 0;
  let rC = 0;
  let eC = 0;
  let cC = 0;

  const impl = {
    useState(initial) {
      const i = sC++;
      if (!(i in states)) {
        states[i] = typeof initial === "function" ? initial() : initial;
      }
      return [
        states[i],
        (next) => {
          states[i] = typeof next === "function" ? next(states[i]) : next;
        },
      ];
    },
    useRef(initial) {
      const i = rC++;
      if (!(i in refs)) {
        refs[i] = { current: initial };
      }
      return refs[i];
    },
    useCallback(fn, deps) {
      const i = cC++;
      const prev = callbacks[i];
      if (
        !prev ||
        !deps ||
        !prev.deps ||
        deps.length !== prev.deps.length ||
        deps.some((d, k) => !Object.is(d, prev.deps[k]))
      ) {
        callbacks[i] = { fn, deps };
      }
      return callbacks[i].fn;
    },
    useEffect(fn, deps) {
      const i = eC++;
      const prev = effects[i];
      if (
        !prev ||
        !deps ||
        !prev.deps ||
        deps.length !== prev.deps.length ||
        deps.some((d, k) => !Object.is(d, prev.deps[k]))
      ) {
        effects[i] = { fn, deps, cleanup: prev?.cleanup, dirty: true };
      }
    },
  };

  return {
    render() {
      sC = 0;
      rC = 0;
      eC = 0;
      cC = 0;
      activeReact = impl;
      let val;
      try {
        val = renderFn();
      } finally {
        activeReact = null;
      }
      for (const eff of effects) {
        if (eff && eff.dirty) {
          eff.dirty = false;
          if (typeof eff.cleanup === "function") eff.cleanup();
          eff.cleanup = eff.fn();
        }
      }
      return val;
    },
    unmount() {
      for (const eff of effects) {
        if (eff && typeof eff.cleanup === "function") eff.cleanup();
      }
    },
  };
}

beforeEach(() => {
  resetAppUpdateSessionState();
  statusListeners = [];
  intentResultListeners = [];
  startUpdateCalls = [];
  checkNeedsUpdateImpl = async () => ({
    shouldUpdate: true,
    storeVersion: "23",
    other: {
      isFlexibleUpdateAllowed: true,
      isImmediateUpdateAllowed: true,
      updatePriority: 2,
    },
  });
  startUpdateImpl = async (opts) => {
    startUpdateCalls.push(opts);
    return "Done";
  };
  installUpdateImpl = () => {};
});

afterEach(() => {
  activeReact = null;
});

test("UPD-F05: skips prompting when only Immediate is allowed with priority < 4 or when neither mode is allowed", async () => {
  // Immediate-only + low priority -> Q-UPD02 skip prompting (must not attempt FLEXIBLE)
  checkNeedsUpdateImpl = async () => ({
    shouldUpdate: true,
    storeVersion: "23",
    other: {
      isFlexibleUpdateAllowed: false,
      isImmediateUpdateAllowed: true,
      updatePriority: 2,
    },
  });
  const lowPri = await checkAppUpdate();
  assert.deepEqual(lowPri, {
    shouldUpdate: false,
    storeVersion: "23",
    isImmediate: false,
    isFlexible: false,
  });

  const harness = createHookHarness(() => useInAppUpdate());
  try {
    let hook = harness.render();
    await hook.checkAndUpdate();
    hook = harness.render();
    assert.equal(startUpdateCalls.length, 0);
    assert.equal(hook.status, "idle");

    // Both disallowed -> shouldUpdate: false, 0 startUpdate calls
    checkNeedsUpdateImpl = async () => ({
      shouldUpdate: true,
      storeVersion: "23",
      other: {
        isFlexibleUpdateAllowed: false,
        isImmediateUpdateAllowed: false,
        updatePriority: 5,
      },
    });
    const neither = await checkAppUpdate();
    assert.equal(neither.shouldUpdate, false);
    await hook.checkAndUpdate();
    hook = harness.render();
    assert.equal(startUpdateCalls.length, 0);
    assert.equal(hook.status, "idle");
  } finally {
    harness.unmount();
  }
});

test("UPD-F05: Immediate-only + high priority (>= 4) launches IMMEDIATE update cleanly", async () => {
  checkNeedsUpdateImpl = async () => ({
    shouldUpdate: true,
    storeVersion: "24",
    other: {
      isFlexibleUpdateAllowed: false,
      isImmediateUpdateAllowed: true,
      updatePriority: 4,
    },
  });

  const result = await checkAppUpdate();
  assert.deepEqual(result, {
    shouldUpdate: true,
    storeVersion: "24",
    isImmediate: true,
    isFlexible: false,
  });

  const harness = createHookHarness(() => useInAppUpdate());
  try {
    let hook = harness.render();
    const checkPromise = hook.checkAndUpdate();
    // Flush microtasks for async checkAppUpdate -> startAppUpdate -> startUpdate
    for (let i = 0; i < 8; i += 1) {
      await Promise.resolve();
    }
    assert.equal(startUpdateCalls.length, 1);
    assert.equal(startUpdateCalls[0].updateType, 1);

    // User cancels Immediate prompt -> status resets from "available" to "idle"
    for (const cb of [...intentResultListeners]) cb("6");
    await checkPromise;
    hook = harness.render();
    assert.equal(hook.status, "idle");
  } finally {
    harness.unmount();
  }
});

test("UPD-F05: rejected startAppUpdate returns false and transitions useInAppUpdate out of available to failed", async () => {
  startUpdateImpl = async (opts) => {
    startUpdateCalls.push(opts);
    throw new Error("Update type unavailable");
  };

  const started = await startAppUpdate({ immediate: false });
  assert.equal(started, false);

  const harness = createHookHarness(() => useInAppUpdate());
  try {
    let hook = harness.render();
    await hook.checkAndUpdate();
    hook = harness.render();
    assert.equal(hook.status, "failed");
  } finally {
    harness.unmount();
  }
});

test("UPD-F05: status listener handles PENDING, DOWNLOADING, CANCELED, FAILED, INSTALLING, and INSTALLED cleanly", () => {
  const harness = createHookHarness(() => useInAppUpdate());
  try {
    let hook = harness.render();

    // PENDING -> downloading
    for (const l of statusListeners) {
      l({ status: 1, bytesDownloaded: 0, totalBytesToDownload: 100 });
    }
    hook = harness.render();
    assert.equal(hook.status, "downloading");
    assert.equal(hook.isDownloading, true);

    // DOWNLOADING -> CANCELED resets to idle and clears progress
    for (const l of statusListeners) {
      l({ status: 2, bytesDownloaded: 50, totalBytesToDownload: 100 });
    }
    hook = harness.render();
    assert.equal(hook.status, "downloading");
    assert.deepEqual(hook.progress, { bytesDownloaded: 50, totalBytesToDownload: 100 });

    for (const l of statusListeners) {
      l({ status: 6, bytesDownloaded: 50, totalBytesToDownload: 100 });
    }
    hook = harness.render();
    assert.equal(hook.status, "idle");
    assert.equal(hook.isDownloading, false);
    assert.equal(hook.progress, null);

    // DOWNLOADED -> INSTALLING preserves status -> INSTALLED returns to idle & clears progress
    for (const l of statusListeners) {
      l({ status: 11, bytesDownloaded: 100, totalBytesToDownload: 100 });
    }
    hook = harness.render();
    assert.equal(hook.status, "downloaded");
    assert.equal(hook.isDownloaded, true);

    for (const l of statusListeners) {
      l({ status: 3, bytesDownloaded: 100, totalBytesToDownload: 100 });
    }
    hook = harness.render();
    assert.equal(hook.status, "downloaded");

    for (const l of statusListeners) {
      l({ status: 4, bytesDownloaded: 100, totalBytesToDownload: 100 });
    }
    hook = harness.render();
    assert.equal(hook.status, "idle");
    assert.equal(hook.progress, null);

    // FAILED sets failed and clears progress
    for (const l of statusListeners) {
      l({ status: 5, bytesDownloaded: 20, totalBytesToDownload: 100 });
    }
    hook = harness.render();
    assert.equal(hook.status, "failed");
    assert.equal(hook.progress, null);
  } finally {
    harness.unmount();
  }
});

test("UPD-F05: completeFlexibleUpdate returns boolean and suppresses console.error when __DEV__ is false", () => {
  assert.equal(completeFlexibleUpdate(), true);

  let errorLogged = false;
  const origError = console.error;
  console.error = () => {
    errorLogged = true;
  };
  try {
    installUpdateImpl = () => {
      throw new Error("completeUpdate failed");
    };
    assert.equal(completeFlexibleUpdate(), false);
    assert.equal(errorLogged, false);
  } finally {
    console.error = origError;
  }
});
