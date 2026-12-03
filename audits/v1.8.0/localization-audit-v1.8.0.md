# Language / Localization audit — v1.8.0

**Date:** December 2, 2026 — Asia/Manila

**Reviewed commit:** `08d20f6bce0c4b2354ef2d288ea57334743e0bd9`

**Working tree:** Clean before investigation. This pass adds only this report.

**Stage:** **Feature audit sign-off complete (December 3, 2026).** `LOC-F01`–`LOC-F08` fixed at code level with durable regressions, `LOC-V01` resolved, `Q-LOC01`–`Q-LOC04` settled or accepted; §7 native matrix and release-build 60–120fps profiling recorded as **accepted deferrals** with **no further localization production code changes**. Store-wide release QA remains tracked outside this feature audit.

**Result:** **READY FOR FEATURE AUDIT SIGN-OFF (§7 & FPS Accepted Deferral).** All eight findings (`LOC-F01`–`LOC-F08`), harness gap (`LOC-V01`), and policy questions (`Q-LOC01`–`Q-LOC04`) are resolved or accepted at code/host level with durable regressions passing (54/54 across localization, component modals, notifications localization, and onboarding; 60/60 Settings; 30/30 Quick Sync; `npx tsc --noEmit` exit 0). Catalog structural parity passes and no stored-money change occurred. The §7 unified layout/keyboard/TalkBack–VoiceOver matrix and release-build 60–120fps profiling were **not executed** on physical hardware and are **explicitly accepted as deferred** for global release QA; this does not claim native rendering, screen-reader, or device frame-rate certification.

This documentation-only audit follows [AUDIT_CHECKLIST.md](../AUDIT_CHECKLIST.md) and [AGENTS.md](../../AGENTS.md), Sections 17–21. No production code, permanent tests, dependencies, migrations, release notes, application versions, or commits changed. The four pre-change answers below describe proposed corrections; none has been implemented or accepted by this report. Layout and accessibility checks remain in this unified document.

