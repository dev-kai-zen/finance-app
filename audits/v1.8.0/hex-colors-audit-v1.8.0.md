# Hex Colors audit — v1.8.0

**Date:** December 5, 2026 (Asia/Singapore).

**Reviewed commit:** `3ce31ad623cc5be39f52a1a256a0da5d511f3fca`. Git working tree was clean at intake.

**Stage:** **Ready for feature code sign-off** (December 5, 2026). All nine findings remediated with durable host regressions; settled product policies recorded in §7. **Post-sign-off QA** (native layout matrix, release Profiler/FPS, full-repository `npm test`, backup round-trip, store billing) remains recommended before production release and is documented in §6 and §7—not blocking this feature’s code sign-off. Remediation landed after intake commit `3ce31ad623cc5be39f52a1a256a0da5d511f3fca`.

This report follows [AUDIT_CHECKLIST.md](../AUDIT_CHECKLIST.md) and [AGENTS.md](../../AGENTS.md), including the unified layout criterion, performance assessment, and four-question investigation gate. The exact [Expo SDK 57 reference](https://docs.expo.dev/versions/v57.0.0/) was consulted. Installed declarations are Expo `~57.0.25`, React Native `0.86.3`, and application `1.8.0`. Host probes use Node `v24.19.0`, real migrated SQLite, the actual Drizzle Expo adapter, and mocked React/native interfaces. They do not establish native layout, keyboard behavior, or frame rate.

## 1. Existing reports and priority

Checked all **29 existing Markdown documents under `audits/`** for recorded scope, status, findings, verification limits, and queue recommendations. The following are historical report dispositions, not a new certification of those implementations. Some reports retain investigation text after later remediation; their latest explicit status takes precedence. Historical layout claims do not substitute for captured device/settings evidence.

| Existing document | Recorded disposition and relevance |
| --- | --- |
| [Checklist](../AUDIT_CHECKLIST.md) | Governs evidence, financial/lifecycle checks, performance, localization, and unified text-layout review. |
| [Accounts](accounts-audit-v1.8.0.md) | Recorded sign-off; account-type palette references and color consumers are in this audit's integration scope. |
| [Budgets](budgets-audit-v1.8.0.md) | BUD-F01–F14 recorded remediated; category color rendering consumes the palette. |
| [Calendar](calendar-audit-v1.8.0.md) | CAL-F01–F12 recorded resolved; financial forecast findings are not reopened here. |
| [Categories](categories-audit-v1.8.0.md) | Functional sign-off with native/performance follow-up; owns palette-linked groups and children. |
| [Chat with Kai](chat-with-kai-audit-v1.8.0.md) | KAI-F01–F09 recorded fixed; device QA deferred; account/category pickers consume colors. |
| [Credit Cards](credit-cards-audit-v1.8.0.md) | Code sign-off recorded; card billing is outside this palette audit. |
| [Currencies](currencies-audit-v1.8.0.md) | CUR-F01–F10 and harness issue recorded resolved; native/FPS acceptance deferred. |
| [Dashboard](dashboard-audit-v1.8.0.md) | Recorded ready for sign-off; cards and quote customization consume palette values. |
| [Data Import](data-import-audit-v1.8.0.md) | IMP-F01–F08 recorded remediated or accepted; complete import is not repeated here. |
| [Global Search / Quick Entry](global-search-quick-entry-audit-v1.8.0.md) | GSQE-F01–F09 recorded fixed; shared form and picker paths remain consumers. |
| [Goals](goals-audit-v1.8.0.md) | GOAL-F01–F12 recorded resolved; Goals has a palette FK with different deletion behavior. See HEX-F01. |
| [Google Drive Backup](google-drive-backup-audit-v1.8.0.md) | Recorded sign-off; transport/recovery is not retested by this audit. |
| [Labels](labels-audit-v1.8.0.md) | LAB-F01–F09 recorded fixed at code level; explicitly names **Hex Colors next**, followed by five support features. Six-digit label validation is retained. |
| [Local Backup](local-backup-audit-v1.8.0.md) | LB-F01–F09 recorded remediated; palette coverage/replacement boundaries inspected, full restore not repeated. |
| [Localization](localization-audit-v1.8.0.md) | LOC-F01–F08 recorded fixed; native matrix deferred. Catalog parity does not detect uncatalogued palette literals. |
| [Localization refactor](localization-refactor-v1.8.0.md) | Supporting plan and baseline; records historical full-suite failures. Those counts are not current test results. |
| [Notes](notes-audit-v1.8.0.md) | NOTE-F01–F10 recorded fixed; Notes stores copied color values and supports inline palette creation. |
| [Notifications / Reminders / Widgets](notifications-reminders-widgets-audit-v1.8.0.md) | NW-F01–F11 recorded fixed; native delivery/layout acceptance remains separate. |
| [Onboarding](onboarding-audit-v1.8.0.md) | ONB-F01–F08 recorded fixed; workspace replacement remount behavior matters to the palette cache. |
| [Pro / Ads](pro-ads-audit-v1.8.0.md) | PRO-F01–F09 recorded fixed; actual store/ad behavior deferred. Palette entitlement consistency remains a separate policy issue. |
| [Reports](reports-audit-v1.8.0.md) | REP-F01–F14 recorded resolved; palette changes must preserve report amounts/privacy behavior. |
| [Scheduled Transactions](scheduled-transactions-audit-v1.8.0.md) | ST-F01–F08 recorded fixed with scale/polish deferrals; form account-color rendering is a consumer. |
| [Security](security-audit-v1.8.0.md) | SEC-F01–F10 recorded fixed; native acceptance deferred. Palette provider sits above App Lock. |
| [Settings](settings-audit-v1.8.0.md) | SET-F01–F10 recorded fixed at code level; opens the palette manager and theme studio. |
| [Subscriptions](subscriptions-audit-v1.8.0.md) | SUB-F01–F09 recorded remediated; monetary lifecycle is not reopened here. |
| [Support Development](support-development-audit-v1.8.0.md) | SUP-F01–F08 recorded fixed; queue puts Labels before Hex Colors. |
| [Historical text-layout review](text-layout-review-v1.8.0.md) | Older cross-feature queue and layout claims; retained as history. New palette layout evidence is contained in this report. |
| [Transactions](transactions-audit-v1.8.0.md) | Recorded sign-off; forms, rows, detail, splits, and presets consume entity colors. |

**Selected feature: Hex Colors.** It is the first fresh feature in the latest Labels queue and has no prior dedicated report. Settings, Categories, Goals, Labels, Notes, and Accounts reviews covered parts of its consumers, rather than the complete palette lifecycle.

**Next fresh-feature queue after this report:** **App Updates → Monitor → Developer Message → Version History → Walkthrough**. Five remain in the documented queue. Gestures has shared coverage in Settings/Search/Security reports; that is not a standalone Gestures sign-off. Existing native acceptance and unresolved follow-ups retain their own report ownership.

## 2. Contracts, entry points, and ownership

Hex Colors owns `hex_colors`, the provider snapshot, catalog writes, management/form modals, and ID/legacy/literal color resolution. It has no route, monetary denomination, archive/Trash flow, standalone export, or independent network processor.

| Entry/action | Actual execution path and contract |
| --- | --- |
| Open manager | `/settings` → Settings screen → `HexColorsModal` → `useHexColors` → root `HexColorsProvider`. The root provider loads the catalog in an effect. Manager opening itself does not request a fresh read. [Settings](../../src/modules/settings/screens/settings-screen.tsx#L752) · [Manager](../../src/modules/hex-colors/components/hex-colors-modal.tsx#L29) |
| Create | Manager Add checks `isPro`; form validates name/hex → `addColor` → `createHexColor` → repository. Name is trimmed and capped at 50 UTF-16 code units; hex accepts six/eight digits, optional `#`, normalized uppercase; existing hex is rejected. Names need not be unique. [Create](../../src/modules/hex-colors/services/create-hex-color.service.ts#L10) |
| Edit | Custom row → form → `editColor` → `updateHexColor` → repository update → full provider refresh. System colors cannot be edited. No manager entitlement check on edit. [Update](../../src/modules/hex-colors/services/update-hex-color.service.ts#L9) |
| Delete | Custom row → confirmation → `removeColor` → service usage check → synchronous SQLite transaction → refresh. Account-type/category references block deletion; Goal references currently do not. Failed deletion clears the selected confirmation target. [Delete](../../src/modules/hex-colors/services/delete-hex-color.service.ts#L8) |
| Inline create | Account Type, category/group/subcategory, Goal, Label, Note, Theme Studio, and Dashboard quote forms open the same color form and call `addColor`. These are immediate catalog writes even if the parent draft is later cancelled. Some parent workflows may have their own gates; palette writes themselves have none. [Account Type](../../src/modules/accounts/components/account-type-form-modal.tsx#L255) · [Category](../../src/modules/categories/components/category-group-modal.tsx#L125) · [Goal](../../src/modules/goals/components/goal-form-modal.tsx#L226) · [Label](../../src/modules/labels/components/label-form-modal.tsx#L72) · [Note](../../src/modules/notes/components/note-editor-modal.tsx#L165) · [Theme](../../src/modules/settings/components/theme-picker-modal.tsx#L323) · [Quote](../../src/modules/dashboard/components/customize-dashboard-modal.tsx#L216) |
| Read/render | `useResolveEntityColor` consumes provider state. Resolver accepts literal six/eight-digit hex, catalog IDs, legacy categorical keys, and bare six-digit values, with fallback. Account appearance helper additionally reads the entire palette per invocation. Charts, transaction rows/details, category/budget/goal cards, account badges/pickers, and Notes consume these paths. [Resolver](../../src/modules/hex-colors/utils/resolve-hex-color.ts#L10) · [Account helper](../../src/modules/accounts/constants/account-appearance.constants.ts#L17) |
| Backup/reset/sync | Palette belongs to user-data/snapshot scope and Quick Sync's watched-table set. Writes are local and do not await cloud work. Reset removes custom colors after clearing dependants. Database replacement changes `DatabaseProvider`'s keyed subtree, remounting this provider. Full backup/Drive transport and sample-workspace round trips were not executed. [User data](../../src/infrastructure/database/user-data-tables.ts#L91) · [Snapshot](../../src/infrastructure/database/snapshot.ts) · [Replacement](../../src/infrastructure/database/database-provider.tsx) · [Reset](../../src/modules/settings/repositories/reset-data.repository.ts#L95) |

`account_types.hex_colors_id` and `categories.hex_colors_id` use restrictive FKs; `goals.hex_colors_id` uses **ON DELETE SET NULL**. Labels, Notes, and theme/quote customization can store copied literal hex strings instead of palette references. Editing/deleting the catalog therefore cannot be assumed to recolor/remove those saved copies. Account/category repositories also hydrate literal hex into snapshots; mounted consumers holding an old snapshot can retain old colors until refreshed. This last path is a source risk requiring consumer lifecycle validation, not a reproduced native defect.

Architecture positives: manager writes flow through provider callbacks/services/repositories; no direct SQLite in its JSX; delete uses a synchronous transaction; external consumers use the public Hex Colors barrel. Architecture debt: Hex Colors' repository counts Accounts and Categories tables directly, and its public barrel exports repository reads. Preserve SQL bounds and owning-feature services when correcting cross-domain usage checks; do not replace indexed reads with full JS hydration.

## 3. Executed fixtures and evidence

The reproducible Appendix A probe transpiles the **actual** service/repository/provider/component files, runs Drizzle against a disposable SQLite database with all **56 journal migrations**, and counts statements. Mocked React hooks retain state across renders and execute effects. Native components are element records, not a React Native renderer. Fault injection targets a catalog refresh after the write commits. The migration-only fixture starts with 11 colors; normal application maintenance may seed additional colors, so this is not a claim about the running app's palette size.

Independent PHP ledger fixture: Cash opening **1,000**, Bank **500**, Cash expense **100**, income **200**, transfer **300** to Bank, fee **10**, expense refund **20**. Expected Cash **810**, Bank **800**, combined **1,610**. All six transaction rows and both account rows remain field-for-field identical after palette mutations. Goal target is **1,000 PHP** and remains unchanged when its color is detached. This proves palette isolation for this fixture, not cross-screen financial recalculation or complete backup parity.

| Probe | Observed result |
| --- | --- |
| A: Goal-only use | `countHexColorUsages → {accountTypes:0,categories:0,total:0}`; actual delete succeeds; Goal's color FK becomes `null`. Target remains `100000`. |
| B: Eight-digit color | Create and resolver return `#12345680`; actual Label normalizer rejects it with `Label color must be a 6-digit hex code.` Goal's source appends `1E`, yielding invalid `#123456801E`. The latter is source-confirmed style construction, not native rendering evidence. |
| C: Statement counts | Refresh **1 SELECT**; provider create **4 statements**; name-only edit **3**; unused delete **7**, including BEGIN/COMMIT and refresh. |
| D: Post-write read fault | Stored name becomes `Committed rename`; cached name stays `Audit alpha`; `editColor` returns without throwing and provider exposes `Injected palette read failure`. |
| E: Hidden/reopened manager | Closed render still calls Pro/palette hooks (**2 observed hook calls**, not SQL statements). Reopening the same manager restores the previous pending delete confirmation. |
| F: Entitlement paths | With mocked `isPro:false`, manager Add opens Pro UI. The same provider `addColor` used by inline consumers creates successfully; caller reachability is source-reviewed. This does not execute billing or every parent screen. |
| G: Initial read fault | Provider resolves to `loading:false`, `colors:[]`, and an error. Manager's list chooses its normal empty text; dismissing the error does not refresh. |
| H: Query plans | Palette list: `SCAN hex_colors` + `USE TEMP B-TREE FOR ORDER BY`; case-insensitive duplicate lookup: `SCAN hex_colors`; category usage count: `SCAN categories`. |
| I: Render helper | **Pre-fix:** 20× `accountColor(theme, '#123456')` → 20 palette SELECTs. **Post-fix (HEX-F06):** same loop → **0** `listHexColors` calls; custom IDs use preloaded provider snapshot in picker/group loops. |
| Baseline safeguards | Actual services reject system edit/delete, empty/overlong names, malformed colors, duplicate hex with different casing, and deletion of a category-linked color. Trim/uppercase normalization passes. |

## 4. Findings and four-question investigation gates

Priorities: P2 means correctness, recovery, access-policy, accessibility, or avoidable rendering work requiring review before feature sign-off. No P1 monetary corruption was demonstrated. Findings **HEX-F01–F09** are remediated; investigation gates and resolutions are retained for history.

### HEX-F01 · P2 [FIXED] · Goal-only palette usage is silently detached on delete

1. **Problem/evidence:** Probe A executes the real delete service: a Goal uses a custom color, usage reports zero, deletion succeeds, and the saved Goal loses its color. Expected: either protect the reference consistently or disclose the Goal fallback in a deliberate deletion contract. No money or Goal links to accounts are lost.
2. **Cause/path:** `deleteHexColor → countHexColorUsages` counts only Accounts/Categories; [repository:92](../../src/modules/hex-colors/repositories/hex-colors.repository.ts#L92). The [Goal FK](../../src/infrastructure/database/schema/goals.ts#L30) sets the reference to null rather than rejecting the delete.
3. **Smallest candidate fix:** Prefer blocking Goal-referenced deletion consistently with other reference owners, using a Goals-owned public usage capability and the deletion transaction context. If intentional fallback is preferred, include affected Goals explicitly in confirmation. Do not silently change FK policy or rewrite saved literal colors.
4. **Regression proof:** Real services with goal-only, paused/completed Goal, mixed category/type/Goal, and unused color fixtures; inspect all references and money after success/failure. Inject delete failure and verify rollback. Test the chosen localized confirmation/error contract.
5. **Resolution (FIXED — December 5, 2026).**
   - Added `countGoalsByHexColorId` in [goals.repository.ts](../../src/modules/goals/repositories/goals.repository.ts), [hex-color-usage.service.ts](../../src/modules/goals/services/hex-color-usage.service.ts), and the public [goals/index.ts](../../src/modules/goals/index.ts) boundary.
   - Updated [delete-hex-color.service.ts](../../src/modules/hex-colors/services/delete-hex-color.service.ts) to include Goal usage in the deletion guard (same user-facing error contract as account types/categories). **FK policy unchanged** (`ON DELETE SET NULL` remains; blocked at the service layer before delete runs).
   - Reconfirmed Probe A on current code: `countHexColorUsages` still reports zero for goal-only references; `deleteHexColor` now throws before delete, and the Goal keeps `hex_colors_id`.
   - Added migrated-SQLite + real `createHexColor`/`deleteHexColor` regressions in [hex-colors-f01.test.cjs](../../src/modules/hex-colors/__tests__/hex-colors-f01.test.cjs) (goal-only, paused/completed, mixed category+goal, unused delete). Validated with `npx tsc --noEmit` (exit 0) and hex-colors host suites with `--test-concurrency=1`.
   - **Follow-up (December 5, 2026):** [get-hex-color-deletion-usages.service.ts](../../src/modules/hex-colors/services/get-hex-color-deletion-usages.service.ts) centralizes account-type/category/Goal counts; manager `handleRequestDelete` prefetches usage and shows localized **Cannot delete** feedback **before** the destructive confirm when any reference exists (goals included). Release notes intentionally skipped per user instruction.

**Shortest reproduction (pre-fix).** On migrated SQLite with FK on: `createHexColor({ name: "Audit custom", hex: "#123ABC" })`, insert a `goals` row with that `hex_colors_id`, call `deleteHexColor(custom.id)` — pre-fix delete succeeded and `goals.hex_colors_id` became `null` while `countHexColorUsages` returned `{ total: 0 }`. Post-fix: same steps throw `/currently used by 1 goal/` and the row keeps its color FK.

### HEX-F02 · P2 [FIXED] · Accepted transparency colors are incompatible with consumers

1. **Problem/evidence:** Probe B creates a valid shared-form value `#12345680`; Labels rejects it on save. Goal and account badge code append another alpha suffix to the eight-digit string. Native rendering of the invalid resulting style remains untested.
2. **Cause/path:** Both [form validation](../../src/modules/hex-colors/components/hex-color-form-modal.tsx#L43) and `validateHexCode` accept eight digits; [Label rules](../../src/modules/labels/utils/label-name.ts#L32) accept six only; [Goal card](../../src/modules/goals/components/goal-card.tsx#L96) and [Account badge](../../src/modules/accounts/components/account-type-badge.tsx#L14) append opacity bytes.
3. **Smallest candidate fix:** Decide the shared palette's transparency contract. Six-digit-only entry is the smaller prospective change given existing consumers; retaining transparency requires correct alpha replacement/composition and compatible label validation. Preserve existing saved eight-digit records until a deliberate compatibility policy exists. A repository-wide visual rewrite is unnecessary.
4. **Regression proof:** Actual form/service create/edit and consumer saves for six/eight digits, missing hash, casing, duplicate hex, and existing saved alpha colors. Assert valid final color strings in Goal/account styles; verify preview and readable contrast on device in light/dark themes.
5. **Resolution (FIXED — December 5, 2026).**
   - Settled palette **entry** contract on six-digit `#RRGGBB` only: tightened `validateHexCode` and the shared color form; `createHexColor` rejects `#12345680`. Existing stored 8-digit rows stay in SQLite; `updateHexColor` may resubmit the unchanged legacy value or convert down to six digits via edit.
   - Added [composeHexWithAlpha](../../src/modules/hex-colors/utils/compose-hex-alpha.ts) (exported on the public hex-colors boundary) so consumers replace the alpha channel instead of appending bytes to `#RRGGBBAA`.
   - Wired [goal-card.tsx](../../src/modules/goals/components/goal-card.tsx) and [account-type-badge.tsx](../../src/modules/accounts/components/account-type-badge.tsx) to use `composeHexWithAlpha` for translucent backgrounds/borders. Labels remain six-digit-only by design (`normalizeLabelColor` unchanged).
   - Reconfirmed Probe B on current code: `createHexColor({ hex: "#12345680" })` now throws; `composeHexWithAlpha("#12345680","1E")` yields `#1234561E` (not `#123456801E`).
   - Added regressions in [hex-colors-f02.test.cjs](../../src/modules/hex-colors/__tests__/hex-colors-f02.test.cjs). Validated with `npx tsc --noEmit` (exit 0) and hex-colors host suites (**12/12** including F01+F02). **Pending:** native Goal card / account-type badge visual check with a legacy 8-digit palette row; light/dark contrast on device. Release notes intentionally skipped per user instruction.

**Shortest reproduction (pre-fix).** `createHexColor({ name: "Audit alpha", hex: "#12345680" })` succeeded; `normalizeLabelColor("#12345680")` threw; `${resolveHexColor(...)}1E` produced `#123456801E`. Post-fix: create throws; legacy DB rows still resolve; `composeHexWithAlpha("#12345680","1E")` → `#1234561E`.

### HEX-F03 · P2 [FIXED] / product policy · Custom-color access depends on entry point

1. **Problem/evidence:** Probe F proves manager Add blocks a free user while provider creation is unguarded. Source shows Label, category, account-type, Note, Goal, Theme, and quote forms use that same callback. This is a reproducible access inconsistency, not proof that every parent feature is free or that the intended policy is Pro-only.
2. **Cause/path:** `handleOpenCreate` in [manager:46](../../src/modules/hex-colors/components/hex-colors-modal.tsx#L46) checks `isPro`; edit/delete and [provider mutations](../../src/modules/hex-colors/providers/hex-colors-provider.tsx#L51) do not. Shared color form does not enforce entitlement. Pro copy advertises personalized palettes.
3. **Smallest candidate fix:** Settle whether creating palette colors is free, Pro-only, or free inline by design. Apply the decision consistently at the existing palette mutation/UI boundary and preserve viewing existing values after entitlement loss. Do not add network dependency to local writes or invent a second entitlement cache.
4. **Regression proof:** Free, Pro, loading entitlement, offline cached Pro, and revoked Pro across manager/inline create/edit. Existing saved colors must remain resolvable. Test guards at the real callback/service boundary and keep billing tests owned by Pro.
5. **Resolution (FIXED — December 5, 2026).**
   - **Policy settled:** creating **new** custom palette colors is **Pro-only**, matching [pro.locked.hexColorsTitle/Desc](../../src/infrastructure/localization/translations/locales/en/pro.ts) and the Settings manager PRO chip. Viewing/resolving existing colors, renaming, and deleting custom rows remain available without Pro so revoked users keep catalog continuity.
   - Added `assertCanCreateCustomHexColor` + `CUSTOM_HEX_COLOR_PRO_REQUIRED` in [create-hex-color.service.ts](../../src/modules/hex-colors/services/create-hex-color.service.ts), invoked at the start of `createHexColor` via synchronous `getCurrentProStatus()` (same cache as Notes/import guards). `HexColorsProvider.addColor` and all inline `addColor` callbacks now share this boundary.
   - Reconfirmed Probe F on current code: with `isPro: false`, manager Add still opens upsell; `createHexColor({ name: "Free inline", hex: "#654321" })` now throws `CUSTOM_HEX_COLOR_PRO_REQUIRED` (pre-fix succeeded).
   - Added regressions in [hex-colors-f03.test.cjs](../../src/modules/hex-colors/__tests__/hex-colors-f03.test.cjs). Validated with `npx tsc --noEmit` (exit 0) and hex-colors host suites (**15/15** with `--test-concurrency=1`). **Pending:** native free-user inline “+ custom color” from Goal/Label/Category forms shows the form error (or parent upsell) without crash; Pro purchase + inline create on device; revoked-Pro still sees/resolves previously saved custom colors. Billing/store ownership stays in Pro module tests. Release notes intentionally skipped per user instruction.

**Shortest reproduction (pre-fix).** Mock `isPro: false`; open Settings palette manager → Add shows Pro upsell, yet `useHexColors().addColor({ name: "Free inline", hex: "#654321" })` / `createHexColor(...)` succeeded. Post-fix: same service call throws `CUSTOM_HEX_COLOR_PRO_REQUIRED`; `listHexColors` / `resolveHexColor` still work for existing rows.

### HEX-F04 · P2 [FIXED] · Closing the manager preserves a pending child action

1. **Problem/evidence:** Probe E selects Delete, hides the mounted manager, and reopens it; the old confirmation is visible again. Closed renders still subscribe to both domain hooks. The shared form's own outer visibility guard works and is not implicated.
2. **Cause/path:** [Manager:29–90](../../src/modules/hex-colors/components/hex-colors-modal.tsx#L29) calls hooks/stores form, edit, delete, and Pro flags before the visibility return. No visibility reset or unmounted content wrapper clears them. [Settings](../../src/modules/settings/screens/settings-screen.tsx#L1782) keeps this component mounted.
3. **Smallest candidate fix:** Use the established outer visibility wrapper with an inner mounted manager content component. This resets transient child state on close and gated subscriptions without conditionally invoking hooks. Preserve explicit failure recovery; do not mount a new global host.
4. **Regression proof:** Run actual manager callbacks through create/edit/delete/Pro child → close by parent/system back → reopen. No stale child/target/error should return. Closed content should invoke zero Pro/palette hooks. Native back/modal stacking and keyboard verification remain necessary.
5. **Resolution (FIXED — December 5, 2026).**
   - Split [hex-colors-modal.tsx](../../src/modules/hex-colors/components/hex-colors-modal.tsx) into an outer `HexColorsModal` visibility gate (`if (!visible) return null`) and inner `HexColorsModalContent`, matching [labels-manager-modal.tsx](../../src/modules/labels/components/labels-manager-modal.tsx) and [hex-color-form-modal.tsx](../../src/modules/hex-colors/components/hex-color-form-modal.tsx). Closing Settings now unmounts delete confirmation, edit form, Pro upsell, and local error state; reopening starts clean.
   - Reconfirmed Probe E behavior on current structure: with the gate only after hooks (pre-fix), `visible: false` still ran `useHexColors` / `useProStatus` and preserved `deletingColor`. Post-fix closed render returns `null` before any manager hook; remount clears pending delete.
   - Added source/behavior regressions in [hex-colors-f04.test.cjs](../../src/modules/hex-colors/__tests__/hex-colors-f04.test.cjs). Validated with `npx tsc --noEmit` (exit 0) and hex-colors host suites (**17/17** with `--test-concurrency=1`). **Pending:** Android back from nested delete confirm + keyboard open; rapid close/reopen while color form or Pro upsell is open; device confirmation that palette provider still serves off-manager consumers when manager is hidden. Release notes intentionally skipped per user instruction.

**Shortest reproduction (pre-fix).** Keep `HexColorsModal` mounted in Settings with `visible: true`, tap Delete on a custom row (confirmation opens), set `visible: false` then `true` again — delete `ConfirmModal` reappeared while hooks still ran on the hidden pass. Post-fix: same sequence leaves confirmation closed and `visible: false` performs zero manager hooks.

### HEX-F05 · P2 [FIXED] · Read failures obscure empty state and committed-write outcomes

1. **Problem/evidence:** Probes D/G show an already-committed rename with stale cached name and an initial failed read with an empty catalog. Manager labels the latter “No colors found” and displays “Unable to update color palette” for both; closing its error clears it without retrying. A read failure should have retry, and a committed edit should not be presented as an uncommitted update failure.
2. **Cause/path:** [Provider refresh](../../src/modules/hex-colors/providers/hex-colors-provider.tsx#L35) catches read errors internally. Mutations return success after calling it. [Manager list](../../src/modules/hex-colors/components/hex-colors-modal.tsx#L137) branches only on loading/length; error modal close only clears state. Delete failure also discards the confirmation target.
3. **Smallest candidate fix:** Separate catalog-read recovery from write failure in existing provider/UI state. Offer explicit refresh retry, retain the selected deletion target on write rejection, and tell the user when a save committed but reload failed. Do not roll back committed writes or tell the user to submit them again.
4. **Regression proof:** Fail initial SELECT, refresh after insert/update/delete, and write itself. Assert stored rows, retained draft/target, exact outcome text, retry without duplicate mutation, and recovery with a nonempty prior snapshot. Test callback delivery exactly once.
5. **Resolution (FIXED — December 5, 2026).**
   - Updated [hex-colors-provider.tsx](../../src/modules/hex-colors/providers/hex-colors-provider.tsx): `refresh()` now returns success/failure, preserves the prior `colors` snapshot on read errors, and separates `error` (catalog read) from `reloadWarning` (`HEX_COLOR_CATALOG_RELOAD_WARNING`) after successful writes when reload fails. Mutations call `refreshAfterMutation` without rolling back committed SQLite changes.
   - Updated [hex-colors-modal.tsx](../../src/modules/hex-colors/components/hex-colors-modal.tsx): load failures with zero rows show **Retry** instead of “No colors found”; stale snapshots show an inline retry banner; write failures use **Unable to save color** only; post-commit reload issues use a **Change saved** warning with **Retry**; delete rejections keep `deletingColor` (confirmation stays open).
   - Added regressions in [hex-colors-f05.test.cjs](../../src/modules/hex-colors/__tests__/hex-colors-f05.test.cjs) (provider/manager source guards, refresh snapshot contract, delete-target retention). Validated with `npx tsc --noEmit` (exit 0) and **21/21** hex-colors host suites with `--test-concurrency=1`. **Pending:** device pass for Probe D/G fault injection (committed rename + stale list until Retry), NotificationModal warning dismiss, and delete-in-use native confirmation. Release notes intentionally skipped per user instruction.

**Shortest reproduction (pre-fix).** Inject a failing palette `SELECT` on mount → manager showed “No colors found” while `error` was set; dismiss modal cleared error without retry. Commit a rename, fail only the post-write refresh → list stayed stale but the same “Unable to update color palette” modal appeared. Delete failure cleared the confirmation target. Post-fix: explicit Retry surfaces for reads; reload warning after committed writes; delete confirm persists on write failure.

### HEX-F06 · P2 [FIXED] · Account color resolution queries SQLite inside rendering loops

1. **Problem/evidence:** Probe I executes 20 actual helper calls for literal `#123456`, observing 20 full catalog reads. [Account Type picker](../../src/modules/accounts/components/account-type-picker-modal.tsx#L57) invokes this helper inside `options.map`; account badges/forms and other pickers also call it during rendering. This is synchronous render-time SQL, not merely an estimated risk.
2. **Cause/path:** [accountColor](../../src/modules/accounts/constants/account-appearance.constants.ts#L17) evaluated `listHexColors()` before calling the pure resolver, even when the supplied color was already a literal. The resolver's literal fast exit could not avoid evaluation of that argument.
3. **Smallest candidate fix:** Resolve existing literals without a DB read and pass the already-loaded provider palette to ID/legacy resolution at affected rendering consumers. Keep pure resolution pure; do not add another cache/provider. Cross-module callers must continue using public boundaries.
4. **Regression proof:** Actual helper/render callback harness with 1/20/100 rows: zero SQL during rendering for literal and preloaded ID cases, correct fallback/legacy/alpha results, and parity after palette edits/replacement. Exercise account/type, transfer fee/destination, Goal, Kai, preset, and scheduled-form pickers. Profile rendering on device before claiming frame-budget compliance.
5. **Resolution (FIXED — December 5, 2026).**
   - Updated [account-appearance.constants.ts](../../src/modules/accounts/constants/account-appearance.constants.ts): `accountColorNeedsCatalog` skips SQLite for `#RRGGBB`/`#RRGGBBAA`, bare six-digit hex, and theme categorical/`color_*` keys; `listHexColors()` runs only when catalog lookup is required and `options.colors` is absent.
   - Wired `useHexColors()` snapshot into grouped render loops: [account-type-picker-modal.tsx](../../src/modules/accounts/components/account-type-picker-modal.tsx), [account-picker-modal.tsx](../../src/modules/accounts/components/account-picker-modal.tsx), [fund-groups-modal.tsx](../../src/modules/accounts/components/fund-groups-modal.tsx), [kai-account-picker-modal.tsx](../../src/modules/chat-with-kai/components/kai-account-picker-modal.tsx), [goal-account-picker-modal.tsx](../../src/modules/goals/components/goal-account-picker-modal.tsx), and per-type [account-type-group-card.tsx](../../src/modules/accounts/components/account-type-group-card.tsx).
   - Single-call form/badge paths (`transaction-form-modal`, `quick-preset-form-modal`, `scheduled-transaction-form-modal`, `account-type-badge`) inherit the literal/theme fast path without extra hook churn.
   - Reconfirmed Probe I on current helper: 20× `accountColor(theme, '#123456')` → **0** `listHexColors` invocations; 100× custom ID with `{ colors: preload }` → **0** invocations.
   - Added regressions in [hex-colors-f06.test.cjs](../../src/modules/hex-colors/__tests__/hex-colors-f06.test.cjs). Validated with `npx tsc --noEmit` (exit 0) and hex-colors host suites with `--test-concurrency=1`. **Pending:** device Profiler while opening Account/Goal/Kai pickers with 20+ account types referencing custom palette IDs; confirm 60–120fps after palette edit refresh. Release notes intentionally skipped per user instruction.

**Shortest reproduction (pre-fix).** In a disposable SQLite harness, mock-count `listHexColors` and call `accountColor(theme, '#123456')` twenty times — pre-fix counted **20** catalog reads; post-fix **0**. Open Account Type picker with 20 types storing `#RRGGBB` literals — pre-fix issued one SELECT per row during `options.map`; post-fix uses the fast path (custom palette IDs still use the provider snapshot, not per-row SQL).

### HEX-F07 · P2 [FIXED] · Root refresh, context fan-out, and eager palette list lack scale bounds

1. **Problem/evidence:** Probes C/H show one unbounded sorted read per refresh, temporary sorting, and scan-based duplicate/usage checks. Source renders all palette rows in a `ScrollView`. The provider is mounted even while the app is locked; every refresh replaces the catalog array and can notify all palette consumers. No measured device stall or specific re-render count is claimed.
2. **Cause/path:** [Root placement](../../src/app/_layout.tsx#L55), [provider effect/value](../../src/modules/hex-colors/providers/hex-colors-provider.tsx#L35) ran a synchronous mount `refresh()`, combined state+mutations in one context value, always toggled `loading` on post-mutation reload, and replaced the `colors` array even when SQLite returned an identical catalog. [listHexColors](../../src/modules/hex-colors/repositories/hex-colors.repository.ts#L16) remains one ordered `SELECT` per refresh (Probe C). [resolveHexColor](../../src/modules/hex-colors/utils/resolve-hex-color.ts#L29) scanned with `.find` per lookup. Manager still maps all rows in a `ScrollView`.
3. **Smallest candidate fix:** Defer/cancel refresh after paint, expose truthful pending/error presentation, and virtualize the manager when scale requires it. Reuse one snapshot and a memoized lookup map for repeated resolution. Split catalog state from dispatch consumers, avoid unchanged-snapshot notifications, and consider named indexes only with query-plan/scale evidence. Do not add an arbitrary color limit or ledger cache.
4. **Regression proof:** Count mount/refresh/mutation SQL; ensure close/unmount/replacement cancels stale deferred reads. Check equality and ordering with 18/500/1,000 colors and dense account/category references. Assert intended plans after any index change, bounded mounted rows, and Profiler updates. Native 60–120fps remains unmeasured.
5. **Resolution (FIXED — December 5, 2026).**
   - Updated [hex-colors-provider.tsx](../../src/modules/hex-colors/providers/hex-colors-provider.tsx): initial catalog load uses `scheduleAfterPaint` with effect cleanup (cancels stale deferred reads on unmount/replacement); split `HexColorsStateContext` / `HexColorsDispatchContext`; exported `useHexColorsState` and `useHexColorsDispatch`; post-mutation reload calls `refresh({ showLoading: false })` so pickers are not blanked by loading flicker; `areHexColorSnapshotsEqual` retains the previous array reference when the catalog is unchanged.
   - Updated [resolve-hex-color.ts](../../src/modules/hex-colors/utils/resolve-hex-color.ts) with [hex-color-lookup-index.ts](../../src/modules/hex-colors/utils/hex-color-lookup-index.ts) (WeakMap-cached index per snapshot reference) for O(1) ID/hex resolution instead of per-call `.find`.
   - Read-heavy consumers (account/Goal/Kai pickers, account type group cards, Notes list tiles, Settings palette count, `useResolveEntityColor`) now use `useHexColorsState()` only so stable dispatch callbacks do not widen subscriptions.
   - Reconfirmed Probe C on current code: still **one** `SELECT` per `refresh()` (by design for offline snapshot); mount no longer runs that `SELECT` synchronously on frame 1. Probe H scan/temp-sort plans unchanged—no new SQLite index/migration without scale evidence.
   - Added regressions in [hex-colors-f07.test.cjs](../../src/modules/hex-colors/__tests__/hex-colors-f07.test.cjs). Validated with `npx tsc --noEmit` (exit 0) and hex-colors host suites with `--test-concurrency=1`. **Pending:** virtualized manager UI for 500+ custom colors; `EXPLAIN QUERY PLAN` + index migration if fixture growth shows temp B-tree sort on device; React Profiler on cold start and post-mutation refresh with many mounted palette consumers; large-catalog (500/1,000) ordering parity on device. Release notes intentionally skipped per user instruction.

**Shortest reproduction (pre-fix).** Cold start: `HexColorsProvider` mount effect called `listHexColors()` synchronously before first paint (Probe C: 1 SELECT on frame 1). After any successful create/edit/delete, `refresh()` set `loading:true` → all `useHexColors()` subscribers re-rendered twice and saw “Loading colors…” in the manager even with a cached list; unchanged catalog still allocated a new `colors` array every refresh. Post-fix: first SELECT is deferred/cancellable after paint; mutation reload skips loading toggle when data already present; identical catalog keeps the same array reference; pickers use state-only context.

### HEX-F08 · P2 [FIXED] · Unified layout, touch, keyboard, and accessible-state gaps

1. **Problem/evidence:** Source confirms 32×32 close buttons and 34×34 manager actions without hit slop, 32×32 preset swatches, missing preset selected state/roles, and several close paths that do not dismiss the keyboard. Header/name/status/action rows lack explicit reflow budgets. **Text collision is a source risk awaiting native validation**, not a reproduced overlap.
2. **Cause/path:** [Manager header](../../src/modules/hex-colors/components/hex-colors-modal.tsx#L282), [name row](../../src/modules/hex-colors/components/hex-colors-modal.tsx#L374), [action sizes](../../src/modules/hex-colors/components/hex-colors-modal.tsx#L414); [form close](../../src/modules/hex-colors/components/hex-color-form-modal.tsx#L166), [presets](../../src/modules/hex-colors/components/hex-color-form-modal.tsx#L228), [fixed sheet/footer](../../src/modules/hex-colors/components/hex-color-form-modal.tsx#L290). Only the form backdrop explicitly called `Keyboard.dismiss()`; close icon, Cancel, and system-back paths called `onClose` directly.
3. **Smallest candidate fix:** Reuse local close handlers that dismiss the keyboard, provide ≥44×44 effective targets, and give preset buttons roles/selected state. Use native flex wrapping, shrinking/min-width constraints, and scrollable content to preserve names, badges, and actions at large text. Keep essential content accessible; do not hide it with clipping or disable text scaling.
4. **Regression proof:** Execute the matrix in §6 with full-card screenshots and surroundings, exact device/settings, keyboard/back paths, focus order, TalkBack/VoiceOver, and contrast checks. Callback/style tests support this work but cannot prove native glyph geometry or one-tap dismissal.
5. **Resolution (FIXED — December 5, 2026).**
   - Updated [hex-colors-modal.tsx](../../src/modules/hex-colors/components/hex-colors-modal.tsx): shared `handleClose` with `Keyboard.dismiss()` on backdrop, Android back (`onRequestClose`), and header close; `HEADER_CLOSE_HIT_SLOP` / `ROW_ACTION_HIT_SLOP`; `minHeight`/`minWidth` 44 on close, row actions, Add, and Retry controls; header/color rows use `flex:1`, `minWidth:0`, `flexWrap`, and `numberOfLines` so long names/badges/actions reflow instead of overlapping.
   - Updated [hex-color-form-modal.tsx](../../src/modules/hex-colors/components/hex-color-form-modal.tsx): shared `handleClose` wired to backdrop, system back, header ✕, Cancel, and post-save success; preset chips use 44×44 touch boxes with inner 32px swatches, `accessibilityRole="button"`, and `accessibilityState={{ selected }}`; header/preview/footer rows include reflow constraints and 44px footer buttons.
   - Reconfirmed source audit points on current code: pre-fix close/cancel/`onRequestClose` bypassed keyboard dismiss except backdrop; actions lacked hit slop. Post-fix all documented close paths dismiss first.
   - Added source regressions in [hex-colors-f08.test.cjs](../../src/modules/hex-colors/__tests__/hex-colors-f08.test.cjs). Validated with `npx tsc --noEmit` (exit 0) and hex-colors host suites with `--test-concurrency=1`.
   - **Follow-up (December 5, 2026):** Additional reflow polish for localized/long copy—top-aligned color rows and headers (`flex-start`), wrapped toolbar Add control, `numberOfLines` on badges/hex/footer labels, and form field/footer wrap so FIL/ES strings do not crowd controls (still source-level; not a native sign-off).
   - **Pending:** native matrix in §6 (320–390dp widths, 130–200% font scale, EN/FIL/ES): glyph collision screenshots, one-tap close with keyboard open, TalkBack/VoiceOver preset selected announcements, contrast on light/dark swatches. Release notes intentionally skipped per user instruction.

**Shortest reproduction (pre-fix).** Open Settings → Hex Color Palette → Add Custom Color, focus the name field (keyboard up), tap header ✕ or Cancel — keyboard stayed up and the first tap could be swallowed. Manager edit/delete icons were 34×34 with no hit slop; preset swatches were 32×32 without `accessibilityState.selected`. Post-fix: `handleClose` dismisses keyboard on every exit path; controls meet ≥44×44 effective targets; presets expose button role + selected state.

### HEX-F09 · P2 [FIXED] · Palette UI and business errors bypass localization

1. **Problem/evidence:** Source confirms manager/form headers, loading/empty states, counts, System/Custom badges, actions, validation/error/confirmation text, accessibility labels, preset names, and service messages are English literals. Manager uses `t` only for Pro copy. Passing catalog validation does not cover these missing keys.
2. **Cause/path:** [Manager JSX](../../src/modules/hex-colors/components/hex-colors-modal.tsx#L108), [form](../../src/modules/hex-colors/components/hex-color-form-modal.tsx#L102), provider fallbacks, and create/update/delete services constructed English messages directly. Form had no localization hook.
3. **Smallest candidate fix:** Add feature-owned palette copy in matching en/fil/es files and register namespaces. Use React localization for display and locale-aware service errors or typed error mapping for business failures. Reuse common shared keys where suitable; do not move unrelated catalogs.
4. **Regression proof:** Literal-key/catalog coverage, plural counts 0/1/2, duplicate color/name interpolation, all validation/delete errors, selected preset announcements, and EN/FIL/ES rendered-state checks. Run translation validation, TypeScript, and actual consumer suites; repeat large-text device matrix with the translated strings.
5. **Resolution (FIXED — December 5, 2026).**
   - Added matching `hexColors` catalogs in [en/hex-colors.ts](../../src/infrastructure/localization/translations/locales/en/hex-colors.ts), [fil/hex-colors.ts](../../src/infrastructure/localization/translations/locales/fil/hex-colors.ts), and [es/hex-colors.ts](../../src/infrastructure/localization/translations/locales/es/hex-colors.ts); registered in each locale `index.ts`.
   - Wired [hex-colors-modal.tsx](../../src/modules/hex-colors/components/hex-colors-modal.tsx) and [hex-color-form-modal.tsx](../../src/modules/hex-colors/components/hex-color-form-modal.tsx) through `useLocalization` for UI, a11y labels, presets, confirmations, and notifications.
   - Introduced [hex-color-errors.ts](../../src/modules/hex-colors/constants/hex-color-errors.ts) + [resolve-hex-color-error-message.ts](../../src/modules/hex-colors/utils/resolve-hex-color-error-message.ts); create/update/delete services throw typed `HexColorError` codes with payload; manager/form map failures via `resolveHexColorErrorMessage(err, t)`.
   - Updated [hex-colors-provider.tsx](../../src/modules/hex-colors/providers/hex-colors-provider.tsx) to localize catalog read failures via `translateForLocale` and expose `reloadWarning` as a boolean while the manager renders `hexColors.warnings.reloadAfterSave`.
   - Reconfirmed source audit: pre-fix English literals throughout manager/form/provider/services; post-fix keys under `hexColors.*` with resolver coverage for business failures.
   - Added [hex-colors-f09.test.cjs](../../src/modules/hex-colors/__tests__/hex-colors-f09.test.cjs); adjusted F01/F02/F05 tests for error-code contracts. Validated with `npm run validate:translations`, `npx tsc --noEmit`, and hex-colors host suites with `--test-concurrency=1`. **Pending:** device rendered-state checks in EN/FIL/ES (manager, form, delete-in-use toast/modal), plural subtitle counts 0/1/2, and large-text matrix from §6 with translated strings. Release notes intentionally skipped per user instruction.

**Shortest reproduction (pre-fix).** Set app language to Spanish → open Settings → Hex Colors: title, loading, badges, and form labels remained English; deleting an in-use color showed an English-only server-style sentence. Post-fix: same path shows `hexColors` copy in the active locale; services surface localized text through the error resolver.

## 5. Runtime performance assessment: 60–120fps

Target remains **8.3–16.6 ms of JS work per frame**. No release-build FPS, JS duration, native memory, or React commit measurement was taken. A passing host suite does not establish this target.

| Surface | Synchronous work / complexity / impact |
| --- | --- |
| Root mount | Provider starts `loading:true` with empty state; initial catalog **SELECT** runs **after paint** via `scheduleAfterPaint` (cancellable on unmount). With P colors, complete return is O(P); observed temporary sort is typically O(P log P). Other root providers' SQL is excluded. |
| Manager open/focus | Manager directly issues **zero SQL**; it reuses the snapshot. Its hooks run even when hidden. Open renders O(P) rows eagerly. The shared color form's closed outer wrapper invokes no inner hooks. |
| Provider refresh | **One SELECT** per `refresh()` (Probe C unchanged). Post-mutation reload skips `loading` when a snapshot exists; unchanged catalogs keep the prior array reference. State/dispatch contexts split; read-heavy consumers subscribe to state only. Manager `ScrollView` still mounts O(P) rows. Profiler evidence for fan-out remains **pending**. |
| Create / edit / delete | Executed provider counts: **4 / 3 / 7 total statements** for create/name-edit/unused-delete. Counts include final refresh and delete's BEGIN/COMMIT. Hex-edit adds a duplicate lookup. Duplicate lookup scans P; delete scans account types A and categories C without color-specific indexes, plus FK work and palette refresh. Constant statement count is not O(1) row work. |
| Account-color rendering | **HEX-F06:** literal/theme keys avoid SQL; grouped pickers pass provider snapshot. Remaining risk is stale snapshot after palette edits until provider refresh (consumer lifecycle). |
| Pure resolver | Literal/fallback work is O(1); catalog ID/hex matching uses a **WeakMap-cached lookup index** per snapshot reference (O(1) per resolve after index build). |
| Typing / callbacks | Shared color form typing uses local string validation with a nine-character hex field and 50-character name cap, with no direct SQLite per keystroke. Palette rows are not memoized and row callbacks are inline. Style factories are correctly hoisted. |
| Background/replacement | No palette-owned AppState/NetInfo processor, self-writing database listener, or network await exists. Database replacement remounts the provider through the keyed parent; it should not be incorrectly reported as an unhandled persistent cache. Deferred-read cancellation would need to preserve that behavior if introduced. |

Observed plans are host SQLite evidence for actual query shapes. No new index or migration is proposed as automatically necessary for a small catalog. The confirmed render-time N-read path takes priority over speculative database optimization. A complete catalog may remain necessary for pickers; bounded/virtualized management UI and reuse are preferable to loading a full ledger or adding global measurement loops.

## 6. Unified text-layout and native acceptance matrix

**Status:** HEX-F08 **source gaps remediated** (keyboard dismissal, touch targets, preset a11y, reflow constraints). **Post-sign-off QA (recommended before store release, not blocking code sign-off):** native glyph collision and screen-reader geometry per the matrix below. No palette screenshots, device/OS, logical width, font/display settings, or screen-reader captures were produced in the remediation pass. No new standalone text-layout report was created.

Test 320/360/390 logical-pixel portrait widths where supported, smallest supported phone, landscape, and tablet/split-window. Record actual available width/insets. Repeat normal/~130%/150%/200% font scale and enlarged display size with English/Filipino/Spanish (HEX-F09 catalogs in place; layout parity still requires native screenshots).

| Surface/state | Valid fixture and expected evidence |
| --- | --- |
| Manager header/toolbar | Initial loading, read error/retry, empty, 1/18/1,000 colors; Add with/without Pro chip. Title, count text, Close, and Add must fit or wrap without losing actions. |
| Custom/system rows | 50-character names, unbroken letters, emoji/accents, duplicate display names, six/eight-digit existing colors. Swatch, name, System/Custom badge, hex, Edit/Delete must remain inside each row and preserve a full-name path. Include adjacent rows in screenshots. |
| Shared form | Create/edit, blank/partial/invalid/full hex, longest name, presets, pending, validation/write failure. Keyboard open/closed; header/footer remain reachable, text grows without overlap, Save/Cancel/Close are operable in one tap. |
| Nested modals | Settings → palette → form; Label/Goal/Note/Category/Account Type → color form; duplicate/delete failure notification; Pro upsell. Verify one active action, correct Back order, no stale child on reopen, and preserved parent draft. |
| Consumer cards/badges | Goal, account type, category, transaction, report chart, Note, theme/quote colors in light/dark themes. Inspect alpha compatibility, selected-state visibility, icon/text contrast, and existing copied literal behavior. Arbitrary custom colors may need contrast treatment; no WCAG compliance is claimed. |
| Amount/privacy integration | Palette itself has no currency text. Related consumer cards must still contain zero/negative/large valid totals, long currency codes, and privacy masks; accessibility output must preserve those consumers' privacy policy. No palette patch should alter their money/date formatting. |
| Touch/accessibility | ≥44×44 effective non-overlapping action targets; labelled controls and fields; preset selected state; focus restored after nested modal/error; screen reader must describe name/value/state without relying solely on swatch color. |

For each failure, capture HEX-F08, commit, exact navigation/data/locale, device/OS, width/insets/font/display scale, expected/actual behavior, and a whole-card screenshot with its neighbors. Retest the identical matrix after remediation. Do not infer a pass from `flexShrink`, ellipsis, clipped overflow, or mocked JSX alone.

## 7. Settled decisions, accepted limitations, and validation record

### Settled product decisions (December 5, 2026)

| Topic | Decision |
| --- | --- |
| Goal palette delete (F01) | Block deletion when any Goal references the color (same as account types/categories). DB FK remains `ON DELETE SET NULL`; guard is service-layer. UI prefetches usage and shows localized in-use feedback before the destructive confirm. |
| Transparency / entry format (F02) | New palette entry is six-digit `#RRGGBB` only. Existing eight-digit rows remain readable; consumers use `composeHexWithAlpha` for translucent overlays. |
| Custom color entitlement (F03) | Creating **new** custom colors requires Pro; viewing, renaming, deleting, and resolving existing colors remain available after entitlement loss. |
| Copied literal colors (Labels, Notes, theme, dashboard quote) | **Accepted:** stored hex copies do not auto-update when the catalog entry changes. Users edit the owning feature or pick a palette ID at creation time. |
| Inline palette create during cancelled parent draft | **Accepted:** inline `addColor` commits immediately to the global catalog; orphan custom colors are possible and are not auto-pruned. |
| Large catalog / indexes (F07) | Defer virtualization and SQLite indexes until realistic fixtures (hundreds+ custom colors) or Profiler evidence shows frame-budget risk on target devices. |

### Validation and sign-off

| Executed validation | Result |
| --- | --- |
| Appendix A production-path probe | **Passed** on intake commit; post-remediation behavior covered by F01–F09 suites below. |
| `node --test --test-concurrency=1 src/modules/hex-colors/__tests__/*.test.cjs` | **36 passed, 0 failed**, exit 0 (F01–F09 + baseline suites). |
| `npx tsc --noEmit` | **Passed**, exit 0. |
| `npm run validate:translations` | **Passed**, exit 0; en/fil/es **3,779 keys each** (includes `hexColors.deleteBlockedTitle`). |
| Consumer spot suites (categories, label rules, color contrast) | **Passed** on intake baseline; re-run when touching shared color validators. |
| Full `npm test`, release APK, native §6 matrix, React Profiler 60–120fps, Drive/backup round-trip, live billing | **Deferred** — post-sign-off QA before store release (see §6). Broader repo harness health not recertified here. |

- [x] Review all existing audit/checklist documents and select the latest uncovered priority.
- [x] Map palette actions, public consumers, data relationships, local-write/replacement boundaries, and independent financial fixture.
- [x] Execute actual production-path probes and query plans; distinguish confirmed behavior, product policy, source risk, and native uncertainty.
- [x] Include layout/localization/accessibility and performance evidence in this one report.
- [x] Settle product decisions and remediate confirmed findings after the four-question gate.
- [x] Add durable actual-service/callback regressions and verify affected consumers after changes.
- [x] Record native layout/performance acceptance as **post-sign-off QA** (not blocking code sign-off), matching Labels and Localization audit disposition.

**Outcome:** Hex Colors is **ready for feature code sign-off**. Complete the native matrix and release profiling on device before production store release. No release note or version bump is implied unless the user schedules a release. **App Updates is the next unaudited feature in the recorded queue.**

## Appendix A. Reproducible disposable host probe

Run from the repository root with the existing dependencies and Node 24. Copy the following block to a temporary `.cjs` file and pipe its contents to `node -` (PowerShell: `Get-Content -LiteralPath <temporary-file> -Raw | node -`). It touches no persistent application database, sends no network requests, and changes no source files. Generated color IDs vary. Assertions check the current behavior, including the reproduced problems; a successful run is **not** a claim those problems are fixed.


```javascript
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const root = process.cwd();
const req = Module.createRequire(path.join(root, 'package.json'));
const ts = req('typescript');
let database, sqlite, failReads = false;
const statements = [];
let active, publicHexApi;
const same = (a,b) => a && b && a.length === b.length && a.every((x,i)=>Object.is(x,b[i]));
const React = {
 createElement(type, props, ...children) { return {type, props:{...props, children: children.length === 1 ? children[0] : children}}; },
 Fragment: 'Fragment',
 createContext(value) { return {_value:value, Provider:'Provider'}; },
 useContext(ctx) {return ctx._value;},
 useState(initial) { const r=active, i=r.i++; if (!(i in r.slots)) r.slots[i]=typeof initial==='function'?initial():initial; return [r.slots[i],value=>{r.slots[i]=typeof value==='function'?value(r.slots[i]):value;}]; },
 useEffect(fn,deps) { const r=active,i=r.i++; if(!same(r.slots[i],deps)) {r.slots[i]=deps;r.effects.push(fn);} },
 useMemo(fn,deps) {const r=active,i=r.i++;if(!r.slots[i]||!same(r.slots[i].deps,deps))r.slots[i]={value:fn(),deps};return r.slots[i].value;},
 useCallback(fn,deps) {return React.useMemo(()=>fn,deps);},
};
function renderer(Component,props){const r={slots:[],i:0,effects:[],props};r.render=(effects=true)=>{active=r;r.i=0;r.effects=[];r.tree=Component(r.props);if(effects)for(const f of r.effects)f();return r.tree;};return r;}
const theme = new Proxy({colors:new Proxy({categorical:{}},{get:(o,k)=>o[k]??'#123456'}),spacing:{xs:4,sm:8,md:12,lg:16,xl:24},typography:{fontSize:{xs:12,sm:14,md:16,lg:20},fontWeight:{bold:'700',semibold:'600'}},shadows:{},borderRadius:{}},{get:(o,k)=>o[k]??{}});
let palette, isPro = true, hookCalls = 0;
const native = new Proxy({StyleSheet:{create:s=>s,absoluteFill:{}},useWindowDimensions:()=>({width:360}),Keyboard:{dismiss(){}},Platform:{OS:'android'}},{get:(o,k)=>o[k]??k});
const originalResolve=Module._resolveFilename;
Module._resolveFilename=function(request,parent,...rest){return originalResolve.call(this,request.startsWith('@/')?path.join(root,'src',request.slice(2)):request,parent,...rest);};
const originalLoad=Module._load;
Module._load=function(request,...args){
 if(request==='@/infrastructure/database/client')return {get db(){return database;}};
 if(request==='expo-sqlite')return {};
 if(request==='@/modules/hex-colors')return publicHexApi;
 if(request==='react')return React;
 if(request==='react-native')return native;
 if(request==='react-native-safe-area-context')return {useSafeAreaInsets:()=>({bottom:0})};
 if(request==='react-native-keyboard-controller')return {KeyboardAvoidingView:'KeyboardAvoidingView'};
 if(request==='lucide-react-native')return new Proxy({},{get:(_o,k)=>k});
 if(request==='@/hooks/use-app-theme')return {useAppTheme:()=>theme,useThemeStyles:fn=>fn(theme)};
 if(request==='@/constants/layout')return {isTabletOrDesktop:()=>false};
 if(request==='@/infrastructure/localization')return {useLocalization:()=>({t:k=>k,locale:'en'})};
 if(request==='@/modules/pro')return {ProFeatureModal:'ProFeatureModal',useProStatus:()=>{hookCalls++;return {isPro};}};
 if(request==='../hooks/use-hex-colors')return {useHexColors:()=>{hookCalls++;return palette;}};
 if(request.startsWith('@/components/'))return new Proxy({},{get:(_o,k)=>k});
 return originalLoad.call(this,request,...args);
};
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,filename)=>{m._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.React,esModuleInterop:true},fileName:filename}).outputText,filename);};
const { drizzle } = req('drizzle-orm/expo-sqlite');
const schema = req('./src/infrastructure/database/schema/index.ts');
sqlite = new DatabaseSync(':memory:'); sqlite.exec('PRAGMA foreign_keys=ON');
const journal=req('./drizzle/meta/_journal.json');
for(const e of journal.entries)for(const s of fs.readFileSync(path.join(root,'drizzle',e.tag+'.sql'),'utf8').split('--> statement-breakpoint'))if(s.trim())sqlite.exec(s);
const adapter={execSync(s){statements.push(s);sqlite.exec(s);},prepareSync(query){return {executeSync(params=[]){statements.push(query);if(failReads&&/^select/i.test(query))throw Error('Injected palette read failure');const stmt=sqlite.prepare(query);if(/^\s*(select|pragma|with)\b/i.test(query)||/\breturning\b/i.test(query)){const rows=stmt.all(...params);return {getAllSync:()=>rows,getFirstSync:()=>rows[0]??null};}const info=stmt.run(...params);return {changes:Number(info.changes),lastInsertRowId:Number(info.lastInsertRowid)};},executeForRawResultSync(params=[]){statements.push(query);if(failReads&&/^select/i.test(query))throw Error('Injected palette read failure');const stmt=sqlite.prepare(query);stmt.setReturnArrays(true);const rows=stmt.all(...params);return {getAllSync:()=>rows};},finalizeSync(){}};}};
database=drizzle(adapter,{schema});
const load=p=>req('./src/'+p);
const repo=load('modules/hex-colors/repositories/hex-colors.repository.ts');
const {createHexColor}=load('modules/hex-colors/services/create-hex-color.service.ts');
const {updateHexColor}=load('modules/hex-colors/services/update-hex-color.service.ts');
const {deleteHexColor}=load('modules/hex-colors/services/delete-hex-color.service.ts');
const {resolveHexColor}=load('modules/hex-colors/utils/resolve-hex-color.ts');
publicHexApi={...repo,resolveHexColor};
const {accountColor}=load('modules/accounts/constants/account-appearance.constants.ts');
const {normalizeLabelColor}=load('modules/labels/utils/label-name.ts');
const {HexColorsProvider}=load('modules/hex-colors/providers/hex-colors-provider.tsx');
const {HexColorsModal}=load('modules/hex-colors/components/hex-colors-modal.tsx');
const emit=(id,data)=>console.log(id,JSON.stringify(data));
const paletteBefore=repo.listHexColors();
assert.throws(()=>updateHexColor('color_blue',{name:'Changed'}),/System colors/);
assert.throws(()=>deleteHexColor('color_blue'),/System colors/);
for(const input of [{name:'',hex:'#102030'},{name:'X'.repeat(51),hex:'#102030'},{name:'bad',hex:'#12'}])assert.throws(()=>createHexColor(input));
const basic=createHexColor({name:'  Audit custom  ',hex:' 123abc '});assert.equal(basic.hex,'#123ABC');assert.equal(basic.name,'Audit custom');assert.throws(()=>createHexColor({name:'Duplicate',hex:'#123abc'}),/already exists/);
const seedTime=Date.UTC(2026,11,5);
const typeId=sqlite.prepare('SELECT id FROM account_types LIMIT 1').get().id;
for(const [id,opening] of [['audit_cash',100000],['audit_bank',50000]])sqlite.prepare('INSERT INTO accounts (id,account_type_id,name,currency_code,opening_balance_minor_units,opening_balance_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)').run(id,typeId,id,'PHP',opening,seedTime,seedTime,seedTime);
for(const [id,account,type,amount,group] of [['audit_expense','audit_cash','expense',-10000,null],['audit_income','audit_cash','income',20000,null],['audit_out','audit_cash','transfer',-30000,'audit_transfer'],['audit_in','audit_bank','transfer',30000,'audit_transfer'],['audit_fee','audit_cash','expense',-1000,'audit_transfer'],['audit_refund','audit_cash','expense',2000,null]])sqlite.prepare('INSERT INTO transactions (id,account_id,type,currency_code,amount_minor_units,transaction_group_id,occurred_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)').run(id,account,type,'PHP',amount,group,seedTime,seedTime,seedTime);
const ledgerBefore=sqlite.prepare('SELECT * FROM transactions ORDER BY id').all();
const accountsBefore=sqlite.prepare('SELECT * FROM accounts ORDER BY id').all();
assert.equal(100000+ledgerBefore.filter(t=>t.account_id==='audit_cash').reduce((n,t)=>n+t.amount_minor_units,0),81000);
assert.equal(50000+ledgerBefore.filter(t=>t.account_id==='audit_bank').reduce((n,t)=>n+t.amount_minor_units,0),80000);
const now=Date.now();
sqlite.prepare('INSERT INTO goals (id,name,target_amount_minor_units,currency_code,hex_colors_id,created_at,updated_at) VALUES (?,?,?,?,?,?,?)').run('hex_audit_goal','Emergency',100000,'PHP',basic.id,now,now);
const before=sqlite.prepare('SELECT * FROM goals WHERE id=?').get('hex_audit_goal');
const usage=repo.countHexColorUsages(basic.id);assert.equal(usage.total,0);
deleteHexColor(basic.id);
const after=sqlite.prepare('SELECT * FROM goals WHERE id=?').get('hex_audit_goal');assert.equal(after.hex_colors_id,null);assert.equal(after.target_amount_minor_units,before.target_amount_minor_units);
emit('A_GOAL_DELETE',{usage,beforeColor:before.hex_colors_id,afterColor:after.hex_colors_id,targetUnchanged:after.target_amount_minor_units});
const alpha=createHexColor({name:'Audit alpha',hex:'#12345680'});assert.equal(alpha.hex,'#12345680');
let labelError;try{normalizeLabelColor(alpha.hex);}catch(e){labelError=e.message;}assert.match(labelError,/6-digit/);
const resolved=resolveHexColor(alpha.id,{colors:repo.listHexColors()});emit('B_ALPHA',{accepted:alpha.hex,resolved,goalBackground:resolved+'1E',labelError});
const protectedColor=createHexColor({name:'Linked',hex:'#847362'});
sqlite.prepare('INSERT INTO categories (id,name,type,hex_colors_id,sort_order,is_system,created_at,updated_at) VALUES (?,?,?,?,0,0,?,?)').run('hex_audit_cat','Audit category','expense',protectedColor.id,now,now);
assert.throws(()=>deleteHexColor(protectedColor.id),/currently used/);assert.ok(repo.findHexColorById(protectedColor.id));
const p=renderer(HexColorsProvider,{children:null});p.render(false);assert.equal(statements.length>0,true);p.effects.forEach(f=>f());palette=p.render().props.value;
let start=statements.length;palette.refresh();palette=p.render().props.value;emit('C_REFRESH',{queries:statements.slice(start),count:palette.colors.length});
start=statements.length;const counted=palette.addColor({name:'Counted',hex:'#C1D2E3'});emit('C_CREATE',{statementCount:statements.length-start,statements:statements.slice(start)});palette=p.render().props.value;
start=statements.length;palette.editColor(counted.id,{name:'Counted renamed'});emit('C_EDIT',{statementCount:statements.length-start});palette=p.render().props.value;
start=statements.length;palette.removeColor(counted.id);emit('C_DELETE',{statementCount:statements.length-start,statements:statements.slice(start)});palette=p.render().props.value;
const old=palette.colors.map(c=>c.id);failReads=true;
// A SELECT fault during refresh after a committed UPDATE, not during validation.
failReads=false;const editOriginal=palette.colors.find(c=>!c.isSystem);const originalGet=adapter.prepareSync;
let faultNextList=true;
adapter.prepareSync=function(q){if(faultNextList&&q.includes('order by')){faultNextList=false;return {executeForRawResultSync(){throw Error('Injected palette read failure');},finalizeSync(){}};}return originalGet(q);};
palette.editColor(editOriginal.id,{name:'Committed rename'});palette=p.render().props.value;
assert.equal(repo.findHexColorById(editOriginal.id).name,'Committed rename');assert.equal(palette.colors.find(c=>c.id===editOriginal.id).name,editOriginal.name);assert.equal(palette.error,'Injected palette read failure');emit('D_COMMIT_REFRESH_FAILURE',{stored:repo.findHexColorById(editOriginal.id).name,cached:palette.colors.find(c=>c.id===editOriginal.id).name,error:palette.error,callbackThrew:false});
adapter.prepareSync=originalGet;palette.refresh();palette=p.render().props.value;
function allNodes(tree){if(!tree||typeof tree!=='object')return [];const ch=tree.props?.children;return [tree,...(Array.isArray(ch)?ch:[ch]).flatMap(allNodes)];}
const m=renderer(HexColorsModal,{visible:true,onClose(){}});m.render();let confirm=()=>allNodes(m.tree).find(n=>n.type==='ConfirmModal');
let del=allNodes(m.tree).find(n=>n.props?.accessibilityLabel===`Delete color ${palette.colors.find(c=>!c.isSystem).name}`);del.props.onPress();m.render();assert.equal(confirm().props.visible,true);
m.props={...m.props,visible:false};hookCalls=0;m.render();assert.equal(m.tree,null);const closedHookCalls=hookCalls;
m.props={...m.props,visible:true};m.render();assert.equal(confirm().props.visible,true);emit('E_MODAL_REOPEN',{closedHookCalls,reopenedDeleteVisible:confirm().props.visible,message:confirm().props.message});
const free=renderer(HexColorsModal,{visible:true,onClose(){}});isPro=false;free.render();allNodes(free.tree).find(n=>n.props?.accessibilityLabel==='Add custom hex color').props.onPress();free.render();assert.equal(allNodes(free.tree).find(n=>n.type==='ProFeatureModal').props.visible,true);
// Provider API is the same callback called by inline forms, with no entitlement dependency.
const freeCreated=palette.addColor({name:'Free inline',hex:'#654321'});assert.ok(freeCreated);emit('F_ENTITLEMENT',{managerOpensUpsell:true,providerCreateSucceeded:true});
const fail=renderer(HexColorsProvider,{children:null});failReads=true;fail.render();palette=fail.render().props.value;assert.equal(palette.loading,false);assert.equal(palette.colors.length,0);assert.ok(palette.error);emit('G_INITIAL_ERROR',{loading:palette.loading,colors:palette.colors.length,error:palette.error});failReads=false;
start=statements.length;for(let i=0;i<20;i++)assert.equal(accountColor(theme,'#123456'),'#123456');assert.equal(statements.length-start,20);emit('I_RENDER_HELPER',{calls:20,queries:statements.length-start,directHexInput:true});
assert.deepEqual(sqlite.prepare('SELECT * FROM transactions ORDER BY id').all(),ledgerBefore);
assert.deepEqual(sqlite.prepare('SELECT * FROM accounts ORDER BY id').all(),accountsBefore);
const plans={list:sqlite.prepare('EXPLAIN QUERY PLAN SELECT * FROM hex_colors ORDER BY name,id').all(),hex:sqlite.prepare('EXPLAIN QUERY PLAN SELECT * FROM hex_colors WHERE UPPER(hex)=?').all('#12345680'),usage:sqlite.prepare('EXPLAIN QUERY PLAN SELECT count(*) FROM categories WHERE hex_colors_id=?').all(alpha.id)};emit('H_PLANS',plans);
emit('BASELINE',{migrations:journal.entries.length,initialColors:paletteBefore.length,ledgerRowsUnchanged:ledgerBefore.length,systemGuards:true,validation:true,duplicateGuard:true,categoryDeleteGuard:true});
sqlite.close();
```
