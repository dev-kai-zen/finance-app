const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const managerSource = fs.readFileSync(
  path.resolve(__dirname, "../components/hex-colors-modal.tsx"),
  "utf8",
);
const formSource = fs.readFileSync(
  path.resolve(__dirname, "../components/hex-color-form-modal.tsx"),
  "utf8",
);

test("HEX-F08: manager dismisses keyboard on all close paths and enlarges touch targets", () => {
  assert.match(managerSource, /const handleClose = \(\) => \{[\s\S]*Keyboard\.dismiss/);
  assert.match(managerSource, /onRequestClose=\{handleClose\}/);
  assert.match(managerSource, /HEADER_CLOSE_HIT_SLOP/);
  assert.match(managerSource, /ROW_ACTION_HIT_SLOP/);
  assert.match(managerSource, /minHeight:\s*44/);
  assert.match(managerSource, /numberOfLines=\{2\}.*colorName/s);
  assert.match(managerSource, /colorCard:[\s\S]*alignItems:\s*"flex-start"/);
  assert.match(formSource, /fieldLabel:[\s\S]*flexShrink:\s*1/s);
  assert.match(managerSource, /handleRequestDelete/);
  assert.match(managerSource, /getHexColorDeletionUsages/);
});

test("HEX-F08: color form dismisses keyboard on close, cancel, and back", () => {
  assert.match(formSource, /const handleClose = \(\) => \{[\s\S]*Keyboard\.dismiss/);
  assert.match(formSource, /onRequestClose=\{handleClose\}/);
  assert.match(formSource, /accessibilityLabel=\{t\("hexColors\.form\.cancel"\)\}/);
  assert.match(formSource, /onPress=\{handleClose\}/);
  assert.doesNotMatch(
    formSource,
    /accessibilityLabel="Close form" onPress=\{onClose\}/,
    "close icon must not bypass keyboard dismissal",
  );
});

test("HEX-F08: preset swatches expose button role and selected accessibility state", () => {
  assert.match(formSource, /accessibilityRole="button"/);
  assert.match(formSource, /accessibilityState=\{\{\s*selected:\s*isSelected\s*\}\}/);
  assert.match(formSource, /presetChip[\s\S]*minHeight:\s*44/);
  assert.match(formSource, /headerRow[\s\S]*minWidth:\s*0/s);
});