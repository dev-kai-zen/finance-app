const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "../../..");
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

let activeReact = null;
let appStateListeners = [];
let mockLockState = { isLocked: true, isReady: true };
let mockLifecycleLocked = true;
let mockWithLockSuspendedCalls = 0;
let mockWorkspaceStatus = "completed";
let checkNeedsUpdateCalls = 0;
let startUpdateCalls = [];
let checkNeedsUpdateImpl = async () => ({
  shouldUpdate: true,
  storeVersion: "1.9.0",
  other: { isFlexibleUpdateAllowed: true, updatePriority: 2 },
});
let statusListeners = [];

const jsxRuntime = {
  jsx(type, props) {
    return { type, props: props || {} };
  },
  jsxs(type, props) {
    return { type, props: props || {} };
  },
  Fragment: "Fragment",
};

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
    checkNeedsUpdateCalls += 1;
    return checkNeedsUpdateImpl(opts);
  }
  async startUpdate(opts) {
    startUpdateCalls.push(opts);
  }
  installUpdate() {}
  addStatusUpdateListener(cb) {
    statusListeners.push(cb);
  }
  removeStatusUpdateListener(cb) {
    statusListeners = statusListeners.filter((l) => l !== cb);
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
      jsx: ts.JsxEmit.ReactJSX,
    },
    fileName: filename,
  }).outputText;
  module._compile(code, filename);
};

Module._load = function (request, parent, ...rest) {
  if (request === "react") return reactProxy;
  if (request === "react/jsx-runtime") return jsxRuntime;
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
    return { nativeApplicationVersion: "1.8.0" };
  }
  if (request === "sp-react-native-in-app-updates") {
    return {
      __esModule: true,
      default: FakeSpInAppUpdates,
      IAUUpdateKind: { FLEXIBLE: 0, IMMEDIATE: 1 },
      IAUInstallStatus: {
        DOWNLOADING: 2,
        DOWNLOADED: 11,
        FAILED: 5,
        INSTALLED: 4,
      },
    };
  }
  if (request === "@/modules/onboarding") {
    return {
      useWorkspace: () => ({ state: { status: mockWorkspaceStatus } }),
    };
  }
  if (request === "@/modules/security") {
    return {
      useAppLock: () => mockLockState,
      appLockLifecycle: {
        getIsLocked: () => mockLifecycleLocked,
        withLockSuspended: async (fn) => {
          mockWithLockSuspendedCalls += 1;
          return fn();
        },
      },
    };
  }
  if (request === "@/modules/version-history") {
    return {
      isVersionHistoryPending: () => false,
      subscribeToVersionHistory: () => () => {},
    };
  }
  if (request === "./in-app-update-banner") {
    return { InAppUpdateBanner: "InAppUpdateBanner" };
  }
  return originalLoad.call(this, request, parent, ...rest);
};

const {
  InAppUpdateProcessor,
} = require("@/modules/app-updates/components/in-app-update-processor");
const {
  startAppUpdate,
  resetAppUpdateSessionState,
} = require("@/modules/app-updates/services/in-app-update.service");

function createHookHarness(renderFn) {
  const states = [];
  const refs = [];
  const effects = [];
  const callbacks = [];
  let stateCursor = 0;
  let refCursor = 0;
  let effectCursor = 0;
  let cbCursor = 0;
  let latestTree = null;

  const reactImpl = {
    useState(initial) {
      const idx = stateCursor++;
      if (!(idx in states)) {
        states[idx] = typeof initial === "function" ? initial() : initial;
      }
      const setState = (next) => {
        states[idx] = typeof next === "function" ? next(states[idx]) : next;
      };
      return [states[idx], setState];
    },
    useRef(initial) {
      const idx = refCursor++;
      if (!(idx in refs)) {
        refs[idx] = { current: initial };
      }
      return refs[idx];
    },
    useCallback(fn, deps) {
      const idx = cbCursor++;
      const prev = callbacks[idx];
      const changed =
        !prev ||
        !deps ||
        !prev.deps ||
        deps.length !== prev.deps.length ||
        deps.some((d, i) => !Object.is(d, prev.deps[i]));
      if (changed) {
        callbacks[idx] = { fn, deps };
      }
      return callbacks[idx].fn;
    },
    useEffect(fn, deps) {
      const idx = effectCursor++;
      const prev = effects[idx];
      const changed =
        !prev ||
        !deps ||
        !prev.deps ||
        deps.length !== prev.deps.length ||
        deps.some((d, i) => !Object.is(d, prev.deps[i]));
      if (changed) {
        effects[idx] = { fn, deps, cleanup: prev?.cleanup, dirty: true };
      }
    },
  };

  function render() {
    stateCursor = 0;
    refCursor = 0;
    effectCursor = 0;
    cbCursor = 0;
    activeReact = reactImpl;
    try {
      latestTree = renderFn();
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
    return latestTree;
  }

  function unmount() {
    for (const eff of effects) {
      if (eff && typeof eff.cleanup === "function") eff.cleanup();
    }
  }

  return { render, unmount };
}

beforeEach(() => {
  resetAppUpdateSessionState();
  appStateListeners = [];
  statusListeners = [];
  mockLockState = { isLocked: true, isReady: true };
  mockLifecycleLocked = true;
  mockWithLockSuspendedCalls = 0;
  mockWorkspaceStatus = "completed";
  checkNeedsUpdateCalls = 0;
  startUpdateCalls = [];
  checkNeedsUpdateImpl = async () => ({
    shouldUpdate: true,
    storeVersion: "1.9.0",
    other: { isFlexibleUpdateAllowed: true, updatePriority: 2 },
  });
});

afterEach(() => {
  activeReact = null;
});

async function flushMicrotasks() {
  for (let i = 0; i < 8; i += 1) {
    await Promise.resolve();
  }
}

test("SEC-F10: InAppUpdateProcessor defers checks while locked, then runs after unlock", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const harness = createHookHarness(() => InAppUpdateProcessor());
  try {
    let tree = harness.render();
    assert.equal(tree.type, "InAppUpdateBanner");
    assert.equal(tree.props.visible, false);
    assert.equal(appStateListeners.length, 0, "No AppState listener registered while locked");

    // Advancing past 1500ms while locked must not check for updates
    t.mock.timers.tick(2000);
    await flushMicrotasks();
    assert.equal(checkNeedsUpdateCalls, 0);
    assert.equal(startUpdateCalls.length, 0);

    // Unlock -> 1500ms check runs with lock suspension
    mockLockState = { isLocked: false, isReady: true };
    mockLifecycleLocked = false;
    tree = harness.render();
    assert.equal(appStateListeners.length, 1);

    t.mock.timers.tick(1500);
    await flushMicrotasks();
    assert.equal(checkNeedsUpdateCalls, 1);
    assert.equal(startUpdateCalls.length, 1);
    assert.equal(mockWithLockSuspendedCalls, 1);
  } finally {
    harness.unmount();
  }
});

