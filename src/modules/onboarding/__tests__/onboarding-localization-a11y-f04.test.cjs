const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "../../..");
let activeReact = null;
let currentLocale = "en";
let mockWorkspaceValue = null;

const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

function makeHost(name) {
  const Component = (props) => ({ type: name, props: props ?? {} });
  Component.displayName = name;
  return Component;
}

const reactProxy = new Proxy(
  {},
  {
    get(_target, prop) {
      if (prop === "__esModule") return true;
      if (prop === "default") return reactProxy;
      if (prop === "forwardRef" || prop === "memo") return (component) => component;
      if (prop === "createContext") {
        return (defaultValue) => ({
          _currentValue: defaultValue,
          Provider({ value, children }) {
            this._currentValue = value;
            return children ?? null;
          },
        });
      }
      if (!activeReact) {
        throw new Error(`React.${String(prop)} called outside harness`);
      }
      return activeReact[prop];
    },
  },
);

const rnMock = {
  AccessibilityInfo: { announceForAccessibility: () => {} },
  ActivityIndicator: makeHost("ActivityIndicator"),
  Image: makeHost("Image"),
  Pressable: makeHost("Pressable"),
  ScrollView: makeHost("ScrollView"),
  StyleSheet: {
    create: (styles) => styles,
    hairlineWidth: 1,
  },
  Text: makeHost("Text"),
  TextInput: makeHost("TextInput"),
  View: makeHost("View"),
};

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

let realTranslateForLocale = null;

