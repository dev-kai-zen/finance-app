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
let secureGetCount = 0;
let bioCapCount = 0;
let customGetItemAsync = null;
let activeReact = null;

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
      if (prop === "createContext") {
        return (defaultValue) => ({
          _currentValue: defaultValue,
          Provider: "ContextProvider",
        });
      }
      if (prop === "createElement") {
        return (type, props, ...children) => ({
          type,
          props: { ...(props || {}), children },
        });
      }
      if (prop === "Fragment") return "Fragment";
      if (!activeReact) {
        throw new Error(`React hook ${String(prop)} called outside harness`);
      }
      return activeReact[prop];
    },
  },
);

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
      AppState: { addEventListener: () => ({ remove: () => {} }) },
      Keyboard: { dismiss: () => {} },
      StyleSheet: { create: (s) => s, absoluteFill: {} },
      ActivityIndicator: "ActivityIndicator",
      KeyboardAvoidingView: "KeyboardAvoidingView",
      Modal: "Modal",
      Pressable: "Pressable",
      ScrollView: "ScrollView",
      Text: "Text",
      TextInput: "TextInput",
      View: "View",
    };
  }
  if (request === "react-native-keyboard-controller") {
    return { KeyboardAvoidingView: "KeyboardAvoidingView" };
  }
  if (request === "react-native-safe-area-context") {
    return { useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) };
  }
  if (request === "lucide-react-native") {
    return new Proxy({}, { get: (_t, prop) => String(prop) });
  }
  if (request === "@/hooks/use-app-theme") {
    const theme = {
      colors: {
        background: "#fff",
        surface: "#fff",
        surfaceMuted: "#eee",
        border: "#ccc",
        primary: "#000",
        danger: "#f00",
        success: "#0f0",
        info: "#00f",
        textPrimary: "#111",
        textSecondary: "#555",
        textMuted: "#888",
        overlay: "rgba(0,0,0,0.5)",
      },
      spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24 },
      borderRadius: { small: 6, medium: 8, large: 12, round: 999 },
      typography: {
        fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 22 },
        fontWeight: { semibold: "600", bold: "700" },
        lineHeight: { xs: 16, sm: 20 },
      },
      shadows: { modal: {}, card: {} },
    };
    return {
      useAppTheme: () => theme,
      useThemeStyles: (factory) => factory(theme),
    };
  }
  if (request === "@/infrastructure/localization") {
    return {
      useLocalization: () => ({
        t: (key, params) => {
          if (!params) return key;
          return `${key}:${JSON.stringify(params)}`;
        },
      }),
    };
  }
  if (request === "@/modules/settings") {
    return { resetAppData: async () => {} };
  }
  if (request === "expo-secure-store") {
    return {
      AFTER_FIRST_UNLOCK: "AFTER_FIRST_UNLOCK",
      isAvailableAsync: async () => true,
      getItemAsync: async (key) => {
        secureGetCount += 1;
        if (customGetItemAsync) return customGetItemAsync(key);
        return secureStorageMock.get(key) ?? null;
      },
      setItemAsync: async (key, value) => {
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
      hasHardwareAsync: async () => {
        bioCapCount += 1;
        return true;
      },
      isEnrolledAsync: async () => {
        bioCapCount += 1;
        return true;
      },
      supportedAuthenticationTypesAsync: async () => {
        bioCapCount += 1;
        return [1];
      },
      authenticateAsync: async () => ({ success: true }),
      AuthenticationType: { FINGERPRINT: 1, FACIAL_RECOGNITION: 2, IRIS: 3 },
    };
  }
  return originalLoad.call(this, request, parent, ...rest);
};

const {
  setPassword,
  removePassword,
  setBiometricsEnabled,
} = require("../services/security-state.service");
const { appLockLifecycle } = require("../services/app-lock-lifecycle.service");
const {
  AppLockStateContext,
  AppLockActionsContext,
  useAppLockController,
  useAppLock,
} = require("../hooks/use-app-lock");
const { useSecuritySettings } = require("../hooks/use-security-settings");
const { LockScreen } = require("../components/lock-screen");

