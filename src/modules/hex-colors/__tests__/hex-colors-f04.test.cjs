const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function harness(file, dependencies) {
  const slots = [];
  let cursor = 0;
  let effects = [];
  const cleanups = [];
  const same = (a, b) =>
    a && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));

  const react = {
    useState(initial) {
      const i = cursor++;
      if (!(i in slots)) slots[i] = typeof initial === "function" ? initial() : initial;
      return [
        slots[i],
        (value) => {
          slots[i] = typeof value === "function" ? value(slots[i]) : value;
        },
      ];
    },
    useMemo(create, deps) {
      const i = cursor++;
      if (!same(slots[i]?.deps, deps)) slots[i] = { deps, value: create() };
      return slots[i].value;
    },
    useCallback(callback, deps) {
      return react.useMemo(() => callback, deps);
    },
    useEffect(effect, deps) {
      const i = cursor++;
      if (!same(slots[i], deps)) {
        slots[i] = deps;
        effects.push(() => {
          cleanups[i]?.();
          cleanups[i] = effect();
        });
      }
    },
  };

  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(fs.readFileSync(path.join(__dirname, file), "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText,
    {
      exports,
      require(name) {
        if (name === "react") return react;
        if (name === "react/jsx-runtime") {
          return {
            jsx: (type, props) => ({ type, props }),
            jsxs: (type, props) => ({ type, props }),
          };
        }
        if (!(name in dependencies)) throw new Error("Unexpected dependency: " + name);
        return dependencies[name];
      },
    },
  );

  return {
    render(fn) {
      cursor = 0;
      const value = fn(exports);
      const pending = effects;
      effects = [];
      pending.forEach((run) => run());
      return value;
    },
    resetSlots() {
      slots.length = 0;
      effects = [];
      for (const key of Object.keys(cleanups)) delete cleanups[key];
    },
  };
}

function allNodes(tree) {
  if (Array.isArray(tree)) return tree.flatMap(allNodes);
  if (!tree || typeof tree !== "object") return [];
  const children = tree.props?.children;
  const childList = Array.isArray(children) ? children : children != null ? [children] : [];
  return [tree, ...childList.flatMap(allNodes)];
}

function findNode(tree, predicate) {
  return allNodes(tree).find(predicate);
}

function buildManagerHarness(visible = true) {
  let hookCalls = 0;
  const props = { visible, onClose: () => {} };
  const theme = {
    colors: {
      overlay: "rgba(0,0,0,0.5)",
      surface: "#fff",
      surfaceMuted: "#f5f5f5",
      border: "#ddd",
      borderStrong: "#ccc",
      primary: "#007AFF",
      onPrimary: "#fff",
      danger: "#dc2626",
      textPrimary: "#111",
      textSecondary: "#555",
      textMuted: "#888",
    },
    spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 20 },
    borderRadius: { small: 6, medium: 8 },
    typography: {
      fontSize: { xs: 12, sm: 14, lg: 18 },
      fontWeight: { bold: "700" },
    },
    shadows: { modal: {}, card: {} },
  };

  const palette = {
    reloadWarning: false,
    clearReloadWarning: () => {},
    refresh: () => true,
    colors: [
      {
        id: "color_custom_audit",
        name: "Custom",
        hex: "#111111",
        isSystem: false,
      },
      {
        id: "color_blue",
        name: "Blue",
        hex: "#2563EB",
        isSystem: true,
      },
    ],
    loading: false,
    error: null,
    clearError: () => {},
    addColor: () => {},
    editColor: () => {},
    removeColor: () => {},
  };

  const styles = new Proxy({}, { get: (_, key) => key });
  const native = Object.fromEntries(
    ["Modal", "Pressable", "ScrollView", "Text", "View"].map((key) => [key, key]),
  );
  native.StyleSheet = { create: (value) => value, hairlineWidth: 1, absoluteFill: {} };
  native.useWindowDimensions = () => {
    hookCalls += 1;
    return { width: 390 };
  };

  const h = harness("../components/hex-colors-modal.tsx", {
    "react-native": native,
    "react-native-safe-area-context": { useSafeAreaInsets: () => ({ bottom: 0 }) },
    "lucide-react-native": new Proxy({}, { get: (_, key) => key }),
    "@/components/confirm-modal": {
      ConfirmModal: (modalProps) => ({ type: "ConfirmModal", props: modalProps }),
    },
    "@/components/notification-modal": {
      NotificationModal: (modalProps) => ({ type: "NotificationModal", props: modalProps }),
    },
    "@/constants/layout": { isTabletOrDesktop: () => false },
    "@/hooks/use-app-theme": {
      useAppTheme: () => theme,
      useThemeStyles: () => styles,
    },
    "@/infrastructure/localization": {
      useLocalization: () => ({
        t: (key, options) => {
          if (key === "hexColors.deleteColor" && options?.name) {
            return `Delete color ${options.name}`;
          }
          if (key === "hexColors.deleteTitle") return "Delete Hex Color?";
          return key;
        },
      }),
    },
    "@/modules/pro": {
      ProFeatureModal: "ProFeatureModal",
      useProStatus: () => {
        hookCalls += 1;
        return { isPro: true };
      },
    },
    "../hooks/use-hex-colors": {
      useHexColors: () => {
        hookCalls += 1;
        return palette;
      },
    },
    "../constants/hex-color-errors": {
      HEX_COLOR_ERROR_CODE: { IN_USE: "IN_USE" },
    },
    "../services/get-hex-color-deletion-usages.service": {
      getHexColorDeletionUsages: () => ({
        accountTypes: 0,
        categories: 0,
        goals: 0,
        total: 0,
      }),
    },
    "../utils/resolve-hex-color-error-message": {
      resolveHexColorErrorMessage: () => "error",
      hexColorErrorFromUnknown: (code, payload) => ({ code, payload }),
    },
    "./hex-color-form-modal": { HexColorFormModal: "HexColorFormModal" },
  });

  const renderManager = () =>
    h.render((mod) => {
      const outer = mod.HexColorsModal(props);
      if (!outer) return null;
      return typeof outer.type === "function" ? outer.type(outer.props) : outer;
    });

  return { h, props, renderManager, get hookCalls() { return hookCalls; }, resetHookCalls: () => { hookCalls = 0; } };
}

test("HEX-F04: closed manager mounts no palette or Pro hooks", () => {
  const { renderManager, hookCalls } = buildManagerHarness(false);
  assert.equal(renderManager(), null);
  assert.equal(hookCalls, 0);
});

test("HEX-F04: hide and reopen manager clears pending delete confirmation", () => {
  const session = buildManagerHarness(true);
  let tree = session.renderManager();
  const deleteBtn = findNode(
    tree,
    (node) => node?.props?.accessibilityLabel === "Delete color Custom",
  );
  assert.ok(deleteBtn);
  deleteBtn.props.onPress();
  tree = session.renderManager();
  const confirmModal = (node) => node?.props?.title === "Delete Hex Color?";
  const pending = findNode(tree, confirmModal);
  assert.ok(pending);
  assert.equal(pending.props.visible, true);

  session.props.visible = false;
  assert.equal(session.renderManager(), null);

  session.h.resetSlots();
  session.resetHookCalls();
  session.props.visible = true;
  tree = session.renderManager();
  const reopened = findNode(tree, confirmModal);
  assert.ok(reopened);
  assert.equal(reopened.props.visible, false);
});