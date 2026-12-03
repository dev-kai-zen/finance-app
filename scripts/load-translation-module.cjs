const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const localizationRoot = path.resolve(__dirname, "../src/infrastructure/localization");

function checkObjectProperties(sourceFile, filename) {
  function visit(node) {
    if (ts.isObjectLiteralExpression(node)) {
      const names = new Set();
      for (const property of node.properties) {
        const { name } = property;
        const { line } = sourceFile.getLineAndCharacterOfPosition(property.getStart());
        const location = `${filename}:${line + 1}`;
        if (
          (!ts.isPropertyAssignment(property) && !ts.isShorthandPropertyAssignment(property)) ||
          (!ts.isIdentifier(name) && !ts.isStringLiteral(name) && !ts.isNumericLiteral(name))
        ) {
          throw new Error(`${location} must use explicit translation properties`);
        }
        if (name.text === "__proto__") {
          throw new Error(`${location} invalid property "__proto__"`);
        }
        if (names.has(name.text)) {
          throw new Error(`${location} duplicate property "${name.text}"`);
        }
        names.add(name.text);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(sourceFile);
  return sourceFile;
}

function createTranslationLoader(root = localizationRoot) {
  const cache = new Map();

  function load(request, from = root) {
    const base = path.resolve(from, request);
    const relative = path.relative(root, base).split(path.sep).join("/");
    const isCatalog = relative.startsWith("translations/");
    if (!isCatalog && relative !== "constants/localization.constants.ts") {
      throw new Error(`Unexpected translation module ${relative}`);
    }

    const candidates = base.endsWith(".ts") ? [base] : [`${base}.ts`, path.join(base, "index.ts")];
    const filename = candidates.find((candidate) => fs.statSync(candidate, { throwIfNoEntry: false })?.isFile());
    if (!filename) {
      throw new Error(`Missing translation module ${relative}`);
    }
    if (cache.has(filename)) return cache.get(filename);

    const { outputText, diagnostics } = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
      fileName: filename,
      reportDiagnostics: true,
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
      transformers: isCatalog ? {
        before: [() => (sourceFile) => checkObjectProperties(sourceFile, path.relative(root, filename))],
      } : undefined,
    });
    const diagnostic = diagnostics.find(({ category }) => category === ts.DiagnosticCategory.Error);
    if (diagnostic) {
      const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, " ");
      throw new Error(`${path.relative(root, filename)}: ${message}`);
    }
    const exports = {};
    const evaluate = vm.compileFunction(outputText, ["exports", "require"], { filename });
    evaluate(exports, (specifier) => {
      if (!specifier.startsWith("./") && !specifier.startsWith("../")) {
        throw new Error(`Unexpected import "${specifier}" in ${relative}`);
      }
      return load(specifier, path.dirname(filename));
    });
    cache.set(filename, exports);
    return exports;
  }

  return load;
}

const loadTranslationModule = createTranslationLoader();

function loadTranslations() {
  return loadTranslationModule("translations/index.ts").translations;
}

module.exports = { localizationRoot, createTranslationLoader, loadTranslations };
