# Settings audit — v1.8.0

**Date:** December 2, 2026 — Asia/Manila
**Reviewed commit:** `1d8abe86ddc05010aa5f63ea444d405f8b5854fc`

**Working tree:** Clean before investigation. This pass adds only this report.

**Stage:** Code-level remediation & policy settlement complete (`SET-F01`–`SET-F10` fixed, `Q-SET01`–`Q-SET04` settled, Settings row containment and follow-up source risks hardened with 101/101 migrated-SQLite/host regressions + `npx tsc --noEmit` passing; physical-device §7 layout/screen-reader, native telemetry/haptics, end-to-end money fixture, and 60–120fps profiling acceptance remain pending for final release sign-off).

**Result:** **READY FOR CODE-LEVEL FEATURE SIGN-OFF (Physical Device Verification Pending for Final Release Sign-Off).** All ten audited Settings findings (`SET-F01`–`SET-F10`), all four product policy questions (`Q-SET01`–`Q-SET04`), and all host-fixable source risks are resolved and covered by durable migrated-SQLite/host regressions (`101/101` passing; `npx tsc --noEmit` exit `0`); no ledger arithmetic defect was demonstrated. Physical-device §7 visual/keyboard/TalkBack/VoiceOver acceptance, native Firebase consent/haptics verification, and release-build 60–120fps profiling remain required before final release sign-off.

This documentation-only audit follows [AUDIT_CHECKLIST.md](../AUDIT_CHECKLIST.md) and [AGENTS.md](../../AGENTS.md), Sections 17–21. Production code, permanent tests, migrations, dependencies, release notes, versions and commits are unchanged. Proposed corrections below are recommendations. Layout findings and the native acceptance matrix are included in this report.

