"use strict";

const { test, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");

const REPO_ROOT = path.resolve(__dirname, "../../../..");
const SRC_ROOT = path.join(REPO_ROOT, "src");
globalThis.__DEV__ = false;

function compileTs(module, filename) {
  const source = fs.readFileSync(filename, "utf8");
  const isTsx = filename.endsWith(".tsx");
  const result = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: isTsx ? ts.JsxEmit.ReactJSX : ts.JsxEmit.None,
      esModuleInterop: true,
    },
    fileName: filename,
  });
  module._compile(result.outputText, filename);
}
require.extensions[".ts"] = compileTs;
require.extensions[".tsx"] = compileTs;

const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (request.startsWith("@/")) {
    return originalResolve.call(
      this,
      path.join(SRC_ROOT, request.slice(2)),
      parent,
      ...rest,
    );
  }
  return originalResolve.call(this, request, parent, ...rest);
};

// Minimal hook runtime
let hooks = [];
let cursor = 0;
let pendingEffects = [];
function resetHooks() {
  hooks = [];
  cursor = 0;
  pendingEffects = [];
}
const mockReact = {
  Fragment: Symbol.for("react.fragment"),
  useRef(initial) {
    const idx = cursor++;
    if (!(idx in hooks)) hooks[idx] = { current: initial };
    return hooks[idx];
  },
  useEffect(effect, deps) {
    const idx = cursor++;
    const prev = hooks[idx];
    const changed =
      !prev ||
      !prev.deps ||
      prev.deps.length !== deps.length ||
      deps.some((d, i) => !Object.is(d, prev.deps[i]));
    if (changed) pendingEffects.push({ idx, effect, deps, prevCleanup: prev?.cleanup });
  },
  useState(initial) {
    const idx = cursor++;
    if (!(idx in hooks)) hooks[idx] = typeof initial === "function" ? initial() : initial;
    return [hooks[idx], (v) => { hooks[idx] = typeof v === "function" ? v(hooks[idx]) : v; }];
  },
  useCallback: (fn) => fn,
  useMemo: (fn) => fn(),
};
const mockJsx = {
  Fragment: mockReact.Fragment,
  jsx: (type, props) => ({ $$type: type, props: props || {} }),
  jsxs: (type, props) => ({ $$type: type, props: props || {} }),
};

function renderModal(fn, props) {
  cursor = 0;
  pendingEffects = [];
  let tree = fn(props);
  while (tree && typeof tree === "object" && typeof tree.$$type === "function") {
    tree = tree.$$type(tree.props);
  }
  const effs = pendingEffects.slice();
  pendingEffects = [];
  for (const eff of effs) if (typeof eff.prevCleanup === "function") eff.prevCleanup();
  for (const eff of effs) hooks[eff.idx] = { deps: eff.deps, cleanup: eff.effect() };
  return tree;
}

function unmountModal() {
  for (const h of hooks) if (h && typeof h.cleanup === "function") h.cleanup();
  hooks = [];
}

function findNode(node, predicate) {
  if (!node || typeof node !== "object") return null;
  if (Array.isArray(node)) {
    for (const item of node) {
      const hit = findNode(item, predicate);
      if (hit) return hit;
    }
    return null;
  }
  if (predicate(node)) return node;
  if (node.props?.children) return findNode(node.props.children, predicate);
  return null;
}

// ---------------- Mocks ----------------
let appStateListeners = new Set();
let appStateCurrent = "active";
let openedUrls = [];
let alertCalls = [];
let canOpenHandler = async () => true;
let openUrlHandler = async (url) => {
  openedUrls.push(url);
};
let securityConfig = {
  isPasswordSet: true,
  isBiometricsEnabled: false,
  autoLockTimeoutMs: 0,
};

function emitAppState(next) {
  appStateCurrent = next;
  for (const cb of Array.from(appStateListeners)) cb(next);
}

