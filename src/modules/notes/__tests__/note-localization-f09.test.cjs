const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const ts = require("typescript");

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

const { formatNoteRelativeDate } = require("../utils/note-formatters");

test("NOTE-F09: relative dates use catalog keys and app locale", () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  const filT = (key) => {
    if (key === "notesDates.yesterday") return "Kahapon";
    if (key === "notesDates.justNow") return "Ngayon lang";
    return key;
  };

  assert.equal(formatNoteRelativeDate(yesterday, filT, "fil"), "Kahapon");
  assert.equal(formatNoteRelativeDate(Date.now(), filT, "fil"), "Ngayon lang");
});

test("NOTE-F09: Notes UI strings route through translation catalogs", () => {
  const screen = fs.readFileSync(
    path.resolve(__dirname, "../screens/notes-screen.tsx"),
    "utf8",
  );
  assert.match(screen, /t\("notesScreen\.emptyTitle"\)/);
  assert.doesNotMatch(screen, /title="No Notes Yet"/);

  const sortBar = fs.readFileSync(
    path.resolve(__dirname, "../components/note-sort-filter-bar.tsx"),
    "utf8",
  );
  assert.match(sortBar, /notesSort\.searchPlaceholder/);

  const editor = fs.readFileSync(
    path.resolve(__dirname, "../components/note-editor-modal.tsx"),
    "utf8",
  );
  assert.match(editor, /accessibilityState.*selected: isPinned/s);
});