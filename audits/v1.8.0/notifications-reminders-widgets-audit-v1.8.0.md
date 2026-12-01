# Notifications, Reminders and Widgets audit — v1.8.0

**Date:** December 1, 2026 — Asia/Singapore

**Reviewed commit:** `d20b501d839178646f9ed1c101e1b554ab450435`

**Working tree:** Clean before investigation. This pass adds only this report.

**Stage:** Code-level remediation & policy settlement complete (`NW-F01`–`NW-F11` fixed, `Q-NW01`–`Q-NW06` settled, and diagnostic/channel risks hardened with 129/129 host/SQLite regressions + `npx tsc --noEmit` passing; physical-device native/launcher visual & 60–120fps acceptance pending).

**Result:** **READY FOR CODE-LEVEL FEATURE SIGN-OFF** (pending final physical-device native delivery, launcher screenshot matrix, and release-build 60–120fps profiling). All eleven code findings (`NW-F01`–`NW-F11`), six product policy decisions (`Q-NW01`–`Q-NW06`), and host-fixable operational risks are resolved and covered by automated regressions; no stored-ledger corruption or measured frame-rate failure was established.

This documentation-only audit follows [AUDIT_CHECKLIST.md](../AUDIT_CHECKLIST.md) and [AGENTS.md](../../AGENTS.md), Sections 17–21. No production code, permanent tests, dependencies, migrations, release notes, version numbers or commits changed. Remediation directions are recommendations, not implemented fixes or accepted product decisions. Text layout is reviewed here, within the same feature report.

