# Developer Message audit — v1.8.0

**Date:** December 5, 2026 (Asia/Manila)

**Reviewed commit:** `27672790a4ed3dd21458b1f321b1d2f2da5d17a2` (clean Git working tree at intake).

**Stage:** **Stage 4 — Remediation In Progress (`DM-F01`–`DM-F06` fixed on December 5, 2026; only `DM-F07` and remaining policy questions remain open).** Release notes skipped per user instruction; no release APK rebuilt and no Git commit created.

**Result:** **NOT READY FOR FEATURE SIGN-OFF (`DM-F01`–`DM-F06` fixed with 24/24 durable host/SQLite regressions; 0 P1 findings open, 1 P2 finding (`DM-F07`) remains open).** No stored-ledger corruption or financial arithmetic drift was demonstrated — all Developer Message flows leave account balances and transaction rows unchanged. `DM-F01`–`DM-F06` are resolved; `DM-F07` remains open.

This report follows [AUDIT_CHECKLIST.md](../AUDIT_CHECKLIST.md) and [AGENTS.md](../../AGENTS.md) Sections 16–21, including unified text-layout auditing (no separate layout review file), the 60–120fps runtime performance assessment, and the four-question pre-change investigation gate. The [Expo SDK 57 reference](https://docs.expo.dev/versions/v57.0.0/) (`expo-linking`, `react-native-safe-area-context`, and React Native `Modal`) was consulted. Installed declarations are Expo `~57.0.25`, React Native `0.86.3`, `expo-sqlite` `~57.0.3`, `drizzle-orm` `^0.45.2`, and application `1.8.0` (`android.versionCode: 22`). Host probes ran on Node `v24.19.0` against real migrated SQLite (56 migrations), the real `developer-message-gate.tsx`, `developer-message-modal.tsx`, `get-transaction-count.service.ts`, `review-milestone-activity.service.ts`, `use-experience-preferences.ts`, `deferred-preference-write.ts`, `version-history.service.ts`, `send-feedback.ts`, `use-active-modal-tracker.ts`, and `app-lock-lifecycle.service.ts`. Per user instruction, no release APK was rebuilt; host checks do not certify physical-device glyph geometry, TalkBack/VoiceOver focus traversal, native modal animations, or device frame rates.

---

## 1. Existing audit coverage and priority

Checked all **32 existing Markdown documents under `audits/`** (31 files in `audits/v1.8.0/` plus `audits/AUDIT_CHECKLIST.md`) for scope, status, open findings, and queue order. Recorded dispositions below reflect each report's latest explicit status and are not a fresh recertification of those modules.

| Existing document | Recorded disposition and relevance to Developer Message |
| --- | --- |
| [Checklist](../AUDIT_CHECKLIST.md) | Governs audit stages, independent fixtures, lifecycle/recovery checks, performance, and unified layout review. |
| [Accounts](accounts-audit-v1.8.0.md) | Stage 5 sign-off recorded (layout safeguards applied); ledger balances verified untouched here. |
| [App Updates](app-updates-audit-v1.8.0.md) | Ready for feature code sign-off (`UPD-F01`–`F07` fixed); sibling root processor in `_layout.tsx`; queues `Monitor → Developer Message → Version History → Walkthrough`. |
| [Budgets](budgets-audit-v1.8.0.md) | Stage 5 sign-off recorded (`BUD-F01`–`F14` fixed); no direct Developer Message coupling. |
| [Calendar](calendar-audit-v1.8.0.md) | Sign-off recorded (`CAL-F01`–`F12` fixed); no direct Developer Message coupling. |
| [Categories](categories-audit-v1.8.0.md) | Functional sign-off recorded (native/perf follow-up pending); no direct Developer Message coupling. |
| [Chat with Kai](chat-with-kai-audit-v1.8.0.md) | Feature code sign-off complete (`KAI-F01`–`F09` fixed; device QA deferred); registers with `useRegisterActiveModal` (`DM-F02`). |
| [Credit Cards](credit-cards-audit-v1.8.0.md) | Stage 5 sign-off recorded; no direct Developer Message coupling. |
| [Currencies](currencies-audit-v1.8.0.md) | Feature code sign-off complete (`CUR-F01`–`F10` fixed; native/FPS deferred); no direct Developer Message coupling. |
| [Dashboard](dashboard-audit-v1.8.0.md) | Stage 5 sign-off recorded; primary screen where `DeveloperMessageGate` interrupts after 3 transactions. |
| [Data Import](data-import-audit-v1.8.0.md) | Code sign-off recorded (`IMP-F01`–`F08` fixed); bulk import emits `FINANCE_APP_TRANSACTION_MUTATED` while `/data-import` fullScreenModal is open (`DM-F02`). |
| [Global Search / Quick Entry](global-search-quick-entry-audit-v1.8.0.md) | Code sign-off recorded (`GSQE-F01`–`F09` fixed); indexes `setting_developer_message` (`/settings?target=settingsDeveloperMessage&openModal=true`) and owns shake-suppression via `useRegisterActiveModal` (`DM-F02`). |
| [Goals](goals-audit-v1.8.0.md) | Code sign-off recorded (`GOAL-F01`–`F12` fixed); no direct Developer Message coupling. |
| [Google Drive Backup](google-drive-backup-audit-v1.8.0.md) | Stage 5 sign-off recorded; restore triggers `<DatabaseProvider>` remount + `cancelAllPendingPreferenceWrites()` (`DM-F01`, `Q-DM05`). |
| [Hex Colors](hex-colors-audit-v1.8.0.md) | Code sign-off complete (`HEX-F01`–`F09` fixed); no direct Developer Message coupling. |
| [Labels](labels-audit-v1.8.0.md) | Code sign-off complete (`LAB-F01`–`F09` fixed); no direct Developer Message coupling. |
| [Local Backup](local-backup-audit-v1.8.0.md) | Code sign-off recorded (`LB-F01`–`F09` fixed); restore remounts `DeveloperMessageGate` and cancels deferred preference writes (`DM-F01`, `Q-DM05`). |
| [Localization](localization-audit-v1.8.0.md) | Feature code sign-off complete (`LOC-F01`–`F08` fixed); `developerMessage.*` and `feedbackHandoff.*` live in `app-info.ts` across `en`/`fil`/`es`. |
| [Localization refactor](localization-refactor-v1.8.0.md) | Supporting catalog-split plan; not a standalone feature audit. |
| [Monitor](monitor-audit-v1.8.0.md) | Ready for feature code sign-off (`MON-F01`–`F09` fixed on Dec 5, 2026); explicitly names **Developer Message** #1 in the remaining uncovered queue (`Developer Message → Version History → Walkthrough`). |
| [Notes](notes-audit-v1.8.0.md) | Feature code sign-off complete (`NOTE-F01`–`F10` fixed); registers with `useRegisterActiveModal`. |
| [Notifications / Reminders / Widgets](notifications-reminders-widgets-audit-v1.8.0.md) | Code sign-off recorded (`NW-F01`–`F11` fixed); sibling root processors inside `<DeveloperMessageGate>` in `_layout.tsx`. |
| [Onboarding](onboarding-audit-v1.8.0.md) | Feature code sign-off complete (`ONB-F01`–`F08` fixed); `useWorkspace()` (`status === "completed" && mode === "personal"`) gates `DeveloperMessageGate`. |
| [Pro / Ads](pro-ads-audit-v1.8.0.md) | Feature code sign-off complete (`PRO-F01`–`F09` fixed); `DeveloperMessageGate` mounts `useProStatus()` and `<ProPaywallModal>` at root (`DM-F01`, `DM-F05`). |
| [Reports](reports-audit-v1.8.0.md) | Feature sign-off recorded (`REP-F01`–`F14` fixed); no direct Developer Message coupling. |
| [Scheduled Transactions](scheduled-transactions-audit-v1.8.0.md) | Feature sign-off recorded (`ST-F01`–`F08` fixed); posting scheduled transactions emits `FINANCE_APP_TRANSACTION_MUTATED`. |
| [Security](security-audit-v1.8.0.md) | Feature code sign-off complete (`SEC-F01`–`F10` fixed); `AppLockGate` wraps `DeveloperMessageGate`; `sendFeedback` bypasses `appLockLifecycle.withLockSuspended` (`DM-F03`). |
| [Settings](settings-audit-v1.8.0.md) | Code sign-off recorded (`SET-F01`–`F10` fixed); hosts manual `"Developer Message & Goal"` row, deep-link modal opener, and `useExperiencePreferences` (`prompt.developerMessageSeen`) (`DM-F01`, `DM-F05`, `DM-F07`). |
| [Subscriptions](subscriptions-audit-v1.8.0.md) | Stage 5 sign-off recorded (`SUB-F01`–`F09` fixed); no direct Developer Message coupling. |
| [Support Development](support-development-audit-v1.8.0.md) | Feature code sign-off complete (`SUP-F01`–`F08` fixed); established `hasReviewMilestoneActivityThreshold`, `useRegisterActiveModal`, `useSafeAreaInsets` + `maxHeight` modal bounds, and shared `sendFeedback` (`DM-F02`, `DM-F03`, `DM-F04`, `DM-F06`). |
| [Historical text-layout review](text-layout-review-v1.8.0.md) | Historical cross-feature layout review; all Developer Message layout findings are unified in §6 of this report. |
| [Transactions](transactions-audit-v1.8.0.md) | Stage 5 sign-off recorded; emits `FINANCE_APP_TRANSACTION_MUTATED` and exports both `getTransactionCount` and `hasReviewMilestoneActivityThreshold` (`DM-F04`). |

**Selected priority feature: Developer Message (`src/modules/developer-message/`).** Every one of the 29 previously audited features is at code sign-off or Stage 5 sign-off. **Developer Message** is the #1 uncovered feature in the recorded queue (`Monitor` completed Dec 5, 2026), sits directly in the root provider/gate stack (`src/app/_layout.tsx:58`), subscribes globally to `FINANCE_APP_TRANSACTION_MUTATED` and `useExperiencePreferences`, invokes `ProPaywallModal` and external `sendFeedback()` handoffs, is reachable from Settings and Global Search, and currently has **zero** automated test coverage (`DM-V01`).

**Remaining fresh-feature queue after this report:** **Version History → Walkthrough** (2 remaining in the documented queue; **Gestures** (`src/modules/gestures/`) has shared coverage across Global Search/Quick Entry, Settings, and Security rather than a standalone audit report).

---

## 2. Contracts, entry points, ownership, and architecture trace

Developer Message presents the developer's mission, Kaizen philosophy, logo color story, independent-development note, and feedback invitation, with actions to dismiss (**Let's Begin**), open email feedback (**Send Feedback**), or upgrade (**Support via Pro**, hidden when `isPro === true`). It owns **zero SQLite tables**, **zero Expo Router routes**, **zero exports/backups**, and **zero financial calculations**. Its persistence is a single Settings key (`prompt.developerMessageSeen` in `settings`, owned by `@/modules/settings`).

