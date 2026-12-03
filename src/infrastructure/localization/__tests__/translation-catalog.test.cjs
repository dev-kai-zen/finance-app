const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const { I18n } = require("i18n-js");
const { getPlaceholderNames, validateTranslations } = require("../../../../scripts/validate-translations.cjs");

function writeFixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "translation-catalog-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const write = (file, source) => {
    const filename = path.join(root, file);
    fs.mkdirSync(path.dirname(filename), { recursive: true });
    fs.writeFileSync(filename, source);
  };

  write("constants/localization.constants.ts", `
    export const DEFAULT_LOCALE = "en";
    export const SUPPORTED_LOCALE_CODES = ["en", "es"];
  `);
  write("translations/index.ts", `
    import { en } from "./locales/en";
    import { es } from "./locales/es";
    export const translations = { en, es };
  `);
  for (const locale of ["en", "es"]) {
    write(`translations/locales/${locale}/index.ts`, `
      import { common } from "./common";
      export const ${locale} = { common };
    `);
  }
  write("translations/locales/en/common.ts", `
    export const common = { title: "Hello %{name} from %{city}", button: { close: "Close" } };
  `);
  write("translations/locales/es/common.ts", `
    export const common = { title: "{{city}}: %{name}, %{name}", button: { close: "Cerrar" } };
  `);

  return { root, write };
}

test("all bundled keys resolve in their own locale and compatibility exports share the catalogs", () => {
  const { translations, leavesByLocale, load } = validateTranslations();
  for (const [locale, leaves] of leavesByLocale) {
    assert.equal(load(`translations/${locale}.ts`)[locale], translations[locale]);
    const translator = new I18n(translations, { locale, enableFallback: false });
    for (const [key, source] of leaves) {
      const options = Object.fromEntries(getPlaceholderNames(source).map((name, index) => [name, `__value_${index}__`]));
      const result = translator.t(key, options);
      const location = `${locale} ${key}`;
      assert.equal(typeof result, "string", location);
      assert.doesNotMatch(result, /\[missing\b/, location);
      assert.deepEqual(getPlaceholderNames(result), [], location);
      for (const sentinel of Object.values(options)) {
        assert.ok(result.includes(sentinel), `${location} did not interpolate ${sentinel}`);
      }
      if (Object.keys(options).length === 0) {
        assert.equal(result, source, location);
      }
    }
  }

  const translator = new I18n(translations, { locale: "es", enableFallback: false });
  assert.equal(translator.t("language.systemDefaultDescription", { language: "Filipino" }), "Actualmente Filipino");
});

test("an isolated translator resolves a missing locale key to English with interpolation", () => {
  const translator = new I18n({
    en: { greeting: "Hello %{name} from {{city}}" },
    es: {},
  }, { locale: "es", defaultLocale: "en", enableFallback: true });
  const options = { name: "Ana", city: "Manila" };
  assert.equal(translator.t("greeting", options), "Hello Ana from Manila");
  translator.enableFallback = false;
  assert.match(translator.t("greeting", options), /missing/);
});

test("validation allows reordering and repeating names across both interpolation forms", (t) => {
  const { root } = writeFixture(t);
  assert.doesNotThrow(() => validateTranslations(root));
});

const invalidCatalogs = [
  ["a missing key", `{ title: "%{name} %{city}" }`, /es missing key common\.button/],
  ["an extra key", `{ title: "%{name} %{city}", button: { close: "Cerrar", open: "Abrir" } }`, /es extra key common\.button\.open/],
  ["a string/object mismatch", `{ title: "%{name} %{city}", button: "Cerrar" }`, /es common\.button expected an object/],
  ["a duplicate property", `{ title: "Hola", "title": "Hola", button: { close: "Cerrar" } }`, /es[\\/]common\.ts:\d+ duplicate property "title"/],
  ["a blank leaf", `{ title: "  ", button: { close: "Cerrar" } }`, /es common\.title blank translation/],
  ["an invalid leaf", `{ title: 100, button: { close: "Cerrar" } }`, /es common\.title expected a string/],
  ["a changed placeholder", `{ title: "{{phone}}: %{name}", button: { close: "Cerrar" } }`, /es common\.title placeholder names differ/],
  ["a dotted property", `{ "button.close": "Cerrar" }`, /es common invalid property "button\.close"/],
];

for (const [label, object, expected] of invalidCatalogs) {
  test(`validation rejects ${label}`, (t) => {
    const { root, write } = writeFixture(t);
    write("translations/locales/es/common.ts", `export const common = ${object};`);
    assert.throws(() => validateTranslations(root), expected);
  });
}

test("validation rejects a missing locale feature file", (t) => {
  const { root } = writeFixture(t);
  fs.unlinkSync(path.join(root, "translations/locales/es/common.ts"));
  assert.throws(() => validateTranslations(root), /translations\/locales\/es missing file common\.ts/);
});

test("validation rejects an unregistered supported locale", (t) => {
  const { root, write } = writeFixture(t);
  write("translations/index.ts", `
    import { en } from "./locales/en";
    export const translations = { en };
  `);
  assert.throws(() => validateTranslations(root), /translations\/index\.ts missing registered locale es/);
});
