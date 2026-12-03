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
let bioPrompts = [];
let mockBioResult = { success: true };
let mockSupportedTypes = [1]; // 1 = FINGERPRINT, 2 = FACIAL_RECOGNITION
let mockPlatformOS = "android";
let activeLocale = "es";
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

const catalogs = {
  en: {
    common: require("@/infrastructure/localization/translations/locales/en/common").common,
    security: require("@/infrastructure/localization/translations/locales/en/security").security,
    pro: require("@/infrastructure/localization/translations/locales/en/pro").pro,
  },
  fil: {
    common: require("@/infrastructure/localization/translations/locales/fil/common").common,
    security: require("@/infrastructure/localization/translations/locales/fil/security").security,
    pro: require("@/infrastructure/localization/translations/locales/fil/pro").pro,
  },
  es: {
    common: require("@/infrastructure/localization/translations/locales/es/common").common,
    security: require("@/infrastructure/localization/translations/locales/es/security").security,
    pro: require("@/infrastructure/localization/translations/locales/es/pro").pro,
  },
};

function translate(key, params) {
  const parts = key.split(".");
  let cursor = catalogs[activeLocale];
  for (const part of parts) {
    cursor = cursor?.[part];
  }
  let value = typeof cursor === "string" ? cursor : key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      value = value.replaceAll(`%{${k}}`, String(v));
    }
  }
  return value;
}

Module._load = function (request, parent, ...rest) {
  if (request === "react") return reactProxy;
  if (request === "react/jsx-runtime") return jsxRuntime;
  if (request === "react-native") {
    return {
      get Platform() {
        return { OS: mockPlatformOS };
      },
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
      useLocalization: () => ({ t: translate }),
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
      isAvailableAsync: async () => true,
      getItemAsync: async (key) => secureStorageMock.get(key) ?? null,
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
      supportedAuthenticationTypesAsync: async () => mockSupportedTypes,
      authenticateAsync: async (opts) => {
        bioPrompts.push(opts);
        return mockBioResult;
      },
      AuthenticationType: { FINGERPRINT: 1, FACIAL_RECOGNITION: 2, IRIS: 3 },
    };
  }
  return originalLoad.call(this, request, parent, ...rest);
};

const {
  setPassword,
  setBiometricsEnabled,
} = require("../services/security-state.service");
const { LockScreen } = require("../components/lock-screen");
const { ForgotPasswordModal } = require("../components/forgot-password-modal");
const { PasswordFormModal } = require("../components/password-form-modal");
const { SecuritySettingsModal } = require("../components/security-settings-modal");
const {
  resolveBiometricErrorKey,
  resolveBiometricLabelKey,
  resolveSecurityErrorKey,
} = require("../utils/security-localization");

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
  bioPrompts = [];
  mockBioResult = { success: true };
  mockSupportedTypes = [1];
  mockPlatformOS = "android";
  activeLocale = "es";
});

afterEach(() => {
  secureStorageMock.clear();
  bioPrompts = [];
});

test("SEC-F05: LockScreen renders localized wrong-password copy, localized biometric label, and localized OS prompt args across en/fil/es", async () => {
  await setPassword("correct1234");
  await setBiometricsEnabled(true);

  for (const locale of ["en", "fil", "es"]) {
    activeLocale = locale;
    bioPrompts = [];
    mockBioResult = { success: false, error: "user_cancel" };

    const harness = createHarness(LockScreen);
    await flush();

    // Verify interpolated biometric label is localized (no raw English "Fingerprint" in es)
    const expectedLabel = catalogs[locale].security.biometricLabelFingerprint;
    const expectedTap = translate("security.tapToScan", {
      biometric: expectedLabel,
    });
    const tapTextNodes = findNodes(
      harness.tree,
      (n) => n.type === "Text" && n.props?.children === expectedTap,
    );
    assert.equal(tapTextNodes.length, 1, `Expected localized tapToScan in ${locale}`);

    // Trigger manual biometric press -> verify localized OS prompt/fallback/cancel args
    const bioBtn = findNodes(
      harness.tree,
      (n) =>
        n.type === "Pressable" &&
        n.props?.accessibilityLabel ===
          translate("security.unlockWithBiometric", {
            biometric: expectedLabel,
          }),
    )[0];
    assert.ok(bioBtn);
    await bioBtn.props.onPress();
    assert.equal(bioPrompts.length, 1);
    assert.equal(bioPrompts[0].promptMessage, catalogs[locale].security.unlockPromptTitle);
    assert.equal(bioPrompts[0].fallbackLabel, catalogs[locale].security.usePasswordFallback);
    assert.equal(bioPrompts[0].cancelLabel, catalogs[locale].common.cancel);

    // Submit wrong password -> must render localized incorrectPassword, never hardcoded English
    const input = findNodes(harness.tree, (n) => n.type === "TextInput")[0];
    input.props.onChangeText("wrong-pass");
    const unlockBtn = findNodes(
      harness.tree,
      (n) =>
        n.type === "Pressable" &&
        n.props?.accessibilityLabel === catalogs[locale].security.unlockButton,
    )[0];
    await unlockBtn.props.onPress();

    const expectedIncorrect = catalogs[locale].security.incorrectPassword;
    const errorNodes = findNodes(
      harness.tree,
      (n) => n.type === "Text" && n.props?.children === expectedIncorrect,
    );
    assert.equal(
      errorNodes.length,
      1,
      `Expected localized incorrectPassword in ${locale}`,
    );

    harness.unmount();
  }
});

