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
let activeReact = null;
let hookCalls = 0;
let bioAuthCalls = 0;
let cryptoDigestCalls = 0;
let pendingDigestGate = null;
let pendingBioGate = null;

function createDeferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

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
      return (...args) => {
        hookCalls += 1;
        return activeReact[prop](...args);
      };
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
      useLocalization: () => ({ t: (key) => key }),
    };
  }
  if (request === "@/components") {
    return { HelpIconButton: "HelpIconButton", InfoModal: "InfoModal" };
  }
  if (request === "@/components/themed-switch") {
    return { ThemedSwitch: "ThemedSwitch" };
  }
  if (request === "@/modules/pro") {
    return {
      PRO_ACCENT_COLOR: "#f59e0b",
      ProFeatureModal: "ProFeatureModal",
      useProStatus: () => ({ isPro: true }),
    };
  }
  if (request === "@/modules/settings") {
    return { resetAppData: async () => {} };
  }
  if (request === "expo-secure-store") {
    return {
      AFTER_FIRST_UNLOCK: "AFTER_FIRST_UNLOCK",
      AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: "AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY",
      isAvailableAsync: async () => true,
      getItemAsync: async (key) => {
        if (key === "kaizen_security_password_hash" && pendingDigestGate) {
          cryptoDigestCalls += 1;
          await pendingDigestGate.promise;
        }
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
      hasHardwareAsync: async () => true,
      isEnrolledAsync: async () => true,
      supportedAuthenticationTypesAsync: async () => [1],
      authenticateAsync: async () => {
        bioAuthCalls += 1;
        if (pendingBioGate) await pendingBioGate.promise;
        return { success: false, error: "user_cancel" };
      },
      AuthenticationType: { FINGERPRINT: 1, FACIAL_RECOGNITION: 2, IRIS: 3 },
    };
  }
  return originalLoad.call(this, request, parent, ...rest);
};

const { getActiveModalCount } = require("@/hooks/use-active-modal-tracker");
const {
  setPassword,
  setBiometricsEnabled,
  resetPasswordWithBiometrics,
} = require("../services/security-state.service");
const { SecuritySettingsModal } = require("../components/security-settings-modal");
const { PasswordFormModal } = require("../components/password-form-modal");
const { ForgotPasswordModal } = require("../components/forgot-password-modal");
const { LockScreen } = require("../components/lock-screen");

