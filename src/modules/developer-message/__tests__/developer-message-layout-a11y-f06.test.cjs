"use strict";

const { test, beforeEach } = require("node:test");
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
const mockReact = {
  Fragment: Symbol.for("react.fragment"),
  useRef: (initial) => ({ current: initial }),
  useEffect: () => {},
  useState: (initial) => [typeof initial === "function" ? initial() : initial, () => {}],
  useCallback: (fn) => fn,
  useMemo: (fn) => fn(),
};
const mockJsx = {
  Fragment: mockReact.Fragment,
  jsx: (type, props) => ({ $$type: type, props: props || {} }),
  jsxs: (type, props) => ({ $$type: type, props: props || {} }),
};

// Configurable test viewport / theme / locale
let mockDims = { width: 320, height: 640, fontScale: 1 };
let mockInsets = { top: 44, bottom: 34, left: 0, right: 0 };
let mockLocale = "en";
let mockThemeMode = "light";
let keyboardDismissCalls = 0;

function flattenStyle(style) {
  if (!style) return {};
  if (typeof style === "function") return flattenStyle(style({ pressed: false }));
  if (Array.isArray(style)) {
    return Object.assign({}, ...style.filter(Boolean).map(flattenStyle));
  }
  return style;
}

function walkTree(node, visitor) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) walkTree(item, visitor);
    return;
  }
  visitor(node);
  if (node.props?.children) walkTree(node.props.children, visitor);
}

const originalLoad = Module._load;
Module._load = function (request, parent, ...rest) {
  if (request === "react") return mockReact;
  if (request === "react/jsx-runtime" || request === "react/jsx-dev-runtime") return mockJsx;
  if (request === "react-native-safe-area-context") {
    return { useSafeAreaInsets: () => mockInsets };
  }
  if (request === "react-native") {
    return {
      Platform: { OS: "android" },
      StyleSheet: {
        create: (s) => s,
        absoluteFill: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
        hairlineWidth: 0.5,
      },
      Modal: "Modal",
      Pressable: "Pressable",
      ScrollView: "ScrollView",
      View: "View",
      Text: "Text",
      Keyboard: {
        dismiss() {
          keyboardDismissCalls += 1;
        },
      },
      useWindowDimensions: () => mockDims,
    };
  }
  if (request === "lucide-react-native") {
    return new Proxy({}, { get: (_t, prop) => `Icon:${String(prop)}` });
  }
  if (request === "@/hooks/use-active-modal-tracker") {
    return { useRegisterActiveModal: () => {} };
  }
  if (request === "@/hooks/use-app-theme") {
    const foundations = originalLoad.call(
      this,
      path.join(SRC_ROOT, "constants/theme/foundations.ts"),
      parent,
      ...rest,
    );
    const buildTheme = () => ({
      mode: mockThemeMode,
      colors:
        mockThemeMode === "dark"
          ? {
              primary: "#7ED7B3",
              success: "#63D69B",
              accent: "#D1F26A",
              info: "#72C5E8",
              warning: "#F0B45A",
              danger: "#FF7770",
              surface: "#0D0F0E",
              surfaceMuted: "#171A18",
              border: "#2A2E2C",
              textPrimary: "#FFFFFF",
              textSecondary: "#B7BDBA",
              textMuted: "#8D9691",
              onPrimary: "#062018",
              onDanger: "#2A0402",
              controlSecondary: "#1F2924",
              onControlSecondary: "#D9E5DF",
            }
          : {
              primary: "#205F4A",
              success: "#187A4C",
              accent: "#B9DB5C",
              info: "#176B87",
              warning: "#9A5B00",
              danger: "#B42318",
              surface: "#F6F7F5",
              surfaceMuted: "#ECEFEB",
              border: "#D7DDD9",
              textPrimary: "#171A18",
              textSecondary: "#515A55",
              textMuted: "#6B746F",
              onPrimary: "#FFFFFF",
              onDanger: "#FFFFFF",
              controlSecondary: "#E6ECE8",
              onControlSecondary: "#173A2E",
            },
      spacing: foundations.themeSpacing,
      borderRadius: foundations.themeBorderRadius,
      typography: foundations.themeTypography,
    });
    return {
      useAppTheme: () => buildTheme(),
      useThemeStyles: (factory) => factory(buildTheme()),
    };
  }
  if (request === "@/infrastructure/localization") {
    const enInfo = originalLoad.call(
      this,
      path.join(SRC_ROOT, "infrastructure/localization/translations/locales/en/app-info.ts"),
      parent,
      ...rest,
    );
    const filInfo = originalLoad.call(
      this,
      path.join(SRC_ROOT, "infrastructure/localization/translations/locales/fil/app-info.ts"),
      parent,
      ...rest,
    );
    const esInfo = originalLoad.call(
      this,
      path.join(SRC_ROOT, "infrastructure/localization/translations/locales/es/app-info.ts"),
      parent,
      ...rest,
    );
    const catalogs = {
      en: { ...enInfo, common: { close: "Close" } },
      fil: { ...filInfo, common: { close: "Isara" } },
      es: { ...esInfo, common: { close: "Cerrar" } },
    };
    const lookup = (loc, key) => {
      let cur = catalogs[loc] || catalogs.en;
      for (const p of key.split(".")) cur = cur?.[p];
      return typeof cur === "string" ? cur : key;
    };
    return {
      useLocalization: () => ({
        locale: mockLocale,
        t: (key) => lookup(mockLocale, key),
      }),
    };
  }
  if (request === "@/modules/security") {
    return {
      appLockLifecycle: { getIsLocked: () => false, withLockSuspended: (fn) => fn() },
    };
  }
  if (request === "@/utils/send-feedback") {
    return { sendFeedback: async () => {} };
  }
  if (request === "@/components/app-button") {
    return { AppButton: "AppButton" };
  }
  return originalLoad.call(this, request, parent, ...rest);
};