The exact [Expo SDK 57 reference](https://docs.expo.dev/versions/v57.0.0/), [Localization reference](https://docs.expo.dev/versions/v57.0.0/sdk/localization/), and [SQLite reference](https://docs.expo.dev/versions/v57.0.0/sdk/sqlite/) were consulted. The project declares Expo `~57.0.25`, Expo Localization `~57.0.2`, React Native `0.86.3`, and app version `1.8.0`.

## 1. Existing audit inventory and priority

Checked all **20 existing Markdown documents under `audits/`**: the checklist, 18 feature reports, and the historical layout review. The review compared scope, recorded dispositions, evidence limits, and next-feature recommendations. This is a coverage review, not a rerun or independent certification of every earlier audit. Later remediation/disposition records take precedence over retained pre-remediation prose and probe appendices.

| Existing document | Recorded status / relevance to priority |
| --- | --- |
| [Checklist](../AUDIT_CHECKLIST.md) | Requires independent fixtures, lifecycle/recovery, ownership, performance, and unified native layout evidence. |
| [Accounts](accounts-audit-v1.8.0.md) | Signed off as recorded; denomination and balance ownership remain with Accounts. |
| [Transactions](transactions-audit-v1.8.0.md) | Signed off as recorded; owns signed ledger amounts, FX snapshots, fees, and transfers. |
| [Dashboard](dashboard-audit-v1.8.0.md) | Ready as recorded; consumes localization and formatting, but is not a dedicated language-lifecycle audit. |
| [Google Drive Backup](google-drive-backup-audit-v1.8.0.md) | Signed off as recorded; transport/Quick Sync coverage does not establish local language-save recovery. |
| [Categories](categories-audit-v1.8.0.md) | Functional sign-off with native/performance follow-up recorded. |
| [Budgets](budgets-audit-v1.8.0.md) | BUD-F01–F14 resolved as recorded; owns budget money and translated month names consumed by localization helpers. |
| [Credit Cards](credit-cards-audit-v1.8.0.md) | Ready as recorded, with accepted policies and release-candidate checks. |
| [Scheduled Transactions](scheduled-transactions-audit-v1.8.0.md) | Ready with explicit scale/polish deferrals and an intentional amount-visibility policy. |
| [Calendar](calendar-audit-v1.8.0.md) | CAL-F01–F12 resolved as recorded; its historical Reports recommendation has been completed. |
| [Subscriptions](subscriptions-audit-v1.8.0.md) | SUB-F01–F09 resolved as recorded; the subsequent Reports audit already exists. |
| [Reports](reports-audit-v1.8.0.md) | REP-F01–F14/policies resolved as recorded; language switching remains a shared consumer contract. |
| [Goals](goals-audit-v1.8.0.md) | Code sign-off; native notifications/accessibility/performance remain pending. |
| [Data Import](data-import-audit-v1.8.0.md) | Code sign-off with native acceptance pending. No fresh audit needed to fill the queue. |
| [Local Backup](local-backup-audit-v1.8.0.md) | Code sign-off with native acceptance pending; replacement/remount behavior matters to queued language writes. |
| [Global Search / Quick Entry](global-search-quick-entry-audit-v1.8.0.md) | Code sign-off with native acceptance pending; partially covers Chat/gestures, not their entire domains. |
| [Notifications / Reminders / Widgets](notifications-reminders-widgets-audit-v1.8.0.md) | Code-level sign-off; owns language-triggered reminder rebuilds and widget repaints. Native delivery/launcher checks remain separate. |
| [Settings](settings-audit-v1.8.0.md) | SET-F01–F10/policies resolved at code level; explicitly excludes full Language, Currency, Security, and Onboarding certification. |
| [Currencies](currencies-audit-v1.8.0.md) | Latest dedicated report: findings/policies resolved, with native matrix/FPS explicitly accepted as deferred. Names Language/localization next. |
| [Historical layout review](text-layout-review-v1.8.0.md) | Older queue and recorded layout dispositions retained unchanged. New layout findings belong here. |

**Selected priority: Language/localization.** It is the next uncovered feature in the latest explicit recommendation, after Settings and Currencies. It changes copy across mounted routes, onboarding, notifications, and widgets; an isolated utility test does not certify that workflow.

**Remaining fresh-feature queue:** Security/App Lock → Onboarding → Notes → Chat with Kai → Pro/ads and support-development → remaining catalogs/support features (Labels, Hex Colors, App Updates, Monitor, Developer Message, Version History, and Walkthrough). This is a proposed risk-based order, not a claim that these features fail. Existing combined coverage of gestures/search/notifications/widgets and outstanding native checks stay with their owning reports. Review/remediate this report before language feature sign-off; existing accepted deferrals are not reopened by this audit.

## 2. Expected contracts, ownership, and data relationships

1. An explicit supported choice persists locally and agrees with the selected row, app copy, background reminders, and widgets. Cloud failure must not turn a committed local choice into a failed save.
2. System default follows supported device languages; unsupported languages safely fall back to English. Explicit choices override the device language.
3. Saving a language changes presentation, not account balances, transaction signs, currencies, dates, original amounts, or saved FX rates.
4. Failed reads/writes, repeated taps, navigation, and database replacement remain recoverable. Old-workspace deferred callbacks must not overwrite the new workspace.
5. Search is immediate and query-free; pending/success/error states are truthful in visual and accessibility output.
6. Translation keys/interpolation are present in English, Filipino, and Spanish. Long localized copy and system text scaling preserve readable content and reachable controls.
7. Initial presentation, language changes, and consumer refreshes respect the 8.3–16.6ms JS frame budget; deferred work is still assessed when it executes.

| Surface / owner | Execution path and consumers |
| --- | --- |
| Entry points | Settings row and Search catalog → `/language`; [route](../../src/app/language.tsx) imports only the module public entry point. Root Stack presents a full-screen modal. |
| Language screen | [LanguageScreen](../../src/modules/localization/screens/language-screen.tsx) → `useLocalization` → [LocalizationProvider](../../src/infrastructure/localization/localization-provider.tsx) → preference service → repository → SQLite. Help and search are local presentation state. |
| Onboarding selection | `GuidedLanguageStep` calls the same provider setter directly; no deferred scheduling or local error boundary around that setter. Full Onboarding audit is outside this report. |
| Persistence | [Language preference service](../../src/infrastructure/localization/services/language-preference.service.ts) reads/upserts `settings.key = app_language_preference`; [repository](../../src/infrastructure/localization/repositories/language-preference.repository.ts) owns Drizzle. One row, indexed primary key, no foreign keys or multi-record atomic operation. |
| Translation | Provider creates an `I18n` instance from all three catalogs on each effective-locale change. Values and callbacks are memoized; translation state and dispatch share a context. |
| Background localization | [Background service](../../src/infrastructure/localization/services/background-localization.service.ts) reads the preference, resolves device language when needed, caches translators by supported locale, and provides month/Intl helpers. |
| Reminders / widgets | Explicit preference writes notify subscribers; existing processors request reminder rebuilding and pinned widget repaints. Reminder passes reuse an effective locale; widget work checks pinned consumers before financial computation. Existing NW-F10 coverage is retained. |
| Restore / reset / Quick Sync apply | `announceDatabaseReplacement` → [DatabaseProvider](../../src/infrastructure/database/database-provider.tsx) hides/remounts its descendants → LocalizationProvider re-reads SQLite. Local/Drive restore and Reset schedule this announcement. This remount prevents an ordinary restored language from remaining stale solely because LocalizationProvider has no direct replacement subscription. |
| Offline / backup | `settings` is included in backup/reset scope and excluded from generic Quick Sync change listening. The language service explicitly queues its setting key after writing. No remote request is awaited. Actual cloud uploads were not exercised. |

The route is thin, the UI contains no SQL, and infrastructure localization does not query financial feature tables. The screen's deep import of a Settings service violates the public module boundary (`LOC-F07`); an existing public export already supplies that capability.

## 3. Action and state review

| Action / state | Current behavior and disposition |
| --- | --- |
| Mount / reopen | Root provider reads one indexed preference row during state initialization. LanguageScreen itself reads no SQLite and displays four static choices, including System default. No heavy list-load skeleton is necessary for this static list. |
| Search / clear / no results | Pure filtering over three languages; code, English/native names, case, whitespace, and diacritics supported. System-default search additionally matches its translated label or `system`. Existing search tests pass. |
| Select current choice | Returns without write or haptic. |
| Select another choice | Marks the target pending, haptics, then schedules the provider setter after paint. A second scheduled callback clears pending. The guard is React state rather than a synchronous ref: two invocations before a render both write. LOC-F01/F02. |
| Pending / write error | All choices disabled; pending row is announced as checked before persistence. A thrown write bypasses clearing pending and provides no localized recovery. LOC-F02/F06. |
| Success / background queue error | SQL upsert precedes Quick Sync queueing; queue failure prevents listener notification and provider state update despite committed SQL. LOC-F03. |
| System default description | Uses the current app's `activeLanguage`, even when an explicit choice differs from the device language. LOC-F04. |
| Device-language change | `useLocales` drives provider updates for System default; explicit preferences remain fixed. Resolver handles `tl` → `fil`, supported language codes, and English fallback. Native foreground/system-language changes remain untested. |
| Help / keyboard / Back | Body/title use translated keys. Shared InfoModal's backdrop label is English; screen/header callbacks do not explicitly dismiss the keyboard. Shared header back target is 40×40 with 8px hit slop, so its effective size exceeds 44×44. No false undersized-back-button finding is recorded. LOC-F06/F08. |
| Database replacement | Fresh provider reads the new preference correctly. Old screen's uncancelled deferred setter can subsequently overwrite that preference. LOC-F01; host reproduction models the replacement event/remount boundary, not a complete native restore. |
| Initial read failure | Provider silently falls back to System default and has no retry state until remount; background resolver similarly falls back safely. Policy/recovery question Q-LOC02, not a claim of persistent-data corruption. |
| Financial/privacy consumers | Language screen shows no balances. Money fixture preserves every saved transaction field. Existing widget/reminder localization tests pass; their native privacy, delivery, and accessibility acceptance is not inferred. |

## 4. Executed validation and independent fixtures

Host: Windows PowerShell, Node `v22.23.5`, SQLite `3.54.1`. Service probes used a disposable in-memory database with **all 54 journal migrations**, Drizzle's Expo SQLite driver, and actual production repositories/services. Native device locale, rendering, haptics, and frame scheduling were stubbed. Quick Sync debounce/config code was real; its device-metadata disk marker was stubbed to prevent disk side effects. The injected config-read failure occurs after the real language upsert.

The callback runner retains hook state and invokes actual screen callbacks/services using controlled after-paint jobs. It does not implement React reconciliation, a native renderer, or actual OS restore. Its replacement probe unmounts the old screen, changes the saved preference, announces replacement, and flushes the old job. Findings are bounded to these source-confirmed paths.

| Check | Executed result / limitation |
| --- | --- |
| TypeScript | `npx tsc --noEmit` **passed, exit 0**. |
| Existing localization + notifications localization + currency preferences + Settings replacement suites | **16 assertions passed**; the same combined command had one additional failing Onboarding test file before its assertions loaded. No all-green combined run is claimed. |
| Existing currency / FX snapshots + deferred Settings writes | **24/24 passed**, no failures/skips. Includes 0/2/3-decimal behavior, signed/zero currency conversion, replacement generation, same-workspace navigation, and coalescing contracts in their owning domains. These do not prove the Language screen implements those contracts. |
| Onboarding suite alone | Reproduced **exit 1 before assertions**, `ERR_IMPORT_ATTRIBUTE_MISSING` loading `drizzle/meta/_journal.json`; LOC-V01. |
| Full translation-catalog scan | **3,358 leaf keys per language**, zero missing/extra/blank keys, zero placeholder-set mismatches. All **10,074 locale/key combinations** translated with fallback disabled and synthetic interpolation values without missing-translation/unresolved-placeholder output. This does not certify translation meaning or every real caller's options. |
| A: preference SQL / plans | Cold get + set executes **3 statements**: one preference SELECT, one upsert, one six-key Quick Sync config SELECT. Both SELECT plans use `sqlite_autoindex_settings_1`; no temp B-tree sort. Additional real disk-marker work is excluded by the stub. |
| B: failed upsert | Abort trigger preserves prior `es` value; no subscriber notification. Persistence itself behaves atomically for this one row. |
| C: post-commit sync failure | Preference commits as `fil`; setter throws when the real queue's config SELECT is injected to fail; subscriber list remains empty. LOC-F03. |
| D: repeated background reads | 100 `getEffectiveAppLocale` calls execute **100 indexed SELECTs**. Translator instances are cached; preference reads are not. This is a bound measurement, not proof a production animation performs 100 calls. |
| E: independent money | Opening PHP 1,000 + income 250 − expense 100 + expense refund 20 − converted USD expense PHP 56 = **PHP 1,114**, or `111400` minor units. Switch through en/fil/es/system; every transaction column is unchanged, including original USD `-100` and rate `560000`. |
| F: System default description | Device `es`, explicit `en`: row shows **Currently English**, while selecting System default resolves `es`. LOC-F04. |
| G: screen save error | Triggered write failure leaves pending `fil`, every choice disabled, no recovery job, accessibility `{ checked: true }` on Filipino, and persisted `en`. LOC-F02/F06. |
| H: same-render repeat | Invoking one rendered selection handler twice yields **2 language upserts**. LOC-F01. This demonstrates a guard gap; actual physical double-tap timing is unmeasured. |
| I: old replacement job | Queue `es`, unmount, save replacement `fil`, announce replacement, flush: database becomes `es`; **0 cancel handles invoked**. LOC-F01. |
| J: fresh provider | Fresh mount reads the current saved `es` correctly. No generic restore-staleness finding is made. |
| Translator construction | Initial isolated 12-construction probe: **7.85–25.24ms**, median **12.49ms**. Re-executing Appendix B after its exhaustive catalog scan warmed the library: **3.87–7.46ms**, median **4.94ms**. Supported locales alternate; initialization/JIT/load affect timing. Neither run measures native render/device FPS. LOC-F05. |

Catalog equality with English occurred for 138 Filipino and 31 Spanish keys, including brand/technical terms. Equality alone is not a translation defect. Linguistic review remains separate from structural parity.

**LOC-V01 — Onboarding regression loader gap [RESOLVED — December 3, 2026]:** The original suite failed before assertions (`ERR_IMPORT_ATTRIBUTE_MISSING` loading `drizzle/meta/_journal.json` via Node's ESM path). Added the standard `database-provider` / `drizzle/migrations` test-harness stub in [onboarding.test.cjs](../../src/modules/onboarding/__tests__/onboarding.test.cjs) (matching all other migrated-SQLite suites in the repo, with zero production migration import changes); all **13/13 Onboarding assertions now pass** (`54/54` passing across localization, component modals, notifications localization, and onboarding). The disposable probe initially needed its account-type fixture's required `account_group`; that fixture was corrected before the successful A–J run.

## 5. Prioritized findings and mandatory four-question gates

| ID | Priority / evidence | Finding |
| --- | --- | --- |
| LOC-F01 | **P1 [FIXED] — executed callback/service probe + source** | Deferred language writes outlive their workspace; same-render repeated callbacks are not coalesced. |
| LOC-F02 | **P2 [FIXED] — executed callback/service probe** | A failed language save permanently disables selection in the current screen session. |
| LOC-F03 | **P2 [FIXED] — migrated SQLite + injected real sync-config failure** | A committed local selection is reported as failed and not published if background queue preparation throws. |
| LOC-F04 | **P2 [FIXED] — executed JSX/data probe** | System default previews the explicit app language rather than the language it would select. |
| LOC-F05 | **P2 [FIXED] — source + host timing; native FPS release-build check remains in §9** | Whole-catalog translator construction happens synchronously during root provider render on language changes. |
| LOC-F06 | **P2 [FIXED] — source + callback/modal accessibility regressions; native speech/focus check remains in §7** | Pending/failed choices announce saved selection; shared Help dismissal remains English and lacks explicit keyboard dismissal. |
| LOC-F07 | **P3 [FIXED] — source-confirmed architecture violation** | LanguageScreen deep-imports the Settings haptic service despite its existing public export. |
| LOC-F08 | **P2 [FIXED at code level; §7 accepted deferral]** | Large localized title, language rows, and non-scrolling Help dialog need containment/keyboard verification. |

### LOC-F01 — P1 [FIXED] — Queued selection can overwrite a replacement workspace

1. **Actual problem:** Probe I queues Spanish in the old screen, then unmounts it and publishes a Filipino replacement preference. The old callback still writes Spanish. Probe H also produces two upserts from one pre-render handler closure.
2. **Cause/path:** [LanguageScreen](../../src/modules/localization/screens/language-screen.tsx), lines 81–90, discards both `scheduleAfterPaint` cancel handles, captures no database replacement generation, and uses rendered `pendingLanguage` as the only submission guard. Provider setter writes through the currently active database when the job finally executes. Root remounting does not cancel a JavaScript callback owned by the unmounted screen.
3. **Smallest reasonable fix:** Bind the write to its originating replacement generation, invalidate it on replacement, and use a synchronous submission guard/coalescing rule. Preserve the existing Settings decision Q-SET01 that ordinary same-workspace navigation should retain an intended preference save, while suppressing state updates after unmount. Prefer a small localization-owned coordinator or a deliberately shared generic utility; do not deep-import Settings' internal coordinator or move unrelated preference systems. No new layer is needed merely for the diagram.
4. **Regression proof:** Queue before local/Drive restore, Quick Sync apply, and Reset; announce replacement and assert zero old-job writes/notifications. Exercise rapid same/different choices, normal navigation, unmount before pending cleanup, and final-choice ordering. Retain the existing Settings generation/coalescing tests and add language-specific actual callback/service coverage.
5. **Resolution (FIXED — December 2, 2026):**
   - Promoted the generic replacement-aware deferred write coordinator (`scheduleDeferredPreferenceWrite` / `cancelAllPendingPreferenceWrites`) to shared [deferred-preference-write.ts](../../src/utils/deferred-preference-write.ts) and converted Settings' [deferred-preference-write.ts](../../src/modules/settings/utils/deferred-preference-write.ts) into a thin re-export so both modules share a single `subscribeToDatabaseReplacement` cancellation registry without crossing module boundaries.
   - Updated [language-screen.tsx](../../src/modules/localization/screens/language-screen.tsx) to coordinate deferred language persistence through `scheduleDeferredPreferenceWrite` keyed by `LANGUAGE_PREFERENCE_SETTING_KEY`, with a synchronous `pendingLanguageRef` guard, request-token (`pendingWriteIdRef`) coalescing for rapid same/different/revert-to-current taps, cancellation handle retention for same-render revert-to-current, and an `isMountedRef` guard that suppresses post-unmount `setPendingLanguage(null)` while preserving ordinary same-workspace navigation saves (Q-SET01).
   - Added durable migrated-SQLite regression suite [language-deferred-write.test.cjs](../../src/modules/localization/__tests__/language-deferred-write.test.cjs) (8/8 passing; 27/27 passing across localization, notifications localization, and Settings replacement/deferred suites; 60/60 passing across all Settings suites; `npx tsc --noEmit` exit 0) verifying restore/Quick Sync replacement invalidation, Reset invalidation, same-workspace navigation persistence (Q-SET01), unmount before pending-reset `rAF`, same-render repeat deduplication, rapid different-choice coalescing, revert-to-current cancellation, and close/reopen coalescing. Release notes intentionally skipped per user instruction.

### LOC-F02 — P2 [FIXED] — Write failure leaves the screen stuck

1. **Actual problem:** Probe G keeps Filipino pending and all rows disabled after the SQLite trigger aborts, with no error/retry state and no queued pending reset. Leaving/reopening is the only screen-level recovery currently available.
2. **Cause/path:** The first deferred callback calls `setLanguagePreference(next)` before scheduling the pending reset. The thrown service error escapes; no `catch`/`finally` runs. GuidedLanguageStep also calls the throwing provider setter without local recovery.
3. **Smallest reasonable fix:** Catch the failure at the UI coordination boundary, retain the authoritative saved preference, release pending in the same resolved commit, and expose translated retry/error feedback. Keep the form/screen open. Include the existing Onboarding entry point in the shared setter outcome contract; avoid separate duplicate persistence implementations. No new screen or persistence abstraction is necessary.
4. **Regression proof:** Inject failed insert/update, then retry successfully from Language and GuidedLanguageStep. Assert previous selection, recoverable controls, one successful write, localized feedback in all three languages, and no success haptic/announcement after failure. Test pending cleanup after unmount/replacement.
5. **Resolution (FIXED — December 2, 2026):**
   - Added shared UI coordination hook [use-language-selection.ts](../../src/infrastructure/localization/hooks/use-language-selection.ts) (exported via [localization/index.ts](../../src/infrastructure/localization/index.ts)) wrapping `useLocalization().setLanguagePreference` with `scheduleDeferredPreferenceWrite`. On write failure (`onError`), it preserves the authoritative saved preference, clears `pendingLanguage` and internal refs synchronously in the same React state commit as `saveError`, suppresses `onSuccess` callbacks (haptics), and exposes `retrySave()` / `clearError()`.
   - Updated [language-screen.tsx](../../src/modules/localization/screens/language-screen.tsx) to consume `useLanguageSelection({ onSuccess: () => triggerHaptic() })`, moved haptic confirmation strictly to `onSuccess`, aligned row `accessibilityState` (`checked`, `busy`, `disabled`) with the persisted preference so failed choices are never announced as checked, and rendered an inline accessible alert banner (`accessibilityRole="alert"`, `accessibilityLiveRegion="assertive"`) with a localized Retry action while keeping the screen open.
   - Updated `GuidedLanguageStep` in [guided-onboarding-steps.tsx](../../src/modules/onboarding/components/guided-onboarding-steps.tsx) to share `useLanguageSelection()`, eliminating uncaught synchronous press errors, guarding choice rows and Continue while a write is pending, and rendering the same accessible localized error/Retry banner.
   - Added localized `language.saveErrorMessage` across [en.ts](../../src/infrastructure/localization/translations/en.ts), [fil.ts](../../src/infrastructure/localization/translations/fil.ts), and [es.ts](../../src/infrastructure/localization/translations/es.ts) (pairing with existing `common.retry`).
   - Extended durable migrated-SQLite suite [language-deferred-write.test.cjs](../../src/modules/localization/__tests__/language-deferred-write.test.cjs) (13/13 passing; 22/22 passing across localization + notifications localization suites; 60/60 passing across all Settings suites; `npx tsc --noEmit` exit 0) with SQLite `BEFORE INSERT/UPDATE` abort-trigger regressions for both `LanguageScreen` and `GuidedLanguageStep`, Retry recovery, haptic suppression on failure, unmount/replacement cleanup, and `en`/`fil`/`es` translation checks. Release notes intentionally skipped per user instruction.

### LOC-F03 — P2 [FIXED] — Background queue failure suppresses a committed selection

1. **Actual problem:** Probe C saves `fil` to SQLite, but an injected config-read failure causes the setter to throw and emits no language event. Provider `setPreference(next)` is then skipped, so screen and background readers can disagree until recovery/remount.
2. **Cause/path:** [Preference service](../../src/infrastructure/localization/services/language-preference.service.ts), lines 46–52, performs upsert → `queueDebouncedQuickSync` → listeners. The real [queue](../../src/infrastructure/sync/quick-sync-debounce.ts) calls a synchronous Quick Sync configuration query. Provider publishes React state only after the whole service returns.
3. **Smallest reasonable fix:** Treat the successful local upsert as the authoritative save outcome; publish the committed preference independently of background queue preparation errors. Preserve a retryable sync status/dirty intent through the owning sync mechanism. Do not roll back or duplicate the language write because a background operation failed, and do not wrap unrelated cloud work into a UI-blocking transaction.
4. **Regression proof:** Inject failure before upsert, during config lookup, and in a subscriber. Assert durable value, truthful save result, provider state, notification count, and eventual sync retry independently. Successful local selection must work offline and when Quick Sync is disabled.
5. **Resolution (FIXED — December 3, 2026):**
   - Hardened [quick-sync-debounce.ts](../../src/infrastructure/sync/quick-sync-debounce.ts) so `queueDebouncedQuickSync` records `markQuickSyncLocalChangesPending()` defensively and catches `getQuickSyncConfig()` read errors instead of throwing back to local write callers, still arming the debounced retry timer so the registered Quick Sync executor (`triggerQuickSync`) re-checks config asynchronously when it fires. Applied matching defensive handling to `flushDebouncedQuickSync`.
   - Isolated post-commit `queueDebouncedQuickSync([LANGUAGE_PREFERENCE_SETTING_KEY])` inside `try/catch` in [language-preference.service.ts](../../src/infrastructure/localization/services/language-preference.service.ts) so a committed SQLite language upsert always remains authoritative, notifies `languagePreferenceListeners`, and returns cleanly to `LocalizationProvider` while genuine pre-upsert write errors still throw truthfully.
   - Added durable migrated-SQLite regression suite [language-sync-isolation.test.cjs](../../src/infrastructure/localization/__tests__/language-sync-isolation.test.cjs) (5/5 passing) exercising real `queueDebouncedQuickSync`, `flushDebouncedQuickSync`, `getQuickSyncConfig`, and `markQuickSyncLocalChangesPending` across pre-upsert SQLite abort failure, post-upsert `getQuickSyncConfig()` failure with dirty-intent preservation and debounced executor retry, `flushDebouncedQuickSync` resilience, throwing subscriber isolation, and offline/Quick-Sync-disabled behavior. Extended [language-deferred-write.test.cjs](../../src/modules/localization/__tests__/language-deferred-write.test.cjs) (14/14 passing) to verify `LanguageScreen` and `GuidedLanguageStep` publish committed saves without false error banners when `queueDebouncedQuickSync` throws (28/28 passing across localization + sync isolation + notifications localization suites; 30/30 passing in Quick Sync suite; 60/60 passing across all Settings suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction.

### LOC-F04 — P2 [FIXED] — System default description describes another option

1. **Actual problem:** Probe F displays “Currently English” under System default on a Spanish device with explicit English selected; choosing the row changes to Spanish.
2. **Cause/path:** LanguageScreen, lines 168–170, interpolates `activeLanguage.nativeName`. That is resolved from the current app preference, not from `resolveSupportedLocale("system", deviceLanguageCode)`.
3. **Smallest reasonable fix:** Resolve the device-following language separately for this option and interpolate its native name, or change the copy to explicitly describe the current app language if that is the agreed product intent. Reuse existing resolver/constants; no database query or new service is needed.
4. **Regression proof:** Explicit en on es device, explicit es on fil/tl device, system on unsupported device, and live supported device change. Assert description and eventual selection agree in en/fil/es without extra SQL.
5. **Resolution (FIXED — December 3, 2026):**
   - Re-exported `getSupportedLanguage` from [localization/index.ts](../../src/infrastructure/localization/index.ts).
   - Updated [language-screen.tsx](../../src/modules/localization/screens/language-screen.tsx) to read `useLocales()[0]?.languageCode` locally, memoize `systemLanguage = getSupportedLanguage(resolveSupportedLocale("system", deviceLanguageCode))`, and interpolate `systemLanguage.nativeName` into `language.systemDefaultDescription` (settling `Q-LOC01` without widening `LocalizationContextValue` or causing app-wide re-renders when the OS language changes under an explicit preference).
   - Extended [language-deferred-write.test.cjs](../../src/modules/localization/__tests__/language-deferred-write.test.cjs) (15/15 passing; 29/29 passing across localization + sync isolation + notifications localization suites; `npx tsc --noEmit` exit 0) verifying explicit `en` on `es` device, explicit `es` on `tl`/`fil` device, explicit `fil` on unsupported/`null` device fallback, and live mounted device-locale transitions in `en`/`fil`/`es` with zero SQL queries. Release notes intentionally skipped per user instruction.

### LOC-F05 — P2 [FIXED] — Translator construction consumes frame time during render

1. **Actual problem/evidence:** The initial isolated host construction probe measures 7.85–25.24ms per whole-catalog instance, median 12.49ms; some observations exceed 16.6ms. A warmed Appendix B rerun measures 3.87–7.46ms, median 4.94ms, below the 8.3ms budget for construction alone. This establishes synchronous, warmup-dependent work worth profiling, not a native frame-rate breach or proof that caching is required on every supported device.
2. **Cause/path:** LocalizationProvider, lines 59–65, constructs `new I18n(translations)` in `useMemo([locale])` during render. All three catalogs are supplied each time; switching locale invalidates that memo. Deferring the preceding SQL write does not remove this subsequent render cost. Background localization separately creates/caches whole-catalog instances on first use per locale.
3. **Smallest reasonable direction:** Profile the complete switch on a release build first. If it exceeds the budget, avoid reconstructing already-created locale translators, reusing stable locale-specific translation machinery within localization infrastructure. If first-use work remains non-trivial, defer preparation with truthful pending UI. Keep locale changes coherent and avoid mutating one shared instance's locale across consumers. Do not add a new localization framework or eagerly move all work onto startup. No performance-only production change is justified by host timings alone.
4. **Regression proof:** Repeated en/fil/es/system transitions must preserve all keys/options, old callbacks' locale semantics, and background output. Count constructions on revisits and compare switch/cold-start timings and memory on low-end native hardware. Use DevTools to distinguish necessary translated-copy renders from unchanged consumers and verify 60–120fps during navigation/scrolling.
5. **Resolution (FIXED — December 3, 2026):**
   - Added shared lazy per-locale cache [translator-cache.ts](../../src/infrastructure/localization/utils/translator-cache.ts) (`getI18nForLocale`), which constructs `new I18n()` with zero arguments and assigns `instance.translations = translations` directly — bypassing `i18n-js`'s constructor `lodash/merge` deep-clone of all 10,074 catalog keys while keeping each locale (`en`, `fil`, `es`) on its own fixed-locale `I18n` shell so captured `t` closures and concurrent background calls are never affected by `.locale` mutation.
   - Updated [localization-provider.tsx](../../src/infrastructure/localization/localization-provider.tsx) and [background-localization.service.ts](../../src/infrastructure/localization/services/background-localization.service.ts) to share `getI18nForLocale(locale)`, removing both repeated synchronous provider reconstructions and duplicate background catalog clones.
   - Added durable regression suite [translator-cache.test.cjs](../../src/infrastructure/localization/__tests__/translator-cache.test.cjs) (and wired `translator-cache.ts` into [localization-delivery.test.cjs](../../src/modules/notifications/__tests__/localization-delivery.test.cjs); 30/30 passing across translator cache, localization, sync isolation, deferred writes, and notifications localization; `npx tsc --noEmit` exit 0) confirming 3 total zero-arg constructions across 40+ transitions (0 on revisits), shared immutable `translations` reference, preserved stale-closure locale semantics, and interpolation/month output across `en`/`fil`/`es`. Host timing probe dropped per-locale construction from `2.01–8.01ms` (median `3.10ms`) to `0.002–0.026ms` cold (median `0.002ms`) and `0.000–0.001ms` on cached revisits. Native release-build FPS profiling of full mounted `<Stack>` consumer renders remains part of §9 acceptance. Release notes intentionally skipped per user instruction.

### LOC-F06 — P2 [FIXED] — Accessibility state and dismissal are incomplete

1. **Actual problem:** In Probe G, Filipino has `accessibilityState: { checked: true }` while SQLite still contains English; disabled/pending state is not included. Shared [NotificationModal](../../src/components/notification-modal.tsx), line 70, always labels the Help backdrop “Dismiss notification,” including Filipino/Spanish. Close/Back paths contain no explicit `Keyboard.dismiss()`.
2. **Cause/path:** LanguageScreen derives `selected` from pending intent and only supplies `checked`; InfoModal delegates to the shared modal's literal backdrop label. Screen `handleCloseHelp` and shared header fallback only change visibility/navigate. Native first-tap keyboard behavior is unmeasured and is not reported as reproduced.
3. **Smallest reasonable fix:** Distinguish persisted selection from pending/busy/disabled state and announce errors/success truthfully. Pass a localized dismissal label through a small shared modal prop or another consistent existing localization path; retain compatibility for other consumers. Dismiss the keyboard on actual language-screen/help exits. Do not introduce feature dependencies into shared components.
4. **Regression proof:** Check checked/busy/disabled props before/during/after save and failure in all three languages; verify shared modal consumers remain compatible. On device, test TalkBack/VoiceOver focus, error announcements, modal close/backdrop/system Back, and first-tap keyboard dismissal.
5. **Resolution (FIXED — December 3, 2026):**
   - Updated [notification-modal.tsx](../../src/components/notification-modal.tsx) to gate hooks behind an outer `if (!props.visible) return null` wrapper, add optional `dismissAccessibilityLabel`, default `buttonLabel` to `t("common.ok")` (`OK` / `OK` / `Aceptar`) and backdrop label to `t("common.close")` (`Close` / `Isara` / `Cerrar`) via infrastructure `useLocalization()` (no feature-module dependencies), and add `accessibilityViewIsModal` on the modal overlay while preserving explicit consumer overrides.
   - Updated [modal-screen-header.tsx](../../src/components/modal-screen-header.tsx) to call `Keyboard.dismiss()` on Back navigation (`handleBack`) before invoking `onPressBack` or `router.back()`.
   - Updated [language-screen.tsx](../../src/modules/localization/screens/language-screen.tsx) to call `Keyboard.dismiss()` on Help open, Help close, and language row press, and updated both `LanguageScreen` and `GuidedLanguageStep` ([guided-onboarding-steps.tsx](../../src/modules/onboarding/components/guided-onboarding-steps.tsx)) to call `AccessibilityInfo.announceForAccessibility(...)` with the confirmed selection in the newly saved locale strictly inside `onSuccess` (never on failure or cancellation), building on the truthful `checked`/`selected`, `busy`, and `disabled` row states and error alert banner added in `LOC-F02`.
   - Added [notification-modal.test.cjs](../../src/components/__tests__/notification-modal.test.cjs) (4/4 passing) and extended [language-deferred-write.test.cjs](../../src/modules/localization/__tests__/language-deferred-write.test.cjs) (16/16 passing; 37/37 passing across component modal, translator cache, localization, sync isolation, deferred writes, and notifications localization suites; `npx tsc --noEmit` exit 0). Native TalkBack/VoiceOver focus-return and physical keyboard checks remain in §7/§9 device acceptance. Release notes intentionally skipped per user instruction.

### LOC-F07 — P3 [FIXED] — Existing public Settings boundary is bypassed

1. **Actual problem:** LanguageScreen, line 29, imports `@/modules/settings/services/sound-and-haptics.service`, which violates AGENTS.md's cross-module boundary rule.
2. **Cause/path:** The feature imports another module's internal service even though [Settings public API](../../src/modules/settings/index.ts) already exports `triggerHaptic`.
3. **Smallest reasonable fix:** Use the existing public export. No new file, wrapper service, or general refactor is necessary. Confirm that the public barrel does not introduce an unexpected eager-load cycle; prefer a surgical public API adjustment if required.
4. **Regression proof:** Typecheck and existing haptic/replacement suites; production import/smoke check for Language and Onboarding. Compare module startup loading if the public import changes eager dependencies.
5. **Resolution (FIXED — December 3, 2026):**
   - Replaced the deep import in [language-screen.tsx](../../src/modules/localization/screens/language-screen.tsx) with `import { triggerHaptic } from "@/modules/settings";` using the existing public export at [src/modules/settings/index.ts](../../src/modules/settings/index.ts).
   - Verified zero circular dependency (`@/modules/localization` is imported only by `src/app/language.tsx`, and Settings only depends on `@/infrastructure/localization`) and zero new eager-load startup cost (`src/modules/settings/index.ts` already defers `SettingsScreen` and Settings modals via `deferComponent` and is already loaded at app startup).
   - Updated [language-deferred-write.test.cjs](../../src/modules/localization/__tests__/language-deferred-write.test.cjs) to mock the public `@/modules/settings` boundary and added a `LOC-F07` boundary regression (17/17 passing; 38/38 passing across component modal, translator cache, localization, sync isolation, deferred writes, and notifications localization suites; 60/60 passing across all Settings suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction.

### LOC-F08 — P2 [FIXED at code level; §7 native validation pending] — Unified layout risk, not a native-reproduced defect

1. **Actual problem/evidence:** Source shows the localized title and Help control sharing a row without a shrink rule on `titleText`; language copy lacks explicit `minWidth: 0`/shrink bounds beside fixed 42px and 26px siblings. The shared Help card has no maximum-height/scroll container. These are concrete stress surfaces; no glyph overlap or unreachable native action has been demonstrated.
2. **Cause/path:** LanguageScreen styles, lines 275–320; [ModalScreenHeader](../../src/components/modal-screen-header.tsx), lines 48–60/101; NotificationModal card/message/button layout. System-default descriptions and long help copy grow with system text; short tablet split windows or keyboard insets reduce available area.
3. **Smallest reasonable fix if reproduced:** Adjust only the affected flex/shrink/height/scroll behavior and preserve full-value/action access. Use native layout rules, not per-keystroke measurement, global font caps, or hidden essential overflow. No speculative production patch is included.
4. **Regression proof:** Execute the exact matrix in §7 and retain whole-surface screenshots with neighboring content, width/insets/font scale, language, and before/after settings. Recheck other shared header/Help consumers after any shared correction; source-style assertions alone do not pass this finding.
5. **Resolution (FIXED at code level — December 3, 2026; §7 native screenshots pending):**
   - Updated [notification-modal.tsx](../../src/components/notification-modal.tsx) to bound card height with `maxHeight: "90%"`, wrap `iconCircle`/`title`/`message` inside a bounded `<ScrollView bounces={false} style={{ flexGrow: 0, flexShrink: 1 }}>` (matching `ConfirmModal`), and keep the confirm button pinned below with `paddingVertical` so long 200%-scaled Help messages remain readable and the dismiss button remains reachable on narrow/short viewports.
   - Updated [modal-screen-header.tsx](../../src/components/modal-screen-header.tsx) to add `flexShrink: 1, minWidth: 0` on `titleText` and `flexShrink: 0` on `backButton` and `rightContainer` so long localized headers truncate cleanly without pushing `HelpIconButton` or `headerRight`.
   - Updated [language-screen.tsx](../../src/modules/localization/screens/language-screen.tsx) to add `minWidth: 0` on `searchInput` and `languageCopy`, `flexShrink: 1` on `languageName`/`nativeName`, `flexShrink: 0` on `languageIcon`/`selectionIndicator`, and expandable `minWidth: 42, minHeight: 42` with padding on `languageIcon` so scaled locale badges (`EN`/`FIL`/`ES`) never clip.
   - Updated `GuidedLanguageStep` in [guided-onboarding-steps.tsx](../../src/modules/onboarding/components/guided-onboarding-steps.tsx) to wrap choice labels in `choiceCopy` (`flex: 1, minWidth: 0`), add `gap` to `choiceRow`, and add `flexShrink: 1` to `choiceLabel`/`choiceHint` so long translated option labels wrap cleanly without colliding with the trailing check/spinner icon.
   - Extended [notification-modal.test.cjs](../../src/components/__tests__/notification-modal.test.cjs) (6/6 passing) and [language-deferred-write.test.cjs](../../src/modules/localization/__tests__/language-deferred-write.test.cjs) (18/18 passing; 41/41 passing across component modal, translator cache, localization, sync isolation, deferred writes, and notifications localization suites; `npx tsc --noEmit` exit 0). Real-device §7 visual matrix capture remains required before full native sign-off. Release notes intentionally skipped per user instruction.

## 6. Runtime performance assessment — 60–120fps

This report changes no runtime behavior. Current translation construction and consumer rendering require measurement before claiming sustained 60–120fps.

| Path | Query bounds / complexity / frame implications |
| --- | --- |
| Provider mount | One synchronous primary-key SELECT, at most one row, indexed search O(log S) in settings rows S. It runs during state initialization, followed by O(K) translator construction across catalog entries K. The read is small; constructor timing is LOC-F05. |
| Language screen mount / focus / typing | **0 feature SQL queries**. Four maximum rows, pure O(3) search/name filtering. No duplicate mount+focus fetch. Stable module-scope style factory; no heavyweight closed-domain hooks. |
| Selection | One indexed upsert plus one indexed six-key sync-config SELECT in the real queue, excluding subscriber work/metadata file operations. First SQL work is after paint; synchronous construction and subscriber initiation still occur afterward. LOC-F01–F03 address ownership/recovery, not financial query optimization. |
| Background localization | One bounded SELECT per `getEffectiveAppLocale` call; 100-call probe produced 100 SELECTs. Pass an already-resolved locale through batches as current reminder code does. Do not infer an unbounded render-loop issue from this synthetic count or add cache invalidation machinery without a measured hot caller. |
| Provider/context consumers | Memoized value/callbacks, no `usePathname` subscription. Locale changes necessarily invalidate `t` and translated consumers, including mounted Stack screens; actual render fan-out is unmeasured. State/dispatch are combined; split only if dispatch-only consumer profiling justifies the change under the repository's context discipline. |
| Rows/list | Inline `renderItem`, separator, and row callbacks are unstable; four rows bound the local cost. No new virtualized-list abstraction or memoized row component is justified solely by this audit. |
| Reminders/widgets | Explicit choice broadcasts trigger existing processors. Widget APIs are awaited before financial work and no-widget paths fast-exit. Their subsequent queries/native repaints are outside the screen's two-statement save count and remain subject to the existing notification/widget audit acceptance. |
| Closed Help | Shared modal has only lightweight theme/window hooks before the visibility guard, no domain queries. This is not a hidden financial load. |
| Proposed remediation | Generation/ref guards are O(1); local error/pending state stays local. Flex/scroll corrections should add no SQL or JS measurement loops. Reusing translators may retain memory: measure instance count and cold-start tradeoffs. |

Plans for both measured SELECT shapes: `SEARCH settings USING INDEX sqlite_autoindex_settings_1 (key=?)`, zero temporary sorts. There is no unbounded ledger hydration, dynamic ID list, correlated SQL, export feed, or new index requirement in this feature. No migration is proposed.

**Native checks not executed:** release APK cold start and language switching; navigation during queued selection; scrolling while background widgets/reminders refresh; restore/reset around queued work; memory stability; DevTools Profiler/Highlight updates; low-end device 60Hz and supported 120Hz traces. Record actual frame timings against 8.3–16.6ms. Host constructor times and passing TypeScript do not establish native FPS.

## 7. Unified text layout, localization, accessibility, and interaction matrix

**Status: CODE HARDENED; NATIVE VALIDATION ACCEPTED DEFERRAL (December 3, 2026).** Code-level layout and accessibility hardening (`LOC-F06` and `LOC-F08`) is complete and verified by automated regressions. The matrix below was **not executed** on physical hardware (no device/OS, widths, font scale, screenshots, or TalkBack/VoiceOver session captured) and is **explicitly accepted as deferred** to global release QA with no further localization production code changes.

Apply the checklist at **320/360/390 logical pixels**, smallest supported device, supported tablet/split-window layouts, and short-height/landscape where supported (app config currently locks portrait). Record actual content width/insets; keep text scaling enabled at normal, approximately 130%, 150%, and 200%, plus larger display size. Repeat English, Filipino, and Spanish using the same data/state.

| Surface / state | Fixture and expected behavior | Required evidence |
| --- | --- | --- |
| Language header | `Language` / `Wika` / `Idioma`, Back + localized Help at large text; include supported tablet split width. Title and Help remain distinct, full meaning accessible, effective targets at least 44×44. | Whole header and first row, actual dimensions, focus order. Shared header's existing 40px Back + hit slop is already sufficient by source. |
| Static language rows | English, Filipino, Spanish/Español, System default and longest translated description. Test device/app mismatch from LOC-F04, system/explicit/pending/disabled/failed states. Copy grows within its row and does not cross icon/indicator/next row. | Entire row plus adjacent rows; selected/busy/disabled speech agrees with saved state. |
| Search/header/footer | Empty, `espanol`, accented `Español`, code `fil`, whitespace, long unbroken/emoji query, no results, long translated placeholder/footer. Arbitrary search text is valid; it must not expand the card horizontally. | Keyboard-open and closed captures; clear/retype and one-tap selection/Back; no SQL while typing. |
| Help dialog | Longest real translated help title/body, normal/200% text, keyboard open from search, short available height. Close/OK/backdrop/Back stays readable/reachable; no clipped bottom action or English dismissal announcement. | Whole dialog and backdrop; focus trap/return; first-tap keyboard dismissal. |
| Save/error/retry | Aborted preference write and post-commit sync-config failure; pending label/check state; retry and rapid taps. Essential errors and primary/close actions remain visible. | Before/during/after states in all languages, accessibility announcements, persisted value comparison. |
| Guided language step | Long valid nickname up to the owning 40-character limit, translated greeting and choice labels, Continue, error/pending. No collision or premature navigation on failure. | Whole step, smallest width/largest text, screen-reader selection. Full Onboarding flow remains a separate audit. |
| Formatted consumer content | Zero/negative/`999,999,999.99`, privacy masks, JPY integer/KWD three-decimal display, long localized dates/months. Switching language preserves saved amounts and FX. | Representative financial surface and masked accessibility output; retain original owners' privacy/layout policies. |
| Replacement/resume | Open Language/search/Help during disposable restore/reset, then reopen; system-language change while app backgrounded. Selection, copy, widget/reminder locale eventually agree without old-job overwrite. | Record lifecycle steps, device/OS, event order, current setting; do not substitute host jobs for native execution. |

For each native failure, use its existing LOC finding ID/subcase and record exact navigation/data/language/state, device/OS, width/insets, font/display scale, expected vs actual, whole-surface screenshot, and same-settings regression result. Do not silently truncate essential errors/actions or count hidden overflow as containment. Full stored names/amounts must remain accessible in their owning detail path. Translation meaning and OS speech pronunciation require human/native review beyond the successful catalog scan.

## 8. Product questions and retained boundaries

| ID | Question / recommendation; no new decision is implied |
| --- | --- |
| Q-LOC01 | **[SETTLED — December 3, 2026]** System default's subtitle previews the device-following language that choosing System default will select (`LOC-F04`), rather than repeating the explicit app choice. |
| Q-LOC02 | **[ACCEPTED — December 3, 2026]** Keep the current crash-safe silent fallback to `"system"` on a transient cold-mount preference read error; avoids cross-workspace cache-leak risks and recovers on remount or user selection. No code change required. |
| Q-LOC03 | **[ACCEPTED — December 3, 2026]** Keep app Language (copy/date helpers) and Currency automatic separators (`CurrencyPreferencesProvider.useLocales`) independent; explicit separator choices remain authoritative. No code change required. |
| Q-LOC04 | **[ACCEPTED — December 3, 2026]** Keep first-only (`useLocales()[0]?.languageCode`) device language resolution with English fallback for v1.8.0. No code change required. |
| §7-NATIVE | **[ACCEPTED DEFERRAL — December 3, 2026]** Full §7 device layout/keyboard/TalkBack–VoiceOver matrix not executed on physical hardware; deferred to global release QA with no further localization code changes. |
| §7-FPS | **[ACCEPTED DEFERRAL — December 3, 2026]** Release-build 60–120fps profiling across mounted `<Stack>` screens not executed on physical hardware; host zero-clone cache verified (`0.002ms` cold / `0.000ms` revisit); deferred to global release QA with no further localization code changes. |

**Retained settled policy:** Settings Q-SET01 preserves same-workspace queued saves on ordinary navigation and discards old-workspace saves on replacement. LOC-F01 recommends applying that existing distinction; it does not ask to reopen Settings' decision.

Positive boundaries: one-row writes preserve the previous value on SQL failure; `tl` alias and unsupported fallback work; search is pure; catalog keys/options structurally match; root remount reloads persisted language; background translators cache instances; background listener exceptions are isolated; existing consumers localize reminders and all eight launcher widgets in host tests. No network wait, financial-table mutation, or new database abstraction is needed for language selection.

## 9. Remediation order and sign-off record

1. **[FIXED]** Protect queued writes across replacement/re-entry (LOC-F01).
2. **[FIXED]** Make save/error/sync outcomes and pending state truthful across Language and its Onboarding consumer (LOC-F02/F03/F06).
3. **[FIXED / ACCEPTED]** Correct System default description and public import boundary (LOC-F04/F07); settled/accepted Q-LOC01–Q-LOC04.
4. **[FIXED at code level; release-build native FPS accepted deferral]** Bound translator construction via zero-clone lazy cache (LOC-F05).
5. **[RESOLVED]** Repair LOC-V01's Onboarding test harness and verify all 13/13 assertions pass alongside durable localization regressions.
6. **[FIXED at code level; §7 & FPS accepted deferral]** Hardened LOC-F08 layout containment; physical-device §7 visual/a11y matrix and release-build FPS profiling deferred to global release QA.

- [x] Inventory all existing audit/checklist documents and choose the next uncovered priority.
- [x] Map entry points, actions, ownership, persistence, replacement, and background consumers.
- [x] Exercise real production preference/sync-config paths against migrated disposable SQLite.
- [x] Validate structural catalog parity and an independent stored-money fixture.
- [x] Record reproducible callback failures, SQL plans/counts, constructor timing, and four-question remediation gates.
- [x] Run typecheck and relevant suites; resolve `LOC-V01` Onboarding loader gap (`13/13` passing).
- [x] Keep layout/accessibility risks and the native matrix inside this feature report.
- [x] Review and remediate `LOC-F01`–`LOC-F08`, settle/accept `Q-LOC01`–`Q-LOC04`, and resolve `LOC-V01`.
- [x] Add durable regressions and rerun relevant shared consumers after changes (`54/54` localization/modal/notifications/onboarding, `60/60` Settings, `30/30` Quick Sync, `npx tsc --noEmit` exit 0).
- [x] §7 native layout/keyboard/accessibility/lifecycle matrix and release-build 60–120fps profiling — **accepted deferral** (not executed on device; tracked for global release QA).
- [x] **Language/localization feature audit sign-off** (findings, policies, regressions, and accepted deferrals recorded).
- [ ] Store-wide final release device pass (native §7 smoke, TalkBack/VoiceOver, release-build FPS) — tracked outside this feature audit.

**Decision:** **READY FOR FEATURE AUDIT SIGN-OFF (§7 & FPS Accepted Deferral).** All localization findings (`LOC-F01`–`LOC-F08`), validation gap (`LOC-V01`), and policy questions (`Q-LOC01`–`Q-LOC04`) are resolved or accepted with durable automated regressions. Native §7 visual/accessibility and release-build FPS checks are **intentionally deferred** to global release QA with no further localization production code changes. **Security/App Lock is the next fresh feature** in the established queue. Release notes intentionally skipped per user instructions across this remediation pass; apply version/release-note rules whenever preparing the next release bundle.

## Catalog refactor implementation verification

**December 3, 2026 (Asia/Manila).** Compared the working-tree candidate with the clean `2c93e73` baseline. The refactor plan records the scope, pre-change investigation, and expected catalog hashes. [Refactor plan](localization-refactor-v1.8.0.md)

| Check | Candidate result |
| --- | --- |
| Catalog extraction and validation | All 72 namespaces and 3,359 key/value pairs per locale match the baseline exactly after each extraction batch. All three SHA-256 digests match the plan. Each locale has 28 feature files and one entry point. |
| Translation behavior | All 10,077 lookups resolve with fallback disabled. Interpolation and isolated English fallback pass. Compatibility exports share the registered catalog objects. All 13 catalog tests pass, including fixtures for missing or extra keys, invalid values, duplicate properties, missing locale files, registration, and placeholder names. |
| TypeScript and consumers | `npx tsc --noEmit` and `npm run validate:translations` pass. The existing Onboarding harness executes all 13 assertions. The translator-cache test still checks lazy construction, zero cloning, and shared instances. The concurrent pilot reproduced the host timing flake at 16.67 ms, so frame timings are tracked in the native performance pass. |
| Full Node suite | Baseline 1,400 passed and 3 failed. Candidate 1,413 passed and 3 failed. The same `Q-CC02` and `Q-CC04` credit-card assertions and `BUD-F02` budget-link harness error recur with identical values or error messages in isolation. |
| Android production Hermes bundle | Baseline `index-e207ab37450dcf9de80203255e2e3a4e.hbc` was 12,893,488 bytes. Candidate `index-938e17dfc294ee57828003984ef17c6b.hbc` is 12,974,232 bytes, an increase of 80,744 bytes (0.63%). Both use the same production Expo export settings. The source map includes each of the three assemblies and 84 feature files once, with the copy defined in the feature literals. |
| Android release APK and offline smoke | Local v1.8.0 (22) release build passed. APK SHA-256 `e8816ca456e63e5bd20d7cdf5aaa13ad80cae274581e34fc692b7fe677ccaa9e`. A fresh Android 14 emulator (360 × 800 dp, default font scale) launched in airplane mode with Wi-Fi and data off. In guided onboarding, English, Filipino, Spanish, and System default updated the copy. Spanish and System default persisted across separate force-stop cold launches. The Spanish picker and welcome screen fit their content at this width and scale. Captures `android-offline-spanish-language.png` and `android-offline-spanish-restart.png` are in the local QA artifacts. |

The extra static modules evaluate once with the registry. The refactor adds zero synchronous SQLite calls on mount, focus, or typing, and adds no work to a render, gesture, or locale-context update. The host results quantify bundle size and cache behavior. The §7 physical-device layout, accessibility, and 60–120fps traces remain part of the accepted global release QA deferral.

## Appendix A. Reproducible host service and callback probes

Run the JavaScript below from the repository root with Node, for example by piping a PowerShell literal here-string to `node`. It reuses only the existing migrated seed-test adapter, compiles a virtual module without writing application files, and uses disposable in-memory SQLite. Assertions deliberately reproduce current defects; a passing probe does not mean feature sign-off. Native/device/disk-marker operations and React/JSX are limited as described in §4. The script reflects the audited commit and may intentionally stop reproducing defects after remediation.

```javascript
const fs = require('node:fs'), path = require('node:path'), Module = require('node:module');
module.paths = Module._nodeModulePaths(process.cwd());
let bootstrap = fs.readFileSync('src/modules/currencies/__tests__/seed-currencies.test.cjs','utf8').split('beforeEach(connect);')[0];
bootstrap = bootstrap.replace('const root = path.resolve(__dirname, "../../..");','const root = path.join(process.cwd(), "src");');
bootstrap = bootstrap.replace('let sqlite;', 'let sqlite; let queryLog = []; let failSyncRead = false;');
bootstrap = bootstrap.replace('Module._load = function (request, parent, ...rest) {', `Module._load = function (request, parent, ...rest) {
 if (request === '@/infrastructure/sync') return {queueDebouncedQuickSync: keys => require('@/infrastructure/sync/quick-sync-debounce').queueDebouncedQuickSync(keys)};
 if (request === './quick-sync-device.storage') return {markQuickSyncLocalChangesPending() {}};
 if (request === 'expo-localization') return {getLocales:()=>[{languageCode:global.__auditDevice || 'en'}],useLocales:()=>[{languageCode:global.__auditDevice || 'en'}]};`);
bootstrap = bootstrap.replace('executeSync(params) {', 'executeSync(params) { queryLog.push({query,params}); if (failSyncRead && params.includes("quick_sync_enabled")) throw Error("audit sync-config read failed");');
bootstrap = bootstrap.replace('executeForRawResultSync(params) {', 'executeForRawResultSync(params) { queryLog.push({query,params}); if (failSyncRead && params.includes("quick_sync_enabled")) throw Error("audit sync-config read failed");');
const body = String.raw`
const {performance}=require('node:perf_hooks');
const pref=require('@/infrastructure/localization/services/language-preference.service');
const bg=require('@/infrastructure/localization/services/background-localization.service');
const {translations}=require('@/infrastructure/localization/translations');
function output(id,value){console.log(id,JSON.stringify(value));}
connect(); queryLog=[];
assert.equal(pref.getLanguagePreference(),'system'); pref.setLanguagePreference('es',database);
const initialLog=[...queryLog];
output('A-sql',{migrations:journal.entries.length,sqlite:sqlite.prepare('SELECT sqlite_version() AS v').get().v,statements:initialLog.length,sql:initialLog.map(q=>q.query),plans:initialLog.filter(q=>/^select/i.test(q.query)).map(q=>sqlite.prepare('EXPLAIN QUERY PLAN '+q.query).all(...q.params).map(r=>r.detail))});
let notices=[];const unsubscribe=pref.subscribeToLanguagePreference(value=>notices.push(value));
sqlite.exec("CREATE TRIGGER audit_pref_fail BEFORE INSERT ON settings WHEN NEW.key='app_language_preference' BEGIN SELECT RAISE(ABORT,'audit write failed'); END;");
assert.throws(()=>pref.setLanguagePreference('fil',database));assert.equal(pref.getLanguagePreference(database),'es');assert.deepEqual(notices,[]);sqlite.exec('DROP TRIGGER audit_pref_fail');
output('B-write-rollback',{persisted:pref.getLanguagePreference(database),notices});
failSyncRead=true;assert.throws(()=>pref.setLanguagePreference('fil',database));failSyncRead=false;
assert.equal(pref.getLanguagePreference(database),'fil');assert.deepEqual(notices,[]);output('C-committed-then-sync-error',{persisted:'fil',notices,reported:'throws after commit'});unsubscribe();
queryLog=[];for(let i=0;i<100;i++)assert.equal(bg.getEffectiveAppLocale(database),'fil');output('D-background-reads',{calls:100,selects:queryLog.length});
// Independent signed ledger fixture; language changes must preserve all columns.
const now=new Date(2026,11,2,12).getTime();
sqlite.prepare('INSERT INTO account_types (id,name,account_group,created_at,updated_at) VALUES (?,?,?,?,?)').run('audit-type','Cash','asset',now,now);
sqlite.prepare('INSERT INTO accounts (id,account_type_id,name,currency_code,opening_balance_minor_units,opening_balance_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)').run('audit-account','audit-type','Wallet','PHP',100000,now,now,now);
const insert=sqlite.prepare('INSERT INTO transactions (id,account_id,type,currency_code,amount_minor_units,original_amount_minor_units,exchange_rate_scaled,occurred_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)');
insert.run('income','audit-account','income','PHP',25000,null,null,now,now,now);insert.run('expense','audit-account','expense','PHP',-10000,null,null,now,now,now);insert.run('refund','audit-account','expense','PHP',2000,null,null,now,now,now);insert.run('fx','audit-account','expense','USD',-5600,-100,560000,now,now,now);
const readMoney=()=>sqlite.prepare('SELECT * FROM transactions ORDER BY id').all();const before=readMoney();for(const language of ['en','fil','es','system'])pref.setLanguagePreference(language,database);assert.deepEqual(readMoney(),before);
const balance=sqlite.prepare('SELECT (SELECT opening_balance_minor_units FROM accounts WHERE id=?) + SUM(amount_minor_units) AS value FROM transactions WHERE account_id=?').get('audit-account','audit-account').value;assert.equal(balance,111400);output('E-money-preserved',{balanceMinorUnits:balance,rows:before.length,allFieldsUnchanged:true});
// Minimal hook/JSX runner: real callbacks and services; no native rendering.
const serviceLoader=Module._load;let current=null;const jsx=(type,props)=>({type,props:props||{}});
const react={createContext:initial=>({Provider:'Provider',initial}),useState(initial){const owner=current,index=owner.index++;if(!(index in owner.state))owner.state[index]=typeof initial==='function'?initial():initial;return [owner.state[index],value=>{owner.state[index]=typeof value==='function'?value(owner.state[index]):value}]},useMemo:fn=>fn(),useCallback:fn=>fn,useEffect(fn){current.effects.push(fn)},useRef(initial){const owner=current,index=owner.index++;if(!(index in owner.state))owner.state[index]={current:initial};return owner.state[index]}};
let localizationValue,frames=[],pendingErrors=[];let haptics=0;let cancelled=0;
const theme={colors:new Proxy({},{get:()=> '#123456'}),spacing:{xxs:2,xs:4,sm:8,md:12,lg:16,xl:24,xxxl:48},borderRadius:{large:16,medium:8,round:99},typography:{fontSize:{xs:12,sm:14,base:16},fontWeight:{bold:'700',semibold:'600'}}};
Module._load=function(request,parent,...rest){
 if(request==='react')return react;if(request==='react/jsx-runtime')return {jsx,jsxs:jsx};
 if(request==='react-native')return {...Object.fromEntries(['ActivityIndicator','FlatList','Pressable','Text','TextInput','View'].map(k=>[k,k])),StyleSheet:{create:x=>x,hairlineWidth:1},useWindowDimensions:()=>({width:320})};
 if(request==='lucide-react-native')return Object.fromEntries(['Check','Languages','Search','Smartphone'].map(k=>[k,k]));
 if(request==='react-native-safe-area-context')return {useSafeAreaInsets:()=>({bottom:0,top:0})};
 if(request==='@/components')return {InfoModal:'InfoModal',ModalScreenHeader:'ModalScreenHeader'};
 if(request==='@/constants/layout')return {getResponsiveGutter:()=>16,LAYOUT_DIMENSIONS:{maxContentWidth:800}};
 if(request==='@/hooks/use-app-theme')return {useAppTheme:()=>theme,useThemeStyles:factory=>factory(theme)};
 if(request==='@/infrastructure/localization')return {...require('@/infrastructure/localization/constants/localization.constants'),...require('@/infrastructure/localization/utils/filter-languages'),useLocalization:()=>localizationValue};
 if(request==='@/modules/settings/services/sound-and-haptics.service')return {triggerHaptic:()=>{haptics++}};
 if(request==='@/utils/schedule-after-paint')return {scheduleAfterPaint:fn=>{const task={fn,cancelled:false};frames.push(task);return ()=>{task.cancelled=true;cancelled++}}};
 return serviceLoader.call(this,request,parent,...rest);
};
function mount(fn){const owner={state:[],index:0,effects:[],cleanups:[],fn};owner.render=()=>{owner.index=0;owner.effects=[];current=owner;owner.tree=fn();for(const effect of owner.effects){const cleanup=effect();if(cleanup)owner.cleanups.push(cleanup)}return owner.tree};owner.unmount=()=>owner.cleanups.forEach(fn=>fn());owner.render();return owner}
function descendants(node){if(!node||typeof node!=='object')return [];return [node,...[node.props?.children].flat(Infinity).flatMap(descendants)]}
function list(owner){return descendants(owner.tree).find(x=>x.type==='FlatList').props}
function row(owner,key){const props=list(owner);return props.renderItem({item:props.data.find(x=>x.key===key)})}
function flush(){const jobs=frames;frames=[];for(const job of jobs)if(!job.cancelled){try{job.fn()}catch(e){pendingErrors.push(e.message)}}}
const {LocalizationProvider}=require('@/infrastructure/localization/localization-provider');
const {LanguageScreen}=require('@/modules/localization/screens/language-screen');
global.__auditDevice='es';pref.setLanguagePreference('en',database);
const provider=mount(()=>LocalizationProvider({children:null}));localizationValue=provider.tree.props.value;
const screen=mount(()=>LanguageScreen());
const description=descendants(row(screen,'system')).find(x=>x.type==='Text'&&String(x.props.children).startsWith('Currently')).props.children;
assert.equal(description,'Currently English');output('F-system-description',{device:'es',explicitPreference:'en',systemRow:description,actualSystemLocale:pref.resolveSupportedLocale('system','es')});
// A failed local upsert leaves every row disabled and no pending reset task.
sqlite.exec("CREATE TRIGGER audit_pref_fail BEFORE INSERT ON settings WHEN NEW.key='app_language_preference' BEGIN SELECT RAISE(ABORT,'audit write failed'); END;");
row(screen,'fil').props.onPress();screen.render();flush();screen.render();assert.equal(row(screen,'en').props.disabled,true);assert.equal(frames.length,0);output('G-screen-write-failure',{errors:pendingErrors,allChoicesDisabled:row(screen,'en').props.disabled,pending:screen.state[2],selectedState:row(screen,'fil').props.accessibilityState,persisted:pref.getLanguagePreference(database),queuedRecovery:frames.length});sqlite.exec('DROP TRIGGER audit_pref_fail');
// Invoke the same rendered handler twice before React commits.
frames=[];pendingErrors=[];const rapid=mount(()=>LanguageScreen());const handler=row(rapid,'fil').props.onPress;queryLog=[];handler();handler();flush();const updates=queryLog.filter(q=>/^insert/i.test(q.query)&&q.params[0]==='app_language_preference').length;assert.equal(updates,2);flush();output('H-rapid-tap',{upserts:updates,haptics});
// Old deferred write survives unmount/remount (the production replacement mechanism).
frames=[];pref.setLanguagePreference('en',database);localizationValue={...localizationValue,preference:'en'};const old=mount(()=>LanguageScreen());row(old,'es').props.onPress();old.unmount();pref.setLanguagePreference('fil',database);require('@/infrastructure/database/database-replacement').announceDatabaseReplacement();flush();assert.equal(pref.getLanguagePreference(database),'es');flush();output('I-replacement-race',{replacementPreference:'fil',afterOldQueuedCallback:pref.getLanguagePreference(database),cancelHandlesInvoked:cancelled});
// Provider remount refreshes DB-backed locale; do not flag restore as stale.
const fresh=mount(()=>LocalizationProvider({children:null}));assert.equal(fresh.tree.props.value.locale,'es');output('J-remount',{locale:fresh.tree.props.value.locale});
Module._load=serviceLoader;sqlite.close();
`;
const compiled=new Module(path.join(process.cwd(),'.localization-audit-host.cjs'),module);compiled.filename=path.join(process.cwd(),'.localization-audit-host.cjs');compiled.paths=Module._nodeModulePaths(process.cwd());compiled._compile(bootstrap+'\n'+body,compiled.filename);
```

## Appendix B. Catalog parity and translator construction probe

Run from the repository root with Node. This uses production catalogs and installed `i18n-js`; timing includes constructor work only. It does not time a React/native transition.

```javascript
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const { performance } = require('node:perf_hooks');
const { I18n } = require('i18n-js');
const assert = require('node:assert/strict');
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function(request, parent, ...rest) {
  return originalResolve.call(this,
    request.startsWith('@/') ? path.join(process.cwd(), 'src', request.slice(2)) : request,
    parent, ...rest);
};
require.extensions['.ts'] = (mod, file) => mod._compile(
  ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
    esModuleInterop: true,
  }}).outputText, file);
const { translations } = require('@/infrastructure/localization/translations');
function flatten(object, prefix = '', result = {}) {
  for (const [key, value] of Object.entries(object)) {
    const full = prefix ? prefix + '.' + key : key;
    if (typeof value === 'string') result[full] = value;
    else flatten(value, full, result);
  }
  return result;
}
const placeholders = value => [...new Set(
  [...value.matchAll(/%\{([^}]+)\}/g)].map(match => match[1]))].sort();
const english = flatten(translations.en);
for (const locale of ['en', 'fil', 'es']) {
  const rows = flatten(translations[locale]);
  assert.deepEqual(Object.keys(rows).sort(), Object.keys(english).sort());
  const translator = new I18n(translations);
  translator.locale = locale;
  translator.enableFallback = false;
  for (const key of Object.keys(english)) {
    assert.ok(rows[key].trim());
    assert.deepEqual(placeholders(rows[key]), placeholders(english[key]));
    const options = Object.fromEntries(placeholders(english[key]).map(name =>
      [name, name === 'count' ? 2 : 'AUDIT']));
    const result = translator.t(key, options);
    assert.doesNotMatch(result, /\[missing|\[translation missing|%\{/);
  }
  console.log('catalog', JSON.stringify({locale, keys: Object.keys(rows).length,
    sameAsEnglish: Object.keys(rows).filter(key => rows[key] === english[key]).length}));
}
const times = [];
for (let index = 0; index < 12; index++) {
  const start = performance.now();
  const translator = new I18n(translations);
  translator.defaultLocale = 'en';
  translator.enableFallback = true;
  translator.locale = ['en', 'es', 'fil'][index % 3];
  times.push(performance.now() - start);
}
console.log('constructorHostMs', times.map(value => +value.toFixed(2)));
console.log('medianHostMs', [...times].sort((a, b) => a - b)[6]);
```

## Appendix C. Existing validation commands

```powershell
npx tsc --noEmit

node --test src/infrastructure/localization/__tests__/localization.test.cjs src/modules/notifications/__tests__/localization-delivery.test.cjs src/modules/currencies/__tests__/currency-preferences.test.cjs src/modules/settings/__tests__/replacement-cache-invalidation.test.cjs src/modules/onboarding/__tests__/onboarding.test.cjs
# Observed: 16 passed; Onboarding file failed before assertions (LOC-V01).

node --test src/utils/__tests__/currency.test.cjs src/utils/__tests__/currency-exchange-snapshot.test.cjs src/modules/settings/__tests__/deferred-preference-writes.test.cjs
# Observed: 24 passed, 0 failed.

node --test src/modules/onboarding/__tests__/onboarding.test.cjs
# Observed independently: migration JSON loader failure before assertions.
```