Module._load = function (request, parent, ...rest) {
  if (request === "react") return reactProxy;
  if (request === "react/jsx-runtime") {
    return {
      jsx: (type, props) => ({ type, props: props ?? {} }),
      jsxs: (type, props) => ({ type, props: props ?? {} }),
      Fragment: "Fragment",
    };
  }
  if (request === "react-native") return rnMock;
  if (request.startsWith("react-native-")) {
    return new Proxy(
      { scheduleOnRN: (callback) => callback() },
      {
        get(target, prop) {
          if (prop in target) return target[prop];
          if (prop === "__esModule") return true;
          if (prop === "default") return target;
          return makeHost(String(prop));
        },
      },
    );
  }
  if (request === "react-native-safe-area-context") {
    return { useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) };
  }
  if (request === "expo-router") {
    return { useRouter: () => ({ push: () => {}, replace: () => {}, back: () => {} }) };
  }
  if (request === "expo-localization") {
    return { useLocales: () => [{ languageTag: "en-US" }] };
  }
  if (request === "lucide-react-native") {
    return new Proxy({}, { get: (_t, name) => makeHost(`Icon:${String(name)}`) });
  }
  if (request.startsWith("expo") || request.startsWith("@expo")) {
    return new Proxy(() => {}, { get: () => () => {} });
  }
  if (request === "@/infrastructure/database/client") {
    return { db: {} };
  }
  if (request === "@/hooks/use-app-theme") {
    return {
      useAppTheme: () => ({
        colors: {
          primary: "#000",
          onPrimary: "#fff",
          surface: "#fff",
          border: "#ccc",
          borderStrong: "#aaa",
          textPrimary: "#111",
          textSecondary: "#555",
          textMuted: "#888",
          info: "#00f",
          success: "#0a0",
          danger: "#f00",
        },
        spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24 },
        typography: {
          fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, display: 24 },
          lineHeight: { xs: 16, sm: 20, base: 22, lg: 24, display: 30 },
          fontWeight: { regular: "400", medium: "500", semibold: "600", bold: "700" },
        },
        borderRadius: { small: 4, medium: 8, large: 12, round: 999 },
        shadows: { card: {} },
      }),
      useThemeStyles: (factory) =>
        factory({
          colors: {
            primary: "#000",
            onPrimary: "#fff",
            surface: "#fff",
            border: "#ccc",
            borderStrong: "#aaa",
            textPrimary: "#111",
            textSecondary: "#555",
            textMuted: "#888",
            info: "#00f",
            success: "#0a0",
            danger: "#f00",
          },
          spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24 },
          typography: {
            fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, display: 24 },
            lineHeight: { xs: 16, sm: 20, base: 22, lg: 24, display: 30 },
            fontWeight: { regular: "400", medium: "500", semibold: "600", bold: "700" },
          },
          borderRadius: { small: 4, medium: 8, large: 12, round: 999 },
          shadows: { card: {} },
        }),
    };
  }
  if (request === "@/hooks/use-scroll-down-indicator") {
    return {
      useScrollDownIndicator: () => ({
        scrollRef: { current: null },
        canScrollDown: false,
        scrollToNext: () => {},
        scrollProps: {},
      }),
    };
  }
  if (request === "@/components" || request === "@/components/index") {
    return {
      AmountCalculatorField: makeHost("AmountCalculatorField"),
      AmountCalculatorModal: makeHost("AmountCalculatorModal"),
      ThemedSwitch: makeHost("ThemedSwitch"),
    };
  }
  if (request === "@/components/scroll-down-indicator") {
    return { ScrollDownIndicator: makeHost("ScrollDownIndicator") };
  }
  if (request === "@/components/keyboard-aware-form") {
    return { KeyboardAwareForm: makeHost("KeyboardAwareForm") };
  }
  if (request === "@/components/notification-modal") {
    return { NotificationModal: makeHost("NotificationModal") };
  }
  if (request === "@/modules/google-drive-backup") {
    return { GoogleDriveBackupPanel: makeHost("GoogleDriveBackupPanel") };
  }
  if (request === "@/modules/walkthrough") {
    return { WalkthroughRegistryProvider: makeHost("WalkthroughRegistryProvider") };
  }
  if (request === "@/modules/data-import") {
    return { DataImportScreenContent: makeHost("DataImportScreenContent") };
  }
  if (request === "@/modules/accounts") {
    const accountInput = originalLoad.call(
      this,
      path.join(root, "modules/accounts/utils/account-input.ts"),
      parent,
      ...rest,
    );
    return { openingAmountInput: accountInput.openingAmountInput };
  }
  if (request === "@/modules/notifications") {
    return {
      useNotificationSettings: () => ({
        settings: { dailyReminderEnabled: false },
        updateSetting: async () => ({ ok: true }),
      }),
    };
  }
  if (request === "@/modules/currencies") {
    const constants = originalLoad.call(
      this,
      path.join(root, "modules/currencies/constants/currency-preferences.constants.ts"),
      parent,
      ...rest,
    );
    return {
      ...constants,
      useCurrencyPreferences: () => ({
        preferences: {
          defaultCurrency: "PHP",
          displayCurrency: true,
          colorAmounts: true,
          negativeFormat: "minus",
          decimalFormat: "automatic",
        },
      }),
    };
  }
  if (request === "@/modules/onboarding/providers/workspace-provider") {
    return {
      useWorkspace: () => mockWorkspaceValue,
    };
  }
  if (request === "@/infrastructure/localization") {
    if (!realTranslateForLocale) {
      const translationsMod = originalLoad.call(
        this,
        path.join(root, "infrastructure/localization/services/background-localization.service.ts"),
        parent,
        ...rest,
      );
      realTranslateForLocale = translationsMod.translateForLocale;
    }
    return {
      SUPPORTED_LANGUAGES: [
        { code: "en", nativeName: "English" },
        { code: "fil", nativeName: "Filipino" },
        { code: "es", nativeName: "Español" },
      ],
      getSupportedLanguage: (code) => ({ code, nativeName: code }),
      resolveSupportedLocale: () => currentLocale,
      translateForLocale: realTranslateForLocale,
      useLanguageSelection: () => ({
        preference: currentLocale,
        pendingLanguage: null,
        saveError: null,
        selectLanguage: () => {},
        retrySave: () => {},
      }),
      useLocalization: () => ({
        locale: currentLocale,
        t: (key, params) => realTranslateForLocale(currentLocale, key, params),
      }),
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
require.extensions[".png"] = require.extensions[".jpg"] = (module) => {
  module.exports = "image";
};

const { OnboardingProgressDots } = require("@/modules/onboarding/components/onboarding-step-shell");
const {
  GuidedAccountStep,
  GuidedCurrencyStep,
  GuidedNotificationsStep,
} = require("@/modules/onboarding/components/guided-onboarding-steps");
const { SampleWorkspaceBanner } = require("@/modules/onboarding/components/sample-workspace-banner");
const { ManualSetupChecklist } = require("@/modules/onboarding/components/manual-setup-checklist");
const { OnboardingScreen } = require("@/modules/onboarding/screens/onboarding-screen");

function renderTree(element) {
  if (element === null || element === undefined || typeof element !== "object") {
    return element;
  }
  if (Array.isArray(element)) {
    return element.map(renderTree);
  }
  if (typeof element.type === "function") {
    const rendered = element.type(element.props ?? {});
    return renderTree(rendered);
  }
  if (element.props && "children" in element.props) {
    return {
      ...element,
      props: {
        ...element.props,
        children: renderTree(element.props.children),
      },
    };
  }
  return element;
}

function mount(Component, initialProps = {}) {
  const states = [];
  const refs = [];
  const effectDeps = [];
  let mounted = false;
  let stateIdx = 0;
  let refIdx = 0;
  let effectIdx = 0;
  let latestTree = null;
  let currentProps = initialProps;

  const reactShim = {
    useState(initial) {
      const idx = stateIdx++;
      if (!mounted) {
        states[idx] = typeof initial === "function" ? initial() : initial;
      }
      const setState = (next) => {
        const prev = states[idx];
        const value = typeof next === "function" ? next(prev) : next;
        if (!Object.is(prev, value)) {
          states[idx] = value;
          rerender();
        }
      };
      return [states[idx], setState];
    },
    useRef(initial) {
      const idx = refIdx++;
      if (!mounted) refs[idx] = { current: initial };
      return refs[idx];
    },
    useCallback(fn) {
      return fn;
    },
    useMemo(factory) {
      return factory();
    },
    useEffect(fn, deps) {
      const idx = effectIdx++;
      const prev = effectDeps[idx];
      const changed =
        !mounted ||
        !deps ||
        !prev ||
        deps.length !== prev.length ||
        deps.some((d, i) => !Object.is(d, prev[i]));
      if (changed) {
        effectDeps[idx] = deps;
        fn();
      }
    },
  };

  function rerender(nextProps = currentProps) {
    currentProps = nextProps;
    stateIdx = 0;
    refIdx = 0;
    effectIdx = 0;
    activeReact = reactShim;
    latestTree = renderTree({ type: Component, props: currentProps });
    mounted = true;
    return latestTree;
  }

  rerender(initialProps);

  return {
    get tree() {
      return latestTree;
    },
    rerender,
  };
}

function findAll(node, predicate, out = []) {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const child of node) findAll(child, predicate, out);
    return out;
  }
  if (predicate(node)) out.push(node);
  if (node.props && node.props.children !== undefined) {
    findAll(node.props.children, predicate, out);
  }
  return out;
}