const originalLoad = Module._load;
Module._load = function (request, parent, ...rest) {
  if (request === "react") return mockReact;
  if (request === "react/jsx-runtime" || request === "react/jsx-dev-runtime") return mockJsx;
  if (request === "react-native-safe-area-context") {
    return {
      useSafeAreaInsets: () => ({ top: 24, bottom: 16, left: 0, right: 0 }),
    };
  }
  if (request === "react-native") {
    return {
      Platform: { OS: "android" },
      StyleSheet: {
        create: (s) => s,
        absoluteFill: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
        hairlineWidth: 0.5,
      },
      Keyboard: { dismiss: () => {} },
      Modal: "Modal",
      Pressable: "Pressable",
      ScrollView: "ScrollView",
      View: "View",
      Text: "Text",
      Alert: {
        alert(title, message) {
          alertCalls.push({ title, message });
        },
      },
      AppState: {
        get currentState() {
          return appStateCurrent;
        },
        addEventListener(_event, cb) {
          appStateListeners.add(cb);
          return { remove: () => appStateListeners.delete(cb) };
        },
      },
      useWindowDimensions: () => ({ width: 390, height: 844 }),
    };
  }
  if (request === "lucide-react-native") {
    return new Proxy({}, { get: (_t, prop) => `Icon:${String(prop)}` });
  }
  if (request === "expo-linking") {
    return {
      canOpenURL: (url) => canOpenHandler(url),
      openURL: (url) => openUrlHandler(url),
    };
  }
  if (request === "expo-application") {
    return { nativeApplicationVersion: "1.8.0", nativeBuildVersion: "22" };
  }
  if (request === "expo-constants") {
    return { default: { expoConfig: { version: "1.8.0", android: { versionCode: 22 } } } };
  }
  if (request === "@/hooks/use-app-theme") {
    const foundations = originalLoad.call(
      this,
      path.join(SRC_ROOT, "constants/theme/foundations.ts"),
      parent,
      ...rest,
    );
    const theme = {
      mode: "light",
      colors: {
        primary: "#16A34A",
        success: "#16A34A",
        accent: "#2563EB",
        info: "#0284C7",
        warning: "#9A5B00",
        danger: "#DC2626",
        surface: "#FFFFFF",
        surfaceMuted: "#F4F6F5",
        border: "#E2E8F0",
        textPrimary: "#0F172A",
        textSecondary: "#475569",
        textMuted: "#64748B",
        onPrimary: "#FFFFFF",
        onDanger: "#FFFFFF",
        controlSecondary: "#F1F5F9",
        onControlSecondary: "#0F172A",
      },
      spacing: foundations.themeSpacing,
      borderRadius: foundations.themeBorderRadius,
      typography: foundations.themeTypography,
    };
    return {
      useAppTheme: () => theme,
      useThemeStyles: (factory) => factory(theme),
    };
  }
  if (request === "@/infrastructure/localization") {
    return {
      getEffectiveAppLocale: () => "en",
      translateForLocale: (_loc, key) => key,
      useLocalization: () => ({ locale: "en", t: (k) => k }),
    };
  }
  if (request === "./security-state.service" && parent?.filename?.includes("app-lock-lifecycle")) {
    return {
      getSecurityConfig: async () => securityConfig,
      registerBiometricPromptGuard: () => {},
      subscribeSecurityConfigChanged: () => () => {},
    };
  }
  if (request === "@/modules/security") {
    const lifecycleMod = originalLoad.call(
      this,
      path.join(SRC_ROOT, "modules/security/services/app-lock-lifecycle.service.ts"),
      parent,
      ...rest,
    );
    return { appLockLifecycle: lifecycleMod.appLockLifecycle };
  }
  return originalLoad.call(this, request, parent, ...rest);
};

const { appLockLifecycle } = require("@/modules/security");
const { sendFeedback } = require("@/utils/send-feedback");
const { DeveloperMessageModal } = require("../components/developer-message-modal");

beforeEach(async () => {
  resetHooks();
  openedUrls = [];
  alertCalls = [];
  appStateCurrent = "active";
  canOpenHandler = async () => true;
  openUrlHandler = async (url) => {
    openedUrls.push(url);
  };
  await appLockLifecycle.initialize();
  appLockLifecycle.resetSuspension();
  appLockLifecycle.unlock();
});

afterEach(() => {
  unmountModal();
  appLockLifecycle.resetSuspension();
});

