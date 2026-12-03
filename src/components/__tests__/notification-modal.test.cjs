const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "../..");
const resolve = Module._resolveFilename;
const load = Module._load;

let activeLocale = "en";
let hookCalls = 0;
let keyboardDismissCalls = 0;
let routerBackCalls = 0;

const theme = {
  colors: {
    background: "#fff",
    overlay: "rgba(0,0,0,0.5)",
    surface: "#fff",
    border: "#ddd",
    primary: "#007AFF",
    onPrimary: "#fff",
    danger: "#dc2626",
    warning: "#d97706",
    success: "#16a34a",
    textPrimary: "#111",
    textSecondary: "#555",
  },
  spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 20 },
  borderRadius: { medium: 8, large: 12 },
  typography: {
    fontSize: { sm: 14, lg: 18 },
    lineHeight: { sm: 20 },
    fontWeight: { bold: "700" },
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

require.extensions[".ts"] = require.extensions[".tsx"] = (module, filename) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(filename, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
        jsx: ts.JsxEmit.ReactJSX,
      },
      fileName: filename,
    }).outputText,
    filename,
  );

const { en } = require("../../infrastructure/localization/translations/en.ts");
const { fil } = require("../../infrastructure/localization/translations/fil.ts");
const { es } = require("../../infrastructure/localization/translations/es.ts");
const catalogs = { en, fil, es };

function lookupKey(locale, key) {
  return key.split(".").reduce((acc, part) => acc?.[part], catalogs[locale]);
}

Module._load = function (request, parent, ...args) {
  if (request === "react/jsx-runtime") {
    return { jsx, jsxs: jsx, Fragment: "Fragment" };
  }
  if (request === "react-native") {
    return {
      Keyboard: {
        dismiss: () => {
          keyboardDismissCalls += 1;
        },
      },
      Modal: "Modal",
      Pressable: "Pressable",
      ScrollView: "ScrollView",
      StyleSheet: { create: (s) => s },
      Text: "Text",
      View: "View",
      useWindowDimensions: () => {
        hookCalls += 1;
        return { width: 390, height: 844 };
      },
    };
  }
  if (request === "react-native-safe-area-context") {
    return {
      useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
    };
  }
  if (request === "expo-router") {
    return {
      router: {
        back: () => {
          routerBackCalls += 1;
        },
      },
    };
  }
  if (request === "@/hooks/use-app-theme") {
    return {
      useAppTheme: () => {
        hookCalls += 1;
        return theme;
      },
      useThemeStyles: (factory) => {
        hookCalls += 1;
        return factory(theme);
      },
    };
  }
  if (request === "@/infrastructure/localization") {
    return {
      useLocalization: () => {
        hookCalls += 1;
        return {
          t: (key) => lookupKey(activeLocale, key) ?? key,
        };
      },
    };
  }
  if (request === "lucide-react-native") {
    return new Proxy({}, { get: (_, prop) => prop });
  }
  if (request === "./screen-title-with-help") {
    return { HelpIconButton: "HelpIconButton" };
  }
  return load.call(this, request, parent, ...args);
};

const { NotificationModal } = require("../notification-modal.tsx");
const { InfoModal } = require("../info-modal.tsx");
const { ModalScreenHeader } = require("../modal-screen-header.tsx");

function renderElement(el) {
  if (!el || typeof el !== "object") return el;
  if (typeof el.type === "function") {
    return renderElement(el.type(el.props));
  }
  if (!el.props || el.props.children === undefined) return el;
  const children = Array.isArray(el.props.children)
    ? el.props.children.map(renderElement)
    : renderElement(el.props.children);
  return { ...el, props: { ...el.props, children } };
}

function findAll(node, predicate, out = []) {
  if (!node) return out;
  if (Array.isArray(node)) {
    for (const child of node) findAll(child, predicate, out);
    return out;
  }
  if (typeof node !== "object") return out;
  if (predicate(node)) out.push(node);
  if (node.props?.children) findAll(node.props.children, predicate, out);
  return out;
}

beforeEach(() => {
  activeLocale = "en";
  hookCalls = 0;
  keyboardDismissCalls = 0;
  routerBackCalls = 0;
});

test("LOC-F06: closed NotificationModal and InfoModal return null without mounting localization or theme hooks", () => {
  const notifTree = renderElement(
    jsx(NotificationModal, {
      visible: false,
      title: "Title",
      message: "Message",
      variant: "info",
      onClose: () => {},
    }),
  );
  const infoTree = renderElement(
    jsx(InfoModal, {
      visible: false,
      title: "Help",
      message: "Help body",
      onClose: () => {},
    }),
  );

  assert.equal(notifTree, null);
  assert.equal(infoTree, null);
  assert.equal(hookCalls, 0);
});

