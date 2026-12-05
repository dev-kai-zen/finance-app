const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");

const root = path.resolve(__dirname, "../../..");
const localesRoot = path.join(
  root,
  "infrastructure/localization/translations/locales",
);

test("LAB-F09: labels catalogs exist for en, fil, and es", () => {
  for (const locale of ["en", "fil", "es"]) {
    const labelsFile = path.join(localesRoot, locale, "labels.ts");
    assert.ok(fs.existsSync(labelsFile));
    const src = fs.readFileSync(labelsFile, "utf8");
    assert.match(src, /pickerTitle:/);
    assert.match(src, /errors:\s*\{/);
    assert.ok(
      fs.readFileSync(path.join(localesRoot, locale, "index.ts"), "utf8").includes("labels"),
    );
  }
});

test("LAB-F09: picker and manager expose localized checkbox accessibility", () => {
  const picker = fs.readFileSync(
    path.join(root, "modules/labels/components/label-picker-modal.tsx"),
    "utf8",
  );
  const manager = fs.readFileSync(
    path.join(root, "modules/labels/components/labels-manager-modal.tsx"),
    "utf8",
  );

  assert.match(picker, /accessibilityRole="checkbox"/);
  assert.match(picker, /accessibilityState=\{\{ checked: isSelected \}\}/);
  assert.match(picker, /labels\.rowSelected/);
  assert.match(picker, /HEADER_CLOSE_HIT_SLOP/);
  assert.match(picker, /t\("labels\.pickerTitle"\)/);

  assert.match(manager, /t\("labels\.managerTitle"\)/);
  assert.match(manager, /badgeWrap/);
});

test("LAB-F09: label form and badge use localized copy and touch targets", () => {
  const form = fs.readFileSync(
    path.join(root, "modules/labels/components/label-form-modal.tsx"),
    "utf8",
  );
  const badge = fs.readFileSync(
    path.join(root, "modules/labels/components/label-badge.tsx"),
    "utf8",
  );

  assert.match(form, /Keyboard\.dismiss/);
  assert.match(form, /t\("labels\.closeForm"\)/);
  assert.match(badge, /labels\.removeBadge/);
  assert.match(badge, /hitSlop=\{\{ top: 12, bottom: 12, left: 12, right: 12 \}\}/);

  const transactionForm = fs.readFileSync(
    path.join(root, "modules/transactions/components/transaction-form-modal.tsx"),
    "utf8",
  );
  const filterModal = fs.readFileSync(
    path.join(root, "modules/transactions/components/transaction-filter-modal.tsx"),
    "utf8",
  );
  assert.match(transactionForm, /<LabelBadge[\s\S]*onRemove=/);
  assert.match(filterModal, /labelOptionBadgeWrap/);
  assert.match(filterModal, /labels\.filterGroupTitle/);
  assert.match(transactionForm, /labels\.transactionFormFieldOptional/);
  const detailModal = fs.readFileSync(
    path.join(root, "modules/transactions/components/transaction-detail-modal.tsx"),
    "utf8",
  );
  assert.match(detailModal, /labels\.detailSectionTitle/);
});