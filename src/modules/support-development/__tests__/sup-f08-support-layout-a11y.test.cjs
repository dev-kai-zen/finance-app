const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");

const root = path.resolve(__dirname, "../../..");

test("SUP-F08: Support screen waits for Pro status and uses entitlement-aware hero copy", () => {
  const source = fs.readFileSync(
    path.join(
      root,
      "modules/support-development/screens/support-development-screen.tsx",
    ),
    "utf8",
  );

  assert.match(source, /isProStatusLoading/);
  assert.match(source, /heroDescriptionPro/);
  assert.match(source, /heroDescriptionFree/);
  assert.doesNotMatch(source, /heroDescription"/);
});

test("SUP-F08: action rows expose title and subtitle to accessibility", () => {
  const screenSource = fs.readFileSync(
    path.join(
      root,
      "modules/support-development/screens/support-development-screen.tsx",
    ),
    "utf8",
  );

  assert.match(screenSource, /buildSupportActionAccessibilityLabel/);
  assert.match(screenSource, /rateSubtitle/);
});

test("SUP-F08: milestone modal scrolls within the viewport and enlarges dismiss target", () => {
  const source = fs.readFileSync(
    path.join(
      root,
      "modules/support-development/components/in-app-review-milestone-modal.tsx",
    ),
    "utf8",
  );

  assert.match(source, /ScrollView/);
  assert.match(source, /maxScrollHeight/);
  assert.match(source, /minHeight: 44/);
  assert.match(source, /hitSlop/);
});

test("SUP-F08: Support action rows allow reflow at narrow widths", () => {
  const screenSource = fs.readFileSync(
    path.join(
      root,
      "modules/support-development/screens/support-development-screen.tsx",
    ),
    "utf8",
  );
  const modalSource = fs.readFileSync(
    path.join(
      root,
      "modules/support-development/components/support-development-modal.tsx",
    ),
    "utf8",
  );

  assert.match(
    screenSource,
    /itemCopy:\s*\{[\s\S]*minWidth:\s*0/,
    "Support row copy must shrink inside the flex row",
  );
  assert.match(screenSource, /rowAccessory:\s*\{[\s\S]*flexShrink:\s*0/);
  assert.match(
    modalSource,
    /actionCopy:\s*\{[\s\S]*minWidth:\s*0/,
    "Legacy modal action copy must shrink inside the row",
  );
  assert.match(
    modalSource,
    /scrollContent:\s*\{[^}]*justifyContent:\s*"flex-start"/,
    "Legacy modal scroll content must start from the top so tall cards scroll",
  );
});

test("SUP-F08: free and pro hero copy avoids blanket ad-free claims in en", () => {
  const source = fs.readFileSync(
    path.join(
      root,
      "infrastructure/localization/translations/locales/en/app-info.ts",
    ),
    "utf8",
  );

  assert.match(source, /heroDescriptionFree/);
  assert.doesNotMatch(source, /completely ad-free/);
  assert.doesNotMatch(source, /tracking-free/);
});