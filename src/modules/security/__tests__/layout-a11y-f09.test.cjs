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
let keyboardDismissCount = 0;
let mockAppLockState = null;
let mockSecuritySettingsState = null;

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
      Keyboard: {
        dismiss: () => {
          keyboardDismissCount += 1;
        },
      },
      StyleSheet: { create: (s) => s, absoluteFill: {}, hairlineWidth: 1 },
      ActivityIndicator: "ActivityIndicator",
      KeyboardAvoidingView: "RNKeyboardAvoidingView",
      Modal: "Modal",
      Pressable: "Pressable",
      ScrollView: "ScrollView",
      Text: "Text",
      TextInput: "TextInput",
      View: "View",
    };
  }
  if (request === "react-native-keyboard-controller") {
    return { KeyboardAvoidingView: "KeyboardControllerAvoidingView" };
  }
  if (request === "react-native-safe-area-context") {
    return { useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) };
  }
  if (request === "lucide-react-native") {
    return new Proxy({}, { get: (_t, prop) => String(prop) });
  }
  if (request === "@/hooks/use-active-modal-tracker") {
    return { useRegisterActiveModal: () => {} };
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
  if (request === "@/components") {
    return {
      HelpIconButton: "HelpIconButton",
      InfoModal: "InfoModal",
    };
  }
  if (request === "@/components/themed-switch") {
    return { ThemedSwitch: "ThemedSwitch" };
  }
  if (request === "@/modules/pro") {
    return {
      ProFeatureModal: "ProFeatureModal",
      useProStatus: () => ({ isPro: false }),
    };
  }
  if (request === "../hooks/use-app-lock") {
    return {
      useAppLock: () => mockAppLockState,
    };
  }
  if (request === "../hooks/use-security-settings") {
    return {
      useSecuritySettings: () => mockSecuritySettingsState,
    };
  }
  if (request === "../services/security-state.service") {
    return {
      getPasswordLockoutStatus: async () => ({
        failedAttempts: 0,
        lockedUntilMs: null,
        retryAfterSeconds: 0,
      }),
      setPassword: async () => ({ success: true }),
    };
  }
  if (request === "../services/biometrics.service") {
    return {
      authenticateWithBiometrics: async () => ({ success: true }),
    };
  }
  if (request === "../services/emergency-reset.service") {
    return {
      performEmergencyReset: async () => ({ success: true }),
    };
  }
  if (request === "../services/app-lock-lifecycle.service") {
    return {
      appLockLifecycle: { unlock: () => {} },
    };
  }
  return originalLoad.call(this, request, parent, ...rest);
};

const { en } = {
  en: require("@/infrastructure/localization/translations/locales/en/security")
    .security,
};
const { fil } = {
  fil: require("@/infrastructure/localization/translations/locales/fil/security")
    .security,
};
const { es } = {
  es: require("@/infrastructure/localization/translations/locales/es/security")
    .security,
};
const { LockScreen } = require("@/modules/security/components/lock-screen");
const {
  SecuritySettingsModal,
} = require("@/modules/security/components/security-settings-modal");
const {
  PasswordFormModal,
} = require("@/modules/security/components/password-form-modal");
const {
  ForgotPasswordModal,
} = require("@/modules/security/components/forgot-password-modal");

function createHookHarness(renderFn) {
  const states = [];
  const refs = [];
  const effects = [];
  let stateCursor = 0;
  let refCursor = 0;
  let effectCursor = 0;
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
    useCallback(fn) {
      return fn;
    },
    useMemo(fn) {
      return fn();
    },
  };

  function render() {
    stateCursor = 0;
    refCursor = 0;
    effectCursor = 0;
    activeReact = reactImpl;
    try {
      let node = renderFn();
      if (node && typeof node.type === "function") {
        node = node.type(node.props);
      }
      latestTree = node;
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

function collectNodes(node, predicate, out = []) {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const item of node) collectNodes(item, predicate, out);
    return out;
  }
  if (predicate(node)) out.push(node);
  if (node.props && node.props.children !== undefined) {
    collectNodes(node.props.children, predicate, out);
  }
  return out;
}

function flattenStyle(styleProp) {
  const resolved =
    typeof styleProp === "function" ? styleProp({ pressed: false }) : styleProp;
  const out = {};
  const visit = (item) => {
    if (!item) return;
    if (Array.isArray(item)) {
      for (const child of item) visit(child);
    } else if (typeof item === "object") {
      Object.assign(out, item);
    }
  };
  visit(resolved);
  return out;
}

