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

const enCommon = require("@/infrastructure/localization/translations/locales/en/common").common;
const filCommon = require("@/infrastructure/localization/translations/locales/fil/common").common;
const esCommon = require("@/infrastructure/localization/translations/locales/es/common").common;
const enSecurity = require("@/infrastructure/localization/translations/locales/en/security").security;
const filSecurity = require("@/infrastructure/localization/translations/locales/fil/security").security;
const esSecurity = require("@/infrastructure/localization/translations/locales/es/security").security;
const catalogs = {
  en: { security: enSecurity, common: enCommon },
  fil: { security: filSecurity, common: filCommon },
  es: { security: esSecurity, common: esCommon },
};

function translate(key, params) {
  const [ns, leaf] = key.split(".");
  let value = catalogs[activeLocale]?.[ns]?.[leaf] || key;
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
      Platform: { OS: "android" },
      AppState: { addEventListener: () => ({ remove: () => {} }) },
      Keyboard: { dismiss: () => {} },
      StyleSheet: { create: (s) => s, absoluteFill: {} },
      ActivityIndicator: "ActivityIndicator",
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
        textPrimary: "#111",
        textSecondary: "#555",
        textMuted: "#888",
        overlay: "rgba(0,0,0,0.5)",
      },
      spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 20 },
      borderRadius: { small: 6, medium: 8, large: 12, round: 999 },
      typography: {
        fontSize: { xs: 12, sm: 14, base: 16, lg: 18 },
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
      supportedAuthenticationTypesAsync: async () => [1],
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
  getSecurityConfig,
  setPassword,
  setBiometricsEnabled,
} = require("../services/security-state.service");
const { SecuritySettingsModal } = require("../components/security-settings-modal");
const { PasswordFormModal } = require("../components/password-form-modal");

function createComponentHarness(Component, initialProps) {
  let states = [];
  let refs = [];
  let callbacks = [];
  let effects = [];
  let cleanups = [];
  let mounted = false;
  let stateIdx = 0;
  let refIdx = 0;
  let cbIdx = 0;
  let effectIdx = 0;
  let props = initialProps;
  let lastTree = null;

  const sameDeps = (a, b) =>
    Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));

  const reactShim = {
    useState(initial) {
      const i = stateIdx++;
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
      const i = refIdx++;
      if (!mounted) refs[i] = { current: initial };
      return refs[i];
    },
    useCallback(fn, deps) {
      const i = cbIdx++;
      if (!callbacks[i] || !sameDeps(callbacks[i].deps, deps)) {
        callbacks[i] = { fn, deps };
      }
      return callbacks[i].fn;
    },
    useEffect(fn, deps) {
      const i = effectIdx++;
      if (!effects[i] || !sameDeps(effects[i].deps, deps)) {
        effects[i] = { deps };
        const cleanup = fn();
        if (typeof cleanup === "function") cleanups.push(cleanup);
      }
    },
  };

  function render(nextProps) {
    if (nextProps) props = nextProps;
    stateIdx = 0;
    refIdx = 0;
    cbIdx = 0;
    effectIdx = 0;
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
  activeLocale = "es";
});

afterEach(() => {
  secureStorageMock.clear();
  bioPrompts = [];
});

function mountSecuritySettingsModal(props) {
  const outer = SecuritySettingsModal(props);
  return createComponentHarness(outer.type, outer.props);
}

function mountPasswordFormModal(props) {
  const outer = PasswordFormModal(props);
  return createComponentHarness(outer.type, outer.props);
}