test("SEC-F10: InAppUpdateBanner stays hidden while locked and remains intact after unlock", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const harness = createHookHarness(() => InAppUpdateProcessor());
  try {
    // Cold-start locked: banner hidden and native status listener deferred (UPD-F07)
    let tree = harness.render();
    assert.equal(tree.props.visible, false);
    assert.equal(statusListeners.length, 0);

    // Activate once unlocked, then warm-lock before download completes
    mockLockState = { isLocked: false, isReady: true };
    mockLifecycleLocked = false;
    harness.render();
    assert.equal(statusListeners.length, 1);

    mockLockState = { isLocked: true, isReady: true };
    mockLifecycleLocked = true;
    harness.render();

    // Simulate downloaded status arriving while warm-locked -> banner must stay hidden
    for (const listener of statusListeners) {
      listener({ status: 11, bytesDownloaded: 100, totalBytesToDownload: 100 });
    }
    tree = harness.render();
    assert.equal(tree.props.visible, false, "InAppUpdateBanner must remain hidden while locked");

    // Unlock -> banner becomes visible and 1500ms timer must not wipe downloaded state
    mockLockState = { isLocked: false, isReady: true };
    mockLifecycleLocked = false;
    tree = harness.render();
    assert.equal(tree.props.visible, true);

    t.mock.timers.tick(1500);
    await flushMicrotasks();
    assert.equal(checkNeedsUpdateCalls, 0, "Already-downloaded update must not re-check over banner");
    tree = harness.render();
    assert.equal(tree.props.visible, true);
  } finally {
    harness.unmount();
  }
});

test("SEC-F10: locking before 1500ms cancels pending check without poisoning retry on next unlock", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  mockLockState = { isLocked: false, isReady: true };
  mockLifecycleLocked = false;

  const harness = createHookHarness(() => InAppUpdateProcessor());
  try {
    harness.render();
    // Lock after 500ms before the 1500ms timer fires
    t.mock.timers.tick(500);
    mockLockState = { isLocked: true, isReady: true };
    mockLifecycleLocked = true;
    harness.render();

    t.mock.timers.tick(2000);
    await flushMicrotasks();
    assert.equal(checkNeedsUpdateCalls, 0);

    // Unlock again -> initial check must still run
    mockLockState = { isLocked: false, isReady: true };
    mockLifecycleLocked = false;
    harness.render();
    t.mock.timers.tick(1500);
    await flushMicrotasks();
    assert.equal(checkNeedsUpdateCalls, 1);
    assert.equal(startUpdateCalls.length, 1);
  } finally {
    harness.unmount();
  }
});

test("SEC-F10: synchronous lock on AppState active or during in-flight check aborts Play Store prompt", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  mockLockState = { isLocked: false, isReady: true };
  mockLifecycleLocked = false;

  let resolveCheck;
  checkNeedsUpdateImpl = () =>
    new Promise((res) => {
      resolveCheck = res;
    });

  const harness = createHookHarness(() => InAppUpdateProcessor());
  try {
    harness.render();
    assert.equal(appStateListeners.length, 1);

    // Synchronous lock before React commits state -> AppState active must not check
    mockLifecycleLocked = true;
    appStateListeners[0]("active");
    assert.equal(checkNeedsUpdateCalls, 0);

    // Start check while unlocked, then lock while Play Store IPC is in flight
    mockLifecycleLocked = false;
    t.mock.timers.tick(1500);
    assert.equal(checkNeedsUpdateCalls, 1);

    mockLifecycleLocked = true;
    resolveCheck({
      shouldUpdate: true,
      storeVersion: "1.9.0",
      other: { isFlexibleUpdateAllowed: true, updatePriority: 2 },
    });
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(startUpdateCalls.length, 0, "startUpdate must abort if app locked mid-check");

    // Direct service call while locked is also blocked
    await startAppUpdate({ immediate: false });
    assert.equal(startUpdateCalls.length, 0);
    assert.equal(mockWithLockSuspendedCalls, 0);
  } finally {
    harness.unmount();
  }
});