function hasValidTouchTarget(node) {
  const style = flattenStyle(node.props?.style);
  const hitSlop = node.props?.hitSlop;
  const minH = style.minHeight ?? style.height ?? 0;
  const minW = style.minWidth ?? style.width ?? 0;
  const hasMinBounds = minH >= 44 && (minW >= 44 || style.width === "100%" || style.flex >= 1);
  const hasHitSlop =
    typeof hitSlop === "number"
      ? hitSlop >= 8
      : Boolean(
          hitSlop &&
            hitSlop.top >= 8 &&
            hitSlop.bottom >= 8 &&
            hitSlop.left >= 8 &&
            hitSlop.right >= 8,
        );
  return hasMinBounds || hasHitSlop;
}

beforeEach(() => {
  keyboardDismissCount = 0;
  mockAppLockState = {
    config: { isPasswordSet: true, isBiometricsEnabled: true, autoLockTimeoutMs: 0 },
    biometrics: { hasHardware: true, isEnrolled: true, biometricType: "fingerprint" },
    unlockWithPassword: async () => ({ success: false, errorCode: "incorrect_password" }),
    unlockWithBiometrics: async () => ({ success: false, errorCode: "user_cancel" }),
  };
  mockSecuritySettingsState = {
    config: { isPasswordSet: true, isBiometricsEnabled: false, autoLockTimeoutMs: 0 },
    biometrics: { hasHardware: true, isEnrolled: true, biometricType: "fingerprint" },
    busy: false,
    error: "security.passwordSaveFailed",
    clearError: () => {},
    savePassword: async () => true,
    deletePassword: async () => true,
    deletePasswordViaBiometrics: async () => true,
    toggleBiometrics: async () => true,
  };
});

afterEach(() => {
  activeReact = null;
});

test("SEC-F09: LockScreen uses ScrollView + KeyboardControllerAvoidingView, >=44px targets, alerts, and Keyboard.dismiss", async () => {
  const harness = createHookHarness(() => LockScreen());
  try {
    let tree = harness.render();

    const kavs = collectNodes(tree, (n) => n.type === "KeyboardControllerAvoidingView");
    assert.equal(kavs.length, 1);
    assert.equal(kavs[0].props.behavior, "padding");

    const scrolls = collectNodes(tree, (n) => n.type === "ScrollView");
    assert.equal(scrolls.length, 1);
    assert.equal(scrolls[0].props.keyboardShouldPersistTaps, "handled");
    const scrollStyle = flattenStyle(scrolls[0].props.contentContainerStyle);
    assert.equal(scrollStyle.flexGrow, 1);
    assert.equal(scrollStyle.justifyContent, "center");

    const inputs = collectNodes(tree, (n) => n.type === "TextInput");
    assert.equal(inputs.length, 1);
    assert.equal(inputs[0].props.accessibilityLabel, "security.passwordPlaceholder");

    const eyeBtn = collectNodes(
      tree,
      (n) => n.type === "Pressable" && n.props.accessibilityLabel === "security.showPassword",
    )[0];
    assert.ok(eyeBtn, "LockScreen eyeButton must have accessibilityLabel");
    assert.equal(eyeBtn.props.accessibilityRole, "button");
    assert.ok(hasValidTouchTarget(eyeBtn), "LockScreen eyeButton must meet >=44x44 touch target");

    const unlockBtn = collectNodes(
      tree,
      (n) => n.type === "Pressable" && n.props.accessibilityLabel === "security.unlockButton",
    )[0];
    const unlockStyle = flattenStyle(unlockBtn.props.style);
    assert.equal(unlockStyle.height, undefined);
    assert.ok(unlockStyle.minHeight >= 50);

    const forgotBtn = collectNodes(
      tree,
      (n) => n.type === "Pressable" && n.props.accessibilityLabel === "security.forgotPassword",
    )[0];
    assert.ok(hasValidTouchTarget(forgotBtn));

    // Trigger empty validation error and assert alert semantics
    await unlockBtn.props.onPress();
    tree = harness.render();
    const alerts = collectNodes(
      tree,
      (n) =>
        n.type === "Text" &&
        n.props.accessibilityRole === "alert" &&
        n.props.accessibilityLiveRegion === "assertive",
    );
    assert.equal(alerts.length, 1);
    assert.equal(alerts[0].props.children, "security.enterPassword");

    // Forgot password dismisses keyboard
    forgotBtn.props.onPress();
    assert.ok(keyboardDismissCount >= 1);
  } finally {
    harness.unmount();
  }
});

