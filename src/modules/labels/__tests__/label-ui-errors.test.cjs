const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");

const root = path.resolve(__dirname, "../../..");

test("LAB-F07: useLabelMutations captures service failures into error state", () => {
  const mutationsSrc = fs.readFileSync(
    path.join(root, "modules/labels/hooks/use-label-mutations.ts"),
    "utf8",
  );
  assert.match(mutationsSrc, /const clearError = \(\) => setError\(null\)/);
  assert.match(mutationsSrc, /setError\(msg\)/);
  assert.match(mutationsSrc, /Failed to create label/);
  assert.match(mutationsSrc, /Failed to update label/);
  assert.match(mutationsSrc, /Failed to delete label/);
});

test("LAB-F07: picker and manager wire load/mutation errors to UI", () => {
  const picker = fs.readFileSync(
    path.join(root, "modules/labels/components/label-picker-modal.tsx"),
    "utf8",
  );
  const manager = fs.readFileSync(
    path.join(root, "modules/labels/components/labels-manager-modal.tsx"),
    "utf8",
  );

  assert.match(picker, /error: loadError/);
  assert.match(picker, /error: mutationError/);
  assert.match(picker, /PageLoadingState/);
  assert.match(picker, /onCatalogChange=\{refresh\}/);
  assert.match(picker, /if \(!props\.visible\) return null/);

  assert.match(manager, /if \(!props\.visible\) return null/);
  assert.match(manager, /error=\{pendingArchiveLabel \? mutationError : null\}/);
  assert.match(manager, /error=\{pendingDeleteLabel \? mutationError : null\}/);
  assert.match(manager, /onCatalogChange\?\.\(\)/);
  assert.match(manager, /clearError\(\)/);
});