test("SEC-F05: ForgotPasswordModal and PasswordFormModal map raw Expo biometric codes and pass localized prompt/fallback/cancel labels", async () => {
  activeLocale = "es";

  // ForgotPasswordModal biometric cancel & lockout
  const forgotOuter = ForgotPasswordModal({
    visible: true,
    canUseBiometrics: true,
    biometricLabel: catalogs.es.security.biometricLabelFingerprint,
    onClose: () => {},
    onUnlockSuccess: () => {},
  });
  const forgot = createHarness(forgotOuter.type, forgotOuter.props);

  mockBioResult = { success: false, error: "user_cancel" };
  const resetBioBtn = findNodes(
    forgot.tree,
    (n) =>
      n.type === "Pressable" &&
      n.props?.accessibilityLabel ===
        translate("security.verifyBiometricToReset", {
          biometric: catalogs.es.security.biometricLabelFingerprint,
        }),
  )[0];
  await resetBioBtn.props.onPress();

  assert.equal(bioPrompts.length, 1);
  assert.equal(
    bioPrompts[0].promptMessage,
    "Verificar Huella digital para restablecer",
  );
  assert.equal(bioPrompts[0].fallbackLabel, catalogs.es.security.usePasswordFallback);
  assert.equal(bioPrompts[0].cancelLabel, catalogs.es.common.cancel);

  assert.equal(
    findNodes(
      forgot.tree,
      (n) =>
        n.type === "Text" &&
        n.props?.children === catalogs.es.security.biometricCancelledFallback,
    ).length,
    1,
    "ForgotPasswordModal must render localized cancel message, never raw 'user_cancel'",
  );
  assert.equal(
    findNodes(forgot.tree, (n) => n.type === "Text" && n.props?.children === "user_cancel").length,
    0,
  );
  forgot.unmount();

  // PasswordFormModal (mode="change") biometric lockout
  bioPrompts = [];
  mockBioResult = { success: false, error: "lockout" };
  const pwChangeOuter = PasswordFormModal({
    visible: true,
    mode: "change",
    busy: false,
    biometricsAvailable: true,
    biometricLabel: catalogs.es.security.biometricLabelFingerprint,
    onClose: () => {},
    onSubmit: async () => true,
  });
  const pwChange = createHarness(pwChangeOuter.type, pwChangeOuter.props);

  const verifyChangeBtn = findNodes(
    pwChange.tree,
    (n) =>
      n.type === "Pressable" &&
      n.props?.accessibilityLabel ===
        translate("security.verifyWithBiometricToChange", {
          biometric: catalogs.es.security.biometricLabelFingerprint,
        }),
  )[0];
  await verifyChangeBtn.props.onPress();

  assert.equal(bioPrompts.length, 1);
  assert.equal(bioPrompts[0].fallbackLabel, catalogs.es.security.usePasswordFallback);
  assert.equal(bioPrompts[0].cancelLabel, catalogs.es.common.cancel);
  assert.equal(
    findNodes(
      pwChange.tree,
      (n) =>
        n.type === "Text" &&
        n.props?.children === catalogs.es.security.biometricLockoutFallback,
    ).length,
    1,
    "PasswordFormModal must render localized lockout message, never raw 'lockout'",
  );
  pwChange.unmount();
});

