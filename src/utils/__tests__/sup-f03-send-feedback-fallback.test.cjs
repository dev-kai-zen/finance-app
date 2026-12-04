const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const fs = require("node:fs");

const root = path.resolve(__dirname, "../..");
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

let canOpenResults = {};
let openUrlFailures = new Set();
let openedUrls = [];
let alertCalls = [];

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
      Platform: { OS: "android" },
      Alert: {
        alert: (...args) => {
          alertCalls.push(args);
        },
      },
    };
  }

  if (request === "expo-linking") {
    return {
      canOpenURL: async (url) => {
        if (Object.hasOwn(canOpenResults, url)) {
          return canOpenResults[url];
        }
        return url.startsWith("mailto:") || url.startsWith("https://");
      },
      openURL: async (url) => {
        if (openUrlFailures.has(url)) {
          throw new Error(`launch_failed:${url}`);
        }
        openedUrls.push(url);
      },
    };
  }

  if (request === "expo-application") {
    return {
      nativeApplicationVersion: "1.8.0",
      nativeBuildVersion: "180",
    };
  }

  if (request === "expo-constants") {
    return { expoConfig: { version: "1.8.0" } };
  }

  if (request === "@/infrastructure/localization") {
    return {
      getEffectiveAppLocale: () => "en",
      translateForLocale: (_locale, key, options = {}) => {
        if (key === "feedbackHandoff.bodyAppLine") {
          return `App: Kaizen Finance v${options.version}`;
        }
        if (key === "feedbackHandoff.bodyPlatformLine") {
          return `Platform: ${options.platform}`;
        }
        if (key === "feedbackHandoff.unavailableMessage") {
          return `email:${options.email}`;
        }
        return key;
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
  sendFeedback,
  buildFeedbackLaunchUrls,
  FEEDBACK_EMAIL,
} = require("../send-feedback");

beforeEach(() => {
  canOpenResults = {};
  openUrlFailures = new Set();
  openedUrls = [];
  alertCalls = [];
});

test("SUP-F03: Gmail probe success with launch failure continues to mailto", async () => {
  const { gmailAppUrl, mailtoUrl } = buildFeedbackLaunchUrls("Subject", "Body");
  canOpenResults[gmailAppUrl] = true;
  canOpenResults[mailtoUrl] = true;
  openUrlFailures.add(gmailAppUrl);

  await sendFeedback({ subject: "Subject", body: "Body" });

  assert.deepEqual(openedUrls, [mailtoUrl]);
  assert.equal(alertCalls.length, 0);
});

test("SUP-F03: Gmail unavailable uses mailto when probe and launch succeed", async () => {
  const { gmailAppUrl, mailtoUrl } = buildFeedbackLaunchUrls("Subject", "Body");
  canOpenResults[gmailAppUrl] = false;
  canOpenResults[mailtoUrl] = true;

  await sendFeedback({ subject: "Subject", body: "Body" });

  assert.deepEqual(openedUrls, [mailtoUrl]);
});

test("SUP-F03: all handlers unavailable shows localized failure alert", async () => {
  const { gmailAppUrl, mailtoUrl, webGmailUrl } = buildFeedbackLaunchUrls(
    "Subject",
    "Body",
  );
  canOpenResults[gmailAppUrl] = false;
  canOpenResults[mailtoUrl] = false;
  canOpenResults[webGmailUrl] = false;

  await sendFeedback({ subject: "Subject", body: "Body" });

  assert.deepEqual(openedUrls, []);
  assert.equal(alertCalls.length, 1);
  assert.equal(alertCalls[0][0], "feedbackHandoff.unavailableTitle");
  assert.equal(alertCalls[0][1], `email:${FEEDBACK_EMAIL}`);
});

test("SUP-F03: accented multiline body encodes URL special characters", () => {
  const body = "Café feedback\nTom & Jerry? #ideas";
  const { mailtoUrl } = buildFeedbackLaunchUrls("Asunto", body);

  assert.match(mailtoUrl, /body=Caf%C3%A9/);
  assert.match(mailtoUrl, /%26/);
  assert.match(mailtoUrl, /%3F/);
  assert.match(mailtoUrl, /%23/);
  assert.doesNotMatch(mailtoUrl, /\n/);
});

test("SUP-F03: default feedback body includes diagnostics only, no ledger fields", async () => {
  const { mailtoUrl } = buildFeedbackLaunchUrls("Subject", "Body");
  canOpenResults[mailtoUrl] = true;

  await sendFeedback({ subject: "Subject", body: "Body" });

  const decoded = decodeURIComponent(openedUrls[0]);
  assert.match(decoded, new RegExp(FEEDBACK_EMAIL));
  assert.doesNotMatch(decoded, /balance|transaction|account/i);
});