test("SEC-F04: removing password via biometrics prompts exactly once with localized remove copy and removes password", async () => {
  await setPassword("secret1234");
  await setBiometricsEnabled(true);
  bioPrompts = [];

  const settings = mountSecuritySettingsModal({
    visible: true,
    onClose: () => {},
  });
  await flush();

  // Click "Remove" button in SecuritySettingsModal
  const removeBtn = findNodes(
    settings.tree,
    (n) =>
      n.type === "Pressable" &&
      n.props?.accessibilityLabel === translate("security.removePasswordButton"),
  )[0];
  assert.ok(removeBtn, "Remove password button should be rendered");
  removeBtn.props.onPress();

  // Extract PasswordFormModal props rendered by SecuritySettingsModal
  const pwModalNode = findNodes(
    settings.tree,
    (n) => n.type === PasswordFormModal,
  )[0];
  assert.ok(pwModalNode);
  assert.equal(pwModalNode.props.visible, true);
  assert.equal(pwModalNode.props.mode, "remove");

  const pwModal = mountPasswordFormModal(pwModalNode.props);
  const bioRemoveBtn = findNodes(
    pwModal.tree,
    (n) =>
      n.type === "Pressable" &&
      n.props?.accessibilityLabel ===
        translate("security.verifyWithBiometricToRemove", {
          biometric: esSecurity.biometricLabelFingerprint,
        }),
  )[0];
  assert.ok(bioRemoveBtn, "Biometric remove button should be rendered");

  await bioRemoveBtn.props.onPress();
  await flush();

  // Assert exactly ONE biometric prompt with localized Spanish remove copy
  assert.equal(bioPrompts.length, 1, `Expected 1 biometric prompt, got ${bioPrompts.length}`);
  assert.equal(
    bioPrompts[0].promptMessage,
    "Verificar Huella digital para eliminar la contraseña",
  );
  assert.equal(bioPrompts[0].fallbackLabel, esSecurity.usePasswordFallback);
  assert.equal(bioPrompts[0].cancelLabel, esCommon.cancel);

  // Password and biometrics are removed, and PasswordFormModal closed
  const cfg = await getSecurityConfig();
  assert.equal(cfg.isPasswordSet, false);
  assert.equal(cfg.isBiometricsEnabled, false);

  const pwModalAfter = findNodes(
    settings.tree,
    (n) => n.type === PasswordFormModal,
  )[0];
  assert.equal(pwModalAfter.props.visible, false);
});

test("SEC-F04: cancelling or locking out the single biometric remove prompt keeps password intact and shows localized feedback", async () => {
  await setPassword("keepPass1234");
  await setBiometricsEnabled(true);
  bioPrompts = [];

  const settings = mountSecuritySettingsModal({
    visible: true,
    onClose: () => {},
  });
  await flush();

  const removeBtn = findNodes(
    settings.tree,
    (n) =>
      n.type === "Pressable" &&
      n.props?.accessibilityLabel === translate("security.removePasswordButton"),
  )[0];
  removeBtn.props.onPress();

  const getPwModalProps = () =>
    findNodes(settings.tree, (n) => n.type === PasswordFormModal)[0].props;

  const pwModal = mountPasswordFormModal(getPwModalProps());
  const bioRemoveBtn = findNodes(
    pwModal.tree,
    (n) =>
      n.type === "Pressable" &&
      n.props?.accessibilityLabel ===
        translate("security.verifyWithBiometricToRemove", {
          biometric: esSecurity.biometricLabelFingerprint,
        }),
  )[0];

  // Case 1: User cancels the single prompt
  mockBioResult = { success: false, error: "user_cancel" };
  await bioRemoveBtn.props.onPress();
  await flush();

  assert.equal(bioPrompts.length, 1);
  assert.equal((await getSecurityConfig()).isPasswordSet, true);
  assert.equal(getPwModalProps().visible, true, "Modal stays open on cancellation");
  assert.equal(
    getPwModalProps().error,
    esSecurity.biometricCancelledFallback,
  );

  // Case 2: Lockout on the single prompt
  bioPrompts = [];
  mockBioResult = { success: false, error: "lockout" };
  pwModal.render(getPwModalProps());
  await findNodes(
    pwModal.tree,
    (n) =>
      n.type === "Pressable" &&
      n.props?.accessibilityLabel ===
        translate("security.verifyWithBiometricToRemove", {
          biometric: esSecurity.biometricLabelFingerprint,
        }),
  )[0].props.onPress();
  await flush();

  assert.equal(bioPrompts.length, 1);
  assert.equal((await getSecurityConfig()).isPasswordSet, true);
  assert.equal(
    getPwModalProps().error,
    esSecurity.biometricLockoutFallback,
  );
});
