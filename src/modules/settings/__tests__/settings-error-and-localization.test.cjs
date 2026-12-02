const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

global.__DEV__ = true;

const root = path.resolve(__dirname, "../../..");
let activeReact = null;
let currentLang = "en";
let keyboardDismissCalls = 0;

const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

const createMock = () => {
  const fn = () => createMock();
  return new Proxy(fn, {
    get: (_target, property) => {
      if (property === Symbol.toPrimitive) return () => "";
      if (property === "create") return (value) => value || {};
      return createMock();
    },
  });
};

const reactProxy = new Proxy(
  {
    __esModule: true,
    memo: (component) => component,
    createElement(type, props, ...children) {
      return { $$typeof: "test.element", type, props: { ...props, children } };
    },
  },
  {
    get(target, prop) {
      if (prop === "default") return reactProxy;
      if (prop in target) return target[prop];
      if (!activeReact) {
        throw new Error(`React hook ${String(prop)} called outside harness`);
      }
      return activeReact[prop];
    },
  },
);

function createComponentHarness(Component, initialProps) {
  let states = [];
  let refs = [];
  let mounted = false;
  let props = initialProps;
  let stateIndex = 0;
  let refIndex = 0;
  let tree = null;

  const reactShim = {
    useState(initial) {
      const idx = stateIndex++;
      if (!mounted) {
        states[idx] = typeof initial === "function" ? initial() : initial;
      }
      const setState = (next) => {
        const prev = states[idx];
        const value = typeof next === "function" ? next(prev) : next;
        if (!Object.is(prev, value)) {
          states[idx] = value;
          render();
        }
      };
      return [states[idx], setState];
    },
    useRef(initial) {
      const idx = refIndex++;
      if (!mounted) {
        refs[idx] = { current: initial };
      }
      return refs[idx];
    },
    useCallback(fn) {
      return fn;
    },
    useEffect(fn) {
      if (!mounted) {
        fn();
      }
    },
  };

  function render(nextProps) {
    if (nextProps) props = nextProps;
    stateIndex = 0;
    refIndex = 0;
    activeReact = reactShim;
    tree = Component(props);
    mounted = true;
    return tree;
  }

  render();

  return {
    get tree() {
      return tree;
    },
    rerender(nextProps) {
      return render(nextProps);
    },
  };
}

function findElements(node, predicate, acc = []) {
  if (!node || typeof node !== "object") return acc;
  if (Array.isArray(node)) {
    for (const item of node) findElements(item, predicate, acc);
    return acc;
  }
  if (predicate(node)) acc.push(node);
  if (node.props?.children !== undefined) {
    findElements(node.props.children, predicate, acc);
  }
  return acc;
}

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

let translationsByLang = null;

function translate(key, params) {
  const dict = translationsByLang[currentLang];
  let value = key.split(".").reduce((obj, part) => obj?.[part], dict);
  if (typeof value !== "string") return key;
  if (params) {
    for (const [paramKey, paramValue] of Object.entries(params)) {
      value = value.replaceAll(`%{${paramKey}}`, String(paramValue));
    }
  }
  return value;
}