const { DeveloperMessageModal } = require("../components/developer-message-modal");

function renderOpenModal(props) {
  let node = DeveloperMessageModal({
    visible: true,
    onClose: () => {},
    onOpenPro: () => {},
    isPro: false,
    ...props,
  });
  while (node && typeof node === "object" && typeof node.$$type === "function") {
    node = node.$$type(node.props);
  }
  return node;
}

beforeEach(() => {
  mockDims = { width: 320, height: 640, fontScale: 1 };
  mockInsets = { top: 44, bottom: 34, left: 0, right: 0 };
  mockLocale = "en";
  mockThemeMode = "light";
  keyboardDismissCalls = 0;
});

test("DM-F06: secondary CTA labels never truncate (no numberOfLines=1), stack on phones & large text, and wrap on tablet across en/fil/es", () => {
  for (const locale of ["en", "fil", "es"]) {
    mockLocale = locale;

    // 320dp phone portrait -> stacked column, compact padding, >=44px height, no numberOfLines
    mockDims = { width: 320, height: 640, fontScale: 1 };
    let tree = renderOpenModal({ isPro: false });
    const secondaryTexts = [];
    let secondaryContainerStyle = null;
    let scrollContentStyle = null;
    walkTree(tree, (n) => {
      if (n.$$type === "ScrollView") {
        scrollContentStyle = flattenStyle(n.props.contentContainerStyle);
      }
      if (n.$$type === "View") {
        const s = flattenStyle(n.props.style);
        if (s.flexWrap === "wrap" && s.marginTop === 12) {
          secondaryContainerStyle = s;
        }
      }
      if (n.$$type === "Pressable" && n.props?.accessibilityRole === "button") {
        const label = n.props.accessibilityLabel;
        if (label && label !== "Close" && label !== "Isara" && label !== "Cerrar") {
          const btnStyle = flattenStyle(n.props.style);
          assert.ok(btnStyle.minHeight >= 44, `button "${label}" must be >=44dp`);
          walkTree(n, (child) => {
            if (child.$$type === "Text") {
              assert.equal(
                child.props.numberOfLines,
                undefined,
                `CTA "${label}" (${locale}) must not truncate with numberOfLines`,
              );
              secondaryTexts.push(child.props.children);
            }
          });
        }
      }
    });
    assert.equal(secondaryTexts.length, 2, `both secondary CTAs must render for ${locale}`);
    assert.equal(secondaryContainerStyle?.flexDirection, "column", "320dp must stack secondary buttons");
    assert.equal(scrollContentStyle?.paddingHorizontal, 12, "320dp must use compact horizontal padding");

    // 768dp tablet at 1.0 scale -> row with flexWrap: "wrap"; at 1.5 fontScale -> stacked column
    mockDims = { width: 768, height: 1024, fontScale: 1.0 };
    tree = renderOpenModal({ isPro: false });
    secondaryContainerStyle = null;
    walkTree(tree, (n) => {
      if (n.$$type === "View") {
        const s = flattenStyle(n.props.style);
        if (s.flexWrap === "wrap" && s.marginTop === 12) secondaryContainerStyle = s;
      }
    });
    assert.equal(secondaryContainerStyle?.flexDirection, "row");
    assert.equal(secondaryContainerStyle?.flexWrap, "wrap");

    mockDims = { width: 768, height: 1024, fontScale: 1.5 };
    tree = renderOpenModal({ isPro: false });
    secondaryContainerStyle = null;
    walkTree(tree, (n) => {
      if (n.$$type === "View") {
        const s = flattenStyle(n.props.style);
        if (s.flexWrap === "wrap" && s.marginTop === 12) secondaryContainerStyle = s;
      }
    });
    assert.equal(secondaryContainerStyle?.flexDirection, "column", "150% font scale must stack buttons");
  }
});

