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
let versionHistoryListeners = [];
let mockVersionHistoryPending = false;
let mockVersionHistoryThrows = false;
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
      useWorkspace: () => ({ state: { status: "completed" } }),
    };
  }
  if (request === "@/modules/security") {
    return {
      useAppLock: () => ({ isLocked: false, isReady: true }),
      appLockLifecycle: {
        getIsLocked: () => false,
        withLockSuspended: async (fn) => fn(),
      },
    };
  }
  if (request === "@/modules/version-history") {
    return {
      isVersionHistoryPending: () => {
        if (mockVersionHistoryThrows) {
          throw new Error("DB not ready");
        }
        return mockVersionHistoryPending;
      },
      subscribeToVersionHistory: (cb) => {
        versionHistoryListeners.push(cb);
        return () => {
          versionHistoryListeners = versionHistoryListeners.filter((l) => l !== cb);
        };
      },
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
  RESUME_CHECK_COOLDOWN_MS,
  RESUME_CHECK_DELAY_MS,
} = require("@/modules/app-updates/components/in-app-update-processor");
const {
  appUpdateSessionState,
  resetAppUpdateSessionState,
} = require("@/modules/app-updates/services/in-app-update.service");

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
    },
    unmount() {
      for (const eff of effects) {
        if (eff && typeof eff.cleanup === "function") eff.cleanup();
      }
    },
  };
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
  versionHistoryListeners = [];
  mockVersionHistoryPending = false;
  mockVersionHistoryThrows = false;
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

test("UPD-F06: remounting InAppUpdateProcessor (DB replacement) preserves downloaded banner and suppresses redundant startup check", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
  const first = createHookHarness(() => InAppUpdateProcessor());
  let remounted = null;
  try {
    first.render();
    t.mock.timers.tick(INITIAL_CHECK_DELAY_MS);
    await flushMicrotasks();
    assert.equal(checkNeedsUpdateCalls, 1);

    // Emit DOWNLOADED -> banner visible
    for (const l of statusListeners) {
      l({ status: 11, bytesDownloaded: 100, totalBytesToDownload: 100 });
    }
    assert.equal(first.render().props.visible, true);

    // Simulate DatabaseProvider subtree remount after backup restore
    first.unmount();
    remounted = createHookHarness(() => InAppUpdateProcessor());
    const remountTree = remounted.render();
    assert.equal(
      remountTree.props.visible,
      true,
      "Downloaded banner must survive DatabaseProvider remount",
    );

    // Advancing past INITIAL_CHECK_DELAY_MS must NOT re-trigger a redundant startup check
    t.mock.timers.tick(INITIAL_CHECK_DELAY_MS * 2);
    await flushMicrotasks();
    assert.equal(checkNeedsUpdateCalls, 1);
  } finally {
    first.unmount();
    remounted?.unmount();
  }
});

test("UPD-F06: Flexible decline survives DatabaseProvider remount without re-nagging after cooldown", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
  const first = createHookHarness(() => InAppUpdateProcessor());
  let remounted = null;
  try {
    first.render();
    t.mock.timers.tick(INITIAL_CHECK_DELAY_MS);
    await flushMicrotasks();
    assert.equal(startUpdateCalls.length, 1);

    // User declines Flexible prompt
    for (const cb of [...intentResultListeners]) cb("6");
    await flushMicrotasks();

    // DatabaseProvider remounts processor
    first.unmount();
    remounted = createHookHarness(() => InAppUpdateProcessor());
    remounted.render();

    // Even after cooldown + resume, declined Flexible prompt must stay suppressed
    t.mock.timers.tick(RESUME_CHECK_COOLDOWN_MS);
    appStateListeners[0]("active");
    t.mock.timers.tick(RESUME_CHECK_DELAY_MS);
    await flushMicrotasks();
    assert.equal(startUpdateCalls.length, 1);
  } finally {
    first.unmount();
    remounted?.unmount();
  }
});

test("UPD-F06: defers startup check while VersionHistoryModal is pending, then runs after Version History closes", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
  mockVersionHistoryPending = true;

  const harness = createHookHarness(() => InAppUpdateProcessor());
  try {
    harness.render();
    assert.equal(versionHistoryListeners.length, 1);

    // Waiting well past 1500ms while Version History is pending must not trigger Play prompt
    t.mock.timers.tick(INITIAL_CHECK_DELAY_MS * 3);
    await flushMicrotasks();
    assert.equal(checkNeedsUpdateCalls, 0);
    assert.equal(startUpdateCalls.length, 0);

    // User closes VersionHistoryModal -> markVersionHistorySeen flips pending to false and notifies
    mockVersionHistoryPending = false;
    for (const cb of [...versionHistoryListeners]) cb();
    assert.equal(versionHistoryListeners.length, 0, "Version history listener must unsubscribe once cleared");

    // 1500ms after dismissal -> startup check runs cleanly
    t.mock.timers.tick(INITIAL_CHECK_DELAY_MS);
    await flushMicrotasks();
    assert.equal(checkNeedsUpdateCalls, 1);
    assert.equal(startUpdateCalls.length, 1);
  } finally {
    harness.unmount();
  }
});

test("UPD-F06: unmounting mid-check resets session status from checking to idle, and version-history errors degrade safely", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
  mockVersionHistoryThrows = true;

  let resolveCheck;
  checkNeedsUpdateImpl = () =>
    new Promise((res) => {
      resolveCheck = res;
    });

  const harness = createHookHarness(() => InAppUpdateProcessor());
  harness.render();
  t.mock.timers.tick(INITIAL_CHECK_DELAY_MS);
  assert.equal(checkNeedsUpdateCalls, 1);
  assert.equal(appUpdateSessionState.status, "checking");

  // Unmount mid-flight (e.g. DB restore starts while Play IPC is in flight)
  harness.unmount();
  resolveCheck({
    shouldUpdate: true,
    storeVersion: "23",
    other: { isFlexibleUpdateAllowed: true, updatePriority: 2 },
  });
  await flushMicrotasks();
  assert.equal(startUpdateCalls.length, 0);
  assert.equal(
    appUpdateSessionState.status,
    "idle",
    "Unmounting mid-check must reset session status out of checking so remounts are not stuck",
  );
});
