# Local Backup / Restore audit — v1.8.0

**Date:** December 1, 2026 — Asia/Manila

**Reviewed commit:** `ba5c39d34189c8edf1fdc549ab71c96a1805e95f`

**Working tree:** Clean before this audit. Only this report was added.

**Stage:** Initial audit and executed host validation; remediation and native acceptance pending.

**Result:** **NOT READY FOR FEATURE SIGN-OFF.** Existing portable-file, safety-backup, replacement-coordination and rollback tests pass. Eight additional host probes expose workflow gaps, including misleading failure after database publication, incomplete schedule saves, overlapping manager operations, and attachment-count recovery limits. Automatic-backup lifecycle isolation and native layout require further validation. No production fixes were implemented.

This report follows [AUDIT_CHECKLIST.md](../AUDIT_CHECKLIST.md) and [AGENTS.md](../../AGENTS.md), including the four-question remediation gate and unified text-layout review. No production code, tests, migrations, dependencies, release notes, versions or commits changed. Temporary probes used disposable host fixtures; their source is preserved in Appendix A.

The [SDK 57 reference](https://docs.expo.dev/versions/v57.0.0/), [SQLite](https://docs.expo.dev/versions/v57.0.0/sdk/sqlite.md), [FileSystem](https://docs.expo.dev/versions/v57.0.0/sdk/filesystem.md) and [Crypto](https://docs.expo.dev/versions/v57.0.0/sdk/crypto.md) documentation were consulted alongside installed types. Native filesystem, crypto, OS dialogs and frame timing are not established by Node adapters.

## 1. Existing audit review and priority

All 14 existing reports in `audits/v1.8.0/` were checked for scope, recorded findings/dispositions, validation limits and next-feature recommendations. Historical sign-offs are recorded claims; this audit does not repeat their device validation. Where an old finding section says “open” but a later resolution says “fixed,” the later disposition takes precedence.

| Existing file | Recorded status and relevance |
| --- | --- |
| [Checklist](../AUDIT_CHECKLIST.md) | Requires contracts, independent money fixtures, actual service/callback checks, failure recovery, performance and native layout evidence in one report. |
| [Transactions](transactions-audit-v1.8.0.md) | Signed off; preserve ledger signs, transfers, fees, FX, splits and attachment ownership. Its post-commit cleanup lessons also apply to restore outcomes. |
| [Accounts](accounts-audit-v1.8.0.md) | Signed off; opening balances, currency, archive state, pockets and historical records must survive snapshots. |
| [Dashboard](dashboard-audit-v1.8.0.md) | Ready as recorded; database replacement must refresh derived views. Its intentional inspection/privacy exception does not define archive protection policy. |
| [Google Drive Backup](google-drive-backup-audit-v1.8.0.md) | Signed off as recorded after transport changes; does not independently certify local restore, scheduling or manager UI. |
| [Categories](categories-audit-v1.8.0.md) | Functional sign-off with native/performance limits; restored category hierarchy and protected fallbacks must remain valid. |
| [Budgets](budgets-audit-v1.8.0.md) | BUD-F01–F14 recorded resolved; restore must retain periods, overrides and signed expense inputs. |
| [Credit Cards](credit-cards-audit-v1.8.0.md) | Signed off as recorded with RC follow-up; preserve issued statements, installment and payment links rather than rebuilding financial history indiscriminately. |
| [Scheduled Transactions](scheduled-transactions-audit-v1.8.0.md) | Ready with accepted scale/polish deferrals; preserve occurrence cursors, postings and idempotency after restore. |
| [Calendar](calendar-audit-v1.8.0.md) | Ready as recorded; recommends Reports, then Subscriptions, Import and Local Backup. Restored dates and deferred consumers still need native acceptance. |
| [Subscriptions](subscriptions-audit-v1.8.0.md) | Signed off as recorded; recommends Reports. Payment/schedule links must survive replacement. |
| [Reports](reports-audit-v1.8.0.md) | REP-F01–F14 recorded resolved; queue proceeds through Goals, Import and Local Backup. |
| [Goals](goals-audit-v1.8.0.md) | Code sign-off with physical-device checks pending; selected Import next, then Local Backup. |
| [Data Import](data-import-audit-v1.8.0.md) | Code sign-off with native acceptance pending; explicitly selects **Local Backup/Restore as the next fresh feature**. IMP-F05/S04 safety-copy consent is implemented and carried forward, not reopened as an unfixed missing-file problem. |
| [Historical layout review](text-layout-review-v1.8.0.md) | Same queue: Subscriptions → Reports → Goals → Import → Local Backup. Retained unchanged; this feature's layout review is in §8. |

**Selected priority: Local Backup/Restore.** It is the next unaudited feature in the latest explicit recommendation and can replace every financial domain at once. Recovery honesty, archive coverage and lifecycle isolation warrant review before lower-risk support screens. Earlier reports' native/performance gaps remain open independently.

The root [screen-by-screen review, §17](../../V1_8_0_v4_SCREEN_BY_SCREEN_FLOW_AUDIT.md) also identifies S04 and whole-archive memory costs. S04's missing/oversized-file consent was subsequently addressed by IMP-F05; LB-F05 below concerns a different, still-unclassified count/manifest limit.

**Following queue:** Review these findings, add durable regressions and remediate; then Global Search/Quick Entry, Notifications/Widgets, Settings/currencies/localization/security/onboarding and remaining support features. Retain prior RC acceptance tasks.

## 2. Contracts, ownership and entry points

Expected contracts:

1. A portable backup preserves the selected SQLite snapshot and all active attachment bytes it claims to contain. A records-only copy explicitly discloses omitted files.
2. Invalid input, wrong password, failed preparation or failed publication leaves the original workspace usable. A successful publication is reported truthfully even if later cleanup fails.
3. Before local replacement, a durable safety copy exists. Strict attachment coverage is the default; incomplete coverage requires explicit consent. Existing healthy files are not overwritten during preparation.
4. Manual creation, picker, restore, export and delete work offline. Automatic scheduling uses the cached local entitlement and saved local schedule; cloud completion is not a prerequisite.
5. One manager action owns pending state; rapid taps and unrelated refreshes cannot launch overlapping mutations or unlock an unfinished operation.
6. Automatic work respects workspace replacement/reset, disablement and entitlement changes. A new workspace must not receive an old workspace's pending archive.
7. Schedule settings save atomically. Saving a schedule and completing its first backup have distinct outcomes.
8. Automatic retention keeps seven copies; safety retention targets ten while preserving the newly saved copy; manual copies remain user-managed. In-app copies require export to survive uninstall or clearing app data.

| Surface / owner | Actual path and responsibilities |
| --- | --- |
| Route | [local-backup.tsx](../../src/app/local-backup.tsx) is a thin adapter importing the public module. |
| Manager | [screen](../../src/modules/local-backup/screens/local-backup-screen.tsx) → [useLocalBackup](../../src/modules/local-backup/hooks/use-local-backup.ts) → focused services/repositories. Actions: protection choice, create, pick/import, choose local restore, confirm replacement, unlock, consent to records-only, export, delete, schedule, Pro and storage help. |
| Creation | [createLocalBackup](../../src/modules/local-backup/services/create-local-backup.service.ts) → [createBackupArchive](../../src/modules/local-backup/services/create-backup-archive.service.ts) → database snapshot, public Notes/Transactions attachment services, pack/encrypt → file repository → safety retention. |
| Archive/file ownership | [format](../../src/modules/local-backup/utils/backup-format.ts), [portable format](../../src/modules/local-backup/utils/portable-backup.ts), [file repository](../../src/modules/local-backup/repositories/local-backup-files.repository.ts). UUID-suffixed archive names, temporary write then move, bounded header reads, checksum and authenticated encrypted payload. |
| Restoration | [restoreLocalBackup](../../src/modules/local-backup/services/restore-local-backup.service.ts) → Quick Sync replacement coordination → decode → safety copy → [prepareBackupRestore](../../src/modules/local-backup/services/backup-attachments.service.ts) → [replaceDatabaseFromSnapshot](../../src/infrastructure/database/snapshot.ts) → onboarding finalization / sync baseline reset → replacement announcement / provider remount. |
| Automatic work | [root processor](../../src/modules/local-backup/components/local-backup-processor.tsx) → [due service](../../src/modules/local-backup/services/automatic-local-backup.service.ts). Personal workspace only in processor; cached Pro check; single shared promise; schedule check; seven-copy pruning. |
| Schedule writes | [configure service](../../src/modules/local-backup/services/configure-automatic-local-backup.service.ts) → [settings repository](../../src/modules/local-backup/repositories/local-backup-settings.repository.ts), then queued Quick Sync and an awaited due-backup attempt. |
| External consumers | Import uses public `createLocalBackup` for recovery; Drive/Quick Sync share public archive/read/prepare capabilities; Settings reset uses public storage cleanup; root layout mounts the public processor. |

Architecture observations: UI contains no direct Drizzle/SQLite calls. Settings SQL stays in its repository. Attachment inventory and rebinding are requested through public Notes/Transactions services; Local Backup does not query those tables directly. Shared snapshot/replacement infrastructure remains below feature UI. The multi-setting write lacks an atomic boundary (LB-F03). No new abstraction, provider, migration or folder is needed to document these findings.

## 3. Database relationships and recovery boundaries

The archive contains a whole SQLite image, including account opening values, ledger/transfer groups, categories/splits, budgets, card statements/installments, schedules/postings, subscriptions, goals, notes, settings and sync metadata. Whole-image capture preserves relationships; the independent fixture below checks a representative financial subset, not every domain's semantic contract.

`createDatabaseSnapshot` holds the snapshot mutex through WAL checkpoint and serialization. Portable inventory reads the isolated snapshot with 500-row keyset pages. Preparation verifies manifest identity/hash/size, stages files, installs fresh UUID keys, then rewrites only attachment storage keys in the candidate image. Existing files remain untouched. Interrupted preparation cleans its new files; interruption after preparation may leave unreferenced files by documented design.

Replacement validates candidate integrity/required tables, obtains a verified rollback image, copies into the live connection, forces migrations/maintenance, validates again and restores WAL/foreign-key settings. Tests cover failure at each stage and releasing both handles/locks. This in-process recovery image differs from the durable pre-restore `.kfb` safety copy. DatabaseProvider remounts its subtree after the replacement event.

The snapshot lock does **not** span the entire archive packing/encryption/save interval. Quick Sync coordination drains tracked remote operations, but the local automatic-backup promise is not registered with that coordinator (LB-F02). Domain-wide semantic parity after real restore remains a regression task, especially issued billing history and pending schedule postings.

## 4. Action, state and policy review

| Action / state | Observed behavior and audit disposition |
| --- | --- |
| Open manager / list | One mount effect lists all local headers and refreshes config; initial config is read synchronously during render. No focus refresh or local-backup event subscription. Errors become a notice and `idle`; there is no visible refresh/retry control. LB-F06/F07. |
| Create without password | Explicit choice warns that anyone with the file can read it. Strict attachment policy; recoverable missing/changed/size errors offer records-only consent. Completion discloses coverage and size. IMP-F05 tests pass. |
| Create with password | Confirmation and 12–128-character validation; scrypt-derived key, AES-GCM with header as authenticated data, key bytes cleared afterward. Wrong-password round-trip covered by a Node crypto adapter; native acceptance pending. |
| Pick/import | Document picker copies to cache, inspects only bounded header and suspends app-lock lifecycle during the picker. Cancel returns null; malformed header fails before restore. Selected cache lifetime and cleanup need device validation. |
| Confirm / unlock / restore | Explicit replacement warning; safety copy first; isolated attachment preparation and coordinated publication. Wrong password or failed safety creation cannot reach replacement. Post-publication failure reporting is LB-F01. |
| Records-only consent | Typed missing/changed/portable-size failures are recoverable; current implementation preserves explicit consent and safety-copy retention. Count and manifest limits are a separate recovery gap (LB-F05). Native stacking of the passphrase, consent and notice modals is unverified. |
| Export / delete | Export suspends app lock while the native share sheet runs; completion does not prove the receiving app saved a copy. Delete removes only the selected local URI. Confirmation target is cleared before delete succeeds; a failure requires reopening the list. LB-F04/F06. |
| Automatic setup | Pro-gated in UI and service. Five settings writes are separate; initial due creation is awaited after persistence. A failed first backup reports a failed schedule change despite saved settings. LB-F03. |
| Automatic execution | Initial after-interactions run and 2-second delayed resume run; coalesces calls using one active promise. No wall-clock timer/OS background task is present. Errors are swallowed and manager has no persisted processor-error state. LB-F02/F06; scheduling wording needs Q-LB01. |
| Workspace / replacement | UI disables manual create and automatic switch for sample data; restore is permitted. Services used externally rely on caller ownership for workspace policy. Processor cleanup cancels queued timers but not already-running archive creation. |
| Offline / sync | No remote request in local creation or restore. Configuration queues background Quick Sync without awaiting it. Restore intentionally waits for active tracked sync operations to drain; hung transport behavior is unmeasured. |
| Privacy | This screen displays backup time/size/protection/coverage, not ledger amounts. Unprotected manual/automatic/safety archives are deliberate existing behavior, not a newly proven encryption defect. Confirm expectations for safety-copy protection (Q-LB02). |

## 5. Executed validation and independent fixture

| Command / probe | Result and limits |
| --- | --- |
| `node --test src/modules/local-backup/__tests__/*.test.cjs src/infrastructure/database/__tests__/snapshot-replacement.test.cjs src/modules/google-drive-backup/__tests__/replacement-workflows.test.cjs src/modules/onboarding/__tests__/onboarding.test.cjs` | **69 passed; 0 failed/skipped/cancelled**, 16.23 seconds. Covers portable round-trip, wrong password, checksum/path/size limits, real attachment files/SQLite rebinding, bounded inventory, safety policy/retention, snapshot failure rollback/cleanup, coordinated entry points and onboarding. |
| `npx tsc --noEmit` | **Passed, exit 0.** |
| LB-P01 | Actual settings repository + Drizzle + in-memory SQLite, third write throws: **two earlier keys remain committed**, enabled=true and weekly; three later keys absent. |
| LB-P02 | Actual configure service, injected due-backup storage failure: promise rejects while persisted config is enabled=true. Hook consequently leaves its previous displayed config. |
| LB-P03 | Actual automatic service with a controlled pending creation: set config.enabled=false while pending; service still returns the completed old job. This proves missing cancellation/revalidation; an actual reset/delete-files race was **not** executed. |
| LB-P04 | Actual hook with controlled React state/effects and repository counter: **one settings read during render; two total after the initial mount effect**. No focus hook was simulated or found in source. |
| LB-P05 | Invoke the same actual hook's create callback twice before completion: **two creates start**. Calling `refresh` while both wait changes operation to **idle**. This is a callback-level reproduction; native rapid-tap timing remains untested. |
| LB-P06 | Actual local restore entry point with a publication-then-cleanup rejection: promise rejects, replacement announcement runs once, and success notice stays null although publication occurred. Lower-level real-SQLite cleanup-after-publication tests establish that this is a possible snapshot outcome. |
| LB-P07 | Apply **all 54 journal SQL migrations** to a disposable real SQLite file; actual strict archive creation/read using the existing host attachment harness. All eight transaction rows match field by field, active balances match independent expectations, receipt bytes survive, `integrity_check=ok`, `foreign_key_check=[]`. Does not exercise native publication, startup migration bookkeeping or every feature consumer. |
| LB-P08 | Actual inventory/archive code, 5,001 active receipt records: `allow-records-only-fallback` still rejects “There are too many attachments for one portable backup.” Error is not classified recoverable. |

The eight probes assert **current behavior**, including defects; they are audit evidence, not passing fix regressions. Appendix A preserves reproducible source. The existing test run is an affected-path selection, not the entire application suite. No physical-device interaction, release build, screenshot, native profiler or peak-memory measurement was performed.

### Independent expected money

PHP Cash opens at 1,000.00; Savings at 2,000.00. Cash has expense −100.00, refund +20.00, income reversal −10.00, transfer out −300.00 and transfer fee −2.00. Savings receives +300.00. A deleted expense −777.77 is preserved in storage but excluded from active balances. A separate BHD account opens at 1.001 and has a −0.001 expense.

| Account | Independent arithmetic | Expected / observed minor units |
| --- | --- | --- |
| PHP Cash | 1,000 − 100 + 20 − 10 − 300 − 2 = **608.00** | **60,800 / 60,800** |
| PHP Savings | 2,000 + 300 = **2,300.00** | **230,000 / 230,000** |
| BHD account | 1.001 − 0.001 = **1.000** | **1,000 / 1,000** |

The transfer group IDs, currency codes, signed amounts, timestamps and deleted flag are compared with the original rows. The receipt's four bytes and SHA identity survive. No currencies are implicitly combined into a net-worth figure. Card installments, FX original/rate fields, split lines, recurring cursors and goal history need expanded owner-service fixtures before full feature sign-off.

## 6. Prioritized findings and four-question remediation gates

P1 denotes a potentially misleading whole-workspace recovery outcome or cross-workspace data-isolation risk. P2 denotes material recovery, scheduling, lifecycle, performance, localization or accessibility gaps. None is remediated by this report.

| ID | Priority / evidence | Finding |
| --- | --- | --- |
| LB-F01 | P1; **Remediated** — verified by snapshot, local restore, hook, and Drive restore tests | Restore can report failure after the new database is already live. |
| LB-F02 | P1; **Remediated** — verified by reset/restore drain, disablement, entitlement, sample-mode, and coalescing tests | Automatic archive work has no workspace/session cancellation or publication guard. |
| LB-F03 | P2; **Remediated** — verified by atomic SQLite rollback, normalization, decoupled backup-failure, and rapid-edit tests | Schedule writes are non-atomic and a first-backup failure misreports the saved configuration. |
| LB-F04 | P2; **Remediated** — verified by hook double-invoke, overlapping refresh, out-of-order read, retry, unmount, and passphrase submit tests | Pending state does not prevent duplicate actions and can be cleared by another refresh. |
| LB-F05 | P2; count-limit reproduced, manifest branch source-confirmed | Some attachment limits cannot enter the explicit records-only recovery flow. |
| LB-F06 | P2; source-confirmed | Automatic errors and new backups do not reach an already-mounted manager; retry is missing. |
| LB-F07 | P2 at scale; read count reproduced, rendering source-confirmed | Render-time settings read, eager full metadata listing and unstable list rows need bounding/gating. |
| LB-F08 | P2; source-confirmed | Core backup copy and spoken labels bypass localization; passphrase dismissal/target contracts are incomplete. |
| LB-F09 | P2 risk; needs native validation | Passphrase form, automatic header and operation banner lack demonstrated large-text/keyboard containment. |

### LB-F01 — Published data can be presented as a failed restore — FIX IMPLEMENTED

1. **Actual problem:** LB-P06 rejects with a cleanup error, announces replacement once, and has no success notice although the candidate was published. The existing snapshot tests explicitly retain the incoming ledger when `candidate.close` or `recovery.close` fails after successful publication. A generic “Backup failed” result does not tell the user which workspace is live.
2. **Cause/path:** [snapshot.ts](../../src/infrastructure/database/snapshot.ts), `replaceDatabaseFromSnapshot` finally throws `closeError` after a successful copy/migration/validation. [restore service](../../src/modules/local-backup/services/restore-local-backup.service.ts), lines 43–60, consequently skips onboarding finalization, baseline cleanup and `restoreNotice`, then its finally still remounts the changed DB. Post-publication finalization/config failures share the same ambiguous outer error outcome.
3. **Smallest fix:** Separate committed publication from post-publication cleanup/finalization results in the existing infrastructure/service boundary. Complete required restored-workspace/sync housekeeping safely and report a cleanup warning with a truthful committed outcome. Preserve genuine pre-publication rollback failures. Do not roll back a successful restore merely to hide a cleanup error; review the shared Drive consumer before changing the snapshot contract.
4. **Regression proof:** Run actual snapshot + local restore + hook together; inject each handle-close and finalization failure. Assert old versus new ledger, baseline/quarantine state, one replacement event, correct notice and safe retry behavior. Retain every current rollback/lock-depth test and affected Drive entry-point tests.
5. **Remediation implemented:**
   - **Snapshot publication vs. cleanup boundary:** Updated `replaceDatabaseFromSnapshot` in [snapshot.ts](../../src/infrastructure/database/snapshot.ts) (and re-exported `ReplaceDatabaseResult` and `isDatabaseRollbackError` from [src/infrastructure/database/index.ts](../../src/infrastructure/database/index.ts)) to resolve with `{ cleanupErrors }` when publication succeeds and temporary handle `closeAsync()` fails, instead of throwing after live publication. Pre-publication failures still roll back and reject with the primary error; catastrophic rollback failures mark `rollbackFailed: true`.
   - **Local restore outcome & housekeeping isolation:** Updated [restore-local-backup.service.ts](../../src/modules/local-backup/services/restore-local-backup.service.ts) and [use-local-backup.ts](../../src/modules/local-backup/hooks/use-local-backup.ts) to track `databasePublished` and `rollbackFailed` separately (avoiding spurious remounts on clean pre-publication rollbacks), run `finalizeRestoredWorkspace()` and each Quick Sync baseline/conflict reset step in isolated guards, store a typed `BackupNotice | null` (`success` / `warning` / `error`) via `consumeLocalRestoreNotice()`, surface truthful `"warning"` notices stating the backup is active when cleanup/housekeeping or concurrent invalidation occurs, and preserve critical `"error"` recovery guidance across remount on catastrophic rollback failure.
   - **Shared Google Drive consumer alignment:** Updated [restore-google-drive-backup.service.ts](../../src/modules/google-drive-backup/services/restore-google-drive-backup.service.ts) and [use-google-drive-backup.ts](../../src/modules/google-drive-backup/hooks/use-google-drive-backup.ts) (`restoreGoogleDriveBackup` and `restoreQuickSyncBackup`) with the same publication/cleanup separation, isolated housekeeping, and typed `BackupNotice` handoff.
   - **Verification:** Updated the two `V2-06` handle-close tests in [snapshot-replacement.test.cjs](../../src/infrastructure/database/__tests__/snapshot-replacement.test.cjs) and added 8 end-to-end LB-F01 regression tests in [restore-publication-outcome.test.cjs](../../src/modules/local-backup/__tests__/restore-publication-outcome.test.cjs). All 117 tests across `local-backup`, `snapshot-replacement`, `google-drive-backup`, and `onboarding` passed (`0` failed); `npx tsc --noEmit` exited 0. Release notes skipped at user request.

### LB-F02 — Automatic work outlives the workspace or configuration that started it — FIX IMPLEMENTED

1. **Actual problem:** LB-P03 proves completion after disablement. **Source risk requiring a reset-specific regression:** an archive captured before reset can finish packing/saving after reset has cleared in-app backups, recreating a copy of the prior workspace. Replacement can similarly receive a stale archive. This report does not claim an executed reset data leak.
2. **Cause/path:** [automatic service](../../src/modules/local-backup/services/automatic-local-backup.service.ts) checks entitlement/config only before listing/creation and stores an uncancellable module promise. [processor](../../src/modules/local-backup/components/local-backup-processor.tsx) cancels scheduled callbacks on cleanup but not active work. Snapshot serialization releases its lock before portable packing/encryption/file publication; reset's replacement gate does not track this local promise.
3. **Smallest fix:** Reuse existing replacement/session coordination to drain or invalidate pending automatic jobs, with a guard before file publication/pruning. Define whether ordinary disablement finishes an existing job (Q-LB03); reset/replacement must isolate workspace data regardless. Keep this in current services/repositories rather than creating a new background framework.
4. **Regression proof:** Pause actual archive work after snapshot, perform reset or restore, resume it, and assert that old bytes/files cannot appear in the new workspace or influence retention. Also cover sample transition, entitlement loss, disablement, unmount/resume and concurrent due calls. Verify no snapshot/replacement lock inversion and no extra render-time reads.
5. **Remediation implemented:**
   - **Dedicated replacement generation & draining:** Added `getReplacementOperationGeneration()` and `isReplacementOperationCurrent(token)` in [quick-sync-operation-coordinator.ts](../../src/infrastructure/sync/quick-sync-operation-coordinator.ts) (exported via [src/infrastructure/sync/index.ts](../../src/infrastructure/sync/index.ts)), incremented only inside `withQuickSyncReplacement` so reset/restore drain and invalidate local automatic jobs without cloud Quick Sync sign-out/disablement spuriously cancelling offline local backups.
   - **Tracked automatic jobs & cooperative cancellation:** Updated [automatic-local-backup.service.ts](../../src/modules/local-backup/services/automatic-local-backup.service.ts) to register active jobs via `trackQuickSyncOperation`, maintain a local `automaticSessionVersion` (`invalidateAutomaticLocalBackups()`), enforce pre-flight + post-list + post-snapshot + mid-attachment-chunk + pre-save + pre-prune guards (`isReplacementOperationCurrent`, `!isQuickSyncReplacementPending()`, `!isDatabaseReplacing()`, `isPro`, `isPersonalWorkspace()`, and `config.enabled`), and sequence superseded due calls instead of returning a dying promise. Threaded optional `assertCurrent` / `assertBeforeSave` hooks through [backup-attachments.service.ts](../../src/modules/local-backup/services/backup-attachments.service.ts), [create-backup-archive.service.ts](../../src/modules/local-backup/services/create-backup-archive.service.ts), and [create-local-backup.service.ts](../../src/modules/local-backup/services/create-local-backup.service.ts).
   - **Disablement, storage-clear & workspace-mode invalidation (Q-LB03):** Wired `invalidateAutomaticLocalBackups()` into [configure-automatic-local-backup.service.ts](../../src/modules/local-backup/services/configure-automatic-local-backup.service.ts) when saving `enabled === false`, [clear-local-backup-storage.service.ts](../../src/modules/local-backup/services/clear-local-backup-storage.service.ts), and [local-backup-processor.tsx](../../src/modules/local-backup/components/local-backup-processor.tsx) when `!isPersonalWorkspace`.
   - **Verification:** Added 7 end-to-end LB-F02 regression tests in [automatic-backup-isolation.test.cjs](../../src/modules/local-backup/__tests__/automatic-backup-isolation.test.cjs) covering reset drain/no-leak, restore drain/no-deadlock, disable-then-re-enable, Pro loss, sample transition, cloud Quick Sync isolation, and same-session coalescing + direct storage clear. All 124 tests across `local-backup`, `snapshot-replacement`, `google-drive-backup`, and `onboarding` passed (`0` failed); `npx tsc --noEmit` exited 0. Release notes skipped at user request.

### LB-F03 — Schedule persistence and first-backup completion have conflicting outcomes — FIX IMPLEMENTED

1. **Actual problem:** LB-P01 leaves enabled and frequency committed after write three fails. LB-P02 rejects on disk-full even though the requested enabled schedule is already saved. The manager can retain its old switch/schedule while the processor uses the new values.
2. **Cause/path:** [repository](../../src/modules/local-backup/repositories/local-backup-settings.repository.ts), lines 50–77, performs five independent upserts. [configure service](../../src/modules/local-backup/services/configure-automatic-local-backup.service.ts), lines 14–16, persists before awaiting backup creation; [hook](../../src/modules/local-backup/hooks/use-local-backup.ts), lines 182–195, updates displayed config only if the entire call resolves. `configuring` exists but is never set.
3. **Smallest fix:** Make the five local settings updates atomic under a service-controlled transaction and pass its context to the repository. Treat the immediate backup attempt as a separate background outcome, render the effective normalized configuration, and expose any backup failure honestly. Keep local schedule saving independent of cloud requests.
4. **Regression proof:** Inject each upsert failure and assert all old settings remain; test enabled/disabled and free/Pro normalized values. Inject due creation/pruning failures after save, assert truthful UI/persisted state, and test rapid successive edits without schedule fields reverting. Measure fixed write/query counts.
5. **Remediation implemented:**
   - **Atomic 5-key transaction & normalization:** Updated [local-backup-settings.repository.ts](../../src/modules/local-backup/repositories/local-backup-settings.repository.ts) to export `normalizeAutomaticBackupConfig` and accept an optional `DbContext` (`tx`) in `getAutomaticBackupConfig` and `saveAutomaticBackupConfig`, returning the normalized config. Updated [configure-automatic-local-backup.service.ts](../../src/modules/local-backup/services/configure-automatic-local-backup.service.ts) to compute `effectiveConfig` (enforcing Free/Pro and schedule normalization), persist all 5 keys atomically inside `db.transaction((tx) => saveAutomaticBackupConfig(effectiveConfig, tx))`, invalidate active jobs when disabled, queue offline-first Quick Sync without awaiting cloud work, and return `{ config, initialBackupPromise }` immediately so schedule persistence is cleanly decoupled from background due-backup execution.
   - **Race-free hook & truthful UI feedback:** Updated [use-local-backup.ts](../../src/modules/local-backup/hooks/use-local-backup.ts) to merge patches against a synchronous `configRef`, immediately apply the normalized `result.config`, guard detached `initialBackupPromise` completions with a monotonic run ID + mounted ref, refresh the backup list when a new automatic backup finishes, and surface a truthful `"warning"` notice (`"Your automatic backup schedule was saved, but the initial backup could not be completed..."`) if the immediate backup fails — keeping the saved schedule visibly intact. Updated [local-backup-screen.tsx](../../src/modules/local-backup/screens/local-backup-screen.tsx) to pass patches directly to `updateAutomaticConfig` and render toast copy from the returned normalized `result.config` (and error details on true save failure).
   - **Verification:** Added 8 end-to-end LB-F03 regression tests in [automatic-backup-schedule.test.cjs](../../src/modules/local-backup/__tests__/automatic-backup-schedule.test.cjs) using real in-memory SQLite + Drizzle, covering atomic rollback on every upsert position (1–5), fixed 1-transaction/5-write counts, Free/Pro and invalid-field normalization, detached disk-full backup failure keeping the schedule enabled with a warning notice, and rapid successive schedule edits without reverting prior fields. All 132 tests across `local-backup`, `snapshot-replacement`, `google-drive-backup`, and `onboarding` passed (`0` failed); `npx tsc --noEmit` exited 0. Release notes skipped at user request.

### LB-F04 — The manager has no single mutation owner — FIX IMPLEMENTED

1. **Actual problem:** LB-P05 starts two creates from the same callback and `refresh()` sets idle while both await completion. This permits extra backups and conflicting notices. Restore is serialized at the infrastructure level, but the UI does not deduplicate repeated intent. Delete clears its confirmation target before success.
2. **Cause/path:** [hook](../../src/modules/local-backup/hooks/use-local-backup.ts) only calls `setOperation`; no synchronous in-flight guard exists. Each action and `refresh` independently writes `idle` in finally. [passphrase handler](../../src/modules/local-backup/components/backup-passphrase-modal.tsx) has no submit ref; both keyboard submission and press invoke it. [screen delete handler](../../src/modules/local-backup/screens/local-backup-screen.tsx), lines 464–470, drops the selected target before awaiting removal.
3. **Smallest fix:** Give each mutation a synchronous guard/ownership token in the existing hook; separate read loading from mutation pending state. Preserve failed destructive-action context and clear it on success/dismissal. Protect keyboard and button submission with the same owner.
4. **Regression proof:** Double-invoke create/restore/delete, including keyboard plus button, before any re-render; assert one service call and one notification. Resolve overlapping reads/actions out of order and assert pending remains accurate, errors retain retry context, and stale completion after unmount/replacement cannot overwrite the next session.
5. **Remediation implemented:**
   - **Single synchronous mutation owner & decoupled refresh:** Updated [use-local-backup.ts](../../src/modules/local-backup/hooks/use-local-backup.ts) to separate read loading (`isLoadingList` + monotonic `refreshRequestIdRef`) from active mutations (`mutationOperation` + synchronous `activeMutationTokenRef` / `beginMutation` / `endMutation`), deriving `operation = mutationOperation ?? (isLoadingList ? "loading" : "idle")`. Duplicate invocations of `createBackup`, `restoreBackup`, `pickBackup`, `exportBackup`, and `removeBackup` before re-render exit synchronously; `refresh()` can never reset an active mutation to `"idle"`; out-of-order refreshes discard stale results; and unmount invalidates pending reads/mutations so late completions cannot mutate state.
   - **Passphrase submit guard & confirmation retention:** Updated [backup-passphrase-modal.tsx](../../src/modules/local-backup/components/backup-passphrase-modal.tsx) with synchronous `submittingRef` and `mountedRef` guards so simultaneous keyboard `onSubmitEditing` and button `onPress` invoke `onSubmit` strictly once and block dismissal while submitting. Updated [local-backup-screen.tsx](../../src/modules/local-backup/screens/local-backup-screen.tsx) to keep `deleteCandidate` mounted with `pending={backup.operation === "deleting"}` until `removeBackup` returns `true` (retaining retry context on failure), pass `pending={busy}` and cancel guards on the restore confirmation modal, and avoid clearing `recordsOnlyPrompt` before mutation ownership is acquired.
   - **Verification:** Added 6 end-to-end LB-F04 regression tests in [local-backup-mutation-ownership.test.cjs](../../src/modules/local-backup/__tests__/local-backup-mutation-ownership.test.cjs) covering pre-rerender double-invokes across all 5 mutations, overlapping `refresh()` during pending create, out-of-order `refresh()` resolution, failed delete retry, unmount safety, and simultaneous keyboard + button submission in `BackupPassphraseModal`. All 138 tests across `local-backup`, `snapshot-replacement`, `google-drive-backup`, and `onboarding` passed (`0` failed); `npx tsc --noEmit` exited 0. Release notes skipped at user request.

### LB-F05 — High attachment counts bypass records-only recovery

1. **Actual problem:** LB-P08 rejects for 5,001 active receipt records even with `allow-records-only-fallback`. The error is not recoverable. Thus valid large datasets can still block automatic creation or mandatory pre-restore/pre-import safety creation without the consent path available for missing/oversized files.
2. **Cause/path:** Public [Notes](../../src/modules/notes/services/backup-attachments.service.ts) and [Transactions](../../src/modules/transactions/services/backup-attachments.service.ts) inventory services throw a generic count-limit error after collecting over 5,000 rows. Portable packing separately throws `manifest-invalid` for the 1 MiB manifest limit. `isRecoverableAttachmentBackupError` recognizes only missing/changed and portable-size errors; the hook cannot offer its explicit records-only retry for these capacity limits.
3. **Smallest fix:** Distinguish supported-capacity exhaustion from corrupt/invalid manifest data, propagate a typed capacity result through existing public owners, and apply the agreed strict-versus-explicit-fallback policy. Preserve all caps; never make malformed records silently acceptable. No new query layer or migration is required.
4. **Regression proof:** Test 5,000/5,001 per owner, combined manifest boundaries, zero-byte valid files and normal corrupt metadata. Assert strict rejection, explicit consent for manual/safety callers, allowed automatic fallback and truthful coverage. Import still creates its required safety copy before any mutation.

### LB-F06 — Background results and failures are invisible to a mounted manager

1. **Actual problem:** A processor storage failure is discarded; reopening the manager cannot reveal its cause because no error is stored. A successful automatic backup, imported safety copy or schedule change can leave the mounted list/config stale until remount or a manager-owned mutation. A list read failure becomes an empty-looking list with a notice and no visible retry control.
2. **Cause/path:** [processor](../../src/modules/local-backup/components/local-backup-processor.tsx) catches and ignores failures despite the comment claiming the manager reports them. [hook](../../src/modules/local-backup/hooks/use-local-backup.ts) runs refresh only in its mount effect and local create/delete completion; it has no focus/file-change subscription or processor result channel. `refresh` swallows read errors and callers can subsequently replace that notice with a success notice.
3. **Smallest fix:** Add a bounded focus/result refresh using existing scheduling conventions, an actionable retry state, and a lightweight owner-local automatic-backup status/error notification. Refresh only active consumers; do not introduce a root context that pushes archive progress through all screens. Keep successful archive saves distinct from failed list refresh/pruning.
4. **Regression proof:** Keep the manager mounted through automatic success/failure and external safety creation; assert updated rows/status once, no duplicate mount+focus query, retained rows on failure and working retry. Cover focus/blur cancellation, restore remount and processor errors after the manager unmounts.

### LB-F07 — Eager reads and list rendering need explicit performance bounds

1. **Actual problem:** LB-P04 proves synchronous settings access before the manager's first paint and a duplicate config read on mount. Source shows eager enumeration of every manual backup even while the restore list is closed, plus un-memoized rows and inline row callbacks. These violate project performance rules; no native frame-rate failure is asserted.
2. **Cause/path:** Hook `useState(() => getAutomaticBackupConfig())` runs during render; mount refresh repeats it. [file repository](../../src/modules/local-backup/repositories/local-backup-files.repository.ts) performs synchronous `directory.list`, up to eight header reads before yielding, then a synchronous full sort. [screen](../../src/modules/local-backup/screens/local-backup-screen.tsx) constructs the closed list modal subtree without an outer visibility guard; its `BackupRow` is not memoized and its `renderItem`/callbacks are inline. Native Modal internals may suppress child mounting, but the explicit project visibility contract is absent.
3. **Smallest fix:** Use a safe initial config and cancelable after-paint read; gate the list and defer its expensive work until opened, with truthful loading/error states and a lightweight summary strategy. Stabilize/memoize recurring rows. Measure before choosing a more complex file catalog; do not add a second persistent source of truth casually.
4. **Regression proof:** Count zero synchronous SQLite reads during initial render and one resolved settings read per intended load; test closed/open/focus transitions, cancellation and out-of-order reads. With 10/100/1,000 headers, record enumeration/sort duration and row renders; profile native navigation/scrolling with release fixtures and ensure no hidden list work or context cascade.

### LB-F08 — Localization and passphrase interaction contracts are incomplete

1. **Actual problem:** Core action, warning, error, scheduling and spoken labels remain English in Filipino/Spanish. Dates follow device `toLocaleString(undefined)` rather than selected app locale. The passphrase close icon is 20px with 10px hit slop on each side: a nominal 40px effective target, below 44px. Close callbacks do not explicitly dismiss the keyboard.
2. **Cause/path:** [screen](../../src/modules/local-backup/screens/local-backup-screen.tsx), [hook](../../src/modules/local-backup/hooks/use-local-backup.ts) notices and [passphrase modal](../../src/modules/local-backup/components/backup-passphrase-modal.tsx) use hardcoded copy. Only route/selected attachment coverage labels use localization. Modal direct `onCancel` handlers omit `Keyboard.dismiss()`. The passphrase modal's hooks run while invisible, although these hooks are lightweight and perform no domain query.
3. **Smallest fix:** Localize existing surfaces and domain error codes in en/fil/es, format dates/times using the selected locale, provide a 44px close target and a shared keyboard-dismiss close path. Keep low-level corruption information useful without exposing raw implementation details in normal product copy. Explicitly gate modal content without introducing a new provider.
4. **Regression proof:** Translation key parity and actual selected-language output for all operations/coverage/errors; selected locale differing from device locale; correct spoken protection/coverage/disabled states. Native keyboard-open close/back/backdrop must work on the first tap with draft and pending behavior preserved. Verify TalkBack/VoiceOver and effective, non-overlapping targets.

### LB-F09 — Large-text and keyboard containment is not established

1. **Actual problem/evidence level:** **Source risk / needs native validation.** No screenshot or native overlap reproduction exists in this audit. The create-with-password form can grow taller than available keyboard space; its card has no scrolling or max-height strategy. Other risk surfaces are listed in §8.
2. **Cause/path:** [passphrase modal](../../src/modules/local-backup/components/backup-passphrase-modal.tsx) centers a card containing two protection choices, up to two inputs, warning and a fixed horizontal action row; KeyboardAvoidingView alone does not provide scrolling. Screen automatic title/PRO/switch row does not wrap; the absolute operation banner has a left inset but no right bound.
3. **Smallest fix if reproduced:** Use local native flex/wrapping, shrink bounds, viewport-aware scrollable form content and accessible action placement. Preserve readable font scaling and complete warnings/actions; avoid text measurement loops, forced global font reductions or clipping as a substitute for containment.
4. **Regression proof:** Execute §8's same-data native matrix, record whole-surface screenshots before/after and confirm keyboard/action reachability. Automated style assertions alone cannot close this finding. Measure layout passes and keep archive work/query counts unchanged.

## 7. Runtime performance assessment — 60–120fps

**Can work block navigation or animations?** Yes, individual synchronous settings/file/manifest/hash/migration steps remain on the JS path. Existing 64 KiB chunk yields, asynchronous SQLite serialization/copy, native AES and the native-driven list skeleton are useful protections, not measured frame-rate proof. Full byte-buffer allocation/native bridging can still cause memory or frame stalls.

**Can changes trigger context/render cascades?** This module adds no provider and no root pathname subscription. Operation/notice/config updates re-render the manager, whose visible rows lack memoization/stable handlers. The global processor consumes workspace context; it does not broadcast archive progress. Preserve that limited scope during remediation.

| Path | SQL / file bounds and complexity | Implication |
| --- | --- | --- |
| Manager initial render + mount | One settings `IN (5 keys)` SELECT in state initialization, one after metadata listing: **two SELECTs**, each returns ≤5 rows. PK-backed setting lookup is approximately O(log S) per key; result size is fixed. No ledger hydration. | Small queries still violate zero-query first-render discipline; errors during initial render bypass hook notice handling. |
| Backup metadata list | Zero SQLite queries; every `.kfb` header read is ≤12 + 65,536 bytes. Enumerates F files and sorts all F: O(F log F), O(F) metadata memory. Yield after each eight files. Manual backup count has no bound. | No payload decryption on list; batch I/O, initial enumeration and final sort remain synchronous. List virtualization does not bound preprocessing. |
| Automatic due check | Cached Pro getter: zero SQL. One settings SELECT if Pro; full metadata list if enabled. Actual backup only when due, then another full list for pruning. Configure-enabled path additionally performs five writes and the due service's config read. | No N-per-ledger loop, but unnecessary all-file scans grow with retained manual files. Reuse already-read config where safe. |
| Attachment inventory | Each owner reads sorted 500-row pages plus terminal empty page: `ceil(A/500) + 1` SELECTs per owner when completed normally. Zero attachments still probes both owners. Hard cap >5,000 per owner. Existing test: 1,001 rows → **4 queries**, indexed, no temporary B-tree. | SQL results are bounded per page; accumulated attachment metadata remains O(A). No dynamic `IN` list exceeds 500 in this path. |
| Pack / hash / encryption | O(D + B + A) work for D database bytes, B attachment bytes and A entries; portable payload ≤32 MiB, manifest ≤1 MiB; copy/hash loops use 64 KiB chunks/yields. scrypt uses `asyncTick: 4`, 64 MiB maxmem configuration. | Multiple database/payload/archive/native crypto buffers coexist. The portable cap does not bound peak heap to 32 MiB; records-only v1 payload is not protected by the portable v2 cap. |
| Restore | In a normal successful replacement: **three async integrity/schema pairs** (candidate, rollback, final live), plus checkpoints, copy and migration/maintenance work. Inventory/preparation adds owner pages and per-attachment rebinding updates with yields. | Statement count for baseline verification is fixed; integrity checks and migrations still scale with data. No O(1) time claim. Preserve atomic recovery and forced maintenance. |
| Resume / offscreen | Processor initial run deferred after interactions; active resumes delayed **2 seconds** and scheduled callback handles cancelled on background/unmount. Already-running archive work is not cancelled. | Good resume staggering; incomplete lifecycle isolation is LB-F02. Closed list/form and focus cancellation need LB-F06/F07. |

No native frame times, maximum synchronous slice, peak memory or DevTools render counts were measured. Release validation must target 8.3–16.6ms frame budgets during navigation, gestures and scrolling with 1k–10k+ ledger rows, near-cap archives and many manual backup headers. This documentation-only change has **zero application runtime impact**.

## 8. Unified layout, localization, accessibility and interaction review

**Commit:** `ba5c39d34189c8edf1fdc549ab71c96a1805e95f`. **Evidence:** source inspection only; device/OS, measured content widths, font/display settings and screenshots are **not obtained**. All geometry cases below are pending native validation; no “verified fixed” or “passes matrix” claim is made.

Run every applicable case at **320/360/390 logical-pixel portrait widths**, smallest supported device, landscape and tablet/split window; normal/~130%/150%/200% font scales and larger display size; English/Filipino/Spanish, including app locale differing from device locale. Record insets and actual content width. Use long accented/emoji/unbroken file names (including invalid-file rows), long dates, 1/7/10/1,000 counts and realistic large archive sizes. Money inside the restored fixture must remain exact, but this manager has no visible monetary total to stretch artificially.

| Surface / IDs | Expected and source risk | Required native evidence |
| --- | --- | --- |
| Summary/header — LB-F09 | Icon, title, date/size and shield remain inside card. `summaryCopy` is flexible; full localized date and larger text must remain readable. Initial loading must not imply a confirmed empty inventory. | Full summary and neighboring actions at every width/font state, empty/loading/content/error. |
| Automatic title/PRO/switch — LB-F08/F09 | Title, badge and switch remain visible with 44px effective interaction areas. Inner title row does not wrap; card hides overflow. Existing flex copy helps but is not proof. | Free/Pro, personal/sample, on/off/pending, longest translations and schedule picker open. |
| Backup rows — LB-F07/F09 | Kind, full protection/coverage and date/size remain readable; malformed filename reflows. `backupCopy.minWidth=0` and a separate 44px action row are useful safeguards. | Included/records-only, protected/unprotected, valid/damaged, empty/long list; no card escape or clipped action. |
| Passphrase — LB-F08/F09 | Full warning, inputs and Create/Restore/Cancel/Close remain reachable with keyboard open/closed; large text can grow/scroll. Current card lacks scrolling and max-height policy. | Create unprotected/password, mismatch/short/long password, wrong-password notice, restore pending, keyboard submit plus press, OS back/backdrop and one-tap close. |
| Confirmation/consent/error — LB-F04/F08/F09 | Entire replacement/records-only explanation and long confirmation label fit; consent applies to the right candidate and cannot double-submit. Shared ConfirmModal has Import hardening, but this caller's stacked presentation is unverified. | Protected and unprotected restore, both fallback reasons, count-limit handling after remedy, cancel/retry/pending and nested notice presentation. |
| Operation banner — LB-F09 | Long translated operation remains within viewport without covering essential controls; absolute banner has no right bound. | Creating/importing/exporting/restoring/deleting/configuring at narrow width, landscape and large text. |
| Storage help / Pro / toast — LB-F08/F09 | Long explanations and schedule success/error copy remain contained; no essential warning hidden by clipping. | Light/dark, large font, screen reader focus order and dismiss actions. |
| Accessibility/privacy — LB-F08 | Speak displayed coverage, protection, operation and disabled state in selected language. No hidden passphrase value in labels; export/unprotected warning stays explicit. | TalkBack/VoiceOver, radio selection, progress/error announcement, 44px targets and keyboard dismissal. |

Record screenshots of the complete surface and surrounding content, platform/settings, exact valid fixture, expected versus actual geometry and retest results here. Truncation may not hide warnings, protection/coverage or primary actions. This table is part of the feature report; no standalone layout document was created.

## 9. Product decisions and accepted constraints

No new user policy decision or accepted deferral was obtained during this audit. Preserve existing Import safety-copy consent and all earlier feature policies unless explicitly changed.

| ID | Decision needed / existing behavior | Scope |
| --- | --- | --- |
| Q-LB01 | Automatic means “check when the app opens/resumes,” not an OS task or continuously armed foreground timer. Decide whether the wording must disclose this or foreground due-time scheduling is required. | Do not promise exact background execution without platform evidence. |
| Q-LB02 | Manual encryption is optional; automatic and pre-restore/pre-import safety copies use no archive passphrase. Confirm whether independent protection/retention controls are wanted for those copies. | Existing policy observation, not a proven encryption bypass. No security redesign implied. |
| Q-LB03 | **Resolved (cancel on disable):** Ordinary disablement invalidates and cancels any in-flight automatic job before file publication/pruning; reset, restore, sample transition, and entitlement loss likewise isolate workspace data. | Implemented in LB-F02; verified by `automatic-backup-isolation.test.cjs`. |
| Q-LB04 | `valid` metadata means parseable header, not full payload verification. A damaged automatic payload can still look ready and satisfy the latest-backup due check until next slot. Decide how readiness/verification should be represented. | Do not solve this by hashing/decrypting every archive on the navigation thread. Native corruption/recovery fixture pending. |
| Q-LB05 | Legacy/records-only archives preserve attachment records, which may refer to missing files or old cloud IDs. Confirm the intended cross-device re-download behavior and handling of deleted attachment records. | Current active-only inventory is intentional source scope; do not claim full Trash-file portability without a contract/test. |
| Q-LB06 | Safety retention preserves the new URI even when its archived timestamp sorts outside the first ten. Decide whether ten is a strict maximum or preserving the new copy may temporarily keep eleven. | Existing retention tests use monotonic creation time; clock rollback/tied timestamps need dedicated cases. |

Necessary complexity: verified manifests, portable caps, authenticated encryption, fresh-key file installation, safety copies, snapshot locks, replacement quarantine and rollback all protect real data. Keep them. Improvements should target the specific outcome/lifecycle/query boundaries above rather than rewriting backup formats or restructuring features.

## 10. Regression plan and sign-off record

| Order | Durable proof to add before fixes | Expected coverage |
| --- | --- | --- |
| 1 | LB-F01 actual snapshot → restore → hook tests | Committed versus rolled-back ledger, cleanup/finalization failure, truthful result, baseline and single remount. |
| 2 | LB-F02 automatic → reset/replacement integration | Pause after snapshot and before save/prune; no stale file publication, old data disclosure, retention crossover or deadlock. |
| 3 | LB-F03/F04 settings and hook callback tests | Atomic five-key failure rollback, normalized effective config, saved-setting/backup-error distinction, rapid taps, out-of-order read/pending ownership. |
| 4 | LB-F05 capacity/policy boundary tests | Typed capacity versus corruption, 5,000/5,001 rows, combined manifest cap, strict/default behavior, explicit safety consent and Import atomicity. |
| 5 | LB-F06/F07 mounted manager/processor tests | Focused result delivery, background errors/retry, deferred cancellation, closed list gating, bounded SQL counts and stable row renders. |
| 6 | Money/relationship fixture expansion | Actual archive + publication + public consumer calculations: transfers/fees/refunds, FX and 0/2/3-decimal currencies, splits, pockets, archived accounts, issued card history, schedules, subscriptions, goals and notes. Preserve IDs/links and independent amounts. |
| 7 | LB-F08/F09 native matrix and performance | Selected-language parity, keyboard/modal focus, provider/cache lifetime, app kill/low storage, offline/resume, screen reader, screenshots, release-device frame/peak-memory measurements. |

Keep new regression tests with existing owning modules. Services control transaction boundaries; repositories accept transaction contexts; external callers use public exports. Before each production fix, repeat the four-question gate with a durable failing test and the final smallest diff. No architecture rewrite is needed to start.

- [x] Review the checklist and every existing report in `audits/`; select and explain the next priority.
- [x] Map entry points, ownership, file/database relationships and relevant external consumers.
- [x] Run selected existing regressions and TypeScript; preserve eight host probes and independent expectations.
- [x] Assess query counts, complexity, deferred work, row rendering, offline behavior, archive memory and native evidence limits.
- [x] Include layout, localization, accessibility and interaction review in this report.
- [ ] Settle Q-LB01–Q-LB06 and disposition LB-F01–LB-F09; policy questions are not accepted limitations yet.
- [ ] Add durable failing regressions and implement/revalidate the scoped fixes.
- [ ] Complete whole-feature restored-consumer parity and affected Import/Drive/Settings regressions on the final candidate.
- [ ] Complete native provider/crypto/keyboard/restart/low-storage/offline acceptance and §8 screenshots.
- [ ] Measure release-build navigation/scrolling/idle stability and peak memory against the 60–120fps target.

**Decision:** Audit complete; **feature sign-off withheld** pending findings review, remediation and native evidence. This pass changes documentation only, so no release-note entry or version bump is needed. Any later implemented fix must follow the repository's release-note/localization and version-decision rules.

## Appendix A. Reproducible host probes

Run from the repository root with its installed dependencies and Node 22.23.5 or compatible `node:sqlite`. The following scripts are host fault-injection tools, not native tests. Save each fenced block to a temporary `.cjs` file outside the repository and execute it with `node <temporary-file>`. They do not access the application's device database. Script 2 reuses the setup portion of the existing safety-backup test; its disposable directories are guarded by that harness's cleanup routine. Expected outputs are LB-P01–LB-P08 in §5. No additional standalone layout/report files are required.

### Script 1 — settings, scheduling, callback ownership and restore outcome

```javascript
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.cwd(),req=require('node:module').createRequire(path.join(root,'package.json')),ts=req('typescript');
function load(file,imports={}){const exports={};const code=ts.transpileModule(fs.readFileSync(path.join(root,file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;vm.runInNewContext(code,{exports,require:n=>{if(n in imports)return imports[n];throw Error('Unexpected import: '+n);},setTimeout,clearTimeout,Uint8Array,TextDecoder,Date,Promise,console});return exports;}
const schedule=load('src/utils/backup-schedule.ts');
const Module=require('node:module'),originalLoad=Module._load;Module._load=function(name,...args){if(name==='expo-sqlite')return {};return originalLoad.call(this,name,...args);};const {DatabaseSync}=require('node:sqlite'),{drizzle}=req('drizzle-orm/expo-sqlite');
const sqlite=new DatabaseSync(':memory:');sqlite.exec('CREATE TABLE settings(key TEXT PRIMARY KEY,value TEXT NOT NULL,updated_at INTEGER NOT NULL)');
const schema=load('src/infrastructure/database/schema/settings.ts',{'drizzle-orm/sqlite-core':req('drizzle-orm/sqlite-core')});let writes=0,reads=0,failWrite=Infinity;
const db=drizzle({prepareSync(query){return{executeSync(params){if(/^insert/i.test(query)&&++writes===failWrite)throw Error('injected third write failure');const stmt=sqlite.prepare(query);if(/^select/i.test(query)){reads++;const rows=stmt.all(...params);return{getAllSync:()=>rows};}return stmt.run(...params);},executeForRawResultSync(params){reads++;const rows=sqlite.prepare(query).all(...params);return{getAllSync:()=>rows.map(Object.values)};}};}});
const repository=load('src/modules/local-backup/repositories/local-backup-settings.repository.ts',{'drizzle-orm':req('drizzle-orm'),'@/infrastructure/database/client':{db},'@/infrastructure/database/schema':schema,'@/utils/backup-schedule':schedule});
const config={enabled:true,frequency:'weekly',timeOfDay:'18:00',weekday:2,dayOfMonth:15};failWrite=3;
assert.throws(()=>repository.saveAutomaticBackupConfig(config),/third write/);const partial=sqlite.prepare('SELECT key,value FROM settings ORDER BY key').all();assert.equal(partial.length,2);console.log('LB-P01_PARTIAL_SETTINGS',JSON.stringify(partial));sqlite.close();
(async()=>{
 let saved=null;const service=load('src/modules/local-backup/services/configure-automatic-local-backup.service.ts',{'@/infrastructure/sync':{queueDebouncedQuickSync(){}},'@/modules/local-backup/repositories/local-backup-settings.repository':{saveAutomaticBackupConfig:c=>{saved=c;}},'@/modules/pro':{getCurrentProStatus:()=>({isPro:true})},'./automatic-local-backup.service':{runAutomaticLocalBackupIfDue:async()=>{throw Error('disk full');}}});
 await assert.rejects(service.configureAutomaticLocalBackup(config),/disk full/);assert.equal(saved.enabled,true);console.log('LB-P02_CONFIG_REJECTED_BUT_ENABLED',JSON.stringify(saved));
 let resolveCreate,enabled=true;const automatic=load('src/modules/local-backup/services/automatic-local-backup.service.ts',{'@/modules/local-backup/repositories/local-backup-files.repository':{listLocalBackupFiles:async()=>[],pruneAutomaticLocalBackups:async()=>{}},'@/modules/local-backup/repositories/local-backup-settings.repository':{getAutomaticBackupConfig:()=>({...config,enabled})},'@/modules/local-backup/utils/automatic-backup-schedule':{isAutomaticBackupDue:()=>true},'@/modules/pro':{getCurrentProStatus:()=>({isPro:true})},'./create-local-backup.service':{createLocalBackup:()=>new Promise(r=>{resolveCreate=r;})}});
 const automaticJob=automatic.runAutomaticLocalBackupIfDue();await new Promise(setImmediate);enabled=false;resolveCreate({uri:'old-workspace.kfb'});const afterDisable=await automaticJob;assert.equal(afterDisable.uri,'old-workspace.kfb');console.log('LB-P03_AUTOMATIC_COMPLETES_AFTER_DISABLE',JSON.stringify(afterDisable));
 let hooks=[],cursor=0,effects=[],configReads=0,creates=0,createResolvers=[];
 const react={useState(initial){const index=cursor++;if(!(index in hooks))hooks[index]=typeof initial==='function'?initial():initial;return[hooks[index],value=>{hooks[index]=typeof value==='function'?value(hooks[index]):value;}];},useCallback:fn=>fn,useEffect:fn=>{effects.push(fn);}};
 const hook=load('src/modules/local-backup/hooks/use-local-backup.ts',{'react':react,'@/modules/local-backup/repositories/local-backup-settings.repository':{getAutomaticBackupConfig:()=>{configReads++;return config;}},'@/modules/local-backup/repositories/local-backup-files.repository':{listLocalBackupFiles:async()=>[]},'@/modules/local-backup/services/configure-automatic-local-backup.service':{configureAutomaticLocalBackup:service.configureAutomaticLocalBackup},'@/modules/local-backup/services/create-local-backup.service':{createLocalBackup:()=>{creates++;return new Promise(r=>createResolvers.push(r));}},'@/modules/local-backup/services/delete-local-backup.service':{},'@/modules/local-backup/services/pick-local-backup.service':{},'@/modules/local-backup/services/restore-local-backup.service':{consumeLocalRestoreNotice:()=>null},'@/modules/local-backup/services/share-local-backup.service':{},'@/modules/local-backup/utils/portable-backup':{isRecoverableAttachmentBackupError:()=>false}});
 function render(){cursor=0;return hook.useLocalBackup();}let state=render();const renderReads=configReads;effects[0]();await new Promise(setImmediate);state=render();assert.equal(configReads,2);console.log('LB-P04_CONFIG_READS',JSON.stringify({duringRender:renderReads,mountTotal:configReads}));
 const first=state.createBackup(null),second=state.createBackup(null);assert.equal(creates,2);await state.refresh();state=render();assert.equal(state.operation,'idle');console.log('LB-P05_OVERLAPPING_CREATES',JSON.stringify({creates,operationWhileBothPending:state.operation}));for(const resolve of createResolvers)resolve({size:1,attachmentCoverage:'included'});await Promise.all([first,second]);
 let published=false,announced=0;const restore=load('src/modules/local-backup/services/restore-local-backup.service.ts',{'@/infrastructure/database':{setDatabaseReplacing(){},announceDatabaseReplacement(){announced++;},replaceDatabaseFromSnapshot:async()=>{published=true;throw Error('candidate close failed');}},'@/infrastructure/sync':{withQuickSyncReplacement:fn=>fn(()=>{}),cancelDebouncedQuickSync(){},saveQuickSyncConfig(){},clearQuickSyncRemoteConflict(){},clearQuickSyncRemoteBaselineOnManualRestore(){},setQuickSyncRuntimeStatus(){}},'@/modules/onboarding':{finalizeRestoredWorkspace(){}},'@/modules/local-backup/repositories/local-backup-files.repository':{readLocalBackupFile:async()=>new Uint8Array([1])},'@/modules/local-backup/utils/backup-format':{readDatabaseBackup:async()=>({createdAt:new Date(),database:new Uint8Array([1])})},'./backup-attachments.service':{prepareBackupRestore:async b=>b.database,legacyAttachmentNotice:()=>''},'./create-local-backup.service':{createLocalBackup:async()=>({attachmentCoverage:'included'})}});
 await assert.rejects(restore.restoreLocalBackup('test',null),/close failed/);await new Promise(r=>setTimeout(r,10));assert.equal(published,true);assert.equal(announced,1);assert.equal(restore.consumeLocalRestoreNotice(),null);console.log('LB-P06_PUBLISHED_RESTORE_REJECTS',JSON.stringify({published,announced,notice:restore.consumeLocalRestoreNotice()}));
})().catch(error=>{console.error(error);process.exitCode=1;});

```

### Script 2 — migrated financial round-trip and inventory capacity

```javascript
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const root=process.cwd(),filename=path.join(root,'src/modules/local-backup/__tests__/safety-backup-policy.test.cjs');
let source=fs.readFileSync(filename,'utf8').split('afterEach(() => {')[0];
source+=String.raw`
(async()=>{
 createFixture();
 try {
  const dbPath=path.join(fixtureRoot,'migrated.db'),native=new DatabaseSync(dbPath);
  native.exec('PRAGMA foreign_keys=ON');
  const journal=require(path.join(root,'drizzle/meta/_journal.json'));
  for(const entry of journal.entries)native.exec(fs.readFileSync(path.join(root,'drizzle',entry.tag+'.sql'),'utf8'));
  native.exec("INSERT INTO account_types(id,name,account_group,sort_order,is_system,created_at,updated_at) VALUES('audit-wallet','Wallet','asset',0,0,0,0)");
  const account=native.prepare('INSERT INTO accounts(id,account_type_id,name,currency_code,opening_balance_minor_units,opening_balance_at,created_at,updated_at) VALUES (?,\'audit-wallet\',?,?,?,0,0,0)');
  account.run('cash','Cash','PHP',100000);account.run('savings','Savings','PHP',200000);account.run('bhd','Three decimals','BHD',1001);
  const insert=native.prepare('INSERT INTO transactions(id,account_id,type,currency_code,amount_minor_units,transaction_group_id,occurred_at,created_at,updated_at,deleted_at) VALUES (?,?,?,?,?,?,0,0,0,?)');
  for(const row of [['expense','cash','expense','PHP',-10000,null,null],['refund','cash','expense','PHP',2000,null,null],['reversal','cash','income','PHP',-1000,null,null],['out','cash','transfer','PHP',-30000,'move',null],['in','savings','transfer','PHP',30000,'move',null],['fee','cash','expense','PHP',-200,'move',null],['bhd-small','bhd','expense','BHD',-1,null,null],['trash','cash','expense','PHP',-77777,null,1]])insert.run(...row);
  const receipt=new Uint8Array([10,20,30,40]);
  native.prepare("INSERT INTO transaction_attachments(id,transaction_id,original_name,storage_key,mime_type,size_bytes,sha256,created_at,updated_at) VALUES('t1','expense','receipt.jpg','receipt.jpg','image/jpeg',4,?,0,0)").run(sha256Hex(receipt));
  const before=native.prepare('SELECT * FROM transactions ORDER BY id').all();native.close();snapshotBytes=new Uint8Array(fs.readFileSync(dbPath));
  const archive=await createBackupArchive(null,new Date('2026-12-01T00:00:00Z'),{attachmentPolicy:'strict'});
  const parsed=await readDatabaseBackup(archive.bytes,null);
  fs.writeFileSync(path.join(fixtureRoot,'restored.db'),parsed.database);const restored=new DatabaseSync(path.join(fixtureRoot,'restored.db'));
  assert.deepEqual(restored.prepare('SELECT * FROM transactions ORDER BY id').all(),before);
  const balances=Object.fromEntries(restored.prepare('SELECT a.id,a.opening_balance_minor_units+COALESCE((SELECT SUM(t.amount_minor_units) FROM transactions t WHERE t.account_id=a.id AND t.deleted_at IS NULL),0) AS balance FROM accounts a').all().map(r=>[r.id,r.balance]));
  assert.deepEqual(balances,{cash:60800,savings:230000,bhd:1000});assert.equal(restored.prepare('PRAGMA integrity_check').get().integrity_check,'ok');assert.deepEqual(restored.prepare('PRAGMA foreign_key_check').all(),[]);assert.deepEqual([...parsed.attachments[0].bytes],[...receipt]);restored.close();
  console.log('LB-P07_MIGRATED_MONEY_ROUNDTRIP',JSON.stringify({migrations:journal.entries.length,balances,ledgerRows:before.length,receiptBytes:parsed.attachments[0].bytes.length}));
  const inventory=new DatabaseSync(path.join(fixtureRoot,'workspace.db'));const add=inventory.prepare("INSERT INTO transaction_attachments VALUES (?, ?, 1, ?, NULL)");inventory.exec('BEGIN');for(let i=0;i<5000;i++)add.run('x'+String(i).padStart(4,'0'),'r'+i+'.jpg',sha256Hex(new Uint8Array([1])));inventory.exec('COMMIT');inventory.close();snapshotBytes=new Uint8Array(fs.readFileSync(path.join(fixtureRoot,'workspace.db')));
  let error;try{await createBackupArchive(null,new Date(),{attachmentPolicy:'allow-records-only-fallback'});}catch(e){error=e;}assert.match(error.message,/too many attachments/);assert.equal(isRecoverableAttachmentBackupError(error),false);console.log('LB-P08_COUNT_LIMIT_NO_FALLBACK',JSON.stringify({message:error.message,recoverable:isRecoverableAttachmentBackupError(error)}));
 } finally{cleanupDir(fixtureRoot);}
})().catch(e=>{console.error(e);process.exitCode=1;});
`;
const compiled=new Module(filename,module);compiled.filename=filename;compiled.paths=Module._nodeModulePaths(path.dirname(filename));compiled._compile(source,filename);

```