test("DM-F03: rapid double-tap on Send Feedback coalesces into a single Linking.openURL call and re-enables after settling", async () => {
  let resolveLaunch;
  openUrlHandler = (url) =>
    new Promise((resolve) => {
      openedUrls.push(url);
      resolveLaunch = resolve;
    });

  const tree = renderModal(DeveloperMessageModal, {
    visible: true,
    onClose: () => {},
    isPro: false,
  });
  const feedbackBtn = findNode(
    tree,
    (n) =>
      n.$$type === "Pressable" &&
      n.props?.accessibilityLabel === "developerMessage.actionFeedback",
  );
  assert.ok(feedbackBtn, "Send Feedback button must exist");

  // Rapid 3x tap while launch is still pending
  feedbackBtn.props.onPress();
  feedbackBtn.props.onPress();
  feedbackBtn.props.onPress();
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(openedUrls.length, 1, "rapid taps must launch only 1 external mail intent");

  // Finish first launch -> subsequent deliberate tap works again
  resolveLaunch();
  await new Promise((r) => setTimeout(r, 10));
  openUrlHandler = async (url) => {
    openedUrls.push(url);
  };
  feedbackBtn.props.onPress();
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(openedUrls.length, 2, "subsequent tap after settling must succeed");
});

test("DM-F03: Send Feedback suspends App Lock during OS chooser / inactive -> active transition and preserves lock on genuine background", async () => {
  let resolveLaunch;
  openUrlHandler = (url) =>
    new Promise((resolve) => {
      openedUrls.push(url);
      resolveLaunch = resolve;
    });

  const tree = renderModal(DeveloperMessageModal, {
    visible: true,
    onClose: () => {},
    isPro: false,
  });
  const feedbackBtn = findNode(
    tree,
    (n) =>
      n.$$type === "Pressable" &&
      n.props?.accessibilityLabel === "developerMessage.actionFeedback",
  );

  assert.equal(appLockLifecycle.getIsLocked(), false);
  feedbackBtn.props.onPress();
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(
    appLockLifecycle.isSuspended(),
    true,
    "App Lock must be suspended while feedback launch is active",
  );

  // Android chooser / dialog transition: active -> inactive -> active must NOT lock!
  emitAppState("inactive");
  emitAppState("active");
  assert.equal(
    appLockLifecycle.getIsLocked(),
    false,
    "transient inactive -> active during chooser/launch must not lock the app",
  );

  // Resolve launch -> 2.5s post-suspension grace still protects immediate inactive -> active
  resolveLaunch();
  await new Promise((r) => setTimeout(r, 10));
  emitAppState("inactive");
  emitAppState("active");
  assert.equal(
    appLockLifecycle.getIsLocked(),
    false,
    "immediate post-launch inactive -> active within grace window must not lock",
  );

  // Genuine external-app background transition after launch settles still honors autoLockTimeoutMs === 0
  emitAppState("background");
  assert.equal(
    appLockLifecycle.getIsLocked(),
    true,
    "genuine backgrounding into an external app must still enforce immediate App Lock",
  );
});

test("DM-F03: Send Feedback is a no-op when App Lock is locked and coalesces fallback Alert.alert on double-tap", async () => {
  canOpenHandler = async () => false;

  const tree = renderModal(DeveloperMessageModal, {
    visible: true,
    onClose: () => {},
    isPro: false,
  });
  const feedbackBtn = findNode(
    tree,
    (n) =>
      n.$$type === "Pressable" &&
      n.props?.accessibilityLabel === "developerMessage.actionFeedback",
  );

  // Locked state -> no-op
  appLockLifecycle.lock();
  feedbackBtn.props.onPress();
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(openedUrls.length, 0);
  assert.equal(alertCalls.length, 0);

  // Unlocked, no mail handler -> double-tap shows exactly 1 fallback alert
  appLockLifecycle.unlock();
  let releaseCheck;
  canOpenHandler = () =>
    new Promise((resolve) => {
      releaseCheck = () => resolve(false);
    });
  const p1 = sendFeedback({ subject: "Test" });
  const p2 = sendFeedback({ subject: "Test" });
  assert.strictEqual(p1, p2, "concurrent sendFeedback calls must coalesce to the same promise");
  await new Promise((r) => setTimeout(r, 5));
  releaseCheck();
  await new Promise((r) => setTimeout(r, 5));
  releaseCheck();
  await new Promise((r) => setTimeout(r, 5));
  releaseCheck();
  await p1;
  assert.equal(alertCalls.length, 1, "concurrent failed launches must display only 1 fallback alert");
});
