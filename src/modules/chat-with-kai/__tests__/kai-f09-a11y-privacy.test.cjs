const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const chatModalSrc = fs.readFileSync(
  path.join(__dirname, "../components/chat-with-kai-modal.tsx"),
  "utf8",
);
const chatCardSrc = fs.readFileSync(
  path.join(__dirname, "../components/chat-transaction-card.tsx"),
  "utf8",
);
const chatBubbleSrc = fs.readFileSync(
  path.join(__dirname, "../components/chat-message-bubble.tsx"),
  "utf8",
);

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
    },
    fileName: filename,
  }).outputText;
  module._compile(code, filename);
};

const { maskChatPrivacyText } = require("../utils/mask-chat-privacy-text.ts");
const { chatWithKai: enChat } = require("@/infrastructure/localization/translations/locales/en/chat-with-kai.ts");
const { chatWithKai: filChat } = require("@/infrastructure/localization/translations/locales/fil/chat-with-kai.ts");
const { chatWithKai: esChat } = require("@/infrastructure/localization/translations/locales/es/chat-with-kai.ts");

test("KAI-F09: chat modal uses localized a11y labels, 44px targets, and Keyboard.dismiss", () => {
  assert.match(chatModalSrc, /Keyboard\.dismiss\(\)/);
  assert.match(chatModalSrc, /t\("chatWithKai\.a11yClose"\)/);
  assert.match(chatModalSrc, /t\("chatWithKai\.a11yResetConversation"\)/);
  assert.match(chatModalSrc, /t\("chatWithKai\.a11ySendMessage"\)/);
  assert.doesNotMatch(chatModalSrc, /accessibilityLabel="Close"/);
  assert.doesNotMatch(chatModalSrc, /accessibilityLabel="Send message"/);
  assert.match(chatModalSrc, /height: 44,\s*\n\s*justifyContent: "center",\s*\n\s*width: 44/);
});

test("KAI-F09: transaction card and bubbles honor privacy mode hooks", () => {
  assert.match(chatCardSrc, /usePrivacyMode/);
  assert.match(chatCardSrc, /formatPrivacyAmount/);
  assert.match(chatCardSrc, /t\("chatWithKai\.a11ySaveTransaction"\)/);
  assert.match(chatBubbleSrc, /maskChatPrivacyText/);
  assert.match(chatBubbleSrc, /usePrivacyMode/);
});

test("KAI-F09: maskChatPrivacyText hides numeric fragments when private", () => {
  const sample = "Spent 500 on lunch at McDonald's from wallet";
  assert.equal(
    maskChatPrivacyText(sample, true),
    "Spent •••••• on lunch at McDonald's from wallet",
  );
  assert.equal(maskChatPrivacyText(sample, false), sample);
});

test("KAI-F09: a11y catalog keys exist in en, fil, and es", () => {
  for (const catalog of [enChat, filChat, esChat]) {
    assert.ok(catalog.a11yClose);
    assert.ok(catalog.a11ySaveTransaction);
    assert.ok(catalog.accountGroupAsset);
    assert.ok(catalog.accountGroupLiability);
  }
});

test("KAI-F09: chat surfaces use flex containment for narrow-width reflow", () => {
  const bubbleSrc = fs.readFileSync(
    path.join(__dirname, "../components/chat-message-bubble.tsx"),
    "utf8",
  );
  const knowledgeSrc = fs.readFileSync(
    path.join(__dirname, "../components/kai-knowledge-modal.tsx"),
    "utf8",
  );

  assert.match(bubbleSrc, /userBubble:[\s\S]*flexShrink: 1/);
  assert.match(bubbleSrc, /assistantContent:[\s\S]*minWidth: 0/);
  assert.match(chatCardSrc, /actionsRow:[\s\S]*flexWrap: "wrap"/);
  assert.match(chatCardSrc, /transferAccountCol:[\s\S]*minWidth: 0/);
  assert.match(knowledgeSrc, /entitySelectorLeft:[\s\S]*minWidth: 0/);
  assert.match(knowledgeSrc, /entityTextBox:[\s\S]*minWidth: 0/);
});