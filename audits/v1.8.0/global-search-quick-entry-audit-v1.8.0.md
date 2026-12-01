# Global Search / Quick Entry audit — v1.8.0

**Date:** December 1, 2026 — Asia/Manila  
**Reviewed commit:** `781ab42b411fa84553b0873885bebe27c8da43a3`  
**Working tree:** Clean at the start. This audit adds only this report.  
**Stage:** Remediation complete; all 9 audit findings (`GSQE-F01`–`GSQE-F09`), the obsolete test harness (`GSQE-V01`), and all 5 product policy questions (`Q-GSQE01`–`Q-GSQE05`) resolved or formally accepted. 147 automated tests across `search`, `gestures`, `transactions`, `chat-with-kai`, and `security` pass with 0 failures and `npx tsc --noEmit` exits 0.  
**Result:** **READY FOR CODE SIGN-OFF (Physical Device Verification Pending for Final Feature/Release Sign-Off).** All saved Chat round-trip sign/metadata preservation (`GSQE-F01`/`Q-GSQE05`), Search error recovery & targeted retry (`GSQE-F02`/`Q-GSQE01`), bounded 10-domain SQLite search (`GSQE-F03`/`Q-GSQE03`/`Q-GSQE04`), transition/navigation/test timer cancellation (`GSQE-F04`), modal-registry shake suppression (`GSQE-F05`), gated/deferred/lazy preset loading (`GSQE-F06`), visible disambiguation & privacy masking (`GSQE-F07`/`Q-GSQE02`), EN/FIL/ES Search & shared form localization (`GSQE-F08`), layout/touch-target hardening (`GSQE-F09`), and test-harness repair (`GSQE-V01`) are implemented and verified by durable SQLite/host regressions. Native physical-device verification (shake sensor/App Lock modal ordering, §7 narrow/large-text/TalkBack screenshots, destination route handoffs, and release-APK 60–120fps profiling) remains pending for final feature/release sign-off.

This documentation-only review follows [AUDIT_CHECKLIST.md](../AUDIT_CHECKLIST.md) and [AGENTS.md](../../AGENTS.md), Sections 17–21. No production code, permanent tests, dependencies, migrations, release notes, versions or commits changed. Disposable probes are preserved in Appendix A. Source-confirmed paths, executed host reproductions, policy questions and native risks are distinguished throughout.

