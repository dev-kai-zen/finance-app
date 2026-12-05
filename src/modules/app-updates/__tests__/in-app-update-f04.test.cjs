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
let hookCalls = 0;
let keyboardDismissCalls = 0;
let mockInsetsTop = 36;
let mockInsetsLeft = 0;
let mockInsetsRight = 0;
let mockTopSafeAreaApplied = true;
let currentLocale = "en";

const theme = {
  colors: {
    surface: "#FFFFFF",
    primary: "#10B981",
    onPrimary: "#FFFFFF",
    textPrimary: "#111827",
    textSecondary: "#6B7280",
  },
  spacing: { xs: 4, sm: 8, md: 16, lg: 20, xl: 24 },
  borderRadius: { medium: 8, large: 12, round: 9999 },
  typography: {
    fontSize: { xs: 12, sm: 14, md: 16 },
    fontWeight: { medium: "500", bold: "700" },
  },
};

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

const localeTables = {
  en: {
    appUpdates: require("@/infrastructure/localization/translations/locales/en/app-info").appUpdates,
    common: require("@/infrastructure/localization/translations/locales/en/common").common,
  },
  fil: {
    appUpdates: require("@/infrastructure/localization/translations/locales/fil/app-info").appUpdates,
    common: require("@/infrastructure/localization/translations/locales/fil/common").common,
  },
  es: {
    appUpdates: require("@/infrastructure/localization/translations/locales/es/app-info").appUpdates,
    common: require("@/infrastructure/localization/translations/locales/es/common").common,
  },
};

Module._load = function (request, parent, ...rest) {
  if (request === "react") return reactProxy;
  if (request === "react/jsx-runtime") return jsxRuntime;
  if (request === "react-native") {
    return {
      Keyboard: {
        dismiss() {
          keyboardDismissCalls += 1;
        },
      },
      Pressable: "Pressable",
      StyleSheet: { create: (s) => s },
      Text: "Text",
      View: "View",
    };
  }
  if (request === "react-native-safe-area-context") {
    return {
      useSafeAreaInsets: () => {
        hookCalls += 1;
        return {
          top: mockInsetsTop,
          bottom: 0,
          left: mockInsetsLeft,
          right: mockInsetsRight,
        };
      },
    };
  }
  if (request === "lucide-react-native") {
    return new Proxy({}, { get: (_o, k) => String(k) });
  }
  if (request === "@/components/route-aware-safe-area-boundary") {
    return {
      useIsTopSafeAreaApplied: () => {
        hookCalls += 1;
        return mockTopSafeAreaApplied;
      },
    };
  }
  if (request === "@/hooks/use-app-theme") {
    return {
      useAppTheme: () => {
        hookCalls += 1;
        return theme;
      },
      useThemeStyles: (fn) => {
        hookCalls += 1;
        return fn(theme);
      },
    };
  }
  if (request === "@/infrastructure/localization") {
    return {
      useLocalization: () => {
        hookCalls += 1;
        return {
          locale: currentLocale,
          t: (key) => {
            const [ns, leaf] = key.split(".");
            return localeTables[currentLocale]?.[ns]?.[leaf] ?? key;
          },
        };
      },
    };
  }
  return originalLoad.call(this, request, parent, ...rest);
};

const {
  InAppUpdateBanner,
} = require("@/modules/app-updates/components/in-app-update-banner");

function createRenderer(renderFn) {
  const states = [];
  const refs = [];
  const callbacks = [];
  let sC = 0;
  let rC = 0;
  let cC = 0;

  const reactImpl = {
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
      const changed =
        !prev ||
        !deps ||
        !prev.deps ||
        deps.length !== prev.deps.length ||
        deps.some((d, k) => !Object.is(d, prev.deps[k]));
      if (changed) {
        callbacks[i] = { fn, deps };
      }
      return callbacks[i].fn;
    },
  };

  function expand(node) {
    if (!node || typeof node !== "object") return node;
    if (typeof node.type === "function") {
      return expand(node.type(node.props));
    }
    const ch = node.props?.children;
    if (Array.isArray(ch)) {
      return { ...node, props: { ...node.props, children: ch.map(expand) } };
    }
    if (ch && typeof ch === "object") {
      return { ...node, props: { ...node.props, children: expand(ch) } };
    }
    return node;
  }

  return {
    render() {
      sC = 0;
      rC = 0;
      cC = 0;
      activeReact = reactImpl;
      try {
        return expand(renderFn());
      } finally {
        activeReact = null;
      }
    },
  };
}

