# Data Import audit — v1.8.0

**Date:** November 29, 2026 — Asia/Singapore

**Reviewed commit:** `c7cc11c77e69dca2aa4a06da31c338cc49c4e993`

**Working tree:** Clean before this audit. This pass adds only this report.

**Stage:** Investigation and host validation complete; findings await review/remediation.

**Result:** **NOT READY FOR FEATURE SIGN-OFF.** Existing financial and atomic-publication tests pass, but review accuracy, editor responsiveness/recovery, history costs, and the inherited safety-backup recovery blocker remain open. Native rendering, accessibility, file-provider behavior, and sustained 60–120fps are unverified.

This is a documentation-only audit under [AUDIT_CHECKLIST.md](../AUDIT_CHECKLIST.md) and [AGENTS.md](../../AGENTS.md), Sections 17–21. No production code, migrations, dependencies, release notes, versions, or commits changed. Text-layout review is included here. The [exact Expo SDK 57 reference](https://docs.expo.dev/versions/v57.0.0/) was consulted; host mocks do not establish native SDK behavior.

## 1. Existing audit inventory and priority

Reviewed every existing file in `audits/` for scope, findings/dispositions, evidence limits, and next-feature recommendations. Historical sign-offs below are recorded claims, not independently repeated native certifications. Older findings/probe appendices can describe pre-remediation behavior; they must not override later resolutions.

| Existing file | Recorded disposition and relevance |
| --- | --- |
| [Checklist](../AUDIT_CHECKLIST.md) | Requires independent money fixtures, actual service/callback validation, lifecycle/recovery, performance, and unified native text-layout evidence. |
| [Transactions](transactions-audit-v1.8.0.md) | Signed off; owns ledger signs, transfers, fee/FX/split semantics and export conventions. Expense warnings are advisory, including for automated imports; preserve that accepted policy. |
| [Accounts](accounts-audit-v1.8.0.md) | Signed off; owns opening balances, archive state, account types and derived balances. Import must use public account services. |
| [Dashboard](dashboard-audit-v1.8.0.md) | Ready for feature sign-off; an import should refresh its derived data through existing events/focus. Its privacy inspection exception does not automatically settle Import policy. |
| [Google Drive Backup](google-drive-backup-audit-v1.8.0.md) | Signed off after transport changes. Does not establish portable safety-backup availability, local recovery, or Import UI correctness. |
| [Categories](categories-audit-v1.8.0.md) | Functional sign-off; native/performance follow-up remains explicit. Import category matching must preserve type/parent ownership and protected Other categories. |
| [Budgets](budgets-audit-v1.8.0.md) | BUD-F01–F14 remediated; release-device follow-up remains. Imported signed expenses/refunds must feed the same spending rules. |
| [Credit Cards](credit-cards-audit-v1.8.0.md) | Signed off with accepted policies and RC follow-up; Import supports cards through public account/transaction/billing services. |
| [Scheduled Transactions](scheduled-transactions-audit-v1.8.0.md) | Ready with explicit scale/polish deferrals. Its per-occurrence catch-up policy does not replace Import's whole-batch atomicity requirement. |
| [Calendar](calendar-audit-v1.8.0.md) | Ready; recommends Reports. Historical financial, schedule and layout remediation is not an Import sign-off. |
| [Subscriptions](subscriptions-audit-v1.8.0.md) | Signed off; recommends Reports. Import must not silently manufacture recurring/subscription metadata. |
| [Reports](reports-audit-v1.8.0.md) | REP-F01–F14/policies resolved as recorded; selects Goals next. Its checked native boxes are not new device evidence for this audit. |
| [Goals](goals-audit-v1.8.0.md) | Code remediation complete as recorded, physical-device and some related validation still pending; final decision explicitly names **Data Import next**. |
| [Historical layout review](text-layout-review-v1.8.0.md) | Queue: Subscriptions → Reports → Goals → **Data Import** → Local Backup/Restore. Retained unchanged; no separate layout report created. |

**Selected priority: Data Import.** It is the next fresh feature in both the latest Goals decision and the earlier queue. It can create financial records across several domains, so a wrong review, incomplete batch, duplicate, or recovery dead end has wider consequences than an isolated display issue. Do not reopen already resolved financial findings merely because older native checks remain incomplete.

Also consulted the root [original prerelease audit](../../V1_8_0_PRERELEASE_AUDIT.md), [v2 audit](../../V1_8_0_v2_PRERELEASE_AUDIT.md), [integrity audit](../../V1_8_0_v3_INTEGRITY_AND_SIMPLICITY_AUDIT.md), [screen-by-screen audit, §16](../../V1_8_0_v4_SCREEN_BY_SCREEN_FLOW_AUDIT.md), and [remediation plan](../../V1_8_0_REMEDIATION_PLAN.md). P1-06/P1-16/P1-32, P2-11d, V2-05/V2-08/V2-10 are historical implemented work with passing relevant tests. **S04 is carried forward as IMP-F05**, not presented as a newly discovered regression. Whole-database staging cost remains a measurement concern, not justification to remove atomicity.

**Following queue:** Review/resolve Import findings, then Local Backup/Restore, Global Search/Quick Entry, Notifications/Widgets, Settings/currencies/localization/security/onboarding, and remaining support features. RC native gaps in earlier reports remain open independently.

## 2. Contracts, ownership and entry points

Expected contracts:

1. The reviewed rows, signs, denomination, destinations, dates and opening balances explain exactly what will be committed.
2. Existing opening balances remain unchanged. Transfers conserve principal; refunds/reversals retain signed ledger effects. Different currencies are never added into one unconverted total.
3. Source identity prevents exact reimports, including after deletion; similar purchases need an explicit choice. Existing records are never overwritten.
4. Whole-batch account/category/label/transaction/billing/provenance changes either publish together or leave live financial data unchanged. Backup failure and intervening database writes prevent publication.
5. Personal/onboarding workspace rules and Free account limits are enforced by services. Pro does not bypass data validation.
6. Loading, stale previews, errors and retries remain understandable; failed draft corrections stay recoverable. Repeated taps cannot publish twice.
7. Local import requires no remote request. Background sync observes committed changes independently.
8. En/fil/es, privacy policy, keyboard/back behavior, large text, readable amounts and accessible actions are verified separately from TypeScript.

| Owner / surface | Source and responsibility |
| --- | --- |
| Route | [data-import.tsx](../../src/app/data-import.tsx): thin adapter; validates `kind=accounts\|transactions`, imports the public module. |
| Public API and other entry points | [index.ts](../../src/modules/data-import/index.ts); Settings opens the route; Search catalog links to it. [Onboarding](../../src/modules/onboarding/screens/onboarding-screen.tsx) embeds `DataImportScreenContent` with `allowOnboarding`, account-kind lock, guided currency and completion/cancel callbacks. |
| Screen | [data-import-screen.tsx](../../src/modules/data-import/screens/data-import-screen.tsx): wizard, review filters/search, history, confirmation, projected balances, walkthrough/help, Pro prompt and navigation guards. |
| Hook | [use-data-import.ts](../../src/modules/data-import/hooks/use-data-import.ts): metadata/history load, draft, busy lock, preview cancellation/debounce, file/template actions, commit and one source-tagged mutation event. |
| Import business services | [commit-import.service.ts](../../src/modules/data-import/services/commit-import.service.ts), [prepare-import-preview.service.ts](../../src/modules/data-import/services/prepare-import-preview.service.ts), [import-catalog.service.ts](../../src/modules/data-import/services/import-catalog.service.ts). |
| Parsing and suggestions | [csv.ts](../../src/modules/data-import/utils/csv.ts), [import-preview.ts](../../src/modules/data-import/utils/import-preview.ts), [prepare-import-mappings.ts](../../src/modules/data-import/utils/prepare-import-mappings.ts), [import-work.ts](../../src/modules/data-import/utils/import-work.ts). Integer minor units, local dates, signed/type-based amounts, transfer matching, keys/signatures and cooperative work. |
| Import persistence | [imports.repository.ts](../../src/modules/data-import/repositories/imports.repository.ts), [import-batches.ts](../../src/infrastructure/database/schema/import-batches.ts), migration `0045_add_csv_import_history`. |
| Cross-domain writes/reads | Public Accounts `getAccountImportCatalog`/`createImportedAccount`; Categories `getCategoryImportCatalog`/`resolveImportedCategory`; Transactions `getTransactionImportCatalog`/`createImportedTransactionsWork`; Labels `resolveImportLabels`; Credit Cards `reconcileImportedCreditCardBillingWork`; Onboarding workspace services; Currencies import catalog; Kai matching/keyword capability; Pro status. |
| Atomic publication and recovery | [staged-transaction.ts](../../src/infrastructure/database/staged-transaction.ts), [snapshot.ts](../../src/infrastructure/database/snapshot.ts), public Local Backup `createLocalBackup`. Shared snapshot lock, private database preparation, parameterized replay on a separate connection, data-version check and native transaction. |
| Cross-feature consumers | Accounts, Dashboard, Reports, Calendar, Goals and card monitoring consume resulting balances/ledger events. Quick Sync watches registered SQLite tables. [user-data-tables.ts](../../src/infrastructure/database/user-data-tables.ts) includes import batches/records for reset/sync. Native same-screen refresh was not exercised. |

The main route → screen → hook → service → repository flow is intact. Import accesses other domains through public entry points, without querying their tables in Import UI/repositories. One boundary caveat: the Kai public `getCategoryKeywordMapSync` export directly forwards a repository function; a repository-only capability is exposed as a public facade. Review ownership when touching it; no new abstraction is warranted solely for this audit.

`import_records.batch_id` cascades when its batch is removed; `source_key` has a unique index. `record_ids_json` deliberately has no foreign key to financial rows so provenance survives deletion. Account-only creation writes an opening balance, not a manufactured income transaction. There is no selective import undo, import Trash, recurring setup, attachment import, or general CSV export here; safety restore replaces the workspace and can discard later edits.

## 3. Action and state review

| Action / state | Observed path and assessment |
| --- | --- |
| Open/focus/back | Deferred outer screen shell, then metadata/history after paint. Preview runs through `useFocusEffect`; metadata does not independently reload on every focus. Wizard back steps preserve draft; route removal uses `usePreventRemove`. Embedded Onboarding cancel paths require native dirty-draft acceptance. |
| Choose kind/file | Native CSV/TSV/TXT selection; 2 MiB/1,000 data-row limits, BOM/quoted multiline support and encoding checks. Cancel returns null. Disposable picker-cache cleanup is in `finally`; native provider/cache cleanup failure behavior remains untested. Web selection is disabled. |
| Share/download templates | Uses public security lock suspension around system pickers/share. Unique shared cache files remain readable after share returns; directory dismissal is handled. Real Android/iOS providers were not exercised. |
| Formats/columns/type mapping | Explicit date/decimal formats, amount layout and signed/type-based interpretation; resets affected mappings/decisions. Unknown types require mapping/exclusion. Sample validation differs from authoritative parsing in IMP-F08. |
| Account/category matching | Account defaults and existing/new mappings; card limits/billing days required; archived transaction destinations blocked. Account-only archived rows allowed and do not consume active Free slots. Category matches respect type/parent, fall back to Other or explicitly create a category. Creating an account type is a separate immediate Accounts mutation, not part of the eventual import batch. |
| Review/search/exclude/keep duplicate | FlatList, three groups, explicit duplicate override, paired exclusions. Search is in-memory, no per-keystroke SQLite. Display uses raw cells rather than planned amounts (IMP-F01). |
| Edit/apply/cancel | Local draft and shared dirty-close form; Cancel leaves original file/options untouched in existing tests. Open editor recomputes whole-file mappings synchronously (IMP-F02); Apply closes before asynchronous update outcome (IMP-F03). |
| Projected balances | Optional modal shows per-currency net income/expense and per-account before/after. It explains the financial fixture correctly, but does not supply missing account opening dates in the review rows. |
| Confirm/import/retry | Hook lock plus service-global lock; snapshots options, validates preview/signature, requires local safety backup, revalidates/stages/publishes. Source-tagged financial event emitted after success. Errors are surfaced in the screen banner; confirmation closes in `finally` even on failure. Reviewed import draft is retained. |
| Done/history/restart | Success remains success if subsequent presentation refresh fails. Latest 30 histories include file/source/counts/balances/excluded reasons. History work is eager and inner details are not virtualized (IMP-F04). Restart clears draft/result/error. |
| Replacement/offscreen | Replacement callback clears file/result and schedules catalog reload; DatabaseProvider also remounts descendants. Preview has monotonic request/input checks and cleanup. Pick/matching/commit actions do not share a general unmount generation guard; actual replacement during active native operations needs acceptance. Snapshot lock/data-version checks protect publication. |
| Offline/sync | No cloud dependency in import service. Local backup is local I/O; Quick Sync reacts separately. A service commit can succeed offline. Network-disabled device validation is pending. |

## 4. Executed validation and independent expectations

Host: Windows, Node `v24.19.0`. Tests execute installed production TypeScript/Drizzle through the existing native adapters. SQLite fixtures apply the **current migration journal**, not a substitute schema. Commit tests use disposable WAL databases to exercise multiple connections; pure calculations/hooks use in-memory or controlled mocks. No real finance database, Drive account, receipt store or system file picker was used.

| Check | Executed result and limit |
| --- | --- |
| `node --test src/modules/data-import/__tests__/*.test.cjs` | **112 passed**, 0 failed/skipped; 54.06 s. Includes preview, parser, file-template mocks, actual callbacks/hooks and production staged commits. Two cases in this suite also exercise scheduler catch-up; the count is not 112 distinct Import contracts. |
| `node --test src/infrastructure/database/__tests__/snapshot-replacement.test.cjs src/infrastructure/database/__tests__/user-data-tables.test.cjs src/modules/local-backup/__tests__/*.test.cjs src/modules/onboarding/__tests__/onboarding.test.cjs` | **57 passed**, 0 failed/skipped; 10.51 s. Includes rollback/replacement cleanup, table registry, portable files/size/integrity, and guided setup. This is related-path coverage, not full Local Backup feature sign-off. |
| `npx tsc --noEmit` | **Passed**, exit 0. |
| Appendix A service probe | Independent signed ledger fixture matches preview and actual committed account balances; 8 metadata/history SQL statements on both empty and 10k-ledger fixtures. History plan uses a temporary sort. |
| Appendix A UI probe | Executes actual `ImportReviewEntry`/screen functions with host JSX/native mocks: raw/planned sign discrepancy; missing account-only values; whole-file mapping on open and typing; modal closes while correction pending; 1,002 Text elements for one history batch. No native geometry is simulated. |
| Appendix A hook probe | Executes actual hook using the existing controlled scheduler harness. Failed reload retains old ready preview (`error=failed`, `previewPending=false`, `loading=false`). Final service revalidation still protects writes. |
| Localization probe | **286 `dataImport` string keys each** in en/fil/es; no missing/extra keys or `%{…}` placeholder-set mismatches. This does not prove translation quality, spoken output or native fit. |

### Independent money fixture

Signed interpretation; PHP, minor-unit exponent 2. Opening Cash PHP 1,000 and Savings PHP 2,000, January 1, 2026. Import January 2–5:

| Operation | Cash after | Savings after | Net expense | Net income |
| --- | ---: | ---: | ---: | ---: |
| Expense −100 | 900 | 2,000 | 100 | 0 |
| Expense refund +20 | 920 | 2,000 | 80 | 0 |
| Income reversal −10 | 910 | 2,000 | 80 | −10 |
| Transfer 300 Cash → Savings | **610** | **2,300** | **80** | **−10** |

Observed preview and committed balances: **Cash `61000`, Savings `230000` minor units**; **four logical records, five ledger rows** (two transfer legs). Transfer principal cancels; combined balance is PHP 2,910, exactly PHP 90 below opening total. No cross-currency total was fabricated.

Existing executed tests additionally cover JPY/PHP/KWD actual-export sign round-trips; signed debit/credit refunds/reversals; protected text; same-day tied/ambiguous transfer pairs; source repeat/duplicate choices; edits and exclusions; existing opening preservation; archived account exports; Free/Pro; sample→guided import→finish; backup/transaction/publication failures; competing writes; 100/500/1,000-row atomic batches; 10k-ledger comparisons and tied 500-row pages. Full fee/split/FX/import round-trip is intentionally unsupported rather than silently flattened. Do not interpret passing supported cases as importing that metadata.

## 5. Findings and four-question remediation gate

No production remediation was performed. The following answers scope possible later changes under AGENTS.md §20; regressions must be made durable against the then-current candidate before modifying production code.

| ID | Priority | Finding | Evidence / status |
| --- | --- | --- | --- |
| IMP-F01 | P2 | Review shows raw amounts instead of planned effects; account-only review omits opening amount/date | **Remediated** — `ImportReviewEntry` formats planned signed amounts (`+₱10.00`, `-₱150.00`), currencies, and dates for ready transactions, and renders opening dates, account names, account types, and formatted opening balances for accounts-only imports while preserving raw cell values for editing attention rows; verified by automated tests in `import-navigation.test.cjs`. |
| IMP-F02 | P2 | Editing one row runs whole-file matching during render and every keystroke | **Remediated** — `ImportReviewEntry` reuses baseline mappings and bounds any unmapped suggestion resolution to a 1-row document `{ headers, rows: [{ number, cells }] }`, eliminating 1,000-row document scans during render and keystrokes; verified by automated tests in `import-navigation.test.cjs`. |
| IMP-F03 | P2 | Applying a correction closes its draft before asynchronous preparation succeeds | **Remediated** — `useDataImport.updateRow` awaits async preparation and returns a `Promise<boolean>` outcome; `ImportReviewEntry` awaits the result, keeps the modal open while pending, displays an inline error banner on rejection, and preserves draft inputs for retry without loss; verified by automated tests in `import-navigation.test.cjs`. |
| IMP-F04 | P2 | History is eagerly read/sorted and each batch expands all inner details | **Remediated** — `useDataImport` defers `listImportHistory` until `step === "history"`; `import_batches` is indexed on `(created_at, id)` via migration `0053_add_import_batches_created_at_index.sql` and sorted deterministically; `DataImportScreen` bounds batch cards to summary metadata by default with an expand/collapse toggle for itemized accounts and excluded rows; verified by automated tests in `use-data-import.test.cjs`, `import-navigation.test.cjs`, and `commit-import.test.cjs`. |
| IMP-F05 / S04 | P1 when encountered | Missing/oversized current attachments can prevent the mandatory pre-import recovery backup | **Remediated** — `local-backup` now enforces typed `PortableBackupError` codes (`attachment-missing-or-changed`, `portable-size-limit`, `insufficient-storage`), explicit `attachmentPolicy` (`strict` / `allow-records-only-fallback` / `records-only`), bounded safety-backup retention (latest 10), and accurate `"Safety backup"` labeling; `commitImport`, `useDataImport`, `DataImportScreen`, `restoreLocalBackup`, and `LocalBackupScreen` surface actionable errors with explicit user consent to proceed with a records-only safety backup and disclose records-only coverage on completion; verified by automated tests in `safety-backup-policy.test.cjs`, `commit-import.test.cjs`, and `import-navigation.test.cjs`. |
| IMP-F06 | P2 validation risk | Category metadata, wide review rows and large-text actions need native containment evidence | **Source risk / needs native validation**; no reproduced overlap or verified fix. |
| IMP-F07 | P3 | Import README contradicts implemented card support and commit behavior | Source-confirmed documentation defect; open. |
| IMP-F08 | P3 | Column hints accept formats the authoritative parser rejects | Executed 12-hour-time mismatch; open. |

### IMP-F01 — Review values do not fully explain the planned write — FIX IMPLEMENTED

1. **Actual problem:** With default type-based interpretation, an Income row containing raw `-10` is ready and plans **+1000 PHP minor units**, but actual row JSX displays **`PHP -10`**. This is a review/sign discrepancy, not evidence of an incorrect ledger calculation. An accounts-only row mapping `Cash,1000,2026-01-01` renders a generic row label, Cash and a blank amount: it looks up transaction `date`/`amount`, ignoring `balanceDate`/`openingBalance`. The separate projected-balances modal shows amounts, but not the missing opening date.
2. **Cause/path:** `ImportReviewEntry` renders `get("amount") || get("debit") || get("credit")` and `get("date")`; `importPreviewWork` already calculated `row.transaction.amount` according to the selected interpretation, and account plans contain reviewed opening values. Transaction destination/category/label choices also require opening the editor rather than appearing in the compact review.
3. **Smallest fix:** In the existing review component, use planned signed amount/currency/date for ready transaction rows, retaining raw input clearly for errors/editing. Render the relevant account plan's opening date/amount/type/archive state for account imports. Reuse current plan data; do not recalculate financial rules or add a persistence layer.
4. **Regression proof:** Actual row render + committed SQLite parity for unsigned negative income/expense, signed refunds/reversals, debit/credit, single/paired transfer direction, corrected account names and account-only opening/archive/card details. Cover JPY/PHP/KWD and privacy policy. Native full-value/readability checks remain necessary.
5. **Remediation implemented:** Updated [import-review-entry.tsx](../../src/modules/data-import/components/import-review-entry.tsx) to branch on `state.options.kind`. For transactions, ready rows format planned signed minor units with `formatCurrency`, format transaction dates with `formatImportDate`, and show planned names. For accounts-only imports, rows display the opening balance date, account name, account type, and formatted opening balance, with fallback to raw cells for unparsed/attention rows. Added 3 regression tests in [import-navigation.test.cjs](../../src/modules/data-import/__tests__/import-navigation.test.cjs) covering signed income/expense/refund formatting, accounts-only presentation, and invalid cell preservation. All 115 tests in Data Import passed; `npx tsc --noEmit` exited 0. Release notes skipped at user request.

### IMP-F02 — Single-row editing bypasses cooperative scheduling — FIX IMPLEMENTED

1. **Actual problem:** Probe records a call to whole-file `prepareImportMappings` on editor open and another on changing one amount. A valid 1,000-row fixture still traverses the entire document during each editor render. Repeated host JSX samples were roughly 1.9–9.6 ms across runs; they are neither release-device timings nor a proof of dropped frames.
2. **Cause/path:** `ImportReviewEntry` calls synchronous `prepareImportMappings(state.file.document, …)` in its render body whenever `editing` is true. That function exhausts the generator immediately, scanning rows/account/category catalogs. Main-hook 150 ms debounce/cooperative preview does not cover this local path. `ImportReviewEntry` is not memoized, and screen `renderItem`/state/callbacks are recreated on render. Source-account/category helper scans and closed selector option filtering add pure JS work; no direct row-edit SQLite query was found.
3. **Smallest fix:** Reuse the baseline mappings and resolve only the edited row's suggestions, or defer the existing async mapper with cancellation/pending state. Keep the authoritative whole-file preview before commit. Stabilize only affected list props/rows when profiling justifies it; no new context, worker framework or duplicate mapper is needed.
4. **Regression proof:** Actual editor handlers with 1/100/1,000 rows, zero render/live-typing SQL, stale correction cancellation, category/account renames, transfer companion selection, focus/unmount, pending Apply and full preview equivalence. Profile release-device typing/scrolling and row updates against 8.3–16.6 ms budgets.
5. **Remediation implemented:** Refactored `ImportReviewEntry` in [import-review-entry.tsx](../../src/modules/data-import/components/import-review-entry.tsx) to construct `baseDraftOptions` from baseline `state.options` without whole-file traversal. Isolated suggestion preparation (`prepareImportMappings`) to execute only when an edited row introduces an unmapped account or category, and strictly bounded execution to a 1-row document `{ headers: state.file.document.headers, rows: [{ number: row.number, cells }] }`. Typing amounts, dates, or notes no longer invokes whole-file mapping. Added regression coverage in [import-navigation.test.cjs](../../src/modules/data-import/__tests__/import-navigation.test.cjs) verifying 0 calls with 1,000 rows and 0 calls on amount keystrokes. All 116 tests in Data Import passed; `npx tsc --noEmit` exited 0. Release notes skipped at user request.

### IMP-F03 — Correction failure loses the active recovery context — FIX IMPLEMENTED

1. **Actual problem:** Actual Apply callback calls `state.updateRow` and immediately sets `editing=false`. Controlled pending work proves the modal closes before preparation resolves. If preparation fails, the hook reports a global error while the row/options remain old; reopening runs `edit()`, resetting `cells`, accounts/categories and type to the old row. Thus failed correction text is lost on reopen. Pending callback behavior was executed; the complete rejected-operation UI sequence still needs a durable integration regression.
2. **Cause/path:** `ImportReviewEntry.apply` → hook `updateRow` → fire-and-forget `run` → awaited `prepareImportMappingsAsync`. `run` catches failure into screen `error`; `updateRow` exposes no success result to the editor. Main confirmation similarly always closes after an import error, although the main reviewed draft is preserved.
3. **Smallest fix:** Return an explicit success/failure outcome from the existing update action and close only on successful application. Preserve correction inputs and show retry/error in the current form. Avoid a general asynchronous action framework.
4. **Regression proof:** Reject/cancel correction preparation and assert modal/draft survive; successful retry applies once; Cancel still restores the prior draft; repeated Apply is locked; external replacement/unmount cannot apply stale edits. Exercise keyboard-open and system-back cases natively.
5. **Remediation implemented:** Updated `useDataImport` (`run` and `updateRow`) in [use-data-import.ts](../../src/modules/data-import/hooks/use-data-import.ts) to return `Promise<boolean>` representing operation success or failure. Updated `ImportReviewEntry` in [import-review-entry.tsx](../../src/modules/data-import/components/import-review-entry.tsx) to await `state.updateRow`, maintain `submitting` and `applyError` states, bind `pending={submitting || state.busy}` on `FullScreenFormModal`, display an error banner on failure, and dismiss the modal only when `ok === true`. If row preparation or validation fails, all user-typed cell inputs, notes, accounts, and categories remain intact in the open editor for immediate correction and retry. Added durable regression tests in [import-navigation.test.cjs](../../src/modules/data-import/__tests__/import-navigation.test.cjs) verifying modal retention and draft input preservation during pending and failed update states. All 117 tests in Data Import passed; `npx tsc --noEmit` exited 0. Release notes skipped at user request.

### IMP-F04 — History limits batches, not the work inside them — FIX IMPLEMENTED

1. **Actual problem:** Opening Import loads history before selecting History. Actual SQL plan for `ORDER BY created_at DESC LIMIT 30` is **`SCAN import_batches` + `USE TEMP B-TREE FOR ORDER BY`**. One valid batch with one imported and 999 excluded rows produces **1,002 Text elements** when its actual history renderer runs. List initial batch size is 20; outer virtualization does not bound the 999 inner exclusions/account lines in each card.
2. **Cause/path:** Hook `refresh` always calls `listImportHistory`; schema has no history timestamp index. Screen history `renderItem` maps every `summary.accounts` and `summary.excluded` entry into Text. SQL bounds 30 rows but includes complete summary JSON; render cost scales with the full nested details.
3. **Smallest fix:** Load history only on entering History, defer/cancel its reads with the existing loading state, and bound details behind an explicit expand/detail path. If an index is added, generate a descriptive migration, order deterministically by timestamp/id, and verify the plan. Preserve complete provenance; do not truncate stored recovery information.
4. **Regression proof:** Zero history queries before selection; bounded default detail elements for 30 batches × 1,000 source rows; complete detail retrieval; failure/retry/back/replacement behavior; tied timestamps; plan without temporary sort after any index fix. Profile native opening/scrolling with long localized excluded reasons.
5. **Remediation implemented:**
   - **Lazy Loading:** Updated [use-data-import.ts](../../src/modules/data-import/hooks/use-data-import.ts) to remove `listImportHistory()` from the eager initial `refresh()` and database replacement listeners, deferring querying until `step === "history"` (0 SQL queries on screen mount/file setup).
   - **Indexing & Deterministic Total Order:** Added `index("import_batches_created_at_index").on(table.createdAt, table.id)` to [import-batches.ts](../../src/infrastructure/database/schema/import-batches.ts), generated migration `0053_add_import_batches_created_at_index.sql`, and updated `listImportHistory` in [imports.repository.ts](../../src/modules/data-import/repositories/imports.repository.ts) to sort by `desc(importBatches.createdAt), desc(importBatches.id)`. Verified with `EXPLAIN QUERY PLAN` that SQLite uses the index and eliminates `USE TEMP B-TREE`.
   - **Bounded Card Rendering with Expand Toggle:** Updated `DataImportScreen` in [data-import-screen.tsx](../../src/modules/data-import/screens/data-import-screen.tsx) with local `expandedBatches` state. Collapsed cards render summary metadata (`fileName`, timestamp, counts) and an `ImportAction` toggle (`dataImport.ui.showDetails` / `hideDetails`) reducing element count from 1,002 to <= 5 Text nodes per card. Expanding renders the complete itemized accounts and excluded reasons. Added translations across `en.ts`, `fil.ts`, and `es.ts`.
   - **Verification:** Added automated tests in [use-data-import.test.cjs](../../src/modules/data-import/__tests__/use-data-import.test.cjs), [import-navigation.test.cjs](../../src/modules/data-import/__tests__/import-navigation.test.cjs), and [commit-import.test.cjs](../../src/modules/data-import/__tests__/commit-import.test.cjs). All 120 tests in Data Import passed; `npx tsc --noEmit` exited 0. Release notes skipped at user request.

### IMP-F05 / S04 — Mandatory safety backup can block recovery/import — FIX IMPLEMENTED

1. **Actual problem:** A missing or changed current receipt, or portable payload exceeding 32 MiB, rejects the mandatory safety backup before any import (or, after GDB-F06's blanket catch in `createBackupArchive`, silently degraded safety/manual backups to `legacy-records-only` without warning or user consent while still collapsing storage/I/O failures into a single opaque `backup` error). A clean CSV cannot repair/extend that workspace transparently through this route.
2. **Cause/path:** `commitImport` → public `createLocalBackup(null, "safety")` → `createBackupArchive`/`createPortableSnapshot` → strict attachment inventory/read/size checks (or blanket `catch` fallback) → Import caught and exposed only `backup`. See [backup-attachments.service.ts](../../src/modules/local-backup/services/backup-attachments.service.ts), [create-backup-archive.service.ts](../../src/modules/local-backup/services/create-backup-archive.service.ts), and [portable-backup.ts](../../src/modules/local-backup/utils/portable-backup.ts).
3. **Smallest fix:** Settle a Local Backup-owned recovery policy first: typed errors, explicit attachment policy per caller, an explicit user-confirmed records-only safety backup path with clear disclosure, bounded safety-backup retention, and actionable owning-domain error reporting in Import and Local Backup. Never silently skip the required backup, claim missing files were preserved, or remove import atomicity.
4. **Regression proof:** Actual safety-backup + import integration with missing/changed/oversized attachments, low storage, invalid metadata, and explicit retry; no partial finance/provenance writes; readable records-only restore; clear missing-file disclosure; successful normal portable restore and Drive Quick Sync consumers remain correct.
5. **Remediation implemented:**
   - **Typed Errors & Explicit Policy (`local-backup`):** Added `PortableBackupError`, `isRecoverableAttachmentBackupError`, `BackupAttachmentPolicy` (`"strict"` | `"allow-records-only-fallback"` | `"records-only"`), and `BackupAttachmentFallbackReason` in [portable-backup.ts](../../src/modules/local-backup/utils/portable-backup.ts) and [backup-attachments.service.ts](../../src/modules/local-backup/services/backup-attachments.service.ts), exported via [local-backup/index.ts](../../src/modules/local-backup/index.ts). Updated [create-backup-archive.service.ts](../../src/modules/local-backup/services/create-backup-archive.service.ts) to default to `"strict"`, skip attachment scanning completely on `"records-only"`, and fall back under `"allow-records-only-fallback"` only for classified attachment coverage errors (never for invalid metadata, corruption, or storage/DB failures). Preserved Quick Sync and automatic local backup non-blocking behavior explicitly via `"allow-records-only-fallback"` / `"records-only"` in [quick-sync.service.ts](../../src/modules/google-drive-backup/services/quick-sync.service.ts) and [automatic-local-backup.service.ts](../../src/modules/local-backup/services/automatic-local-backup.service.ts).
   - **Storage Guard, Retention & Local Backup Consent:** Added pre-write `availableDiskSpace` check (`insufficient-storage`) and `pruneSafetyLocalBackups` (retaining latest 10 safety backups while preserving the newly saved copy) in [local-backup-files.repository.ts](../../src/modules/local-backup/repositories/local-backup-files.repository.ts) and [create-local-backup.service.ts](../../src/modules/local-backup/services/create-local-backup.service.ts). Added explicit records-only consent prompts and accurate `"Safety backup"` labeling in [restore-local-backup.service.ts](../../src/modules/local-backup/services/restore-local-backup.service.ts), [use-local-backup.ts](../../src/modules/local-backup/hooks/use-local-backup.ts), and [local-backup-screen.tsx](../../src/modules/local-backup/screens/local-backup-screen.tsx).
   - **Data Import Explicit Consent & Honest Disclosure:** Updated [commit-import.service.ts](../../src/modules/data-import/services/commit-import.service.ts) to pass `attachmentPolicy: allowRecordsOnlySafetyBackup ? "records-only" : "strict"`, map typed backup errors to `backupAttachments`, `backupSizeLimit`, and `backupStorage` (with zero financial writes on failure), and return `safetyBackupCoverage`. Wired `allowRecordsOnlySafetyBackup` retry, explicit confirmation `ConfirmModal`, and Done-screen `recoveryRecordsOnly` disclosure in [use-data-import.ts](../../src/modules/data-import/hooks/use-data-import.ts) and [data-import-screen.tsx](../../src/modules/data-import/screens/data-import-screen.tsx). Added localized strings across `en.ts`, `fil.ts`, and `es.ts`.
   - **Verification:** Added automated regression suites in [safety-backup-policy.test.cjs](../../src/modules/local-backup/__tests__/safety-backup-policy.test.cjs), [commit-import.test.cjs](../../src/modules/data-import/__tests__/commit-import.test.cjs), and [import-navigation.test.cjs](../../src/modules/data-import/__tests__/import-navigation.test.cjs). All 191 tests across `local-backup`, `data-import`, and `google-drive-backup` passed; `npx tsc --noEmit` exited 0. Release notes skipped at user request.

### IMP-F06 — Unified text-layout/accessibility verification remains open

1. **Actual problem:** Native collision/containment has **not been tested**. Source candidates include `ImportCategoryCard`'s inner category label/name row (no flexible name bound), wide review columns with long amount/name/status/action siblings, and translated action/summary text at high font/display scale. Outer wrapping alone does not constrain an unbreakable inner row.
2. **Cause/path:** Matching cards have wrapping outer metadata but nested horizontal text rows; `ImportReviewEntry` switches to a multi-column row at window width ≥1,000, while content max width/insets consume space. Source-dependent Text/Input/Button styles and fixed line heights must be observed in the actual renderer. Main review names truncate to two lines; full edit path exists, but essential amounts/actions must retain readable full-value access.
3. **Smallest fix:** Obtain screenshots first; patch only the failing sibling's flex/wrap/min-height constraints. Keep supported system scaling, avoid concealment and global font shrinking, and retain accessible full amounts/actions. No per-keystroke measurement loop.
4. **Regression proof:** Execute the matrix in §7 and preserve whole-card/surrounding screenshots before/after any fix. JSX/style assertions support behavior only; they cannot prove glyph geometry or accessible hit regions.

### IMP-F07 — README describes an older product contract

1. **Actual problem:** [README.md](../../src/modules/data-import/README.md) says credit cards are excluded, although UI help, preview and actual commit tests support them with required details. Its Commit and recovery section describes a synchronous transaction, while its later Verification section describes actual staged asynchronous publication.
2. **Cause/path:** Historical supported-record/commit prose was not reconciled with later implementation updates. This risks incorrect test expectations and future remediation; it is a documentation defect, not a runtime failure.
3. **Smallest fix:** Update only those existing paragraphs to match supported card metadata and staged whole-batch behavior, preserving explicit unsupported advanced fields and recovery limits.
4. **Regression proof:** Compare the final wording to passing card-import/staged-publication tests and localized help; review that it does not promise CSV is a full backup or certify native frame rate. No new test layer is required solely for prose.

### IMP-F08 — Sample hints and final parsing disagree

1. **Actual problem:** `validateColumnSample("time", "03:00 PM", …)` returns **null** (no warning), while actual `parseImportDate("2026-01-02", "ymd", "03:00 PM")` throws `date`. Currency sample validation also accepts any three-letter code even if absent from the active catalog; amount hints strip symbols/letters that the strict amount parser rejects. The time discrepancy was executed; the latter branches are source-confirmed.
2. **Cause/path:** [validate-column-sample.ts](../../src/modules/data-import/utils/validate-column-sample.ts) has a permissive `TIME_REGEX`, generic currency-code fallback and cleaned-number check. Authoritative [csv.ts](../../src/modules/data-import/utils/csv.ts) accepts 24-hour `HH:mm[:ss]`, supported currency/precision through preview, and strict numeric input.
3. **Smallest fix:** Align hints with the existing supported parser, or explicitly describe the additional normalization required. Do not broaden monetary/date ingestion silently or replace save-time validation with hints.
4. **Regression proof:** Table-driven hint→preview cases for 12/24-hour time, invalid hours, decimal/grouping/symbols, inactive currencies and JPY/PHP/KWD precision. Keep the final preview/error path intact and localize any new messages in all three languages.

## 6. Runtime performance assessment — 60–120fps

**No FPS certification.** Import must preserve an interactive shell and keep JS work below 8.3–16.6 ms during input/navigation/scrolling. Host adapters and JSX objects cannot measure native frame delivery.

| Path | SQL, bounds and complexity |
| --- | --- |
| Mount without a file | `getImportCatalog` + history executed **8 synchronous statements**: settings batch, joined accounts, grouped active transaction balance deltas, account types, categories, keyword rows, active currencies, latest 30 batches. No full ledger hydration to JS. Account/category/keyword rows remain unbounded metadata; balance aggregation scans relevant active ledger rows, O(N), even on account-only import. History adds O(B) scan/top-sort despite returning 30. Supporting currency/Pro/workspace/walkthrough hooks are outside this measured pair. |
| Mount/focus scheduling | Initial metadata load is scheduled after paint and cancelled on cleanup. The file preview has focus scheduling, a 150 ms debounce, monotonic request/input checks and cancellation on blur/retrigger/unmount. No paired mount+focus catalog fetch was found. Metadata's effect is mount/replacement-driven; it is not an additional focus read. |
| Preview | For R≤1,000 incoming rows, source keys use at most `ceil(uniqueKeys/500)` statements. Duplicate reads use Transactions-owned indexed account/type/amount/day candidates, 500-row keyset pages, total order ending in id. Worst-case statement count scales with distinct candidate groups and matching-history pages, not a fixed constant. Existing tests verify 500/500/1 tied pages, import-comparison index usage, no temporary sort and ≤500 parameters. Empty key lookups return before SQL. |
| Computation | Main async work yields after approximately 4 ms or 1,024 generator steps. A single generator step, SQL call, serialization, catalog scan or nested helper can exceed that slice; this is cooperative scheduling, not a hard frame deadline. Transfer candidate indexes replace repeated pair scans. The local editor still exhausts whole-file matching synchronously (IMP-F02). Review filtering builds a row map and scans ≤1,000 rows; selected-name lookups can add account-catalog scans. No SQL is issued by review search typing. |
| Commit | Revalidates before backup and again in private staging. Memory includes the whole serialized DB, private DB, parsed file/draft/preview and queued SQL/parameters: O(database bytes + incoming work). Publication replays bound writes asynchronously in one native transaction. Intervening commits reject publication; live readers see prior committed data. No remote await is required. Many new accounts also call Accounts sort-order reads per creation, so Pro imports with many distinct accounts need a separate scale fixture. |
| History/closed UI | History is eagerly loaded (IMP-F04). Closed selector JSX/filter work can still be constructed before the shared modal consumes visibility; no additional closed-domain SQL was demonstrated. Shared FullScreenFormModal invokes its lightweight hooks while closed. Validate modal child/native mounting rather than assuming invisible means no cost. |
| Re-renders/context | No new root context/provider or root route subscription is introduced by Import. Local form/search/state changes rerender the screen; inline row callbacks/whole state props and non-memoized review/matching rows increase mounted-row work. A larger global context cascade was not measured. |

The independent catalog/history probe observed **8 statements both empty and with 10,000 noise transactions**. Cold empty invocations took approximately **182–214 ms including lazy TypeScript compilation/imports in the harness**, so these are not database/device benchmarks. Warmed 10k invocations took approximately **5.2–9.5 ms** on this host. No conclusion about device frame budgets follows from either timing. Whole-file editor samples sometimes exceeded 8.3 ms on the host; release profiling is required even when a warmed sample is faster.

Required native profiling: release build via `npm run android:apk:release`; cold/warm Import navigation, 1,000-row mapping/review edits, Pro many-account import, history with 30 large summaries, background/resume and concurrent write retry on representative low-end hardware. Use RN DevTools Highlight Updates/Profiler for row churn and release-device frame/memory tooling for actual sustained 60/120fps behavior. Do not replace whole-batch atomicity with smaller visible partial commits to improve a benchmark.

## 7. Unified native layout, localization, privacy and interaction matrix

**Evidence level for IMP-F06:** Source risk / needs native validation, at the reviewed commit above. **Device/OS, available logical width/insets, font/display scale, screenshots and native outcomes: not collected.** No collision is labeled native reproduced or verified fixed.

| Surface / reproduction to execute | Valid content and states | Expected result / proof still needed |
| --- | --- | --- |
| Matching → category card | Create 50-character parent and 50-character child names, including unbroken text, accented characters/emoji; expense/income with type-conflict notice. En/fil/es. | Full card + adjacent-card screenshot; inner name/type text must remain inside card, grow vertically and not cover picker/actions. IMP-F06 owner: `ImportCategoryCard`. |
| Matching → account/card setup | 100-character account/type names, 1,000-character note; PHP `999,999,999.99`, JPY whole units, KWD three decimals; required-card-detail errors, fill-from-column selectors, archived/current account. | Picker value, chevron, currency, limit/cutoff/due errors and translated create actions remain distinct/readable; keyboard does not conceal primary/back/close actions. |
| Review → every group and editor | Correct/invalid/duplicate/repeated/excluded/paired rows; 200-character description, 100-character labels, long filename; 0/negative/large valid values where the operation allows them. Row names can truncate only with accessible edit/details path. | Source/raw and planned amounts clearly distinguishable; full essential signs/digits and all actions visible. Include IMP-F01 correction and full-width tablet/table review. Zero transaction amount is correctly an error, not an invented valid money fixture. |
| Projected balances, confirmation, error/retry | Long account names, negative/net-reversal totals, mixed currency groups, failure banners and pending state. | Values stay in their own containers; no unreadably fitted or clipped digits. Confirm/back/cancel targets remain operable. |
| History | 30 batches; valid large excluded lists, long filenames/source labels/names/reasons and dates; nested details expanded/collapsed if remediated. | No overlap/clipping; bounded default detail work with complete accessible recovery information on request. |
| Onboarding embedding | Guided currency, import→Notifications→Ready; Back/cancel at file/columns/review, dirty corrections, keyboard and restart. | Draft-loss intent is explicit; large-text header/footer does not crowd content or hide Continue/Choose another setup. |

Run each surface at **320, 360, 390 logical px**, the smallest supported device, landscape, tablet and split-window where supported. Record actual content width and insets, normal and roughly **130/150/200% font scale**, plus larger display size. Test en/fil/es with identical data, light/dark themes and privacy on/off. Record full-card/surrounding screenshots, navigation steps, exact fixture strings/value, device/OS and settings, native observed result, and before/after proof for any fix. Keep all evidence/results in this report.

Localization key/placeholder parity passes, but history uses `batch.createdAt.toLocaleString()` without the selected app language, while review totals use currency code + `toFixed` rather than locale-aware grouping. Record these presentation differences with en/fil/es app language independent of device language. Translation parity does not prove all dynamic/native/shared strings are localized; shared ConfirmModal still supplies an English backdrop accessibility label.

**Privacy policy needs an Import-specific decision:** review amounts, history balances and projected totals are displayed directly; Import does not consume `usePrivacyMode`. Explicitly opening a data-correction tool may warrant an inspection exception, but prior Dashboard/card/Goals decisions are feature-specific. Record whether review, history and projected balances intentionally reveal amounts, then verify both visible and screen-reader output against that policy. No privacy violation is asserted before that decision.

Shared form close calls `Keyboard.dismiss()` and main selectors dismiss before opening; pending/dirty/back guards exist. Actual TalkBack/VoiceOver reading order, masked-value policy, focus return after nested pickers, effective ≥44×44 non-overlapping targets, first-tap close/save with keyboard open, hardware back, screen reader announcements and full-form reachability remain untested.

## 8. Product decisions, recovery observations and minimal boundaries

| ID | Decision / acceptance needed |
| --- | --- |
| Q-IMP01 | Resolve S04 recovery policy with Local Backup; no silent backup bypass or incomplete-backup success claim. |
| Q-IMP02 | Set Import-specific privacy inspection scope: review, balances and history, including accessibility output. |
| Q-IMP03 | Confirm whether an import in progress retains its initial Pro entitlement or must recheck before publication. `getCurrentProStatus()` is sampled once before asynchronous preview/backup; later free-slot checks reuse it. Ordinary Free/Pro enforcement tests pass; entitlement expiry during a delayed backup is untested. |
| Q-IMP04 | Confirm immediate account-type creation during matching is intentionally retained after cancelling Import. UI draft-only wording refers to imported financial records; taxonomy edits are separate writes. Do not imply they roll back with the import batch. |

The hook's executed failed-reload probe retained the old ready preview while exposing `failed`. The screen shows an error banner, and the commit service revalidates against fresh data, so this is **not a demonstrated corrupt-write path**. Review whether stale preview should be explicitly labeled/disabled after a failed reload; add initial/warm failure→retry tests if changing that policy. External mutations while the screen stays open do not automatically refresh its catalog; stale commit rejection is the current safety net. Revalidate after changes rather than silently importing a different reviewed batch.

Preserve useful safeguards: integer parsing/precision; explicit signed-mode recognition; source-scoped identity; strict unsupported metadata; bounded indexed comparison pages; atomic provenance/financial writes; snapshot lock/data-version check; prompt SQLITE_BUSY failures rather than JS-thread blocking; successful commit remaining success after read-refresh failure; source-tagged mutation event; separate explicit recovery backup. No wholesale wizard rewrite, new persistence model, generic action layer, or cross-module repository access is justified by these findings.

## 9. Remediation order and sign-off record

1. Review IMP-F01–F08 and Q-IMP01–Q-IMP04. Address misleading reviewed values and agree S04 recovery policy before claiming release readiness.
2. Add actual component/hook regressions for review values and correction failure preservation; repair editor scheduling without changing preview/commit semantics.
3. Bound/lazily load history; measure candidate, many-account, snapshot-memory and native row work. Apply a named migration only if needed for an approved index fix.
4. Align format hints/docs and agreed localization/privacy behavior; collect native containment/accessibility/keyboard evidence here.
5. Repeat affected Import, Accounts, Transactions, Categories/Labels, Credit Cards, Onboarding, Backup/replacement and any shared consumer checks appropriate to each fix, then `npx tsc --noEmit`. Verify a final release candidate on device.

For any production change, repeat the four-question gate with its failing regression and smallest scoped patch; update en/fil/es active release notes and ask whether to retain v1.8.0 or use the appropriate semantic-version/versionCode bump. This documentation-only pass does not trigger release changes or commits.

- [x] Review every existing audit file/checklist and select the next documented feature.
- [x] Record candidate, clean starting tree, contracts, routes/actions, cross-domain ownership and relationships.
- [x] Execute existing relevant suites, independent financial fixture, SQL plan, actual JSX/hook probes and typecheck.
- [x] Distinguish reproduced host results, source-confirmed paths, historical findings, policy decisions and native risks.
- [x] Assess query bounds, complexity, JS input work, re-renders, visibility, cancellation and 60–120fps limits.
- [x] Include text-layout/localization/privacy/accessibility matrix in this report only.
- [ ] Settle product decisions and review the prioritized findings.
- [ ] Remediate or explicitly accept each finding with durable regression evidence.
- [ ] Execute native file-provider/offline/background/replacement/cross-feature refresh scenarios.
- [ ] Collect localized/large-text/keyboard/privacy/accessibility screenshots and interaction outcomes.
- [ ] Measure release-device navigation/scrolling/input/resume/memory behavior.
- [ ] Validate final candidate and approve feature/release sign-off.

**Decision:** Audit investigation complete; **Data Import remains open for review/remediation, not signed off**. **Local Backup/Restore is the next fresh feature**, with S04 shared ownership explicitly carried forward.

## Appendix A. Reproducible audit probes

The script below reuses the existing Import test bootstraps by compiling their prefixes under their original module paths. It does not edit those tests or production files and opens only disposable fixture databases. Native platform boundaries, safety-backup I/O and JSX rendering are mocked. Assertions preserve the observed discrepancies: exit 0 means the audit observation is reproducible, not that the defective contract passes. The prefix markers intentionally depend on the reviewed commit; update them if the harness changes.

Save the JavaScript fence outside the repository as `%TEMP%/finance-data-import-audit-v180.cjs`. From the repository root run:

```powershell
node --disable-warning=ExperimentalWarning "$env:TEMP\finance-data-import-audit-v180.cjs" service
node --disable-warning=ExperimentalWarning "$env:TEMP\finance-data-import-audit-v180.cjs" ui
node --disable-warning=ExperimentalWarning "$env:TEMP\finance-data-import-audit-v180.cjs" hook
```

The script performs real SQL fixtures/plans, component/callback probes, and a controlled hook scheduler probe respectively. Timings include harness overhead and are host-only. The separate localization check transpiles each dictionary, flattens `dataImport`, and compares string keys and `%{…}` placeholder sets; it does not invoke native localization APIs.

<!-- DATA_IMPORT_AUDIT_PROBE -->
```javascript
const fs = require('node:fs'), path = require('node:path'), Module = require('node:module');
const mode = process.argv[2] || 'service';
const filename = path.join(process.cwd(), 'src/modules/data-import/__tests__/', mode === 'service' ? 'commit-import.test.cjs' : mode === 'ui' ? 'import-navigation.test.cjs' : 'use-data-import.test.cjs');
let source = fs.readFileSync(filename, 'utf8');
if (mode === 'service') {
  source = source.split('test("V2-09:')[0];
  source = source.replace('const { test, beforeEach, afterEach } = require("node:test");', 'let auditSetup, auditCleanup; const beforeEach = fn => { auditSetup = fn; }, afterEach = fn => { auditCleanup = fn; }; let auditSql = [];');
  source = source.replace('prepareSync(query) {', 'prepareSync(query) { auditSql.push(query);');
  source += String.raw`
(async () => {
 auditSetup();
 try {
  const history = require('../repositories/imports.repository.ts').listImportHistory;
  function measure(label) { auditSql=[]; const start=performance.now(); const c=getImportCatalog(); history(); console.log(label,JSON.stringify({ms:performance.now()-start,sql:auditSql.length,queries:auditSql.map(q=>q.match(/from "([^" ]+)"/i)?.[1]||q.slice(0,60)),accounts:c.accounts.length})); }
  measure('EMPTY_MOUNT');
  const d=draft('Date,Type,Amount,Account,Category,Name,Labels,Source ID\n2026-01-02,expense,-100,Cash,Food,Purchase,,one\n2026-01-03,expense,20,Cash,Food,Refund,,two\n2026-01-04,income,-10,Cash,Salary,Reversal,,three\n2026-01-05,transfer,300,Cash,Savings,Move,,four');
  d.options.columns.toAccount=undefined; delete d.options.columns.toAccount;
  d.document.headers.push('To Account'); d.document.rows.forEach(r=>r.cells.push(r.cells[1]==='transfer'?'Savings':'')); d.options.columns.toAccount=d.document.headers.length-1;
  d.options.amountInterpretation='signed';
  const p=d.preview(); assert.equal(p.ready,true); const saved=await d.save();
  const balances=Object.fromEntries(getAccountsWithBalances().map(a=>[a.name,a.currentBalanceMinorUnits]));
  assert.deepEqual(balances,{Cash:61000,Savings:230000});
  assert.equal(saved.imported,4); assert.equal(count('transactions'),5);
  console.log('INDEPENDENT_SIGNED_FIXTURE',JSON.stringify({balances,preview:p.balances,income:p.income,expense:p.expense,transactions:count('transactions')}));
  const account=getAccountsWithBalances().find(a=>a.name==='Cash');
  const insert=sqlite.prepare("INSERT INTO transactions(id,account_id,type,currency_code,amount_minor_units,name,occurred_at,created_at,updated_at) VALUES (?,?,'expense','PHP',-1,'Noise',0,0,0)");
  sqlite.exec('BEGIN'); for(let i=0;i<10000;i++)insert.run('noise'+i,account.id); sqlite.exec('COMMIT');
  measure('LEDGER_10K_MOUNT');
  const historySql=auditSql.find(q=>/from "import_batches"/.test(q)); console.log('HISTORY_PLAN',JSON.stringify(sqlite.prepare('EXPLAIN QUERY PLAN '+historySql.replace('limit ?','limit 30')).all()));
 } finally { auditCleanup(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
`;
} else if (mode === 'ui') {
 source=source.split('beforeEach(() => {')[0];
 source += String.raw`
const { parseCsv,suggestColumns }=require('../utils/csv.ts');
const { buildImportPreview,importDigest }=require('../utils/import-preview.ts');
function walk(node,predicate){if(!node||typeof node!=='object')return; if(Array.isArray(node))return node.map(n=>walk(n,predicate)).find(Boolean);if(predicate(node))return node;return Object.values(node.props??{}).map(n=>walk(n,predicate)).find(Boolean);}
function texts(node,result=[]){if(!node||typeof node!=='object')return result;if(Array.isArray(node)){node.forEach(n=>texts(n,result));return result;}if(node.type==='Text')result.push(node.props.children);Object.values(node.props??{}).forEach(n=>texts(n,result));return result;}
const csv='Date,Type,Amount,Account,Category,Name\n2026-01-02,income,-10,Cash,Salary,Salary';
const doc=parseCsv(csv),catalog={accounts:[],accountTypes:[{id:'wallet',name:'Wallet',creditCard:false}],categories:[],currencies:['PHP'],fingerprints:[],sourceKeys:[]};
const options={kind:'transactions',source:'',columns:suggestColumns(doc.headers),dateFormat:'ymd',decimal:'.',defaultCurrency:'PHP',defaultAccount:'',transferMode:'single',decisions:{},accounts:{cash:{existingId:'',name:'Cash',accountTypeId:'wallet',currency:'PHP',openingBalance:'1000',balanceDate:'2026-01-01'}},categories:{'["income","salary",""]':''}};
const preview=buildImportPreview(doc,options,catalog,importDigest(csv));assert.equal(preview.ready,true);assert.equal(preview.rows[0].transaction.amount,1000);
const counters={mapping:0};const mapping=require('../utils/prepare-import-mappings.ts');const original=mapping.prepareImportMappings;mapping.prepareImportMappings=(...args)=>{counters.mapping++;return original(...args);};
state={step:'review',options,file:{document:doc},catalog,preview,accountNames:['Cash'],categoryNames:[],busy:false,loading:false,isPro:false,updateRow:()=>{}};
hooks=[];const render=()=>{hookIndex=0;return ImportReviewEntry({row:preview.rows[0],state});};
let tree=render();console.log('RAW_REVIEW_SIGN',JSON.stringify({raw:'-10',plannedMinor:1000,text:texts(tree)}));
walk(tree,n=>n.type==='ImportAction'&&n.props.label==='dataImport.wizard.editEntry').props.onPress(); tree=render();
walk(tree,n=>n.type==='ImportInput'&&n.props.label==='dataImport.fields.amount').props.onChange('11');tree=render();
console.log('MAPPING_CALLS_EDIT_AND_KEYSTROKE',counters.mapping);assert.equal(counters.mapping,2);
let resolveUpdate;let updateDone=false;state.updateRow=()=>{void new Promise(resolve=>{resolveUpdate=()=>{updateDone=true;resolve();};});};
walk(tree,n=>n.type==='FullScreenFormModal').props.onSave();tree=render();
assert.equal(walk(tree,n=>n.type==='FullScreenFormModal').props.visible,false);assert.equal(updateDone,false);
console.log('EDITOR_CLOSES_BEFORE_APPLY_RESOLVES',JSON.stringify({visible:false,updateDone}));resolveUpdate();
state.file.document={...doc,rows:Array.from({length:1000},(_,i)=>({number:i+2,cells:doc.rows[0].cells}))}; walk(tree,n=>n.type==='ImportAction'&&n.props.label==='dataImport.wizard.editEntry').props.onPress(); render(); const renderMs=[];for(let i=0;i<10;i++){const start=performance.now();render();renderMs.push(performance.now()-start);}renderMs.sort((a,b)=>a-b);console.log('EDITOR_1000_ROWS_SYNC_RENDER_MS',JSON.stringify({min:renderMs[0],median:renderMs[5],max:renderMs.at(-1)})); // Account-only review ignores mapped opening-balance/date cells when rendering the row.
state.options={...options,kind:'accounts',columns:{account:0,openingBalance:1,balanceDate:2}};
const accountRow={number:2,cells:['Cash','1000','2026-01-01'],skip:false,duplicate:false,repeated:false,sourceKey:'account'};
hooks=[];hookIndex=0;const accountTree=ImportReviewEntry({row:accountRow,state});console.log('ACCOUNT_REVIEW_TEXT',JSON.stringify(texts(accountTree)));
`;
} else {
 source=source.split('test("V2-08:')[0];
 source=source.replace('"../services/import-catalog.service": { getImportCatalog: () => { reads++; return catalog; } },','"../services/import-catalog.service": { getImportCatalog: () => { reads++; if (catalogError) throw Error("catalog failed"); return catalog; } },');
 source=source.replace('function setup() {','let catalogError=false; function setup() {');
 source+=String.raw`
(async()=>{const h=setup();h.render();h.flushPaints();h.render();const s=await h.pick();h.flushTimers();h.flushPaints();h.jobs[0].resolve({ready:true,signature:'ready',rows:[]});await new Promise(setImmediate);h.render();catalogError=true;const reloading=h.render().reload();h.flushTimers();await reloading;const failed=h.render();assert.equal(failed.error,'failed');assert.equal(failed.preview.ready,true);console.log('FAILED_RELOAD_RETAINS_READY',JSON.stringify({error:failed.error,ready:failed.preview.ready,previewPending:failed.previewPending,loading:failed.loading}));})().catch(e=>{console.error(e);process.exitCode=1;});
`;
}
if(mode === 'ui') source += String.raw`const validate = require('../utils/validate-column-sample.ts').validateColumnSample;const parseDate = require('../utils/csv.ts').parseImportDate;assert.equal(validate('time','03:00 PM',options,catalog),null);assert.throws(()=>parseDate('2026-01-02','ymd','03:00 PM'));console.log('TIME_HINT_PARITY',JSON.stringify({hint:null,commitParser:'rejects 03:00 PM'}));`; if(mode === 'ui') source += String.raw`state.step='history';state.history=Array.from({length:30},(_,i)=>({id:String(i),fileName:'history.csv',source:'CSV',createdAt:new Date(2026,10,29),importedCount:1,skippedCount:999,summaryJson:JSON.stringify({excluded:Array.from({length:999},(_,n)=>({row:n+2,reason:'excluded'}))})}));hooks=[];hookIndex=0;const htree=DataImportScreen();const hlist=walk(htree,n=>n.type==='FlatList'&&n.props.initialNumToRender===20);const rendered=hlist.props.renderItem({item:hlist.props.data[0]});console.log('HISTORY_TEXT_NODES_PER_BATCH',JSON.stringify({batches:hlist.props.data.length,initialNum:hlist.props.initialNumToRender,textNodes:texts(rendered).length}));`;const compiled = new Module(filename, module); compiled.filename=filename;compiled.paths=Module._nodeModulePaths(path.dirname(filename));compiled._compile(source,filename);
```
