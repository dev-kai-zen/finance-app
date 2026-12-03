const fs = require("node:fs");
const path = require("node:path");
const { I18n } = require("i18n-js");
const { createTranslationLoader, localizationRoot } = require("./load-translation-module.cjs");

const { placeholder } = new I18n();

function getPlaceholderNames(value) {
  return [...new Set(Array.from(value.matchAll(placeholder), (match) => match[1]))].sort();
}

function checkSameEntries(expected, actual, location, description) {
  const entries = new Set(actual);
  for (const key of expected) {
    if (!entries.delete(key)) {
      throw new Error(`${location} missing ${description} ${key}`);
    }
  }
  if (entries.size) {
    throw new Error(`${location} extra ${description} ${[...entries].join(", ")}`);
  }
}

function isCatalogObject(value) {
  return value !== null && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype;
}

function collectNodes(value, locale, prefix = "", nodes = new Map()) {
  const location = `${locale} ${prefix || "catalog"}`;
  if (!isCatalogObject(value) || !Object.keys(value).length) {
    throw new Error(`${location} expected a non-empty translation object`);
  }

  for (const [key, child] of Object.entries(value)) {
    const keyPath = prefix ? `${prefix}.${key}` : key;
    if (!key.trim() || key.includes(".")) {
      throw new Error(`${location} invalid property ${JSON.stringify(key)}`);
    }
    if (isCatalogObject(child)) {
      nodes.set(keyPath, null);
      collectNodes(child, locale, keyPath, nodes);
    } else if (typeof child !== "string") {
      throw new Error(`${locale} ${keyPath} expected a string or translation object`);
    } else if (!child.trim()) {
      throw new Error(`${locale} ${keyPath} blank translation`);
    } else {
      nodes.set(keyPath, child);
    }
  }

  return nodes;
}

function compareCatalogs(english, candidate, locale) {
  for (const [key, value] of english) {
    if (!candidate.has(key)) {
      throw new Error(`${locale} missing key ${key}`);
    }
    const translated = candidate.get(key);
    if (typeof value !== typeof translated) {
      throw new Error(`${locale} ${key} expected ${value === null ? "an object" : "a string"}`);
    }
    if (value !== null) {
      const names = getPlaceholderNames(value);
      const translatedNames = getPlaceholderNames(translated);
      if (names.length !== translatedNames.length || names.some((name, index) => name !== translatedNames[index])) {
        throw new Error(`${locale} ${key} placeholder names differ: expected [${names.join(", ")}], found [${translatedNames.join(", ")}]`);
      }
    }
  }
  checkSameEntries(english.keys(), candidate.keys(), locale, "key");
}

function checkFeatureFiles(load, locale, files, catalog, englishNamespaces) {
  const owners = new Map();
  for (const file of files) {
    const location = `translations/locales/${locale}/${file}`;
    const feature = load(location);
    const namespaces = Object.keys(feature).sort();
    if (!namespaces.length) {
      throw new Error(`${location} must export a namespace`);
    }
    if (locale === "en") {
      englishNamespaces.set(file, namespaces);
    } else {
      checkSameEntries(englishNamespaces.get(file), namespaces, location, "namespace");
    }
    for (const namespace of namespaces) {
      if (owners.has(namespace)) {
        throw new Error(`${location} duplicate namespace ${namespace}, also exported by ${owners.get(namespace)}`);
      }
      if (!Object.hasOwn(catalog, namespace) || catalog[namespace] !== feature[namespace]) {
        throw new Error(`${location} namespace ${namespace} must be used in the locale catalog`);
      }
      owners.set(namespace, file);
    }
  }
  checkSameEntries(Object.keys(catalog), owners.keys(), locale, "feature namespace");
}

function validateTranslations(root = localizationRoot) {
  const load = createTranslationLoader(root);
  const { DEFAULT_LOCALE, SUPPORTED_LOCALE_CODES } = load("constants/localization.constants.ts");
  if (DEFAULT_LOCALE !== "en" || !SUPPORTED_LOCALE_CODES.includes("en")) {
    throw new Error("English must be registered as the default locale");
  }

  const localesRoot = path.join(root, "translations/locales");
  const directories = fs.readdirSync(localesRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  checkSameEntries(SUPPORTED_LOCALE_CODES, directories, "translations/locales", "locale directory");

  const locales = ["en", ...SUPPORTED_LOCALE_CODES.filter((locale) => locale !== "en")];
  const filesByLocale = new Map(locales.map((locale) => [locale,
    fs.readdirSync(path.join(localesRoot, locale), { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
      .map((entry) => entry.name)
      .sort(),
  ]));
  const englishFiles = filesByLocale.get("en");
  if (!englishFiles.includes("index.ts")) {
    throw new Error("translations/locales/en missing file index.ts");
  }
  for (const [locale, files] of filesByLocale) {
    checkSameEntries(englishFiles, files, `translations/locales/${locale}`, "file");
  }

  const { translations } = load("translations/index.ts");
  if (!isCatalogObject(translations)) {
    throw new Error("translations/index.ts must export the translations registry object");
  }
  checkSameEntries(locales, Object.keys(translations), "translations/index.ts", "registered locale");

  const english = collectNodes(translations.en, "en");
  const englishNamespaces = new Map();
  const leavesByLocale = new Map();
  const featureFiles = englishFiles.filter((file) => file !== "index.ts");
  for (const locale of locales) {
    const nodes = locale === "en" ? english : collectNodes(translations[locale], locale);
    if (locale !== "en") compareCatalogs(english, nodes, locale);
    checkFeatureFiles(load, locale, featureFiles, translations[locale], englishNamespaces);
    leavesByLocale.set(locale, new Map([...nodes].filter(([, value]) => value !== null)));
  }

  return { translations, leavesByLocale, load };
}

if (require.main === module) {
  try {
    const { leavesByLocale } = validateTranslations();
    const counts = [...leavesByLocale].map(([locale, leaves]) => `${locale}: ${leaves.size}`);
    console.log(`Translation catalogs passed validation (${counts.join(", ")}).`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { getPlaceholderNames, validateTranslations };
