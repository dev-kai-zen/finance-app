const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "../../..");

let listHexColorsCalls = 0;

const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

const createMock = () => {
  const fn = () => createMock();
  return new Proxy(fn, {
    get: (_target, prop) => {
      if (prop === Symbol.toPrimitive) return () => "";
      if (prop === "create") return (s) => s || {};
      return createMock();
    },
  });
};

const originalLoad = Module._load;
Module._load = function (request, parent, ...args) {
  if (request === "@/modules/hex-colors") {
    const { resolveHexColor } = require("../utils/resolve-hex-color.ts");
    return {
      listHexColors: () => {
        listHexColorsCalls += 1;
        return [
          {
            id: "hex_custom_probe",
            name: "Probe",
            hex: "#AABBCC",
            isSystem: false,
          },
        ];
      },
      resolveHexColor,
    };
  }
  if (
    request.startsWith("expo") ||
    request.startsWith("@expo") ||
    request.startsWith("react-native") ||
    request.startsWith("react") ||
    request === "lucide-react-native"
  ) {
    return createMock();
  }
  return originalLoad.call(this, request, parent, ...args);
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

const theme = {
  colors: {
    categorical: {
      teal: "#0D9488",
      slate: "#94A3B8",
      blue: "#2563EB",
    },
  },
};

const { accountColor } = require(
  "@/modules/accounts/constants/account-appearance.constants.ts",
);

const pickerSources = [
  "../../accounts/components/account-type-picker-modal.tsx",
  "../../accounts/components/account-picker-modal.tsx",
  "../../accounts/components/fund-groups-modal.tsx",
  "../../chat-with-kai/components/kai-account-picker-modal.tsx",
  "../../goals/components/goal-account-picker-modal.tsx",
].map((relative) =>
  fs.readFileSync(path.resolve(__dirname, relative), "utf8"),
);

test("HEX-F06: literal and theme keys skip listHexColors (Probe I — 20 calls)", () => {
  listHexColorsCalls = 0;
  for (let i = 0; i < 20; i += 1) {
    assert.equal(accountColor(theme, "#123456"), "#123456");
  }
  assert.equal(listHexColorsCalls, 0);

  listHexColorsCalls = 0;
  for (let i = 0; i < 20; i += 1) {
    assert.equal(accountColor(theme, "teal"), "#0D9488");
    assert.equal(accountColor(theme, "color_blue"), "#2563EB");
  }
  assert.equal(listHexColorsCalls, 0);
});

test("HEX-F06: preloaded palette resolves custom IDs without listHexColors", () => {
  listHexColorsCalls = 0;
  const preload = [
    {
      id: "hex_custom_probe",
      name: "Probe",
      hex: "#AABBCC",
      isSystem: false,
    },
  ];
  for (let i = 0; i < 100; i += 1) {
    assert.equal(
      accountColor(theme, "hex_custom_probe", { colors: preload }),
      "#AABBCC",
    );
  }
  assert.equal(listHexColorsCalls, 0);
});

test("HEX-F06: catalog lookup still works when preload is omitted", () => {
  listHexColorsCalls = 0;
  assert.equal(accountColor(theme, "hex_custom_probe"), "#AABBCC");
  assert.equal(listHexColorsCalls, 1);
});

test("HEX-F06: account picker surfaces pass provider snapshot into accountColor", () => {
  for (const source of pickerSources) {
    assert.match(source, /useHexColorsState\(\)/);
    assert.match(source, /accountColor\([\s\S]*colors:\s*hexColorsList/);
  }
});