function createHookRunner(hookFn, contextOverrides = new Map()) {
  let states = [];
  let refs = [];
  let memos = [];
  let callbacks = [];
  let effects = [];
  let cleanups = [];
  let mounted = false;
  let unmounted = false;
  let postUnmountWrites = 0;
  let sIdx = 0;
  let rIdx = 0;
  let mIdx = 0;
  let cIdx = 0;
  let eIdx = 0;
  let current = null;

  const sameDeps = (a, b) =>
    Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));

  const reactShim = {
    useContext(ctx) {
      if (contextOverrides.has(ctx)) return contextOverrides.get(ctx);
      return ctx._currentValue;
    },
    useMemo(factory, deps) {
      const i = mIdx++;
      if (!memos[i] || !sameDeps(memos[i].deps, deps)) {
        memos[i] = { value: factory(), deps };
      }
      return memos[i].value;
    },
    useState(initial) {
      const i = sIdx++;
      if (!mounted) {
        states[i] = typeof initial === "function" ? initial() : initial;
      }
      const setState = (next) => {
        if (unmounted) {
          postUnmountWrites += 1;
          return;
        }
        const prev = states[i];
        const value = typeof next === "function" ? next(prev) : next;
        if (!Object.is(prev, value)) {
          states[i] = value;
          render();
        }
      };
      return [states[i], setState];
    },
    useRef(initial) {
      const i = rIdx++;
      if (!mounted) refs[i] = { current: initial };
      return refs[i];
    },
    useCallback(fn, deps) {
      const i = cIdx++;
      if (!callbacks[i] || !sameDeps(callbacks[i].deps, deps)) {
        callbacks[i] = { fn, deps };
      }
      return callbacks[i].fn;
    },
    useEffect(fn, deps) {
      const i = eIdx++;
      if (!effects[i] || !sameDeps(effects[i].deps, deps)) {
        effects[i] = { deps };
        const cleanup = fn();
        if (typeof cleanup === "function") cleanups.push(cleanup);
      }
    },
  };

  function render() {
    sIdx = 0;
    rIdx = 0;
    mIdx = 0;
    cIdx = 0;
    eIdx = 0;
    activeReact = reactShim;
    current = hookFn();
    mounted = true;
    return current;
  }

  render();

  return {
    render,
    get current() {
      return current;
    },
    get postUnmountWrites() {
      return postUnmountWrites;
    },
    unmount() {
      unmounted = true;
      cleanups.splice(0).forEach((fn) => fn());
    },
  };
}

function findNodes(tree, predicate, acc = []) {
  if (!tree || typeof tree !== "object") return acc;
  if (Array.isArray(tree)) {
    for (const item of tree) findNodes(item, predicate, acc);
    return acc;
  }
  if (predicate(tree)) acc.push(tree);
  if (tree.props && tree.props.children) {
    findNodes(tree.props.children, predicate, acc);
  }
  return acc;
}

const flush = () => new Promise((resolve) => setImmediate(resolve));

beforeEach(() => {
  secureStorageMock.clear();
  secureGetCount = 0;
  bioCapCount = 0;
  customGetItemAsync = null;
  appLockLifecycle.resetSuspension();
  appLockLifecycle.unlock();
});

afterEach(() => {
  secureStorageMock.clear();
  customGetItemAsync = null;
});

