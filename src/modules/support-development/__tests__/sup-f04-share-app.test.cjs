const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const fs = require("node:fs");

const root = path.resolve(__dirname, "../../..");
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

let platformOs = "web";
let shareResultQueue = [];
let shareThrows = false;
let shareCalls = [];
let alertCalls = [];
let lockSuspendedCalls = 0;

const STORE_URL_WEB =
  "https://play.google.com/store/apps/details?id=com.kaizen.finance.app";

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

Module._load = function (request, parent, ...rest) {
  if (request === "react-native") {
    return {
      Platform: {
        get OS() {
          return platformOs;
        },
        select(spec) {
          if (platformOs in spec) return spec[platformOs];
          return spec.default;
        },
      },
      Share: {
        sharedAction: "sharedAction",
        dismissedAction: "dismissedAction",
        share: async (content, options) => {
          if (shareThrows) {
            throw new Error("share_unavailable");
          }
          shareCalls.push({ content, options });
          return shareResultQueue.shift() ?? {};
        },
      },
      Alert: {
        alert: (...args) => {
          alertCalls.push(args);
        },
      },
    };
  }

  if (request === "@/infrastructure/localization") {
    return {
      getEffectiveAppLocale: () => "en",
      translateForLocale: (_locale, key) => key,
    };
  }

  if (request === "@/modules/security") {
    return {
      appLockLifecycle: {
        withLockSuspended: async (action) => {
          lockSuspendedCalls += 1;
          return action();
        },
      },
    };
  }

  return originalLoad.call(this, request, parent, ...rest);
};

require.extensions[".ts"] = function (module, filename) {
  const content = fs.readFileSync(filename, "utf8");
  const result = ts.transpileModule(content, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: filename,
  });
  module._compile(result.outputText, filename);
};

const {
  buildShareAppPayload,
  interpretShareAction,
  shareApp,
} = require("../services/share-app.service");
const {
  launchShareWithRecovery,
} = require("../services/launch-share-with-recovery.service");

beforeEach(() => {
  platformOs = "web";
  shareResultQueue = [];
  shareThrows = false;
  shareCalls = [];
  alertCalls = [];
  lockSuspendedCalls = 0;
});

test("SUP-F04: web and Android payloads include the listing URL once in message text", () => {
  platformOs = "web";
  const enMessage =
    "I've been using Kaizen Finance to track my income, expenses, and pockets offline and privately! Check it out:";
  const webPayload = buildShareAppPayload({ message: enMessage });

  assert.equal(webPayload.nativeShareContent.url, undefined);
  assert.equal(
    webPayload.nativeShareContent.message,
    `${enMessage}\n${STORE_URL_WEB}`,
  );

  platformOs = "android";
  const androidPayload = buildShareAppPayload({ message: enMessage });
  assert.equal(
    androidPayload.nativeShareContent.message,
    `${enMessage}\n${STORE_URL_WEB}`,
  );
});

test("SUP-F04: iOS payload keeps the canonical URL in the url field", () => {
  platformOs = "ios";
  const message = "Localized share message";
  const payload = buildShareAppPayload({ message });

  assert.equal(payload.nativeShareContent.message, message);
  assert.equal(payload.nativeShareContent.url, STORE_URL_WEB);
  assert.doesNotMatch(payload.nativeShareContent.message, /play\.google\.com/);
});

test("SUP-F04: web share resolving without action counts as shared", async () => {
  platformOs = "web";
  shareResultQueue.push({});

  const result = await shareApp({ message: "Share body" });

  assert.equal(result.outcome, "shared");
  assert.equal(lockSuspendedCalls, 1);
  assert.equal(alertCalls.length, 0);
});

test("SUP-F04: dismissed share is not treated as unavailable failure", async () => {
  shareResultQueue.push({ action: "dismissedAction" });

  const result = await shareApp({ message: "Share body" });

  assert.equal(result.outcome, "cancelled");
  assert.equal(alertCalls.length, 0);
});

test("SUP-F04: unavailable share shows localized recovery with retry and link handoff", async () => {
  shareThrows = true;

  await launchShareWithRecovery({ message: "Share body" });

  assert.equal(alertCalls.length, 1);
  const [title, message, actions] = alertCalls[0];
  assert.equal(title, "supportDevelopment.shareOpenFailedTitle");
  assert.equal(message, "supportDevelopment.shareOpenFailedMessage");
  assert.equal(actions[1].text, "supportDevelopment.shareCopyLinkAction");
  assert.equal(actions[2].text, "common.retry");
});

test("SUP-F04: Support share action routes through launch recovery service", () => {
  const screenSource = fs.readFileSync(
    path.join(
      root,
      "modules/support-development/screens/support-development-screen.tsx",
    ),
    "utf8",
  );

  assert.match(screenSource, /launchShareWithRecovery/);
  assert.doesNotMatch(screenSource, /\bshareApp\b/);
});

test("SUP-F04: interpretShareAction maps native share outcomes", () => {
  assert.equal(interpretShareAction("sharedAction"), "shared");
  assert.equal(interpretShareAction("dismissedAction"), "cancelled");
  assert.equal(interpretShareAction(undefined), "shared");
  assert.equal(interpretShareAction("unexpected"), "failed");
});