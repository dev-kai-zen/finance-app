const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

function parseSource(relPath) {
  const fullPath = path.resolve(__dirname, relPath);
  const source = fs.readFileSync(fullPath, "utf8").replace(/\r\n/g, "\n");
  const sf = ts.createSourceFile(fullPath, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  return { sf, source };
}

test("GOAL-F11-A: GoalSummaryHeader hero rows and mini-cards have bounded columns and text fitting", () => {
  const { source } = parseSource("../components/goal-summary-header.tsx");

  // Hero top row layout
  assert.ok(source.includes("heroTargetCol: {"), "Must define heroTargetCol");
  assert.ok(source.includes("style={styles.heroTargetCol}"), "Must apply heroTargetCol to top row target column");
  assert.ok(source.includes("flexShrink: 0") && source.includes("percentageBadge: {"), "percentageBadge must have flexShrink: 0");

  // Hero bottom row layout & parity
  assert.ok(source.includes("statCol: {"), "Must define statCol");
  assert.ok(source.includes("style={styles.statCol}"), "Must apply statCol to saved and remaining columns");

  // statValueSaved must have parity with statValueRemaining (adjustsFontSizeToFit & numberOfLines={1})
  assert.ok(source.includes("styles.statValueSaved"), "statValueSaved must exist");
  assert.ok(source.includes("adjustsFontSizeToFit") && source.includes("minimumFontScale={0.75}"), "Must have font fitting properties");

  // Mini cards must have single line fitting
  assert.ok(source.includes("minimumFontScale={0.8} numberOfLines={1} style={styles.miniLabel}"), "miniLabel must have adjustsFontSizeToFit and numberOfLines={1}");
});

test("GOAL-F11-B: GoalCard amountRow and progressMetaRow have bounded columns and text fitting", () => {
  const { source } = parseSource("../components/goal-card.tsx");

  // Amount row columns
  assert.ok(source.includes("savedCol: {"), "Must define savedCol");
  assert.ok(source.includes("style={styles.savedCol}"), "Must apply savedCol to saved balance container");
  assert.ok(source.includes("targetCol: {"), "Must define targetCol");
  assert.ok(source.includes("savedAmount") && source.includes("targetAmount"), "Must format saved and target amounts");

  // Check savedAmount and targetAmount adjustsFontSizeToFit
  assert.ok(source.includes("styles.savedAmount") && source.includes("adjustsFontSizeToFit"), "savedAmount must have font fitting");
  assert.ok(source.includes("styles.targetAmount") && source.includes("adjustsFontSizeToFit"), "targetAmount must have font fitting");

  // progressMetaRow bounds
  assert.ok(source.includes("progressPercentageText: {") && source.includes("flexShrink: 0"), "progressPercentageText must have flexShrink: 0");
  assert.ok(source.includes("remainingText: {") && source.includes("minWidth: 0") && source.includes('textAlign: "right"'), "remainingText must have flex: 1, minWidth: 0, textAlign: right");
});

test("GOAL-F11-C: GoalsScreen filter tabs use horizontal ScrollView", () => {
  const { source } = parseSource("../screens/goals-screen.tsx");

  assert.ok(source.includes("<ScrollView") && source.includes("horizontal") && source.includes("showsHorizontalScrollIndicator={false}"), "Must wrap filter tabs in horizontal ScrollView");
  assert.ok(source.includes("filterTabsWrapper: {"), "Must define filterTabsWrapper");
  assert.ok(source.includes("filterTabsContent: {"), "Must define filterTabsContent");
  assert.ok(source.includes("ref={statusFiltersRef}"), "statusFiltersRef must remain on outer wrapper for walkthrough spotlight");
});

test("GOAL-F11-D: GoalFormModal linked funds header and chips have flexible bounds without hardcoded max widths", () => {
  const { source } = parseSource("../components/goal-form-modal.tsx");

  // Header bounds
  assert.ok(source.includes("accountsCardHeaderTitle: {") && source.includes("minWidth: 0"), "accountsCardHeaderTitle must have flex: 1, minWidth: 0");
  assert.ok(source.includes("accountsCardHeaderBalance: {") && source.includes("flexShrink: 0"), "accountsCardHeaderBalance must have flexShrink: 0");
  assert.ok(source.includes("style={styles.accountsCardHeaderBalance}") && source.includes("adjustsFontSizeToFit"), "accountsCardHeaderBalance must have adjustsFontSizeToFit");

  // Chips layout without hardcoded maxWidth: 140
  assert.ok(!source.includes("maxWidth: 140"), "Must remove hardcoded maxWidth: 140 from accountChipName");
  assert.ok(source.includes("accountChipName: {") && source.includes("flexShrink: 1"), "accountChipName must have flexShrink: 1");
  assert.ok(source.includes("accountChipLeft: {") && source.includes("minWidth: 0"), "accountChipLeft must have flex: 1, minWidth: 0");
  assert.ok(source.includes("accountChipBalance: {") && source.includes("flexShrink: 1"), "accountChipBalance must have flexShrink: 1");
  assert.ok(source.includes("accountChipRemove: {") && source.includes("flexShrink: 0"), "accountChipRemove must have flexShrink: 0");
});

test("GOAL-F11-E: GoalAccountPickerModal footer and item rows have bounded columns", () => {
  const { source } = parseSource("../components/goal-account-picker-modal.tsx");

  // Footer layout
  assert.ok(source.includes("footerSummaryTextCol: {") && source.includes("minWidth: 0"), "footerSummaryTextCol must have flex: 1, minWidth: 0");
  assert.ok(source.includes("footerTotalAmount: {") && source.includes("flexShrink: 0"), "footerTotalAmount must have flexShrink: 0");
  assert.ok(source.includes("style={styles.footerTotalAmount}") && source.includes("adjustsFontSizeToFit"), "footerTotalAmount must have adjustsFontSizeToFit");

  // Item rows layout
  assert.ok(source.includes("accountItemLeft: {") && source.includes("minWidth: 0"), "accountItemLeft must have minWidth: 0");
  assert.ok(source.includes("accountItemTextCol: {") && source.includes("minWidth: 0"), "accountItemTextCol must have minWidth: 0");
  assert.ok(source.includes("accountItemRight: {") && source.includes("flexShrink: 0"), "accountItemRight must have flexShrink: 0");
  assert.ok(source.includes("locationTextCol: {") && source.includes("minWidth: 0"), "locationTextCol must have minWidth: 0");
});
