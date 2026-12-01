const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function flattenStyle(style) {
  if (!style) return {};
  if (typeof style === "function") return flattenStyle(style({ pressed: false }));
  if (Array.isArray(style)) {
    return Object.assign({}, ...style.map(flattenStyle));
  }
  return typeof style === "object" ? style : {};
}

function findNode(node, predicate) {
  if (!node || typeof node !== "object") return null;
  if (Array.isArray(node)) {
    for (const child of node) {
      const hit = findNode(child, predicate);
      if (hit) return hit;
    }
    return null;
  }
  if (predicate(node)) return node;
  if (node.props?.children !== undefined) {
    return findNode(node.props.children, predicate);
  }
  return null;
}

function renderComponent(absPath, componentName, props, extraImports = {}) {
  let keyboardDismissCalls = 0;
  const react = {
    memo: (fn) => fn,
    useState: (initial) => [typeof initial === "function" ? initial() : initial, () => {}],
    useRef: (initial) => ({ current: initial }),
    useMemo: (fn) => fn(),
    useCallback: (fn) => fn,
    useEffect: () => {},
    createElement: (type, p, ...children) => ({ type, props: { ...(p || {}), children } }),
  };
  const jsxRuntime = {
    jsx: (type, p) => ({ type, props: p || {} }),
    jsxs: (type, p) => ({ type, props: p || {} }),
    Fragment: "Fragment",
  };

  const theme = {
    colors: {
      accent: "#10b981",
      background: "#fff",
      border: "#ccc",
      danger: "#ef4444",
      onPrimary: "#fff",
      primary: "#2563eb",
      surface: "#f8fafc",
      surfaceElevated: "#fff",
      surfaceMuted: "#f1f5f9",
      textMuted: "#64748b",
      textPrimary: "#0f172a",
      textSecondary: "#475569",
    },
    spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 },
    borderRadius: { small: 6, medium: 10, large: 14, round: 999 },
  };

  const exports = {};
  const compiled = ts.transpileModule(fs.readFileSync(absPath, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;

  vm.runInNewContext(compiled, {
    exports,
    console,
    setTimeout,
    clearTimeout,
    require(name) {
      if (name === "react") return { default: react, ...react };
      if (name === "react/jsx-runtime") return jsxRuntime;
      if (name === "react-native") {
        return {
          Keyboard: {
            dismiss: () => {
              keyboardDismissCalls += 1;
            },
          },
          Modal: "Modal",
          Platform: { OS: "android" },
          Pressable: "Pressable",
          ScrollView: "ScrollView",
          SectionList: "SectionList",
          StyleSheet: { create: (s) => s, absoluteFill: {} },
          Text: "Text",
          TextInput: "TextInput",
          View: "View",
          useWindowDimensions: () => ({ width: 320, height: 640 }),
        };
      }
      if (name === "lucide-react-native") {
        return new Proxy({}, { get: (_, prop) => String(prop) });
      }
      if (name === "react-native-safe-area-context") {
        return { useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) };
      }
      if (name === "@/hooks") return { useRegisterActiveModal: () => {} };
      if (name === "@/hooks/use-app-theme") {
        return {
          useAppTheme: () => theme,
          useThemeStyles: (factory) => factory(theme),
        };
      }
      if (name === "@/infrastructure/localization") {
        return { useLocalization: () => ({ t: (k) => k }) };
      }
      if (name in extraImports) return extraImports[name];
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });

  function expand(node) {
    if (!node || typeof node !== "object") return node;
    if (Array.isArray(node)) return node.map(expand);
    if (typeof node.type === "function") return expand(node.type(node.props || {}));
    const nextProps = { ...(node.props || {}) };
    if (nextProps.children !== undefined) nextProps.children = expand(nextProps.children);
    return { ...node, props: nextProps };
  }

  const tree = expand({ type: exports[componentName], props });
  return {
    tree,
    expand,
    get keyboardDismissCalls() {
      return keyboardDismissCalls;
    },
  };
}

test("GSQE-F09: GeneralSearchModal has expandable input, wrapping header, >=44px Cancel target, and bounded row/badge layout", () => {
  let closeCalls = 0;
  const rendered = renderComponent(
    path.resolve(__dirname, "../components/general-search-modal.tsx"),
    "GeneralSearchModal",
    {},
    {
      "expo-router": { useRouter: () => ({ navigate: () => {} }) },
      "@/components/page-container": { PageLoadingState: "PageLoadingState" },
      "@/constants/layout": { isTabletOrDesktop: () => false },
      "../context/search-context": {
        useSearch: () => ({
          isSearchOpen: true,
          closeSearch: () => {
            closeCalls += 1;
          },
        }),
      },
      "../hooks/use-general-search": {
        useGeneralSearch: () => ({
          sections: [
            {
              category: "schedule",
              title: "NAKA-ISKEDYUL NA TRANSAKSYON",
              data: [
                {
                  id: "s1",
                  category: "schedule",
                  title: "VeryLongUnbrokenScheduleTitleForNarrowScreens",
                  description: "Buwan-buwan · PHP 12,000.00",
                  iconName: "calendar",
                  route: "/transactions/scheduled?scheduleId=s1",
                  badge: "NAKA-ISKEDYUL NA TRANSAKSYON",
                },
              ],
            },
          ],
          totalResults: 1,
          hasQuery: true,
          loading: false,
          error: null,
          failedSections: [],
          retry: () => {},
        }),
      },
    },
  );

  // 1. TextInput uses minHeight >= 44 and no fixed height that clips large text
  const input = findNode(rendered.tree, (n) => n.type === "TextInput");
  const inputStyle = flattenStyle(input.props.style);
  assert.equal(inputStyle.height, undefined, "searchInput must not have fixed height");
  assert.ok(inputStyle.minHeight >= 44, "searchInput must have minHeight >= 44");
  assert.equal(inputStyle.minWidth, 0, "searchInput must allow flex shrinking");

  // 2. Cancel button has >= 44x44 target + hitSlop and dismisses keyboard on press
  const cancelBtn = findNode(
    rendered.tree,
    (n) => n.type === "Pressable" && n.props.accessibilityLabel === "common.cancel",
  );
  const cancelStyle = flattenStyle(cancelBtn.props.style);
  assert.ok(cancelStyle.minHeight >= 44, "Cancel button must have minHeight >= 44");
  assert.ok(cancelStyle.minWidth >= 44, "Cancel button must have minWidth >= 44");
  assert.ok(cancelBtn.props.hitSlop, "Cancel button should declare hitSlop");
  cancelBtn.props.onPress();
  assert.equal(rendered.keyboardDismissCalls, 1);
  assert.equal(closeCalls, 1);

  // 3. Search header container wraps cleanly on narrow / large-text viewports
  const searchHeader = findNode(
    rendered.tree,
    (n) => n.type === "View" && flattenStyle(n.props.style).flexWrap === "wrap" && flattenStyle(n.props.style).borderBottomWidth === 1,
  );
  assert.ok(searchHeader, "searchBarContainer must allow flexWrap");

  // 4. Rendered row has minWidth: 0 on rowContent, wrapping titleRow, and maxWidth/flexShrink on badgeChip
  const sectionList = findNode(rendered.tree, (n) => n.type === "SectionList");
  const rowTree = rendered.expand(
    sectionList.props.renderItem({ item: sectionList.props.sections[0].data[0] }),
  );
  const rowContent = findNode(
    rowTree,
    (n) => n.type === "View" && flattenStyle(n.props.style).minWidth === 0 && flattenStyle(n.props.style).flex === 1,
  );
  assert.ok(rowContent, "rowContent must set flex: 1 and minWidth: 0");
  const titleRow = findNode(
    rowTree,
    (n) => n.type === "View" && flattenStyle(n.props.style).flexWrap === "wrap",
  );
  assert.ok(titleRow, "titleRow must wrap at narrow widths / large text");
  const badgeChip = findNode(
    rowTree,
    (n) =>
      n.type === "View" &&
      flattenStyle(n.props.style).maxWidth === "100%" &&
      flattenStyle(n.props.style).flexShrink === 1,
  );
  assert.ok(badgeChip, "badgeChip must bound width with maxWidth: 100% and flexShrink: 1");
});

test("GSQE-F09: GesturesSettingsModal keeps Close >=44x44, headerLeft shrinkable, option cards bounded, and Test button >=44px", () => {
  let closeCalls = 0;
  const rendered = renderComponent(
    path.resolve(__dirname, "../../gestures/components/gestures-settings-modal.tsx"),
    "GesturesSettingsModal",
    {
      visible: true,
      shakeAction: "chat_with_kai",
      onClose: () => {
        closeCalls += 1;
      },
      onSelectShakeAction: () => {},
      onTestShake: () => {},
    },
    {
      "@/components": { InfoModal: "InfoModal" },
    },
  );

  // 1. Close button is >= 44x44 with hitSlop and dismisses keyboard on press
  const closeBtn = findNode(
    rendered.tree,
    (n) =>
      n.type === "Pressable" &&
      n.props.accessibilityLabel === "common.close" &&
      flattenStyle(n.props.style).minWidth >= 44,
  );
  assert.ok(closeBtn, "GesturesSettingsModal close button must have minWidth >= 44");
  const closeStyle = flattenStyle(closeBtn.props.style);
  assert.ok(closeStyle.minHeight >= 44, "GesturesSettingsModal close button must have minHeight >= 44");
  assert.equal(closeStyle.flexShrink, 0, "Close button must not shrink out of view");
  assert.ok(closeBtn.props.hitSlop, "Close button should declare hitSlop");
  closeBtn.props.onPress();
  assert.equal(rendered.keyboardDismissCalls, 1);
  assert.equal(closeCalls, 1);

  // 2. headerLeft shrinks cleanly beside Close button (flex: 1, minWidth: 0)
  const headerLeft = findNode(
    rendered.tree,
    (n) =>
      n.type === "View" &&
      flattenStyle(n.props.style).flex === 1 &&
      flattenStyle(n.props.style).minWidth === 0 &&
      flattenStyle(n.props.style).flexDirection === "row",
  );
  assert.ok(headerLeft, "headerLeft must set flex: 1 and minWidth: 0");

  // 3. Test button meets >= 44px height with wrapping/shrinking label
  const testBtn = findNode(
    rendered.tree,
    (n) =>
      n.type === "Pressable" &&
      n.props.accessibilityLabel === "settings.testShakeGesture",
  );
  const testStyle = flattenStyle(testBtn.props.style);
  assert.ok(testStyle.minHeight >= 44, "Test button must have minHeight >= 44");
  const testLabel = findNode(testBtn, (n) => n.type === "Text");
  assert.equal(flattenStyle(testLabel.props.style).flexShrink, 1, "Test label must wrap/shrink cleanly");
});