function allNodes(node) {
  if (!node || typeof node !== "object") return [];
  const ch = node.props?.children;
  return [node, ...(Array.isArray(ch) ? ch : [ch]).flatMap(allNodes)];
}

function flattenStyle(styleProp) {
  const resolved =
    typeof styleProp === "function" ? styleProp({ pressed: false }) : styleProp;
  const arr = Array.isArray(resolved) ? resolved : [resolved];
  return Object.assign({}, ...arr.filter(Boolean));
}

beforeEach(() => {
  hookCalls = 0;
  keyboardDismissCalls = 0;
  mockInsetsTop = 36;
  mockInsetsLeft = 0;
  mockInsetsRight = 0;
  mockTopSafeAreaApplied = true;
  currentLocale = "en";
});

afterEach(() => {
  activeReact = null;
});

test("UPD-F04: _layout.tsx renders InAppUpdateProcessor inside RouteAwareSafeAreaBoundary", () => {
  const layoutSrc = fs.readFileSync(
    path.join(root, "app", "_layout.tsx"),
    "utf8",
  );
  const boundaryIdx = layoutSrc.indexOf("<RouteAwareSafeAreaBoundary");
  const processorIdx = layoutSrc.indexOf("<InAppUpdateProcessor />");
  const shellIdx = layoutSrc.indexOf("<ExperienceAppShell");
  assert.ok(boundaryIdx > 0, "RouteAwareSafeAreaBoundary must exist");
  assert.ok(
    processorIdx > boundaryIdx && processorIdx < shellIdx,
    "InAppUpdateProcessor must be mounted inside RouteAwareSafeAreaBoundary above ExperienceAppShell",
  );
});

test("UPD-F04: hidden InAppUpdateBanner returns null with 0 hook executions", () => {
  const r = createRenderer(() =>
    InAppUpdateBanner({ visible: false, onRestart() {}, onDismiss() {} }),
  );
  const tree = r.render();
  assert.equal(tree, null);
  assert.equal(hookCalls, 0);
});

test("UPD-F04: safe-area top margin applies only when RouteAwareSafeAreaBoundary has edges=[]", () => {
  // Normal route: RouteAwareSafeAreaBoundary already applied top safe area
  mockTopSafeAreaApplied = true;
  mockInsetsTop = 36;
  const normal = createRenderer(() =>
    InAppUpdateBanner({ visible: true, onRestart() {}, onDismiss() {} }),
  );
  const normalStyle = flattenStyle(normal.render().props.style);
  assert.equal(normalStyle.marginTop, undefined, "Must not double-apply top safe-area inset");

  // Full-screen modal route (edges=[]): banner must clear status bar / cutout via insets.top
  mockTopSafeAreaApplied = false;
  mockInsetsTop = 36;
  const modal = createRenderer(() =>
    InAppUpdateBanner({ visible: true, onRestart() {}, onDismiss() {} }),
  );
  const modalStyle = flattenStyle(modal.render().props.style);
  assert.equal(modalStyle.marginTop, theme.spacing.sm + 36);

  // Landscape cutout insets: banner clears left/right display cutouts
  mockTopSafeAreaApplied = true;
  mockInsetsLeft = 44;
  mockInsetsRight = 24;
  const landscape = createRenderer(() =>
    InAppUpdateBanner({ visible: true, onRestart() {}, onDismiss() {} }),
  );
  const landscapeStyle = flattenStyle(landscape.render().props.style);
  assert.equal(landscapeStyle.marginLeft, theme.spacing.md + 44);
  assert.equal(landscapeStyle.marginRight, theme.spacing.md + 24);
});