test("SEC-F06: 5 useAppLock consumers under AppLockGate share one controller with zero duplicate bridge calls, stable actions, and frame-1 LockScreen biometrics", async () => {
  await setPassword("sharedPass123");
  await setBiometricsEnabled(true);
  await flush();

  secureGetCount = 0;
  bioCapCount = 0;

  // 1. Mount single owner controller (as in AppLockGate)
  const controller = createHookRunner(() => useAppLockController());
  const initialActionsRef = controller.current.actions;
  await flush();

  // Controller executes 1 refreshState (3 SecureStore + 3 LocalAuth) + 1 initialize (3 SecureStore on cold start)
  assert.equal(bioCapCount, 3, "Only 1 getBiometricCapabilities() set (3 calls) on startup");
  assert.ok(secureGetCount <= 6, `Expected <=6 SecureStore startup reads, got ${secureGetCount}`);
  assert.equal(controller.current.state.isReady, true);
  assert.equal(controller.current.state.config.isBiometricsEnabled, true);
  assert.equal(
    controller.current.actions,
    initialActionsRef,
    "Split AppLockActionsContext value stays referentially stable across state changes",
  );

  // 2. Mount 4 additional consumers + LockScreen under AppLockGate context -> ZERO extra bridge calls
  const ctxMap = new Map([
    [AppLockStateContext, controller.current.state],
    [AppLockActionsContext, controller.current.actions],
  ]);

  const countsBeforeConsumers = { secureGetCount, bioCapCount };
  const consumer1 = createHookRunner(() => useAppLock(), ctxMap);
  const consumer2 = createHookRunner(() => useAppLock(), ctxMap);
  const consumer3 = createHookRunner(() => useAppLock(), ctxMap);
  const consumer4 = createHookRunner(() => useAppLock(), ctxMap);

  try {
    await flush();
    assert.equal(
      secureGetCount,
      countsBeforeConsumers.secureGetCount,
      "useAppLock consumers under AppLockGate must execute 0 extra SecureStore reads",
    );
    assert.equal(
      bioCapCount,
      countsBeforeConsumers.bioCapCount,
      "useAppLock consumers under AppLockGate must execute 0 extra LocalAuthentication calls",
    );

    const secureBeforeLockScreen = secureGetCount;
    const lockScreen = createHookRunner(() => LockScreen(), ctxMap);
    try {
      // Assert frame-1 synchronous paint of biometric button on LockScreen (zero pop-in!)
      const bioBtnFrame1 = findNodes(
        lockScreen.current,
        (n) =>
          n.type === "Pressable" &&
          typeof n.props?.accessibilityLabel === "string" &&
          n.props.accessibilityLabel.startsWith("security.unlockWithBiometric"),
      );
      assert.equal(
        bioBtnFrame1.length,
        1,
        "LockScreen must render biometric scan card on frame 1 from AppLockGate context",
      );

      await flush();
      // LockScreen executes at most 1 SecureStore read (persisted lockout state) and 0 LocalAuthentication calls
      assert.ok(
        secureGetCount - secureBeforeLockScreen <= 1,
        `LockScreen should not re-read security config (delta=${secureGetCount - secureBeforeLockScreen})`,
      );
      assert.equal(
        bioCapCount,
        countsBeforeConsumers.bioCapCount,
        "LockScreen under AppLockGate must execute 0 extra LocalAuthentication calls",
      );

      // 3. Config mutation triggers only ONE refreshState (3 SecureStore + 3 LocalAuth), not 5x fan-out
      secureGetCount = 0;
      bioCapCount = 0;
      await setBiometricsEnabled(false);
      await flush();
      await flush();
      assert.equal(secureGetCount, 3, "Single controller refresh = 3 SecureStore reads");
      assert.equal(bioCapCount, 3, "Single controller refresh = 3 LocalAuthentication calls");
    } finally {
      lockScreen.unmount();
    }
  } finally {
    consumer1.unmount();
    consumer2.unmount();
    consumer3.unmount();
    consumer4.unmount();
    controller.unmount();
  }
});

test("SEC-F06: useSecuritySettings({ includeBiometrics: false }) skips LocalAuthentication, syncs on external config changes, ignores stale reads, and suppresses post-unmount writes", async () => {
  await setPassword("settingsPass123");
  secureGetCount = 0;
  bioCapCount = 0;

  const settingsHook = createHookRunner(() =>
    useSecuritySettings({ includeBiometrics: false }),
  );
  await flush();

  assert.equal(bioCapCount, 0, "includeBiometrics: false must run 0 LocalAuthentication calls");
  assert.equal(secureGetCount, 3, "Only getSecurityConfig() (3 reads) runs on mount");
  assert.equal(settingsHook.current.config.isPasswordSet, true);

  // External password removal updates SettingsScreen config synchronously via subscription with 0 extra reads
  secureGetCount = 0;
  await removePassword("settingsPass123");
  assert.equal(settingsHook.current.config.isPasswordSet, false);
  assert.equal(bioCapCount, 0);

  // Stale out-of-order refresh reads are ignored (requestIdRef)
  const pendingReads = [];
  customGetItemAsync = (key) =>
    new Promise((resolve) => {
      pendingReads.push({ key, resolve });
    });

  const refresh1 = settingsHook.current.refresh();
  await flush();
  const batch1 = pendingReads.splice(0);
  assert.equal(batch1.length, 3);
  const refresh2 = settingsHook.current.refresh();
  await flush();
  const batch2 = pendingReads.splice(0);
  assert.equal(batch2.length, 3);

  // Resolve newer refresh2 FIRST (password set = true)
  for (const item of batch2) {
    item.resolve(item.key === "kaizen_security_password_hash" ? "v1:salt:hash" : null);
  }
  await refresh2;
  assert.equal(settingsHook.current.config.isPasswordSet, true);

  // Resolve older stale refresh1 SECOND (password set = false) -> must be ignored!
  for (const item of batch1) {
    item.resolve(null);
  }
  await refresh1;
  assert.equal(
    settingsHook.current.config.isPasswordSet,
    true,
    "Stale older refresh must not overwrite newer state",
  );

  // Unmount while a refresh is in flight -> zero post-unmount state writes
  const refresh3 = settingsHook.current.refresh();
  await flush();
  const batch3 = pendingReads.splice(0);
  assert.equal(batch3.length, 3);
  settingsHook.unmount();
  for (const item of batch3) {
    item.resolve(null);
  }
  await refresh3;
  assert.equal(settingsHook.postUnmountWrites, 0);
});