The exact [Expo SDK 57 reference](https://docs.expo.dev/versions/v57.0.0/) was consulted. `package.json` declares Expo `~57.0.25`, React Native `0.86.3` and application version `1.8.0`. Host probes establish application execution paths, not native SDK behavior or measured frame rate.

## 1. Existing audit inventory and priority decision

Checked all 18 existing Markdown documents under `audits/` for scope, recorded status, finding/disposition sections, evidence limits and next-feature recommendations. These are historical claims, not a repeat certification of the older features. Later remediation records take precedence over retained investigation text.

| Existing document | Recorded disposition and relevance |
| --- | --- |
| [Audit checklist](../AUDIT_CHECKLIST.md) | Requires independent fixtures, real service/callback evidence, lifecycle/recovery, performance and unified text-layout review. |
| [Transactions](transactions-audit-v1.8.0.md) | Signed off as recorded; owns financial writes, signs, transfers, fees and refresh ownership. Settings must not change stored financial meaning. |
| [Accounts](accounts-audit-v1.8.0.md) | Signed off as recorded; owns account/pocket resolution, archive behavior and derived balances. Default selection must use its public services. |
| [Dashboard](dashboard-audit-v1.8.0.md) | Ready as recorded; consumes layout, nickname and privacy settings. Its explicit inspection exception remains unchanged. |
| [Google Drive Backup](google-drive-backup-audit-v1.8.0.md) | Signed off after transport changes. Reset coordination is shared, but does not prove preference cache invalidation. |
| [Categories](categories-audit-v1.8.0.md) | Functional sign-off with native/performance follow-up; preserve built-in catalog and lifecycle policies. |
| [Budgets](budgets-audit-v1.8.0.md) | BUD-F01–F14 resolved as recorded, with release-device follow-up. Existing privacy policy is not reopened. |
| [Credit Cards](credit-cards-audit-v1.8.0.md) | Ready as recorded, with accepted policies and release-candidate checks. Default-account pickers should retain lightweight selection reads. |
| [Scheduled Transactions](scheduled-transactions-audit-v1.8.0.md) | Ready with explicit scale/polish deferrals. Preserve its intentional amount visibility. |
| [Calendar](calendar-audit-v1.8.0.md) | CAL-F01–F12 resolved as recorded. Settings changes must not introduce unrelated financial or schedule work. |
| [Subscriptions](subscriptions-audit-v1.8.0.md) | Signed off as recorded; historical queue proceeds to Reports. |
| [Reports](reports-audit-v1.8.0.md) | REP-F01–F14/policies resolved as recorded; subsequent queue proceeds through Goals, Import and Backup. |
| [Goals](goals-audit-v1.8.0.md) | Code sign-off as recorded; native notification/accessibility/performance acceptance remains separate. |
| [Data Import](data-import-audit-v1.8.0.md) | Code sign-off with device acceptance pending; workspace replacement matters to deferred Settings writes. |
| [Local Backup](local-backup-audit-v1.8.0.md) | LB-F01–F09 resolved/accepted as recorded, device acceptance pending; database remounts do not unload JavaScript module caches. |
| [Global Search / Quick Entry](global-search-quick-entry-audit-v1.8.0.md) | Code sign-off with device acceptance pending. Gesture, Search and alternate-entry policies remain authoritative. |
| [Notifications / Reminders / Widgets](notifications-reminders-widgets-audit-v1.8.0.md) | Latest reviewed scope: NW-F01–F11 and policies resolved as recorded. Its following queue explicitly starts Settings/currencies/localization/security/onboarding. |
| [Historical text-layout review](text-layout-review-v1.8.0.md) | Records the same queue. No new layout-only document is created or appended. Historical readiness does not establish native acceptance here. |

**Selected priority: Settings.** This is the first remaining feature in the latest documented queue. It controls app-wide preferences and a destructive reset; failures can cross already-reviewed feature boundaries. This focused audit covers Settings and its public entry-point contracts. It does **not** sign off the complete Currency, Language/localization, Security/App Lock or Onboarding implementations merely because Settings opens them.

**Following fresh-feature queue:** Currencies → Language/localization → Security/App Lock → Onboarding, then Notes, Chat with Kai, Pro/ads and remaining support features/catalogs, including Labels. Existing native acceptance gaps stay with their original reports. The ordering within the previously grouped Settings scope is a recommendation; changing financial denomination/formatting has wider consequences than an isolated support screen.

## 2. Contracts, ownership and entry points

Expected contracts:

1. Preference changes persist locally without waiting for cloud sync. Persistence failure must leave a truthful, recoverable UI and consistent service snapshots.
2. Default account and pocket identify one location; save/clear both together. Missing, archived or mismatched locations must not route money into an unrelated pocket.
3. Restore, reset and workspace changes invalidate prior preference snapshots and prevent old queued UI work from changing the new workspace.
4. Reset requires the confirmation phrase, prevents duplicate execution, coordinates with snapshots/sync and preserves its documented external-file/cloud boundaries.
5. Closed modals do not mount expensive domain hooks. Navigating away cancels pending modal/navigation work.
6. Financial balances and historical currencies stay unchanged when changing nickname, appearance, input preferences or app language.
7. Controls, errors and accessibility output work in English, Filipino and Spanish. Narrow widths, large text and the keyboard must not hide essential actions.
8. Navigation, scrolling and interactions target 60–120fps, with JS work within approximately 8.3–16.6ms per frame. Delayed synchronous work still occupies the JS thread.

| Surface / owner | Actual path and relevant consumers |
| --- | --- |
| Settings route | [Route](../../src/app/settings.tsx) → public `@/modules/settings` entry → [SettingsScreen](../../src/modules/settings/screens/settings-screen.tsx). Route is a thin adapter. |
| Preferences | Feature hooks → focused services → [persistSettingsEntries](../../src/modules/settings/services/persist-settings.service.ts) → [settings repository](../../src/modules/settings/repositories/settings.repository.ts) → Drizzle/SQLite `settings`. Persistence queues background Quick Sync after the local writes. |
| Defaults | [useDefaultAccounts](../../src/modules/settings/hooks/use-default-accounts.ts) → default-account services/repository; display getters call public Accounts `resolveAccountLocation`. [Picker adapter](../../src/modules/settings/components/settings-default-account-picker-modal.tsx) mounts `useAccounts` only while the parent opens it. |
| Reset | [useResetData](../../src/modules/settings/hooks/use-reset-data.ts) → [resetAppData](../../src/modules/settings/services/reset-app-data.service.ts) → Quick Sync replacement gate → snapshot lock → transactional [deleteAllUserData](../../src/modules/settings/repositories/reset-data.repository.ts), tracking invalidation, managed-file cleanup and replacement announcement. |
| Experience/layout | [useExperiencePreferences](../../src/modules/settings/hooks/use-experience-preferences.ts) → cached/batched [experience services](../../src/modules/settings/services/experience-preferences.service.ts). Shared consumers include app shell, sidebar, More Features, Dashboard and Transaction form preferences. |
| Privacy | [Privacy service](../../src/modules/settings/services/privacy-mode.service.ts) / hook feed app shell, Dashboard cards, Transactions and other feature displays. Settings' Security section also exposes telemetry choices; Stealth Mode is a shared consumer contract, not a new row on this screen. |
| Telemetry | [Settings service](../../src/modules/settings/services/telemetry-settings.service.ts), hook and [processor](../../src/modules/settings/components/telemetry-processor.tsx) → infrastructure consent adapter. SQL, in-memory consent and native collection are separate stages. |
| Appearance | [Theme picker](../../src/modules/settings/components/theme-picker-modal.tsx) → theme controller / SQLite-backed preference storage; public Hex Colors and Pro capabilities. Theme previews are presentation fixtures, not ledger values. |
| Security | Parent summary and public Security modal each call `useSecuritySettings`; credential details remain owned by Security. Opening the row is not a security certification. |
| Other destinations | Language, Currency Setup, Import, Local Backup, Drive Backup, Kai Knowledge, Reminder Settings, Android Widgets, Pro/restore purchases, support, policies, version history and developer diagnostics use their existing public components/routes. |

Architecture positives: no direct SQLite/Drizzle calls in the Settings screen; cross-feature UI/services use public entry points; style factories are at module scope. Settings persistence and reset are meaningful workflows, so their service layer is justified. The reset repository is a deliberate cross-domain destructive operation, not a precedent for ordinary features to query each other's tables.

## 3. Actions, data relationships and recovery review

| Action/state | Current implementation and assessment |
| --- | --- |
| Open/refocus Settings | Multiple preference hooks initialize during render. Defaults are cached, but location getters execute account/pocket SQL each time they are read. Security refreshes asynchronously. No unified load/error/retry contract covers these initial preference reads. SET-F06. |
| Open a default picker / choose None | Parent conditionally mounts the picker. Save writes the account ID then pocket ID; None deletes both. Normal-path tests pass. An injected second-write failure leaves a mixed pair and stale cache. SET-F02. |
| Resolve changed/archived defaults | Public Accounts resolver returns null for a missing/archived account and falls back to the parent account for an invalid, archived or mismatched pocket. This limits the partial-save consequence; the audit does not claim an invalid pocket is actually posted to. |
| Nickname edit/save/cancel | UI limits input to 40 characters; service trims/clears empty input. Save is synchronous and has no error/pending UI; dismiss handlers do not explicitly dismiss the keyboard. The service itself has no length bound. SET-F08/F09; service validation is a follow-up, not a reproduced oversized-input defect. |
| Search / guide / layout / form-field preferences | Shared service snapshots batch settings and cache them. Hooks optimistically update and schedule persistence, without cancelling or checking the originating workspace. Some schedule writes inside React state updater functions. SET-F04. |
| Haptics / sound | Master/category preferences are stored in one JSON row and shared with transaction/calculator/alert feedback. Caches avoid repeat SQL, but survive database replacement. Closed sheets remain subscribed. Test playback success is not device evidence. SET-F01/F06/F09. |
| Kai mode / gestures | Mode and shake values use focused services and subscriptions; invalid values fall back to Review/Disabled. Gestures' shake suppression retains the previous audit's policy. Complete Chat parsing and hardware sensor behavior are outside this Settings pass. |
| Usage analytics / crash reports | Switches optimistically update, then persist after paint. Services publish cache values before writes and return enabled defaults on SQL read failure. SET-F03/F04/F10. |
| Theme/system/custom theme | Existing controller applies appearance changes; picker checks Pro before applying a custom theme, but saves its custom draft first. Existing draft retention and premium policies need clarification rather than assuming this is an entitlement bypass. |
| Reset success/error/retry | Phrase guard is in the modal; pending disables its actions after render. Hook lacks immediate re-entry protection. Service already coordinates with sync, uses a SQL transaction, attempts FK restoration and treats managed-file cleanup as best effort. Existing tests verify those coordination paths. SET-F05. |
| Reset external boundaries | Reset clears app-managed backups and attachment storage; external exported files/cloud copies are outside that cleanup. Built-in catalog rows and currency catalog behavior differ from user rows. Security credentials and theme KV mirrors are not explicitly cleared by this service; see policy questions. |
| Search/deep-link target | `target` and `openModal` scroll/highlight a setting then schedule a nested modal or `/support` navigation. The nested timer is not cancelled by the actual effect cleanup. SET-F07. |
| Restore purchases / links / diagnostics | Existing purchase action reports success/failure and busy state; URL rejection displays a toast. Developer options use the existing build/runtime gate. No purchase, external navigation or destructive reset was performed during this audit. |
| Restore/reset/workspace switch | DatabaseProvider remounts consumers after replacement. That resets React state, but not module variables or outstanding animation-frame callbacks. SET-F01/F04. |

Persistence relationships: `settings.key` is the primary key; default IDs are string values rather than foreign keys. Accounts/pockets own archive and membership validity. Reset deletes finance/import/schedule/attachment relationships in a transaction and preserves selected built-ins; filesystem cleanup and cloud connection changes cannot be rolled back by that SQL transaction. Preference writes queue sync after local persistence; the probes stub that queue and native consent so they cannot upload or change the user's account.

Independent financial fixture for later integration acceptance: PHP asset A opens at 10,000 minor units; pocket P receives an internal allocation of 3,000; asset B opens at 5,000. Setting the expense default to A/P and income default to B changes **zero** ledger rows and leaves combined account balances at 15,000. A later expense of 250 through the normal transaction service produces one expense and reduces the combined balance to 14,750; an income of 1,000 to B raises it to 15,750. Do not add the pocket balance again to combined assets. This complete money fixture was **specified, not executed** in this Settings pass; existing financial sign-offs are retained.

## 4. Executed validation and evidence limits

| Check | Observed result | What it proves / limits |
| --- | --- | --- |
| Settings/defaults, Settings walkthrough, Security, currency-preference and localization suites | **34/34 tests passed**, zero failures/skips. | Existing service/default/reset-repository behavior, mocked credential lifecycle, formatting/language basics and walkthrough keys. Does not establish native modal/accessibility behavior. |
| Replacement workflows and telemetry suites | **15/15 tests passed**, zero failures/skips. | Existing reset/restore coordination and ordinary consent/event filtering. Does not cover the newly probed preference failures. |
| `npx tsc --noEmit` | **Exit 0.** | Current TypeScript integrity. No production code was changed. |
| Appendix A probes A–D | Reproduced stale privacy/sound caches, partial default pair, and rejected-write cache divergence. | Actual production services/repositories, Drizzle and disposable SQLite, with injected database failures. |
| Probe E | After unmount and replacement announcement, old Search preference job overwrote replacement value `true` with `false`. | Actual hook callback/services; hook lifecycle and after-paint queue controlled by the host. Not a mounted React Native test. |
| Probe F | Same reset callback invoked twice before completion called the stubbed reset service twice. | Actual `useResetData` callback; reset service itself deliberately stubbed. No files, credentials or cloud data reset. |
| Probe G | 100 experience snapshot reads executed **1 SELECT**; plan used `sqlite_autoindex_settings_1`, without a temp B-tree. | Cache/batch behavior of the actual service/repository. Does not time the complete screen. |
| Probe H | Three reads of both default-location getters executed **12 SELECTs**, four per simulated render with two pockets. | Actual hook getters and Accounts resolver/repositories. Does not count actual native screen renders. |
| Probe I | All **173 literal `t("…")` keys** found in Settings source exist in `en`, `fil` and `es`. | AST/key existence check; excludes dynamic keys, hardcoded strings, translation quality and rendered text geometry. |
| Probe J | With both persisted telemetry choices `false`, an injected SELECT failure returned both choices `true`. | Actual preference service's fallback. Native consent adapter was stubbed; no actual collection or transmission measured. |
| Probe K | One child timer survived effect cleanup and invoked `/support` navigation afterwards. | Extracted production `useEffect` with controlled dependencies/timers; full screen not mounted. |
| Native device availability | `adb devices -l` returned no connected devices. | No native screenshots, screen-reader acceptance or release-build profiling performed. |

Probe runtime: Node `v22.23.5`, host SQLite `3.54.1`, all **54** journal migrations applied to `:memory:`. Assertions deliberately confirm the current undesirable behavior; a successful probe run does **not** mean those behaviors pass acceptance. Appendix A preserves the runnable reproduction without adding a permanent test/helper file.

Executed existing suites:

```powershell
node --test src/modules/settings/__tests__/default-accounts.test.cjs src/modules/walkthrough/__tests__/settings-walkthrough.test.cjs src/modules/security/__tests__/security.test.cjs src/modules/currencies/__tests__/currency-preferences.test.cjs src/infrastructure/localization/__tests__/localization.test.cjs
node --test src/modules/google-drive-backup/__tests__/replacement-workflows.test.cjs src/infrastructure/telemetry/__tests__/telemetry.test.cjs
npx tsc --noEmit
```

## 5. Prioritized findings and mandatory four-question gates

Priority: **P1** = address before release because privacy/workspace isolation can be violated; **P2** = correctness, recovery, performance or accessibility correction before feature sign-off. Evidence labels separate database execution, controlled host callbacks and source-only/native-pending risks. No production fixes are implemented here.

### SET-F01 — P1 [FIXED] — Privacy and feedback caches survive database replacement

**Evidence: executed migrated-SQLite reproduction, probe A.** [Privacy service](../../src/modules/settings/services/privacy-mode.service.ts), lines 9–39; [sound/haptics service](../../src/modules/settings/services/sound-and-haptics.service.ts), lines 47–100.

1. **Actual problem:** Warm both caches with `false`, replace their persisted values with `true`, then announce replacement. Context-free reads still return `false`; explicit-context reads return `true`. A restored workspace that requests masking can display with the previous workspace's unmasked setting. Sound/haptics can similarly ignore restored preferences in either direction.
2. **Cause/path:** Hooks and feedback services use module caches. Neither service subscribes to replacement. DatabaseProvider remounts React descendants, leaving the module caches alive. Experience/defaults/telemetry already have replacement invalidation, so this is a specific omission rather than a missing app-wide mechanism.
3. **Smallest fix:** Reuse the existing database-replacement subscription in these two services to invalidate cached state. Ensure mounted consumers see the correct new snapshot through the established remount/public notification contract; do not add a global preference provider.
4. **Regression proof:** Warm both directions, replace/reset/switch workspace, remount consumers and verify mask/accessibility output and master/category feedback preferences. Include cache reads without a transaction context. Keep Dashboard's intentional inspection exception intact.
5. **Resolution (FIXED — December 2, 2026):**
   - Added `invalidatePrivacyModeCache()` and `cachedPrivacyModeDb` identity tracking in [privacy-mode.service.ts](../../src/modules/settings/services/privacy-mode.service.ts), subscribed to `subscribeToDatabaseReplacement` from [database-replacement.ts](../../src/infrastructure/database/database-replacement.ts), and cleared the cache when writes execute against an explicit `DbContext`.
   - Added `invalidateSoundAndHapticsCache()` and `cachedPreferencesDb` identity tracking in [sound-and-haptics.service.ts](../../src/modules/settings/services/sound-and-haptics.service.ts), subscribed to `subscribeToDatabaseReplacement`, and cleared the cache on explicit-context writes while preserving the reusable `audioPlayerInstance` handle.
   - Added durable migrated-SQLite regression suite [replacement-cache-invalidation.test.cjs](../../src/modules/settings/__tests__/replacement-cache-invalidation.test.cjs) (5/5 passing; 54/54 passing across Settings, Security, Currencies, Localization, Replacement Workflows, and Telemetry suites; `npx tsc --noEmit` exit 0) verifying both directions (`false ↔ true`), full reset (`deleteAllUserData`), `triggerHaptic` gating, remounted hook state + partial sub-toggle updates, and $O(1)$ invalidation with 1 indexed primary-key SELECT (`sqlite_autoindex_settings_1`) per cache after replacement. Release notes intentionally skipped per user instruction.

Performance: invalidation is O(1); first subsequent reads add one bounded settings lookup per cache, then reuse it. No ledger query or per-frame listener is needed.

### SET-F02 — P2 [FIXED] — Default account/pocket saves are not atomic

**Evidence: executed migrated-SQLite reproduction, probe B.** [Default services](../../src/modules/settings/services/default-accounts.service.ts), lines 79–108 → `persistSettingsEntries` → `saveSettingsEntries`, lines 32–60.

1. **Actual problem:** Start with `account-old/pocket-old`; inject failure when inserting the pocket key while choosing `account-new/pocket-new`. The account key commits as new, pocket remains old, the primed cache remains old, and subscribers receive no notification.
2. **Cause/path:** Repository loops through independent writes. Default setters supply no transaction when called from Settings, so the second failure cannot undo the first. Account resolution later rejects a mismatched pocket and falls back to the account; this audit does not claim corrupted transaction membership.
3. **Smallest fix:** Put each location save/clear inside a service-owned transaction when no existing transaction context is supplied. Keep caller-owned transaction support; publish cache/listener/sync effects after successful commit. Avoid changing every unrelated settings operation.
4. **Regression proof:** Inject failure on second upsert and second delete for both expense/income defaults. Assert both keys, cached snapshot and subscriber/sync counts stay unchanged. Verify ordinary account/pocket selection, None, archived/missing pocket fallback and the independent money fixture.
5. **Resolution (FIXED — December 2, 2026):**
   - Added private `persistDefaultLocation(entries, context)` helper in [default-accounts.service.ts](../../src/modules/settings/services/default-accounts.service.ts) that wraps both key writes (`saveSettingsEntries`) in a synchronous `db.transaction((tx) => ...)` when no caller `context` is provided, and publishes `queueDebouncedQuickSync` + `notifyListeners()` only after successful commit.
   - Preserved caller-owned `DbContext` / `tx` support via `persistSettingsEntries(entries, context)` for cross-module callers (`deleteAccount`, `archivePocket`, `deletePocket`, `workspace.service.ts`) without nested transactions or changes to unrelated settings operations.
   - Added durable migrated-SQLite regression suite [default-accounts-atomicity.test.cjs](../../src/modules/settings/__tests__/default-accounts-atomicity.test.cjs) (6/6 passing; 60/60 passing across Settings/Security/Currencies/Localization/Replacement/Telemetry suites; `npx tsc --noEmit` exit 0) covering injected second-upsert failures, second-delete (`None`) failures, pocket-to-parent-only failures, caller-owned transaction commit/rollback, archived/missing pocket fallback, and ledger balance invariance. Release notes intentionally skipped per user instruction.

Performance: two bounded writes remain two bounded writes, with one transaction boundary. No new account balance calculation is required.

### SET-F03 — P2 [FIXED] — Rejected writes leave global caches advertising unsaved values

**Evidence: executed migrated-SQLite reproductions, probes C/D; same ordering source-confirmed for sound.** Privacy setter line 47, telemetry setters lines 96/117, sound setter line 123.

1. **Actual problem:** Persist masking `true`, reject the next attempt to save `false`: SQLite retains `true`, but context-free privacy reads return `false`. Telemetry similarly reports disabled from cache while SQLite remains enabled. Other mounts and later actions can observe unsaved values.
2. **Cause/path:** Setters mutate module caches before `persistSettingsEntries`. An SQL exception exits before normal notification/native-consent updates. Optimistic hooks add another state layer without rollback/error handling.
3. **Smallest fix:** Publish shared cache/subscriber state only after a successful local write/commit. Give affected hook actions a recoverable error and either restore their optimistic state or keep the previous state until success. Keep unrelated service signatures stable where possible.
4. **Regression proof:** Fail writes in both directions for privacy, usage/crash consent and feedback JSON. Compare database, service cache, mounted UI, listener counts and consent calls; retry once successfully and confirm consistency after restart.
5. **Resolution (FIXED — December 2, 2026):**
   - Reordered cache updates to execute strictly *after* `persistSettingsEntries(...)` succeeds in [privacy-mode.service.ts](../../src/modules/settings/services/privacy-mode.service.ts), [telemetry-settings.service.ts](../../src/modules/settings/services/telemetry-settings.service.ts) (also adding `cachedPreferencesDb` tracking and `invalidateTelemetrySettingsCache()`), and [sound-and-haptics.service.ts](../../src/modules/settings/services/sound-and-haptics.service.ts), so rejected writes never poison module caches, notify subscribers, or trigger `syncTelemetryConsent`.
   - Updated [use-privacy-mode.ts](../../src/modules/settings/hooks/use-privacy-mode.ts) and [use-telemetry-privacy.ts](../../src/modules/settings/hooks/use-telemetry-privacy.ts) to avoid scheduling side effects inside React state updaters, roll back optimistic state to the persisted value on failure, expose recoverable `error` / `clearError`, and always settle `onComplete` in `finally` (preventing a stuck header spinner in `AppShell`).
   - Updated [use-sound-and-haptics.ts](../../src/modules/settings/hooks/use-sound-and-haptics.ts) to catch persistence failures safely, keep `preferences` aligned with storage, and expose `error` / `clearError` without throwing uncaught exceptions out of switch handlers.
   - Added durable migrated-SQLite regression suite [write-failure-cache-consistency.test.cjs](../../src/modules/settings/__tests__/write-failure-cache-consistency.test.cjs) (6/6 passing; 66/66 passing across Settings, Security, Currencies, Localization, Replacement Workflows, and Telemetry suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction.

Performance: ordering/error changes are O(1) and add no routine reads. Native consent must remain separate from the local financial write path.

### SET-F04 — P1 [FIXED] — Deferred preference mutations can write into a new workspace

**Evidence: controlled production-hook/SQLite reproduction, probe E.** [Experience hook](../../src/modules/settings/hooks/use-experience-preferences.ts), lines 65–322; [privacy](../../src/modules/settings/hooks/use-privacy-mode.ts) and [telemetry](../../src/modules/settings/hooks/use-telemetry-privacy.ts) hooks share uncaptured after-paint scheduling.

1. **Actual problem:** Queue `setGeneralSearch(false)`, unmount the originating hook, install replacement value `true`, announce replacement, then flush the old job. Actual services overwrite the replacement workspace with `false`.
2. **Cause/path:** Cancel handles are ignored and callbacks have no workspace/replacement generation check. Several layout/privacy actions also schedule side effects inside functional React state updaters; React replay can repeat those effects. Replay duplication is a source risk, not measured by this minimal host shim.
3. **Smallest fix:** Bind queued changes to their originating workspace/session and invalidate them on replacement. Decide the ordinary-navigation save policy first: preserve an intended same-workspace save or flush it before unmount; do not blindly cancel every user mutation on blur. Keep state updaters pure, handle persistence failure, and reuse existing cancellation/replacement primitives.
4. **Regression proof:** Queue a switch/layout edit, then restore/reset/switch workspace before execution; assert zero old-session writes, notifications or sync marks in the replacement. Verify rapid toggles, ordinary navigate-away persistence, hook replay, pending errors/retry and coalescing retain the final intended value.
5. **Resolution (FIXED — December 2, 2026; `Q-SET01` settled):**
   - Added monotonic `replacementGeneration` + `getDatabaseReplacementGeneration()` in [database-replacement.ts](../../src/infrastructure/database/database-replacement.ts) (re-exported via [src/infrastructure/database/index.ts](../../src/infrastructure/database/index.ts)), incremented synchronously before replacement listeners execute.
   - Added focused Settings coordinator [deferred-preference-write.ts](../../src/modules/settings/utils/deferred-preference-write.ts) that binds every queued `scheduleAfterPaint` write to its originating `replacementGeneration`, cancels all pending handles immediately on `subscribeToDatabaseReplacement`, coalesces rapid bursts per logical preference key (settling superseded `onSettled` callbacks), and preserves intended same-workspace writes on ordinary navigation (`Q-SET01`).
   - Updated [use-experience-preferences.ts](../../src/modules/settings/hooks/use-experience-preferences.ts), [use-privacy-mode.ts](../../src/modules/settings/hooks/use-privacy-mode.ts), and [use-telemetry-privacy.ts](../../src/modules/settings/hooks/use-telemetry-privacy.ts) to route deferred writes through `scheduleDeferredPreferenceWrite`, remove all side effects from functional React state updaters, guard post-write `setState` behind `isMountedRef`, remove redundant post-write `refresh()` calls, and expose rollback + `error` / `clearError` recovery.
   - Added durable migrated-SQLite regression suite [deferred-preference-writes.test.cjs](../../src/modules/settings/__tests__/deferred-preference-writes.test.cjs) (5/5 passing; 98/98 passing across Settings, Walkthrough, Security, Currencies, Localization, Replacement Workflows, Telemetry, and Database Snapshot suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction.

Performance: cancellation/generation checks are O(1); eliminate duplicate scheduled writes and broad refreshes. Do not introduce a root route subscription or block navigation with full-domain reads.

### SET-F05 — P2 [FIXED] — Reset callback permits concurrent submissions

**Evidence: actual hook callback with stubbed reset service, probe F.** [useResetData](../../src/modules/settings/hooks/use-reset-data.ts), lines 9–30; Settings confirm callback lines 1676–1680.

1. **Actual problem:** Two calls before the first completes invoke `resetAppData` twice. This is a host-confirmed re-entry defect, not evidence that a physical double-tap erased a newly created workspace.
2. **Cause/path:** Hook sets React `pending` but does not check an immediate ref/promise guard. Disabled modal controls update only after a render. Existing replacement locks serialize operations, rather than deduplicating the user's logical reset request.
3. **Smallest fix:** Add synchronous in-flight ownership in the hook, release it in `finally`, and keep the existing service locks. Defer the heavy operation until its busy state has painted where necessary. Do not weaken the phrase guard or replace the reset coordinator.
4. **Regression proof:** Double invoke before render and while the first operation waits; expect one service call and one replacement announcement. Inject failure, verify retry, and test keyboard/back/dismiss controls while pending. Retain existing reset/restore coordination regressions.
5. **Resolution (FIXED — December 2, 2026):**
   - Added synchronous `inFlightPromiseRef` ownership and `isMountedRef` guard in [use-reset-data.ts](../../src/modules/settings/hooks/use-reset-data.ts), deduplicating concurrent calls (returning the active promise), yielding one paint frame via `scheduleAfterPaint` before executing `resetAppData()`, releasing ownership in `finally` for clean retry on failure, and stabilizing `clearError` as a no-op while in flight.
   - Kept existing `withQuickSyncReplacement` and `withDatabaseSnapshotLock` locks intact in [reset-app-data.service.ts](../../src/modules/settings/services/reset-app-data.service.ts), added `if (resetData.pending) return;` to `onCancel` in [settings-screen.tsx](../../src/modules/settings/screens/settings-screen.tsx), and strengthened [reset-data-modal.tsx](../../src/modules/settings/components/reset-data-modal.tsx) with explicit `disabled={!isConfirmed || pending}` plus `Keyboard.dismiss()` on cancel/confirm while preserving the `RESET` phrase guard.
   - Added durable regression suite [reset-data-reentry.test.cjs](../../src/modules/settings/__tests__/reset-data-reentry.test.cjs) (4/4 passing; 46/46 passing across Settings and Replacement Workflows suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction.

Performance: O(1) guard prevents repeated destructive scans/file cleanup. It does not make the remaining synchronous reset transaction frame-safe; measure that separately.

### SET-F06 — P2 [FIXED] — Render-time SQL and closed modal work need tighter bounds

**Evidence: executed getter query count, probe H; source-confirmed modal mounts, native cost unmeasured.** Default hook lines 80–94 and Settings destructuring lines 124–125; Theme picker lines 162–240/386; Haptics/Sound sheets line 31; Security modal hooks before line 70.

1. **Actual problem:** Reading both default getters with two pocket defaults executes four SQL lookups per render, including unrelated screen state changes. Probe H records 12 queries across three simulated renders. Settings also mounts feedback sheets while closed; Theme/Security return null only after domain hooks, with a second Security refresh in addition to the parent's summary hook.
2. **Cause/path:** Getter bodies resolve accounts/pockets synchronously rather than expose a resolved snapshot. `visible` reaches already-mounted components; late returns cannot prevent prior hooks/subscriptions. Cached feedback hooks need not add SQL to still add mounted consumers and hidden work.
3. **Smallest fix:** Resolve default display locations in a cancellable refresh tied to focus, relevant account changes and replacement, then expose stable data/loading/error state. Gate expensive modal bodies at an outer visibility boundary. Reuse the parent's summary where useful without coupling credential mutation ownership.
4. **Regression proof:** Count SQL for mount/focus, unrelated rerenders and default/account changes; closed modals must mount zero domain hooks. Verify picker reopen, account/pocket rename/archive/delete, restore, initial errors/retry and resolved display text. Use React Native Profiler and release-device frame timings with 1k/10k ledger fixtures.
5. **Resolution (FIXED — December 2, 2026; native device profiling remains part of final release acceptance):**
   - Refactored [use-default-accounts.ts](../../src/modules/settings/hooks/use-default-accounts.ts) to replace render-time SQL getters with opt-in `useDefaultAccounts({ resolveLocations: true })` (passed by [settings-screen.tsx](../../src/modules/settings/screens/settings-screen.tsx)), resolving `expenseLocation` / `incomeLocation` inside a cancellable `scheduleAfterPaint` + `requestIdRef` pass tied to focus (`useFocusEffect`), default-account subscriptions, focused `accounts`/`pockets` table changes (`addDatabaseChangeListener`), and database replacement while exposing `locationsLoading` / `locationsError` / `refresh`. Lightweight callers (`AccountRow`, form modals) keep `resolveLocations: false` with zero location SQL or table listeners.
   - Added outer `if (!props.visible) return null;` visibility wrappers around inner `*Content` components in [theme-picker-modal.tsx](../../src/modules/settings/components/theme-picker-modal.tsx), [security-settings-modal.tsx](../../src/modules/security/components/security-settings-modal.tsx), [haptic-feedback-settings-modal.tsx](../../src/modules/settings/components/haptic-feedback-settings-modal.tsx), and [sound-effects-settings-modal.tsx](../../src/modules/settings/components/sound-effects-settings-modal.tsx) so closed modals mount zero domain hooks, subscriptions, memos, or duplicate SecureStore/biometric refreshes.
   - Added durable migrated-SQLite & host regression suite [settings-render-and-modal-bounds.test.cjs](../../src/modules/settings/__tests__/settings-render-and-modal-bounds.test.cjs) (4/4 passing; 55/55 passing across Settings and Security suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction; on-device React Native Profiler and 1k/10k frame-timing verification remain part of release-device acceptance.

Performance: location work is a fixed four primary-key lookups, each indexed, **not** an O(ledger) scan. Cold preference hooks can add up to seven direct Settings SELECTs before location reads, depending on warm shared caches; the complete screen/native call count was not measured. Fix render coupling before adding indexes or global caches.

### SET-F07 — P2 [FIXED] — Deep-link child timer survives effect cleanup

**Evidence: isolated production-effect reproduction, probe K.** Settings screen lines 181–248.

1. **Actual problem:** Run the initial 250ms target callback, clean up the effect, then advance time: a 350ms child callback remains and can navigate to `/support`. The host probe records one navigation after cleanup.
2. **Cause/path:** The async timer callback returns a child-timer cleanup function. React only receives the outer effect's return, which clears the outer/highlight timers. An awaited target measurement also has no disposed check before it schedules further work.
3. **Smallest fix:** Own every timer in the effect's scope, clear them all in its cleanup, and check a disposed/request generation after the awaited measurement. Gate route-driven effects to the relevant focused session. No shared timing abstraction is necessary.
4. **Regression proof:** Change target/unmount/blur before the outer callback, during measurement and after child scheduling. Assert no old modal opens/navigation; the latest supported target opens once and still scrolls/highlights correctly.
5. **Resolution (FIXED — December 2, 2026):**
   - Converted the target deep-link effect in [settings-screen.tsx](../../src/modules/settings/screens/settings-screen.tsx) to `useFocusEffect(useCallback(...))`, hoisted `modalTimer` into the outer effect scope, cleared all three timers (`scrollTimer`, `modalTimer`, `clearHighlightTimer`) in the focus cleanup, added `disposed` + monotonic `targetRequestIdRef` guards after `await measureTargetInAncestor(...)` and inside child timer callbacks, and wrapped measurement in `try / catch` with `itemScrollY` fallback.
   - Added durable production-effect regression suite [settings-deeplink-cleanup.test.cjs](../../src/modules/settings/__tests__/settings-deeplink-cleanup.test.cjs) (5/5 passing; 44/44 passing across `src/modules/settings/__tests__/*.test.cjs`; `npx tsc --noEmit` exit 0) covering Probe K child-timer cleanup, mid-measurement disposal, pre-250ms cleanup, mid-flight target replacement, and happy-path refocus deduplication. Release notes intentionally skipped per user instruction.

Performance: O(1) cancellation; prevents work and unexpected navigation on inactive screens. No queries or layout-measurement loop added.

### SET-F08 — P2 [FIXED] — Save failures and some accessibility/error text lack localized recovery

**Evidence: source-confirmed; native interaction not executed.** [Nickname modal](../../src/modules/settings/components/edit-nickname-modal.tsx), lines 46–63; reset hook fallback line 19; [theme card](../../src/modules/settings/components/theme-preset-card.tsx), line 42; preference hooks in SET-F03/F04.

1. **Actual problem:** Nickname Save calls a synchronous persistence callback with no catch/error state; a failure has no actionable inline retry feedback. Its dismiss accessibility label is hardcoded English. Reset's fallback error is English, and the theme-card accessibility sentence hardcodes English grammar/`theme`. All 173 literal translation keys exist, so missing-key parity alone does not detect these gaps.
2. **Cause/path:** Success-only callbacks and raw `Error.message` strings bypass the localization/error presentation contract. Optimistic deferred switches similarly expose no persistence failure state.
3. **Smallest fix:** Keep nickname draft/modal available on failure, use localized safe error/retry copy and localized accessibility labels in all three dictionaries. Keep raw diagnostic details out of ordinary translated user copy. Do not rewrite the entire error system or rename proper theme names without a product decision.
4. **Regression proof:** Inject nickname/reset/preference failures and retry in all languages; assert draft retention and no false completion. Verify screen-reader labels, error announcements and keyboard dismissal on a device. Preserve normal save/cancel behavior and key parity.
5. **Resolution (FIXED — December 2, 2026; native screen-reader acceptance remains part of release-device verification):**
   - Added localized recovery and accessibility keys (`settings.nicknameDismissAccessibility`, `settings.nicknameSaveError`, `settings.preferenceSaveError`, `resetData.resetFailed`, `themePicker.presetCardAccessibility`) across [en.ts](../../src/infrastructure/localization/translations/en.ts), [fil.ts](../../src/infrastructure/localization/translations/fil.ts), and [es.ts](../../src/infrastructure/localization/translations/es.ts).
   - Updated [edit-nickname-modal.tsx](../../src/modules/settings/components/edit-nickname-modal.tsx) to keep the modal open and preserve the user's draft with an inline `<Text accessibilityRole="alert">` retry message on save failure, use localized dismiss accessibility copy, and call `Keyboard.dismiss()` on cancel and successful save.
   - Updated [use-reset-data.ts](../../src/modules/settings/hooks/use-reset-data.ts) (`RESET_DATA_ERROR_KEY`) and [reset-data-modal.tsx](../../src/modules/settings/components/reset-data-modal.tsx) to render safe localized `t("resetData.resetFailed")` instead of raw diagnostic `Error.message` or hardcoded English text.
   - Localized [theme-preset-card.tsx](../../src/modules/settings/components/theme-preset-card.tsx) `accessibilityLabel` using `themePicker.presetCardAccessibility` + localized Light/Dark mode labels while keeping proper theme names intact.
   - Surfaced localized `settings.preferenceSaveError` alerts for preference write failures in [settings-screen.tsx](../../src/modules/settings/screens/settings-screen.tsx) (via `AppToast` for deferred switches and default account pickers), [haptic-feedback-settings-modal.tsx](../../src/modules/settings/components/haptic-feedback-settings-modal.tsx), and [sound-effects-settings-modal.tsx](../../src/modules/settings/components/sound-effects-settings-modal.tsx).
   - Added durable regression suite [settings-error-and-localization.test.cjs](../../src/modules/settings/__tests__/settings-error-and-localization.test.cjs) (4/4 passing; 53/53 passing across Settings and Localization suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction.

Performance: O(1) local presentation state and translation lookup; no per-keystroke SQL or global context required.

### SET-F09 — P2 [FIXED] — Modal touch targets and text/keyboard containment need correction and native proof

**Evidence: source-confirmed 32×32 close targets; text collision/reachability remain source risks requiring native validation.** Kai close style lines 285–293; Haptics lines 264–270; Sound lines 256–262. None supplies compensating close-button hit slop. Nickname dialog has no scroll container; Kai sheet has no scrolling content path. Reset actions remain side by side.

1. **Actual problem:** Three close buttons are below the required 44×44 effective target. Long translated headers, nickname prompt/field/actions with keyboard, and the non-scrollable Kai sheet may lose action visibility at narrow/short viewports or large system text. No actual overlap screenshot is claimed.
2. **Cause/path:** Fixed small targets, competing row siblings and non-scrollable dialogs. Hiding card overflow does not prove containment. Relevant close callbacks also omit explicit `Keyboard.dismiss()`.
3. **Smallest fix:** Enlarge effective close targets without overlapping neighbors; bound header text, allow natural reflow and provide reachable scrolling/actions where needed. Dismiss the keyboard through modal close handlers. Avoid global font shrinking, disabling text scaling or JS measurement on every keystroke.
4. **Regression proof:** Execute the full §7 matrix, capture whole dialogs and neighbors, verify actions and screen-reader focus/targets. Host style assertions may support regression coverage but cannot establish native glyph geometry or first-tap keyboard behavior.
5. **Resolution (FIXED — December 2, 2026; §7 physical-device screenshot & screen-reader verification remains part of native acceptance):**
   - Enlarged `closeButton` from `32×32` to `44×44` (`flexShrink: 0` + non-overlapping `hitSlop`) and added `Keyboard.dismiss()` on close in [kai-chat-settings-modal.tsx](../../src/modules/settings/components/kai-chat-settings-modal.tsx), [haptic-feedback-settings-modal.tsx](../../src/modules/settings/components/haptic-feedback-settings-modal.tsx), and [sound-effects-settings-modal.tsx](../../src/modules/settings/components/sound-effects-settings-modal.tsx), and added `Keyboard.dismiss()` + `minWidth: 0` / `flexShrink: 0` header bounds in [theme-picker-modal.tsx](../../src/modules/settings/components/theme-picker-modal.tsx).
   - Added bounded `ScrollView` (`keyboardShouldPersistTaps="handled"`) and outer visibility guard to [kai-chat-settings-modal.tsx](../../src/modules/settings/components/kai-chat-settings-modal.tsx) (bounding header copy and knowledge link with `minWidth: 0` / `flexShrink: 1`), added keyboard-safe `ScrollView` + wrapping action row (`flexWrap: "wrap"`, `minHeight: 44`) to [edit-nickname-modal.tsx](../../src/modules/settings/components/edit-nickname-modal.tsx), converted fixed `height: 46` Test buttons in Haptics/Sound sheets to `minHeight: 46` with padding, enabled natural wrapping (`flexWrap: "wrap"`, `minHeight: 44`) on [reset-data-modal.tsx](../../src/modules/settings/components/reset-data-modal.tsx) actions, and hardened [settings-screen.tsx](../../src/modules/settings/screens/settings-screen.tsx) row containment (`settingCopy` `minWidth: 0`, `settingDescription` `flexShrink: 1`, `iconContainer` / `rowAccessory` `flexShrink: 0`) without disabling system font scaling.
   - Added host style/contract regression suite [settings-modal-layout-targets.test.cjs](../../src/modules/settings/__tests__/settings-modal-layout-targets.test.cjs) (4/4 passing; 52/52 passing across `src/modules/settings/__tests__/*.test.cjs`; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction; native glyph geometry, keyboard first-tap, and TalkBack/VoiceOver target verification on physical devices remain required for final §7 sign-off.

Performance: native flex/min-height/scroll primitives should preserve frame budgets. Measure resulting layout/scroll behavior; do not infer 60–120fps from styles.

### SET-F10 — P1 [FIXED] — Telemetry read errors turn stored opt-outs into enabled preferences

**Evidence: executed migrated-SQLite/error-injection reproduction, probe J; native collection not exercised.** Telemetry service lines 44–82 → `initializeTelemetrySettings` → infrastructure `syncTelemetryConsent`.

1. **Actual problem:** Persist usage and crash reporting `false`, invalidate the cache, then fail the SELECT. Service returns both `true`. Initialization forwards those fallback values to the consent adapter, so a storage error is treated as permission to enable collection.
2. **Cause/path:** Catch branch returns the same enabled defaults as a genuinely absent setting and exposes no read error. The native adapter updates its in-memory consent flags before awaiting platform APIs. Actual native collection/transmission after this failure was not measured.
3. **Smallest fix:** Distinguish failed reads from successful reads with missing settings. Preserve known consent or temporarily keep collection disabled until a successful reload; retry through the established initialization lifecycle. Settle first-install defaults separately rather than changing them implicitly in a bug fix.
4. **Regression proof:** With stored opt-outs, inject cold-start/replacement read failure and assert neither usage nor crash/performance collection is enabled. Recover the read, verify the exact stored choices, and cover independent switches plus rapid toggles. Test native consent application on the release artifact.
5. **Resolution (FIXED — December 2, 2026; native Firebase SDK release-artifact verification remains part of physical-device acceptance):**
   - Updated [telemetry-privacy.service.ts](../../src/infrastructure/telemetry/telemetry-privacy.service.ts) so pre-initialization in-memory consent flags (`currentUsageAnalytics`, `currentCrashReports`) default fail-closed (`false`) until `initializeTelemetrySettings()` succeeds.
   - Added structured `readTelemetryPrivacySettings(context?)` in [telemetry-settings.service.ts](../../src/modules/settings/services/telemetry-settings.service.ts) separating successful reads (preserving existing absent-key first-install defaults pending `Q-SET03`) from failed SQLite reads (returning fail-closed `{ usageAnalyticsEnabled: false, crashReportsEnabled: false }` with `ok: false` and leaving the cache unprimed for reload), updated `initializeTelemetrySettings()` to return `boolean` and actively sync fail-closed consent on read error, and hardened `setUsageAnalyticsSetting` / `setCrashReportsSetting` so a failed pre-read never enables an opted-out sibling toggle.
   - Updated [telemetry-processor.tsx](../../src/modules/settings/components/telemetry-processor.tsx) to suppress `"app_launched"` when `initializeTelemetrySettings()` fails and retry via a cancellable staggered timer + `AppState` `"active"` listener until storage recovers.
   - Added durable migrated-SQLite regression suite [telemetry-read-failure.test.cjs](../../src/modules/settings/__tests__/telemetry-read-failure.test.cjs) (4/4 passing; 96/96 passing across Settings, Telemetry, Walkthrough, Security, Currencies, Localization, and Replacement Workflows suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction.

Performance: constant-size consent state and one bounded retryable settings read. No network dependency for the preference save or frame-by-frame polling.

## 6. Runtime performance assessment — 60–120fps

This report itself has **no runtime impact**. Current Settings paths are not certified to sustain 60–120fps.

| Area | Query/work bounds and render implications | Assessment / required proof |
| --- | --- | --- |
| Experience snapshot | One batched indexed SELECT on cold cache, zero additional SELECTs across the next 99 reads in probe G. Snapshot construction scales with fixed preference keys, not ledger length. | Preserve caching and replacement invalidation. No index migration indicated. |
| Default display | Up to two account and two pocket primary-key lookups on each getter access pair; up to one settings SELECT on cold defaults cache. No duplicate mount+focus settings SQL once the cache is warm. | SET-F06 removes queries from unrelated render work. Actual screen render frequency and frame cost unmeasured. |
| Other preference hooks | Nickname, chat and shake initialize from single-key queries; sound, telemetry and experience can reuse caches. Seven direct Settings preference reads is a cold-path source count, excluding location reads, providers, walkthrough, sync and native work. | Full mount/focus statement count is not claimed. Slow/error reads currently lack a uniform skeleton/retry path. |
| Writes and Quick Sync | K preference keys cause K synchronous row operations, then the real queue marks local changes pending and reads sync configuration; actual probes stub those extra calls. Network sync is debounced separately. | Measure complete write cost; keep local actions independent of remote completion. Multi-key atomicity is SET-F02. |
| Closed sheets | Three feedback consumers including the parent; Theme/Security hooks execute before visibility checks. Security has both parent and child refreshes. | Conditional mounting avoids hidden subscriptions/previews/native reads. No actual native timing claim. |
| Shared rerenders | Experience writes invalidate a shared snapshot and notify every experience hook; hooks also call `refresh`, incrementing local revision even when snapshot identity matches. Root contexts are not changed by this audit. | Profile mounted Stack screens and app shell. Batch/cancel duplicate work without combining high-frequency state into a new root context. |
| Theme/language changes | Intentionally update many consumers. Theme picker builds preview themes/swatches from draft/config and color catalog; some work happens before its late null return. | Only the selected visible editor needs expensive preview work. Keep live hex typing free of SQL and avoid layout-measurement loops. |
| Reset | One service-owned transaction performs many table deletions/updates; cost scales with affected rows/indexes and managed files. It is not O(1) merely because it is one transaction. | Paint pending/skeleton first, avoid duplicate requests, profile large fixtures and native file cleanup. Snapshot/sync locks remain necessary. |

Required release-device acceptance: record device/OS/build, seed 1k and 10k+ rows, then profile cold/warm Settings navigation, scroll, rapid switches, default picker open, theme preview/apply, background/resume and reset on a disposable workspace. Use React Native DevTools Highlight Updates/Profiler and release-build JS/UI traces; report stalls beyond 8.3–16.6ms, not just an average FPS. No release APK was built or installed during this documentation-only audit, and no connected device was available.

## 7. Unified text-layout, localization and accessibility matrix

**Current status: SOURCE REVIEW COMPLETE; NATIVE VALIDATION PENDING.** No device/OS viewport, font/display scale, insets or screenshots were captured. SET-F09's undersized targets are established by source; collision, clipping and keyboard reachability remain unverified risks.

Run each surface at 320, 360 and 390 logical-pixel portrait widths, smallest supported handset, landscape and supported tablet/split-window widths. Record actual content width/insets. Repeat at normal, approximately 130%, 150% and 200% system font scale and larger display size in `en`, `fil`, `es`, keeping readable text scaling enabled.

| Surface / finding | Valid fixture and states | Acceptance / evidence to capture |
| --- | --- | --- |
| Settings rows / SET-F06/F09 | 40-character nickname, long account + pocket names up to owning form limits, emoji/accents, valid unbroken names, long localized descriptions; free/Pro, enabled/disabled and highlighted rows. | Text remains inside each card, neither count/chevron nor switches overlap; rows grow with wrapping. Full default location remains reachable through selection/edit paths. |
| Default pickers / SET-F02/F06 | None, account without pockets, valid pocket, renamed/archived/deleted selection; loading/empty/error/retry and many accounts. | Correct current selection/name, no old location flash, reachable None/Close and readable account/pocket values. Show load/error states when actual data work is pending. |
| Nickname / SET-F08/F09 | Empty and 40-character valid value, keyboard open/closed, persistence error and retry; portrait and short landscape. | Prompt, field and Save/Cancel are readable and reachable; one-tap close dismisses keyboard; no lost draft on failure. Capture full dialog and surrounding screen. |
| Reset / SET-F05/F08/F09 | Empty/wrong/mixed-case/space-padded RESET phrase, long localized warning, injected error, pending state, keyboard open/closed. | No accidental confirm; Delete/Cancel reachable and at least 44×44 effective targets. Pending suppresses repeat submission/back/dismiss; errors do not paint across actions. Test only a disposable workspace with an external recovery copy. |
| Haptics / Sound / SET-F09 | Both master states, all categories, active Test state, long translated headings and largest text. | Header close target remains visible and non-overlapping; scrolling reaches every category/Test action; fixed-height test controls do not clip labels. Native feedback tested separately. |
| Kai settings / SET-F09 | Review/Auto selected, longest descriptions, Knowledge action, short landscape and 200% text. | Every option and action remains reachable; close target meets minimum size; sheet content never extends into an inaccessible area. |
| Theme picker/card / SET-F06/F08/F09 | Free/locked/selected/applying states, system mode, both tabs, custom hex inputs with keyboard, nested color/premium sheets and long valid color names. | Localized screen-reader sentence, stable selected/busy state, bounded text/icon siblings and visible Apply/Close. No permanently busy state after failure/dismiss/reopen. |
| Privacy/telemetry / SET-F01/F03/F10 | Restored masking on/off, both telemetry toggles, read/write failure/retry. | UI, accessibility and persisted choices agree. Restore never exposes masked amounts via stale cache. No diagnostic raw amount/name included in user-facing feedback. |
| Preview amounts/dates | Where a theme preview or related surface displays money, test supported zero/negative/large values, privacy masks and 0/2/3-decimal currencies; include `999,999,999.99` only where valid. | Preview content is clearly illustrative; essential actual amounts have a readable full-value path. Settings itself has no financial summary; do not fabricate invalid ledger records to stretch a label. |

English/Filipino/Spanish literal key parity passed; dynamic interpolation, date/currency formatting in owning screens, translation meaning, screen-reader language and glyph geometry still need acceptance. Do not sign off from a grep for flex/shrink or from clipping essential text behind `overflow: hidden`.

## 8. Product questions, boundaries and necessary complexity

| ID | Question / current evidence | Recommended decision boundary |
| --- | --- | --- |
| Q-SET01 **[SETTLED]** | Should ordinary navigation preserve a queued preference change? Current hooks imply yes by deferring persistence; cancellation must not silently discard a real user's edit. | **Adopted (December 2, 2026):** Preserve intended same-workspace saves on ordinary navigation (skipping local `setState` on unmounted hooks); cancel/discard all queued old-workspace writes immediately on database replacement (`SET-F04`). |
| Q-SET02 **[SETTLED — AS IS]** | Which settings intentionally survive Reset All Data: theme selection/custom drafts, custom currencies and app-lock credentials? Current reset does not explicitly clear the separate theme KV store, currency catalog or Security credentials. | **Accepted as-is (December 2, 2026):** Keep App Lock credentials (`SecureStore`), theme appearance/custom draft (KV mirror), and currency catalog preserved on Reset All Data so device-level security and appearance remain intact. |
| Q-SET03 **[SETTLED — OPT-IN]** | Are usage/crash collection enabled defaults on a truly fresh installation intentional? Current service defaults both to true; read failure follows the same branch. | **Adopted (December 2, 2026):** Switched fresh-install defaults in [telemetry-settings.service.ts](../../src/modules/settings/services/telemetry-settings.service.ts) to strict opt-in (`usageAnalyticsEnabled: false`, `crashReportsEnabled: false`) when keys are absent, alongside fail-closed read-error handling (`SET-F10`). Covered in [telemetry-read-failure.test.cjs](../../src/modules/settings/__tests__/telemetry-read-failure.test.cjs). |
| Q-SET04 **[SETTLED — AS IS]** | Is retaining a custom-theme draft before showing Pro intended? Current Apply saves draft before the entitlement check, while active application remains gated. | **Accepted as-is (December 2, 2026):** Retain the user's custom-theme draft before the Pro entitlement check while keeping active custom-theme application Pro-gated. |

Additional source risks — **hardened (December 2, 2026)**:
- Guarded queued SQLite microtasks in [theme-preference.storage.ts](../../src/infrastructure/preferences/theme-preference.storage.ts) (`writeThemeSelection`, `writeSavedCustomThemeConfig`) with `getDatabaseReplacementGeneration()` so stale old-workspace theme writes cannot land in a replaced workspace (KV mirror retention during Reset remains tied to `Q-SET02`).
- Added dispatch-time `isUsageAnalyticsEnabled()` re-check inside `scheduleAfterInteractions` in [analytics.service.ts](../../src/infrastructure/telemetry/analytics.service.ts) so events queued right before opting out are dropped rather than dispatched.
- Caught rejected native `expo-haptics` promises in [sound-and-haptics.service.ts](../../src/modules/settings/services/sound-and-haptics.service.ts), and updated [haptic-feedback-settings-modal.tsx](../../src/modules/settings/components/haptic-feedback-settings-modal.tsx) and [sound-effects-settings-modal.tsx](../../src/modules/settings/components/sound-effects-settings-modal.tsx) to respect test trigger/playback boolean outcomes and clear their 1500ms timers on unmount/re-trigger (device mute/OS haptics behavior still requires hardware validation).
- Shared `MAX_USER_NICKNAME_LENGTH` (`40`) between [edit-nickname-modal.tsx](../../src/modules/settings/components/edit-nickname-modal.tsx) and [user-profile.service.ts](../../src/modules/settings/services/user-profile.service.ts) so nickname length bounds are enforced at the service boundary as well as the UI input.
- Covered by durable regressions in [telemetry.test.cjs](../../src/infrastructure/telemetry/__tests__/telemetry.test.cjs) and [settings-follow-up-hardening.test.cjs](../../src/modules/settings/__tests__/settings-follow-up-hardening.test.cjs).

Keep the focused services, batched settings cache, public Accounts resolver, conditional default-picker mount, database replacement/remount mechanism, reset transaction and snapshot/sync locks. No new provider, general event bus, service-per-key hierarchy, migration, table/index or module restructure is justified by these findings. Address owning helpers and their direct consumers only. Release-note/version decisions apply if product fixes are subsequently implemented; this report implements none.

## 9. Remediation order and sign-off record

Recommended order:

1. Settle Q-SET01–Q-SET03, turn probes A/E/J into failing acceptance regressions, then correct SET-F01/F04/F10.
2. Add failure/rollback and re-entry regressions, then correct SET-F02/F03/F05 without replacing existing reset/sync coordination.
3. Correct SET-F06/F07 with query-count and lifecycle regressions; profile shared consumers.
4. Correct SET-F08/F09, execute §7 on devices, and run the independent default-account money fixture through normal transaction entry.
5. Rerun relevant suites/typecheck, review the minimal diff and record native/performance evidence before feature/release sign-off.

- [x] Check every existing audit/checklist and select the next documented feature.
- [x] Map Settings entry points/actions, ownership, consumers and persistence relationships.
- [x] Execute actual service/repository and controlled callback probes against disposable migrated SQLite where appropriate.
- [x] Separate executed defects, source risks, product questions and native evidence gaps.
- [x] Answer the four remediation questions and assess runtime performance.
- [x] Include unified layout/localization/accessibility review here.
- [x] Run relevant regressions: **101 passed**, zero failures/skips.
- [x] Run `npx tsc --noEmit`: **exit 0**.
- [x] Settle product questions (`Q-SET01`–`Q-SET04`) and implement/validate approved corrections (`SET-F01`–`SET-F10`, `Q-SET03` opt-in defaults, and follow-up source-risk hardening).
- [x] Add durable acceptance regressions covering all ten findings, settled policy behavior, and follow-up hardening (`101/101` passing).
- [ ] Execute the end-to-end independent money fixture leg and shared-consumer replacement/masking verification on device.
- [ ] Capture native §7 layout/keyboard/screen-reader evidence, native Firebase/haptics verification, and release-device 60–120fps profiles.
- [ ] Record final release sign-off after physical-device acceptance.

**Decision:** **READY FOR CODE-LEVEL FEATURE SIGN-OFF (Physical Device Verification Pending for Final Release Sign-Off).** All ten Settings findings (`SET-F01`–`SET-F10`), all four policy questions (`Q-SET01`–`Q-SET04`), and all host-fixable source risks are resolved and covered by automated regressions (`101/101` passing, `npx tsc --noEmit` exit `0`). Physical-device §7 layout/a11y acceptance, native Firebase/haptics validation, and release-build 60–120fps profiling remain tracked for final release sign-off. The next fresh-feature recommendation is **Currencies**, followed by Language/localization, Security/App Lock and Onboarding. Historical financial resolutions and their remaining device acceptance items are preserved.

## Appendix A. Reproducible disposable audit probes

Save the JavaScript block below to a temporary `.cjs` file outside the repository and run `node <temporary-file>` **from the repository root**. It reuses the initialization portion of the existing Settings test harness, before any tests/hooks are registered, applies all journal migrations to in-memory SQLite and loads actual production TypeScript. It depends on the reviewed harness's source shape. Native telemetry, Quick Sync and reset execution are stubbed; the caller's database, files and account are untouched. React hooks/timers are controlled host shims, not a React Native renderer. Successful assertions reproduce current failures rather than certify fixed behavior.

```javascript
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
let harness = fs.readFileSync('src/modules/settings/__tests__/default-accounts.test.cjs', 'utf8');
harness = harness.slice(0, harness.indexOf('beforeEach(() =>'))
  .replace('const root = path.resolve(__dirname, "../../..");', 'const root = path.resolve(process.cwd(), "src");')
  .replace('db: database,', 'get db() { return database; },')
  .replace('Module._load = function (request, parent, ...rest) {', `Module._load = function (request, parent, ...rest) {
    if (request === '@/modules/accounts') return require('@/modules/accounts/services/resolve-account-location.service');
    if (request === 'react') return hooks;
    if (request === 'expo-router') return { useFocusEffect() {} };
    if (request === '@/utils/schedule-after-paint') return { scheduleAfterPaint: schedule };
    if (request === '@/infrastructure/telemetry') return { syncTelemetryConsent: async () => {} };
    if (request === '../services/reset-app-data.service') return { resetAppData: () => { resetCalls++; return resetGate; } };
`);

const setup = String.raw`let jobs = [], effects = [], resetCalls = 0;
let releaseReset;
const resetGate = new Promise(resolve => { releaseReset = resolve; });
const hooks = {
  useState(initial) { let value = typeof initial === 'function' ? initial() : initial; return [value, next => { value = typeof next === 'function' ? next(value) : next; }]; },
  useCallback(fn) { return fn; },
  useRef(value) { return { current: value }; },
  useEffect(fn) { const cleanup = fn(); if (cleanup) effects.push(cleanup); }
};
function schedule(fn) { const job = { fn, cancelled: false }; jobs.push(job); return () => { job.cancelled = true; }; }
function unmount() { effects.splice(0).forEach(fn => fn()); }
function flush() { jobs.splice(0).forEach(job => { if (!job.cancelled) job.fn(); }); }
function emit(name, value) { console.log(name + ': ' + JSON.stringify(value)); }

`;

const probes = String.raw`
connect();
const replacement = require('@/infrastructure/database/database-replacement');
const privacy = require('@/modules/settings/services/privacy-mode.service');
const sound = require('@/modules/settings/services/sound-and-haptics.service');
const telemetry = require('@/modules/settings/services/telemetry-settings.service');
const experience = require('@/modules/settings/services/experience-preferences.service');
const raw = key => sqlite.prepare('SELECT value FROM settings WHERE key = ?').get(key)?.value ?? null;
const put = (key, value) => sqlite.prepare('INSERT OR REPLACE INTO settings(key,value,updated_at) VALUES(?,?,?)').run(key, value, Date.now());
const privacyKey = 'privacy_stealth_mode_enabled', soundKey = 'sound_and_haptics.preferences';
const block = key => sqlite.exec(${"`"}CREATE TEMP TRIGGER audit_fail BEFORE INSERT ON settings WHEN NEW.key = '${"${key}"}' BEGIN SELECT RAISE(ABORT, 'audit injected write failure'); END;${"`"});
const unblock = () => sqlite.exec('DROP TRIGGER audit_fail');
(async () => {
  emit('migrated_fixture', { migrations: migrations.length, sqlite: sqlite.prepare('SELECT sqlite_version() AS v').get().v });
  privacy.setPrivacyModeSetting(false);
  sound.setSoundAndHapticsPreferences({ ...sound.DEFAULT_SOUND_AND_HAPTICS_PREFERENCES, soundEnabled: false });
  put(privacyKey, 'true');
  put(soundKey, JSON.stringify({ ...sound.DEFAULT_SOUND_AND_HAPTICS_PREFERENCES, soundEnabled: true }));
  replacement.announceDatabaseReplacement();
  assert.equal(privacy.getPrivacyModeSetting(), false);
  assert.equal(privacy.getPrivacyModeSetting(database), true);
  assert.equal(sound.getSoundAndHapticsPreferences().soundEnabled, false);
  assert.equal(sound.getSoundAndHapticsPreferences(database).soundEnabled, true);
  emit('A_replacement_cache', { privacyCached: privacy.getPrivacyModeSetting(), privacyDb: privacy.getPrivacyModeSetting(database), soundCached: sound.getSoundAndHapticsPreferences().soundEnabled, soundDb: sound.getSoundAndHapticsPreferences(database).soundEnabled });

  setDefaultExpenseAccount('account-old', 'pocket-old');
  getDefaultAccounts();
  let notified = 0;
  const unsubscribe = subscribeToDefaultAccounts(() => notified++);
  block('default_expense_pocket_id');
  assert.throws(() => setDefaultExpenseAccount('account-new', 'pocket-new'));
  unblock();
  assert.equal(raw('default_expense_account_id'), 'account-new');
  assert.equal(raw('default_expense_pocket_id'), 'pocket-old');
  emit('B_partial_default', { dbAccount: raw('default_expense_account_id'), dbPocket: raw('default_expense_pocket_id'), cachedAccount: getDefaultAccounts().defaultExpenseAccountId, notified });
  unsubscribe();

  privacy.setPrivacyModeSetting(true);
  block(privacyKey);
  assert.throws(() => privacy.setPrivacyModeSetting(false));
  unblock();
  assert.equal(privacy.getPrivacyModeSetting(), false);
  assert.equal(raw(privacyKey), 'true');
  emit('C_failed_privacy_write', { cached: privacy.getPrivacyModeSetting(), stored: raw(privacyKey) });

  telemetry.setUsageAnalyticsSetting(true);
  block('privacy.usageAnalyticsEnabled');
  assert.throws(() => telemetry.setUsageAnalyticsSetting(false));
  unblock();
  assert.equal(telemetry.getTelemetryPrivacySettings().usageAnalyticsEnabled, false);
  assert.equal(raw('privacy.usageAnalyticsEnabled'), 'true');
  emit('D_failed_telemetry_write', { cached: telemetry.getTelemetryPrivacySettings().usageAnalyticsEnabled, stored: raw('privacy.usageAnalyticsEnabled') });

  const { useExperiencePreferences } = require('@/modules/settings/hooks/use-experience-preferences');
  const hook = useExperiencePreferences();
  hook.setGeneralSearch(false);
  unmount();
  put('experience.generalSearch', 'true');
  replacement.announceDatabaseReplacement();
  flush();
  assert.equal(raw('experience.generalSearch'), 'false');
  emit('E_old_session_deferred_write', { replacementValue: 'true', valueAfterOldJob: raw('experience.generalSearch') });

  const { useResetData } = require('@/modules/settings/hooks/use-reset-data');
  const reset = useResetData();
  const r1 = reset.resetData(), r2 = reset.resetData();
  assert.equal(resetCalls, 2);
  releaseReset();
  await Promise.all([r1, r2]);
  emit('F_repeat_reset_callback', { resetServiceCalls: resetCalls, actualResetService: 'stubbed; no files/network touched' });

  const map = require('@/modules/settings/repositories/settings.repository');
  const reads = [];
  const originalPrepare = sqlite.prepare.bind(sqlite);
  sqlite.prepare = query => { reads.push(query); return originalPrepare(query); };
  experience.invalidateExperiencePreferencesCache();
  for (let n=0;n<100;n++) experience.getExperiencePreferencesSnapshot();
  emit('G_experience_cache', { repeatedReads: 100, sqlStatements: reads.length });
  assert.equal(reads.length, 1);
  const query = reads[0];
  const plan = originalPrepare('EXPLAIN QUERY PLAN '+query).all(...Array((query.match(/\?/g)||[]).length).fill('experience.generalSearch'));
  emit('G_plan', plan.map(row=>row.detail));
  sqlite.prepare = originalPrepare;

  const now = Date.UTC(2026, 11, 2);
  const accountTypeId = sqlite.prepare('SELECT id FROM account_types LIMIT 1').get().id;
  for (const id of ['expense-account', 'income-account']) {
    sqlite.prepare('INSERT INTO accounts(id,account_type_id,name,currency_code,opening_balance_at,created_at,updated_at) VALUES(?,?,?,?,?,?,?)').run(id, accountTypeId, id, 'PHP', now, now, now);
    sqlite.prepare('INSERT INTO pockets(id,account_id,name,created_at,updated_at) VALUES(?,?,?,?,?)').run(id+'-pocket',id,'Long pocket',now,now);
  }
  setDefaultExpenseAccount('expense-account', 'expense-account-pocket');
  setDefaultIncomeAccount('income-account', 'income-account-pocket');
  const { useDefaultAccounts } = require('@/modules/settings/hooks/use-default-accounts');
  const defaultsHook = useDefaultAccounts();
  reads.length = 0;
  sqlite.prepare = query => { reads.push(query); return originalPrepare(query); };
  for(let render=0;render<3;render++) {
    const { expenseLocation, incomeLocation } = defaultsHook;
    assert.ok(expenseLocation && incomeLocation);
  }
  assert.equal(reads.length, 12);
  emit('H_render_location_reads', { simulatedRenders: 3, statements: reads.length, perRender: reads.length/3, bound: 'four primary-key lookups, no ledger scan' });
  sqlite.prepare = originalPrepare;
  unmount();

  const keys = new Set();
  function scan(dir) {
    for (const entry of fs.readdirSync(dir,{withFileTypes:true})) {
      const filename = path.join(dir,entry.name);
      if(entry.isDirectory() && entry.name !== '__tests__') scan(filename);
      else if(entry.isFile() && /\.tsx?$/.test(filename)) {
        const source = ts.createSourceFile(filename,fs.readFileSync(filename,'utf8'),ts.ScriptTarget.Latest,true);
        function visit(node) {
          if(ts.isCallExpression(node) && node.expression.getText(source) === 't' && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) keys.add(node.arguments[0].text);
          ts.forEachChild(node,visit);
        }
        visit(source);
      }
    }
  }
  scan(path.join(root,'modules/settings'));
  const missing = {};
  for(const lang of ['en','fil','es']) {
    const dict = require('@/infrastructure/localization/translations/'+lang)[lang];
    missing[lang] = [...keys].filter(key=>typeof key.split('.').reduce((value,part)=>value?.[part],dict)!=='string');
  }
  emit('I_literal_translation_keys', { keys:keys.size, missing });

  telemetry.setUsageAnalyticsSetting(false);
  telemetry.setCrashReportsSetting(false);
  replacement.announceDatabaseReplacement();
  sqlite.prepare = query => { if (/^\s*select\b/i.test(query)) throw new Error('audit injected read failure'); return originalPrepare(query); };
  const failedReadPrefs = telemetry.getTelemetryPrivacySettings();
  sqlite.prepare = originalPrepare;
  assert.equal(failedReadPrefs.usageAnalyticsEnabled,true);
  assert.equal(failedReadPrefs.crashReportsEnabled,true);
  emit('J_telemetry_read_failure', { storedUsage:raw('privacy.usageAnalyticsEnabled'), storedCrash:raw('privacy.crashReportsEnabled'), returned:failedReadPrefs, nativeConsentSync:'stubbed' });

  const screenFile = path.join(root,'modules/settings/screens/settings-screen.tsx');
  const screenSource = ts.createSourceFile(screenFile,fs.readFileSync(screenFile,'utf8'),ts.ScriptTarget.Latest,true);
  let targetEffect;
  function findEffect(node) {
    if(ts.isCallExpression(node) && node.expression.getText(screenSource)==='useEffect' && node.arguments[0]?.getText(screenSource).includes('handledTargetRef.current === targetKey')) targetEffect=node.getText(screenSource);
    ts.forEachChild(node,findEffect);
  }
  findEffect(screenSource);
  assert.ok(targetEffect);
  const timers = new Map();
  let timerId=0, cleanupEffect, navigated=0;
  const dependencies = {
    useEffect(fn) { cleanupEffect=fn(); }, target:'settingsSupportDevelopment', openModal:'true',
    handledTargetRef:{current:null}, setHighlightedTarget() {},
    measureTargetInAncestor:async()=>null, scrollContentRef:{current:null},
    itemScrollY:{current:{}}, scrollRef:{current:null}, WALKTHROUGH_SCROLL_TOP_OFFSET:0,
    router:{navigate(){navigated++;}},
    setTimeout(fn,ms){const id=++timerId;timers.set(id,{fn,ms});return id;},
    clearTimeout(id){timers.delete(id);}
  };
  const effectJs = ts.transpileModule(targetEffect+';', { compilerOptions:{target:ts.ScriptTarget.ES2022} }).outputText;
  new Function(...Object.keys(dependencies),effectJs)(...Object.values(dependencies));
  const outer = [...timers.entries()].find(([,t])=>t.ms===250);
  timers.delete(outer[0]);
  await outer[1].fn();
  cleanupEffect();
  const stale = [...timers.values()].filter(t=>t.ms===350);
  assert.equal(stale.length,1);
  stale[0].fn();
  assert.equal(navigated,1);
  emit('K_deeplink_cleanup', { childTimersAfterCleanup:stale.length, navigationCallsAfterCleanup:navigated, execution:'isolated production effect; no native screen mounted' });
  emit('all_audit_observations'    , 'assertions passed; defects remain unfixed');
  sqlite.close();
})().catch(error => { console.error(error); process.exitCode=1; });
`;

const filename = path.join(process.cwd(), '__settings_audit_in_memory__.cjs');
const runner = new Module(filename, module);
runner.filename = filename;
runner.paths = Module._nodeModulePaths(process.cwd());
runner._compile(setup + '\n' + harness + '\n' + probes, filename);
```

Expected observations at the reviewed commit:

```text
A: privacy/sound cached false, database true after replacement.
B: new account / old pocket persisted; old cache, zero notifications.
C/D: rejected write leaves changed cache, unchanged stored preference.
E: old unmounted hook overwrites replacement Search setting.
F: two immediate calls invoke the reset service twice (stubbed).
G: 100 snapshot reads issue one indexed SELECT, no temp sort.
H: three reads of both location getters issue twelve SELECTs.
I: 173 literal translation keys, zero missing in en/fil/es.
J: persisted telemetry opt-outs false; failed SELECT returns both true.
K: nested target timer survives cleanup and navigates once.
```