### Expected contracts

1. **Non-intrusive, once-only auto-presentation:** In a completed **personal** workspace while unlocked and with no Version History modal or other active modal blocking, automatically show once after the user completes 3 meaningful financial activities (`MIN_TRANSACTIONS_FOR_DEVELOPER_MESSAGE = 3`). Never interrupt sample workspaces, locked sessions, onboarding, or active forms/modals.
2. **Reliable dismissal:** Dismissing via **Let's Begin**, hardware Back, backdrop tap, or **Support via Pro** closes the modal immediately and never re-opens it in the same session or on top of `ProPaywallModal` (even if the deferred SQLite persistence write is still queued or fails).
3. **Clean modal & handoff ergonomics:** Opening **Support via Pro** must not collide with closing `DeveloperMessageModal` in the same native modal frame; opening **Send Feedback** must not trigger App Lock on return and must ignore rapid double-taps; while open, Shake-to-Quick-Entry must be suppressed.
4. **Offline-first & zero financial side effects:** Works completely offline (feedback handoff degrades to localized fallback `Alert.alert` if no mail/browser client exists), never awaits network calls to dismiss, and executes zero writes to ledger tables (`accounts`, `transactions`, etc.).
5. **60–120fps root discipline & unified layout containment:** Closed modals incur near-zero render cost (`if (!visible) return null`), root gates avoid redundant SQLite scans and listener churn, and all strings/actions fit cleanly across 320/360/390dp widths, 100–200% font scale, and English/Filipino/Spanish without unreadable truncation or overlap.

### Layer trace & entry points

```text
Entry points:
  1. Root auto-gate: src/app/_layout.tsx:58 → <DeveloperMessageGate> (wraps <VersionHistoryGate> & <Stack>)
       ├─ useWorkspace()               (@/modules/onboarding)
       ├─ useExperiencePreferences()   (@/modules/settings)         ← returns new object every render!
       ├─ useProStatus()               (@/modules/pro)              ← runs initializeProStatus() at root even when dismissed!
       ├─ useAppLock()                 (@/modules/security)
       ├─ getTransactionCount()        (@/modules/transactions)     ← calls calculateTransactionStats() (full scan!)
       ├─ isVersionHistoryPending()    (@/modules/version-history)  ← writes settings on first launch!
       ├─ subscribeToVersionHistory()  (@/modules/version-history)
       ├─ DeviceEventEmitter("FINANCE_APP_TRANSACTION_MUTATED")
       ├─ <DeveloperMessageModal />    (components/developer-message-modal.tsx) ← NO early-return guard!
       └─ <ProPaywallModal />          (@/modules/pro)
  2. Settings manual row: src/modules/settings/screens/settings-screen.tsx:1542–1567, 1749–1754
       └─ <DeveloperMessageModal isPro={isPro} onClose={() => setIsDeveloperMessageOpen(false)} onOpenPro={() => setIsPaywallOpen(true)} visible={isDeveloperMessageOpen} />
  3. Global Search deep link: src/modules/search/constants/search-catalog.ts:1259–1277
       └─ route "/settings?target=settingsDeveloperMessage&openModal=true" → settings-screen.tsx:243–244
  4. Settings Walkthrough target: src/modules/walkthrough/settings/settings-walkthrough-steps.ts:149–153
       └─ highlights targetId "settingsDeveloperMessage"
```

