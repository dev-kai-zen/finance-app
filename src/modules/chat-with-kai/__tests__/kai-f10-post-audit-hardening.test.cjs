const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const chatModalSrc = fs.readFileSync(
  path.join(__dirname, "../components/chat-with-kai-modal.tsx"),
  "utf8",
);
const knowledgeSrc = fs.readFileSync(
  path.join(__dirname, "../components/kai-knowledge-modal.tsx"),
  "utf8",
);
const hookSrc = fs.readFileSync(
  path.join(__dirname, "../hooks/use-chat-with-kai.ts"),
  "utf8",
);
const workspaceSrc = fs.readFileSync(
  path.join(__dirname, "../../onboarding/services/workspace.service.ts"),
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

const { chatWithKai: enChat } = require("@/infrastructure/localization/translations/locales/en/chat-with-kai.ts");
const { chatWithKai: filChat } = require("@/infrastructure/localization/translations/locales/fil/chat-with-kai.ts");
const { chatWithKai: esChat } = require("@/infrastructure/localization/translations/locales/es/chat-with-kai.ts");

test("KAI-F10: Auto-save surfaces skip/failure via save banner", () => {
  assert.match(chatModalSrc, /setSaveError\(referenceError\)/);
  assert.match(chatModalSrc, /t\("chatWithKai\.autoSaveSkippedDuplicate"\)/);
  assert.match(chatModalSrc, /t\("chatWithKai\.autoSaveFailed"\)/);
});

test("KAI-F10: Knowledge modal a11y labels use localization catalog", () => {
  assert.doesNotMatch(knowledgeSrc, /accessibilityLabel="[A-Za-z]/);
  assert.match(knowledgeSrc, /t\("chatWithKai\.a11yTabActions"\)/);
  assert.match(knowledgeSrc, /t\("chatWithKai\.a11yEditKeyword"\)/);
});

test("KAI-F10: merchant teaching runs only after ledger save paths", () => {
  assert.match(hookSrc, /persistTeachingAfterLedgerSave/);
  assert.match(hookSrc, /teachMerchantCategoryLearning/);
  assert.doesNotMatch(
    hookSrc,
    /assignCategoryToProposal[\s\S]*await addCategoryKeyword/,
  );
});

test("KAI-F10: sample workspace exit clears Kai knowledge and in-memory chat", () => {
  assert.match(workspaceSrc, /clearKaiKnowledgeForSampleWorkspace/);
  assert.match(workspaceSrc, /resetChatSessionAfterSampleWorkspaceExit/);
});

test("KAI-F10: new catalog keys exist in en, fil, and es", () => {
  for (const catalog of [enChat, filChat, esChat]) {
    assert.ok(catalog.autoSaveSkippedDuplicate);
    assert.ok(catalog.a11yTabMerchants);
    assert.ok(catalog.a11yMerchantAliasesView);
  }
});