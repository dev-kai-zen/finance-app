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
let spConstructorCalls = 0;
let addStatusListenerCalls = 0;
let addIntentListenerCalls = 0;
let statusListeners = [];
let mockLockState = { isLocked: true, isReady: true };
let mockWorkspaceStatus = "pending";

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
  constructor() {
    spConstructorCalls += 1;
  }
  async checkNeedsUpdate() {
    return { shouldUpdate: false };
  }
  async startUpdate() {}
  installUpdate() {}
  addStatusUpdateListener(cb) {
    addStatusListenerCalls += 1;
    statusListeners.push(cb);
  }
  removeStatusUpdateListener(cb) {
    statusListeners = statusListeners.filter((l) => l !== cb);
  }
  addIntentSelectionListener() {
    addIntentListenerCalls += 1;
  }
  removeIntentSelectionListener() {}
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
        addEventListener: () => ({ remove() {} }),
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
        getIsLocked: () => mockLockState.isLocked,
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
  let stateSetterCalls = 0;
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
          stateSetterCalls += 1;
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
    getStateSetterCalls: () => stateSetterCalls,
    resetStateSetterCalls: () => {
      stateSetterCalls = 0;
    },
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
  addStatusListenerCalls = 0;
  addIntentListenerCalls = 0;
  statusListeners = [];
  mockLockState = { isLocked: true, isReady: true };
  mockWorkspaceStatus = "pending";
});

afterEach(() => {
  activeReact = null;
});

test("UPD-F07: defers SpInAppUpdates initialization and native listener registration while locked or during onboarding", () => {
  const harness = createHookHarness(() => InAppUpdateProcessor());
  try {
    // Cold start: locked + onboarding pending -> 0 native init or listener calls
    harness.render();
    assert.equal(spConstructorCalls, 0);
    assert.equal(addStatusListenerCalls, 0);
    assert.equal(addIntentListenerCalls, 0);

    // Unlocked, but onboarding still pending -> still 0 native calls
    mockLockState = { isLocked: false, isReady: true };
    harness.render();
    assert.equal(spConstructorCalls, 0);
    assert.equal(addStatusListenerCalls, 0);

    // Onboarding completed, but still locked -> still 0 native calls
    mockLockState = { isLocked: true, isReady: true };
    mockWorkspaceStatus = "completed";
    harness.render();
    assert.equal(spConstructorCalls, 0);
    assert.equal(addStatusListenerCalls, 0);

    // Unlocked + onboarding completed -> initializes native listener once
    mockLockState = { isLocked: false, isReady: true };
    harness.render();
    assert.equal(spConstructorCalls, 1);
    assert.equal(addStatusListenerCalls, 1);
    assert.equal(addIntentListenerCalls, 1);

    // Warm lock afterward keeps listener active (no churn, captures background DOWNLOADED)
    mockLockState = { isLocked: true, isReady: true };
    harness.render();
    assert.equal(addStatusListenerCalls, 1);
    assert.equal(statusListeners.length, 1);
  } finally {
    harness.unmount();
  }
});

test("UPD-F07: InAppUpdateProcessor suppresses React re-renders across repeated DOWNLOADING byte events while still showing banner on DOWNLOADED", () => {
  mockLockState = { isLocked: false, isReady: true };
  mockWorkspaceStatus = "completed";

  const harness = createHookHarness(() => InAppUpdateProcessor());
  try {
    harness.render();
    assert.equal(statusListeners.length, 1);
    harness.resetStateSetterCalls();

    // Emit 25 consecutive DOWNLOADING byte-progress events
    for (let i = 1; i <= 25; i += 1) {
      for (const l of statusListeners) {
        l({ status: 2, bytesDownloaded: i * 1024, totalBytesToDownload: 25 * 1024 });
      }
    }

    // Only the initial idle -> downloading transition calls setStatus; 0 setProgress or redundant setStatus calls
    assert.equal(
      harness.getStateSetterCalls(),
      1,
      "25 DOWNLOADING byte events must trigger only 1 state update (idle -> downloading) in InAppUpdateProcessor",
    );

    // DOWNLOADED still transitions cleanly and reveals the banner
    for (const l of statusListeners) {
      l({ status: 11, bytesDownloaded: 25 * 1024, totalBytesToDownload: 25 * 1024 });
    }
    const tree = harness.render();
    assert.equal(tree.props.visible, true);
  } finally {
    harness.unmount();
  }
});

test("UPD-F07: standalone useInAppUpdate() defaults to trackProgress: true for callers that display download progress", () => {
  const harness = createHookHarness(() => useInAppUpdate());
  try {
    harness.render();
    harness.resetStateSetterCalls();

    for (const l of statusListeners) {
      l({ status: 2, bytesDownloaded: 50, totalBytesToDownload: 100 });
    }
    for (const l of statusListeners) {
      l({ status: 2, bytesDownloaded: 75, totalBytesToDownload: 100 });
    }
    const hook = harness.render();
    assert.equal(hook.status, "downloading");
    assert.deepEqual(hook.progress, {
      bytesDownloaded: 75,
      totalBytesToDownload: 100,
    });
  } finally {
    harness.unmount();
  }
});