The exact [Expo SDK 57 reference](https://docs.expo.dev/versions/v57.0.0/), [Notifications reference](https://docs.expo.dev/versions/v57.0.0/sdk/notifications/) and [SQLite reference](https://docs.expo.dev/versions/v57.0.0/sdk/sqlite/) were consulted. The project declares Expo `~57.0.25`, Notifications `~57.0.23` and SQLite `~57.0.3`. This pass did not change dependencies or certify SDK/native compatibility.

## 1. Existing audit inventory and priority decision

Every existing Markdown file under `audits/` was checked for scope, recorded disposition, outstanding evidence, and audit-order recommendations. These are historical dispositions, not a rerun of each feature's previous sign-off. Later remediation records take precedence over older investigation paragraphs that remain in the reports.

| Existing document | Recorded status and relevance to this selection |
| --- | --- |
| [Audit checklist](../AUDIT_CHECKLIST.md) | Requires independent fixtures, lifecycle/recovery checks, bounded-query evidence, unified layout review and explicit incomplete native checks. |
| [Transactions](transactions-audit-v1.8.0.md) | Signed off as recorded; signed amounts, transfers, fees, refunds and mutation ownership remain authoritative. Post-commit alert dispatch needs its own validation. |
| [Accounts](accounts-audit-v1.8.0.md) | Signed off as recorded; derived balances and lightweight public reads feed widget totals. |
| [Dashboard](dashboard-audit-v1.8.0.md) | Ready as recorded; widget use of its full summary also requests history, unlike the lightweight base load. Dashboard sign-off does not bound widget refresh cost. |
| [Google Drive Backup](google-drive-backup-audit-v1.8.0.md) | Signed off as recorded. Restored settings/snapshots and in-flight native work remain relevant; transport redesign is outside this audit. |
| [Categories](categories-audit-v1.8.0.md) | Functional sign-off with native/performance follow-up. Budget ownership and category names affect alerts and widget summaries. |
| [Budgets](budgets-audit-v1.8.0.md) | BUD-F01–F14 resolved as recorded. Preserve BUD-F09 aggregate remaining/category-warning distinction and BUD-F10 period-scoped/split alert dispatch. NW-F03 isolates the still-uncovered delivery-failure case. |
| [Credit Cards](credit-cards-audit-v1.8.0.md) | Ready as recorded; use monitoring's remaining amounts and local due dates. Rechecking reminder lifecycle does not reopen billing corrections. |
| [Scheduled Transactions](scheduled-transactions-audit-v1.8.0.md) | Ready with explicit scale/polish deferrals. Calendar occurrence queries are shared with reminders; reminder scheduling must remain read-only. |
| [Calendar](calendar-audit-v1.8.0.md) | CAL-F01–F12 resolved as recorded; notification taps and date-window consumers need separate lifecycle acceptance. |
| [Subscriptions](subscriptions-audit-v1.8.0.md) | Signed off as recorded. Its localized reminder generator is retained; payment/renewal correctness does not establish immediate OS reminder invalidation. |
| [Reports](reports-audit-v1.8.0.md) | REP-F01–F14 resolved as recorded; queue proceeds Goals → Import → Local Backup → Search/Quick Entry → Notifications/Widgets. |
| [Goals](goals-audit-v1.8.0.md) | Code sign-off with native checks pending. GOAL-F12 already adds deadline cancellation/invalidation on goal changes and ordinary transaction recording; do not report those paths as absent. |
| [Data Import](data-import-audit-v1.8.0.md) | Code sign-off with native checks pending; same remaining queue. Replacements and complete imported financial state matter to background consumers. |
| [Local Backup](local-backup-audit-v1.8.0.md) | LB-F01–F09 resolved/accepted as recorded; native checks pending. DatabaseProvider remounts consumers after replacement, which supplies a fresh startup pass. |
| [Global Search / Quick Entry](global-search-quick-entry-audit-v1.8.0.md) | Latest completed code-level audit; GSQE-F01–F09 and policy decisions resolved/accepted. Explicit next priority: **Notifications/Reminders and Widgets**. |
| [Historical text-layout review](text-layout-review-v1.8.0.md) | Contains the same remaining order. Retained without creating or extending a separate layout-only document. Historical readiness does not supply screenshots for these unaudited surfaces. |

**Selected priority: Notifications/Reminders and Widgets.** This is the next documented fresh scope. These modules share app-wide background work and expose financial information outside the active screen. Reviewing them together covers reminder rescheduling, home-screen snapshots, startup/resume cost and alternate transaction entry points without restructuring their domains.

**Following queue:** Review and resolve this report, then Settings/currencies/localization/security/onboarding; Notes, Chat with Kai, Pro/ads and remaining support features. Earlier physical-device acceptance items remain open independently.

## 2. Expected contracts, ownership and persistence

Expected contracts used for this audit:

1. SQLite settings save locally without waiting for OS scheduling or remote synchronization. A successful switch change must eventually reconcile native schedules to the latest saved choice, including overlapping updates.
2. Editing, paying, cancelling, deleting or restoring an obligation must update/remove its queued reminder without requiring the user to restart the app. Failed rebuilds must have a recoverable outcome.
3. Reminder dates use local calendar days and configured lead offsets. A finite alert horizon must include due dates beyond its end when their advance reminders fall inside it.
4. Failed native delivery must remain retryable. Duplicate suppression must not mark an attempted but rejected request as successfully scheduled.
5. Widgets derive amounts from owning public capabilities, preserve signed financial meaning, use a clear currency/period, and distinguish cached/unavailable data from fresh data.
6. Current access rules must apply even when financial reads fail. Widget privacy, snapshot age and premium-reminder policies require explicit product decisions, rather than inheriting unrelated modal exceptions.
7. Startup, resume, navigation and active typing target 60–120fps: approximately 8.3–16.6ms JS work per frame. Delaying synchronous work does not make it asynchronous.
8. English, Filipino and Spanish presentation, accessibility labels, large text, touch targets and complete readable amounts are part of acceptance.

| Surface / owner | Actual execution path and consumers |
| --- | --- |
| Reminder Settings | [Route](../../src/app/reminder-settings.tsx) → [ReminderSettingsScreen](../../src/modules/notifications/screens/reminder-settings-screen.tsx) → [useNotificationSettings](../../src/modules/notifications/hooks/use-notification-settings.ts) → `persistReminderSettings` → settings repository → Drizzle/SQLite. Hook then starts `syncAllReminders` without awaiting it. |
| Onboarding | `OnboardingScreen` also consumes the public notification-settings/permission hooks for daily reminder setup. Settings changes must work here before the normal processor mounts. |
| Background reminders | Root layout mounts [NotificationsReminderProcessor](../../src/modules/notifications/components/notifications-reminder-processor.tsx) after database readiness and app gates. Startup uses `scheduleAfterInteractions`; resume waits 1.5 seconds and schedules again. |
| Coordinator / domains | [syncAllReminders](../../src/modules/notifications/services/sync-all-reminders.service.ts) configures the handler/channels, checks permission and fans out to daily, monthly, credit-card, scheduled-transaction, goal, subscription and instant-alert functions. Domain reads go through public module boundaries. |
| Post-commit alerts | `recordTransaction` dispatches budget/category or split checks, card utilization and goal checks for its ordinary-transaction branch. Goal services separately cancel/invalidate deadlines. Native scheduling is not part of the financial SQL transaction. |
| Notification navigation | [Response subscription](../../src/modules/notifications/services/notification-navigation.service.ts) maps payload URLs/types to router pushes through the processor. Daily reminder opens Transactions; it does not itself create a ledger row. |
| Widget Gallery | [Route](../../src/app/widgets.tsx) → gallery screen → `useWidgetGallery` → pinning service → Android launcher. Eight catalog entries: five action widgets and three Pro financial widgets. |
| Widget launch / background | [index.js](../../index.js) registers the headless handler; root registration has a global duplicate guard. Add/update/resize renders the matching widget; data widgets initialize Pro state and request a financial snapshot. Action widgets only open transaction deep links. |
| Live widget refresh | [WidgetSyncProcessor](../../src/modules/widgets/components/widget-sync-processor.tsx) listens to selected finance tables plus public Pro/currency notifications. Database changes debounce for one second. `updateDataWidgets` probes installed data widgets before computing one shared snapshot. |
| Widget amounts / cache | [Snapshot service](../../src/modules/widgets/services/widget-snapshot.service.tsx) → Dashboard summary, Budgets summary, currency preferences and Pro state → formatting → `widget_financial_snapshot` in SQLite `settings`. Failure reads that serialized snapshot, then falls back to defaults. |
| Replacement / workspace | [DatabaseProvider](../../src/infrastructure/database/database-provider.tsx) unmounts/remounts children on replacement and increments a keyed revision. Both processors therefore restart; missing direct replacement subscriptions alone are **not** a finding. In-flight native calls and module-global flags still need lifecycle tests. |

Persistent relationships: reminder preferences occupy 13 `settings` keys; widget cache occupies one additional key. Source data remains in accounts/account types, transactions/entries, categories/budgets/monthly targets, exchange rates, card statements, schedule occurrences, subscriptions and goal/link tables. OS scheduled notifications and rendered launcher views are external snapshots, not SQLite foreign-key children. Deleting a financial record does not automatically delete its queued OS message. No financial table or migration was changed by this audit.

Architecture observations: routes are thin adapters, notification UI has no direct Drizzle SQL, and local saves do not await remote sync. The widget snapshot **service** directly persists/reads `settings`; a future touch should move this local persistence into a small feature repository. Dashboard publicly exports its repository summary; do not expand repository exposure as a general cross-module pattern. No architecture-wide rewrite is justified by this report.

## 3. Action and state review

| Action / state | Observed behavior and remaining acceptance |
| --- | --- |
| Open Reminder Settings | One synchronous preference read in the state initializer, then another in the mount effect; no loading/read-error/retry state. Permission is separately checked asynchronously. See NW-F08. |
| Enable / deny permission | Enabling checks and requests permission; denial returns false before saving. The screen discards that return in most toggle callbacks, while Onboarding uses it. Native permission and first-install channel ordering are unverified. |
| Change time / lead days | Uses the shared time picker; picker mounts only while active. Lead selector preserves at least one selected day through the hook. Scheduling is fire-and-forget; overlapping updates hit NW-F01. |
| Persist settings / storage failure | SQLite write and scheduling occur inside functional state updaters. No exposed write error, rollback indicator or retry. Runtime failure presentation and updater replay need NW-F08 regressions. |
| Send diagnostic notification | Pending button state exists. A true result means scheduled, not observed delivery. False can mean scheduling error or denied permission, but the screen always labels it Permission Required. No real test notification was sent in this audit. |
| Daily / monthly | Daily uses a recurring daily trigger. Monthly uses one next-first-of-month DATE trigger and relies on future synchronization to replenish it; see Q-NW03. |
| Bills / schedules / subscriptions | Old prefix-matching reminders are cancelled before reads/recreation. Future reminders are limited to a 30-day alert horizon. Obligation edits have no general reminder invalidation subscription: NW-F02/F04/F05. |
| Goal deadlines / milestones | Existing goal save/delete/status hooks invalidate deadlines, completed/reached goals are excluded, and paused/completed milestones are guarded. These regressions pass. Concurrent deadline rebuilds, transfers and replacement still need additional acceptance. |
| Instant alerts / retry | Budget period identity and split dispatch remain present. Budget/goal keys are consumed before scheduling resolves; rejection silently loses retry, NW-F03. |
| Tap notification | Warm response listener maps to routes. Cold response replay/readiness and duplicate consumption remain unverified, NW-F09. No tap mutates finances directly. |
| Add / cancel widget pin prompt | `pinWidget` correctly distinguishes prompt shown from widget actually added; returning to app refreshes pin inventory. Failures offer manual steps. Pending is a widget name in state, not a synchronous operation lock; repeated/overlapping prompts need native acceptance. |
| Update financial widgets | No installed data widgets → zero financial computation in the host probe. With widgets present, one shared snapshot feeds three update requests. No per-widget duplication in this path. |
| Widget read error / offline / downgrade | Read error silently returns cached values or default PHP zeros/locked state. Cache entitlement is stale in NW-F06. Native offline/cold-start/headless readiness is unverified. |
| Privacy / locale / layout | Gallery copy is localized, but actual launcher widgets and most notification settings/delivery copy are English. Current widgets expose amounts visually and in accessibility labels; privacy applicability is Q-NW01. Native geometry remains open in §7. |

## 4. Executed validation and independent fixtures

Host: Windows PowerShell, Node `v24.19.0`. Native dependencies were mocked in disposable execution probes; application databases, native notification queues and installed widgets were not touched.

| Validation | Result and limits |
| --- | --- |
| Notification and Widget baseline | **20 passed; 0 failed/skipped/cancelled**, about 2.80 seconds. Notification preferences use real SQLite; alert scheduling is mocked. Most widget tests inspect constants, source/configuration, or JSX output, not actual Android rendering. |
| Related owning-feature suites | **84 passed; 0 failed/skipped/cancelled**, about 10.31 seconds: goal reminders/query efficiency, budget summaries, account deltas, signed refunds, subscription remediation and snapshot replacement. These do not prove actual OS delivery or complete end-to-end widget interaction. |
| `npx tsc --noEmit` | **Passed, exit 0.** Compile-time integrity only. |
| Appendix A production-function probes | Six executed scenarios: five reproduced failures (A–E), and a positive installed-widget gate/options check (F). Assertions confirm current behavior, not fixed behavior. No permanent test was added. |
| Appendix B migration-backed widget probe | Actual snapshot service and financial dependencies executed against in-memory SQLite with all **54 journal migrations**, foreign keys enabled. Exact signed fixture passes; SQL statements, returned rows and plans captured. |
| Native release acceptance | **Not executed:** release APK build/install, OS notification delivery/cancellation, reboot/Doze/exact alarm behavior, cold notification taps, launcher resize/pin/headless tasks, screenshots, TalkBack/VoiceOver, React Profiler and device frame timing. No 60–120fps claim. |

Commands run from the repository root:

```powershell
node --test --test-reporter=spec src/modules/notifications/__tests__/*.test.cjs src/modules/widgets/__tests__/*.test.cjs
node --test --test-reporter=spec src/modules/goals/__tests__/goals-reminder-lifecycle.test.cjs src/modules/goals/__tests__/goals-query-efficiency.test.cjs src/modules/budgets/__tests__/budgets-summary.test.cjs src/modules/transactions/__tests__/account-balance-deltas.test.cjs src/modules/transactions/__tests__/category-expense-refunds.test.cjs src/modules/subscriptions/__tests__/subscription-remediation.test.cjs src/infrastructure/database/__tests__/snapshot-replacement.test.cjs
npx tsc --noEmit
```

### Independent financial truth fixture

Fixed clock: December 1, 2026, 12:00 local. PHP Cash starts at **1,000**, Bank at **500**, both opened January 1, 2026. Cash receives income **200**, pays expense **100**, receives an expense refund **20**, transfers **300** to Bank and pays transfer fee **10**. Expense/refund/fee share the same monthly category budget of **100**.

| Expected result, calculated independently | Production widget snapshot result |
| --- | --- |
| Cash 810 + Bank 800 = assets/net worth **1,610** | `netWorthMinorUnits = 161000`; no liabilities. |
| External signed net **+110**; transfer principal contributes zero | `netSavingsMinorUnits = 11000`. |
| Gross sign-based inflow **220**, outflow **110** | `inflowMinorUnits = 22000`, `outflowMinorUnits = 11000`. Refund appears in inflow under the shared cashflow definition; category net spending separately subtracts it. |
| Category spend **90**, budget remaining **10**, 90% used | `budgetSpentMinorUnits = 9000`, `budgetRemainingMinorUnits = 1000`. |

Fixture inserts seed records directly to exercise reads; it does not establish create-transfer validation/atomicity or attachment behavior. Related regressions cover splits/refunds but this widget fixture does not certify every currency, archived-account or historical-opening case. After adding **10,000 nonzero prior-month rows** in balanced +1/−1 minor-unit pairs, all these financial expectations still pass. The history query's returned rows grow from **6 to 10,006**.

## 5. Prioritized findings and mandatory four-question gates

`NW-F01`–`NW-F09` are fixed; `NW-F10`–`NW-F11` remain open. P2 means important reliability, access, performance or usability work before feature sign-off; P3 means a smaller interaction issue within a broader surface. No P0/P1 stored-financial-data defect is established. Each recommendation answers AGENTS.md Section 20 before any future production edit.

| ID | Priority / evidence | Finding |
| --- | --- | --- |
| NW-F01 | P2 — **[FIXED]** (reproduced in A; host regressions added) | Active reminder synchronization drops later settings changes. |
| NW-F02 | P2 — **[FIXED]** (host regressions added) | Bill, schedule and subscription changes lack immediate general reminder invalidation. |
| NW-F03 | P2 — **[FIXED]** (reproduced in B; host regressions added) | Failed budget/goal scheduling consumes the retry key. |
| NW-F04 | P2 — **[FIXED]** (reproduced in C; host regressions added) | Rebuild cancels existing reminders before a failing read, then hides failure. |
| NW-F05 | P2 — **[FIXED]** (reproduced in D; migrated SQLite regressions added) | Due-window cutoff excludes valid advance reminders inside the alert horizon. |
| NW-F06 | P2 — **[FIXED]** (reproduced in E; host regressions added) | Financial-read fallback reuses stale entitlement and undated cached values as live output. |
| NW-F07 | P2 — **[FIXED]** (reproduced in F/G/H; 10k migrated SQLite regressions added) | Widget snapshots synchronously hydrate complete ledger history. |
| NW-F08 | P2 — **[FIXED]** (host regressions added) | Settings query during render, read twice, and perform persistence inside state updaters without recovery. |
| NW-F09 | P2 — **[FIXED]** (host regressions added; native cold-tap acceptance pending) | Cold-start notification response consumption is absent from the navigation implementation. |
| NW-F10 | P2 — **[FIXED]** (host regressions added; native device visual/TalkBack check pending) | Core notification and launcher-widget copy bypasses selected language. |
| NW-F11 | P2 layout risk; P3 target sizing — **[FIXED]** (host regressions added; native visual/launcher acceptance pending) | Competing text/amount/control rows lack demonstrated containment; gallery actions miss the 44px minimum. |

### NW-F01 — P2 [FIXED]: Latest settings can be dropped while synchronization runs

1. **Problem / executed evidence:** Probe A pauses the first actual `syncAllReminders({ dailyReminderEnabled: true })`, submits `false`, then releases the first pass. Scheduler inputs remain **`[true]`**, with no follow-up for the final choice. In the UI the second change can already be stored as disabled.
2. **Cause / path:** [Coordinator:27](../../src/modules/notifications/services/sync-all-reminders.service.ts#L27) returns immediately when its module-global flag is set. [Settings hook:49](../../src/modules/notifications/hooks/use-notification-settings.ts#L49) does not retain/retry the skipped request. Async child operations make this a real overlap window, not a thread race.
3. **Smallest reasonable fix:** Keep the existing coordinator and coalesce a pending latest-settings request, draining it after the active pass. Re-read current local settings or preserve the latest snapshot; define generation invalidation for replacement/unmount. Do not add a second queue framework or block local saves on OS work.
4. **Proof / performance:** Hold native scheduling, toggle on→off/change time/lead days repeatedly, then assert final queued identifiers/dates match the last persisted choice. Include failure/retry and replacement while in flight. One coalesced follow-up bounds fan-out; no per-keystroke work or root context is necessary.
5. **Resolution (FIXED — December 1, 2026):**
   - Replaced the drop-on-busy `isSyncInProgress` guard in [sync-all-reminders.service.ts](../../src/modules/notifications/services/sync-all-reminders.service.ts) with a single-flight, latest-wins coalescing drain loop (`activeSyncPromise`, `hasPendingSync`, `pendingRequest`) so overlapping sync requests never drop the final settings state and burst edits collapse into at most one follow-up pass.
   - Added monotonic `syncGeneration` invalidation via `invalidateReminderSync()` subscribed to `subscribeToDatabaseReplacement` from [database-replacement.ts](../../src/infrastructure/database/database-replacement.ts), aborting stale pre-replacement passes before scheduling and discarding pre-replacement queued snapshots while draining post-replacement syncs cleanly against the new database.
   - Isolated per-pass errors inside the drain loop so a failing active pass still drains queued updates and never wedges subsequent syncs; local SQLite persistence remains non-blocking and offline-first.
   - Added durable host regression suite [sync-all-reminders.test.cjs](../../src/modules/notifications/__tests__/sync-all-reminders.test.cjs) (7/7 passing; 27/27 passing across `notifications` and `widgets` suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction; on-device native scheduling verification remains part of final device sign-off.

### NW-F02 — P2 [FIXED]: Existing reminders can survive obligation changes

1. **Problem / source-confirmed:** After a successful scheduling pass, editing/deleting a future schedule or pausing/marking paid a subscription can leave its old OS date/name queued until startup/resume or an unrelated setting change. Similarly, settling a card bill does not directly invalidate its due reminder. User-facing delivery after those actions awaits native reproduction.
2. **Cause / path:** [Processor](../../src/modules/notifications/components/notifications-reminder-processor.tsx) subscribes to AppState and notification taps, but no finance mutation events. Repository-wide scheduling call-site inspection finds general sync only here and in the settings hook. Subscription writes/hook refreshes do not invoke their reminder generator. **Goals are an exception:** GOAL-F12's cancellation/invalidation remains implemented and its tests pass. [DatabaseProvider:20](../../src/infrastructure/database/database-provider.tsx#L20) also remounts processors after replacement, so ordinary replacement refresh is not reported missing.
3. **Smallest reasonable fix:** Reuse existing post-commit domain events or focused public invalidation functions, coalesced through one reminder owner. Cancel obsolete known identifiers promptly. Keep notification work outside committed ledger transactions and preserve original mutation source ownership.
4. **Proof / performance:** Schedule, then rename/change date/post/skip/delete/restore; separately pause/pay/archive a subscription and pay a card bill. Assert native queue contents without any resume/settings action. Test transfer-linked goal funding and in-flight replacement as adjacent gaps, without claiming existing goal save/delete invalidation is broken. Burst writes should trigger one deferred rebuild rather than one all-domain scan per row.
5. **Resolution (FIXED — December 1, 2026):**
   - Extended [sync-all-reminders.service.ts](../../src/modules/notifications/services/sync-all-reminders.service.ts) to act as the single coalesced reminder invalidation owner (`syncReminderDomains`, `invalidateReminderDomains`, `REMINDER_WATCHED_TABLE_DOMAINS`, `getReminderDomainsForTable`), sharing one single-flight queue, one debounced domain bucket, and `syncGeneration` invalidation (clearing pending debounce timers on database replacement and absorbing debounced domains when `syncAllReminders` runs).
   - Routed `invalidateGoalReminders` in [schedule-goal-reminders.service.ts](../../src/modules/notifications/services/schedule-goal-reminders.service.ts) through `invalidateReminderDomains(["goals"])` while preserving `GOAL-F12`'s `cancelGoalReminder(goalId)` and `rescheduleGoalRemindersNow` contracts.
   - Added prompt identifier-prefix cancellation helpers `cancelScheduledTransactionReminders(scheduleId)` in [schedule-tx-reminders.service.ts](../../src/modules/notifications/services/schedule-tx-reminders.service.ts) and `cancelSubscriptionReminders(subscriptionId)` in [schedule-sub-reminders.service.ts](../../src/modules/subscriptions/services/schedule-sub-reminders.service.ts), exporting public invalidation/cancellation APIs via [notifications/index.ts](../../src/modules/notifications/index.ts).
   - Wired `addDatabaseChangeListener` into [notifications-reminder-processor.tsx](../../src/modules/notifications/components/notifications-reminder-processor.tsx) with O(1) table-to-domain mapping (explicitly excluding `settings` and non-obligation tables, running zero SQL inside the SQLite update hook, and cleaning up on unmount).
   - Wired post-commit (strictly outside `db.transaction`) invalidation and prompt cancellation across scheduled-transaction write services (`save-scheduled-transaction`, `manage-scheduled-transaction`, `advance-post-schedule`, `process-due-schedules`), subscription write services (`save-subscription`, `toggle-subscription-status`, `delete-subscription`, `record-subscription-payment`), and transaction write services (`record-transaction` including the previously uncovered `transfer` branch for card bill payments and transfer-linked goal funding/milestones, `update-transaction`, `update-transfer`, `delete-transaction`, `restore-transaction`).
   - Added durable host regression suite [obligation-invalidation.test.cjs](../../src/modules/notifications/__tests__/obligation-invalidation.test.cjs) (9/9 passing; 114/114 passing across `notifications`, `widgets`, `goals`, `subscriptions`, `transactions`, and `scheduled-transactions` suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction; native OS alarm inspection/delivery remains part of final device sign-off.

### NW-F03 — P2 [FIXED]: Failed delivery cannot retry in the same process

1. **Problem / executed evidence:** Probe B makes the native scheduler reject the budget alert. Two identical checks produce only **one native scheduling attempt**; the second silently returns. Goal milestone branches have the same before-await key insertion, although a goal-specific failure probe was not executed.
2. **Cause / path:** [Budget key insertion:62](../../src/modules/notifications/services/check-instant-alerts.service.ts#L62) and [goal key insertion:194](../../src/modules/notifications/services/check-instant-alerts.service.ts#L194) precede the awaited schedule call. Catch logs but does not release keys. Card keys are added after success and must retain that distinction. This is the failed-delivery follow-up to BUD-F10, not a claim its period/split fix is absent.
3. **Smallest reasonable fix:** Separate an in-flight reservation from successful scheduling, or remove the reservation on rejection. Preserve concurrent duplicate suppression. Decide durable deduplication independently under Q-NW04.
4. **Proof / performance:** Reject first budget/goal attempt, succeed second; then verify concurrent identical requests produce one successful notification. Preserve daily/weekly/sibling/split and threshold regressions. Constant-time Set operations remain sufficient for process-local correctness; no extra financial reads are needed for retry bookkeeping.
5. **Resolution (FIXED — December 1, 2026):**
   - Separated process-local in-flight reservation (`inFlightAlertKeys`) from confirmed delivery (`deliveredAlertKeys`) inside [check-instant-alerts.service.ts](../../src/modules/notifications/services/check-instant-alerts.service.ts) via `scheduleInstantAlertOnce(...)`.
   - Routed all budget threshold (`100%`/zero-limit and `80%`), credit limit (`100%` and `80%`), and goal milestone (`100%`, `75%`, `50%`) alerts through `scheduleInstantAlertOnce(...)` so rejected native scheduling releases its in-flight reservation for retry, concurrent identical calls remain suppressed with one native call, and per-item failures inside card/goal loops no longer abort remaining items in the same pass.
   - Preserved `BUD-F04`, `BUD-F10` (period/sibling deduplication), and `GOAL-F12` (paused/completed goal exclusion) with zero new imports or SQLite queries; durable cross-restart receipt policy remains tracked independently under `Q-NW04`.
   - Added durable host regression suite [instant-alert-retry.test.cjs](../../src/modules/notifications/__tests__/instant-alert-retry.test.cjs) (5/5 passing; 45/45 passing across `notifications`, `goals` lifecycle, and `widgets` suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction; native delivery acceptance remains part of final device sign-off.

### NW-F04 — P2 [FIXED]: Rebuild failure erases previously queued reminders

1. **Problem / executed evidence:** Probe C starts with one card reminder, injects a monitoring read error and invokes actual `scheduleBillReminders`. The old reminder is cancelled, **zero remain**, and the function resolves instead of rejecting or returning a failed outcome.
2. **Cause / path:** [Bill cancellation:20](../../src/modules/notifications/services/schedule-bill-reminders.service.ts#L20) precedes [monitoring read:35](../../src/modules/notifications/services/schedule-bill-reminders.service.ts#L35). Scheduled transactions, goals and subscriptions use the same cancel-before-read pattern. A failure halfway through new scheduling can also leave a partial set. Native queues cannot be made atomic with a SQLite transaction.
3. **Smallest reasonable fix:** Build/validate the desired snapshot before destructive cancellation; reconcile identifiers with an explicit recoverable result and retry. Disabling/removing a reminder must still cancel it. Expose a truthful warning when scheduling fails, while keeping committed settings/finances successful. Prefer a focused change in current schedulers over a new general job platform.
4. **Proof / performance:** Inject read, list, cancel and nth-schedule failures; inspect retained/new identifiers and successful retry. Cover deliberate disable/delete, not just preservation of obsolete reminders. Diffing a single fetched OS inventory can reduce repeated bridge enumeration; any preservation policy must be tested against stale deleted obligations.
5. **Resolution (FIXED — December 1, 2026):**
   - Added explicit structured return types (`ReminderSchedulerResult`, `ReminderSyncStatus`, `ReminderSyncResult`) in [notification.types.ts](../../src/modules/notifications/types/notification.types.ts) and [sync-all-reminders.service.ts](../../src/modules/notifications/services/sync-all-reminders.service.ts).
   - Refactored all four prefix-based schedulers ([schedule-bill-reminders.service.ts](../../src/modules/notifications/services/schedule-bill-reminders.service.ts), [schedule-tx-reminders.service.ts](../../src/modules/notifications/services/schedule-tx-reminders.service.ts), [schedule-goal-reminders.service.ts](../../src/modules/notifications/services/schedule-goal-reminders.service.ts), and [schedule-sub-reminders.service.ts](../../src/modules/subscriptions/services/schedule-sub-reminders.service.ts)) to build the desired `Map<id, request>` **before** any cancellation, upsert desired notifications with per-item error isolation, and cancel only obsolete prefix IDs absent from `desiredById` (still cancelling all matching IDs when disabled or deleted).
   - Refactored single-ID schedulers ([schedule-daily-reminder.service.ts](../../src/modules/notifications/services/schedule-daily-reminder.service.ts) and [schedule-monthly-summary.service.ts](../../src/modules/notifications/services/schedule-monthly-summary.service.ts)) to upsert directly by identifier when enabled (preserving prior alarms on scheduling failure) and cancel only when disabled.
   - Updated [sync-all-reminders.service.ts](../../src/modules/notifications/services/sync-all-reminders.service.ts) to fetch the OS scheduled-notification inventory **once** per pass (cutting 4 bridge enumerations to 1), aggregate per-domain failures into `ReminderSyncResult` and `getLastReminderSyncStatus()` / `subscribeToReminderSyncStatus()`, and clear warnings upon successful retry or database replacement.
   - Surfaced a localized (`en`/`fil`/`es`), non-blocking sync warning banner with a `Retry` button (`size="medium"`) in [reminder-settings-screen.tsx](../../src/modules/notifications/screens/reminder-settings-screen.tsx) via [use-notification-settings.ts](../../src/modules/notifications/hooks/use-notification-settings.ts), keeping local SQLite preference writes immediately saved and offline-first.
   - Added durable host regression suite [reminder-rebuild-preservation.test.cjs](../../src/modules/notifications/__tests__/reminder-rebuild-preservation.test.cjs) (5/5 passing; 70/70 passing across `notifications`, `goals` lifecycle, `subscriptions`, and `widgets` suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction; native OS alarm inspection/delivery remains part of final device sign-off.

### NW-F05 — P2 [FIXED]: Advance reminders near the horizon are omitted

1. **Problem / executed evidence:** Probe D uses **Dec 1, 2026 00:00**, an occurrence due **Jan 1, 2027 09:00**, and seven-day lead. Its **Dec 25 09:00** alert is inside the 30-day alert horizon, but the coordinator requests occurrences only through **Dec 31 00:00**, so no alert is scheduled. The controlled occurrence provider honors that requested interval; the actual calendar service was source-traced, not substituted with an unbounded catalog.
2. **Cause / path:** [scheduleTxReminders:35](../../src/modules/notifications/services/schedule-tx-reminders.service.ts#L35) uses the same end date for querying **due dates** and filtering **alert dates**. Calendar previews only include occurrences in their requested due range.
3. **Smallest reasonable fix:** Extend the due-date query by the maximum allowed selected lead, then retain the original alert-date filter. Use local calendar arithmetic for offsets; avoid extra full-history hydration. This does not require a new scheduler or longer product retention policy.
4. **Proof / performance:** Real migrated calendar/scheduler fixtures for due day 30/31/37 with lead 0/1/7, year/month boundaries and DST/timezone changes. Assert exact trigger dates and exclusion outside the alert horizon. Query size grows by at most the configured lead window, rather than becoming unbounded.
5. **Resolution (FIXED — December 1, 2026):**
   - Updated [schedule-tx-reminders.service.ts](../../src/modules/notifications/services/schedule-tx-reminders.service.ts) to validate and clamp selected `leadDays` against `AVAILABLE_LEAD_DAYS` (max 7 days), compute the 30-day `alertWindowEnd` using DST-safe local calendar day arithmetic, and separate the due-date query window (`queryStartDate` at local start-of-day through `queryEndDate` at local end-of-day `alertWindowEnd + maxLeadDays`) from the strict 30-day alert-date filter (`nowMs < alertTimeMs <= alertWindowEndMs`).
   - Added real migrated-SQLite regression suite [tx-reminder-horizon.test.cjs](../../src/modules/notifications/__tests__/tx-reminder-horizon.test.cjs) running actual `saveScheduledTransactionInContext`, `getCalendarScheduleOccurrences`, and `scheduleTxReminders` across days 30/31/36/37/38 (including Probe D Dec 1 → Jan 1 / Dec 25 alert), short-month Jan 31 → Mar 3 boundaries, same-day midnight due dates, spring/fall DST transition dates, and out-of-range lead-day clamping (3/3 passing; 53/53 passing across `notifications`, `widgets`, and `get-calendar-schedules-remediation` suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction; on-device timezone/clock acceptance remains part of final device sign-off.

### NW-F06 — P2 [FIXED]: Cache fallback bypasses current access and freshness checks

1. **Problem / executed evidence:** Probe E supplies a previously cached `isPro: true` snapshot with `updatedAt: 1`, current Pro false, and a failing Dashboard read. `getFinancialSnapshot` returns cached Pro true, performs **zero current Pro reads**, and `NetWorthWidget` renders the financial Flex subtree and amount label. This establishes a fail-open display path under read failure; normal successful downgrade refresh is not claimed broken.
2. **Cause / path:** [Fallback:130](../../src/modules/widgets/services/widget-snapshot.service.tsx#L130) accepts any parsed object with a `netWorthFormatted` string and returns it unchanged. Widgets gate on `snapshot.isPro`. Cache date, currency/schema completeness and workspace provenance are not checked or displayed; current privacy policy is separately undecided.
3. **Smallest reasonable fix:** Apply current entitlement independently of financial read success, validate cached shape and mark cached/unavailable output truthfully. Decide maximum age/workspace scope under Q-NW01/Q-NW05 before changing persistence format. A pure merge/validation step and current feature cache repository are enough; do not create a second ledger cache.
4. **Proof / performance:** Cached Pro true/current false, incomplete/corrupt/old cache, read failure after currency/workspace change, and recovery back to fresh values. Assert visual and accessibility output, plus normal offline Pro operation. Constant-time checks should precede any heavy financial calculation; default zero must not masquerade as an observed zero balance.
5. **Resolution (FIXED — December 1, 2026):**
   - Extracted local SQLite cache persistence out of [widget-snapshot.service.tsx](../../src/modules/widgets/services/widget-snapshot.service.tsx) into [widget-snapshot.repository.ts](../../src/modules/widgets/repositories/widget-snapshot.repository.ts) (`readCachedWidgetSnapshotRaw`, `saveCachedWidgetSnapshotRaw`).
   - Updated [widget-snapshot.service.tsx](../../src/modules/widgets/services/widget-snapshot.service.tsx) to enforce current Pro entitlement **first** (fail-closed — returning a locked snapshot with zero financial SQLite reads if `isPro` is false or `getCurrentProStatus()` throws), added `validateCachedWidgetSnapshot(...)` enforcing full required schema shape, `MAX_WIDGET_CACHE_AGE_MS` (24h) + future-skew bounds, live currency match, workspace provenance (`sample` vs `personal`), and live `isPro` override, and added `source: "live" | "cached" | "unavailable"` + `snapshotVersion` + `workspaceScope` in [widget.types.ts](../../src/modules/widgets/types/widget.types.ts) / [widget.constants.ts](../../src/modules/widgets/constants/widget.constants.ts).
   - Created [unavailable-widget.tsx](../../src/modules/widgets/components/unavailable-widget.tsx) and updated [net-worth-widget.tsx](../../src/modules/widgets/components/net-worth-widget.tsx), [monthly-cashflow-widget.tsx](../../src/modules/widgets/components/monthly-cashflow-widget.tsx), and [monthly-budget-widget.tsx](../../src/modules/widgets/components/monthly-budget-widget.tsx) to render `LockedProWidget` when `!isPro`, `UnavailableWidget` when `source === "unavailable"` (never masquerading as `₱0.00`), and an explicit `"Cached"` header indicator + `"(Cached data)"` accessibility suffix when `source === "cached"` (preserving `BUD-F09` live output).
   - Added durable host regression suite [widget-snapshot-fallback.test.cjs](../../src/modules/widgets/__tests__/widget-snapshot-fallback.test.cjs) (4/4 passing; 53/53 passing across `widgets` and `notifications` suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction; `Q-NW01` (privacy masking) and final `Q-NW05` TTL policy remain explicitly noted for product sign-off, and native Android launcher rendering remains part of final device verification.

### NW-F07 — P2 [FIXED]: A widget refresh requests all historical chart data

1. **Problem / executed evidence:** Appendix B measures **20 SQL statements** per snapshot for both fixtures. Returned historical rows grow **6 → 10,006**, even though widgets need just current values and a change percentage. Appendix A confirms financial computation is skipped when no data widget exists, a positive guard worth preserving.
2. **Cause / path:** [Widget summary options:45](../../src/modules/widgets/services/widget-snapshot.service.tsx#L45) disable recent transactions/category breakdown but omit `includeNetWorthHistory: false`. [Dashboard:154](../../src/modules/dashboard/repositories/dashboard.repository.ts#L154) therefore calculates all history periods/available years. [getAccountBalanceDeltasAtDates:46](../../src/modules/transactions/services/get-account-balance-deltas.service.ts#L46) hydrates every active ledger row up to the latest cutoff. Cashflow also returns every row in the current month before summing in JS. Pro/currency callbacks and headless updates call this synchronous service.
3. **Smallest reasonable fix:** Reuse a lightweight summary and calculate only the two required comparison anchors through owning public aggregate services. Dropping history alone would remove the trend value, so preserve its agreed semantics. Keep full chart/export paths separate and intact. Scope current-month totals to grouped SQL if profiling confirms remaining cost; do not add global caches first.
4. **Proof / performance:** Field-by-field parity for current totals/trend, refunds, transfers/fees, splits, currencies and account opening dates; 1k/10k history fixtures must return bounded aggregate rows and verify plans. Preserve installed-widget gating and one shared snapshot. This is O(N) historical hydration plus cutoff/account work today, not O(1) because there are only 20 statements. Release-device JS time remains unmeasured.
5. **Resolution (FIXED — December 1, 2026):**
   - Added an opt-in `includeNetWorthTrend?: boolean` option to `getDashboardSummary` in [dashboard.repository.ts](../../src/modules/dashboard/repositories/dashboard.repository.ts) backed by `calculateLightweightNetWorthTrendPercentage(...)`, which computes the exact same two month-over-month comparison anchors as `netWorthHistory["1Y"]` (`endOfTargetDate` reused from already-loaded `accountsWithBalances` + `previousMonthCutoff` aggregated natively in SQLite via public `getAccountBalanceDeltasAtDate` from `@/modules/transactions`), keeping full Dashboard charts (`includeNetWorthHistory: true`) and export paths untouched.
   - Updated [widget-snapshot.service.tsx](../../src/modules/widgets/services/widget-snapshot.service.tsx) to pass `includeNetWorthHistory: false, includeNetWorthTrend: true`, eliminating the unbounded full-history `findAccountTransactionDeltasUpToDate` hydration during widget refreshes while preserving installed-widget gating and single shared snapshot computation.
   - Added real migrated-SQLite regression suite [widget-snapshot-bounded.test.cjs](../../src/modules/widgets/__tests__/widget-snapshot-bounded.test.cjs) verifying exact field-by-field parity against full historical Dashboard summaries (including FX USD/PHP, liabilities, refunds, transfers/fees, splits, archived accounts, and mid-month opening dates), bounded row counts (`<= 20` rows even with 10,000 nonzero prior-month transactions), indexed `EXPLAIN QUERY PLAN` execution, and zero-work gating without installed widgets (3/3 passing; 55/55 passing across `widgets`, `dashboard`, `account-balance-deltas`, and `budgets-summary` suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction; release-device 10k-row JS frame timing remains part of final device sign-off.

### NW-F08 — P2 [FIXED]: Preference reads and writes do not have a safe UI lifecycle

1. **Problem / source-confirmed:** Settings performs one blocking SQL read during render and repeats it on mount. A failed read cannot reach an error/retry screen. Preference writes and native scheduling are side effects inside functional state updaters; storage failures have no exposed state. React updater replay can repeat those effects; no native replay trace is claimed.
2. **Cause / path:** [Initializer:12 and effect:16](../../src/modules/notifications/hooks/use-notification-settings.ts#L12), plus [updateSetting:46](../../src/modules/notifications/hooks/use-notification-settings.ts#L46) and `toggleLeadDay:63`. `persistReminderSettings` saves directly and queues sync; failures are not translated into hook errors. A resolved `updateSetting` is not proof its updater's side effects completed successfully.
3. **Smallest reasonable fix:** One cancellable after-paint preference load with explicit loading/error/retry; keep persistence in an event/service path outside state updater functions. Publish the next local state only with a defined write outcome, and schedule OS reconciliation separately. Validate time/lead values at the service boundary when touching it; no empty pass-through abstraction is required.
4. **Proof / performance:** Hook tests for one mount query, no render query, storage failure/retry, rapid changes, denied permission, Onboarding and remount. Exercise replay without duplicate persistence/scheduling. The current settings query returns at most 13 rows and is small; this finding is lifecycle/error correctness, not evidence of a measured frame overrun. A native-driven loading shell should paint before any nontrivial work.
5. **Resolution (FIXED — December 1, 2026):**
   - Added service-boundary validation (`validateReminderSettingsPatch`) in [persist-reminder-settings.service.ts](../../src/modules/notifications/services/persist-reminder-settings.service.ts) enforcing valid 24-hour `"HH:mm"` times, non-empty valid `AVAILABLE_LEAD_DAYS` (sorted & deduplicated), and boolean flags before writing to SQLite.
   - Refactored [use-notification-settings.ts](../../src/modules/notifications/hooks/use-notification-settings.ts) to perform **zero** SQLite reads during render and **one** cancellable `scheduleAfterPaint` load on mount (plus database replacement reloads), exposing `{ isLoading, loadError, saveError, retryLoad, clearSaveError }`, and moved all `persistReminderSettings` and `syncAllReminders` side effects strictly outside `setSettings` updaters so Strict/Concurrent Mode replay cannot duplicate writes and `updateSetting` / `toggleLeadDay` return truthful `boolean` outcomes with automatic rollback on failure.
   - Wired the native loading shell, localized (`en`/`fil`/`es`) read-error card with `Retry` (`size="medium"`), and dismissible save-error banner into [reminder-settings-screen.tsx](../../src/modules/notifications/screens/reminder-settings-screen.tsx) while preserving `OnboardingScreen`'s `{ settings, updateSetting }` contract.
   - Added durable host regression suite [notification-settings-lifecycle.test.cjs](../../src/modules/notifications/__tests__/notification-settings-lifecycle.test.cjs) (5/5 passing; 61/61 passing across `notifications` and `widgets` suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction; native screen transition/error-UI verification remains part of final device sign-off.

### NW-F09 — P2 [FIXED]: Cold-start notification navigation has no replay path

1. **Problem / source risk:** The app may open at the default route when a notification launches it before the response listener exists, especially while app lock/onboarding gates are active. Warm listener routing is present. **No native missed tap was reproduced.**
2. **Cause / path:** [Navigation service:12](../../src/modules/notifications/services/notification-navigation.service.ts#L12) registers only `addNotificationResponseReceivedListener`; no last-response query/hook or consumption identity exists. The processor mounts inside the root gates. Expo exposes [the most recent response](https://docs.expo.dev/versions/v57.0.0/sdk/notifications/#notificationsgetlastnotificationresponseasync) separately; this source gap is a reason to test, not proof of every platform's listener timing.
3. **Smallest reasonable direction if confirmed:** Read and consume the initial response once when routing/workspace/security are ready, then retain the warm subscription. Deduplicate by response/request identity and validate owned destinations. Keep route interpretation in the existing navigation service.
4. **Proof / performance:** Killed/warm/background app, locked/unlocked, first run, subscription URL, denied/deleted destination and repeated resume. One tap must navigate once and never create a transaction automatically. Initial response lookup is asynchronous with no financial SQL; do not add a high-frequency route subscription to root providers.
5. **Resolution (FIXED — December 1, 2026):**
   - Updated [notification-navigation.service.ts](../../src/modules/notifications/services/notification-navigation.service.ts) and [notification.types.ts](../../src/modules/notifications/types/notification.types.ts) with an explicit owned-route allowlist (`ALLOWED_NOTIFICATION_ROUTES`, including `/subscriptions` and `"subscriptions"` type fallback), non-default dismiss-action filtering, bounded response-identity deduplication (`consumedResponseKeys` keyed by `identifier:date:actionIdentifier`), native cache clearing (`clearLastNotificationResponse` / `clearLastNotificationResponseAsync`), and `consumeInitialNotificationResponse(onNavigate, { isCancelled })` using Expo SDK 57's `getLastNotificationResponse` (falling back to `getLastNotificationResponseAsync`).
   - Wired `consumeInitialNotificationResponse` after interactions inside [notifications-reminder-processor.tsx](../../src/modules/notifications/components/notifications-reminder-processor.tsx) alongside the warm listener, guarded by unmount cancellation and sitting inside existing database/onboarding/app-lock gates with zero root-provider route subscriptions or SQLite queries.
   - Added durable host regression suite [notification-navigation.test.cjs](../../src/modules/notifications/__tests__/notification-navigation.test.cjs) (5/5 passing; 66/66 passing across `notifications` and `widgets` suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction; killed/locked cold-tap verification on physical Android/iOS remains part of final device sign-off.

### NW-F10 — P2 [FIXED]: Selected language does not reach most delivery surfaces

1. **Problem / source-confirmed:** Switching to Filipino or Spanish leaves Reminder Settings sections, switches, time/lead labels and diagnostics in English. Daily/monthly/card/schedule/goal/budget alert copy and actual launcher widgets/accessibility labels are also hardcoded. The localized gallery is not evidence that the pinned widget is localized.
2. **Cause / path:** [Reminder screen:212](../../src/modules/notifications/screens/reminder-settings-screen.tsx#L212), [lead selector:28](../../src/modules/notifications/components/reminder-lead-days-selector.tsx#L28), scheduler content literals and widget `TextWidget`/`accessibilityLabel` strings. Monthly content explicitly uses `en-US`; cashflow month uses the runtime default, which need not match app language. Subscription reminder copy already supports en/fil/es and must be preserved.
3. **Smallest reasonable fix:** Use existing localization infrastructure for UI and background copy, with all three translations and placeholder parity. Reschedule/repaint on effective-language changes so already queued/rendered content updates. Use selected-locale time/date formatting; avoid mounting React locale providers inside headless tasks.
4. **Proof / performance:** Same dates/data in en/fil/es, background/cold-start copy, native channel names where applicable, immediate/scheduled messages and accessibility labels. Verify queued-content invalidation and long translations in §7. Copy selection is constant-time per item; coalesce locale-triggered rebuilds with the current refresh owner.
5. **Resolution (FIXED — December 1, 2026):**
   - Extended [language-preference.service.ts](../../src/infrastructure/localization/services/language-preference.service.ts) with `subscribeToLanguagePreference(listener)` emitted on `setLanguagePreference(...)`, and added headless/background localization helpers (`getEffectiveAppLocale`, `translateForLocale`, `toIntlLocaleTag`, `formatMonthNameForLocale`, `formatMonthYearForLocale`) in [background-localization.service.ts](../../src/infrastructure/localization/services/background-localization.service.ts) (exported via [localization/index.ts](../../src/infrastructure/localization/index.ts)) backed by cached per-locale `I18n` instances without mounting React providers in background tasks.
   - Added complete `reminders.*` and `widgets.*` catalogs with 100% key and `%{placeholder}` parity across [en.ts](../../src/infrastructure/localization/translations/en.ts), [fil.ts](../../src/infrastructure/localization/translations/fil.ts), and [es.ts](../../src/infrastructure/localization/translations/es.ts).
   - Localized [reminder-settings-screen.tsx](../../src/modules/notifications/screens/reminder-settings-screen.tsx) (all sections, rows, switches, badges, permission/test banners, picker title, and `Intl.DateTimeFormat` time formatting), [reminder-lead-days-selector.tsx](../../src/modules/notifications/components/reminder-lead-days-selector.tsx), [notification-channels.service.ts](../../src/modules/notifications/services/notification-channels.service.ts), [send-test-notification.service.ts](../../src/modules/notifications/services/send-test-notification.service.ts), all scheduled notification services (`schedule-daily-reminder`, `schedule-monthly-summary` replacing hardcoded `"en-US"`, `schedule-bill-reminders`, `schedule-tx-reminders`, `schedule-goal-reminders`, while preserving `SUB-F09` in `schedule-sub-reminders`), and instant alerts (`check-instant-alerts.service.ts`).
   - Updated [sync-all-reminders.service.ts](../../src/modules/notifications/services/sync-all-reminders.service.ts) to resolve the active app locale once per pass and forward it to channels/schedulers/instant alerts, and subscribed [notifications-reminder-processor.tsx](../../src/modules/notifications/components/notifications-reminder-processor.tsx) to `subscribeToLanguagePreference` so language switches trigger coalesced reminder re-sync.
   - Localized all 8 Android launcher widgets plus shared fallback cards ([net-worth-widget.tsx](../../src/modules/widgets/components/net-worth-widget.tsx), [monthly-cashflow-widget.tsx](../../src/modules/widgets/components/monthly-cashflow-widget.tsx), [monthly-budget-widget.tsx](../../src/modules/widgets/components/monthly-budget-widget.tsx), [locked-pro-widget.tsx](../../src/modules/widgets/components/locked-pro-widget.tsx), [unavailable-widget.tsx](../../src/modules/widgets/components/unavailable-widget.tsx), [quick-expense-widget.tsx](../../src/modules/widgets/components/quick-expense-widget.tsx), [quick-income-widget.tsx](../../src/modules/widgets/components/quick-income-widget.tsx), [quick-transfer-widget.tsx](../../src/modules/widgets/components/quick-transfer-widget.tsx), [dual-action-widget.tsx](../../src/modules/widgets/components/dual-action-widget.tsx), [triple-action-widget.tsx](../../src/modules/widgets/components/triple-action-widget.tsx)) including `accessibilityLabel` copy; stamped `locale` + localized `monthLabel` in [widget-snapshot.service.tsx](../../src/modules/widgets/services/widget-snapshot.service.tsx) with `getWidgetInfo`-gated `updatePinnedActionWidgets()` / `updateAllWidgets()`; passed `locale` inside [widget-task-handler.service.tsx](../../src/modules/widgets/services/widget-task-handler.service.tsx); and wired [widget-sync-processor.tsx](../../src/modules/widgets/components/widget-sync-processor.tsx) to `subscribeToLanguagePreference(() => updateAllWidgets())`.
   - Added durable host regression suite [localization-delivery.test.cjs](../../src/modules/notifications/__tests__/localization-delivery.test.cjs) (4/4 passing; 94/94 passing across `notifications`, `widgets`, `goals` lifecycle, and `subscriptions` suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction; on-device visual/TalkBack/VoiceOver verification across `en`/`fil`/`es` remains part of final device sign-off.

### NW-F11 — P2/P3 [FIXED]: Text containment and effective action targets remain unverified

1. **Problem / evidence level:** **Source risk / needs native validation**, with a concrete sizing gap: [gallery Add button:206](../../src/modules/widgets/components/widget-gallery-card.tsx#L206) uses `minHeight: 36` with no hit slop; it does not guarantee the required 44px target. Reminder lead chips likewise have padding but no explicit minimum target. No native overlap or clipped amount is claimed.
2. **Cause / path:** Reminder title+PRO and text+time-badge rows do not reflow; text columns lack explicit sibling width budgets, while outer cards hide overflow. Widget 22px primary amounts compete with percentage/trend pills in `space-between` rows, and two narrow metric columns have unrestricted amount text. Widget Gallery footer places Added and Add Again side by side without wrap. Native RemoteViews text behavior needs actual launcher validation, not assumptions from React Native flex.
3. **Smallest reasonable direction:** Apply supported native layout bounds/reflow and ≥44px effective targets locally; retain system scaling and readable full-value paths. Do not hide essential digits/actions with ellipsis or globally shrink fonts. Confirm supported widget props before changing them.
4. **Proof / performance:** Execute §7 with screenshots showing the complete card and neighbors; include pinning, keyboard/picker/back paths and TalkBack/VoiceOver. JSX/style assertions support regression tests but cannot establish glyph geometry. Prefer native sizing/reflow over per-frame JS measurement; no database query or global provider is needed.
5. **Resolution (FIXED — December 1, 2026):**
   - Updated [widget-gallery-card.tsx](../../src/modules/widgets/components/widget-gallery-card.tsx), [widget-gallery-screen.tsx](../../src/modules/widgets/screens/widget-gallery-screen.tsx), and [use-widget-gallery.ts](../../src/modules/widgets/hooks/use-widget-gallery.ts): raised `addButton` (`minHeight: 44`, `hitSlop={4}`, visible disabled/busy state) and `helpLink` (`minHeight: 44`), enabled `flexWrap: "wrap"` on `titleRow` and `footer` (removing forced 1-line title truncation so long localized titles stay readable), memoized `WidgetGalleryCard` with stable `onAdd={handleAdd}`, and added a synchronous `isPinningRef` re-entrancy guard returning `"prompted" | "unsupported" | "busy"` so rapid multi-card taps cannot fire overlapping pin prompts or falsely open manual instructions.
   - Updated [reminder-settings-screen.tsx](../../src/modules/notifications/screens/reminder-settings-screen.tsx) and [reminder-lead-days-selector.tsx](../../src/modules/notifications/components/reminder-lead-days-selector.tsx): raised lead-day chips to `minHeight: 44` and permission CTA to `size="medium"`, added `minWidth: 0` on `settingCopy`, `flexWrap: "wrap"` on `titleRow` and `selectableRow`, `flexShrink: 1` on `rowTitle`, and `flexShrink: 0` + `marginLeft: "auto"` on `timeBadge` so titles, `PRO` chips, and time badges reflow cleanly at 150–200% font scale without disabling `allowFontScaling`.
   - Verified native `react-native-android-widget` props (`FlexWidget` `flex` weight + `TextWidget` `maxLines`, `truncate`, `adjustsFontSizeToFit`) and applied explicit `flex: 1` width budgets plus `maxLines={1}` + `adjustsFontSizeToFit: true` (never ellipsis on monetary digits) to all financial, fallback, and action widgets ([net-worth-widget.tsx](../../src/modules/widgets/components/net-worth-widget.tsx), [monthly-cashflow-widget.tsx](../../src/modules/widgets/components/monthly-cashflow-widget.tsx), [monthly-budget-widget.tsx](../../src/modules/widgets/components/monthly-budget-widget.tsx), [locked-pro-widget.tsx](../../src/modules/widgets/components/locked-pro-widget.tsx), [unavailable-widget.tsx](../../src/modules/widgets/components/unavailable-widget.tsx), [quick-expense-widget.tsx](../../src/modules/widgets/components/quick-expense-widget.tsx), [quick-income-widget.tsx](../../src/modules/widgets/components/quick-income-widget.tsx), [quick-transfer-widget.tsx](../../src/modules/widgets/components/quick-transfer-widget.tsx), [dual-action-widget.tsx](../../src/modules/widgets/components/dual-action-widget.tsx), [triple-action-widget.tsx](../../src/modules/widgets/components/triple-action-widget.tsx)).
   - Added durable host regression suite [layout-targets-and-containment.test.cjs](../../src/modules/widgets/__tests__/layout-targets-and-containment.test.cjs) (3/3 passing; 97/97 passing across `notifications`, `widgets`, `goals` lifecycle, and `subscriptions` suites; `npx tsc --noEmit` exit 0). Release notes intentionally skipped per user instruction; §7 physical-device/launcher screenshots across 320/360/390px, 130%/150%/200% text scales, and `en`/`fil`/`es` remain required for final native acceptance.

## 6. Runtime performance assessment — 60–120fps

This report changes no runtime code and has **zero direct runtime cost**. Current implementation findings are assessed against an 8.3–16.6ms JS frame budget; none of the host results certify physical-device FPS.

| Required question | Evidence / assessment |
| --- | --- |
| Can navigation/animations be blocked? | Yes, synchronous widget SQL/history construction can run on JS after a timer/native promise resolves. `scheduleAfterInteractions` protects initial transitions, but does not yield during a long query. Pro/currency notifications call widget refresh directly. No device duration was measured. |
| Preference mount/focus SQL count | `useNotificationSettings`: **1 render read + 1 mount-effect read**, each bounded to 13 keys; no separate focus query. Permission hook adds native permission calls, not SQL. This excludes Pro/localization/root work. |
| Reminder startup/resume SQL count | No single whole-root statement count measured. Coordinator reads preferences once unless provided, but instant card/goal checks separately read preferences, and enabled bill+limit / deadline+milestone paths separately call their domain summaries. With all options off, subscription scheduling still reads its catalog. Eight Promise branches do not parallelize their synchronous JS SQL. |
| Widget refresh query/row count | **20 statements** in both exact measured shapes: two accounts, one monthly budget, six current rows, then 10k balanced historical rows. Counts include snapshot persistence; counts can vary with budgets, hierarchy, currencies, chunking and data shape. No widget installed → zero financial-domain computations in the controlled probe. |
| Complexity / bounds | Preference read: bounded key count. Native reminder work: OS queue enumeration plus matching cards/statements, date-window occurrences, goals and subscriptions, times lead offsets. Widget history: O(N) ledger hydration plus cutoff sorting/account points; cashflow: O(current-month rows). Budget aggregation returns bounded groups but may scan matched rows. No claim that bounded result count implies O(1) scan cost. |
| Offscreen/render cascades | Processors are headless, not state-broadcast contexts; no new context/pathname subscription proposed. Gallery renders eight fixed catalog cards, with non-memoized cards and inline callbacks on changes; bounded today, not an unbounded-feed blocker. React Profiler counts are unmeasured. |
| Closed-modal gating | Time picker mounts conditionally; other shared paywall/info/notice modals were traced as consumers, not re-audited comprehensively. No feature data hook is required inside closed notification/widget preview modals. Native modal stacking/dismissal remains acceptance work. |
| Deferred cancellation / resume | Reminder processor cancels scheduled initial/resume handles and uses a 1.5s resume delay. Once synchronization starts, its native promises have no cancellation/generation guard. Widget processor cleans its one-second table debounce and subscriptions but does not coalesce all Pro/currency/initial invocations. Preserve exclusion of `settings` from watched tables to prevent snapshot self-invalidation. |
| Live typing / batch work | No new SQL per keystroke was introduced. Reuse settings/domain snapshots within one reminder pass; avoid repeated full card/goal reads, per-record invalidation and unnecessary hidden consumer computation before considering additional caches. |

### Query plans actually observed

| Production read | Returned rows, small → scale | `EXPLAIN QUERY PLAN` evidence |
| --- | --- | --- |
| Account balance aggregate | 2 → 2 | `SCAN transactions USING INDEX transactions_active_import_comparison_index`; SQL groups natively, but reads history. |
| Current-month cashflow rows | 6 → 6 | Date-range `SEARCH transactions USING INDEX transactions_active_feed_index`; account primary-key lookup. Prior-month fixtures excluded correctly. |
| Historical account deltas | 6 → **10,006** | `SEARCH transactions USING INDEX transactions_active_feed_index (occurred_at<?)`; **no LIMIT / lower time bound**. Index usage does not bound hydration. |
| Monthly category spend | 1 → 1 | Category/date index, correlated entry lookup using `transaction_entries_transaction_id_index`, account primary-key lookup, **`USE TEMP B-TREE FOR GROUP BY`**. Zero-sort acceptance is not met for this observed query. |

Do not add indexes speculatively: a deliberate grouping sort may require query redesign or accepted bounded cost. Any schema change needs a descriptive named migration and measured plan/parity regression. Before sign-off, profile the release artifact with 1k/10k+ rows, cold/warm navigation, scrolling, settings switches, background/resume and widget updates; record JS stalls and native traces. A native skeleton can continue animating while input handling is blocked, so it cannot substitute for those measurements.

## 7. Unified text layout, accessibility, privacy and interaction matrix

**Evidence status for all geometry rows:** source risk / needs native validation at the reviewed commit. **Device/OS, actual available widths/insets, actual font/display scales, screenshots and native visual proof: not recorded because no native rendering session was executed.** No item is marked native reproduced, verified fixed or accepted limitation.

Execute the complete checklist matrix: **320/360/390 logical-pixel portraits**, smallest supported device, tablet/split window where supported, normal/**130%/150%/200%** text, larger display size, and **en/fil/es** using identical data. Android activity is configured portrait; record landscape as unsupported for that artifact rather than manufacturing a landscape pass. Launcher widget cell allocation is independent: record its actual pixel/dp bounds and minimum/current/max resize sizes on each launcher.

| Finding / surface | Reproduction data, state and expected result | Evidence / regression required |
| --- | --- | --- |
| NW-F11 — Reminder section/title rows | Open Settings → Reminders on Free and Pro. Enable every switch; show title+PRO, long translated copy, time badge, permission warning and nested lead chips. Text must grow/reflow without painting over switch, badge or neighboring rows; rounded overflow concealment is not a pass. | Whole-card screenshots with neighboring row at every width/scale/locale; measure effective switch and chip targets. |
| NW-F11 — Reminder picker / diagnostic notices | Open each time picker, change/cancel/back; show long permission/error/success text and paywall/manual overlays. Check system back and keyboard if presented by a shared modal. Primary/back/close actions must remain visible and accessible. | Before/after settings preserved on cancel; dirty/pending and first-tap dismissal behavior checked on device. No new editable text field is assumed here. |
| NW-F11 — Financial widget main rows | Pin Cashflow, Net Worth and Monthly Budget; use valid zero, negative and `999,999,999.99` values, long currency strings, 0/2/3-decimal currencies and extreme valid percentages. Primary amount plus Saved/Used/Over/trend pill must fit; all digits must have a readable path. | Screenshot whole widget and surrounding launcher cells after each resize, font/display setting and launcher change. Compare actual RemoteViews geometry, not mocked JSX. |
| NW-F11 — Widget metric columns | Inspect Income/Expense, Assets/Liabilities, Budget/Spent at narrowest supported cells, including no budgets, one exceeded category with aggregate remaining, exact zero, aggregate overspend and unavailable/cache states. Each value remains within its own column. | Native captures and amount/accessibility parity; retain BUD-F09's correct Left/Over distinction. |
| NW-F11 — Gallery cards / footer | Settings → Widgets; inspect eight localized titles, size+PRO badges, description, Added+Add Again, locked/pending/manual-help states. Footer actions remain visible; title truncation must retain a clear full-name path. | Screenshots, ≥44×44 effective add target, visible disabled/busy state, rapid two-widget pin attempts, cancellation and return-to-app inventory refresh. |
| NW-F10 — OS notifications | Long valid account/schedule/subscription/goal names, emoji, accents and longest localized dates. Test collapsed/expanded banners, tray and lock screen at same locale/font/display settings. Do not use invented invalid records to stretch UI. | Device-controlled expanded-detail path; app copy and screen-reader output must match locale and selected privacy policy. |
| Q-NW01 — External privacy / accessibility | Toggle Stealth Mode/App Lock with financial widgets already pinned and upcoming subscription/budget/goal alerts. Current source includes full amounts/names and progress in external copy/labels. Record agreed masking policy before declaring a defect or an exception. | Compare TalkBack/VoiceOver with visible content; masked values must not leak through labels if masking is adopted. Unlock/open actions must respect gates. |

Use each feature field's actual accepted maximum name length; include unbroken text and explicit line breaks only where permitted. For any failure record NW-F11 (or a stable sub-ID), exact input, locale, device/OS, logical/content bounds/insets, actual font/display setting, expected/actual containment, screenshot and retest result. Keep those updates in this document.

## 8. Product questions, recovery and accepted boundaries

All six policy questions (`Q-NW01`–`Q-NW06`) and host-actionable risks are **SETTLED** as recorded below (December 1–2, 2026):

| ID | Status & settled decision | Implemented behavior / accepted boundary |
| --- | --- | --- |
| `Q-NW01` | **SETTLED & IMPLEMENTED** — Stealth Mode masks financial widgets | [widget-snapshot.service.tsx](../../src/modules/widgets/services/widget-snapshot.service.tsx) reads `getPrivacyModeSetting(context)` and stamps `isPrivacyMasked` on live and cached snapshots; [NetWorthWidget](../../src/modules/widgets/components/net-worth-widget.tsx), [MonthlyCashflowWidget](../../src/modules/widgets/components/monthly-cashflow-widget.tsx), and [MonthlyBudgetWidget](../../src/modules/widgets/components/monthly-budget-widget.tsx) mask values (`••••••`) and speak localized privacy-safe `accessibilityLabel` copy without leaking figures; [WidgetSyncProcessor](../../src/modules/widgets/components/widget-sync-processor.tsx) repaints data widgets via `subscribeToPrivacyModeSetting`. Opt-in notification copy remains readable by default. |
| `Q-NW02` | **SETTLED & IMPLEMENTED** — Pro reminders fail closed on Pro loss | [sync-all-reminders.service.ts](../../src/modules/notifications/services/sync-all-reminders.service.ts) enforces `getCurrentProStatus().isPro` (cancelling Pro reminder domains while keeping free Daily Reminder active); [check-instant-alerts.service.ts](../../src/modules/notifications/services/check-instant-alerts.service.ts) gates instant budget/credit-limit/goal alerts on `isPro`; [NotificationsReminderProcessor](../../src/modules/notifications/components/notifications-reminder-processor.tsx) subscribes to `subscribeToProStatus` for immediate reconciliation on downgrade/upgrade. |
| `Q-NW03` | **SETTLED (ACCEPTED)** — 30-day rolling horizon + on-open replenishment | Daily repeats indefinitely; Monthly Summary and 30-day rolling obligation alarms replenish on app launch/resume/mutation without adding an OS background fetch daemon. |
| `Q-NW04` | **SETTLED & IMPLEMENTED** — Process-local deduplication cleared on DB replacement | [check-instant-alerts.service.ts](../../src/modules/notifications/services/check-instant-alerts.service.ts) subscribes to `subscribeToDatabaseReplacement(resetDeliveredInstantAlertKeys)` so workspace switches/backup restores never inherit stale suppression keys; process-local restart behavior is accepted without a separate receipt table. |
| `Q-NW05` | **SETTLED (ACCEPTED)** — 24-hour cache TTL + explicit `Cached` / `Unavailable` UI | Implemented in `NW-F06` (`MAX_WIDGET_CACHE_AGE_MS = 24h`, currency/workspace/schema validation, `"Cached"` badge, and `UnavailableWidget`). |
| `Q-NW06` | **SETTLED (ACCEPTED)** — Retain `"Monthly Budget"` external label | Keeps existing widget picker and `BUD-F09` semantics over shared `getBudgetsSummary`. |

Host-actionable risks from Section 8 hardened and verified in [policy-and-risk-hardening.test.cjs](../../src/modules/notifications/__tests__/policy-and-risk-hardening.test.cjs):
- **Diagnostic test handler & failure clarity:** [send-test-notification.service.ts](../../src/modules/notifications/services/send-test-notification.service.ts) now calls `configureNotificationHandler()` before scheduling and returns `"sent" | "permission_denied" | "failed"`, surfaced cleanly with localized `en`/`fil`/`es` notices in [reminder-settings-screen.tsx](../../src/modules/notifications/screens/reminder-settings-screen.tsx).
- **Android instant-alert channel routing:** [check-instant-alerts.service.ts](../../src/modules/notifications/services/check-instant-alerts.service.ts) ensures localized channels and routes Android immediate alerts to `NOTIFICATION_CHANNELS.DUE_DATES.id` (`due-dates-channel`), preserving `trigger: null` on iOS.
- **Already closed by earlier fixes:** Overlapping goal rebuilds and post-remount stale tasks (`NW-F01`/`NW-F02`), overlapping widget pin prompts (`NW-F11`), and headless schema-mismatch fallback (`NW-F06`).

Remaining native-only acceptance checks (cannot be certified on host): release merged `AndroidManifest.xml` exact-alarm permissions, physical Android/iOS clock/timezone/DST delivery, iOS 64-pending-notification behavior under heavy catalogs, §7 device/launcher screenshot matrix, and release-build 60–120fps profiling.

## 9. Remediation order and sign-off record

Recommended small units of work:

1. NW-F01/F03/F04: latest-settings reconciliation, retryable scheduling and truthful rebuild failure. Add controlled native-queue failure/concurrency regressions before touching UI polish.
2. NW-F02/F05: obligation invalidation and correct advance windows, preserving existing Goal/Budget fixes and owning-domain events.
3. NW-F06/F07: fail-closed current entitlement, explicit stale/unavailable state and bounded widget aggregate snapshots with exact financial parity.
4. NW-F08/F10: cancellable preference loading, persistence outside updaters, recoverable settings errors and complete en/fil/es copy.
5. NW-F09/F11: native cold-tap reproduction, route consumption if needed, touch targets and rendered layout acceptance. Resolve Q-NW01–Q-NW06 and record any consciously accepted limits.

Do not rewrite the scheduler, duplicate the ledger, move unrelated modules, or add new root providers for these fixes. Keep version/release-note decisions for actual implemented work, in accordance with AGENTS.md; this audit adds no user-facing release-note claims.

- [x] Review all existing `audits/` documents and checklist; select the next documented priority.
- [x] Map routes, actions, public owners, persistence, background consumers and replacement behavior.
- [x] Execute relevant baseline/consumer suites and TypeScript checking: **104 tests pass**, plus disposable probes.
- [x] Verify independent financial truth and 10k-history query counts/rows/plans against production read code.
- [x] Record findings with four-question remediation gates, evidence levels and runtime implications.
- [x] Include layout, localization, accessibility and external-privacy review in this unified report.
- [x] Settle product policies (`Q-NW01`–`Q-NW06`) and add durable regressions for all findings and policy hardening (`101/101` notifications/widgets/goals/subscriptions + `28/28` dashboard/budgets/transactions/schedules = **129/129 passing**).
- [x] Remediate/revalidate findings (`NW-F01`–`NW-F11` + diagnostic/channel risks); re-run affected consumer tests and `npx tsc --noEmit` (**exit 0**).
- [ ] Validate notification/launcher native behavior, complete §7 physical-device screenshot matrix and TalkBack/VoiceOver checks.
- [ ] Profile release-build navigation, gestures, scrolling, cold start/resume and widget updates against 60–120fps.
- [ ] Record final physical-device acceptance sign-off.

**Current decision:** **READY FOR CODE-LEVEL FEATURE SIGN-OFF** (all findings `NW-F01`–`NW-F11`, policy decisions `Q-NW01`–`Q-NW06`, and host-actionable risks are fixed, verified, and regression-tested; physical-device native delivery, §7 launcher/layout visual matrix, and release-build 60–120fps profiling remain tracked as final device-acceptance items). Prior signed-off financial domains remain intact.


## Appendix A. Reproducible production-function probes

Save the following code outside the repository as a `.cjs` file and run it with `node <path-to-file>` **from the repository root**. It transpiles current production files and supplies controlled native/domain dependencies. It does not operate on the app database or actual notification/widget services. Assertions deliberately document existing defects; a future fix should change those assertions to the expected corrected contract.

Observed output: A `[true]` after final false request; B one scheduling attempt for two calls; C zero reminders after read failure without rejection; D zero schedules for the Dec 25 advance reminder; E cached Pro true/current Pro reads zero with a financial widget subtree; F zero computations without widgets and one shared computation/three updates with widgets. These are deterministic host outcomes, not native screenshots or delivery observations.

```javascript
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const req = createRequire(path.join(process.cwd(), 'package.json'));
const ts = req('typescript');
const root = process.cwd();
const warnings = [];
function loader(mocks = {}) {
  const cache = new Map();
  function load(file) {
    let full = path.resolve(root, file);
    if (!fs.existsSync(full)) full = [full + '.ts', full + '.tsx', path.join(full, 'index.ts')].find(fs.existsSync);
    if (!full) throw Error('Cannot resolve ' + file);
    if (cache.has(full)) return cache.get(full).exports;
    const module = { exports: {} }; cache.set(full, module);
    const output = ts.transpileModule(fs.readFileSync(full, 'utf8'), { fileName: full, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
    vm.runInThisContext('(function(require,module,exports,console){' + output + '\n})', { filename: full })(name => {
      if (name in mocks) return typeof mocks[name] === 'function' ? mocks[name]() : mocks[name];
      if (name.startsWith('@/')) return load(path.join('src', name.slice(2)));
      if (name.startsWith('.')) return load(path.resolve(path.dirname(full), name));
      return req(name);
    }, module, module.exports, { log: console.log, warn: (...args) => warnings.push(String(args[0])) });
    return module.exports;
  }
  return load;
}
const native = { Platform: { OS: 'android' } };
const noop = async () => {};
(async () => {
  // A: the actual coordinator drops updated settings while the first sync is in flight.
  let release; const gate = new Promise(resolve => { release = resolve; });
  const daily = []; let settingsReads = 0;
  const sync = loader({
    'react-native': native,
    '../repositories/reminder-settings.repository': { getReminderSettings: () => { settingsReads++; return {}; } },
    './notification-channels.service': { ensureNotificationChannels: noop },
    './notification-permissions.service': { checkNotificationPermissions: async () => true, configureNotificationHandler() {} },
    './schedule-daily-reminder.service': { scheduleDailyReminder: async enabled => { daily.push(enabled); await gate; } },
    './schedule-monthly-summary.service': { scheduleMonthlySummary: noop },
    './schedule-bill-reminders.service': { scheduleBillReminders: noop },
    './schedule-tx-reminders.service': { scheduleTxReminders: noop },
    './schedule-goal-reminders.service': { scheduleGoalReminders: noop },
    './check-instant-alerts.service': { checkAndNotifyCreditLimit: noop, checkAndNotifyGoalMilestones: noop },
    '@/modules/subscriptions': { scheduleSubscriptionReminders: noop },
  })('src/modules/notifications/services/sync-all-reminders.service.ts');
  const first = sync.syncAllReminders({ dailyReminderEnabled: true });
  for (let i = 0; i < 10; i++) await Promise.resolve();
  await sync.syncAllReminders({ dailyReminderEnabled: false });
  release(); await first;
  assert.deepEqual(daily, [true]);
  console.log('A dropped-setting-sync:', JSON.stringify({ dailySchedulerInputs: daily, settingsReads, expectedFinalEnabled: false }));

  // B: failed native scheduling consumes a budget dedup key before success.
  let attempts = 0;
  const alerts = loader({
    'react-native': native,
    'expo-notifications': { scheduleNotificationAsync: async () => { attempts++; throw Error('injected native scheduling failure'); } },
    '@/modules/budgets': { checkBudgetExceeded: () => ({ hasBudget: true, isEnabled: true, effectiveBudgetCents: 10000, newSpentCents: 11000, categoryName: 'Food', periodKey: 'food-dec-2026', periodLabel: 'December 2026' }) },
    '@/modules/credit-cards': {}, '@/modules/goals': {},
    '@/utils/currency': { formatCurrency: String },
    '../repositories/reminder-settings.repository': { getReminderSettings: () => ({ budgetThresholdAlertsEnabled: true }) },
    './notification-permissions.service': { checkNotificationPermissions: async () => true },
  })('src/modules/notifications/services/check-instant-alerts.service.ts');
  await alerts.checkAndNotifyBudgetThreshold({ categoryId: 'food' });
  await alerts.checkAndNotifyBudgetThreshold({ categoryId: 'food' });
  assert.equal(attempts, 1);
  console.log('B failed-alert-retry:', JSON.stringify({ calls: 2, nativeScheduleAttempts: attempts, expectedAttempts: 2 }));

  // C: cancellation occurs before a failing domain read, and resolves as success.
  const pending = new Map([['reminder-cc-card-statement-0', {}]]);
  const bills = loader({
    'react-native': native,
    'expo-notifications': { getAllScheduledNotificationsAsync: async () => [...pending].map(([identifier]) => ({ identifier })), cancelScheduledNotificationAsync: async id => pending.delete(id) },
    '@/modules/credit-cards': { getCreditCardMonitoring: () => { throw Error('injected SQLite read failure'); } },
  })('src/modules/notifications/services/schedule-bill-reminders.service.ts');
  await bills.scheduleBillReminders(true, '09:00', [0], new Date(2026, 11, 1));
  assert.equal(pending.size, 0);
  console.log('C cancel-before-read-failure:', JSON.stringify({ oldReminders: 1, remainingReminders: pending.size, functionRejected: false }));

  // D: a due date outside the query horizon has an alert inside the scheduling horizon.
  const now = new Date(2026, 11, 1, 0); const due = new Date(2027, 0, 1, 9);
  const scheduled = []; let requestedEnd;
  const tx = loader({
    'react-native': native,
    'expo-notifications': { getAllScheduledNotificationsAsync: async () => [], cancelScheduledNotificationAsync: noop, SchedulableTriggerInputTypes: { DATE: 'date' }, scheduleNotificationAsync: async value => scheduled.push(value) },
    '@/modules/scheduled-transactions': { getCalendarScheduleOccurrences: ({ endDate }) => { requestedEnd = endDate; return due <= endDate ? [{ scheduleId: 'rent', sequenceNumber: 1, scheduleName: 'Rent', status: 'upcoming', nominalDueAt: due }] : []; } },
  })('src/modules/notifications/services/schedule-tx-reminders.service.ts');
  await tx.scheduleTxReminders(true, '09:00', [7], now);
  const intendedAlert = new Date(due); intendedAlert.setDate(due.getDate() - 7);
  assert.ok(intendedAlert < requestedEnd); assert.equal(scheduled.length, 0);
  console.log('D lead-window-gap:', JSON.stringify({ due: due.toISOString(), expectedAlert: intendedAlert.toISOString(), queryEnd: requestedEnd.toISOString(), actualSchedules: scheduled.length }));

  // E: cached financial snapshot carries an old Pro entitlement through read failure.
  const cached = { isPro: true, netWorthFormatted: 'PHP 999.00', updatedAt: 1 };
  const context = { select: () => ({ from: () => ({ where: () => ({ get: () => ({ value: JSON.stringify(cached) }) }) }) }) };
  let freshProReads = 0;
  const widgetMocks = {
    'react-native': native,
    'react-native-android-widget': { FlexWidget: 'Flex', TextWidget: 'Text' },
    '@/infrastructure/database/client': { db: context },
    '@/infrastructure/database/schema': { settings: { key: 'key' } },
    'drizzle-orm': { eq: () => true },
    '@/modules/dashboard': { getDashboardSummary: () => { throw Error('database busy'); } },
    '@/modules/budgets': {},
    '@/modules/currencies': { getCurrencyPreferences: () => ({ defaultCurrency: 'PHP' }) },
    '@/modules/pro': { getCurrentProStatus: () => { freshProReads++; return { isPro: false }; } },
    '@/utils/currency': { DEFAULT_BASE_CURRENCY: 'PHP', formatCurrency: String },
  };
  const loadWidget = loader(widgetMocks);
  const snapshot = loadWidget('src/modules/widgets/services/widget-snapshot.service.tsx').getFinancialSnapshot();
  const rendered = loadWidget('src/modules/widgets/components/net-worth-widget.tsx').NetWorthWidget({ snapshot });
  assert.equal(snapshot.isPro, true); assert.equal(freshProReads, 0); assert.equal(rendered.type, 'Flex');
  console.log('E cached-entitlement:', JSON.stringify({ currentPro: false, cachedProUsed: snapshot.isPro, currentProReads: freshProReads, rendered: rendered.type, label: rendered.props.accessibilityLabel }));

  // F: zero domain work without installed widgets; current full-summary options when one exists.
  let active = false, computations = 0; const options = [], updates = [];
  const ctx = { insert: () => ({ values: () => ({ onConflictDoUpdate: () => ({ run() {} }) }) }) };
  const perfMocks = { ...widgetMocks,
    '@/infrastructure/database/client': { db: ctx },
    'react-native-android-widget': { FlexWidget: 'Flex', TextWidget: 'Text', getWidgetInfo: async () => active ? [{}] : [], requestWidgetUpdate: async value => updates.push(value.widgetName) },
    '@/modules/dashboard': { getDashboardSummary: (_ctx, _date, opts) => { computations++; options.push(opts); return { monthlyCashflow: { totalInflowMinorUnits: 20000, totalOutflowMinorUnits: 9000, netSavingsMinorUnits: 11000, savingsRatePercentage: 55, monthLabel: 'December 2026' }, netWorthMinorUnits: 161000, totalAssetsMinorUnits: 161000, totalLiabilitiesMinorUnits: 0 }; } },
    '@/modules/budgets': { getBudgetsSummary: () => ({ activeCount: 1, totalRemainingCents: 1000, totalBudgetedCents: 10000, totalSpentCents: 9000, overallPercentage: 90, exceededCount: 0 }) },
  };
  const service = loader(perfMocks)('src/modules/widgets/services/widget-snapshot.service.tsx');
  await service.updateDataWidgets(); assert.equal(computations, 0);
  active = true; await service.updateDataWidgets(); assert.equal(computations, 1);
  assert.equal(options[0].includeNetWorthHistory, undefined);
  console.log('F active-widget-gating:', JSON.stringify({ computationsWithoutWidgets: 0, computationsWithWidgets: computations, dashboardOptions: options[0], updateRequests: updates.length }));
  console.log('WARNINGS:', warnings.length);
})().catch(error => { console.error(error); process.exitCode = 1; });
```

## Appendix B. Reproducible migration-backed financial and query probe

Save as another external `.cjs` file and run from the repository root. It reuses the setup prefix of the existing `budgets-summary.test.cjs` harness at this commit (including its positional-column adapter for Drizzle), applies journal migrations only to `:memory:`, and executes the actual widget snapshot/owning read implementations. Platform imports use that harness's mocks. The controlled clock is local noon on December 1, 2026. No application files or persistent database are changed.

Both fixture shapes returned 20 SQL statements with exact expected net worth/cashflow/budget fields. The returned historical-row sequence changes from `[2,6,6,1]` to `[2,6,10006,1]` across the four ledger-facing reads. Each plan is printed alongside its row count and SQL prefix. The larger fixture uses nonzero balanced income/expense history outside the current month, rather than synthetic zero-amount transactions.

```javascript
const fs0 = require('node:fs'), path0 = require('node:path'), vm0 = require('node:vm');
const {createRequire} = require('node:module');
const testFile = path0.join(process.cwd(), 'src/modules/budgets/__tests__/budgets-summary.test.cjs');
let bootstrap = fs0.readFileSync(testFile, 'utf8').split('test("budgets:')[0];
bootstrap = bootstrap.replace(/const rows = stmt\.all\(\.\.\.params\);/g, 'const rows = stmt.all(...params); rowCounts.push({ query, params, rows: rows.length });');
const append = `
const realDate = Date; const clock = new realDate(2026,11,1,12).getTime();
global.Date = class extends realDate { constructor(...args) { super(...(args.length ? args : [clock])); } static now() { return clock; } };
let rowCounts = [];
setupTestDb();
sqlite.prepare('UPDATE accounts SET opening_balance_at=?').run(new Date(2026,0,1).getTime());
const stamp = new Date().getTime();
sqlite.prepare("INSERT INTO accounts (id,account_type_id,name,currency_code,opening_balance_minor_units,opening_balance_at,is_archived,sort_order,created_at,updated_at) VALUES ('bank','act_dep','Bank','PHP',50000,?,0,1,?,?)").run(new Date(2026,0,1).getTime(),stamp,stamp);
const txInsert = sqlite.prepare('INSERT INTO transactions (id,account_id,category_id,transaction_group_id,type,amount_minor_units,occurred_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)');
for (const [id,account,category,group,type,amount] of [
 ['expense','acc_1','cat_dining',null,'expense',-10000],
 ['income','acc_1',null,null,'income',20000],
 ['refund','acc_1','cat_dining',null,'expense',2000],
 ['transfer-out','acc_1',null,'transfer','transfer',-30000],
 ['transfer-in','bank',null,'transfer','transfer',30000],
 ['fee','acc_1','cat_dining','transfer','expense',-1000]
]) txInsert.run(id,account,category,group,type,amount,stamp,stamp,stamp);
sqlite.prepare("INSERT INTO category_budgets (id,category_id,amount_minor_units,currency_code,frequency,is_enabled,allow_rollover,rollover_mode,notify_on_exceeded,start_date,created_at,updated_at) VALUES ('food','cat_dining',10000,'PHP','monthly',1,0,'positive_only',1,?,?,?)").run(stamp,stamp,stamp);
const {computeAndSaveFinancialSnapshot} = require('../../widgets/services/widget-snapshot.service.tsx');
function measure(label) {
 queries=[]; rowCounts=[];
 const snapshot = computeAndSaveFinancialSnapshot(database);
 assert.equal(snapshot.netWorthMinorUnits,161000);
 assert.equal(snapshot.netSavingsMinorUnits,11000);
 assert.equal(snapshot.inflowMinorUnits,22000);
 assert.equal(snapshot.outflowMinorUnits,11000);
 assert.equal(snapshot.budgetSpentMinorUnits,9000);
 assert.equal(snapshot.budgetRemainingMinorUnits,1000);
 const ledgerReads = rowCounts.filter(r => /from \"transactions\"/i.test(r.query));
 console.log(label, JSON.stringify({statements:queries.length,netWorth:snapshot.netWorthMinorUnits,inflow:snapshot.inflowMinorUnits,outflow:snapshot.outflowMinorUnits,net:snapshot.netSavingsMinorUnits,budgetSpent:snapshot.budgetSpentMinorUnits,ledgerReturnedRows:ledgerReads.map(r=>r.rows)}));
 for (const r of ledgerReads) {
  const plan = sqlite.prepare('EXPLAIN QUERY PLAN ' + r.query).all(...r.params).map(p=>p.detail);
  console.log('PLAN', JSON.stringify({rows:r.rows,sql:r.query.replace(/\\s+/g,' ').slice(0,160),plan}));
 }
}
measure('G truth-fixture');
const oldStamp = new Date(2026,9,15,12).getTime();
sqlite.exec('BEGIN');
for(let i=0;i<10000;i++) txInsert.run('old-'+i,'acc_1',null,null,i%2?'expense':'income',i%2?-1:1,oldStamp,oldStamp,oldStamp);
sqlite.exec('COMMIT');
measure('H 10k-history');
sqlite.close(); global.Date = realDate;
`;
vm0.runInThisContext('(function(require,__dirname){' + bootstrap + append + '\n})', {filename:testFile})(createRequire(testFile),path0.dirname(testFile));
```
