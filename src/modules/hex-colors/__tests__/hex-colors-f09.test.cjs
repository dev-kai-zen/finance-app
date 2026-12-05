const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "../../..");
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};
require.extensions[".ts"] = (module, filename) => {
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: filename,
  }).outputText;
  module._compile(code, filename);
};

const managerSource = fs.readFileSync(
  path.resolve(__dirname, "../components/hex-colors-modal.tsx"),
  "utf8",
);
const formSource = fs.readFileSync(
  path.resolve(__dirname, "../components/hex-color-form-modal.tsx"),
  "utf8",
);
const localeRoots = ["en", "fil", "es"].map((locale) =>
  path.resolve(
    __dirname,
    `../../../infrastructure/localization/translations/locales/${locale}/hex-colors.ts`,
  ),
);

test("HEX-F09: palette manager and form use hexColors translation keys", () => {
  assert.match(managerSource, /useLocalization\(\)/);
  assert.match(managerSource, /t\("hexColors\.managerTitle"\)/);
  assert.doesNotMatch(managerSource, />Hex Color Palette</);
  assert.match(formSource, /useLocalization\(\)/);
  assert.match(formSource, /t\("hexColors\.form\.newTitle"\)/);
  assert.doesNotMatch(formSource, />New Custom Color</);
});

test("HEX-F09: en, fil, and es hexColors catalogs are registered", () => {
  for (const locale of ["en", "fil", "es"]) {
    const indexSource = fs.readFileSync(
      path.resolve(
        __dirname,
        `../../../infrastructure/localization/translations/locales/${locale}/index.ts`,
      ),
      "utf8",
    );
    assert.match(indexSource, /hexColors/);
  }
  for (const file of localeRoots) {
    const catalog = fs.readFileSync(file, "utf8");
    assert.match(catalog, /managerTitle:/);
    assert.match(catalog, /errors:\s*\{/);
    assert.match(catalog, /warnings:\s*\{/);
  }
});

test("HEX-F09: service errors map to hexColors.errors via resolver", () => {
  const resolverSource = fs.readFileSync(
    path.resolve(__dirname, "../utils/resolve-hex-color-error-message.ts"),
    "utf8",
  );
  assert.match(resolverSource, /hexColors\.errors\.proRequired/);
  assert.match(resolverSource, /hexColors\.errors\.inUse/);

  const { HEX_COLOR_ERROR_CODE, HexColorError } = require(
    "../constants/hex-color-errors.ts",
  );
  const { resolveHexColorErrorMessage } = require(
    "../utils/resolve-hex-color-error-message.ts",
  );
  const t = (key, options = {}) =>
  {
    if (key === "hexColors.usage.goals") {
      return options.count === 1 ? "1 goal" : `${options.count} goals`;
    }
    if (key === "hexColors.usage.joinAnd") return " and ";
    if (key === "hexColors.errors.inUse") {
      return `BLOCKED:${options.name}:${options.usageList}`;
    }
    return key;
  };

  const message = resolveHexColorErrorMessage(
    new HexColorError(HEX_COLOR_ERROR_CODE.IN_USE, {
      name: "Audit",
      goals: 1,
    }),
    t,
  );
  assert.equal(message, "BLOCKED:Audit:1 goal");
});