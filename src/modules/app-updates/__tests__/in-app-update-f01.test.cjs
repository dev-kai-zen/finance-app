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
let appStateListeners = [];
let statusListeners = [];
let intentResultListeners = [];
let mockLockState = { isLocked: false, isReady: true };
let mockLifecycleLocked = false;
let mockWorkspaceStatus = "completed";
let checkNeedsUpdateCalls = 0;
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
    return { nativeApplicationVersion: "1.8.0", nativeBuildVersion: "22" };
  }
  if (request === "sp-react-native-in-app-updates") {
    return {
      __esModule: true,
      default: FakeSpInAppUpdates,
      IAUUpdateKind: { FLEXIBLE: 0, IMMEDIATE: 1 },
      IAUInstallStatus: {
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
        withLockSuspended: async (fn) => fn(),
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
  INITIAL_CHECK_DELAY_MS,
  RESUME_CHECK_DELAY_MS,
  RESUME_CHECK_COOLDOWN_MS,
} = require("@/modules/app-updates/components/in-app-update-processor");
const {
  useInAppUpdate,
} = require("@/modules/app-updates/hooks/use-in-app-update");
const {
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
    let tree;
    try {
      tree = renderFn();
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
    return tree;
  }

  function unmount() {
    for (const eff of effects) {
      if (eff && typeof eff.cleanup === "function") eff.cleanup();
    }
  }

  return { render, unmount };
}

async function flushMicrotasks() {
  for (let i = 0; i < 10; i += 1) {
    await Promise.resolve();
  }
}

beforeEach(() => {
  resetAppUpdateSessionState();
  appStateListeners = [];
  statusListeners = [];
  intentResultListeners = [];
  mockLockState = { isLocked: false, isReady: true };
  mockLifecycleLocked = false;
  mockWorkspaceStatus = "completed";
  checkNeedsUpdateCalls = 0;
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
});

afterEach(() => {
  activeReact = null;
});

test("UPD-F01: AppState active does not fire synchronously on frame 1, respects cooldown, and cancels on background", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
  const harness = createHookHarness(() => InAppUpdateProcessor());
  try {
    harness.render();
    assert.equal(appStateListeners.length, 1);

    // Before initial check runs, AppState active must not duplicate or fire synchronously
    appStateListeners[0]("active");
    await flushMicrotasks();
    assert.equal(checkNeedsUpdateCalls, 0);

    // Initial staggered startup check runs at INITIAL_CHECK_DELAY_MS
    t.mock.timers.tick(INITIAL_CHECK_DELAY_MS);
    await flushMicrotasks();
    assert.equal(checkNeedsUpdateCalls, 1);
    assert.equal(startUpdateCalls.length, 1);

    // Rapid AppState "active" returns (e.g. dismissing Play sheet or returning from file picker)
    // within RESUME_CHECK_COOLDOWN_MS must not re-check or re-prompt
    appStateListeners[0]("background");
    appStateListeners[0]("active");
    t.mock.timers.tick(RESUME_CHECK_DELAY_MS);
    await flushMicrotasks();
    appStateListeners[0]("active");
    t.mock.timers.tick(RESUME_CHECK_DELAY_MS);
    await flushMicrotasks();
    assert.equal(checkNeedsUpdateCalls, 1);
    assert.equal(startUpdateCalls.length, 1);

    // After cooldown elapses, AppState "active" must stagger by RESUME_CHECK_DELAY_MS (0 calls on frame 1)
    t.mock.timers.tick(RESUME_CHECK_COOLDOWN_MS);
    appStateListeners[0]("active");
    assert.equal(checkNeedsUpdateCalls, 1, "Must not fire synchronously on frame 1 of AppState active");

    // Moving to background before RESUME_CHECK_DELAY_MS cancels the pending resume check
    t.mock.timers.tick(RESUME_CHECK_DELAY_MS - 100);
    appStateListeners[0]("background");
    t.mock.timers.tick(500);
    await flushMicrotasks();
    assert.equal(checkNeedsUpdateCalls, 1, "Backgrounding must cancel pending staggered resume check");

    // Returning to active and staying active for RESUME_CHECK_DELAY_MS executes the check
    appStateListeners[0]("active");
    t.mock.timers.tick(RESUME_CHECK_DELAY_MS);
    await flushMicrotasks();
    assert.equal(checkNeedsUpdateCalls, 2);
  } finally {
    harness.unmount();
  }
});

test("UPD-F01: Declining a Flexible prompt suppresses repeat Flexible prompts in the same session, but allows Immediate escalation", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
  const harness = createHookHarness(() => InAppUpdateProcessor());
  try {
    harness.render();

    // Initial check triggers Flexible prompt
    t.mock.timers.tick(INITIAL_CHECK_DELAY_MS);
    await flushMicrotasks();
    assert.equal(checkNeedsUpdateCalls, 1);
    assert.equal(startUpdateCalls.length, 1);
    assert.equal(startUpdateCalls[0].updateType, 0);

    // User cancels Play's Flexible sheet (Java emits String.valueOf(InstallStatus.CANCELED) = "6")
    for (const listener of [...intentResultListeners]) {
      listener("6");
    }
    await flushMicrotasks();

    // Even after cooldown elapses, another Flexible update must NOT re-open the Play prompt
    t.mock.timers.tick(RESUME_CHECK_COOLDOWN_MS);
    appStateListeners[0]("active");
    t.mock.timers.tick(RESUME_CHECK_DELAY_MS);
    await flushMicrotasks();
    assert.equal(checkNeedsUpdateCalls, 2);
    assert.equal(startUpdateCalls.length, 1, "Declined Flexible update must not re-prompt in same session");

    // If Play escalates to high-priority Immediate update (priority >= 4), prompt is still allowed
    checkNeedsUpdateImpl = async () => ({
      shouldUpdate: true,
      storeVersion: "24",
      other: {
        isFlexibleUpdateAllowed: true,
        isImmediateUpdateAllowed: true,
        updatePriority: 5,
      },
    });
    t.mock.timers.tick(RESUME_CHECK_COOLDOWN_MS);
    appStateListeners[0]("active");
    t.mock.timers.tick(RESUME_CHECK_DELAY_MS);
    await flushMicrotasks();
    assert.equal(checkNeedsUpdateCalls, 3);
    assert.equal(startUpdateCalls.length, 2);
    assert.equal(startUpdateCalls[1].updateType, 1);
  } finally {
    harness.unmount();
  }
});