function createHarness(Component, initialProps = {}) {
  let states = [];
  let refs = [];
  let memos = [];
  let callbacks = [];
  let effects = [];
  let cleanups = [];
  let mounted = false;
  let sIdx = 0;
  let rIdx = 0;
  let mIdx = 0;
  let cIdx = 0;
  let eIdx = 0;
  let props = initialProps;
  let lastTree = null;

  const sameDeps = (a, b) =>
    Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));

  const reactShim = {
    useContext(ctx) {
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

  function render(nextProps) {
    if (nextProps) props = nextProps;
    sIdx = 0;
    rIdx = 0;
    mIdx = 0;
    cIdx = 0;
    eIdx = 0;
    activeReact = reactShim;
    lastTree = Component(props);
    mounted = true;
    return lastTree;
  }

  render();
  return {
    render,
    get tree() {
      return lastTree;
    },
    unmount() {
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
  hookCalls = 0;
  bioAuthCalls = 0;
  cryptoDigestCalls = 0;
  pendingDigestGate = null;
  pendingBioGate = null;
});

afterEach(() => {
  secureStorageMock.clear();
  pendingDigestGate = null;
  pendingBioGate = null;
});

test("SEC-F07: service and modals enforce consistent 4-char and non-whitespace password rules", async () => {
  // Service rejects whitespace-only and <4-char passwords identically
  const spacesRes = await setPassword("    ");
  assert.equal(spacesRes.success, false);
  assert.equal(spacesRes.errorCode, "password_empty");

  const shortRes = await setPassword("abc");
  assert.equal(shortRes.success, false);
  assert.equal(shortRes.errorCode, "password_too_short");

  const oneCharRes = await setPassword("a");
  assert.equal(oneCharRes.success, false);
  assert.equal(oneCharRes.errorCode, "password_too_short");

  const resetShortRes = await resetPasswordWithBiometrics("123");
  assert.equal(resetShortRes.success, false);
  assert.equal(resetShortRes.errorCode, "password_too_short");

  // Valid password (including intentional inner spaces) succeeds
  const validWithSpace = await setPassword("my pass");
  assert.equal(validWithSpace.success, true);

  // PasswordFormModal rejects "    " and "abc" locally before hitting onSubmit
  let submitCalls = 0;
  const pwOuter = PasswordFormModal({
    visible: true,
    mode: "set",
    busy: false,
    onClose: () => {},
    onSubmit: async () => {
      submitCalls += 1;
      return true;
    },
  });
  const pw = createHarness(pwOuter.type, pwOuter.props);
  const inputs = findNodes(pw.tree, (n) => n.type === "TextInput");
  inputs[0].props.onChangeText("    ");
  inputs[1].props.onChangeText("    ");
  await findNodes(
    pw.tree,
    (n) =>
      n.type === "Pressable" &&
      n.props?.accessibilityLabel === "security.savePasswordButton",
  )[0].props.onPress();
  assert.equal(submitCalls, 0);
  assert.equal(
    findNodes(pw.tree, (n) => n.type === "Text" && n.props?.children === "security.enterPassword").length,
    1,
  );

  findNodes(pw.tree, (n) => n.type === "TextInput")[0].props.onChangeText("abc");
  findNodes(pw.tree, (n) => n.type === "TextInput")[1].props.onChangeText("abc");
  await findNodes(
    pw.tree,
    (n) =>
      n.type === "Pressable" &&
      n.props?.accessibilityLabel === "security.savePasswordButton",
  )[0].props.onPress();
  assert.equal(submitCalls, 0);
  assert.equal(
    findNodes(pw.tree, (n) => n.type === "Text" && n.props?.children === "security.passwordMinLength").length,
    1,
  );
  pw.unmount();
});

test("SEC-F07: closed PasswordFormModal and ForgotPasswordModal execute 0 hooks and reset show* unmask toggles on reopen", () => {
  hookCalls = 0;
  assert.equal(
    PasswordFormModal({
      visible: false,
      mode: "set",
      busy: false,
      onClose: () => {},
      onSubmit: async () => true,
    }),
    null,
  );
  assert.equal(
    ForgotPasswordModal({
      visible: false,
      canUseBiometrics: false,
      biometricLabel: "Fingerprint",
      onClose: () => {},
      onUnlockSuccess: () => {},
    }),
    null,
  );
  assert.equal(hookCalls, 0, "Closed modals must invoke 0 inner hooks");

  // Open PasswordFormModal, unmask new password, close/unmount, reopen -> starts masked again
  const firstOuter = PasswordFormModal({
    visible: true,
    mode: "set",
    busy: false,
    onClose: () => {},
    onSubmit: async () => true,
  });
  const first = createHarness(firstOuter.type, firstOuter.props);
  try {
    assert.equal(
      findNodes(first.tree, (n) => n.type === "TextInput")[0].props.secureTextEntry,
      true,
    );
    // Tap eye button to unmask
    const eyeBtns = findNodes(
      first.tree,
      (n) =>
        n.type === "Pressable" &&
        n.props?.accessibilityLabel === "security.showPassword",
    );
    assert.ok(eyeBtns.length >= 1, "Expected labelled password visibility toggle");
    eyeBtns[0].props.onPress();
    assert.equal(
      findNodes(first.tree, (n) => n.type === "TextInput")[0].props.secureTextEntry,
      false,
    );
  } finally {
    first.unmount();
  }

  // Reopen -> fresh PasswordFormModalContent starts masked
  const reopenedOuter = PasswordFormModal({
    visible: true,
    mode: "set",
    busy: false,
    onClose: () => {},
    onSubmit: async () => true,
  });
  const reopened = createHarness(reopenedOuter.type, reopenedOuter.props);
  assert.equal(
    findNodes(reopened.tree, (n) => n.type === "TextInput")[0].props.secureTextEntry,
    true,
    "Reopened PasswordFormModal must start with secureTextEntry: true",
  );
  reopened.unmount();
});

test("SEC-F07: SecuritySettingsModal and PasswordFormModal register active modal state to suppress shake gesture", () => {
  assert.equal(getActiveModalCount(), 0);

  const settingsOuter = SecuritySettingsModal({ visible: true, onClose: () => {} });
  const settings = createHarness(settingsOuter.type, settingsOuter.props);
  assert.equal(getActiveModalCount(), 1);

  const pwOuter = PasswordFormModal({
    visible: true,
    mode: "set",
    busy: false,
    onClose: () => {},
    onSubmit: async () => true,
  });
  const pw = createHarness(pwOuter.type, pwOuter.props);
  assert.equal(getActiveModalCount(), 2);

  pw.unmount();
  assert.equal(getActiveModalCount(), 1);

  settings.unmount();
  assert.equal(getActiveModalCount(), 0);
});

test("SEC-F07: LockScreen prevents overlapping password submits (onSubmitEditing) and overlapping biometric prompts", async () => {
  await setPassword("secret1234");
  // Enable biometrics directly in storage so bioAuthCalls stays clean
  secureStorageMock.set("kaizen_security_biometrics_enabled", "true");

  const lock = createHarness(LockScreen);
  await flush();

  // 1. Rapid double password submit via TextInput onSubmitEditing + Unlock button
  const input = findNodes(lock.tree, (n) => n.type === "TextInput")[0];
  input.props.onChangeText("wrong1234");

  pendingDigestGate = createDeferred();
  cryptoDigestCalls = 0;

  const p1 = findNodes(lock.tree, (n) => n.type === "TextInput")[0].props.onSubmitEditing();
  const p2 = findNodes(
    lock.tree,
    (n) => n.type === "Pressable" && n.props?.accessibilityLabel === "security.unlockButton",
  )[0].props.onPress();
  await flush();

  assert.equal(cryptoDigestCalls, 1, "In-flight guard must block duplicate password verification");
  pendingDigestGate.resolve();
  await Promise.all([p1, p2]);
  pendingDigestGate = null;

  // 2. Rapid double biometric button taps
  pendingBioGate = createDeferred();
  bioAuthCalls = 0;

  const bioBtn = findNodes(
    lock.tree,
    (n) => n.type === "Pressable" && n.props?.accessibilityLabel === "security.unlockWithBiometric",
  )[0];
  const b1 = bioBtn.props.onPress();
  const b2 = bioBtn.props.onPress();
  await flush();

  assert.equal(bioAuthCalls, 1, "In-flight guard must block overlapping biometric prompts");
  pendingBioGate.resolve();
  await Promise.all([b1, b2]);
  pendingBioGate = null;

  lock.unmount();
});