The exact [Expo SDK 57 reference](https://docs.expo.dev/versions/v57.0.0/), [SQLite reference](https://docs.expo.dev/versions/v57.0.0/sdk/sqlite.md) and [Sensors reference](https://docs.expo.dev/versions/v57.0.0/sdk/sensors.md) were consulted. The project declares Expo `~57.0.25`. Host SQLite and mocked React/JSX are supporting evidence; they do not establish native modal behavior or measured frame rates.

## 1. Existing audit inventory and priority

Every existing Markdown file under `audits/` was checked for scope, status, findings/dispositions, evidence limits and next-feature recommendations. This inventory records prior reports' claims; it does not independently repeat their historical validation. Later remediation dispositions take precedence over earlier investigation text still written in the present tense.

| Existing file | Recorded disposition and relevance |
| --- | --- |
| [Audit checklist](../AUDIT_CHECKLIST.md) | Requires ownership, independent fixtures, failure/retry, query counts/bounds, localization/privacy, unified layout evidence and explicit incomplete checks. |
| [Transactions](transactions-audit-v1.8.0.md) | Signed off as recorded; B03–B08/R1–R4 resolved. Reuse authoritative writes, signed amounts, FX, transfer identity and one mutation signal. Its sign-off does not prove alternate-host callbacks. |
| [Accounts](accounts-audit-v1.8.0.md) | Signed off as recorded. Search and entry should use lightweight public reads; derived balances and pocket ownership remain authoritative. |
| [Dashboard](dashboard-audit-v1.8.0.md) | Ready as recorded. Its inspection/privacy exception is feature-specific. Verify refresh after global saves while Home remains visible. |
| [Google Drive Backup](google-drive-backup-audit-v1.8.0.md) | Signed off as recorded; database replacement remains relevant to stale global modal work. No transport reopening is implied. |
| [Categories](categories-audit-v1.8.0.md) | Functional sign-off, with native/performance follow-up. Search labels and inline category creation must retain public boundaries and error recovery. |
| [Budgets](budgets-audit-v1.8.0.md) | BUD-F01–F14 resolved as recorded. Searching budget names should not require full spending calculations; preserve refund behavior and drill-down contracts. |
| [Credit Cards](credit-cards-audit-v1.8.0.md) | Ready as recorded, with RC checks. Alternate entry edits must retain billing reconciliation and immutable-history policies. |
| [Scheduled Transactions](scheduled-transactions-audit-v1.8.0.md) | Ready with accepted scale/polish deferrals. Search must remain read-only; searching cannot run schedule posting. |
| [Calendar](calendar-audit-v1.8.0.md) | CAL-F01–F12 resolved as recorded. Global entry must refresh the visible month without duplicate write ownership. |
| [Subscriptions](subscriptions-audit-v1.8.0.md) | Signed off as recorded; points to Reports. Search includes archived records, and destination handling explicitly selects their archived filter. |
| [Reports](reports-audit-v1.8.0.md) | REP-F01–F14 resolved as recorded; subsequent queue was Goals → Import → Local Backup. Preserve signed/currency-aware displays. |
| [Goals](goals-audit-v1.8.0.md) | Code sign-off with physical-device checks pending. Search currently invokes progress/linked-balance calculations even though it only needs names and targets. |
| [Data Import](data-import-audit-v1.8.0.md) | Code sign-off with native checks pending. Queue explicitly continues Local Backup → Global Search/Quick Entry. |
| [Local Backup](local-backup-audit-v1.8.0.md) | Latest completed code-level review: LB-F01–LB-F09 and policies resolved/accepted; physical-device validation pending. Explicitly places **Global Search/Quick Entry next**. |
| [Historical text-layout review](text-layout-review-v1.8.0.md) | Same remaining queue. Historical readiness claims coexist with native-evidence caveats; no new layout-only report is created. |

**Selected priority: Global Search / Quick Entry.** It is next in the latest explicit queue and shares read/navigation/write entry points across many already reviewed financial domains. A correct ledger service can still receive an incorrect draft from an alternate host. Closed-modal cost and first-search query fan-out also affect the entire app shell.

The earlier [screen-by-screen review, §13](../../V1_8_0_v4_SCREEN_BY_SCREEN_FLOW_AUDIT.md#13-global-search-and-global-quick-entry--shared-modals) already identified unbounded non-transaction catalogs as a scaling concern. GSQE-F03 retains that concern and adds executed measurements; it is not presented as a newly introduced regression. Notes' separate `%` wildcard issue is not attributed to Global Search, which currently filters hydrated notes in JavaScript.

**Following queue:** Review/remediate these findings, then Notifications/Reminders and Widgets; Settings/currencies/localization/security/onboarding; Notes, Chat with Kai, Pro/ads and remaining support screens. Previous native acceptance tasks remain open independently.

## 2. Contracts, ownership and execution paths

Expected contracts:

1. Closed Search and Quick Entry do not mount heavy domain subtrees. Empty Search shows shortcuts without loading financial catalogs.
2. Search is read-only, literal, bounded, debounced and cancellable. A read failure is distinguishable from no matches and has a usable retry path.
3. Every selected result opens the intended record/action. People can distinguish same-named records before selection, including screen-reader users.
4. Global Entry uses the same local-first transaction services as Transactions. Transfer legs/fees are atomic; a successful write emits one mutation notification and refreshes relevant active consumers.
5. Editing a saved result preserves its sign, currency, identifiers and transfer metadata. Cancelling, retrying or switching entry modes cannot silently alter intent.
6. Dismissing an entry session cancels pending transitions. Search, entry, app lock and other native modals do not compete for presentation.
7. Loading, content, empty, error, pending and dirty-draft states keep essential actions reachable with the keyboard and large text. Privacy behavior is explicit for both visual and accessibility output.

| Owner / surface | Actual path and responsibilities |
| --- | --- |
| App composition | [ExperienceAppShell](../../src/components/experience-app-shell.tsx) mounts public `SearchProvider`, `QuickEntryProvider` and `GeneralSearchModal` beneath database/app-lock providers. These shared modals have no dedicated route. |
| Search triggers/context | [SearchTriggerButton](../../src/modules/search/components/search-trigger-button.tsx) and [SearchProvider](../../src/modules/search/context/search-context.tsx): header/navigation trigger; web Ctrl/Cmd+K and Escape. Provider values/callbacks are memoized. |
| Search UI | [GeneralSearchModal](../../src/modules/search/components/general-search-modal.tsx:149) returns null while closed; inner content owns input and a virtualized SectionList, skeleton, empty state and navigation. |
| Search reads | [useGeneralSearch](../../src/modules/search/hooks/use-general-search.ts): 150ms debounce, cancellable after-paint transaction search and eight public feature hooks; local catalog suggestions; in-memory domain matching. |
| Ledger search | Public [searchTransactions](../../src/modules/transactions/services/search-transactions.service.ts) → [findSearchTransactionsRows](../../src/modules/transactions/repositories/transactions.repository.ts:2187) → Drizzle/SQLite. Literal LIKE escaping, active rows, canonical transfer selection, split-category matching, account currency, SQL LIMIT 8. |
| Quick Entry | [QuickEntryProvider / active subtree](../../src/modules/gestures/components/global-quick-entry-host.tsx): manual expense/income/transfer form, Chat entry, Chat↔form transition and save/edit/delete callbacks. Context advertises a no-argument manual-entry action; implementation additionally supports a mode. |
| Gesture entry | [useShakeGesture](../../src/modules/gestures/hooks/use-shake-gesture.ts), [settings modal](../../src/modules/gestures/components/gestures-settings-modal.tsx) and Settings test action. Defaults disabled; 50ms sensor interval, two peaks, 1.5-second cooldown; background/unmount cleanup. |
| Write owner | Public [useTransactions](../../src/modules/transactions/hooks/use-transactions.ts) with `{ skipQuery: true }` → record/update/delete services → repositories/SQLite. Host adds account refresh; its transaction refresh is a no-op under skipQuery. |
| Shared forms / Chat consumer | [TransactionFormModal](../../src/modules/transactions/components/transaction-form-modal.tsx), [ChatWithKaiModal](../../src/modules/chat-with-kai/components/chat-with-kai-modal.tsx), public preset hook and category callbacks. Main form has a submitting ref, pending/dirty guards and keyboard dismissal. |
| Destination routes | Thin [Transactions route](../../src/app/transactions/index.tsx) and other feature routes forward identifier/action params to module screens. Destinations handle account/pocket/category, inspectId, goalId, noteId, subscriptionId, scheduleId and budget category; native route acceptance is pending. |

Search and Quick Entry use public cross-module APIs and contain no direct SQLite/Drizzle statements. No new financial persistence layer is justified. Existing app-shell composition in `src/components/` depends on feature modules; existing Accounts pocket code also deep-imports a Transactions service. Those are pre-existing architecture exceptions/debt, not a reason to restructure those modules during this audit.

## 3. Action, state, data and recovery review

| Action/state | Observed behavior and disposition |
| --- | --- |
| Closed/open-empty Search | Outer visibility guard prevents domain-hook mounting. Empty input sets every domain skip flag and shows curated localized shortcuts. Existing tests establish gating with adapters, not full native mount cost. |
| Type/change/clear | 150ms debounce plus `scheduleAfterPaint`; edit/clear/close/unmount cancel the pending transaction query. Loading hides sections until transaction snapshot/query and domain loading agree. Section construction still runs before the loading return. |
| Match records | Transactions are capped at eight; other domains load management-sized collections and filter in JS. Notes bodies/attachment metadata, account/pocket balances, budget statuses and goal progress exceed search's needs (GSQE-F03). |
| Search errors/retry | Deferred transaction read has no catch/finally; domain `error` values and retry callbacks are discarded. Empty/partial results or an uncaught exception replace recoverable error feedback (GSQE-F02). |
| Select shortcut/result | Clears input, dismisses keyboard, closes Search and navigates after an untracked 50ms timeout. Identifiers are carried to destination handlers. Timed navigation cancellation/repeated selection and native same-route behavior remain untested. |
| Distinguish results | Row displays title and badge; its computed description is present only in `accessibilityLabel`. Same-name transactions cannot be distinguished visually by date/amount/note (GSQE-F07). |
| Shake/Test entry | Sensor guard checks app lock, Quick Entry and registered active modals. Search does not register itself, so its visibility is absent from that guard (GSQE-F05). No security bypass is asserted. |
| Closed Quick Entry | Active subtree is conditional. Probe confirmed zero calls to account/category/preset/transaction hooks while closed. Settings/app-lock/modal-registry hooks remain mounted by design. |
| Open Chat/manual form | Active subtree always mounts accounts, categories, currency preferences, presets and mutation-only Transactions. Presets load even for Chat, and active/archive reads run synchronously twice at mount (GSQE-F06). |
| Save/edit/delete | Existing local services own writes and mutation notification. A failed manual save returns false/null and the form stays open with error props. Form submitting ref guards repeated submission; no new duplicate-write defect is claimed from the hook's pending boolean alone. |
| Edit saved Chat result | Host returns absolute magnitude; Chat reconstructs direction from type on next edit. A saved refund is reconstructed as an expense (GSQE-F01). Saved FX/split/fee/attachment metadata round-trip needs extended fixtures before acceptance. |
| Return/close/switch | Chat↔form delays are 80ms on Android and 250ms on iOS. `closeQuickEntry` resets state but cancels no timer; actual callbacks reopen the form after Close (GSQE-F04). |
| Read errors during entry | Account/category errors are not passed as a distinct host-level read error/retry state. Preset and transaction errors are forwarded to the form, but Chat is not passed transactionError. Exercise actual error messages/retry before native sign-off. |
| Database replacement/lock/background | DatabaseProvider replacement remounts its subtree. Search's pending read cleanup exists; entry transitions/save callbacks lack session-generation guards. In-flight replacement, lock ordering and stale Chat completion have not been executed on native. |
| Offline/premium/workspace | Local queries and transaction writes need no network; these entry points introduce no new premium gate. Existing service limits/validation and sample-workspace semantics remain authoritative. No remote request was needed by the probes. Native airplane-mode/picker/sync follow-up remains. |

Data ownership: Search adds no table. It reads accounts/pockets/types, category hierarchy, transactions/entries, budgets, goals/links, notes/attachments, schedules, labels and subscriptions through their public modules. Presets/settings supply entry defaults; transaction services own ledger groups, splits, labels/receipts, billing reconciliation and queued synchronization. Host callbacks must not substitute their own balance or exchange-rate calculations. Archive/delete/restore behavior stays with each owning domain; Search destinations, stale IDs and currently filtered records still need a route-level matrix.

## 4. Executed validation and independent financial fixture

| Command/probe | Executed outcome and limits |
| --- | --- |
| `node --test src/modules/search/__tests__/*.test.cjs src/modules/gestures/__tests__/*.test.cjs src/modules/transactions/__tests__/search-transactions.test.cjs` | **30 passed, 1 failed**, 0 skipped/cancelled; about 5.91s. Failure is the existing `useGoals` gating test at `search-loading.test.cjs:186`; see GSQE-V01 below. |
| `node --test src/modules/transactions/__tests__/form-integrity.test.cjs src/modules/transactions/__tests__/quick-presets.test.cjs src/modules/transactions/__tests__/paginated-transactions.test.cjs src/modules/transactions/__tests__/transactions-split.test.cjs src/modules/chat-with-kai/__tests__/parse-chat-transaction.test.cjs src/modules/security/__tests__/security.test.cjs` | **86 passed, 0 failed/skipped/cancelled**, about 10.41s. Includes real financial fixtures and mocked platform boundaries; parser/security passes do not certify the global host's lifecycle or saved-result round-trip. |
| `npx tsc --noEmit` | **Passed, exit 0.** Executed after the first focused suite. The shell's final success is the typecheck outcome; it does not erase that suite's failure. |
| Search probe | Injected domain error is not exposed; injected transaction error escapes and leaves loading=true with zero pending timers/reads. 10,000 matching notes produce 10,000 result items. |
| Preset hook probe | Actual hook calls sort preference once and each active/archive repository twice before any paint; zero deferred jobs. Repository functions are counters here, not measured SQLite calls. |
| Quick Entry probe | Closed host calls zero heavy hooks. Actual Chat→form callback, then `closeQuickEntry`, then timer completion changes closed back to open. Mocked state/JSX, not native animation. |
| Refund probe | Actual host save callback returns expense magnitude 2,000; actual extracted Chat `handleEdit` creates the next draft with **−2,000**. Write boundary is stubbed; this reproduces the incorrect draft, not a second committed transaction. |
| SQL probe | Production transaction service/repository + Drizzle over disposable SQLite with all journal migrations applied: blank/deleted/transfer/split/sign behavior supported by existing tests; independent fixture below passes with **one search statement**. |
| Scale/plan probe | 10,000 noise transactions, no match: **one statement, 17.95ms** in the recorded run; active-feed index scan, indexed related lookups, two scalar-subquery temp sorts. 10,000 notes: **21 statements, 147.89ms**, all bodies hydrated even with no attachment rows. Host-only single-run observations. |

**GSQE-V01 [FIXED — December 1, 2026] — existing test harness failure, not proof of forbidden SQL.** `useGoals` subscribes to database replacement and schedules its deferred refresh through `scheduleRefresh()` (`setTimeout(cb, 0)` when `requestAnimationFrame` is absent) plus `AppState`. Repaired the test mock in [search-loading.test.cjs](../../src/modules/search/__tests__/search-loading.test.cjs) (without altering production `useGoals`) to return an unsubscribe handle for `subscribeToDatabaseReplacement`, supply `AppState.addEventListener`, and drive pending timers before asserting `runDeferredSyncQuery` gating/cancellation. The full Global Search / Quick Entry test suite now passes **61/61 (0 failed)**.

Independent PHP fixture (amounts below in minor units):

| Ledger row | Cash delta | Bank delta | Search expectation |
| --- | ---: | ---: | --- |
| Opening balance | 100,000 | 0 | Not a transaction search row |
| Expense | −10,000 | 0 | Keep negative sign |
| Refund, expense type | +2,000 | 0 | Keep positive sign |
| Income | +50,000 | 0 | Keep positive sign |
| Income reversal | −1,000 | 0 | Keep negative sign |
| Transfer out/in | −30,000 | +30,000 | One canonical outgoing ID; display magnitude 30,000 |
| Independently visible transfer fee | −500 | 0 | Separate expense result |
| Split expense | −8,000 | 0 | Parent once; category entry searchable |
| Deleted expense | 0 | 0 | Excluded |
| **Expected final balance** | **102,500** | **30,000** | **Seven active logical results; one SQL statement** |

The fixture verifies read semantics without invoking new writes. It is not complete proof of USD/PHP FX, JPY/BHD exponents, issued-card histories, import provenance or every cross-feature mutation callback. Those broader contracts retain their own tests and need the targeted alternate-entry matrix below.

## 5. Prioritized findings and four-question remediation gates

These are investigation results, not implemented fixes. Each entry answers AGENTS.md Section 20 before any future production change. Priority: P1 = financial intent can change; P2 = recovery, performance, interaction or presentation defect/risk. No P0 is established.

### GSQE-F01 — P1 [FIXED]: saved Chat refund becomes an expense on re-edit

1. **Actual problem:** A valid expense refund of +2,000 PHP minor units becomes a −2,000 draft on the next Edit. Saving that draft unchanged would replace a PHP 20 refund with a PHP 20 expense, a PHP 40 balance difference. Host reproduction establishes the wrong draft; a native end-to-end second save was not executed.
2. **Cause/path:** [Host save/edit callbacks](../../src/modules/gestures/components/global-quick-entry-host.tsx:268) return `Math.abs(input.amountMinorUnits)` and type. [Chat handleEdit](../../src/modules/chat-with-kai/components/chat-with-kai-modal.tsx:196) reconstructs expense/transfer as negative and income as positive. Signed intent is lost across the callback contract. `ChatSavedTransactionResult` has no separate signed field. Parser proposals being positive magnitudes does not justify rewriting saved-ledger direction.
3. **Smallest reasonable fix:** Preserve authoritative saved direction/identity at the Chat result boundary and use it when reconstructing an edit. Retain the parser's magnitude contract if needed; avoid silently changing its semantics. Prefer retrieving the saved domain record for saved-record edits, including original/FX/transfer metadata. No parallel transaction model or new persistence is needed.
4. **Regression proof:** Actual global host→Chat→form→production update tests for positive expense refunds, negative income reversals, ordinary signs, foreign entry currency, JPY/BHD, same/FX transfer plus fee and split transaction. Save twice without changing fields; assert ledger values, balances, groups/entries/receipts and callback identity unchanged. Include Transactions' own Chat host if it shares this contract.
5. **Resolution (FIXED — December 1, 2026):**
   - Added an optional `{ includeBalances?: boolean }` parameter to [findTransactionListItemById](../../src/modules/transactions/repositories/transactions.repository.ts) (also ensuring transfer `transactionGroupId` lookups resolve the canonical `outLeg` even if a companion fee row is returned first) and exported the public service [getTransactionById](../../src/modules/transactions/services/get-transaction-by-id.service.ts) from `@/modules/transactions`.
   - Added `signedAmountMinorUnits` to `ParsedTransactionProposal` and `ChatSavedTransactionResult` in [chat-with-kai.types.ts](../../src/modules/chat-with-kai/types/chat-with-kai.types.ts), plus shared pure helpers in [chat-saved-transaction.ts](../../src/modules/chat-with-kai/utils/chat-saved-transaction.ts) (`buildChatSavedTransactionResult`, `buildChatSavedTransferResult`, `buildChatProposalUpdateFromSaved`, `resolveChatEditTarget`, `resolveChatProposalSignedAmount`).
   - Updated [ChatWithKaiModal](../../src/modules/chat-with-kai/components/chat-with-kai-modal.tsx) so editing any already-saved Chat item reloads the authoritative `TransactionListItem` via `getTransactionById(id, { includeBalances: false })` (surfacing a localized `chatWithKai.transactionNotFound` error in `en`/`fil`/`es` if deleted or missing instead of opening a fabricated draft) and preserves exact signed amounts on direct saves.
   - Updated [ChatTransactionCard](../../src/modules/chat-with-kai/components/chat-transaction-card.tsx) to display explicit `+` / `-` sign and matching semantic color for saved expense refunds and income reversals.
   - Updated all three Chat hosts ([global-quick-entry-host.tsx](../../src/modules/gestures/components/global-quick-entry-host.tsx), [dashboard-screen.tsx](../../src/modules/dashboard/screens/dashboard-screen.tsx), and [transactions-screen.tsx](../../src/modules/transactions/screens/transactions-screen.tsx)) to use the shared signed saved-result builders.
   - Added durable SQLite + host round-trip regression suite [chat-saved-roundtrip.test.cjs](../../src/modules/chat-with-kai/__tests__/chat-saved-roundtrip.test.cjs) (5 tests passing; 85/85 passing across `chat-with-kai`, `gestures`, and `transactions` suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction; native end-to-end UI verification remains part of final device sign-off.

### GSQE-F02 — P2 [FIXED]: Search has no recoverable read-error state

1. **Actual problem:** Injected transaction SQL failure escapes the scheduled callback; loading remains true with nothing queued. Injected domain errors are ignored by the returned API. The modal has loading/no-results states but no error/retry state. Reproduced with actual hook and controlled dependencies.
2. **Cause/path:** [Deferred read](../../src/modules/search/hooks/use-general-search.ts:45) calls the synchronous service without catch/finally. [Return value](../../src/modules/search/hooks/use-general-search.ts:548) drops all domain errors and refresh callbacks. A failed domain may be rendered as missing/partial results after its loading flag clears.
3. **Smallest reasonable fix:** Catch the deferred read error; resolve pending state consistently; expose a localized error and explicit retry that reloads the intended domains and transaction snapshot. Choose partial-result behavior explicitly (Q-GSQE01). Retain existing cancellation and after-paint scheduling.
4. **Regression proof:** Throw independently from transaction and each domain read; assert no uncaught callback, no permanent skeleton, truthful error/partial state, retry success, immediate clear, and no result/error after close, query replacement or unmount. Test the rendered Retry control.
5. **Resolution (FIXED — December 1, 2026):**
   - Wrapped the deferred `searchTransactions` read in [useGeneralSearch](../../src/modules/search/hooks/use-general-search.ts) with `try / catch / finally` and a cancellation guard so SQLite failures never escape unhandled or leave `loading` permanently `true`; skipped `sections` computation while `loading` is `true`.
   - Aggregated `transactionError` and all eight domain hooks' `.error` / `.refresh` into `{ error, failedSections, retry }`, where `retry()` targets only the failed domain(s) (re-running failed transaction search immediately after paint via `retryNonce` and calling `.refresh()` only on failing domain hooks).
   - Implemented the `Q-GSQE01` partial-results policy in [GeneralSearchModal](../../src/modules/search/components/general-search-modal.tsx): renders a dedicated error state with a ≥ 44px localized **Retry** button in `ListEmptyComponent` when `sections.length === 0`, and a wrapping non-blocking warning banner with a ≥ 44px **Retry** button in `ListHeaderComponent` when remaining sections succeed.
   - Added localized `search.errorTitle`, `search.errorSubtitle`, `search.partialErrorTitle`, and `search.partialErrorSections` strings in `en.ts`, `fil.ts`, and `es.ts` (reusing `common.retry`).
   - Added durable hook + rendered-modal regression suite [search-error-recovery.test.cjs](../../src/modules/search/__tests__/search-error-recovery.test.cjs) (4/4 passing; 18/18 passing alongside `search.test.cjs`; all `useGeneralSearch` tests in `search-loading.test.cjs` passing; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction; native visual/large-text confirmation remains part of §7 device verification.

### GSQE-F03 — P2 [FIXED]: bounded transaction hits hide unbounded domain work

1. **Actual problem:** One query can hydrate 10,000 notes and build 10,000 note result objects. Actual Notes repository performs 21 statements and takes 147.89ms on the host fixture. This carries forward the earlier §13 scaling concern with concrete evidence.
2. **Cause/path:** [Search feature hooks](../../src/modules/search/hooks/use-general-search.ts:59) load full Accounts/Budgets/Goals/Notes/etc. datasets. [useNotes](../../src/modules/notes/hooks/use-notes.ts) is never given the global query: it invokes unbounded `listNotes({ search: undefined })`, including bodies and 500-ID attachment hydration chunks; Search filters afterward. Balance/progress/status computations are also performed for fields Search does not show. Section construction is O(total loaded content), even when loading hides it.
3. **Smallest reasonable fix:** Add focused bounded read/search capabilities in owning modules and export public services. Start with measured Notes hydration and unnecessary finance summaries; pass query/limit into SQL and return only needed preview fields. Keep a separate complete export/management path. Extend existing repositories; a generic search index/framework is not justified without measurements and a search-semantics decision.
4. **Regression proof:** Migrated SQLite fixtures at 1k/10k+ records: assert SQL LIMIT, projected fields, literal wildcard semantics, deterministic ordering ending in id, bounded result/statement counts, no attachment hydration for simple previews, and query plans. Reconcile transfer/split/currency fields against baseline. Measure whole-modal SQL and native typing/scrolling, not just the eight-transaction path.
5. **Resolution (FIXED — December 1, 2026):**
   - Extracted shared `escapeSqlLikeTerm` into [sql-like.ts](../../src/utils/sql-like.ts) (reused by `search-transactions.service.ts`) so every search domain uses literal `LIKE ... ESCAPE '\'` matching.
   - Added focused, bounded, read-only public search services (projected preview fields, deterministic `ORDER BY ... id ASC`, SQL `LIMIT 8`, zero attachment/balance/spending/progress/burn-rate/usage-count side queries) across all owning modules and exported them via each module's `index.ts`:
     - `searchNotes` (`@/modules/notes`, SQL `substr(content, 1, 80)` preview, zero `note_attachments` queries)
     - `searchAccounts` & `searchPockets` (`@/modules/accounts`, zero ledger balance scans)
     - `searchCategories` (`@/modules/categories`)
     - `searchBudgets` (`@/modules/budgets`, single join with `categories`, zero duplicate `useCategories` or spending batch scans)
     - `searchGoals` (`@/modules/goals`, zero `goal_accounts`/`goal_pockets` or progress scans)
     - `searchSubscriptions` (`@/modules/subscriptions`, archived parity preserved, zero burn-rate or payment queries)
     - `searchScheduledTransactions` (`@/modules/scheduled-transactions`, archived parity preserved, strictly read-only)
     - `searchLabels` (`@/modules/labels`, active-only parity preserved, zero `transaction_labels` usage subqueries)
   - Refactored [useGeneralSearch](../../src/modules/search/hooks/use-general-search.ts) to remove all 8 mounted management hooks and execute the 10 bounded public search services inside a single 150ms-debounced, after-paint, cancellable pass with per-domain `try / catch` isolation and targeted `retry()` (`GSQE-F02`/`Q-GSQE01` preserved). Full management/export paths remain unchanged.
   - Added migrated SQLite scale/parity suite [bounded-search-sql.test.cjs](../../src/modules/search/__tests__/bounded-search-sql.test.cjs) (1,500+ 2KB notes + mixed records: asserts 1 SQL statement per domain, 10 statements total across all 10 domains, `LIMIT 8`, `<=80`-char note snippet, zero attachment/ledger side queries, archived parity, and literal `%`/`_`/`\` escaping). Validated 25/25 passing across `bounded-search-sql`, `search-error-recovery`, `search`, and `search-transactions`, all `useGeneralSearch` tests in `search-loading.test.cjs` passing, and `npx tsc --noEmit` exit 0. Release notes skipped per user instruction; native 1k/10k typing/scrolling profiling remains part of final device sign-off.

### GSQE-F04 — P2 [FIXED]: pending transitions survive Close

1. **Actual problem:** Actual callbacks: Chat→Edit schedules a form; Close sets `isQuickEntryOpen=false`; firing the old timer sets it true again. Reproduced on the Android-delay path in the host harness. Native user reachability/timing still needs a device scenario.
2. **Cause/path:** [Transition timers](../../src/modules/gestures/components/global-quick-entry-host.tsx:377) and [return timer](../../src/modules/gestures/components/global-quick-entry-host.tsx:417) capture state setters without a cancel handle/session token. [closeQuickEntry](../../src/modules/gestures/components/global-quick-entry-host.tsx:66) resets flags but cannot invalidate them. Search navigation and Settings Test also use untracked timers.
3. **Smallest reasonable fix:** Keep transition timer handles locally; cancel/invalidate on close, replacement entry mode and unmount. Guard completion by the current session. Preserve required native dismissal sequencing; use presentation completion where available. Do not rewrite navigation or introduce a global timer manager.
4. **Regression proof:** Chat→form and form→Chat interrupted by Close, a new manual session, lock/background, unmount and database replacement; advance all timers and assert no reopen, wrong prefill or stale callback. Repeat iOS/Android timing and Search selection cancellation on device.
5. **Resolution (FIXED — December 1, 2026):**
   - Added local `transitionTimerRef` + monotonic `sessionTokenRef` (`cancelPendingTransition` / `scheduleTransition`) in [QuickEntryProvider](../../src/modules/gestures/components/global-quick-entry-host.tsx), cancelling and invalidating pending Chat↔Form timers on `closeQuickEntry`, `openChatWithKai`, `openManualEntry`, Chat `onClose`, App Lock (`isLocked`), and provider unmount, while also clearing `onChatEditSaved` and guarding async save/update callbacks against stale sessions.
   - Tracked and cancelled the 50ms Search navigation timer in the outer [GeneralSearchModal](../../src/modules/search/components/general-search-modal.tsx) (cancelling on manual close, reopen, or unmount) and added a `hasSelectedRef` double-tap guard inside `GeneralSearchModalContent`.
   - Tracked and cancelled the 200ms Test handoff timer in [GesturesSettingsModal](../../src/modules/gestures/components/gestures-settings-modal.tsx) on rapid double-tap, manual close, reopen, and unmount.
   - Added durable component lifecycle regression suite [quick-entry-lifecycle.test.cjs](../../src/modules/gestures/__tests__/quick-entry-lifecycle.test.cjs) (5 tests covering Android/iOS Chat→Form & Form→Chat interruptions by close/manual/lock/unmount, stale async save callback guard, Search navigation timer cancellation, and Gesture Settings Test timer cancellation). Validated 29/29 passing across `gestures` and `search` suites and `npx tsc --noEmit` exit 0. Release notes skipped per user instruction; iOS/Android native transition timing verification remains part of final device sign-off.

### GSQE-F05 — P2 [FIXED]: Search is absent from shake suppression

1. **Actual problem:** With manual/chat shake enabled, Search open and no other registered modal, the shake guard remains eligible. Whether another native modal appears above Search, is rejected or affects lock ordering requires native validation; no exploit or device overlap is claimed.
2. **Cause/path:** [GeneralSearchModal](../../src/modules/search/components/general-search-modal.tsx:149) does not call `useRegisterActiveModal`; [Quick Entry sensor guard](../../src/modules/gestures/components/global-quick-entry-host.tsx:84) only reads Quick Entry/lock/active-modal state. Unlike Search, TransactionFormModal and Chat register themselves. Gesture settings also lacks registration.
3. **Smallest reasonable fix:** Register Search and relevant gesture-settings visibility with the existing modal registry, keeping outer visibility guards. Assess explicit Settings Test as an intentional handoff rather than suppressing it accidentally. No new context or registry is necessary.
4. **Regression proof:** Mount actual visibility wrappers and registry; assert shake subscription disabled during Search/settings/other modals and restored after close. Test lock/background, two rapid peaks and first-tap keyboard dismissal on both platforms.
5. **Resolution (FIXED — December 1, 2026):**
   - Registered [GeneralSearchModal](../../src/modules/search/components/general-search-modal.tsx) with `useRegisterActiveModal(isSearchOpen)` in its outer visibility wrapper (preserving the closed early-return guard so `useGeneralSearch` never mounts while closed).
   - Registered [GesturesSettingsModal](../../src/modules/gestures/components/gestures-settings-modal.tsx) with `useRegisterActiveModal(visible)` while keeping `testTimerRef` in the mounted modal shell so physical shakes are suppressed while open, yet tapping **Test Shake Gesture** calls `onClose()` (releasing the registration immediately) and still completes the intentional 200ms Quick Entry handoff.
   - Reset `lastCoordsRef` and `peakCountRef` inside `stopListening()` in [useShakeGesture](../../src/modules/gestures/hooks/use-shake-gesture.ts) so re-enabling after modal dismissal or backgrounding cannot compute a stale delta peak against pre-modal orientation.
   - Added durable integration regression suite [shake-suppression.test.cjs](../../src/modules/gestures/__tests__/shake-suppression.test.cjs) wiring the real modal registry, `useShakeGesture`, `QuickEntryProvider`, `GeneralSearchModal`, and `GesturesSettingsModal` (3/3 passing; 32/32 passing across `gestures` and `search` suites; `npx tsc --noEmit` exit 0). Release notes skipped per user instruction; native physical-device shake, lock/background, and first-tap keyboard dismissal verification remains part of final device sign-off.

### GSQE-F06 — P2 [FIXED]: opening Chat performs synchronous duplicate preset loads

1. **Actual problem:** Actual preset hook executes one preference read and two active plus two archived repository calls before any deferred paint. Quick Entry mounts that hook for Chat even while the manual form is absent. Hook probe reproduces repository call counts; aggregate native SQL/time remains unmeasured.
2. **Cause/path:** [Active subtree](../../src/modules/gestures/components/global-quick-entry-host.tsx:200) unconditionally calls presets. [useTransactionPresets](../../src/modules/transactions/hooks/use-transaction-presets.ts:38) reads synchronous kv-store during initial state creation, refreshes in both mount and focus effects, and always reads Trash/archive presets. No cancellable deferred load is used.
3. **Smallest reasonable fix:** Pass the existing skipQuery option when presets are unnecessary; defer/cancel needed reads and use one load owner. Load archived presets only when their manager opens. Keep the form shell/skeleton visible while pending; avoid a new provider/cache unless measured shared demand requires it.
4. **Regression proof:** Chat-only opening causes zero preset catalog reads; form opening performs one active read after paint; archived view requests its own read. Rapid close/focus/sort/reopen cancels stale work. Run preset create/edit/archive/restore/reorder/delete and transaction form suites.
5. **Resolution (FIXED — December 1, 2026):**
   - Passed `{ skipQuery: !isFormOpen }` to `useTransactionPresets` inside `QuickEntryActiveModals` in [global-quick-entry-host.tsx](../../src/modules/gestures/components/global-quick-entry-host.tsx) so Chat-only sessions execute zero preset preference or repository reads.
   - Refactored [useTransactionPresets](../../src/modules/transactions/hooks/use-transaction-presets.ts) to remove the duplicate `useEffect` (leaving `useFocusEffect` as the single load owner), defer sort-preference hydration off the render path, wrap active and archived reads in cancellable `runDeferredSyncQuery` calls with monotonic request tokens, and load archived presets lazily via `loadArchivedPresets()` / `archivedLoading` (resetting lazy archive state when `skipQuery` returns to `true`).
   - Wired `archivedLoading` / `onLoadArchived` through [QuickPresetsModal](../../src/modules/transactions/components/quick-presets-modal.tsx), [TransactionFormModal](../../src/modules/transactions/components/transaction-form-modal.tsx), [global-quick-entry-host.tsx](../../src/modules/gestures/components/global-quick-entry-host.tsx), [dashboard-screen.tsx](../../src/modules/dashboard/screens/dashboard-screen.tsx), [calendar-screen.tsx](../../src/modules/calendar/screens/calendar-screen.tsx), and [transactions-screen.tsx](../../src/modules/transactions/screens/transactions-screen.tsx) so `QuickPresetsModal` requests archived presets only when mounted (`visible === true`), preserving the `Show archived (N)` badge and 0-active/1+-archived empty state.
   - Added durable lifecycle regression suite [preset-loading-lifecycle.test.cjs](../../src/modules/transactions/__tests__/preset-loading-lifecycle.test.cjs) (3/3 passing; 31/31 passing across `preset-loading-lifecycle`, `quick-presets`, `form-integrity`, and `gestures` suites; `npx tsc --noEmit` exit 0). Release notes skipped per user instruction; native frame-timing profiling remains part of final device sign-off.

### GSQE-F07 — P2 [FIXED]: visually identical results hide useful descriptions

1. **Actual problem:** Two transactions named “Coffee” yield the same visible title and badge despite differing date, amount or note. Search computes this distinguishing description but renders it only in the accessibility label. Source confirms the omission; native selection usability remains untested.
2. **Cause/path:** [renderItem](../../src/modules/search/components/general-search-modal.tsx:210) displays only `item.title`, badge and chevron. This also hides parent-account names for same-named pockets and content previews for notes. Reopening records one by one is the only visual disambiguation path.
3. **Smallest reasonable fix:** Show a concise, readable secondary description with reflow and a full-value/detail path. Apply the agreed privacy policy to both displayed and spoken amounts (Q-GSQE02). Keep virtualization and stable row callbacks; no extra query is needed for existing description fields.
4. **Regression proof:** Same-name transactions/accounts/pockets/notes with different metadata, privacy on/off, en/fil/es, narrow widths and large text. Assert correct route IDs and masked screen-reader output; collect native row screenshots and interaction results.
5. **Resolution (FIXED — December 1, 2026):**
   - Resolved `Q-GSQE02`: wired `usePrivacyMode()` and `formatPrivacyAmount()` into [useGeneralSearch](../../src/modules/search/hooks/use-general-search.ts) and added `accessibilityDescription?: string` on [SearchResultItem](../../src/modules/search/types/search.types.ts). When Privacy Mode is ON, monetary amounts across Transactions, Subscriptions, Budgets, Goals, and Schedules render as `••••••` visually and speak localized `search.hiddenAmount` (`"Hidden amount"` / `"Nakatagong halaga"` / `"Monto oculto"`, added across `en.ts`, `fil.ts`, `es.ts`), while note previews and transaction/schedule notes are omitted from both visible text (including title fallbacks) and `accessibilityLabel`.
   - Extracted a `React.memo`-wrapped `SearchResultRow` component in [general-search-modal.tsx](../../src/modules/search/components/general-search-modal.tsx) with stable press callbacks, `rowContent` (`minWidth: 0`), wrapping `titleRow`, and a 2-line secondary `item.description` line (skipping redundant descriptions that duplicate `item.badge`, such as Labels).
   - Added durable presentation & privacy regression suite [search-disambiguation-privacy.test.cjs](../../src/modules/search/__tests__/search-disambiguation-privacy.test.cjs) (3/3 passing; 32/32 passing across `search` and `gestures` suites; `npx tsc --noEmit` exit 0). Release notes skipped per user instruction; native narrow-width, large-text, and TalkBack/VoiceOver visual verification remains part of §7 device sign-off.

### GSQE-F08 — P2 [FIXED]: alternate-entry copy is not fully localized

1. **Actual problem:** Global Search uses device-default dates and English dynamic fallbacks; scheduled descriptions expose raw recurrence enums. Global Manual Entry still displays/speaks English “Save Record”/“Saving...” in Filipino and Spanish. Catalog translation tests do not cover these paths.
2. **Cause/path:** [Search date formatting](../../src/modules/search/hooks/use-general-search.ts:237) passes `undefined` locale; fallback titles include Transaction/Note/Scheduled Transaction; schedule description interpolates `s.frequency`. [Shared form save action](../../src/modules/transactions/components/transaction-form-modal.tsx:3323) hardcodes its visible/accessibility copy. This is a shared Transactions-owned gap, not a request to rewrite the form.
3. **Smallest reasonable fix:** Use current app locale and existing localized recurrence/fallback helpers; add only missing keys in en/fil/es. Localize the shared save action at its owner, checking all callers. Keep formatting pure; no new locale provider or SQL is necessary.
4. **Regression proof:** App language independent of device language, blank names/content, weekly/monthly schedules, pending save and validation failures; compare keys/placeholders and rendered/spoken copy in all three languages. Retest every shared form caller.
5. **Resolution (FIXED — December 1, 2026):**
   - Added pure BCP-47 locale resolution (`resolveSearchDateLocale`) and schedule recurrence formatting (`formatSearchScheduleFrequency` reusing `scheduledTransactions.recurrence.*` for `once`, `daily`, `weekly`, `monthly`, `yearly`, and `intervalCount > 1` intervals) in [useGeneralSearch](../../src/modules/search/hooks/use-general-search.ts), projecting `intervalCount` in [findSearchScheduledTransactionRows](../../src/modules/scheduled-transactions/repositories/scheduled-transactions.repository.ts) (zero extra queries).
   - Replaced hardcoded English fallbacks (`"Transaction"`, `"Note"`, `"Scheduled Transaction"`) with localized `search.fallbackTransaction`, `search.fallbackNote`, and `search.fallbackSchedule` across `en.ts`, `fil.ts`, and `es.ts`, and passed the resolved app locale to `toLocaleDateString` for transaction and subscription dates.
   - Localized the shared footer actions (`Cancel`, `Save Record`, `Saving...` — both visible text and `accessibilityLabel`) at their owner in [TransactionFormModal](../../src/modules/transactions/components/transaction-form-modal.tsx) using `common.cancel`, `transactions.saveRecord`, and `transactions.savingRecord` across `en.ts`, `fil.ts`, and `es.ts`.
   - Added durable localization regression suite [search-localization.test.cjs](../../src/modules/search/__tests__/search-localization.test.cjs) (2/2 passing across EN/FIL/ES; 43/43 passing across `search`, `form-integrity`, and `gestures` suites; `npx tsc --noEmit` exit 0). Release notes skipped per user instruction; native visual verification in EN/FIL/ES remains part of §7 device sign-off.

### GSQE-F09 — P2 [FIXED — code remediated; native §7 screenshots pending]: containment and action targets

1. **Actual problem:** Competing title/badge/chevron and fixed-height input/header layouts have no demonstrated narrow/large-text acceptance. Search Cancel has no explicit 44px minimum or hitSlop; gesture close is a 20px icon plus 6px padding per side (32px nominal). These are source risks/target deficiencies, not native-reproduced collisions.
2. **Cause/path:** [Search styles](../../src/modules/search/components/general-search-modal.tsx:422): 44px input, non-wrapping header/title row, rowContent without explicit minWidth and badge without width/reflow policy. [Gesture settings](../../src/modules/gestures/components/gestures-settings-modal.tsx:300): non-shrinking headerLeft beside close control, overflowing content concealed by sheet overflow. Icon trigger/clear already have hitSlop; do not conflate them with Cancel/gesture close.
3. **Smallest reasonable fix:** First reproduce the matrix in §7. Use local flex bounds/wrapping/min-height and at least 44×44 effective targets where deficient. Essential amounts/errors/actions need a readable full-value path; shrinking/clipping alone is not acceptance. No per-keystroke text measurement or global font changes.
4. **Regression proof:** Native before/after screenshots on identical settings for each affected surface; keyboard/back/close/save tests; screen-reader focus and minimum non-overlapping targets. Keep evidence within this report. Source-only style assertions cannot close the finding.
5. **Resolution (FIXED — December 1, 2026; native §7 screenshots pending):**
   - Updated [GeneralSearchModal](../../src/modules/search/components/general-search-modal.tsx): replaced fixed `height: 44` on `searchInput` with expandable `minHeight: 44`, `minWidth: 0`, `paddingVertical: 8`; grouped icon + input + Clear inside `searchInputGroup` (`flex: 1, minWidth: 160`) inside a wrapping `searchBarContainer` (`flexWrap: "wrap"`); raised `cancelButton` to `minHeight: 44, minWidth: 44` + `hitSlop`; bounded `badgeChip` with `maxWidth: "100%", flexShrink: 1` (alongside `rowContent: { minWidth: 0 }` and wrapping `titleRow` from `GSQE-F07`).
   - Updated [GesturesSettingsModal](../../src/modules/gestures/components/gestures-settings-modal.tsx): made `headerLeft` shrinkable (`flex: 1, minWidth: 0`) and `title` wrappable (`flex: 1, flexShrink: 1`); raised `closeButton` to `minWidth: 44, minHeight: 44, flexShrink: 0` + `hitSlop` and added `Keyboard.dismiss()` in `handleClose`; bounded `optionTextContainer` (`minWidth: 0`), `optionIconContainer`/`radioCircle` (`flexShrink: 0`), and `testButton` (`minHeight: 44`, horizontal padding, `flexShrink: 1` text).
   - Added host layout/target regression suite [search-layout-targets.test.cjs](../../src/modules/search/__tests__/search-layout-targets.test.cjs) (2/2 passing; 39/39 passing across `search` and `gestures` suites; `npx tsc --noEmit` exit 0). Release notes skipped per user instruction; native before/after screenshots at 320/360/390px and 100%–200% font scale in EN/FIL/ES remain required to close §7 visual sign-off.

## 6. Runtime performance assessment — 60–120fps

This report changes no runtime behavior. The target remains 8.3–16.6ms per frame. Synchronous work postponed until after paint can still block subsequent typing, gestures or scrolling.

| Surface | Query/complexity assessment | Evidence and remaining work |
| --- | --- | --- |
| Closed modals | Zero heavy-domain hook calls in closed Quick Entry probe; Search early returns before content hook. Lightweight settings/security subscriptions remain. | Do not equate mocked hook counts with a measured whole-app startup SQL budget. |
| Open-empty Search | Domain hooks skip their domain reads; no transaction SQL queued. | Existing gating tests pass except the unrelated stale Goals harness expectation. Nested preferences/caches are not fully instrumented. |
| First nonempty query | One transaction SQL plus eight domain hooks, including nested Categories in Budgets and balance reads in Goals. Whole-modal synchronous count **not measured**; it is data-dependent. | Accounts mount/focus refresh scheduling coalesces through cancellation; do not count every scheduled attempt as an executed query. Duplicate Categories instances can still load independently. |
| Transaction search | At most eight returned rows, one statement. Leading-wildcard search can scan O(L) ledger candidates; correlated transfer/split work adds indexed lookups/entry scans. | Plan uses `transactions_active_feed_index` and related ID indexes. Two scalar category subqueries report `USE TEMP B-TREE FOR ORDER BY`; outer feed scan has no such sort in the recorded plan. No-match 10k probe: 17.95ms host-only. |
| Notes | Unbounded bodies and attachments; 1 base query + ceil(N/500) hydration statements for N notes, with empty fast-exit. | N=10,000: 21 statements, 147.89ms; note-only section contains 10,000 items. Bounding results after hydration would not fix this. |
| Other catalogs | Accounts/pockets require ledger aggregates; Budgets computes statuses; Goals computes linked funds and summary; Subscriptions computes burn rate despite Search needing identity/preview data. | Constant statement counts can still process O(L) rows. Exact total/peak retained bytes remain unmeasured; use focused read services (F03). |
| Subsequent input | Transaction SQL is debounced; domain collections generally persist once skipQuery becomes false. JS matching/formatting scales with all loaded text each settled query/snapshot update. | No claim that every keypress reloads every domain. Section building may happen while hidden by loading. 10k-note hook probe took roughly 7–9ms including harness scheduling, not native layout. |
| Quick Entry open | Mutation-only Transactions avoids full-ledger hydration; account/category reads defer. Presets perform one sync preference read and four synchronous repository calls on initial mount/focus. | F06 breaks first-presentation discipline; Chat also pays this cost. Total modal/form SQL count is unmeasured. |
| Re-renders | Search/entry provider values are memoized but combine state and dispatch. Opening/closing can update every useSearch/useQuickEntry consumer; no high-frequency input is stored in those providers. | No root usePathname subscription in these features. SectionList batches 12 initial/10 subsequent rows, but row JSX is not separately memoized and has inline press closures. Profile before adding context/row abstractions. |
| Sensor/resume | Sensor uses refs and O(1) vector math at 20Hz, removes listener on background/unmount, disabled on web. Async availability/resume race and rejected haptic promises need device/failure probes. | No per-sample React state update; sensor power/frame timing not measured. F05 addresses modal visibility ownership. |

Plan changes must be justified by production-shaped fixtures. Any index requires a descriptively named migration and plan/parity regressions. Do not add FTS or caches speculatively. Deferred/cancelled reads, live-query input, native-driven PageLoadingState, bounded query projections and stable row rendering remain the smallest direction for 60–120fps compliance.

**Not executed:** release APK build/device launch, RN DevTools Highlight updates/Profiler, whole-modal SQL trace, memory peak, cold/warm navigation, native scrolling/keyboard/frame timing, or 1k/10k release-device stress. Host timings cannot certify the performance standard.

## 7. Unified layout, localization, privacy and accessibility matrix

**Evidence status:** GSQE-F09 is **source risk / needs native validation**. No device/OS, logical widths, font/display scale or screenshots were collected. No native collision, keyboard success or screen-reader sign-off is claimed.

Use the same fixtures in English, Filipino and Spanish at **320/360/390 logical-pixel portrait widths**, the smallest supported phone, landscape and tablet/split-window where supported; font scales **100%, approximately 130%, 150%, 200%** and larger display size. Record actual content width/insets and settings rather than assuming emulator presets.

| Surface / findings | Valid fixture and state | Expected behavior / required evidence |
| --- | --- | --- |
| Search header / F09 | Long translated Cancel/placeholder, populated input with Clear, keyboard open/closed, landscape and narrow width. | Input, Clear and Cancel stay separate/reachable; full input editable; 44×44 effective controls, readable text, first-tap dismissal and hardware back. |
| Result rows / F07/F09 | Same-name transactions; longest allowed account/pocket/category/goal/subscription/note names; unbroken text, emoji/accents and permitted line breaks. Long badge plus title/description and chevron. | Titles/metadata do not cross badges or controls; row height grows; visible disambiguation and a full-name/detail path. Screenshot whole row and neighbors. |
| Amount/date descriptions / F01/F07/F08 | Zero/negative/refund/large valid `999,999,999.99`, long currency formatting, JPY/PHP/BHD, privacy masks, long app-locale dates. | No omitted essential digits or wrong sign/exponent; readable complete-value path; visual and spoken privacy behavior agree with Q-GSQE02. |
| Loading/empty/error / F02 | All-domains pending, transaction failure, one-domain failure, retry, rapid query changes/clear. | Interactive shell on frame 1; native-driven skeleton; error distinct from no matches; localized reachable retry and no stale-results flash. |
| Manual entry/shared form / F01/F08/F09 | Expense refund, income reversal, FX transfer/fee/split, long selected account/pocket/category/labels, validation/error/dirty/pending, keyboard shown. | Save/Close/Back remain reachable; values retained on failure; no double save; layout grows/reflows without clipping or unreadable shrinking. Include nested picker/warning/preset states. |
| Chat↔form / F04/F05 | Edit saved result then close/switch/background/lock during transition; Search open plus shake; Settings Test. | One native presentation at a time, correct focus return, no stale reopening or wrong callback/prefill. Record exact timing/OS. |
| Gesture settings / F05/F09 | Long localized header/options, selected/disabled radio state, nested disabled notice, Test and Close at large text. | Header leaves close target visible; sheet scroll reaches Test; no concealed text/actions; modal registry suppresses unintended shakes. |
| Accessibility/privacy | TalkBack/VoiceOver result reading order, title+description, masked amounts, loading/errors, keyboard and modal focus restoration. | No sensitive hidden accessibility text under agreed policy; accessible names reflect localized displayed state; non-overlapping controls and sensible focus return. |

For every issue, append native device/OS, exact steps/data/language, width/insets, font/display scale, state, expected vs actual, full-surface screenshot, and regression outcome here. Use GSQE finding IDs; do not create a separate text-layout file. Truncating secondary names is acceptable only with an accessible full-name/detail route; hiding essential amounts, errors or actions is not.

## 8. Product decisions, boundaries and required follow-up

| ID | Decision/question | Current disposition |
| --- | --- | --- |
| Q-GSQE01 | If one domain read fails, show remaining successful results with a retry banner, or block the entire query? | **Resolved (Show remaining results + Retry banner):** Implemented in `GSQE-F02`. Partial failures keep healthy results accessible beneath a localized warning banner naming unavailable sections with a targeted Retry control; total failures render a dedicated error + Retry view instead of "No matching results". |
| Q-GSQE02 | Does explicitly opening Search allow spoken/visible amounts and note previews in privacy mode? | **Resolved (Mask amounts & hide note previews):** Implemented in `GSQE-F07`. When Privacy Mode is ON, monetary amounts across Transactions, Subscriptions, Budgets, Goals, and Schedules display `••••••` visually and speak localized `search.hiddenAmount` in `accessibilityLabel`, and note snippets/transaction notes are hidden from both visual text and `accessibilityLabel`. |
| Q-GSQE03 | Desired bounded result count per domain and how users reach more matches? | **Resolved (Uniform `LIMIT 8` per domain):** Accepted. `GSQE-F03` bounded all 10 domain search queries to SQL `LIMIT 8`. Global Search serves as a quick jump bar; users reach full filtered lists via existing screen shortcuts and result routes. |
| Q-GSQE04 | Which archived/inactive records are discoverable, and how should unavailable/stale IDs be explained? | **Resolved (Preserve per-domain archive parity):** Accepted. Subscriptions and Scheduled Transactions include archived records (matching their owning screens' archived filters), while active-only domains exclude archived/deleted rows. Destination screens' existing missing-ID guards remain authoritative; route handoffs will be confirmed during §7 device checks. |
| Q-GSQE05 | Should saved Chat results always reload their authoritative record before editing, including FX, fees, splits and receipts? | **Resolved (Yes):** Implemented in `GSQE-F01` via public `getTransactionById(id, { includeBalances: false })`, preserving sign, FX, splits, labels, attachments, and transfer/fee metadata while also carrying `signedAmountMinorUnits` on the Chat card. |

Additional source risks awaiting focused validation: a transaction snapshot is refreshed by query changes, not by a transaction-mutation subscription; other domain hooks may refresh while the same Search term's transaction rows stay stale. Search can hand off into previously filtered destination screens; missing/deleted IDs and each action target need native route tests. Chat error feedback, successful-write versus post-save callback failure, stale completion after replacement, and app-lock/native-modal order are not proven by the existing parser/security suites.

Preserve useful complexity: literal SQL escaping, canonical transfer/split search, source-tagged single mutation ownership, mutation-only hook gating, after-paint scheduling/cancellation, submitting ref, dirty/pending form guards, provider memoization and the existing modal registry. Scope fixes to owning callbacks/hooks/components. No whole-form rewrite, new global provider, generic search engine, stored running balance or app-wide architecture migration is necessary.

## 9. Remediation sequence and sign-off record

1. Add a durable saved-record round-trip regression and fix GSQE-F01 at the Chat/host contract; verify all shared callers and financial consumers.
2. Fix Search errors/retry and stale-result ownership; review Q-GSQE01/02 before exposing descriptions. Add actual callback/session tests for F04/F05.
3. Repair GSQE-V01's obsolete test harness, preserving production scheduling. Gate/defer/lazily load presets (F06); bound the measured domain reads (F03) through public owner services and SQL parity/plan tests.
4. Address visible disambiguation/localization (F07/F08) and reproduce/fix layout/targets (F09) with native evidence in §7.
5. Run affected Search, gestures, Chat, Transactions/forms/presets, Accounts/Categories, Budgets/Goals, scheduling/subscriptions, replacement and security tests; `npx tsc --noEmit`; verify the final release candidate on device.

For each production change, repeat the four-question gate with a durable failing regression, keep the diff surgical, add en/fil/es release notes and ask whether to retain v1.8.0 or bump the appropriate semantic version/versionCode. This documentation-only audit does not trigger a release or version decision.

- [x] Review all existing audit files/checklist and select the next documented priority.
- [x] Record commit, initial tree, contracts, entry points, cross-feature ownership and relevant data relationships.
- [x] Execute focused/related suites, independent money/SQL plan fixtures, actual hook/callback probes and typecheck.
- [x] Distinguish financial draft defect, host reproduction, source-confirmed paths, test-harness failure and native risks.
- [x] State synchronous query bounds/counts, complexity, cancellation, rendering and 60–120fps limitations.
- [x] Include all text-layout, localization, privacy, keyboard and accessibility checks in this report.
- [x] Review findings and settle Q-GSQE01–Q-GSQE05.
- [x] Add durable regressions, remediate findings and return the focused suite to green.
- [ ] Execute actual alternate-host financial write/round-trip and cross-screen refresh/replacement matrix.
- [ ] Collect native en/fil/es, narrow/large-text, keyboard/privacy/accessibility screenshots and interaction evidence.
- [ ] Measure release-device startup/open/typing/scrolling/resume/memory against the frame budget.
- [ ] Validate the final candidate and approve feature/release sign-off.

**Decision:** **READY FOR CODE SIGN-OFF (Physical Device Verification Pending for Final Feature/Release Sign-Off).** All nine prioritized findings (`GSQE-F01`–`GSQE-F09`), the test harness fix (`GSQE-V01`), and all five policy decisions (`Q-GSQE01`–`Q-GSQE05`) are resolved and verified across **147/147 passing tests** and `npx tsc --noEmit` (exit 0). Final feature/release sign-off requires physical-device execution of §7 visual/accessibility checks, native modal/shake/App Lock verification, and release-APK 60–120fps profiling.

## Appendix A. Reproducible audit-only host probes

Save the script below outside the repository as `%TEMP%/finance-search-quick-entry-audit-v180.cjs`. From the repository root, run each command separately and inspect its exit code/output:

```powershell
node --disable-warning=ExperimentalWarning "$env:TEMP/finance-search-quick-entry-audit-v180.cjs" search
node --disable-warning=ExperimentalWarning "$env:TEMP/finance-search-quick-entry-audit-v180.cjs" quick
node --disable-warning=ExperimentalWarning "$env:TEMP/finance-search-quick-entry-audit-v180.cjs" sql
```

The Search/SQL modes compile existing test bootstraps under their original paths, then run actual production hook/repository code with controlled dependencies. SQL opens only migrated in-memory databases. Quick mode transpiles the actual host and extracts the actual Chat edit callback; React/JSX, timers, native UI and writes are mocked. Assertions preserve observed failures: exit 0 proves the stated observation, not that the defective feature passes. The script uses source markers from the reviewed commit and is not a permanent regression suite. Timings are one host run including adapter overhead, not benchmarks or native frame measurements.

<!-- GLOBAL_SEARCH_QUICK_ENTRY_AUDIT_PROBE -->

```javascript
const fs = require('node:fs'), path = require('node:path'), Module = require('node:module');
const assert = require('node:assert/strict');
const root = process.cwd(), mode = process.argv[2] || 'search';
if (mode === 'search') {
  const filename = path.join(root, 'src/modules/search/__tests__/search-loading.test.cjs');
  let source = fs.readFileSync(filename, 'utf8').split('test("P3-04: empty/closed')[0];
  source = source.replace('calls.push({ query, limit });', 'if (query === "explode") throw Error("injected SQL failure"); calls.push({ query, limit });');
  source += String.raw`
(async () => {
 const h = searchHarness(); h.state.error = 'injected domain failure';
 h.render('match'); h.advance(150); const result = await h.paint();
 assert.equal(result.loading, false); assert.equal('error' in result, false); assert.equal('refresh' in result, false);
 console.log('DOMAIN_ERROR_OMITTED', JSON.stringify({loading:result.loading,errorExposed:'error' in result,retryExposed:'refresh' in result})); h.unmount();
 const failing = searchHarness(); failing.render('explode'); failing.advance(150);
 let thrown; try { await failing.paint(); } catch(e) { thrown=e.message; }
 assert.equal(thrown,'injected SQL failure');
 const stuck=failing.render(); assert.equal(stuck.loading,true); assert.equal(failing.timers,0); assert.equal(failing.pending,0);
 console.log('TRANSACTION_ERROR_ESCAPES',JSON.stringify({thrown,loading:stuck.loading,timers:failing.timers,pending:failing.pending})); failing.unmount();
 const many=searchHarness(); many.state.notes=Array.from({length:10000},(_,i)=>({id:String(i),title:'Match note',content:'Match body'}));
 many.render('match');many.advance(150);const start=performance.now();const full=await many.paint();
 assert.equal(full.sections.find(s=>s.category==='note').data.length,10000);
 console.log('UNBOUNDED_NOTE_RESULTS',JSON.stringify({rows:10000,ms:performance.now()-start}));many.unmount();
 const presetCalls=[];const presetSource=fs.readFileSync(path.resolve(__dirname,'../../transactions/hooks/use-transaction-presets.ts'),'utf8');const presetImports={};
 for(const m of presetSource.matchAll(/from +"([^"]+)"/g)){const n=m[1];if(n==='react'||n==='expo-router')continue;presetImports[n]=new Proxy({},{get:(_,key)=>(...args)=>{presetCalls.push(String(key));return key==='readPresetSortPreference'?'sort_order':[];}});}
 const ph=createHarness('../../transactions/hooks/use-transaction-presets.ts',presetImports);ph.render(e=>e.useTransactionPresets());
 assert.equal(presetCalls.filter(n=>n==='listActiveTransactionPresets').length,2);assert.equal(presetCalls.filter(n=>n==='listArchivedTransactionPresets').length,2);
 console.log('PRESETS_BEFORE_PAINT',JSON.stringify({calls:presetCalls,deferred:ph.pending}));ph.unmount();
})().catch(e=>{console.error(e);process.exitCode=1;});
`;
  const compiled = new Module(filename,module);compiled.filename=filename;compiled.paths=Module._nodeModulePaths(path.dirname(filename));compiled._compile(source,filename);
} else if (mode === 'quick') {
  const vm = require('node:vm'), ts = require(path.join(root,'node_modules/typescript'));
  let state=[],cursor=0,timers=[],shake;
  const react={useState(initial){const i=cursor++;if(!(i in state))state[i]=initial;return[state[i],v=>state[i]=typeof v==='function'?v(state[i]):v];},useRef(v){const i=cursor++;return state[i]??(state[i]={current:v});},useMemo:fn=>fn(),useCallback:fn=>fn};
  const jsx=(type,props)=>({type,props});
  const accounts=[{id:'cash',name:'Cash',currencyCode:'PHP'}]; let activeCalls={accounts:0,categories:0,presets:0,transactions:0};
  const imports={
   react:{...react,default:react},'react/jsx-runtime':{jsx,jsxs:jsx,Fragment:'Fragment'},
   'react-native':{Platform:{OS:'android'}},
   '@/modules/accounts':{useAccounts:()=>{activeCalls.accounts++;return{accounts,pockets:[],loading:false,refresh(){}};}},
   '@/modules/categories':{useCategories:()=>{activeCalls.categories++;return{categories:[],loading:false,refresh(){}};}},
   '@/modules/currencies':{useCurrencyPreferences:()=>({preferences:{defaultCurrency:'PHP'}})},
   '@/modules/transactions':{TransactionFormModal:'Form',useTransactionPresets:()=>{activeCalls.presets++;return{};},useTransactions:()=>{activeCalls.transactions++;return{recordTransaction:async()=> 'saved',recordTransfer:async()=> 'group',refresh(){}};}},
   '@/modules/chat-with-kai':{ChatWithKaiModal:'Chat'},
   '@/modules/settings':{useShakeActionSetting:()=>({shakeAction:'manual_entry'})},
   '@/modules/security':{useAppLock:()=>({isLocked:false})},
   '@/hooks':{useIsAnyModalActive:()=>false},
   '../context/quick-entry-context':{QuickEntryContext:{Provider:'Provider'}},
   '../hooks/use-shake-gesture':{useShakeGesture:options=>{shake=options;}},
  };
  const filename=path.join(root,'src/modules/gestures/components/global-quick-entry-host.tsx');
  const source=fs.readFileSync(filename,'utf8').replace('function QuickEntryActiveModals(', 'export function QuickEntryActiveModals(');
  const exports={};vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,{exports,require:n=>{if(!(n in imports))throw Error(n);return imports[n];},setTimeout:fn=>{timers.push(fn);return timers.length;},console});
  const render=()=>{cursor=0;return exports.QuickEntryProvider({children:'screen'});};
  const find=(node,type)=>{if(!node||typeof node!=='object')return;if(Array.isArray(node))return node.map(n=>find(n,type)).find(Boolean);if(node.type===type)return node;return find(node.props?.children,type);};
  let tree=render();assert.deepEqual(activeCalls,{accounts:0,categories:0,presets:0,transactions:0});
  console.log('CLOSED_HOST_GATED',JSON.stringify(activeCalls));assert.equal(shake.enabled,true);
  tree.props.value.openChatWithKai();tree=render();const active=tree.props.children[1];
  const content=exports.QuickEntryActiveModals(active.props);const chat=find(content,'Chat');
  chat.props.onEditInForm({id:'saved',type:'expense'},()=>{},true);
  tree=render();tree.props.value.closeQuickEntry();tree=render();assert.equal(tree.props.value.isQuickEntryOpen,false);
  timers.splice(0).forEach(fn=>fn());tree=render();assert.equal(tree.props.value.isQuickEntryOpen,true);
  console.log('FORM_REOPENS_AFTER_CLOSE',JSON.stringify({isQuickEntryOpen:tree.props.value.isQuickEntryOpen}));
  tree.props.value.closeQuickEntry();tree=render();tree.props.value.openChatWithKai();tree=render();
  const active2=tree.props.children[1];const chat2=find(exports.QuickEntryActiveModals(active2.props),'Chat');
  chat2.props.onEditInForm({id:'saved',type:'expense'},()=>{},true);render();timers.splice(0).forEach(fn=>fn());tree=render();
  const form=find(exports.QuickEntryActiveModals(tree.props.children[1].props),'Form');
  let saved; const props={...tree.props.children[1].props,onChatEditSaved:value=>{saved=value;}};
  const captureForm=find(exports.QuickEntryActiveModals(props),'Form');
  (async()=>{await captureForm.props.onSaveTransaction({type:'expense',accountId:'cash',currencyCode:'PHP',amountMinorUnits:2000,name:'Refund'});assert.equal(saved.amountMinorUnits,2000);console.log('CHAT_CALLBACK_REFUND_MAGNITUDE',JSON.stringify(saved));
   const chatSource=fs.readFileSync(path.join(root,'src/modules/chat-with-kai/components/chat-with-kai-modal.tsx'),'utf8');const start=chatSource.indexOf('  const handleEdit = (proposal:');const end=chatSource.indexOf('\n  const ',start+10);assert.ok(start>=0&&end>start);
   let prefill;const proposal={...saved,isSaved:true,transactionId:saved.id};const editExports={};
   vm.runInNewContext(ts.transpileModule('export '+chatSource.slice(start,end).trim(),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports:editExports,messages:[{id:'message',proposal}],onClose(){},onEditInForm:item=>{prefill=item;},updateProposalData(){},markProposalSaved(){}});
   editExports.handleEdit(proposal);assert.equal(prefill.amountMinorUnits,-2000);console.log('REFUND_REEDIT_SIGN',JSON.stringify({savedMinorUnits:2000,nextDraftMinorUnits:prefill.amountMinorUnits}));
  })().catch(e=>{console.error(e);process.exitCode=1;});
  console.log('CHAT_MOUNTS_PRESETS',JSON.stringify(activeCalls));
} else if (mode === 'sql') {
  const filename=path.join(root,'src/modules/transactions/__tests__/search-transactions.test.cjs');
  let source=fs.readFileSync(filename,'utf8').split('test("searchTransactions: returns')[0];
  source=source.replace('let database;', 'let database; let auditQueries=[];');
  source=source.replaceAll('executeSync(params) {','executeSync(params) { auditQueries.push({query,params});');
  source=source.replaceAll('executeForRawResultSync(params) {','executeForRawResultSync(params) { auditQueries.push({query,params});');
  source+=String.raw`
const {sqlite:db}=setupTestDb();const now=new Date(2026,11,1).getTime();
db.prepare("INSERT INTO account_types(id,name,account_group,sort_order,icon_key,is_system,created_at,updated_at) VALUES ('type','Cash','asset',0,'wallet',1,?,?)").run(now,now);
db.prepare("INSERT INTO accounts(id,name,account_type_id,currency_code,opening_balance_minor_units,opening_balance_at,pocket_enabled,created_at,updated_at) VALUES ('cash','Cash','type','PHP',100000,?,0,?,?),('bank','Bank','type','PHP',0,?,0,?,?)").run(now,now,now,now,now,now);
db.prepare("INSERT INTO categories(id,name,type,icon,is_system,created_at,updated_at) VALUES('food','Food','expense','tags',0,?,?)").run(now,now);
const insert=db.prepare('INSERT INTO transactions(id,account_id,category_id,type,currency_code,amount_minor_units,name,note,occurred_at,created_at,updated_at,transaction_group_id,deleted_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)');
for(const [id,account,type,amount,group,deleted] of [['expense','cash','expense',-10000,null,null],['refund','cash','expense',2000,null,null],['income','cash','income',50000,null,null],['reversal','cash','income',-1000,null,null],['out','cash','transfer',-30000,'group',null],['in','bank','transfer',30000,'group',null],['fee','cash','expense',-500,'group',null],['split','cash','expense',-8000,null,null],['deleted','cash','expense',-9900,null,now]]) insert.run(id,account,type==='expense'?'food':null,type,'PHP',amount,'Audit '+id,null,now,now,now,group,deleted);
db.prepare("INSERT INTO transaction_entries(id,transaction_id,category_id,amount_minor_units,created_at,updated_at) VALUES('entry','split','food',8000,?,?)").run(now,now);
auditQueries=[];const rows=searchTransactions('Audit',8,database);assert.equal(rows.length,7);assert.equal(rows.some(r=>r.id==='in'||r.id==='deleted'),false);assert.equal(rows.find(r=>r.id==='out').amountMinorUnits,30000);assert.equal(rows.find(r=>r.id==='refund').amountMinorUnits,2000);assert.equal(rows.find(r=>r.id==='reversal').amountMinorUnits,-1000);
const balances=Object.fromEntries(db.prepare('SELECT a.id,a.opening_balance_minor_units+coalesce(sum(CASE WHEN t.deleted_at IS NULL THEN t.amount_minor_units ELSE 0 END),0) balance FROM accounts a LEFT JOIN transactions t ON t.account_id=a.id GROUP BY a.id').all().map(r=>[r.id,r.balance]));assert.deepEqual(balances,{cash:102500,bank:30000});
console.log('INDEPENDENT_SEARCH_FIXTURE',JSON.stringify({ids:rows.map(r=>r.id),statements:auditQueries.length,balances}));
const noise=db.prepare("INSERT INTO transactions(id,account_id,type,currency_code,amount_minor_units,name,occurred_at,created_at,updated_at) VALUES (?,'cash','expense','PHP',-1,'Noise',?,?,?)");db.exec('BEGIN');for(let i=0;i<10000;i++)noise.run('noise'+i,now+i,now,now);db.exec('COMMIT');
auditQueries=[];const start=performance.now();assert.equal(searchTransactions('not-present',8,database).length,0);const elapsed=performance.now()-start;const q=auditQueries[0];console.log('NO_MATCH_10K',JSON.stringify({ms:elapsed,statements:auditQueries.length,plan:db.prepare('EXPLAIN QUERY PLAN '+q.query).all(...q.params)}));
const notesRepo=require('../../notes/repositories/notes.repository.ts');
const note=db.prepare("INSERT INTO notes(id,title,content,is_pinned,created_at,updated_at) VALUES (?, 'Match note', 'Match body',0,?,?)");db.exec('BEGIN');for(let i=0;i<10000;i++)note.run('note'+i,now,now);db.exec('COMMIT');auditQueries=[];const nStart=performance.now();const notes=notesRepo.listNotes({},database);assert.equal(notes.length,10000);console.log('NOTES_10K_HYDRATION',JSON.stringify({rows:notes.length,statements:auditQueries.length,ms:performance.now()-nStart}));db.close();
`;
  const compiled=new Module(filename,module);compiled.filename=filename;compiled.paths=Module._nodeModulePaths(path.dirname(filename));compiled._compile(source,filename);
} else { throw Error('Unknown mode '+mode); }

```
