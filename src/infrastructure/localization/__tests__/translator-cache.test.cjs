const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const { performance } = require("node:perf_hooks");
const ts = require("typescript");

const root = path.resolve(__dirname, "../../..");

let constructionCount = 0;
let constructorArgCounts = [];
let storedPreference = "en";
let deviceLanguageCode = "en";
let activeReact = null;

const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

function createElement(type, props, ...children) {
  return {
    type,
    props: {
      ...(props || {}),
      children:
        children.length === 0
          ? props?.children
          : children.length === 1
            ? children[0]
            : children,
    },
  };
}

const jsxRuntimeShim = {
  jsx: (type, props) => createElement(type, props),
  jsxs: (type, props) => createElement(type, props),
  Fragment: Symbol.for("react.fragment"),
};

const reactProxy = new Proxy(
  {},
  {
    get(_target, prop) {
      if (prop === "__esModule") return true;
      if (prop === "default") return reactProxy;
      if (prop === "createElement") return createElement;
      if (prop === "createContext") {
        return (defaultValue) => ({
          _currentValue: defaultValue,
          Provider: "Context.Provider",
        });
      }
      if (prop === "Fragment") return Symbol.for("react.fragment");
      if (!activeReact) {
        throw new Error(`React hook ${String(prop)} called outside harness`);
      }
      return activeReact[prop];
    },
  },
);

const RealI18nModule = require("i18n-js");
const RealI18n = RealI18nModule.I18n;