test("UPD-F04: banner prevents truncation, wraps actions, meets >=44x44 targets, and exposes TalkBack semantics across en/fil/es", () => {
  for (const loc of ["en", "fil", "es"]) {
    currentLocale = loc;
    const r = createRenderer(() =>
      InAppUpdateBanner({ visible: true, onRestart() {}, onDismiss() {} }),
    );
    const tree = r.render();
    assert.equal(tree.props.accessibilityRole, "alert");
    assert.equal(tree.props.accessibilityLiveRegion, "polite");

    const nodes = allNodes(tree);
    const texts = nodes.filter((n) => n.type === "Text");
    const pressables = nodes.filter((n) => n.type === "Pressable");
    assert.equal(texts.length, 4);
    assert.equal(pressables.length, 3);

    // Description must not truncate localized restart copy
    const descText = texts[1];
    assert.equal(descText.props.numberOfLines, undefined);
    assert.equal(flattenStyle(descText.props.style).flexShrink, 1);

    // Actions row must allow wrapping at narrow width / large system text
    const actionsRow = nodes.find(
      (n) =>
        n.type === "View" &&
        flattenStyle(n.props.style).justifyContent === "flex-end",
    );
    assert.ok(actionsRow);
    assert.equal(flattenStyle(actionsRow.props.style).flexWrap, "wrap");

    // Close button: >=44x44 target, hitSlop >= 12, distinct localized label (not Later)
    const closeBtn = pressables[0];
    const closeStyle = flattenStyle(closeBtn.props.style);
    assert.ok(closeStyle.minHeight >= 44 && closeStyle.minWidth >= 44);
    assert.deepEqual(closeBtn.props.hitSlop, {
      top: 12,
      bottom: 12,
      left: 12,
      right: 12,
    });
    assert.equal(
      closeBtn.props.accessibilityLabel,
      localeTables[loc].common.close,
    );
    assert.notEqual(
      closeBtn.props.accessibilityLabel,
      localeTables[loc].appUpdates.later,
    );

    // Later & Restart buttons: >=44px minHeight and flexShrink: 1
    for (const btn of [pressables[1], pressables[2]]) {
      const btnStyle = flattenStyle(btn.props.style);
      assert.ok(btnStyle.minHeight >= 44);
      assert.equal(btnStyle.flexShrink, 1);
      assert.equal(btnStyle.maxWidth, "100%");
    }
    assert.equal(flattenStyle(texts[2].props.style).flexShrink, 1);
    assert.equal(flattenStyle(texts[3].props.style).flexShrink, 1);
  }
});

test("UPD-F04: dismiss and restart dismiss keyboard; Restart guards against rapid double-tap and recovers on throw", () => {
  let dismissCalls = 0;
  let restartCalls = 0;
  let shouldThrow = false;

  const r = createRenderer(() =>
    InAppUpdateBanner({
      visible: true,
      onDismiss: () => {
        dismissCalls += 1;
      },
      onRestart: () => {
        restartCalls += 1;
        if (shouldThrow) throw new Error("install failed");
      },
    }),
  );

  let tree = r.render();
  let pressables = allNodes(tree).filter((n) => n.type === "Pressable");

  // Dismiss via X and Later both call Keyboard.dismiss()
  pressables[0].props.onPress();
  pressables[1].props.onPress();
  assert.equal(dismissCalls, 2);
  assert.equal(keyboardDismissCalls, 2);

  // Rapid double-tap on Restart fires onRestart only once
  pressables[2].props.onPress();
  pressables[2].props.onPress();
  assert.equal(restartCalls, 1);
  assert.equal(keyboardDismissCalls, 3);

  tree = r.render();
  pressables = allNodes(tree).filter((n) => n.type === "Pressable");
  assert.equal(pressables[2].props.disabled, true);
  assert.equal(pressables[2].props.accessibilityState.disabled, true);

  // Recovery when onRestart throws
  shouldThrow = true;
  restartCalls = 0;
  const r2 = createRenderer(() =>
    InAppUpdateBanner({
      visible: true,
      onDismiss() {},
      onRestart: () => {
        restartCalls += 1;
        if (shouldThrow) throw new Error("install failed");
      },
    }),
  );
  let tree2 = r2.render();
  let restartBtn2 = allNodes(tree2).filter((n) => n.type === "Pressable")[2];
  assert.throws(() => restartBtn2.props.onPress(), /install failed/);
  tree2 = r2.render();
  restartBtn2 = allNodes(tree2).filter((n) => n.type === "Pressable")[2];
  assert.equal(restartBtn2.props.disabled, false);

  shouldThrow = false;
  restartBtn2.props.onPress();
  assert.equal(restartCalls, 2);
});