| Entry / Action | Current path and observed contract |
| --- | --- |
| Root mount & eligibility | [developer-message-gate.tsx:30–75](../../src/modules/developer-message/components/developer-message-gate.tsx#L30-L75) checks `isReady && !isLocked`, `state.status === "completed"`, `state.mode === "personal"`, `!experience.isPromptDismissed("developerMessageSeen")`, `!isVersionHistoryPending()`, and `getTransactionCount() >= 3`, then schedules a 750ms `setTimeout(() => setVisible(true))`. |
| Unstable `experience` dependency | [use-experience-preferences.ts:439–475](../../src/modules/settings/hooks/use-experience-preferences.ts#L439-L475) returns a fresh literal object every render; [developer-message-gate.tsx:50](../../src/modules/developer-message/components/developer-message-gate.tsx#L50) depends on `experience`, causing all 3 `useEffect`s (eligibility + version-history subscription + `DeviceEventEmitter` subscription) to tear down and re-run on every render (`DM-F01`). |
| Deferred dismiss persistence | `handleClose()` ([developer-message-gate.tsx:77–80](../../src/modules/developer-message/components/developer-message-gate.tsx#L77-L80)) sets `visible = false` and calls `experience.dismissPrompt("developerMessageSeen")`, which queues an asynchronous `scheduleAfterPaint` write with **no** `optimisticSnapshot` ([use-experience-preferences.ts:409–416](../../src/modules/settings/hooks/use-experience-preferences.ts#L409-L416)). |
| "Support via Pro" CTA | [developer-message-modal.tsx:201–220](../../src/modules/developer-message/components/developer-message-modal.tsx#L201-L220) renders when `!isPro && onOpenPro`; `onPress` invokes `onClose(); onOpenPro();` synchronously, closing `DeveloperMessageModal` and opening `ProPaywallModal` in the same React commit (`DM-F01`). |
| "Send Feedback" CTA | [developer-message-modal.tsx:45–49](../../src/modules/developer-message/components/developer-message-modal.tsx#L45-L49) calls `void sendFeedback({ subject: t("feedbackHandoff.developerSubject") })` ([send-feedback.ts:88–113](../../src/utils/send-feedback.ts#L88-L113)), probing `googlegmail://` → `mailto:` → web Gmail without `appLockLifecycle.withLockSuspended` and without a double-tap guard (`DM-F03`). |
| Settings manual open & Global Search deep link | [settings-screen.tsx:243–244, 1542–1567, 1749–1754](../../src/modules/settings/screens/settings-screen.tsx#L1749-L1754) opens `DeveloperMessageModal` directly; closing it sets `isDeveloperMessageOpen = false` without marking `developerMessageSeen` (`DM-F07`). |
| Reset All Data & Backup Restore | `deleteAllUserData` ([reset-data.repository.ts:97](../../src/modules/settings/repositories/reset-data.repository.ts#L97)) deletes all rows from `settings`, resetting `prompt.developerMessageSeen`. Backup restore replaces `finance.db`, cancels pending deferred writes (`subscribeToDatabaseReplacement`), invalidates the experience cache, and remounts `<DeveloperMessageGate>` via `<DatabaseProvider>`'s revision key (`Q-DM05`). |

**Architecture evaluation (`AGENTS.md` §§1–16):**
- **Good:** Clean public barrel ([index.ts](../../src/modules/developer-message/index.ts)); zero Drizzle or SQLite imports inside `src/modules/developer-message/`; all cross-module calls (`useWorkspace`, `useAppLock`, `useExperiencePreferences`, `useProStatus`, `ProPaywallModal`, `getTransactionCount`, `isVersionHistoryPending`, `subscribeToVersionHistory`) strictly obey public `@/modules/<feature>` boundaries; `createStyles` is hoisted to module scope (`AGENTS.md` §19.6); `en`/`fil`/`es` translation keys exist under `app-info.ts` with full parity (`validate:translations` passes).
- **Hygiene / boundary gaps:**
  1. `DeveloperMessageModal` violates `AGENTS.md` §19.3 (no outer `if (!visible) return null` guard) and §19.8 (no `Keyboard.dismiss()` on close).
  2. `DeveloperMessageGate` places `useProStatus()` and `useExperiencePreferences()` at the root gate level instead of isolating them or gating by dismissal state (`AGENTS.md` §19.2–§19.3).
  3. Hardcoded amber color literals (`#D97706`, `#D977061A`, `#D9770644`, `#D9770610`) appear in [developer-message-modal.tsx:141–142, 215–216, 375–376](../../src/modules/developer-message/components/developer-message-modal.tsx#L141-L142) rather than theme tokens.
  4. Minor shared-catalog localization nit: `es/app-info.ts:90` (`feedbackHandoff.bodyPlatformLine`) reads `"Platform: %{platform}"` (untranslated English word `"Platform"`).

---

## 3. Executed fixtures and host evidence

Appendix A executes the **actual** `developer-message-gate.tsx`, `developer-message-modal.tsx`, `get-transaction-count.service.ts`, `review-milestone-activity.service.ts`, `use-experience-preferences.ts`, `experience-preferences.service.ts`, `deferred-preference-write.ts`, `version-history.service.ts`, `send-feedback.ts`, `use-active-modal-tracker.ts`, and `app-lock-lifecycle.service.ts` against a real migrated in-memory SQLite database (**56 Drizzle migrations**, `PRAGMA foreign_keys = ON`) seeded with an independent PHP financial truth fixture (Cash opening PHP 1,000 = `100000`, Bank opening PHP 500 = `50000`; expense `-10000`, transfer `30000` Cash → Bank + linked transfer fee `-1000`, income `+20000`, expense refund `+2000`, plus 1 soft-deleted expense `-99999` → independent expected balances: **Cash `81000`**, **Bank `80000`**, **combined `161000`**). `globalThis.__DEV__ = false` was set to match release runtime behavior, and the React hook harness ran real two-phase effect commits (all cleanups before all setups).

| Probe | Executed observation | Classification |
| --- | --- | --- |
| **A1: Independent financial fixture & ledger isolation** | 56 migrations applied; Cash = **`81000`**, Bank = **`80000`** before and after every Developer Message probe (`ledgerUnchangedAfterAllProbes: true`); 0 writes to `accounts` or `transactions`. | Executed pass |
| **A2: Milestone counting discrepancy & `EXPLAIN QUERY PLAN`** | On **2** user actions (1 expense + 1 transfer with linked transfer fee = 4 rows): `getTransactionCount()` returned **`3`** (`triggersThreshold3Prematurely: true`), while `getReviewMilestoneActivityUnitCount()` returned **`2`**. On the full 4-action fixture (+ 1 soft-deleted row): `getTransactionCount()` returned **`5`** vs **`4`** true activity units (soft-deleted row properly excluded). `EXPLAIN QUERY PLAN` for `calculateTransactionStats`: `SCAN transactions USING INDEX transactions_active_feed_index` + **`USE TEMP B-TREE FOR count(DISTINCT)`** while computing unused `totalInflow`/`totalOutflow` sums. | **Executed failure** (`DM-F04`) |
| **B1: First-launch mount SQLite write side effect** | On a fresh DB (`settings` without `whats_new.last_seen_app_fingerprint`), mounting `<DeveloperMessageGate>` executed **4** synchronous SQLite statements, including `INSERT INTO "settings" ... ('whats_new.last_seen_app_fingerprint', '1.8.0+22')` triggered by `isVersionHistoryPending()`. | **Executed failure** (`DM-F05`) |
| **B2: Re-render churn, deferred-dismiss re-open & same-tick dual modal** | When 750ms timer flipped `visible: true`, re-rendering ran **2** synchronous SQLite queries and scheduled **1** redundant 750ms timer while already visible. Tapping **Support via Pro** (`onClose(); onOpenPro();`) set `DeveloperMessageModal.visible = false` and `ProPaywallModal.visible = true` in the **same tick** (`sameTickModalCloseAndPaywallOpen: true`), ran **2** SQLite queries before `scheduleAfterPaint` flushed, and scheduled a new 750ms timer. When the deferred SQLite write threw `SQLITE_BUSY`, the leaked timer fired and **re-opened `DeveloperMessageModal` on top of `ProPaywallModal`** (`devVisibleAfterWriteFailure: true, paywallVisibleAfterWriteFailure: true`). After a normal successful dismissal (`prompt.developerMessageSeen = "true"`), toggling an unrelated preference (`setGeneralSearchEnabled(false)`) still triggered **3** SQLite statements through `useExperiencePreferences` + gate re-render. | **Executed failure** (`DM-F01`, `DM-F05`) |
| **B3: Active-modal stacking & shake-suppression gap** | While `DeveloperMessageModal` was open, `getActiveModalCount()` remained **`0`** (shake-to-quick-entry unsuppressed). With another modal open (`registerActiveModal()` → count `1`), `DeveloperMessageGate` still scheduled its 750ms timer and opened on top (`visibleOverOtherModal: true`). Sample mode (`mode: "sample"`) and App Lock (`isLocked: true`) properly suppressed auto-show (`sampleModeSuppressed: true, appLockSuppressed: true`). | **Executed failure** (`DM-F02`) + pass on sample/lock gate |
| **C1: Closed-state modal cost (`visible={false}`)** | `DeveloperMessageModal({ visible: false, ... })` returned non-null (`closedStateReturnsNull: false`), executed **4 hooks** (`useWindowDimensions`, `useAppTheme`, `useThemeStyles`, `useLocalization`), and allocated **53 JSX elements** + 18 `t()` calls. | **Executed failure** (`DM-F05`) |
| **C2: Layout width budgets, localization & a11y tree** | `secondaryActionsRow` has `flexWrap: false`; available text width per `flex: 1` button is **80dp** (320dp), **100dp** (360dp), **115dp** (390dp). Localized button lengths: `en` **13 / 15** chars, `es` **18 / 14** chars, `fil` **21 / 24** chars — all constrained by `numberOfLines={1}`. `modalStatusBarTranslucent: null`, `headerRoleCount: 0`, `accessibilityViewIsModalCount: 0`, `keyboardDismissCallsOnClose: 0`. | **Executed failure** + source layout risk (`DM-F06`) |
| **C3: `"Send Feedback"` App Lock & double-tap** | With real `appLockLifecycle` (`isPasswordSet: true, autoLockTimeoutMs: 0`), tapping `"Send Feedback"` twice invoked `Linking.openURL` **`2×`** concurrently; transitioning `active → background → active` locked the app (`lockedBeforeFeedback: false → lockedAfterReturningFromFeedback: true`). | **Executed failure** (`DM-F03`) |
| **Baseline consumer suites & static checks** | `node --test` on Settings deep-link cleanup, Settings walkthrough, `sendFeedback` fallback, and `sup-f07` milestone activity: **14/14 passed** (0 failed). `npm run validate:translations`: **passed** (`en: 3850, fil: 3850, es: 3850`). `npx tsc --noEmit`: **passed** (exit 0). Developer Message own test files: **0** (`DM-V01`). | Executed pass (with `DM-V01` gap) |

---

## 4. Findings and four-question pre-change investigation gates

Priority rubric: **P1** = severe UX loop/re-open race, active-modal stacking collision, or App Lock security misfire on real devices; **P2** = milestone miscounting, unbounded query / closed-modal performance violation, layout/accessibility containment defect, or duplicate manual/auto prompt UX.

### DM-F01 · P1 [FIXED] · Unstable `experience` dependency + deferred `dismissPrompt` causes re-render listener churn, re-open race on top of `ProPaywallModal`, and same-tick dual-`<Modal>` handoff

1. **Actual problem:** Probe B2 proves three coupled lifecycle defects in `DeveloperMessageGate` and `DeveloperMessageModal`:
   - Because `useExperiencePreferences()` returns a brand-new object literal on every render (`use-experience-preferences.ts:439–475`) and `DeveloperMessageGate` puts `experience` in `checkEligibility`'s dependency array (`developer-message-gate.tsx:50`), **every** render tears down and re-registers both `subscribeToVersionHistory` and `DeviceEventEmitter("FINANCE_APP_TRANSACTION_MUTATED")`, re-runs synchronous SQLite queries (`sqlQueriesOnVisibleRerender: 2`), and schedules a redundant 750ms timer even while the modal is already open.
   - `handleClose()` calls `setVisible(false)` and `experience.dismissPrompt("developerMessageSeen")`, which queues a `scheduleAfterPaint` SQLite write with **no** optimistic state. On the immediate React commit before `scheduleAfterPaint` runs, `checkEligibility()` re-executes, reads `isPromptDismissed("developerMessageSeen") === false`, runs 2 synchronous SQLite queries, and schedules a new 750ms timer. If the deferred write fails (`SQLITE_BUSY`) or is cancelled by DB replacement, the leaked timer fires and **re-opens `DeveloperMessageModal` right after dismissal (including directly on top of `ProPaywallModal`)**.
   - Tapping **Support via Pro** (`developer-message-modal.tsx:205–208`) calls `onClose(); onOpenPro();` synchronously, flipping `DeveloperMessageModal` `true → false` and `ProPaywallModal` `false → true` in the same React commit (affecting both `DeveloperMessageGate` and `SettingsScreen`), a known React Native `<Modal>` race where the incoming modal can fail to present or glitch on iOS/Android.
2. **Cause & execution path:** [developer-message-gate.tsx:30–84](../../src/modules/developer-message/components/developer-message-gate.tsx#L30-L84) depended on the un-memoized `experience` object, lacked in-session `dismissedInSessionRef` / `isVisibleRef` / `isPaywallOpenRef` guards, and did not clear pending timers inside `handleClose()`; [use-experience-preferences.ts:409–416, 439–475](../../src/modules/settings/hooks/use-experience-preferences.ts#L409-L416) defers `setPromptDismissed` without optimistic state and returns a new object every render; [developer-message-modal.tsx:205–208](../../src/modules/developer-message/components/developer-message-modal.tsx#L205-L208) invokes `onClose()` and `onOpenPro()` synchronously while both [developer-message-gate.tsx](../../src/modules/developer-message/components/developer-message-gate.tsx) and [settings-screen.tsx](../../src/modules/settings/screens/settings-screen.tsx) immediately called `setIsPaywallOpen(true)`.
3. **Smallest reasonable fix:**
   - Added `DEVELOPER_MESSAGE_PAYWALL_HANDOFF_DELAY_MS = 220` in [developer-message.constants.ts](../../src/modules/developer-message/constants/developer-message.constants.ts) and exported it through [index.ts](../../src/modules/developer-message/index.ts).
   - Replaced `useExperiencePreferences()` in [developer-message-gate.tsx](../../src/modules/developer-message/components/developer-message-gate.tsx) with the public `@/modules/settings` services `isPromptDismissed` and `setPromptDismissed`, removing the unstable object dependency (reducing `checkEligibility` deps to `[clearTimer, isReady, isLocked, state.status, state.mode]`).
   - Added `dismissedInSessionRef`, `isVisibleRef`, `isPaywallOpenRef`, `isLockedRef`, and `paywallTimerRef` in `DeveloperMessageGate`: `handleClose` sets `dismissedInSessionRef = true`, clears pending eligibility timers, closes the modal, and persists `setPromptDismissed("developerMessageSeen", true)` synchronously inside `try/catch`; `handleOpenPro` schedules `setIsPaywallOpen(true)` after `DEVELOPER_MESSAGE_PAYWALL_HANDOFF_DELAY_MS` (deduplicating rapid taps and cancelling on lock or unmount).
   - Updated [settings-screen.tsx](../../src/modules/settings/screens/settings-screen.tsx) to hand off `DeveloperMessageModal` → `ProPaywallModal` via `handleOpenProFromDeveloperMessage` using `DEVELOPER_MESSAGE_PAYWALL_HANDOFF_DELAY_MS`, clearing the timer on `useFocusEffect` blur/unmount.
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [developer-message.constants.ts](../../src/modules/developer-message/constants/developer-message.constants.ts), [index.ts](../../src/modules/developer-message/index.ts), [developer-message-gate.tsx](../../src/modules/developer-message/components/developer-message-gate.tsx), and [settings-screen.tsx](../../src/modules/settings/screens/settings-screen.tsx).
   - Added 5 durable regressions in [developer-message-gate-lifecycle-f01.test.cjs](../../src/modules/developer-message/__tests__/developer-message-gate-lifecycle-f01.test.cjs) running against migrated 56-table SQLite and two-phase React effect commits: (a) opening/re-rendering and unrelated preference/Pro updates cause **0** extra SQLite queries, **0** listener re-subscriptions, and **0** duplicate timers; (b) dismissing when SQLite throws `SQLITE_BUSY` stays dismissed in-session, never re-opens over `ProPaywallModal`, and leaves ledger balance untouched; (c) normal dismissal persists `prompt.developerMessageSeen = "true"` immediately and suppresses remount with **0** `transactions` scans; (d) rapid double-taps on **Support via Pro** deduplicate to 1 handoff timer, and App Lock cancels pending handoff; (e) `SettingsScreen` uses deferred `DEVELOPER_MESSAGE_PAYWALL_HANDOFF_DELAY_MS` handoff with blur/unmount cleanup.
   - Verified with `node --test --test-reporter=spec src/modules/developer-message/__tests__/developer-message-gate-lifecycle-f01.test.cjs src/modules/settings/__tests__/settings-deeplink-cleanup.test.cjs src/modules/walkthrough/__tests__/settings-walkthrough.test.cjs src/utils/__tests__/sup-f03-send-feedback-fallback.test.cjs src/modules/transactions/__tests__/sup-f07-review-milestone-activity.test.cjs` (**19/19 passed**, 0 failed), `npm run validate:translations` (**passed**, `en/fil/es: 3850`), and `npx tsc --noEmit` (**passed**, exit 0). Release notes skipped per user instruction; no release APK rebuilt and no Git commit created.
5. **Pending manual verification:**
   - **Pending (physical Android / iOS device):** (a) In a fresh personal workspace after logging 3 transactions, wait for `DeveloperMessageModal` to appear, tap **Support via Pro**, and confirm `DeveloperMessageModal` fades out smoothly and `ProPaywallModal` opens cleanly ~220ms later with no freeze, flicker, or overlapping modal; (b) open Settings → **Developer Message & Goal** → tap **Support via Pro** and confirm the same clean modal transition (and test navigating back immediately after tapping to verify no stale paywall pops up on another screen); (c) with App Lock enabled (`autoLockTimeoutMs = 0`), background the app immediately after tapping **Support via Pro** and confirm `ProPaywallModal` does not appear behind/over `AppLockGate` on unlock; (d) dismiss via **Let's Begin**, restart the app, and confirm `DeveloperMessageModal` does not reappear.

**Shortest reproduction (pre-fix):** Mount `DeveloperMessageGate` in a personal workspace with 3 transactions → wait 750ms (`visible: true`) → inject `SQLITE_BUSY` on next `settings` insert → tap **Support via Pro** → wait 750ms → both `DeveloperMessageModal` and `ProPaywallModal` are simultaneously `visible: true`.

---

### DM-F02 · P1 [FIXED] · Missing `useRegisterActiveModal` integration allows modal-over-modal collisions and leaves Shake-to-Quick-Entry unsuppressed

1. **Actual problem:** Probe B3 proves a two-way violation of the app's active-modal coordination contract (`GSQE-F05`, `SUP-F05`):
   - **Collision on open:** `DeveloperMessageGate` never checked `getActiveModalCount()` (nor whether `/data-import` fullScreenModal was active). When a user saved their 3rd transaction inside `TransactionFormModal` / `QuickEntry`, completed a bulk `/data-import` (emitting `FINANCE_APP_TRANSACTION_MUTATED`), or had `InAppReviewMilestoneModal` / `Walkthrough` open, `DeveloperMessageGate` fired 750ms later directly on top of the active modal/flow (`visibleOverOtherModal: true`).
   - **Unsuppressed shake gesture:** `DeveloperMessageModal` never called `useRegisterActiveModal(visible)`. While the modal was displayed (from either root gate or Settings), `getActiveModalCount()` remained **`0`**, so shaking the device still opened Global Quick Entry / Search on top of `DeveloperMessageModal`.
2. **Cause & execution path:** [developer-message-gate.tsx:45–81](../../src/modules/developer-message/components/developer-message-gate.tsx#L45-L81) checked only `isVersionHistoryPending()` and ignored `@/hooks/use-active-modal-tracker` (`getActiveModalCount` / `subscribeActiveModalCount`); [developer-message-modal.tsx:34–57](../../src/modules/developer-message/components/developer-message-modal.tsx#L34-L57) and [data-import-screen.tsx:78–86](../../src/modules/data-import/screens/data-import-screen.tsx#L78-L86) omitted `useRegisterActiveModal`.
3. **Smallest reasonable fix:**
   - Added `useRegisterActiveModal(visible)` in [developer-message-modal.tsx](../../src/modules/developer-message/components/developer-message-modal.tsx) (imported from `@/hooks/use-active-modal-tracker`), incrementing `activeModalCount` while visible and releasing on close/unmount.
   - Updated [developer-message-gate.tsx](../../src/modules/developer-message/components/developer-message-gate.tsx) to short-circuit `checkEligibility()` (and skip `getTransactionCount()`) whenever `getActiveModalCount() > 0`, re-check `getActiveModalCount() > 0` inside the 750ms timer callback right before `setVisible(true)`, cache `dismissedInSessionRef = true` when `isPromptDismissed("developerMessageSeen")` is true, and subscribe via `subscribeActiveModalCount` so any opening modal immediately cancels a pending timer and closing the last active modal (`count === 0`) cleanly re-evaluates eligibility without using `usePathname()` at root (`AGENTS.md` §19.2).
   - Added `useRegisterActiveModal(true)` in [data-import-screen.tsx](../../src/modules/data-import/screens/data-import-screen.tsx) (`DataImportScreen` fullScreenModal wrapper) so bulk imports emitting `FINANCE_APP_TRANSACTION_MUTATED` never get interrupted until the user exits `/data-import`.
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [developer-message-modal.tsx](../../src/modules/developer-message/components/developer-message-modal.tsx), [developer-message-gate.tsx](../../src/modules/developer-message/components/developer-message-gate.tsx), and [data-import-screen.tsx](../../src/modules/data-import/screens/data-import-screen.tsx).
   - Added 5 durable regressions in [developer-message-active-modal-f02.test.cjs](../../src/modules/developer-message/__tests__/developer-message-active-modal-f02.test.cjs) running against real `use-active-modal-tracker.ts` and migrated 56-table SQLite: (a) `DeveloperMessageModal` increments `activeModalCount` `0 → 1` when visible and releases `1 → 0` on close/unmount; (b) while another modal is registered (`count === 1`), `DeveloperMessageGate` runs **0** `transactions` queries, schedules **0** timers, ignores `FINANCE_APP_TRANSACTION_MUTATED`, and opens cleanly once that modal closes (`count === 0`); (c) another modal opening during the 750ms settle window cancels the pending timer and re-triggers cleanly after release; (d) after dismissal, unrelated modal open/close cycles run **0** SQL queries and schedule **0** timers; (e) `DataImportScreen` registers `useRegisterActiveModal(true)`.
   - Verified with `node --test --test-reporter=spec src/modules/developer-message/__tests__/developer-message-gate-lifecycle-f01.test.cjs src/modules/developer-message/__tests__/developer-message-active-modal-f02.test.cjs src/modules/gestures/__tests__/shake-suppression.test.cjs src/modules/data-import/__tests__/import-layout.test.cjs src/modules/data-import/__tests__/import-navigation.test.cjs src/modules/settings/__tests__/settings-deeplink-cleanup.test.cjs` (**41/41 passed**, 0 failed), `npm run validate:translations` (**passed**, `en/fil/es: 3850`), and `npx tsc --noEmit` (**passed**, exit 0). Release notes skipped per user instruction; no release APK rebuilt and no Git commit created.
5. **Pending manual verification:**
   - **Pending (physical Android / iOS device):** (a) With Shake-to-Quick-Entry / Search enabled in Settings, open `DeveloperMessageModal` (from auto-gate or Settings) and shake the device — confirm Quick Entry / Global Search does **not** open over `DeveloperMessageModal`, then close `DeveloperMessageModal` and confirm shake works again; (b) in a fresh personal workspace with 2 transactions, save the 3rd transaction inside `TransactionFormModal` (or bulk-import 5+ rows on `/data-import`) and confirm `DeveloperMessageModal` waits until the form / `/data-import` closes before appearing ~750ms later; (c) while the 750ms settle delay is running after the 3rd transaction, immediately open `+` (`TransactionFormModal`) or Global Search and confirm `DeveloperMessageModal` does not pop up over it.

**Shortest reproduction (pre-fix):** Register an active modal (`registerActiveModal()`) → emit `FINANCE_APP_TRANSACTION_MUTATED` with 3 transactions → wait 750ms → `DeveloperMessageModal` opens over the active modal while `getActiveModalCount()` ignores `DeveloperMessageModal` itself.

---

### DM-F03 · P1 [FIXED] · `"Send Feedback"` bypasses `appLockLifecycle.withLockSuspended` (false lock on OS chooser/inactive) and lacks a double-tap in-flight guard

1. **Actual problem:** Probe C3 executes `DeveloperMessageModal`'s `"Send Feedback"` press handler against real `sendFeedback()` and real `appLockLifecycle` (`isPasswordSet: true, autoLockTimeoutMs: 0`):
   - Rapid double-tapping **Send Feedback** invokes `sendFeedback()` **2× concurrently** (`feedbackDoubleTapOpenUrlCount: 2`), launching duplicate mail intents or stacking two fallback `Alert.alert` dialogs when no handler is installed.
   - Because `handleFeedback` did not wrap `sendFeedback()` in `appLockLifecycle.withLockSuspended(...)` and did not check `appLockLifecycle.getIsLocked()`, transient Android OS chooser / alert transitions (`active → inactive → active`) during feedback launch triggered immediate App Lock even when the user never left Kaizen Finance. *(Security boundary clarification verified in `app-lock-lifecycle.service.ts:218–231`: once `Linking.openURL` resolves and the user genuinely leaves Kaizen Finance into an external mail/browser app via `"background"`, `appLockLifecycle` intentionally cancels the 2.5s post-suspension grace window and enforces `autoLockTimeoutMs === 0`, matching `openStoreReviewPage()`.)*
2. **Cause & execution path:** [developer-message-modal.tsx:45–49](../../src/modules/developer-message/components/developer-message-modal.tsx#L45-L49) called `void sendFeedback({ subject })` directly with no in-flight ref, no locked guard, and no `appLockLifecycle.withLockSuspended(...)`; [send-feedback.ts:88–113](../../src/utils/send-feedback.ts#L88-L113) lacked concurrent-invocation coalescing.
3. **Smallest reasonable fix:**
   - Added module-level in-flight promise coalescing (`activeFeedbackRequest`) in [send-feedback.ts](../../src/utils/send-feedback.ts) (keeping `src/utils/` strictly free of feature-module imports per `AGENTS.md` §14 while protecting all `sendFeedback` callers against duplicate mail launches and stacked fallback alerts).
   - Updated `handleFeedback` in [developer-message-modal.tsx](../../src/modules/developer-message/components/developer-message-modal.tsx) with an `isSendingFeedbackRef` in-flight guard, `appLockLifecycle.getIsLocked()` pre-check, and `appLockLifecycle.withLockSuspended(() => sendFeedback(...))` via the public `@/modules/security` barrel.
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [send-feedback.ts](../../src/utils/send-feedback.ts) and [developer-message-modal.tsx](../../src/modules/developer-message/components/developer-message-modal.tsx).
   - Added 3 durable regressions in [developer-message-feedback-lock-f03.test.cjs](../../src/modules/developer-message/__tests__/developer-message-feedback-lock-f03.test.cjs) exercising real `developer-message-modal.tsx`, real `send-feedback.ts`, and real `app-lock-lifecycle.service.ts` (`autoLockTimeoutMs: 0`): (a) rapid 3× taps on **Send Feedback** launch `Linking.openURL` exactly **1×** and re-enable cleanly after settling; (b) `appLockLifecycle.isSuspended()` is active during launch, transient Android `active → inactive → active` chooser/alert transitions stay unlocked, and genuine `"background"` into an external mail/browser app still enforces `autoLockTimeoutMs === 0`; (c) locked state is a 0-call no-op and concurrent failed launches coalesce to a single promise + single fallback `Alert.alert`.
   - Verified with `node --test --test-reporter=spec src/modules/developer-message/__tests__/*.test.cjs src/utils/__tests__/sup-f03-send-feedback-fallback.test.cjs src/modules/security/__tests__/*.test.cjs` (**69/69 passed**, 0 failed), `npm run validate:translations` (**passed**, `en/fil/es: 3850`), and `npx tsc --noEmit` (**passed**, exit 0). Release notes skipped per user instruction; no release APK rebuilt and no Git commit created.
5. **Pending manual verification:**
   - **Pending (physical Android / iOS device with App Lock `autoLockTimeoutMs = 0`):** (a) Open `DeveloperMessageModal`, rapidly double-tap **Send Feedback**, and confirm only one mail chooser/compose window (or one fallback alert if no mail client is installed) opens; (b) if Android displays an app chooser ("Open with…") or fallback alert, cancel/dismiss it without leaving Kaizen and confirm the app stays unlocked; (c) genuinely switch into Gmail/browser to write feedback and return — confirm App Lock engages as configured by `autoLockTimeoutMs = 0`.

**Shortest reproduction (pre-fix):** Enable App Lock (`autoLockTimeoutMs = 0`) → open `DeveloperMessageModal` → double-tap `"Send Feedback"` → `Linking.openURL` fires 2× and transient Android `inactive → active` chooser/alert transitions lock the app.

---

### DM-F04 · P2 [FIXED] · `getTransactionCount()` double-counts transfer fees (premature trigger at 2 user actions) and runs an unbounded full-ledger scan with temp B-tree sort

1. **Actual problem:** Probe A2 executes real `getTransactionCount()` against migrated 56-table SQLite:
   - **Premature milestone trigger:** When a user logs **2** actions — 1 expense + 1 transfer with a linked transfer fee (4 rows in `transactions`) — `getTransactionCount()` returns **`3`** (`standaloneCount = 2` [expense + fee] + `transferCount = 1`), prematurely triggering `MIN_TRANSACTIONS_FOR_DEVELOPER_MESSAGE = 3`. By contrast, `getReviewMilestoneActivityUnitCount()` (created in `SUP-F07` for the 10-transaction milestone) correctly returns **`2`**.
   - **Unbounded full-ledger scan + temp B-tree:** `EXPLAIN QUERY PLAN` for `calculateTransactionStats` shows `SCAN transactions USING INDEX transactions_active_feed_index` + **`USE TEMP B-TREE FOR count(DISTINCT)`** while computing unused `totalInflow` and `totalOutflow` sums across the entire ledger synchronously inside `useEffect` (not deferred via `scheduleAfterPaint`), scaling $O(N \log N)$ on distinct transfer groups for large imported ledgers (1k–10k+ rows).
   - **Bonus SQLite shadowing defect caught during parity testing:** `countReviewMilestoneActivityUnits` (`transactions.repository.ts:1875`) interpolated `${transactions.transactionGroupId}` unqualified inside its single-table correlated `EXISTS` subquery, causing SQLite to resolve `"transaction_group_id"` against the inner `transfer_group_leg` alias instead of the outer `transactions` row (`AGENTS.md` §19.4).
2. **Cause & execution path:** [developer-message-gate.tsx:61](../../src/modules/developer-message/components/developer-message-gate.tsx#L61) called `getTransactionCount()` synchronously inside `useEffect` → [get-transaction-count.service.ts:5](../../src/modules/transactions/services/get-transaction-count.service.ts#L5) → `calculateTransactionStats()` ([transactions.repository.ts:1891–1914](../../src/modules/transactions/repositories/transactions.repository.ts#L1891-L1914)), which does not exclude linked transfer fees and aggregates full inflow/outflow totals without any `LIMIT`; [review-milestone-activity.service.ts:11–16](../../src/modules/transactions/services/review-milestone-activity.service.ts#L11-L16) previously ran an unbounded full count instead of a `LIMIT threshold` probe.
3. **Smallest reasonable fix:**
   - Added bounded `hasReviewMilestoneActivityThresholdInDb(threshold, context)` in [transactions.repository.ts](../../src/modules/transactions/repositories/transactions.repository.ts) (query 1: standalone non-fee rows with explicit outer `"transactions"."transaction_group_id"` qualification and `.limit(threshold)`, early-returning `true` in 1 query on hit; query 2 only when needed: `selectDistinct(transactionGroupId)` with `.limit(remaining)` using `transactions_transaction_group_id_index` — **zero** `TEMP B-TREE` sorts, no new migration required) and fixed the outer column qualification in `countReviewMilestoneActivityUnits`.
   - Updated `hasReviewMilestoneActivityThreshold` in [review-milestone-activity.service.ts](../../src/modules/transactions/services/review-milestone-activity.service.ts) to call `hasReviewMilestoneActivityThresholdInDb`.
   - Switched [developer-message-gate.tsx](../../src/modules/developer-message/components/developer-message-gate.tsx) from synchronous `getTransactionCount()` to deferred `scheduleAfterPaint` + `hasReviewMilestoneActivityThreshold(MIN_TRANSACTIONS_FOR_DEVELOPER_MESSAGE)` (imported via `@/modules/transactions`), cancelling the pending after-paint handle in `clearTimer()`.
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [transactions.repository.ts](../../src/modules/transactions/repositories/transactions.repository.ts), [review-milestone-activity.service.ts](../../src/modules/transactions/services/review-milestone-activity.service.ts), and [developer-message-gate.tsx](../../src/modules/developer-message/components/developer-message-gate.tsx).
   - Added 4 durable migrated-SQLite regressions in [developer-message-milestone-threshold-f04.test.cjs](../../src/modules/developer-message/__tests__/developer-message-milestone-threshold-f04.test.cjs) (and aligned `f01`/`f02` harnesses): (a) 1 expense + 1 transfer with linked fee does **not** trigger threshold 3, while adding a 2nd expense triggers cleanly; (b) bounded threshold matches `countReviewMilestoneActivityUnits() >= k` for `k = 0..6` across transfer-only groups, linked fees, soft-deleted rows, orphan transfers, and fees whose transfer legs were soft-deleted; (c) 5,000-row ledger runs **1** SQLite statement with **ZERO** `TEMP B-TREE` sorts in `EXPLAIN QUERY PLAN` for both standalone and transfer-group queries; (d) `DeveloperMessageGate` runs **0** `transactions` queries before paint and cancels `scheduleAfterPaint` cleanly when interrupted.
   - Verified with `node --test --test-reporter=spec src/modules/developer-message/__tests__/*.test.cjs src/modules/transactions/__tests__/sup-f07-review-milestone-activity.test.cjs src/modules/support-development/__tests__/sup-f05-milestone-visibility.test.cjs` (**23/23 passed**, 0 failed), `npm run validate:translations` (**passed**, `en/fil/es: 3850`), and `npx tsc --noEmit` (**passed**, exit 0). Release notes skipped per user instruction; no release APK rebuilt and no Git commit created.
5. **Pending manual verification:**
   - **Pending (physical Android / iOS device):** (a) In a fresh personal workspace, log 1 expense + 1 transfer **with a fee** (2 actions, 4 rows) and confirm `DeveloperMessageModal` does **not** appear; (b) log 1 more expense (3rd action) and confirm `DeveloperMessageModal` appears smoothly ~750ms after closing the form with no frame stutter during save/paint; (c) on a large seeded ledger (1k+ rows), confirm opening the app or saving transactions shows no perceptible JS stutter from milestone checks.

**Shortest reproduction (pre-fix):** Seed 1 expense + 1 transfer with linked fee (2 user actions) → call `getTransactionCount()` → returns `3 >= 3` and triggers `DeveloperMessageGate` prematurely.

---

### DM-F05 · P2 [FIXED] · Missing closed-modal early return (`AGENTS.md` §19.3), root-level Pro/preference churn when already dismissed, and read-time SQLite write side effect

1. **Actual problem:** Probes B1, B2, and C1 reproduce three distinct performance and read-purity violations:
   - **Closed-modal render tax:** `DeveloperMessageModal` had no `if (!visible) return null;` guard. While closed (99.99% of runtime in both root `DeveloperMessageGate` and `SettingsScreen`), every parent render still executed **4+ hooks** (`useWindowDimensions`, `useAppTheme`, `useThemeStyles`, `useLocalization`), **18 `t()` calls**, and allocated **53 JSX element nodes**.
   - **Permanent root-gate overhead after dismissal:** Even after `prompt.developerMessageSeen === "true"` permanently, `DeveloperMessageGate` kept `useProStatus()` (calling `initializeProStatus()` at root startup) and all global listeners (`subscribeActiveModalCount`, `subscribeToVersionHistory`, `DeviceEventEmitter("FINANCE_APP_TRANSACTION_MUTATED")`) active forever.
   - **Read-time SQLite write side effect on first launch (`AGENTS.md` §19.9):** Calling `isVersionHistoryPending()` invoked `evaluateAutoShowPresentation()` ([version-history.service.ts:67–79](../../src/modules/version-history/services/version-history.service.ts#L67-L79)), which **wrote** `INSERT INTO settings ('whats_new.last_seen_app_fingerprint', '1.8.0+22')` to SQLite during an eligibility read and synchronously fired `notifyVersionHistoryListeners()`.
2. **Cause & execution path:** [developer-message-modal.tsx:34–57](../../src/modules/developer-message/components/developer-message-modal.tsx#L34-L57) omitted an outer visibility guard; [developer-message-gate.tsx](../../src/modules/developer-message/components/developer-message-gate.tsx) mounted `useProStatus()` and listeners unconditionally regardless of `developerMessageSeen` / readiness / workspace mode; [version-history.service.ts:45–47](../../src/modules/version-history/services/version-history.service.ts#L45-L47) delegated `isVersionHistoryPending()` directly to the mutating `evaluateAutoShowPresentation()`.
3. **Smallest reasonable fix:**
   - Split [developer-message-modal.tsx](../../src/modules/developer-message/components/developer-message-modal.tsx) into an outer `if (!props.visible) return null;` wrapper and inner `DeveloperMessageModalContent` (with `useRegisterActiveModal(true)` so registration/release stays bound to open mount/unmount).
   - In [developer-message-gate.tsx](../../src/modules/developer-message/components/developer-message-gate.tsx), extracted `DeveloperMessageGateModal` (calling `useProStatus()` only when `visible && !isLocked` is `true`), initialized `isDismissed` from `isPromptDismissed("developerMessageSeen")` inside `try/catch`, derived `shouldMonitorEligibility`, and gated all 3 global listeners (`subscribeActiveModalCount`, `subscribeToVersionHistory`, `DeviceEventEmitter`) on `shouldMonitorEligibility` so dismissed/locked/sample/onboarding sessions mount **0** listeners and **0** `useProStatus()` calls.
   - Made `isVersionHistoryPending()` in [version-history.service.ts](../../src/modules/version-history/services/version-history.service.ts) strictly read-only (returns `false` when `lastSeenFingerprint === null` without writing to SQLite or notifying listeners, while preserving `evaluateAutoShowPresentation()`'s exact first-install stamping for `VersionHistoryGate`).
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [developer-message-modal.tsx](../../src/modules/developer-message/components/developer-message-modal.tsx), [developer-message-gate.tsx](../../src/modules/developer-message/components/developer-message-gate.tsx), and [version-history.service.ts](../../src/modules/version-history/services/version-history.service.ts).
   - Added 4 durable regressions in [developer-message-perf-gating-f05.test.cjs](../../src/modules/developer-message/__tests__/developer-message-perf-gating-f05.test.cjs) (and aligned `f01`–`f04` harnesses): (a) closed `DeveloperMessageModal` returns `null` with **0** hooks executed and **0** JSX allocations; (b) already-dismissed `DeveloperMessageGate` mounts with **0** global listeners, **0** `useProStatus()` calls, and **0** `transactions` SQL; (c) dismissing an open `DeveloperMessageGate` immediately tears down all 3 global listeners; (d) first-launch `isVersionHistoryPending()` performs **0** SQLite writes and leaves `whats_new.last_seen_app_fingerprint` untouched.
   - Verified with `node --test --test-reporter=spec src/modules/developer-message/__tests__/*.test.cjs src/modules/version-history/__tests__/version-history.test.cjs src/modules/app-updates/__tests__/*.test.cjs` (**56/56 passed**, 0 failed), `npm run validate:translations` (**passed**, `en/fil/es: 3850`), and `npx tsc --noEmit` (**passed**, exit 0). Release notes skipped per user instruction; no release APK rebuilt and no Git commit created.
5. **Pending manual verification:**
   - **Pending (React Native DevTools / physical Android device):** (a) On a session where Developer Message is already dismissed, enable **Highlight updates** in React Native DevTools, toggle theme/settings/transactions, and confirm `DeveloperMessageModal` does not mount or re-render while closed; (b) on a fresh install, verify `VersionHistoryGate` still silently stamps the first-launch version without flashing release notes, while upgrading from an older version still shows What's New before `DeveloperMessageGate` opens.

**Shortest reproduction (pre-fix):** Render `DeveloperMessageModal({ visible: false, onClose })` → executes 4+ hooks & allocates 53 JSX nodes; mount `DeveloperMessageGate` on a fresh DB → writes `whats_new.last_seen_app_fingerprint` during read check.

---

### DM-F06 · P2 [FIXED] · Unified text-layout, safe-area, backdrop-dismissal, and accessibility failures in `DeveloperMessageModal`

1. **Actual problem:** Probe C2 and source inspection of [developer-message-modal.tsx](../../src/modules/developer-message/components/developer-message-modal.tsx) confirmed four concrete UI/a11y failures (full matrix in §6):
   - **Secondary action button truncation across `fil`, `es`, and `en`:** `secondaryActionsRow` (`flexDirection: "row"`, **no `flexWrap`**) placed two `flex: 1` buttons side-by-side with `numberOfLines={1}`, leaving only **80dp** (320dp), **100dp** (360dp), and **115dp** (390dp) text width — clipping `"Suportahan gamit ang Pro"` (24c), `"Magpadala ng Feedback"` (21c), `"Enviar comentarios"` (18c), `"Support via Pro"` (15c), and `"Apoyar con Pro"` (14c) even at 100% scale.
   - **Missing safe-area insets & viewport `maxHeight` bound:** Static `paddingVertical: 32` without `useSafeAreaInsets()` or `maxHeight` risked status-bar/cutout/gesture-bar overlap on Android SDK 57 edge-to-edge and landscape layouts.
   - **No above-the-fold close button, backdrop touch interception risk, and missing `Keyboard.dismiss()`:** No visible close `"X"` control existed above the 5 long cards; full-width `ScrollView` sat on top of `backdrop` in z-order; `onClose` never called `Keyboard.dismiss()` (`AGENTS.md` §19.8).
   - **Accessibility & contrast defects:** Zero `accessibilityRole="header"` on heading/section titles; missing `accessibilityViewIsModal`; decorative icons exposed to screen readers; invisible full-screen `backdrop` preceded card content in focus order; `badgeText` and `signaturePre`/`signatureName` lacked `textAlign: "center"` on wrap; hardcoded `#D97706` bypassed theme tokens.
2. **Cause & execution path:** [developer-message-modal.tsx](../../src/modules/developer-message/components/developer-message-modal.tsx) omitted `useSafeAreaInsets()`, `Keyboard.dismiss()`, responsive stacking/`flexWrap` on `secondaryActionsRow`, visible 44×44 close button, `ScrollView`-inside-card containment, `accessibilityRole="header"`, `accessibilityViewIsModal`, decorative icon hiding, and `theme.colors.warning`.
3. **Smallest reasonable fix:**
   - Wrapped all 5 close paths (`onRequestClose`, backdrop tap, top-right close `"X"`, `"Let's Begin"`, and `"Support via Pro"`) through `handleDismiss` calling `Keyboard.dismiss(); onClose();`.
   - Added `useSafeAreaInsets()`, `statusBarTranslucent`, safe-area padding on `overlay`, and moved `ScrollView` inside the `maxHeight`-bounded `card` (`accessibilityViewIsModal`) so taps outside the card reach `backdrop` (`accessibilityElementsHidden`, `importantForAccessibility="no"`) cleanly and content stays clear of status bars, cutouts, and gesture bars.
   - Added a visible 44×44 top-right close `"X"` button (`hitSlop: 12`, `accessibilityLabel={t("common.close")}`) above the fold (`Q-DM03`).
   - Removed `numberOfLines={1}` from secondary CTA labels, stacked `secondaryActionsRow` into a full-width column on phones (`width < 480`) and enlarged text (`fontScale > 1.1`) with `flexWrap: "wrap"` on wider screens, and applied compact horizontal scroll padding on `< 360dp` viewports.
   - Added `accessibilityRole="header"` on heading + all 5 section titles (6 headers), hid decorative icon wrappers (`accessible={false}`, `importantForAccessibility="no-hide-descendants"`), centered wrapped `badgeText`/`signaturePre`/`signatureName`, and replaced all `#D97706` literals with `theme.colors.warning` (`#9A5B00` light / `#F0B45A` dark).
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [developer-message-modal.tsx](../../src/modules/developer-message/components/developer-message-modal.tsx).
   - Added 3 durable layout & accessibility regressions in [developer-message-layout-a11y-f06.test.cjs](../../src/modules/developer-message/__tests__/developer-message-layout-a11y-f06.test.cjs) (and aligned `f02`/`f03`/`f05` mocks): (a) across `en`/`fil`/`es`, secondary CTA labels have no `numberOfLines` truncation, stack into full-width `>=44dp` column buttons at `320dp` and `150%` font scale, use compact `12dp` horizontal padding at `320dp`, and wrap cleanly on `768dp` tablet; (b) `statusBarTranslucent`, safe-area insets on all 4 edges, bounded `maxHeight` with `ScrollView` inside `card`, 44×44 close `"X"` with `hitSlop: 12`, and `Keyboard.dismiss()` across all 5 close paths; (c) `6` `accessibilityRole="header"` nodes, `accessibilityViewIsModal`, hidden backdrop/decorative icons, centered wrapped badge/signature, and `theme.colors.warning` on both light and dark themes with zero `#D97706` literals.
   - Verified with `node --test --test-reporter=spec src/modules/developer-message/__tests__/*.test.cjs` (**24/24 passed**, 0 failed), `npm run validate:translations` (**passed**, `en/fil/es: 3850`), and `npx tsc --noEmit` (**passed**, exit 0). Release notes skipped per user instruction; no release APK rebuilt and no Git commit created.
5. **Pending manual verification:**
   - **Pending (physical Android / iOS device — §6 matrix):** (a) Open `DeveloperMessageModal` in **English, Filipino, and Spanish** on a narrow portrait phone (`320–360dp`) at **100%, 150%, and 200% system font scale** with `isPro = false` — confirm `"Magpadala ng Feedback"` and `"Suportahan gamit ang Pro"` wrap cleanly inside stacked buttons with zero clipping, overlap, or hidden actions, and badge/signature stay centered; (b) rotate to **landscape** and check on both **Light** and **Dark** themes — confirm card respects cutouts/status bar/gesture bar, scrolls smoothly inside the card, amber warning text/icon is crisp on dark surfaces, and tapping outside the card or tapping the top-right `"X"` dismisses cleanly (and dismisses an open keyboard); (c) run **TalkBack / VoiceOver** — confirm focus starts inside the modal (not on the invisible backdrop), close button and all 6 headings announce properly, and decorative icons are skipped.

**Shortest reproduction (pre-fix):** Switch app language to Filipino (`fil`) on a 320dp or 360dp device with `isPro = false` → open Developer Message → bottom-row buttons `"Magpadala ng Feedback"` (21 chars) and `"Suportahan gamit ang Pro"` (24 chars) truncate inside 80–100dp text slots.

---

### DM-F07 · P2 [OPEN] · Reading Developer Message manually in Settings does not mark `developerMessageSeen`

1. **Actual problem:** When a new user manually opens **Settings → About → Developer Message & Goal** (or reaches it via Global Search `/settings?target=settingsDeveloperMessage&openModal=true`) before logging 3 transactions, closing the modal calls only `setIsDeveloperMessageOpen(false)` (`settings-screen.tsx:1751`). It does **not** persist `prompt.developerMessageSeen = "true"`, so `DeveloperMessageGate` will still interrupt the user with the exact same modal again once they hit 3 transactions.
2. **Cause & execution path:** [settings-screen.tsx:1749–1754](../../src/modules/settings/screens/settings-screen.tsx#L1749-L1754) renders `<DeveloperMessageModal onClose={() => setIsDeveloperMessageOpen(false)} ... />` without calling `experience.dismissPrompt("developerMessageSeen")` (even though `SettingsScreen` already owns `experience` via `useExperiencePreferences()`).
3. **Smallest reasonable fix:** Pending `Q-DM01` confirmation, mark `developerMessageSeen` dismissed when the user closes `DeveloperMessageModal` from Settings (only if not already dismissed, to avoid redundant SQLite writes).
4. **Regression proof:** Add a host + SQLite test confirming closing `DeveloperMessageModal` opened from Settings persists `prompt.developerMessageSeen = "true"`, preventing subsequent `DeveloperMessageGate` auto-show at 3 transactions.

**Shortest reproduction:** New personal workspace with 1 transaction → open Settings → tap `"Developer Message & Goal"` → read and tap `"Let's Begin"` → log 2 more transactions → `DeveloperMessageGate` pops up the same letter again.

---

### DM-V01 · Verification Gap [PARTIALLY RESOLVED] · Automated test coverage in `src/modules/developer-message/`

- **Observation (updated December 5, 2026):** `src/modules/developer-message/__tests__/` now has **24/24 passing** migrated-SQLite/host regressions across `DM-F01`–`DM-F06`. Coverage for `DM-F07` (Settings manual dismissal) remains open pending that fix.

---

## 5. Runtime performance assessment (60–120fps standard — `AGENTS.md` §19)

Target budget: **8.3ms–16.6ms per frame** during cold start, navigation transitions, transaction saves, and scrolling.

| Dimension | Current measured / source status | Impact & required fix |
| --- | --- | --- |
| **Cold start & root mount** | Mounts `useExperiencePreferences()` (batched `settings` query, cached) + `useProStatus()` (async init causing extra root gate render) + `isVersionHistoryPending()` (1 `SELECT` + 1 `INSERT` on fresh install!) + `getTransactionCount()` (full-ledger `calculateTransactionStats` scan with `USE TEMP B-TREE FOR count(DISTINCT)` synchronously inside `useEffect`, not deferred via `scheduleAfterPaint`). Total on fresh personal mount with ≥3 tx: **4 synchronous SQLite statements** (including 1 write + 1 full-ledger scan). | **Violation (`DM-F04`, `DM-F05`).** Defer threshold check via `scheduleAfterPaint` (with cancel handle), bound query to stop at threshold 3, remove read-time write side effect, and defer `useProStatus()` until modal is open. |
| **Post-dismissal steady state** | Once `developerMessageSeen === "true"`, `DeveloperMessageGate` still keeps 2 global listeners (`subscribeToVersionHistory`, `DeviceEventEmitter`), `useProStatus()`, and `useExperiencePreferences()` active permanently; every unrelated preference toggle re-renders the gate, runs `DeveloperMessageModal`'s 4 hooks + 53 JSX nodes, and runs **3 SQLite statements** (experience refresh). | **Violation (`DM-F05`).** Early-return `if (!visible) return null` in `DeveloperMessageModal`, unregister listeners once dismissed, and stabilize dependencies (`DM-F01`). |
| **Transaction save (`FINANCE_APP_TRANSACTION_MUTATED`)** | While not yet dismissed (`0–2` tx), every transaction save runs synchronous `calculateTransactionStats()` (`SCAN transactions` + `USE TEMP B-TREE`) on the JS thread immediately in the emitter callback (not deferred). After dismissal, exits in $O(1)$ from cached `settings` map. | **Violation (`DM-F04`).** Defer via `scheduleAfterPaint` and use bounded `LIMIT 3` activity threshold probe. |
| **Closed modal rendering** | `DeveloperMessageModal` (`visible={false}`) runs **4 hooks** + **18 `t()` lookups** + allocates **53 JSX elements** on every render of `DeveloperMessageGate` AND `SettingsScreen`. | **Violation (`DM-F05`, `AGENTS.md` §19.3).** Add outer `if (!props.visible) return null;` wrapper. |
| **Open modal scrolling & gestures** | Static 5-card `ScrollView` with small icon/text nodes; no live typing, no list virtualization needed, hoisted `createStyles`. | Low risk once `useSafeAreaInsets` + `maxHeight` + `flexWrap`/stacked buttons are applied (native flexbox, 0 per-keystroke measurement). |
| **Hardware 60–120fps profiling** | **Not executed** in this documentation-only pass (no release APK rebuilt per user instruction). | Deferred to post-remediation global release QA on physical Android device. |

---

## 6. Unified text layout, containment, reflow, and accessibility review (`AUDIT_CHECKLIST.md` & `AGENTS.md` §21)

All text-layout findings are unified inside this report (no separate layout review file was created).

### Computed geometry & localization stress data (host-verified)

`DeveloperMessageModal` card geometry: `scrollContent` `paddingHorizontal = 16` (`32dp` total), `card` `padding = 24` (`48dp` total), `maxWidth = 560` (`620` on tablet/desktop ≥768dp). Inside `secondaryActionsRow` (`flexDirection: "row"`, `gap: 8`), each `flex: 1` button has `paddingHorizontal: 8` (`16dp`), `16dp` icon, `4dp` gap = `36dp` non-text chrome:

| Logical portrait width | Card width | Card inner width | Each secondary button width (`isPro=false`) | Available text width per button | Longest `en` / `es` / `fil` secondary labels |
| --- | --- | --- | --- | --- | --- |
| **320dp** | 288dp | 240dp | 116dp | **80dp** | `en`: `"Support via Pro"` (15c) · `es`: `"Enviar comentarios"` (18c) · `fil`: `"Suportahan gamit ang Pro"` (24c) — **clips at 100% scale** |
| **360dp** | 328dp | 280dp | 136dp | **100dp** | `es`: `"Enviar comentarios"` (18c) · `fil`: `"Magpadala ng Feedback"` (21c), `"Suportahan gamit ang Pro"` (24c) — **clips at 100% scale** |
| **390dp** | 358dp | 310dp | 151dp | **115dp** | `fil`: `"Magpadala ng Feedback"` (21c), `"Suportahan gamit ang Pro"` (24c) — **clips at 100% scale; all 3 locales clip at 130–200%** |
| **768dp+ (tablet/desktop)** | 620dp | 572dp | 282dp | 246dp | Fits at 100%; verify 200% font scale |

### Surface-by-surface inspection (`AUDIT_CHECKLIST.md`)

| Surface | Evidence level | Observation & required check |
| --- | --- | --- |
| **Modal header (`iconCircle`, `badge`, `heading`, `subheading`)** | **Source risk / needs native validation** (`DM-F06`) | `badgeText` (`fontSize: 11`) reaches **30 chars** (`fil`) / **31 chars** (`es`) inside a rounded pill with no `textAlign: "center"`; wraps left-aligned at 320dp / 150–200% scale. `heading` and `subheading` center-align and wrap naturally, but lack `accessibilityRole="header"`. |
| **Five inspirational `sectionCard` blocks** | **Source risk / needs native validation** (`DM-F06`) | `sectionHeader` uses `flexDirection: "row"`, `sectionIcon` (`28×28`, `flexShrink: 0`), and `sectionTitle` (`flex: 1`) — good flex bounds so long titles (`missionTitle`: 48 chars `fil` / 44 chars `en`) wrap cleanly without colliding with the icon. `sectionBody` wraps inside auto-height cards (`logoBody` contains explicit `\n\n•` bullets, 580–670 chars). Section titles lack `accessibilityRole="header"`. |
| **Signature box (`signaturePre`, `signatureName`)** | **Source risk / needs native validation** (`DM-F06`) | `signatureBox` has `alignItems: "center"`, but `signaturePre` (`"Deseándote el mayor de los éxitos,"`, 34 chars) and `signatureName` lack `textAlign: "center"` when wrapping onto 2 lines at 200% font scale on 320dp. |
| **Primary CTA (`AppButton` — `"Let's Begin"`)** | **Pass (host) / needs native validation** | Full width (`width: "100%"`), `minHeight: 44`, `textAlign: "center"`, `accessibilityRole="button"`, short labels (`en` 11c, `fil` 13c, `es` 10c). Note: below all 5 cards — requires scrolling to reach unless a top-right `"X"` close button is added (`Q-DM03`). |
| **Secondary action row (`Send Feedback` + `Support via Pro`)** | **Host-confirmed failure / needs native verification after fix** (`DM-F06`) | Horizontal `flex: 1` row with **no `flexWrap`** and `numberOfLines={1}` truncates essential localized CTA labels across 320/360/390dp and 100–200% font scale. Hardcoded `#D97706` / `#D9770610` amber styling needs light/dark contrast verification. When `isPro === true`, `"Support via Pro"` hides cleanly and `"Send Feedback"` takes full width (240dp+ inner). |
| **Safe area, scroll containment & backdrop dismiss** | **Source risk / needs native validation** (`DM-F06`) | Zero `useSafeAreaInsets()` usage and no `maxHeight` bound on `ScrollView`; `ScrollView` covers `backdrop` horizontally/vertically, risking swallowed backdrop taps and status-bar/cutout/gesture-bar overlap on Android SDK 57 edge-to-edge and landscape. |
| **Keyboard & close ergonomics** | **Host-confirmed failure** (`DM-F06`) | No `Keyboard.dismiss()` on close (`AGENTS.md` §19.8); if triggered while a keyboard was open (e.g., from Global Search or a form before active-modal gating), dismissing leaves keyboard state unmanaged. |
| **Financial values / privacy masks** | **N/A (verified)** | Developer Message displays zero monetary amounts, account names, or private user ledger data; Stealth/Privacy Mode has no sensitive fields to mask here. |
| **Settings entry row (`settings-screen.tsx:1542–1567`)** | **Covered in Settings audit** | `settingCopy` + `ChevronRight` + localized `settings.developerMessageAccessibility` label; re-verify at 320dp / 200% alongside Settings device QA. |

### Pending native physical-device matrix (deferred to post-remediation QA)

1. **Viewport widths & orientation:** 320dp, 360dp, 390dp portrait, landscape (with display cutout/gesture bar), and tablet (≥768dp) — record actual content width, safe-area insets, and whole-modal screenshots.
2. **System text & display scale:** 100%, ~130%, 150%, and 200% font scale across **English, Filipino, and Spanish** for both `isPro = false` (2 secondary buttons) and `isPro = true` (1 secondary button), on both **Light** and **Dark** themes.
3. **Interactive & accessibility checks:** TalkBack/VoiceOver traversal order (verify top-right close button, headers announced as headings, decorative icons skipped, focus stays inside modal), backdrop tap dismissal, hardware Back button dismissal, **Support via Pro** handoff to `ProPaywallModal` (verify zero freeze/drop), and **Send Feedback** handoff to Gmail/browser + return with App Lock enabled.
4. **Release-build performance:** Measure cold start, transaction-save frame timing (with 1k–5k seeded rows), and scroll smoothness on a release APK against the 60–120fps (8.3–16.6ms) budget.

---

## 7. Product policy questions for review before remediation

| ID | Question | Recommended default |
| --- | --- | --- |
| **Q-DM01** | If a user manually opens and reads Developer Message from **Settings** (or Global Search deep link) before logging 3 transactions, should closing it also mark `prompt.developerMessageSeen = "true"` so the automatic 3-transaction gate does not interrupt them later? | **Yes** — once read from Settings, suppress the automatic popup (`DM-F07`). |
| **Q-DM02** | Should the 3-transaction milestone use the same linked-transfer-fee-aware activity definition as In-App Review (bounded at threshold 3) instead of `getTransactionCount()` (which counts 1 transfer + fee as 2)? | **Settled & implemented (`DM-F04`)** — unified on bounded `hasReviewMilestoneActivityThreshold`. |
| **Q-DM03** | Should `DeveloperMessageModal` include a visible 44×44 top-right close `"X"` button above the fold in addition to `"Let's Begin"`, backdrop tap, and hardware Back? | **Settled & implemented (`DM-F06`)** — visible 44×44 top-right close `"X"` with `hitSlop: 12` added above the fold. |
| **Q-DM04** | When tapping **"Support via Pro"** inside `DeveloperMessageModal`, should we hand off to `ProPaywallModal` after dismissing `DeveloperMessageModal` (short timer / `onDismiss` handoff), and should `DeveloperMessageGate` defer auto-showing while any active modal is open (or during `/data-import`)? | **Yes** — prevents same-tick dual-`<Modal>` failures and mid-flow interruptions (`DM-F01`, `DM-F02`). |
| **Q-DM05** | After **Reset All Data** (which wipes `settings`, including `prompt.developerMessageSeen`), is re-showing Developer Message after 3 transactions in the fresh workspace intended, and is showing once after restoring an older backup that lacks `prompt.developerMessageSeen` acceptable? | **Yes** — consistent with existing reset/restore settings behavior. |

---

## Appendix A — Executed host & migrated-SQLite validation record

### Commands executed

```powershell
# Translation catalog parity & TypeScript compile check
npm run validate:translations
npx tsc --noEmit

# Related existing consumer baseline tests (14/14 passed)
node --test src/modules/settings/__tests__/settings-deeplink-cleanup.test.cjs `
  src/modules/walkthrough/__tests__/settings-walkthrough.test.cjs `
  src/utils/__tests__/sup-f03-send-feedback-fallback.test.cjs `
  src/modules/transactions/__tests__/sup-f07-review-milestone-activity.test.cjs

# Disposable host + 56-migration SQLite audit probe (stored outside repo in scratch/)
node "<scratch>/developer-message-audit-probe.cjs"
```

### Summary of executed probe output (`Node v24.19.0`, 56 Drizzle migrations, `globalThis.__DEV__ = false`)

```json
{
  "probeA": {
    "migrationCount": 56,
    "twoUserActionsFixture": {
      "rowsInTable": 4,
      "expectedActivityUnits": 2,
      "getTransactionCountResult": 3,
      "triggersThreshold3Prematurely": true,
      "getReviewMilestoneActivityUnitCountResult": 2
    },
    "fullLedgerFixture": {
      "expectedBalances": { "acc_bank": 80000, "acc_cash": 81000, "combined": 161000 },
      "actualBalances": { "acc_bank": 80000, "acc_cash": 81000 },
      "getTransactionCountResult": 5,
      "getReviewMilestoneActivityUnitCountResult": 4,
      "explainQueryPlan": [
        "USE TEMP B-TREE FOR count(DISTINCT)",
        "SCAN transactions USING INDEX transactions_active_feed_index"
      ]
    }
  },
  "probeB": {
    "mountSqlCount": 4,
    "settingsAfterMountSideEffect": ["__subscription_payment_sign_repair_v1", "whats_new.last_seen_app_fingerprint=1.8.0+22"],
    "sqlQueriesOnVisibleRerender": 2,
    "timersRescheduledWhileAlreadyVisible": 1,
    "activeModalCountWhileDevModalOpen": 0,
    "sameTickModalCloseAndPaywallOpen": true,
    "sqlQueriesOnCloseBeforeDeferredFlush": 2,
    "timersScheduledOnCloseBeforeDeferredFlush": 1,
    "reopenedOnTopOfPaywallWhenDeferredWriteFails": true,
    "persistedDismissedValueAfterSuccess": "true",
    "sqlOnUnrelatedPrefAfterDismissedCount": 3,
    "opensOverExistingActiveModal": { "otherActiveModals": 1, "timersScheduled": 1, "visibleOverOtherModal": true },
    "sampleModeSuppressed": true,
    "appLockSuppressed": true
  },
  "probeC": {
    "closedStateReturnsNull": false,
    "closedStateHooksExecuted": ["useWindowDimensions", "useAppTheme", "useThemeStyles", "useLocalization"],
    "closedStateElementsAllocated": 53,
    "widthBudgets": {
      "320dp": { "cardW": 288, "innerW": 240, "eachButtonW": 116, "textAvailW": 80 },
      "360dp": { "cardW": 328, "innerW": 280, "eachButtonW": 136, "textAvailW": 100 },
      "390dp": { "cardW": 358, "innerW": 310, "eachButtonW": 151, "textAvailW": 115 }
    },
    "feedbackDoubleTapOpenUrlCount": 2,
    "lockedBeforeFeedback": false,
    "lockedAfterReturningFromFeedback": true,
    "keyboardDismissCallsOnClose": 0,
    "ledgerUnchangedAfterAllProbes": true
  }
}
```
