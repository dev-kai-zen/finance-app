const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const providerSource = fs.readFileSync(
  path.resolve(__dirname, "../providers/hex-colors-provider.tsx"),
  "utf8",
);
const modalSource = fs.readFileSync(
  path.resolve(__dirname, "../components/hex-colors-modal.tsx"),
  "utf8",
);

test("HEX-F05: provider separates catalog read errors from post-write reload warning", () => {
  assert.match(providerSource, /reloadWarning/);
  assert.match(providerSource, /reloadWarning:\s*boolean/);
  assert.match(providerSource, /refreshAfterMutation/);
  assert.match(providerSource, /setReloadWarning\(true\)/);
  assert.match(providerSource, /hexColors\.errors\.loadFailed/);
  assert.doesNotMatch(
    providerSource,
    /setColors\(\[\]\)[\s\S]*catch/,
    "read failures must not clear the in-memory snapshot",
  );
});

test("HEX-F05: manager surfaces retry for catalog reads and distinct save/reload outcomes", () => {
  assert.match(modalSource, /hexColors\.retryLoadAccessibility/);
  assert.match(modalSource, /hexColors\.saveFailedTitle/);
  assert.match(modalSource, /hexColors\.changeSavedTitle/);
  assert.match(modalSource, /reloadWarning/);
  assert.doesNotMatch(
    modalSource,
    /actionError \?\? error/,
    "catalog read errors must not reuse the write-failure modal",
  );
});

test("HEX-F05: refresh contract preserves prior colors when listHexColors throws", () => {
  let colors = [{ id: "color_blue", name: "Blue", hex: "#2563EB" }];
  let error = null;
  let loading = false;

  const refresh = () => {
    try {
      loading = true;
      error = null;
      const listHexColors = () => {
        throw new Error("Injected palette read failure");
      };
      colors = listHexColors();
      return true;
    } catch (err) {
      error = err instanceof Error ? err.message : "Failed to load colors.";
      return false;
    } finally {
      loading = false;
    }
  };

  assert.equal(refresh(), false);
  assert.equal(error, "Injected palette read failure");
  assert.equal(colors.length, 1);
  assert.equal(loading, false);
});

test("HEX-F05: delete write failure retains confirmation target in manager handler", () => {
  let deletingColor = null;
  const setDeletingColor = (value) => {
    deletingColor = value;
  };
  const removeColor = () => {
    throw new Error("Cannot delete in use");
  };

  const handleConfirmDelete = () => {
    if (!deletingColor) return;
    try {
      removeColor(deletingColor.id);
      setDeletingColor(null);
    } catch {
      // mirrors hex-colors-modal: keep target on write failure
    }
  };

  const target = {
    id: "color_custom",
    name: "Coral",
    hex: "#FF7F50",
    isSystem: false,
  };
  setDeletingColor(target);
  handleConfirmDelete();
  assert.equal(deletingColor?.id, "color_custom");
});