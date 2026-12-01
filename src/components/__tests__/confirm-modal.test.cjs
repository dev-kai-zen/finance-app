const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "../..");
const resolve = Module._resolveFilename;
const load = Module._load;

let windowDims = { width: 390, fontScale: 1 };
let hookCalls = 0;

const theme = {
  colors: {
    overlay: "rgba(0,0,0,0.5)",
    surface: "#fff",
    surfaceMuted: "#f5f5f5",
    border: "#ddd",
    primary: "#007AFF",
    onPrimary: "#fff",
    danger: "#dc2626",
    success: "#16a34a",
    textPrimary: "#111",
    textSecondary: "#555",
  },
  spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 20 },
  borderRadius: { medium: 8, large: 12 },
  typography: {
    fontSize: { xs: 12, sm: 14, lg: 18 },
    lineHeight: { sm: 20 },
    fontWeight: { medium: "500", semibold: "600", bold: "700" },
  },
  shadows: { modal: {} },
};

Module._resolveFilename = function (request, parent, ...args) {
  return resolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...args,
  );
};

const jsx = (type, props) => ({ type, props });

Module._load = function (request, ...args) {
  if (request === "react/jsx-runtime") {
    return { jsx, jsxs: jsx, Fragment: "Fragment" };
  }
  if (request === "react-native") {
    return {
      ActivityIndicator: "ActivityIndicator",
      Modal: "Modal",
      Pressable: "Pressable",
      ScrollView: "ScrollView",
      StyleSheet: { create: (s) => s },
      Text: "Text",
      View: "View",
      useWindowDimensions: () => {
        hookCalls++;
        return windowDims;
      },
    };
  }
  if (request === "@/hooks/use-app-theme") {
    return {
      useAppTheme: () => theme,
      useThemeStyles: (factory) => factory(theme),
    };
  }
  if (request === "@/infrastructure/localization") {
    return {
      useLocalization: () => ({ t: (key) => `t:${key}` }),
    };
  }
  if (request === "lucide-react-native") {
    return new Proxy({}, { get: (_, prop) => prop });
  }
  return load.call(this, request, ...args);
};

require.extensions[".ts"] = require.extensions[".tsx"] = (module, filename) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(filename, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
      },
      fileName: filename,
    }).outputText,
    filename,
  );

const { ConfirmModal } = require("../confirm-modal.tsx");

function renderElement(el) {
  if (!el || typeof el !== "object") return el;
  if (typeof el.type === "function") return renderElement(el.type(el.props));
  return el;
}

function flattenStyle(style) {
  if (!style) return {};
  if (Array.isArray(style)) return Object.assign({}, ...style.map(flattenStyle));
  return typeof style === "object" ? style : {};
}

function findAll(node, predicate, out = []) {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const child of node) findAll(child, predicate, out);
    return out;
  }
  if (predicate(node)) out.push(node);
  if (node.props) {
    for (const value of Object.values(node.props)) {
      findAll(value, predicate, out);
    }
  }
  return out;
}

beforeEach(() => {
  windowDims = { width: 390, fontScale: 1 };
  hookCalls = 0;
});

test("ConfirmModal early-returns null without calling hooks while closed", () => {
  const closed = ConfirmModal({
    visible: false,
    title: "Confirm",
    message: "Body",
    confirmLabel: "OK",
    onConfirm: () => {},
    onCancel: () => {},
  });
  assert.equal(closed, null);
  assert.equal(hookCalls, 0);
});

test("ConfirmModal localizes backdrop/default cancel, bounds height with ScrollView, and stacks buttons for long labels or large font scale", () => {
  // 1. Standard short labels on 390px -> horizontal row with minWidth: 0
  const standardTree = renderElement(
    ConfirmModal({
      visible: true,
      title: "Delete?",
      message: "Are you sure?",
      confirmLabel: "Delete",
      onConfirm: () => {},
      onCancel: () => {},
    }),
  );

  const backdrop = findAll(
    standardTree,
    (n) => n.type === "Pressable" && n.props.accessibilityLabel === "t:common.close",
  )[0];
  assert.ok(backdrop, "Backdrop must use localized common.close accessibility label");

  const defaultCancel = findAll(
    standardTree,
    (n) => n.type === "Pressable" && n.props.accessibilityLabel === "t:common.cancel",
  )[0];
  assert.ok(defaultCancel, "Default cancel button must use localized common.cancel label");
  assert.equal(flattenStyle(defaultCancel.props.style).flex, 1);
  assert.equal(flattenStyle(defaultCancel.props.style).minWidth, 0);

  const scroll = findAll(standardTree, (n) => n.type === "ScrollView")[0];
  assert.ok(scroll, "Modal body must be scrollable to keep actions reachable at 200% font scale");

  const card = findAll(
    standardTree,
    (n) => n.type === "View" && flattenStyle(n.props.style).maxHeight === "90%",
  )[0];
  assert.ok(card, "Modal card must bound maxHeight to 90%");

  // 2. Long translated confirm label -> stacked column-reverse full-width buttons
  const longLabelTree = renderElement(
    ConfirmModal({
      visible: true,
      variant: "primary",
      title: "Continue?",
      message: "Records-only safety backup message",
      confirmLabel: "Import with records-only backup",
      cancelLabel: "Cancel",
      onConfirm: () => {},
      onCancel: () => {},
    }),
  );
  const actionsView = findAll(
    longLabelTree,
    (n) =>
      n.type === "View" &&
      flattenStyle(n.props.style).flexDirection === "column-reverse",
  )[0];
  assert.ok(actionsView, "Long confirm labels must stack actions vertically");

  const confirmBtn = findAll(
    longLabelTree,
    (n) =>
      n.type === "Pressable" &&
      n.props.accessibilityLabel === "Import with records-only backup",
  )[0];
  assert.equal(flattenStyle(confirmBtn.props.style).width, "100%");
  assert.ok(flattenStyle(confirmBtn.props.style).paddingVertical > 0);
  const confirmText = findAll(confirmBtn, (n) => n.type === "Text")[0];
  assert.equal(flattenStyle(confirmText.props.style).flexShrink, 1);
  assert.equal(flattenStyle(confirmText.props.style).textAlign, "center");

  // 3. Large font scale (1.5) with short labels -> also stacks vertically
  windowDims = { width: 390, fontScale: 1.5 };
  const scaledTree = renderElement(
    ConfirmModal({
      visible: true,
      title: "Delete?",
      message: "Body",
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
      onConfirm: () => {},
      onCancel: () => {},
    }),
  );
  const scaledActions = findAll(
    scaledTree,
    (n) =>
      n.type === "View" &&
      flattenStyle(n.props.style).flexDirection === "column-reverse",
  )[0];
  assert.ok(scaledActions, "High fontScale (>= 1.3) must stack actions vertically");
});