test("SEC-F09: SecuritySettingsModal enforces flex containment, >=44px targets, dedicated help label, alert banner, and Keyboard.dismiss", () => {
  assert.notEqual(en.securityHelpLabel, en.menuTitle);
  assert.notEqual(fil.securityHelpLabel, fil.menuTitle);
  assert.notEqual(es.securityHelpLabel, es.menuTitle);

  let closed = false;
  const harness = createHookHarness(() =>
    SecuritySettingsModal({
      visible: true,
      onClose: () => {
        closed = true;
      },
    }),
  );
  try {
    const tree = harness.render();

    const helpBtns = collectNodes(tree, (n) => n.type === "HelpIconButton");
    assert.equal(helpBtns.length, 1);
    assert.equal(helpBtns[0].props.accessibilityLabel, "security.securityHelpLabel");

    const alerts = collectNodes(
      tree,
      (n) =>
        n.type === "Text" &&
        n.props.accessibilityRole === "alert" &&
        n.props.accessibilityLiveRegion === "assertive",
    );
    assert.equal(alerts.length, 1);

    const headerTitle = collectNodes(
      tree,
      (n) => n.type === "Text" && n.props.children === "security.menuTitle",
    )[0];
    const headerTitleStyle = flattenStyle(headerTitle.props.style);
    assert.equal(headerTitleStyle.flexShrink, 1);
    assert.equal(headerTitleStyle.minWidth, 0);

    const actionBtns = collectNodes(
      tree,
      (n) =>
        n.type === "Pressable" &&
        (n.props.accessibilityLabel === "security.changePasswordButton" ||
          n.props.accessibilityLabel === "security.removePasswordButton"),
    );
    assert.equal(actionBtns.length, 2);
    for (const btn of actionBtns) {
      const style = flattenStyle(btn.props.style);
      assert.equal(style.height, undefined);
      assert.ok(style.minHeight >= 44);
    }

    const closeBtn = collectNodes(
      tree,
      (n) =>
        n.type === "Pressable" &&
        n.props.accessibilityLabel === "common.close" &&
        n.props.hitSlop,
    )[0];
    assert.ok(closeBtn, "SecuritySettingsModal close button must have hitSlop");
    assert.ok(hasValidTouchTarget(closeBtn));
    closeBtn.props.onPress();
    assert.equal(closed, true);
    assert.equal(keyboardDismissCount, 1);
  } finally {
    harness.unmount();
  }
});

test("SEC-F09: PasswordFormModal enforces labelled inputs/eye toggles, alert errors, >=44/48px targets, and Keyboard.dismiss", async () => {
  let closed = false;
  const harness = createHookHarness(() =>
    PasswordFormModal({
      visible: true,
      mode: "change",
      busy: false,
      biometricsAvailable: true,
      biometricLabel: "Fingerprint",
      onClose: () => {
        closed = true;
      },
      onSubmit: async () => true,
    }),
  );
  try {
    let tree = harness.render();

    const inputs = collectNodes(tree, (n) => n.type === "TextInput");
    assert.equal(inputs.length, 3);
    assert.deepEqual(
      inputs.map((i) => i.props.accessibilityLabel),
      [
        "security.currentPasswordLabel",
        "security.newPasswordLabel",
        "security.confirmPasswordLabel",
      ],
    );

    const eyeBtns = collectNodes(
      tree,
      (n) => n.type === "Pressable" && n.props.accessibilityLabel === "security.showPassword",
    );
    assert.equal(eyeBtns.length, 3);
    for (const btn of eyeBtns) {
      assert.equal(btn.props.accessibilityRole, "button");
      assert.ok(hasValidTouchTarget(btn));
    }

    const submitBtn = collectNodes(
      tree,
      (n) => n.type === "Pressable" && n.props.accessibilityLabel === "security.updatePasswordButton",
    )[0];
    const submitStyle = flattenStyle(submitBtn.props.style);
    assert.equal(submitStyle.height, undefined);
    assert.ok(submitStyle.minHeight >= 48);

    // Empty submit triggers accessible alert
    await submitBtn.props.onPress();
    tree = harness.render();
    const alerts = collectNodes(
      tree,
      (n) =>
        n.type === "Text" &&
        n.props.accessibilityRole === "alert" &&
        n.props.accessibilityLiveRegion === "assertive",
    );
    assert.equal(alerts.length, 1);

    const closeBtn = collectNodes(
      tree,
      (n) =>
        n.type === "Pressable" &&
        n.props.accessibilityLabel === "common.close" &&
        n.props.hitSlop,
    )[0];
    assert.ok(closeBtn);
    assert.ok(hasValidTouchTarget(closeBtn));
    closeBtn.props.onPress();
    assert.equal(closed, true);
    assert.ok(keyboardDismissCount >= 1);
  } finally {
    harness.unmount();
  }
});