function collectText(node, out = []) {
  if (node === null || node === undefined || typeof node === "boolean") return out;
  if (typeof node === "string" || typeof node === "number") {
    out.push(String(node));
    return out;
  }
  if (Array.isArray(node)) {
    for (const child of node) collectText(child, out);
    return out;
  }
  if (typeof node === "object" && node.props && node.props.children !== undefined) {
    collectText(node.props.children, out);
  }
  return out;
}

beforeEach(() => {
  currentLocale = "en";
  mockWorkspaceValue = {
    state: { status: "pending", mode: null, primaryCurrency: "PHP", setupStrategy: null },
    pendingResume: { explicitCurrency: null, importedAccountCount: 0, hasRetainedImport: false },
    busy: false,
    error: null,
    errorKey: null,
    personalSetupRequested: false,
    cancelPersonalSetup: () => {},
    clearError: () => {},
    completeManualSetup: async () => true,
    completeRecommendedSetup: async () => true,
    completeGuidedSetup: async () => true,
    loadSampleWorkspace: async () => true,
    requestPersonalSetup: () => {},
  };
});

test("ONB-F04: OnboardingProgressDots publishes localized label, progressbar role, and min/max/now values", () => {
  const expectations = {
    en: "Step 3 of 6",
    fil: "Hakbang 3 ng 6",
    es: "Paso 3 de 6",
  };
  for (const locale of ["en", "fil", "es"]) {
    currentLocale = locale;
    const mounted = mount(OnboardingProgressDots, { currentIndex: 2, total: 6 });
    const bar = mounted.tree;
    assert.equal(bar.props.accessible, true);
    assert.equal(bar.props.accessibilityRole, "progressbar");
    assert.equal(bar.props.accessibilityLabel, expectations[locale]);
    assert.deepEqual(bar.props.accessibilityValue, { min: 1, max: 6, now: 3 });
    for (const dot of bar.props.children) {
      assert.equal(dot.props.accessibilityElementsHidden, true);
      assert.equal(dot.props.importantForAccessibility, "no");
    }
  }
});

