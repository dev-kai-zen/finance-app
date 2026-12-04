const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const onboardingRoot = path.resolve(__dirname, "..");

function read(relativePath) {
  return fs.readFileSync(path.join(onboardingRoot, relativePath), "utf8");
}

test("ONB-F08: onboarding uses authoritative reminder settings without optimistic disable", () => {
  const screen = read("screens/onboarding-screen.tsx");
  assert.doesNotMatch(
    screen,
    /setDailyReminderEnabled/,
    "Screen must not mirror reminder state optimistically",
  );
  assert.match(
    screen,
    /dailyReminderEnabled=\{settings\.dailyReminderEnabled\}/,
    "UI must read the hook's committed reminder value",
  );
  assert.match(
    screen,
    /const result = await updateSetting\("dailyReminderEnabled", val\)/,
    "Disable path must await persistence before updating UI",
  );
  assert.match(screen, /isReminderUpdating/);
  assert.match(screen, /reminderSaveError=\{saveError\}/);
});

test("ONB-F08: notifications step surfaces save, load, and permission feedback", () => {
  const guided = read("components/guided-onboarding-steps.tsx");
  assert.match(guided, /reminderSaveError/);
  assert.match(guided, /reminderLoadError/);
  assert.match(guided, /reminderPermissionDenied/);
  assert.match(guided, /settings\.remindersSaveFailedSubtitle/);
  assert.match(guided, /reminders\.settings\.permissionRequiredMessage/);
});