test("LOC-F06: InfoModal / NotificationModal localize backdrop dismiss and default OK labels in en, fil, and es", () => {
  const expected = {
    en: { close: "Close", ok: "OK" },
    fil: { close: "Isara", ok: "OK" },
    es: { close: "Cerrar", ok: "Aceptar" },
  };

  for (const locale of ["en", "fil", "es"]) {
    activeLocale = locale;
    const tree = renderElement(
      jsx(InfoModal, {
        visible: true,
        title: "Help",
        message: "Help body",
        onClose: () => {},
      }),
    );

    const pressables = findAll(tree, (n) => n.type === "Pressable");
    assert.equal(pressables.length, 2);

    const [backdrop, confirm] = pressables;
    assert.equal(backdrop.props.accessibilityLabel, expected[locale].close);
    assert.equal(confirm.props.accessibilityLabel, expected[locale].ok);
    assert.equal(confirm.props.children.props.children, expected[locale].ok);

    const overlay = findAll(
      tree,
      (n) => n.type === "View" && n.props?.accessibilityViewIsModal === true,
    );
    assert.equal(overlay.length, 1);
  }
});

test("LOC-F06: NotificationModal preserves explicit buttonLabel and dismissAccessibilityLabel overrides for shared consumers", () => {
  activeLocale = "es";
  const tree = renderElement(
    jsx(NotificationModal, {
      visible: true,
      title: "Done",
      message: "Saved",
      buttonLabel: "Custom Confirm",
      dismissAccessibilityLabel: "Custom Dismiss",
      variant: "success",
      onClose: () => {},
    }),
  );

  const [backdrop, confirm] = findAll(tree, (n) => n.type === "Pressable");
  assert.equal(backdrop.props.accessibilityLabel, "Custom Dismiss");
  assert.equal(confirm.props.accessibilityLabel, "Custom Confirm");
  assert.equal(confirm.props.children.props.children, "Custom Confirm");
});

test("LOC-F06: ModalScreenHeader dismisses the keyboard on both default router.back and custom onPressBack", () => {
  const defaultHeader = renderElement(
    jsx(ModalScreenHeader, {
      title: "Language",
      backAccessibilityLabel: "Go back",
    }),
  );
  const [defaultBack] = findAll(defaultHeader, (n) => n.type === "Pressable");
  defaultBack.props.onPress();
  assert.equal(keyboardDismissCalls, 1);
  assert.equal(routerBackCalls, 1);

  let customBackCalls = 0;
  const customHeader = renderElement(
    jsx(ModalScreenHeader, {
      title: "Language",
      onPressBack: () => {
        customBackCalls += 1;
      },
    }),
  );
  const [customBack] = findAll(customHeader, (n) => n.type === "Pressable");
  customBack.props.onPress();
  assert.equal(keyboardDismissCalls, 2);
  assert.equal(customBackCalls, 1);
});

test("LOC-F08: NotificationModal bounds card height with a scrollable body and keeps confirm button pinned outside ScrollView", () => {
  const tree = renderElement(
    jsx(InfoModal, {
      visible: true,
      title: "Acerca del idioma",
      message:
        "Elige el idioma para la navegación y la configuración. El predeterminado del sistema sigue el idioma del dispositivo cuando hay una traducción compatible.",
      onClose: () => {},
    }),
  );

  const scrollViews = findAll(tree, (n) => n.type === "ScrollView");
  assert.equal(scrollViews.length, 1);
  assert.equal(scrollViews[0].props.style.flexGrow, 0);
  assert.equal(scrollViews[0].props.style.flexShrink, 1);

  // Card must enforce maxHeight so tall 200% font-scale copy scrolls instead of clipping
  const cards = findAll(
    tree,
    (n) =>
      n.type === "View" &&
      Array.isArray(n.props?.style) &&
      n.props.style.some((s) => s && s.maxHeight === "90%"),
  );
  assert.equal(cards.length, 1);

  // Confirm button must live outside ScrollView so it remains pinned and reachable
  const pressablesInsideScroll = findAll(
    scrollViews[0],
    (n) => n.type === "Pressable",
  );
  assert.equal(pressablesInsideScroll.length, 0);

  const [, confirmButton] = findAll(tree, (n) => n.type === "Pressable");
  assert.ok(confirmButton.props.style[0].minHeight >= 44);
  assert.ok(confirmButton.props.style[0].paddingVertical > 0);
});

test("LOC-F08: ModalScreenHeader enforces flexShrink/minWidth bounds on titleText and non-shrinking Back/right controls", () => {
  const header = renderElement(
    jsx(ModalScreenHeader, {
      title: "Configuración de idioma muy larga",
      onPressHelp: () => {},
      headerRight: jsx("View", {}),
    }),
  );

  const titleTexts = findAll(
    header,
    (n) => n.type === "Text" && n.props?.numberOfLines === 1,
  );
  assert.equal(titleTexts.length, 1);
  assert.equal(titleTexts[0].props.style.flexShrink, 1);
  assert.equal(titleTexts[0].props.style.minWidth, 0);

  const [backButton] = findAll(header, (n) => n.type === "Pressable");
  const backStyle = backButton.props.style({ pressed: false })[0];
  assert.equal(backStyle.flexShrink, 0);
});