Module._load = function (request, parent, ...rest) {
  if (request === "react") {
    return reactProxy;
  }
  if (request === "react/jsx-runtime") {
    return {
      jsx: (type, props) => ({ $$typeof: "test.element", type, props }),
      jsxs: (type, props) => ({ $$typeof: "test.element", type, props }),
      Fragment: "Fragment",
    };
  }
  if (request === "react-native") {
    return {
      ActivityIndicator: "ActivityIndicator",
      Keyboard: {
        dismiss: () => {
          keyboardDismissCalls += 1;
        },
      },
      Modal: "Modal",
      Pressable: "Pressable",
      ScrollView: "ScrollView",
      StyleSheet: {
        create: (obj) => obj,
        absoluteFill: {},
        hairlineWidth: 1,
      },
      Text: "Text",
      TextInput: "TextInput",
      View: "View",
      useWindowDimensions: () => ({ width: 390, height: 844 }),
    };
  }
  if (request === "react-native-keyboard-controller") {
    return { KeyboardAvoidingView: "KeyboardAvoidingView" };
  }
  if (request === "@/components/app-button") {
    return { AppButton: "AppButton" };
  }
  if (request === "@/constants/layout") {
    return { isTabletOrDesktop: () => false };
  }
  if (request === "@/hooks/use-app-theme") {
    return {
      useAppTheme: () => ({
        colors: {
          primary: "#111",
          danger: "#d00",
          onPrimary: "#fff",
          textPrimary: "#000",
          textSecondary: "#444",
          textMuted: "#777",
          surface: "#fff",
          surfaceMuted: "#f5f5f5",
          background: "#fff",
          border: "#ddd",
          borderStrong: "#bbb",
          overlay: "rgba(0,0,0,0.5)",
          focusRing: "#111",
          controlSecondary: "#eee",
        },
        spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 20 },
        borderRadius: { medium: 8, large: 12, round: 999 },
        typography: {
          fontSize: { xs: 12, sm: 14, base: 15, md: 16, lg: 18, xl: 20 },
          lineHeight: { xs: 16, sm: 20 },
          fontWeight: { bold: "700" },
        },
        shadows: { card: {}, modal: {} },
      }),
      useThemeStyles: (factory) =>
        factory({
          colors: {
            primary: "#111",
            danger: "#d00",
            onPrimary: "#fff",
            textPrimary: "#000",
            textSecondary: "#444",
            textMuted: "#777",
            surface: "#fff",
            surfaceMuted: "#f5f5f5",
            background: "#fff",
            border: "#ddd",
            borderStrong: "#bbb",
            overlay: "rgba(0,0,0,0.5)",
            focusRing: "#111",
            controlSecondary: "#eee",
          },
          spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 20 },
          borderRadius: { medium: 8, large: 12, round: 999 },
          typography: {
            fontSize: { xs: 12, sm: 14, base: 15, md: 16, lg: 18, xl: 20 },
            lineHeight: { xs: 16, sm: 20 },
            fontWeight: { bold: "700" },
          },
          shadows: { card: {}, modal: {} },
        }),
    };
  }
  if (request === "@/infrastructure/localization") {
    return {
      useLocalization: () => ({ t: translate }),
    };
  }
  if (request === "lucide-react-native") {
    return createMock();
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

translationsByLang = {
  en: require("@/infrastructure/localization/translations/en").en,
  fil: require("@/infrastructure/localization/translations/fil").fil,
  es: require("@/infrastructure/localization/translations/es").es,
};

const {
  EditNicknameModal,
} = require("@/modules/settings/components/edit-nickname-modal");
const {
  ResetDataModal,
} = require("@/modules/settings/components/reset-data-modal");
const {
  ThemePresetCard,
} = require("@/modules/settings/components/theme-preset-card");

beforeEach(() => {
  currentLang = "en";
  keyboardDismissCalls = 0;
});

test("SET-F08: all literal Settings translation keys including new recovery/accessibility keys exist in en, fil, and es", () => {
  const keys = new Set();
  function scan(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory() && entry.name !== "__tests__") {
        scan(fullPath);
      } else if (entry.isFile() && /\.tsx?$/.test(entry.name)) {
        const sf = ts.createSourceFile(
          fullPath,
          fs.readFileSync(fullPath, "utf8"),
          ts.ScriptTarget.Latest,
          true,
        );
        function visit(node) {
          if (
            ts.isCallExpression(node) &&
            node.expression.getText(sf) === "t" &&
            node.arguments[0] &&
            ts.isStringLiteral(node.arguments[0])
          ) {
            keys.add(node.arguments[0].text);
          }
          ts.forEachChild(node, visit);
        }
        visit(sf);
      }
    }
  }
  scan(path.join(root, "modules/settings"));

  for (const requiredKey of [
    "settings.nicknameDismissAccessibility",
    "settings.nicknameSaveError",
    "settings.preferenceSaveError",
    "resetData.resetFailed",
    "themePicker.presetCardAccessibility",
  ]) {
    assert.ok(keys.has(requiredKey), `Expected ${requiredKey} to be used in settings`);
  }

  for (const lang of ["en", "fil", "es"]) {
    const dict = translationsByLang[lang];
    const missing = [...keys].filter((key) => {
      const val = key.split(".").reduce((acc, part) => acc?.[part], dict);
      return typeof val !== "string" || val.trim().length === 0;
    });
    assert.deepEqual(missing, [], `Missing keys in ${lang}: ${missing.join(", ")}`);

    const cardLabelTemplate = dict.themePicker.presetCardAccessibility;
    assert.ok(cardLabelTemplate.includes("%{name}"));
    assert.ok(cardLabelTemplate.includes("%{mode}"));
  }
});

