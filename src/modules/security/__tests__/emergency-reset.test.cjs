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

// Controllable native/infrastructure test state
const secureStorageMock = new Map();
const failDeleteKeys = new Set();
let deleteDelayMs = 0;
let eventLog = [];
let replacementSnapshots = [];
let shouldFailDbWipe = false;
let dbWipeCalls = 0;
let replacementAnnouncements = 0;
let keyboardDismissCalls = 0;
let activeReact = null;

function createDeferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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

const jsxRuntime = {
  jsx(type, props) {
    return { type, props: props || {} };
  },
  jsxs(type, props) {
    return { type, props: props || {} };
  },
  Fragment: "Fragment",
};

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

Module._load = function (request, parent, ...rest) {
  if (request === "react") return reactProxy;
  if (request === "react/jsx-runtime") return jsxRuntime;
  if (request === "react-native") {
    return {
      Platform: { OS: "android" },
      AppState: {
        addEventListener: () => ({ remove: () => {} }),
      },
      Keyboard: {
        dismiss: () => {
          keyboardDismissCalls += 1;
        },
      },
      StyleSheet: {
        create: (s) => s,
        absoluteFill: {},
      },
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
      borderRadius: { medium: 8, large: 12, round: 999 },
      typography: {
        fontSize: { xs: 12, sm: 14, base: 16, lg: 18 },
        fontWeight: { semibold: "600", bold: "700" },
        lineHeight: { xs: 16, sm: 20 },
      },
      shadows: { modal: {} },
    };
    return {
      useAppTheme: () => theme,
      useThemeStyles: (factory) => factory(theme),
    };
  }
  if (request === "@/infrastructure/localization") {
    return {
      useLocalization: () => ({
        t: (key) => key,
      }),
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
        if (deleteDelayMs > 0) await sleep(deleteDelayMs);
        if (failDeleteKeys.has(key)) {
          throw new Error(`Simulated Keystore delete failure for ${key}`);
        }
        eventLog.push(`delete:${key}`);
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
      authenticateAsync: async () => ({ success: true }),
      AuthenticationType: { FINGERPRINT: 1, FACIAL_RECOGNITION: 2, IRIS: 3 },
    };
  }
  if (request === "expo-sqlite") {
    return { openDatabaseAsync: async () => ({ closeAsync: async () => {} }) };
  }
  if (request === "drizzle-orm/expo-sqlite") {
    return { drizzle: () => ({}) };
  }
  if (request.endsWith("drizzle/migrations")) {
    return { default: {} };
  }
  if (request === "@/infrastructure/database/schema") {
    return {};
  }
  if (request === "@/infrastructure/database") {
    return {
      announceDatabaseReplacement: () => {
        replacementAnnouncements += 1;
        eventLog.push("announceDatabaseReplacement");
        replacementSnapshots.push({
          passwordHashPresent: secureStorageMock.has("kaizen_security_password_hash"),
          isLocked: appLockLifecycle.getIsLocked(),
        });
      },
      db: {
        transaction: (fn) => fn({}),
      },
      runSafeMigrations: async () => {},
      setDatabaseReplacing: () => {},
      sqliteDatabase: {
        getFirstSync: () => ({ foreign_keys: 1 }),
        execSync: () => {},
      },
      withDatabaseSnapshotLock: async (fn) => fn(),
    };
  }
  if (request === "@/infrastructure/sync") {
    return {
      cancelDebouncedQuickSync: () => {},
      withQuickSyncReplacement: async (fn) => fn(),
      clearQuickSyncRemoteTracking: () => {},
    };
  }
  if (request === "../repositories/reset-data.repository") {
    return {
      deleteAllUserData: () => {
        dbWipeCalls += 1;
        eventLog.push("deleteAllUserData");
        if (shouldFailDbWipe) {
          throw new Error("Simulated SQLite disk I/O error");
        }
      },
    };
  }
  if (request === "./experience-preferences.service") {
    return { invalidateExperiencePreferencesCache: () => {} };
  }
  if (request === "@/modules/google-drive-backup") {
    return { resetGoogleDriveConnectionForAppReset: async () => {} };
  }
  if (request === "@/modules/local-backup") {
    return { clearLocalBackupStorage: () => {} };
  }
  if (request === "@/modules/notes") {
    return {
      clearNoteAttachmentStorage: () => {},
      invalidateNoteWorkspaceWrites: () => {},
    };
  }
  if (request === "@/modules/transactions") {
    return { clearTransactionAttachmentStorage: () => {} };
  }
  if (request === "@/modules/settings") {
    // Route public barrel to actual production reset-app-data.service.ts
    return originalLoad.call(
      this,
      path.join(root, "modules/settings/services/reset-app-data.service.ts"),
      parent,
      ...rest,
    );
  }
  if (request === "@/modules/security") {
    return {
      clearAllSecurityCredentials: originalLoad.call(
        this,
        path.join(root, "modules/security/services/security-state.service.ts"),
        parent,
        ...rest,
      ).clearAllSecurityCredentials,
      appLockLifecycle: originalLoad.call(
        this,
        path.join(root, "modules/security/services/app-lock-lifecycle.service.ts"),
        parent,
        ...rest,
      ).appLockLifecycle,
    };
  }
  return originalLoad.call(this, request, parent, ...rest);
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

const {
  getSecurityConfig,
  setPassword,
  verifyCurrentPassword,
} = require("../services/security-state.service");
const { appLockLifecycle } = require("../services/app-lock-lifecycle.service");
const { performEmergencyReset } = require("../services/emergency-reset.service");
const { resetAppData } = require("@/modules/settings");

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

function renderForgotPasswordModal({ performEmergencyResetImpl, onClose, onUnlockSuccess }) {
  const filename = path.resolve(__dirname, "../components/forgot-password-modal.tsx");
  const localRequire = Module.createRequire(filename);
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      jsx: ts.JsxEmit.ReactJSX,
    },
    fileName: filename,
  }).outputText;

  let states = [];
  let refs = [];
  let effectCleanups = [];
  let mounted = false;
  let unmounted = false;
  let postUnmountStateWrites = 0;
  let stateIdx = 0;
  let refIdx = 0;
  let lastTree = null;

  const reactShim = {
    useState(initial) {
      const i = stateIdx++;
      if (!mounted) {
        states[i] = typeof initial === "function" ? initial() : initial;
      }
      const setState = (next) => {
        if (unmounted) {
          postUnmountStateWrites += 1;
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
      const i = refIdx++;
      if (!mounted) refs[i] = { current: initial };
      return refs[i];
    },
    useEffect(fn) {
      if (!mounted) {
        const cleanup = fn();
        if (typeof cleanup === "function") effectCleanups.push(cleanup);
      }
    },
  };

  require("node:vm").runInNewContext(code, {
    exports,
    console,
    require: (name) => {
      if (name === "../services/emergency-reset.service") {
        return { performEmergencyReset: performEmergencyResetImpl };
      }
      return localRequire(name);
    },
  });

  function render() {
    stateIdx = 0;
    refIdx = 0;
    activeReact = reactShim;
    const outer = exports.ForgotPasswordModal({
      visible: true,
      canUseBiometrics: false,
      biometricLabel: "Fingerprint",
      onClose,
      onUnlockSuccess,
    });
    lastTree = typeof outer?.type === "function" ? outer.type(outer.props) : outer;
    mounted = true;
    return lastTree;
  }

  render();

  return {
    get tree() {
      return lastTree;
    },
    get postUnmountStateWrites() {
      return postUnmountStateWrites;
    },
    unmount() {
      unmounted = true;
      effectCleanups.splice(0).forEach((cleanup) => cleanup());
    },
  };
}

beforeEach(() => {
  secureStorageMock.clear();
  failDeleteKeys.clear();
  deleteDelayMs = 0;
  eventLog = [];
  replacementSnapshots = [];
  shouldFailDbWipe = false;
  dbWipeCalls = 0;
  replacementAnnouncements = 0;
  keyboardDismissCalls = 0;
  appLockLifecycle.unlock();
});

afterEach(() => {
  secureStorageMock.clear();
  failDeleteKeys.clear();
  deleteDelayMs = 0;
});

test("SEC-F02: clears credentials and unlocks BEFORE announceDatabaseReplacement even when SecureStore delete is delayed", async () => {
  await setPassword("forgottenPass123");
  await appLockLifecycle.initialize();
  appLockLifecycle.lock();
  assert.equal(appLockLifecycle.getIsLocked(), true);

  // Simulate realistic 20ms native Android Keystore / iOS Keychain delete latency
  deleteDelayMs = 20;
  const result = await performEmergencyReset();
  assert.equal(result.success, true);

  // Wait for setTimeout(..., 0) replacement announcement
  await sleep(10);

  assert.equal(replacementAnnouncements, 1);
  assert.equal(replacementSnapshots.length, 1);
  assert.equal(
    replacementSnapshots[0].passwordHashPresent,
    false,
    "PASSWORD_HASH must already be deleted before DatabaseProvider remounts AppLockGate",
  );
  assert.equal(
    replacementSnapshots[0].isLocked,
    false,
    "appLockLifecycle must already be unlocked before DatabaseProvider remounts AppLockGate",
  );

  // Verify strict causal order: DB wipe -> PASSWORD_HASH delete -> announceDatabaseReplacement
  const wipeIdx = eventLog.indexOf("deleteAllUserData");
  const deleteHashIdx = eventLog.indexOf("delete:kaizen_security_password_hash");
  const announceIdx = eventLog.indexOf("announceDatabaseReplacement");
  assert.ok(wipeIdx >= 0 && deleteHashIdx > wipeIdx && announceIdx > deleteHashIdx, `Unexpected order: ${eventLog.join(" -> ")}`);
  assert.equal((await getSecurityConfig()).isPasswordSet, false);
});

test("SEC-F02: failed DB wipe aborts before clearing credentials or unlocking intact financial data", async () => {
  await setPassword("keepProtected123");
  await appLockLifecycle.initialize();
  appLockLifecycle.lock();

  shouldFailDbWipe = true;
  const result = await performEmergencyReset();
  await sleep(10);

  assert.equal(result.success, false);
  assert.equal(result.errorCode, "reset_failed");
  assert.equal(replacementAnnouncements, 0);
  assert.equal(appLockLifecycle.getIsLocked(), true);
  assert.equal((await getSecurityConfig()).isPasswordSet, true);
  assert.equal((await verifyCurrentPassword("keepProtected123")).success, true);
});

test("SEC-F02: SecureStore delete failure suppresses premature replacement and allows clean retry", async () => {
  await setPassword("retryablePass123");
  await appLockLifecycle.initialize();
  appLockLifecycle.lock();

  failDeleteKeys.add("kaizen_security_password_hash");
  const firstResult = await performEmergencyReset();
  await sleep(10);

  assert.equal(firstResult.success, false);
  assert.equal(firstResult.errorCode, "storage_error");
  assert.equal(replacementAnnouncements, 0, "Must not remount/unmount modal before credentials clear");
  assert.equal(appLockLifecycle.getIsLocked(), true);

  // Storage recovers -> retry succeeds and announces replacement cleanly
  failDeleteKeys.clear();
  const retryResult = await performEmergencyReset();
  await sleep(10);

  assert.equal(retryResult.success, true);
  assert.equal(replacementAnnouncements, 1);
  assert.equal(replacementSnapshots[0].passwordHashPresent, false);
  assert.equal(replacementSnapshots[0].isLocked, false);
});

test("SEC-F02: concurrent performEmergencyReset calls deduplicate to a single reset", async () => {
  await setPassword("dedupePass123");
  deleteDelayMs = 15;

  const p1 = performEmergencyReset();
  const p2 = performEmergencyReset();
  assert.equal(p1, p2);

  const [r1, r2] = await Promise.all([p1, p2]);
  await sleep(10);

  assert.equal(r1.success, true);
  assert.equal(r2.success, true);
  assert.equal(dbWipeCalls, 1);
  assert.equal(replacementAnnouncements, 1);
});

test("SEC-F02: ForgotPasswordModal blocks dismissal/double-submit while busy, suppresses post-unmount writes, and surfaces localized storage errors", async () => {
  const gate = createDeferred();
  let performCalls = 0;
  let closeCalls = 0;
  let unlockCalls = 0;

  const harness = renderForgotPasswordModal({
    performEmergencyResetImpl: () => {
      performCalls += 1;
      return gate.promise;
    },
    onClose: () => {
      closeCalls += 1;
    },
    onUnlockSuccess: () => {
      unlockCalls += 1;
    },
  });

  // Navigate to confirm_reset stage and type RESET
  const openResetBtn = findNodes(
    harness.tree,
    (n) => n.type === "Pressable" && n.props?.accessibilityLabel === "security.emergencyResetButton",
  )[0];
  assert.ok(openResetBtn);
  openResetBtn.props.onPress();

  const confirmInput = findNodes(
    harness.tree,
    (n) => n.type === "TextInput" && n.props?.placeholder === "RESET",
  )[0];
  assert.ok(confirmInput);
  confirmInput.props.onChangeText("RESET");

  const confirmBtn = findNodes(
    harness.tree,
    (n) => n.type === "Pressable" && n.props?.accessibilityLabel === "security.emergencyResetAction",
  )[0];
  assert.ok(confirmBtn);

  // Trigger reset and immediately fire a duplicate tap before promise settles
  const runPromise = confirmBtn.props.onPress();
  confirmBtn.props.onPress();
  assert.equal(performCalls, 1, "Synchronous in-flight guard blocks double-tap");
  assert.ok(keyboardDismissCalls >= 1);

  // While busy, Modal onRequestClose, scrim, header X, and header Back must all be blocked
  const modalNode = findNodes(harness.tree, (n) => n.type === "Modal")[0];
  const closePressables = findNodes(
    harness.tree,
    (n) => n.type === "Pressable" && n.props?.accessibilityLabel === "common.close",
  );
  const backBtn = findNodes(
    harness.tree,
    (n) => n.type === "Pressable" && n.props?.accessibilityLabel === "common.goBack",
  )[0];

  modalNode.props.onRequestClose();
  for (const p of closePressables) {
    assert.equal(p.props.disabled, true);
    p.props.onPress();
  }
  assert.equal(backBtn.props.disabled, true);
  backBtn.props.onPress();
  assert.equal(closeCalls, 0, "Modal must not dismiss while emergency reset is busy");

  // Unmount mid-reset and resolve -> zero post-unmount state writes or stale callbacks
  harness.unmount();
  gate.resolve({ success: true });
  await runPromise;

  assert.equal(harness.postUnmountStateWrites, 0);
  assert.equal(unlockCalls, 0);
  assert.equal(closeCalls, 0);

  // Separate mount: storage_error surfaces localized key and re-enables dismissal
  let closeCalls2 = 0;
  const errHarness = renderForgotPasswordModal({
    performEmergencyResetImpl: async () => ({
      success: false,
      errorCode: "storage_error",
      error: "raw english",
    }),
    onClose: () => {
      closeCalls2 += 1;
    },
    onUnlockSuccess: () => {},
  });

  findNodes(
    errHarness.tree,
    (n) => n.type === "Pressable" && n.props?.accessibilityLabel === "security.emergencyResetButton",
  )[0].props.onPress();
  findNodes(
    errHarness.tree,
    (n) => n.type === "TextInput" && n.props?.placeholder === "RESET",
  )[0].props.onChangeText("RESET");
  await findNodes(
    errHarness.tree,
    (n) => n.type === "Pressable" && n.props?.accessibilityLabel === "security.emergencyResetAction",
  )[0].props.onPress();

  const errorTexts = findNodes(
    errHarness.tree,
    (n) => n.type === "Text" && n.props?.children === "security.secureStorageError",
  );
  assert.equal(errorTexts.length, 1, "Must render localized security.secureStorageError");

  // Now that busy is false again, closing works normally
  findNodes(errHarness.tree, (n) => n.type === "Modal")[0].props.onRequestClose();
  assert.equal(closeCalls2, 1);
  errHarness.unmount();
});

test("Q-SEC01: normal Settings resetAppData() clears App Lock credentials and unlocks BEFORE announceDatabaseReplacement", async () => {
  await setPassword("normalResetPass123");
  await appLockLifecycle.initialize();
  appLockLifecycle.unlock();
  assert.equal((await getSecurityConfig()).isPasswordSet, true);

  deleteDelayMs = 15;
  await resetAppData();
  await sleep(10);

  assert.equal(replacementAnnouncements, 1);
  assert.equal(replacementSnapshots.length, 1);
  assert.equal(
    replacementSnapshots[0].passwordHashPresent,
    false,
    "Normal Settings reset must clear PASSWORD_HASH before DatabaseProvider remounts",
  );
  assert.equal(
    replacementSnapshots[0].isLocked,
    false,
    "Normal Settings reset must leave appLockLifecycle unlocked before remount",
  );
  assert.equal((await getSecurityConfig()).isPasswordSet, false);

  // Verify best-effort safety: if SecureStore delete throws during normal Settings reset
  // after SQLite wipe succeeded, resetAppData still announces replacement cleanly.
  secureStorageMock.clear();
  eventLog = [];
  replacementSnapshots = [];
  replacementAnnouncements = 0;
  await setPassword("failStoreReset123");
  failDeleteKeys.add("kaizen_security_password_hash");
  await resetAppData();
  await sleep(10);
  assert.equal(
    replacementAnnouncements,
    1,
    "Normal Settings reset must still announce DB replacement even if SecureStore cleanup warns",
  );
});
