const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const onboardingRoot = path.resolve(__dirname, "..");

function read(relativePath) {
  return fs.readFileSync(path.join(onboardingRoot, relativePath), "utf8");
}

test("ONB-F07: Welcome step scrolls title, bullets, and footer actions together at large text", () => {
  const guided = read("components/guided-onboarding-steps.tsx");
  assert.match(
    guided,
    /export function GuidedWelcomeStep[\s\S]*scrollVariant="unified"/,
    "GuidedWelcomeStep must use unified scroll layout",
  );

  const shell = read("components/onboarding-step-shell.tsx");
  assert.match(shell, /scrollVariant\s*\?:\s*"body"\s*\|\s*"unified"/);
  assert.match(
    shell,
    /scrollVariant === "unified"[\s\S]*\{footer \? <View style=\{styles\.footer\}>\{footer\}<\/View> : null\}/,
    "Unified layout must include the footer inside ScrollView content",
  );
  assert.match(
    shell,
    /shell:\s*\{[\s\S]*minHeight:\s*0/,
    "Step shell must not force a 360dp minimum that steals scroll space",
  );
});

test("ONB-F07: Sample exit hub scrolls setup choices when the guided host cannot fit them", () => {
  const screen = read("screens/onboarding-screen.tsx");
  assert.match(screen, /sampleExitScrollContent/);
  assert.match(
    screen,
    /<ScrollView[\s\S]*sampleExitScroll[\s\S]*<WelcomeStep[\s\S]*personalOnly/,
    "Sample → personal setup hub must scroll option cards at large text",
  );
});

test("ONB-F07: Sample banner and notification row allow reflow at narrow widths", () => {
  const banner = read("components/sample-workspace-banner.tsx");
  assert.doesNotMatch(
    banner,
    /numberOfLines=\{1\}/,
    "Sample banner description must not clip to a single line",
  );
  assert.match(banner, /flexWrap:\s*"wrap"/);
  assert.match(banner, /action:\s*\{[\s\S]*minHeight:\s*44/);

  const guided = read("components/guided-onboarding-steps.tsx");
  assert.match(
    guided,
    /toggleCardContent:\s*\{[\s\S]*minWidth:\s*0/,
    "Notification toggle copy must shrink inside the row",
  );
  assert.match(guided, /toggleCard:\s*\{[\s\S]*alignItems:\s*"flex-start"/);
  assert.match(
    guided,
    /searchBox:\s*\{[\s\S]*minWidth:\s*0/,
    "Currency search row must shrink when the assisted header grows",
  );
});