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

const providerSource = fs.readFileSync(
  path.resolve(__dirname, "../providers/hex-colors-provider.tsx"),
  "utf8",
);
const resolveSource = fs.readFileSync(
  path.resolve(__dirname, "../utils/resolve-hex-color.ts"),
  "utf8",
);

test("HEX-F07: provider defers initial catalog read and splits state from dispatch", () => {
  assert.match(providerSource, /scheduleAfterPaint/);
  assert.match(providerSource, /HexColorsStateContext/);
  assert.match(providerSource, /HexColorsDispatchContext/);
  assert.match(providerSource, /areHexColorSnapshotsEqual/);
  assert.match(providerSource, /refreshAfterMutation[\s\S]*showLoading:\s*false/);
  assert.doesNotMatch(
    providerSource,
    /useEffect\(\(\) => \{\s*refresh\(\);\s*\}/,
    "mount refresh must be deferred after paint",
  );
});

test("HEX-F07: resolver uses memoized lookup index for catalog snapshots", () => {
  assert.match(resolveSource, /getHexColorLookupIndex/);
  assert.match(resolveSource, /lookupHexColorInIndex/);
});

test("HEX-F07: snapshot equality preserves array reference when catalog unchanged", () => {
  const { areHexColorSnapshotsEqual } = require("../utils/hex-color-snapshot-equal.ts");
  const snapshot = [
    {
      id: "color_blue",
      name: "Blue",
      hex: "#2563EB",
      isSystem: true,
      createdAt: new Date(0),
      updatedAt: new Date(0),
    },
  ];
  const next = [
    {
      id: "color_blue",
      name: "Blue",
      hex: "#2563EB",
      isSystem: true,
      createdAt: new Date(1),
      updatedAt: new Date(1),
    },
  ];
  assert.equal(areHexColorSnapshotsEqual(snapshot, next), true);

  let listHexColorsCalls = 0;
  let stored = snapshot;
  const refresh = (previous, fetched) => {
    listHexColorsCalls += 1;
    return areHexColorSnapshotsEqual(previous, fetched) ? previous : fetched;
  };
  stored = refresh(stored, next);
  assert.equal(listHexColorsCalls, 1);
  assert.equal(stored, snapshot);
});

test("HEX-F07: lookup index resolves legacy keys like linear scan", () => {
  const { resolveHexColor } = require("../utils/resolve-hex-color.ts");
  const colors = [
    { id: "color_teal", name: "Teal", hex: "#0D9488", isSystem: true },
    { id: "hex_custom", name: "Custom", hex: "#AABBCC", isSystem: false },
  ];
  const theme = {
    colors: {
      categorical: { slate: "#94A3B8", blue: "#2563EB" },
    },
  };

  assert.equal(resolveHexColor("teal", { colors, theme }), "#0D9488");
  assert.equal(resolveHexColor("color_teal", { colors, theme }), "#0D9488");
  assert.equal(resolveHexColor("hex_custom", { colors, theme }), "#AABBCC");
  assert.equal(resolveHexColor("#AABBCC", { colors, theme }), "#AABBCC");
  assert.equal(resolveHexColor("blue", { colors, theme }), "#2563EB");
});

test("HEX-F07: read-heavy pickers subscribe to palette state context only", () => {
  const pickerPaths = [
    "../../accounts/components/account-type-picker-modal.tsx",
    "../../accounts/components/account-picker-modal.tsx",
    "../../goals/components/goal-account-picker-modal.tsx",
  ].map((relative) =>
    fs.readFileSync(path.resolve(__dirname, relative), "utf8"),
  );

  for (const source of pickerPaths) {
    assert.match(source, /useHexColorsState\(\)/);
    assert.doesNotMatch(source, /\buseHexColors\(\)/);
  }
});