class InstrumentedI18n extends RealI18n {
  constructor(...args) {
    constructionCount += 1;
    constructorArgCounts.push(args.length);
    super(...args);
  }
}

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
  if (request === "react/jsx-runtime") return jsxRuntimeShim;
  if (request === "i18n-js") {
    return { ...RealI18nModule, I18n: InstrumentedI18n };
  }
  if (request === "expo-localization") {
    return {
      useLocales: () => [{ languageCode: deviceLanguageCode }],
      getLocales: () => [{ languageCode: deviceLanguageCode }],
    };
  }
  if (
    request ===
    "@/infrastructure/localization/services/language-preference.service"
  ) {
    return {
      getLanguagePreference: () => storedPreference,
      setLanguagePreference: (next) => {
        storedPreference = next;
      },
      resolveSupportedLocale: (pref, deviceCode) => {
        if (pref !== "system") return pref;
        const normalized = deviceCode?.toLowerCase();
        if (normalized === "tl") return "fil";
        if (normalized === "en" || normalized === "fil" || normalized === "es") {
          return normalized;
        }
        return "en";
      },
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

const { translations } = require("@/infrastructure/localization/translations");
const {
  getI18nForLocale,
} = require("@/infrastructure/localization/utils/translator-cache");
const {
  LocalizationProvider,
} = require("@/infrastructure/localization/localization-provider");
const {
  formatMonthNameForLocale,
  translateForLocale,
} = require("@/infrastructure/localization/services/background-localization.service");

function mountProviderHarness() {
  let states = [];
  let memos = [];
  let callbacks = [];
  let mounted = false;
  let stateIndex = 0;
  let memoIndex = 0;
  let callbackIndex = 0;
  let latestValue = null;

  const depsChanged = (prev, next) => {
    if (!prev || !next || prev.length !== next.length) return true;
    for (let i = 0; i < prev.length; i += 1) {
      if (!Object.is(prev[i], next[i])) return true;
    }
    return false;
  };

  const reactShim = {
    createElement,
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
    useMemo(factory, deps) {
      const idx = memoIndex++;
      if (!mounted || depsChanged(memos[idx]?.deps, deps)) {
        memos[idx] = { deps, value: factory() };
      }
      return memos[idx].value;
    },
    useCallback(fn, deps) {
      const idx = callbackIndex++;
      if (!mounted || depsChanged(callbacks[idx]?.deps, deps)) {
        callbacks[idx] = { deps, value: fn };
      }
      return callbacks[idx].value;
    },
  };

  function render() {
    stateIndex = 0;
    memoIndex = 0;
    callbackIndex = 0;
    activeReact = reactShim;
    const tree = LocalizationProvider({ children: null });
    mounted = true;
    latestValue = tree.props.value;
    return latestValue;
  }

  render();

  return {
    get value() {
      return latestValue;
    },
    render,
  };
}

test("LOC-F05: lazily creates at most one zero-clone I18n instance per locale and shares it across LocalizationProvider and background localization", () => {
  storedPreference = "en";
  deviceLanguageCode = "en";

  const start = performance.now();
  const provider = mountProviderHarness();

  // Only "en" should be lazily created on startup
  assert.equal(constructionCount, 1);
  assert.deepEqual(constructorArgCounts, [0]);

  const enInstance = getI18nForLocale("en");
  assert.equal(enInstance.translations, translations);
  assert.equal(constructionCount, 1);

  const capturedEnT = provider.value.t;
  assert.equal(capturedEnT("navigation.language"), "Language");

  // Switch en -> fil -> es -> en -> fil -> es -> system(en)
  provider.value.setLanguagePreference("fil");
  assert.equal(constructionCount, 2);
  const capturedFilT = provider.value.t;
  assert.equal(capturedFilT("navigation.language"), "Wika");

  provider.value.setLanguagePreference("es");
  assert.equal(constructionCount, 3);
  const capturedEsT = provider.value.t;
  assert.equal(capturedEsT("navigation.language"), "Idioma");

  // Revisiting all locales and calling background helpers must trigger ZERO additional constructions
  for (let round = 0; round < 10; round += 1) {
    provider.value.setLanguagePreference("en");
    provider.value.setLanguagePreference("fil");
    provider.value.setLanguagePreference("es");
    provider.value.setLanguagePreference("system");
  }
  const elapsedMs = performance.now() - start;

  assert.equal(
    constructionCount,
    3,
    "Expected exactly 3 lazy I18n constructions total across 40+ transitions",
  );
  assert.deepEqual(
    constructorArgCounts,
    [0, 0, 0],
    "Expected zero-arg I18n() constructor calls without lodash/merge catalog cloning",
  );

  // Background localization must reuse the exact same cached instances
  assert.equal(translateForLocale("en", "navigation.language"), "Language");
  assert.equal(translateForLocale("fil", "navigation.language"), "Wika");
  assert.equal(translateForLocale("es", "navigation.language"), "Idioma");
  assert.equal(constructionCount, 3);

  // All three cached instances share the immutable translations reference
  assert.equal(getI18nForLocale("en").translations, translations);
  assert.equal(getI18nForLocale("fil").translations, translations);
  assert.equal(getI18nForLocale("es").translations, translations);

  // Captured t closures must preserve their original locale semantics after subsequent switches
  assert.equal(capturedEnT("navigation.language"), "Language");
  assert.equal(capturedFilT("navigation.language"), "Wika");
  assert.equal(capturedEsT("navigation.language"), "Idioma");

  // Interpolation and fallback remain intact across all three locales
  assert.equal(
    capturedEnT("language.systemDefaultDescription", { language: "Español" }),
    "Currently Español",
  );
  assert.equal(
    capturedFilT("language.systemDefaultDescription", { language: "English" }),
    "Kasalukuyang English",
  );
  assert.equal(
    capturedEsT("language.systemDefaultDescription", { language: "Filipino" }),
    "Actualmente Filipino",
  );
  assert.equal(
    formatMonthNameForLocale(new Date(2026, 0, 15), "es"),
    translations.es.budgets.months.january,
  );
  assert.equal(
    formatMonthNameForLocale(new Date(2026, 0, 15), "fil"),
    translations.fil.budgets.months.january,
  );

  // Even 3 first-time constructions + 40 provider switches should be far below a single 16.6ms frame
  assert.ok(
    elapsedMs < 16.6,
    `Expected 3 lazy constructions + 40 switches to finish under 16.6ms, got ${elapsedMs.toFixed(2)}ms`,
  );
});