test("SEC-F09: ForgotPasswordModal removes invalid ViewStyle textAlign and enforces >=44/48px targets and accessibility across stages", async () => {
  const harness = createHookHarness(() =>
    ForgotPasswordModal({
      visible: true,
      canUseBiometrics: true,
      biometricLabel: "Fingerprint",
      onClose: () => {},
      onUnlockSuccess: () => {},
    }),
  );
  try {
    let tree = harness.render();

    // Options stage: primary & emergency buttons have minHeight >= 44 and no fixed height
    const emergencyBtn = collectNodes(
      tree,
      (n) => n.type === "Pressable" && n.props.accessibilityLabel === "security.emergencyResetButton",
    )[0];
    const emergencyBtnStyle = flattenStyle(emergencyBtn.props.style);
    assert.equal(emergencyBtnStyle.height, undefined);
    assert.ok(emergencyBtnStyle.minHeight >= 44);

    // Move to confirm_reset stage
    emergencyBtn.props.onPress();
    tree = harness.render();

    // Ensure no View sets invalid textAlign
    const viewsWithTextAlign = collectNodes(tree, (n) => {
      if (n.type !== "View") return false;
      const st = flattenStyle(n.props?.style);
      return st.textAlign !== undefined;
    });
    assert.equal(viewsWithTextAlign.length, 0);

    // Back button has >=44px target & hitSlop
    const backBtn = collectNodes(
      tree,
      (n) => n.type === "Pressable" && n.props.accessibilityLabel === "common.goBack",
    )[0];
    assert.ok(backBtn);
    assert.ok(hasValidTouchTarget(backBtn));

    // Confirmation input has accessibilityLabel and minHeight >= 48
    const confirmInput = collectNodes(tree, (n) => n.type === "TextInput")[0];
    assert.equal(confirmInput.props.accessibilityLabel, "security.emergencyResetInstruction");
    const confirmStyle = flattenStyle(confirmInput.props.style);
    assert.equal(confirmStyle.height, undefined);
    assert.ok(confirmStyle.minHeight >= 48);

    // Return to options and trigger biometric flow to inspect new_password stage
    backBtn.props.onPress();
    tree = harness.render();
    const bioResetBtn = collectNodes(
      tree,
      (n) =>
        n.type === "Pressable" &&
        String(n.props.accessibilityLabel || "").startsWith("security.verifyBiometricToReset"),
    )[0];
    await bioResetBtn.props.onPress();
    tree = harness.render();

    const newPassInputs = collectNodes(tree, (n) => n.type === "TextInput");
    assert.equal(newPassInputs.length, 2);
    assert.deepEqual(
      newPassInputs.map((i) => i.props.accessibilityLabel),
      ["security.newPasswordLabel", "security.confirmPasswordLabel"],
    );

    const newPassEyeBtns = collectNodes(
      tree,
      (n) => n.type === "Pressable" && n.props.accessibilityLabel === "security.showPassword",
    );
    assert.equal(newPassEyeBtns.length, 2);
    for (const btn of newPassEyeBtns) {
      assert.equal(btn.props.accessibilityRole, "button");
      assert.ok(hasValidTouchTarget(btn));
    }

    // Trigger validation error on Save & Unlock -> alert banner announced
    const saveBtn = collectNodes(
      tree,
      (n) => n.type === "Pressable" && n.props.accessibilityLabel === "security.saveAndUnlockButton",
    )[0];
    await saveBtn.props.onPress();
    tree = harness.render();
    const alerts = collectNodes(
      tree,
      (n) =>
        n.type === "Text" &&
        n.props.accessibilityRole === "alert" &&
        n.props.accessibilityLiveRegion === "assertive",
    );
    assert.equal(alerts.length, 1);
  } finally {
    harness.unmount();
  }
});