test("ONB-F04: GuidedCurrencyStep exposes selected state on currency rows and localizes Clear search", () => {
  currentLocale = "es";
  const mounted = mount(GuidedCurrencyStep, {
    selectedCode: "USD",
    onChange: () => {},
    onContinue: () => {},
  });

  const rows = findAll(
    mounted.tree,
    (n) => n.type === "Pressable" && n.props.accessibilityRole === "button" && n.props.accessibilityState,
  );
  const usdRow = rows.find((r) => collectText(r).includes("USD"));
  const phpRow = rows.find((r) => collectText(r).includes("PHP"));
  assert.ok(usdRow);
  assert.ok(phpRow);
  assert.deepEqual(usdRow.props.accessibilityState, { selected: true });
  assert.deepEqual(phpRow.props.accessibilityState, { selected: false });

  // Enter search text and confirm localized clear-search accessibility label.
  const searchInput = findAll(mounted.tree, (n) => n.type === "TextInput")[0];
  searchInput.props.onChangeText("US");
  const clearBtn = findAll(
    mounted.tree,
    (n) => n.type === "Pressable" && n.props.accessibilityLabel === "Borrar búsqueda",
  );
  assert.equal(clearBtn.length, 1);
});

test("ONB-F04: GuidedAccountStep exposes button role and selected state on account template chips", () => {
  const mounted = mount(GuidedAccountStep, {
    accountName: "Wallet",
    currencyCode: "USD",
    openingAmountMinor: 0,
    template: "bank",
    onChangeName: () => {},
    onChangeOpeningAmountMinor: () => {},
    onChangeTemplate: () => {},
    onContinue: () => {},
    busy: false,
  });

  const chips = findAll(
    mounted.tree,
    (n) => n.type === "Pressable" && n.props.accessibilityRole === "button" && n.props.accessibilityState?.selected !== undefined,
  );
  assert.equal(chips.length, 4);
  const selectedChips = chips.filter((c) => c.props.accessibilityState.selected === true);
  assert.equal(selectedChips.length, 1);
  assert.ok(collectText(selectedChips[0]).includes("Bank"));
});

test("ONB-F04: GuidedNotificationsStep exposes exactly one accessible switch for Daily Reminder", () => {
  currentLocale = "fil";
  const mounted = mount(GuidedNotificationsStep, {
    dailyReminderEnabled: true,
    onToggleDailyReminder: () => {},
    onContinue: () => {},
    busy: false,
  });

  const switches = findAll(
    mounted.tree,
    (n) => n.props && n.props.accessibilityRole === "switch",
  );
  assert.equal(switches.length, 1);
  assert.equal(switches[0].props.accessible, true);
  assert.equal(switches[0].props.accessibilityLabel, "Araw-araw na Paalala");
  assert.deepEqual(switches[0].props.accessibilityState, { checked: true, disabled: false });

  const innerSwitches = findAll(mounted.tree, (n) => n.type === "ThemedSwitch");
  assert.equal(innerSwitches.length, 1);
  assert.equal(innerSwitches[0].props.accessibilityLabel, undefined);

  const hiddenWrappers = findAll(
    mounted.tree,
    (n) =>
      n.type === "View" &&
      n.props.accessibilityElementsHidden === true &&
      n.props.importantForAccessibility === "no-hide-descendants" &&
      n.props.pointerEvents === "none",
  );
  assert.equal(hiddenWrappers.length, 1);
});

