const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");

const componentsDir = path.resolve(__dirname, "../components");

function readComponent(name) {
  return fs.readFileSync(path.join(componentsDir, name), "utf8");
}

test("NOTE-F10: editor dismisses keyboard on close paths and uses >=44px header targets", () => {
  const src = readComponent("note-editor-modal.tsx");
  assert.match(src, /const closeEditor = useCallback\(\(\) => \{[\s\S]*Keyboard\.dismiss\(\)/);
  assert.match(src, /closeEditor\(\)/);
  assert.match(src, /deleteHeaderButton:[\s\S]*?height: 44/);
  assert.match(src, /pinButton:[\s\S]*?height: 44/);
  assert.match(
    src,
    /hitSlop=\{\{ top: 12, bottom: 12, left: 12, right: 12 \}\}/,
  );
});

test("NOTE-F10: list surfaces reflow meta text and enlarge sort/remove targets", () => {
  const rowSrc = readComponent("note-table-row.tsx");
  assert.match(rowSrc, /metaColumn/);
  assert.match(rowSrc, /numberOfLines=\{1\} style=\{styles\.dateText\}/);

  const sortSrc = readComponent("note-sort-filter-bar.tsx");
  assert.match(sortSrc, /minHeight: 42/);
  assert.match(sortSrc, /flexWrap: "wrap"/);

  const gridSrc = readComponent("note-attachments-grid.tsx");
  const hitSlopCount = (
    gridSrc.match(
      /hitSlop=\{\{ top: 12, bottom: 12, left: 12, right: 12 \}\}/g,
    ) ?? []
  ).length;
  assert.ok(hitSlopCount >= 2, "attachment remove controls need expanded hit slop");

  const viewerSrc = readComponent("note-image-viewer-modal.tsx");
  assert.match(viewerSrc, /accessibilityLabel=\{imageName/);
  assert.match(viewerSrc, /actionButton:[\s\S]*?height: 44/);

  const tileSrc = readComponent("note-card-tile.tsx");
  assert.match(tileSrc, /minWidth: 0/);
});