test("SEC-F05: SecuritySettingsModal localizes Face Recognition label, enable-biometrics prompt, wrong-password errors, and Pro modal fallbacks", async () => {
  activeLocale = "fil";
  mockSupportedTypes = [2]; // FACIAL_RECOGNITION on Android
  await setPassword("pass1234");
  bioPrompts = [];

  const outer = SecuritySettingsModal({ visible: true, onClose: () => {} });
  const settings = createHarness(outer.type, outer.props);
  await flush();

  // Pro modal fallbacks must use localized keys (never hardcoded English)
  const proModal = findNodes(settings.tree, (n) => n.type === "ProFeatureModal")[0];
  assert.equal(proModal.props.featureTitle, catalogs.fil.pro.locked.securityTitle);
  assert.equal(proModal.props.featureDescription, catalogs.fil.pro.locked.securityDesc);

  // Toggle biometrics ON -> prompt must use localized Filipino Face Recognition label & cancel/fallback
  const bioSwitch = findNodes(settings.tree, (n) => n.type === "ThemedSwitch")[0];
  mockBioResult = { success: true };
  await bioSwitch.props.onValueChange(true);
  await flush();

  assert.equal(bioPrompts.length, 1);
  assert.equal(
    bioPrompts[0].promptMessage,
    translate("security.verifyBiometricToEnable", {
      biometric: catalogs.fil.security.biometricLabelFaceRecognition,
    }),
  );
  assert.equal(bioPrompts[0].fallbackLabel, catalogs.fil.security.usePasswordFallback);
  assert.equal(bioPrompts[0].cancelLabel, catalogs.fil.common.cancel);

  // Submit wrong current password via PasswordFormModal -> error must be localized Filipino
  const changeBtn = findNodes(
    settings.tree,
    (n) =>
      n.type === "Pressable" &&
      n.props?.accessibilityLabel === catalogs.fil.security.changePasswordButton,
  )[0];
  changeBtn.props.onPress();
  const pwNode = findNodes(settings.tree, (n) => n.type === PasswordFormModal)[0];
  const saved = await pwNode.props.onSubmit({
    currentPassword: "wrong",
    newPassword: "newpass123",
  });
  assert.equal(saved, false);
  const pwNodeAfter = findNodes(settings.tree, (n) => n.type === PasswordFormModal)[0];
  assert.equal(pwNodeAfter.props.error, catalogs.fil.security.incorrectPassword);

  settings.unmount();
});

test("SEC-F05: localization helpers resolve all biometric labels and security error codes deterministically", () => {
  assert.equal(
    resolveBiometricLabelKey({ biometricType: "face_id", biometricLabel: "Face ID" }),
    "security.biometricLabelFaceId",
  );
  assert.equal(
    resolveBiometricLabelKey({ biometricType: "face_recognition", biometricLabel: "Face Recognition" }),
    "security.biometricLabelFaceRecognition",
  );
  assert.equal(
    resolveBiometricLabelKey({ biometricType: "biometrics", biometricLabel: "Biometrics" }),
    "security.defaultBiometricLabel",
  );
  assert.equal(
    resolveBiometricLabelKey({ biometricType: "fingerprint", biometricLabel: "Fingerprint" }),
    "security.biometricLabelFingerprint",
  );
  assert.equal(resolveBiometricErrorKey("user_cancel"), "security.biometricCancelledFallback");
  assert.equal(resolveBiometricErrorKey("lockout"), "security.biometricLockoutFallback");
  assert.equal(resolveBiometricErrorKey("unknown"), "security.biometricFailedFallback");
  assert.equal(resolveSecurityErrorKey("incorrect_password"), "security.incorrectPassword");
  assert.equal(resolveSecurityErrorKey("storage_error"), "security.secureStorageError");
  assert.equal(resolveSecurityErrorKey("biometrics_not_enrolled"), "security.biometricNotEnrolled");
  assert.equal(resolveSecurityErrorKey("reset_failed"), "security.emergencyResetFailed");
});