test("DM-F06: applies safe-area insets, bounds card maxHeight with ScrollView inside card, and dismisses Keyboard on every close path", () => {
  mockDims = { width: 667, height: 375, fontScale: 1 };
  mockInsets = { top: 20, bottom: 21, left: 44, right: 44 };

  let closeCount = 0;
  let proCount = 0;
  const tree = renderOpenModal({
    onClose: () => {
      closeCount += 1;
    },
    onOpenPro: () => {
      proCount += 1;
    },
    isPro: false,
  });

  assert.equal(tree.$$type, "Modal");
  assert.equal(tree.props.statusBarTranslucent, true);

  const overlay = tree.props.children;
  const overlayStyle = flattenStyle(overlay.props.style);
  assert.equal(overlayStyle.paddingTop, 28); // insets.top (20) + spacing.sm (8)
  assert.equal(overlayStyle.paddingBottom, 29); // insets.bottom (21) + spacing.sm (8)
  assert.equal(overlayStyle.paddingLeft, 52); // insets.left (44) + spacing.sm (8)
  assert.equal(overlayStyle.paddingRight, 52);

  const [backdrop, card] = overlay.props.children;
  assert.equal(backdrop.$$type, "Pressable");
  assert.equal(backdrop.props.accessibilityElementsHidden, true);
  assert.equal(backdrop.props.importantForAccessibility, "no");

  assert.equal(card.props.accessibilityViewIsModal, true);
  const cardStyle = flattenStyle(card.props.style);
  assert.equal(cardStyle.maxHeight, 375 - 28 - 29);
  assert.equal(card.props.children[1].$$type, "ScrollView", "ScrollView must stay inside card so backdrop taps work");

  // Locate close "X", primary AppButton, and Support via Pro button
  let closeBtn = null;
  let beginBtn = null;
  let supportBtn = null;
  walkTree(card, (n) => {
    if (n.$$type === "Pressable" && n.props?.accessibilityLabel === "Close") closeBtn = n;
    if (n.$$type === "AppButton") beginBtn = n;
    if (n.$$type === "Pressable" && n.props?.accessibilityLabel === "Support via Pro") supportBtn = n;
  });

  assert.ok(closeBtn, "visible top-right close button must exist");
  const closeStyle = flattenStyle(closeBtn.props.style);
  assert.ok(closeStyle.minHeight >= 44 && closeStyle.minWidth >= 44, "close button must be >=44x44");
  assert.deepEqual(closeBtn.props.hitSlop, { top: 12, bottom: 12, left: 12, right: 12 });

  // Every dismiss path calls Keyboard.dismiss() + onClose()
  tree.props.onRequestClose();
  backdrop.props.onPress();
  closeBtn.props.onPress();
  beginBtn.props.onPress();
  supportBtn.props.onPress();

  assert.equal(keyboardDismissCalls, 5, "all 5 dismiss paths must call Keyboard.dismiss()");
  assert.equal(closeCount, 5);
  assert.equal(proCount, 1);
});

test("DM-F06: exposes header roles, hides decorative icons, centers wrapped badge/signature, and uses theme.colors.warning instead of hardcoded #D97706", () => {
  const source = fs.readFileSync(
    path.join(SRC_ROOT, "modules/developer-message/components/developer-message-modal.tsx"),
    "utf8",
  );
  assert.doesNotMatch(source, /#D97706/i, "must use theme.colors.warning instead of hardcoded #D97706");

  for (const mode of ["light", "dark"]) {
    mockThemeMode = mode;
    const expectedWarning = mode === "dark" ? "#F0B45A" : "#9A5B00";
    const tree = renderOpenModal({ isPro: false });

    let headerCount = 0;
    let hiddenIconWrappers = 0;
    let foundSupportWarningColor = false;
    let badgeTextAlign = null;
    let signaturePreAlign = null;
    let signatureNameAlign = null;

    walkTree(tree, (n) => {
      if (n.props?.accessibilityRole === "header") headerCount += 1;
      if (n.props?.importantForAccessibility === "no-hide-descendants") hiddenIconWrappers += 1;
      if (n.$$type === "Text") {
        const s = flattenStyle(n.props.style);
        if (n.props.children === "DEVELOPER'S NOTE & MISSION") badgeTextAlign = s.textAlign;
        if (n.props.children === "Rooting for your financial peace,") signaturePreAlign = s.textAlign;
        if (n.props.children === "John Paul C. Arellano") signatureNameAlign = s.textAlign;
        if (n.props.children === "Support via Pro" && s.color === expectedWarning) {
          foundSupportWarningColor = true;
        }
      }
    });

    assert.equal(headerCount, 6, "modal heading + 5 section titles must have accessibilityRole='header'");
    assert.ok(hiddenIconWrappers >= 8, "all decorative icon wrappers must be hidden from screen readers");
    assert.equal(badgeTextAlign, "center");
    assert.equal(signaturePreAlign, "center");
    assert.equal(signatureNameAlign, "center");
    assert.equal(foundSupportWarningColor, true, `Support via Pro must use ${mode} theme.colors.warning`);
  }
});
