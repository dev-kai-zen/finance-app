const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const componentsDir = path.resolve(__dirname, "../components");

function readComponent(filename) {
  return fs.readFileSync(path.join(componentsDir, filename), "utf8");
}

test("SET-F09: Kai, Haptics, Sound, and Theme modals enforce >= 44x44 non-shrinking close targets and Keyboard.dismiss on close", () => {
  for (const filename of [
    "kai-chat-settings-modal.tsx",
    "haptic-feedback-settings-modal.tsx",
    "sound-effects-settings-modal.tsx",
    "theme-picker-modal.tsx",
  ]) {
    const source = readComponent(filename);
    const closeMatch = /closeButton:\s*\{([\s\S]*?)\}/m.exec(source);
    assert.ok(closeMatch, `Expected closeButton style in ${filename}`);
    const body = closeMatch[1];

    const widthMatch = /width:\s*(\d+)/.exec(body);
    const heightMatch = /height:\s*(\d+)/.exec(body);
    assert.ok(
      widthMatch && Number(widthMatch[1]) >= 44,
      `${filename}: closeButton width must be >= 44`,
    );
    assert.ok(
      heightMatch && Number(heightMatch[1]) >= 44,
      `${filename}: closeButton height must be >= 44`,
    );
    assert.match(
      body,
      /flexShrink:\s*0/,
      `${filename}: closeButton must not shrink`,
    );
    assert.match(
      source,
      /const handleClose = \(\) => \{\s*Keyboard\.dismiss\(\);\s*onClose\(\);\s*\};/,
      `${filename}: handleClose must call Keyboard.dismiss()`,
    );
  }
});

test("SET-F09: KaiChatSettingsModal and EditNicknameModal provide keyboard-safe ScrollView paths and bounded containers", () => {
  const kai = readComponent("kai-chat-settings-modal.tsx");
  assert.match(kai, /if \(!props\.visible\) return null;/);
  assert.match(kai, /maxHeight:\s*"85%"/);
  assert.match(kai, /<ScrollView[\s\S]*keyboardShouldPersistTaps="handled"/);
  assert.match(kai, /headerTextContainer:\s*\{[\s\S]*flex:\s*1[\s\S]*minWidth:\s*0/);
  assert.match(kai, /knowledgeLinkLeft:\s*\{[\s\S]*flex:\s*1[\s\S]*minWidth:\s*0/);
  assert.match(kai, /knowledgeLinkText:\s*\{[\s\S]*flexShrink:\s*1/);

  const nickname = readComponent("edit-nickname-modal.tsx");
  assert.match(
    nickname,
    /<ScrollView[\s\S]*keyboardShouldPersistTaps="handled"/,
  );
  assert.match(nickname, /actions:\s*\{[\s\S]*flexWrap:\s*"wrap"/);
  assert.match(nickname, /buttonWrapper:\s*\{[\s\S]*minHeight:\s*44/);
});

test("SET-F09: Haptics and Sound modals bound header copy and allow Test buttons to grow with large system text", () => {
  for (const filename of [
    "haptic-feedback-settings-modal.tsx",
    "sound-effects-settings-modal.tsx",
  ]) {
    const source = readComponent(filename);
    assert.match(
      source,
      /<ScrollView[\s\S]*keyboardShouldPersistTaps="handled"/,
      `${filename}: ScrollView should set keyboardShouldPersistTaps="handled"`,
    );
    assert.match(
      source,
      /headerTextContainer:\s*\{[\s\S]*minWidth:\s*0/,
      `${filename}: headerTextContainer must set minWidth: 0`,
    );
    assert.match(
      source,
      /toggleCopy:\s*\{[\s\S]*minWidth:\s*0/,
      `${filename}: toggleCopy must set minWidth: 0`,
    );

    const testBtnMatch = /testButton:\s*\{([\s\S]*?)\r?\n\s*\},/m.exec(source);
    assert.ok(testBtnMatch, `Expected testButton style in ${filename}`);
    assert.match(
      testBtnMatch[1],
      /minHeight:\s*46/,
      `${filename}: testButton should use minHeight rather than fixed height`,
    );
    assert.ok(
      !/(^|[^\w])height:\s*\d+/m.test(testBtnMatch[1]),
      `${filename}: testButton must not clip text with fixed height`,
    );
  }
});

test("SET-F09: ResetDataModal actions allow natural reflow and Settings modals preserve readable font scaling", () => {
  const reset = readComponent("reset-data-modal.tsx");
  assert.match(reset, /actions:\s*\{[\s\S]*flexWrap:\s*"wrap"/);
  assert.match(reset, /action:\s*\{[\s\S]*minHeight:\s*44/);

  for (const filename of [
    "kai-chat-settings-modal.tsx",
    "haptic-feedback-settings-modal.tsx",
    "sound-effects-settings-modal.tsx",
    "edit-nickname-modal.tsx",
    "reset-data-modal.tsx",
    "theme-picker-modal.tsx",
  ]) {
    const source = readComponent(filename);
    assert.ok(
      !/allowFontScaling\s*=\s*\{\s*false\s*\}/.test(source),
      `${filename}: must not disable system font scaling`,
    );
  }

  const screenSource = fs.readFileSync(
    path.resolve(__dirname, "../screens/settings-screen.tsx"),
    "utf8",
  );
  assert.match(screenSource, /iconContainer:\s*\{[\s\S]*flexShrink:\s*0/);
  assert.match(screenSource, /settingCopy:\s*\{[\s\S]*flex:\s*1[\s\S]*minWidth:\s*0/);
  assert.match(screenSource, /settingDescription:\s*\{[\s\S]*flexShrink:\s*1/);
  assert.match(screenSource, /rowAccessory:\s*\{[\s\S]*flexShrink:\s*0/);
});