test("ONB-F04: SampleWorkspaceBanner and ManualSetupChecklist localize copy across en, fil, and es", () => {
  mockWorkspaceValue.state = {
    status: "completed",
    mode: "sample",
    primaryCurrency: "PHP",
    setupStrategy: null,
  };

  for (const [locale, expectedBanner, expectedChecklist] of [
    ["en", "Sample workspace", "Finish setting up your workspace"],
    ["fil", "Halimbawang workspace", "Tapusin ang pag-setup ng iyong workspace"],
    ["es", "Espacio de ejemplo", "Termina de configurar tu espacio"],
  ]) {
    currentLocale = locale;
    const banner = mount(SampleWorkspaceBanner);
    const bannerText = collectText(banner.tree).join(" ");
    assert.ok(bannerText.includes(expectedBanner), `Expected "${expectedBanner}" in ${locale} banner`);
    if (locale !== "en") {
      assert.equal(bannerText.includes("Sample workspace"), false);
      assert.equal(bannerText.includes("Start my setup"), false);
    }

    const checklist = mount(ManualSetupChecklist, {
      steps: [
        {
          id: "account",
          title: "Step 1",
          description: "Desc 1",
          complete: false,
          actionLabel: "Action 1",
          onPress: () => {},
        },
      ],
    });
    const checklistText = collectText(checklist.tree).join(" ");
    assert.ok(checklistText.includes(expectedChecklist), `Expected "${expectedChecklist}" in ${locale} checklist`);
  }
});

test("ONB-F04: OnboardingScreen localizes Sample/Manual/Recommended/Restore/Error branches and publishes truthful Back labels", () => {
  currentLocale = "es";
  mockWorkspaceValue.error = "The workspace could not be prepared.";
  mockWorkspaceValue.errorKey = "onboarding.workspacePrepareError";

  const mounted = mount(OnboardingScreen);

  // Error modal renders localized title & message in Spanish.
  const modal = findAll(mounted.tree, (n) => n.type === "NotificationModal")[0];
  assert.equal(modal.props.title, "No se pudo preparar el espacio de trabajo");
  assert.equal(modal.props.message, "No se pudo preparar el espacio de trabajo.");

  // Enter Sample preview -> Spanish copy & Back announces return to Welcome.
  const sampleBtn = findAll(
    mounted.tree,
    (n) => n.type === "Pressable" && collectText(n).includes("Ver un espacio de ejemplo"),
  )[0];
  sampleBtn.props.onPress();
  const sampleText = collectText(mounted.tree).join(" ");
  assert.ok(sampleText.includes("Explorar un espacio de ejemplo"));
  assert.ok(sampleText.includes("Abrir espacio de ejemplo"));
  assert.equal(sampleText.includes("Explore a sample workspace"), false);
  const backOnSample = findAll(
    mounted.tree,
    (n) => n.type === "Pressable" && collectText(n).includes("Atrás"),
  )[0];
  assert.equal(backOnSample.props.accessibilityLabel, "Volver a las opciones de bienvenida");

  // Back to Welcome -> enter Guided flow -> Nickname (Back -> Welcome) -> Language (Back -> Previous step).
  backOnSample.props.onPress();
  const getStartedBtn = findAll(
    mounted.tree,
    (n) => n.type === "Pressable" && collectText(n).includes("Empezar"),
  )[0];
  getStartedBtn.props.onPress();
  const backOnNickname = findAll(
    mounted.tree,
    (n) => n.type === "Pressable" && collectText(n).includes("Atrás"),
  )[0];
  assert.equal(backOnNickname.props.accessibilityLabel, "Volver a las opciones de bienvenida");

  const continueOnNickname = findAll(
    mounted.tree,
    (n) => n.type === "Pressable" && collectText(n).includes("Continuar"),
  )[0];
  continueOnNickname.props.onPress();
  const backOnLanguage = findAll(
    mounted.tree,
    (n) => n.type === "Pressable" && collectText(n).includes("Atrás"),
  )[0];
  assert.equal(backOnLanguage.props.accessibilityLabel, "Volver al paso anterior");

  // Sample exit hub renders Spanish copy and localized Return to sample workspace label.
  mockWorkspaceValue = {
    ...mockWorkspaceValue,
    state: { status: "completed", mode: "sample", primaryCurrency: "PHP", setupStrategy: null },
    personalSetupRequested: true,
    error: null,
    errorKey: null,
  };
  const exitHub = mount(OnboardingScreen);
  const exitText = collectText(exitHub.tree).join(" ");
  assert.ok(exitText.includes("Inicia tu espacio personal"));
  assert.equal(exitText.includes("Start your personal workspace"), false);
  const returnToSample = findAll(
    exitHub.tree,
    (n) => n.type === "Pressable" && n.props.accessibilityLabel === "Volver al espacio de ejemplo",
  );
  assert.equal(returnToSample.length, 1);
});