test("SET-F08: EditNicknameModal retains draft and shows localized inline alert on failure, then retries cleanly across all languages", () => {
  for (const lang of ["en", "fil", "es"]) {
    currentLang = lang;
    keyboardDismissCalls = 0;

    let shouldFail = true;
    let savedValues = [];
    let cancelCalls = 0;

    const harness = createComponentHarness(EditNicknameModal, {
      currentNickname: "OldName",
      visible: true,
      onCancel: () => {
        cancelCalls += 1;
      },
      onSave: (name) => {
        if (shouldFail) throw new Error("SQLITE_BUSY");
        savedValues.push(name);
      },
    });

    // Backdrop dismiss label is localized
    const backdrop = findElements(
      harness.tree,
      (el) => el.type === "Pressable" && el.props?.accessibilityRole === "button",
    )[0];
    assert.equal(
      backdrop.props.accessibilityLabel,
      translate("settings.nicknameDismissAccessibility"),
    );

    // Edit draft text
    const input = findElements(harness.tree, (el) => el.type === "TextInput")[0];
    input.props.onChangeText("  Alex  ");

    // Save fails -> modal stays open, draft retained, localized alert shown, no false completion
    const saveButton = findElements(
      harness.tree,
      (el) => el.type === "AppButton" && el.props?.variant === "primary",
    )[0];
    saveButton.props.onPress();

    assert.equal(cancelCalls, 0);
    assert.deepEqual(savedValues, []);
    const updatedInput = findElements(
      harness.tree,
      (el) => el.type === "TextInput",
    )[0];
    assert.equal(updatedInput.props.value, "  Alex  ");

    const alert = findElements(
      harness.tree,
      (el) => el.type === "Text" && el.props?.accessibilityRole === "alert",
    )[0];
    assert.ok(alert, `Expected inline error alert in ${lang}`);
    assert.equal(alert.props.children, translate("settings.nicknameSaveError"));
    assert.ok(!String(alert.props.children).includes("SQLITE_BUSY"));

    // Retry succeeds -> saves trimmed draft, dismisses keyboard, clears error, and closes
    shouldFail = false;
    const retrySaveButton = findElements(
      harness.tree,
      (el) => el.type === "AppButton" && el.props?.variant === "primary",
    )[0];
    retrySaveButton.props.onPress();

    assert.deepEqual(savedValues, ["Alex"]);
    assert.equal(cancelCalls, 1);
    assert.equal(keyboardDismissCalls, 1);
    const alertsAfterSuccess = findElements(
      harness.tree,
      (el) => el.type === "Text" && el.props?.accessibilityRole === "alert",
    );
    assert.equal(alertsAfterSuccess.length, 0);
  }
});

test("SET-F08: ResetDataModal renders safe localized error copy instead of raw diagnostic text in all languages", () => {
  for (const lang of ["en", "fil", "es"]) {
    currentLang = lang;
    const harness = createComponentHarness(ResetDataModal, {
      error: "resetData.resetFailed",
      pending: false,
      visible: true,
      onCancel: () => {},
      onConfirm: () => {},
    });

    const alert = findElements(
      harness.tree,
      (el) => el.type === "Text" && el.props?.accessibilityRole === "alert",
    )[0];
    assert.ok(alert);
    assert.equal(alert.props.children, translate("resetData.resetFailed"));
    if (lang !== "en") {
      assert.notEqual(
        alert.props.children,
        translationsByLang.en.resetData.resetFailed,
      );
    }
  }
});

test("SET-F08: ThemePresetCard formats localized accessibility label without hardcoded English grammar", () => {
  const samplePreset = {
    id: "ocean",
    name: "Ocean",
    mode: "dark",
    description: "Deep navy dark theme",
    colors: {
      background: "#000",
      surface: "#111",
      primary: "#0af",
      accent: "#0fa",
      border: "#222",
      borderStrong: "#333",
      textPrimary: "#fff",
      textSecondary: "#ccc",
      textMuted: "#888",
      onPrimary: "#fff",
      controlSecondary: "#222",
      danger: "#f00",
      focusRing: "#0af",
    },
  };

  for (const lang of ["en", "fil", "es"]) {
    currentLang = lang;
    const harness = createComponentHarness(ThemePresetCard, {
      preset: samplePreset,
      selected: false,
      onPress: () => {},
    });

    const card = harness.tree;
    assert.equal(
      card.props.accessibilityLabel,
      translate("themePicker.presetCardAccessibility", {
        name: "Ocean",
        mode: translate("themePicker.modeDark"),
      }),
    );
    if (lang !== "en") {
      assert.ok(!card.props.accessibilityLabel.includes("dark theme"));
      assert.ok(!card.props.accessibilityLabel.includes("Deep navy"));
    }
  }
});