test("UPD-F01: Concurrent checkAndUpdate calls dedupe, and downloading/downloaded states are never wiped on resume", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });

  let resolveFirstCheck;
  checkNeedsUpdateImpl = () =>
    new Promise((res) => {
      resolveFirstCheck = res;
    });

  const hookHarness = createHookHarness(() => useInAppUpdate());
  try {
    let hook = hookHarness.render();
    const p1 = hook.checkAndUpdate();
    const p2 = hook.checkAndUpdate();
    assert.equal(checkNeedsUpdateCalls, 1, "Overlapping checkAndUpdate calls must dedupe while in flight");

    resolveFirstCheck({ shouldUpdate: false });
    await Promise.all([p1, p2]);
    hook = hookHarness.render();
    assert.equal(hook.status, "idle");

    // Transition to downloading -> checkAndUpdate must be a no-op
    for (const listener of statusListeners) {
      listener({ status: 2, bytesDownloaded: 40, totalBytesToDownload: 100 });
    }
    hook = hookHarness.render();
    assert.equal(hook.status, "downloading");
    await hook.checkAndUpdate();
    hook = hookHarness.render();
    assert.equal(checkNeedsUpdateCalls, 1);
    assert.equal(hook.status, "downloading");

    // Transition to downloaded -> even after dismissing prompt or resuming after cooldown,
    // status must stay "downloaded" and banner state must not be wiped to "idle"
    for (const listener of statusListeners) {
      listener({ status: 11, bytesDownloaded: 100, totalBytesToDownload: 100 });
    }
    hook = hookHarness.render();
    assert.equal(hook.status, "downloaded");
    assert.equal(hook.isDownloaded, true);

    checkNeedsUpdateImpl = async () => ({ shouldUpdate: false });
    await hook.checkAndUpdate();
    hook = hookHarness.render();
    assert.equal(checkNeedsUpdateCalls, 1);
    assert.equal(hook.status, "downloaded");
    assert.equal(hook.isDownloaded, true);
  } finally {
    hookHarness.unmount();
  }
});

test("UPD-F01: Unmounting while checkAppUpdate is in flight aborts startAppUpdate", async () => {
  let resolveCheck;
  checkNeedsUpdateImpl = () =>
    new Promise((res) => {
      resolveCheck = res;
    });

  const hookHarness = createHookHarness(() => useInAppUpdate());
  const hook = hookHarness.render();
  const pending = hook.checkAndUpdate();
  assert.equal(checkNeedsUpdateCalls, 1);

  hookHarness.unmount();
  resolveCheck({
    shouldUpdate: true,
    storeVersion: "23",
    other: {
      isFlexibleUpdateAllowed: true,
      isImmediateUpdateAllowed: true,
      updatePriority: 2,
    },
  });
  await pending;
  assert.equal(startUpdateCalls.length, 0, "Unmounted hook must not launch Play update prompt");
});
