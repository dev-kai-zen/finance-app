# App Updates audit — v1.8.0

**Date:** December 5, 2026 (Asia/Manila)

**Reviewed commit:** `2b0e92f9e49e4ce015558f430f01eced26d9d347` (clean Git working tree at intake).

**Stage:** **Ready for feature code sign-off** (December 5, 2026). All seven findings (`UPD-F01`–`UPD-F07`) and layout/landscape polish are remediated with durable host regressions (**33/33** App Updates + **51/51** Security tests, `validate:translations`, and `npx tsc --noEmit` passing); product policies (`Q-UPD01`–`Q-UPD06`) and accepted limitations are settled in §7. **Post-sign-off QA** (Google Play Internal App Sharing / Internal Testing delivery, physical-device §6 layout/TalkBack/keyboard matrix, and release-build 60–120fps profiling) is explicitly deferred to global release QA — not blocking code sign-off and not claiming native hardware certification.

**Result:** **READY FOR FEATURE CODE SIGN-OFF (§6 native matrix, live Play delivery & 60–120fps profiling deferred to global release QA).** Remediation landed on the working tree after intake commit `2b0e92f9e49e4ce015558f430f01eced26d9d347`. Release notes were skipped per user instruction; no release APK was rebuilt and no Git commit was created.

This report follows [AUDIT_CHECKLIST.md](../AUDIT_CHECKLIST.md) and [AGENTS.md](../../AGENTS.md) Sections 16–21, including unified text-layout auditing (no separate layout review file), the 60–120fps runtime performance assessment, and the four-question pre-change investigation gate. The [Expo SDK 57 reference](https://docs.expo.dev/versions/v57.0.0/) (`expo-application` `nativeApplicationVersion` vs `nativeBuildVersion`) was consulted. Installed declarations are Expo `~57.0.25`, React Native `0.86.3`, `sp-react-native-in-app-updates` `^2.0.0` (Play Core `com.google.android.play:app-update:2.1.0`), and application `1.8.0` (`android.versionCode: 22`). Host probes ran on Node `v24.19.0` against real migrated SQLite (56 migrations), the real `sp-react-native-in-app-updates` Android JS layer, real `appLockLifecycle`, and mocked React/native bindings. Per user instruction, no release APK was rebuilt; host checks do not certify Play Store Internal App Sharing delivery, native layout geometry, TalkBack/VoiceOver, or device frame rate.

---

## 1. Existing audit coverage and priority

Checked all **30 existing Markdown documents under `audits/`** (29 files in `audits/v1.8.0/` plus `audits/AUDIT_CHECKLIST.md`) for scope, status, open findings, and queue order. Recorded dispositions below reflect each report's latest explicit status and are not a fresh recertification of those modules.

| Existing document | Recorded disposition and relevance to App Updates |
| --- | --- |
| [Checklist](../AUDIT_CHECKLIST.md) | Governs audit stages, financial/lifecycle checks, localization, performance, and unified layout review. |
| [Accounts](accounts-audit-v1.8.0.md) | Stage 5 sign-off recorded (layout safeguards applied); unrelated ledger domain, verified isolated here. |
| [Budgets](budgets-audit-v1.8.0.md) | Stage 5 sign-off recorded (`BUD-F01`–`F14` fixed); no direct App Updates coupling. |
| [Calendar](calendar-audit-v1.8.0.md) | Sign-off recorded (`CAL-F01`–`F12` fixed); no direct App Updates coupling. |
| [Categories](categories-audit-v1.8.0.md) | Functional sign-off recorded (native/perf follow-up pending); no direct App Updates coupling. |
| [Chat with Kai](chat-with-kai-audit-v1.8.0.md) | Feature code sign-off complete (`KAI-F01`–`F09` fixed; device QA deferred). |
| [Credit Cards](credit-cards-audit-v1.8.0.md) | Stage 5 sign-off recorded; no direct App Updates coupling. |
| [Currencies](currencies-audit-v1.8.0.md) | Feature code sign-off complete (`CUR-F01`–`F10` fixed; native/FPS deferred). |
| [Dashboard](dashboard-audit-v1.8.0.md) | Stage 5 sign-off recorded; root banner placement affects top-of-screen layout on Dashboard and all routes. |
| [Data Import](data-import-audit-v1.8.0.md) | Code sign-off recorded (`IMP-F01`–`F08` fixed); returning from Android document picker triggers `AppState "active"` (`UPD-F01`). |
| [Global Search / Quick Entry](global-search-quick-entry-audit-v1.8.0.md) | Code sign-off recorded (`GSQE-F01`–`F09` fixed); modal/overlay interaction with root update checks. |
| [Goals](goals-audit-v1.8.0.md) | Code sign-off recorded (`GOAL-F01`–`F12` fixed); no direct App Updates coupling. |
| [Google Drive Backup](google-drive-backup-audit-v1.8.0.md) | Stage 5 sign-off recorded; Google Sign-In/restore triggers `AppState "active"` and `<DatabaseProvider>` remount (`UPD-F01`, `UPD-F06`). |
| [Hex Colors](hex-colors-audit-v1.8.0.md) | Code sign-off complete (`HEX-F01`–`F09` fixed); explicitly names **App Updates** next in the uncovered queue. |
| [Labels](labels-audit-v1.8.0.md) | Code sign-off complete (`LAB-F01`–`F09` fixed); places App Updates directly after Hex Colors. |
| [Local Backup](local-backup-audit-v1.8.0.md) | Code sign-off recorded (`LB-F01`–`F09` fixed); picker/share intents trigger `AppState "active"` and restore remounts `<InAppUpdateProcessor />` (`UPD-F01`, `UPD-F06`). |
| [Localization](localization-audit-v1.8.0.md) | Feature code sign-off complete (`LOC-F01`–`F08` fixed); owns `en`/`fil`/`es` catalog parity (`appUpdates.*` lives in `app-info.ts`). |
| [Localization refactor](localization-refactor-v1.8.0.md) | Supporting catalog-split plan and historical baseline; not a standalone feature audit. |
| [Notes](notes-audit-v1.8.0.md) | Feature code sign-off complete (`NOTE-F01`–`F10` fixed); image picker returns trigger `AppState "active"`. |
| [Notifications / Reminders / Widgets](notifications-reminders-widgets-audit-v1.8.0.md) | Code sign-off recorded (`NW-F01`–`F11` fixed); sibling root background processors in `_layout.tsx`. |
| [Onboarding](onboarding-audit-v1.8.0.md) | Feature code sign-off complete (`ONB-F01`–`F08` fixed); `useWorkspace()` gates `InAppUpdateProcessor` (`state.status === "completed"`). |
| [Pro / Ads](pro-ads-audit-v1.8.0.md) | Feature code sign-off complete (`PRO-F01`–`F09` fixed); Play billing sheet returns trigger `AppState "active"`. |
| [Reports](reports-audit-v1.8.0.md) | Feature sign-off recorded (`REP-F01`–`F14` fixed); no direct App Updates coupling. |
| [Scheduled Transactions](scheduled-transactions-audit-v1.8.0.md) | Feature sign-off recorded (`ST-F01`–`F08` fixed); sibling root processor in `_layout.tsx`. |
| [Security](security-audit-v1.8.0.md) | Feature code sign-off complete (`SEC-F01`–`F10` fixed); `SEC-F10` added App Lock gating and `withLockSuspended` to `app-updates` (see `UPD-F02` for remaining timing defect). |
| [Settings](settings-audit-v1.8.0.md) | Code sign-off recorded (`SET-F01`–`F10` fixed); displays version summary (`v1.8.0`) with no manual "Check for updates" trigger (`Q-UPD04`). |
| [Subscriptions](subscriptions-audit-v1.8.0.md) | Stage 5 sign-off recorded (`SUB-F01`–`F09` fixed); no direct App Updates coupling. |
| [Support Development](support-development-audit-v1.8.0.md) | Feature code sign-off complete (`SUP-F01`–`F08` fixed); external store/feedback intents trigger `AppState "active"`. |
| [Historical text-layout review](text-layout-review-v1.8.0.md) | Historical cross-feature layout review; all new App Updates layout findings are unified inside this report. |
| [Transactions](transactions-audit-v1.8.0.md) | Stage 5 sign-off recorded; receipt camera/picker returns trigger `AppState "active"`; financial isolation verified here. |

**Selected priority feature: App Updates (`src/modules/app-updates/`).** It is the #1 uncovered feature in the Hex Colors queue, runs globally in the root layout (`src/app/_layout.tsx`), invokes native Google Play Store Activities, interacts directly with `AppLockGate` / `appLockLifecycle`, and renders a root-level banner across every screen.

**Remaining fresh-feature queue after this report:** **Monitor → Developer Message → Version History → Walkthrough** (4 remaining in the documented queue; Gestures has shared coverage across Settings/Search/Security rather than a standalone sign-off).

---

## 2. Contracts, entry points, ownership, and architecture trace

App Updates owns automatic Android Google Play In-App Update checks, launching Play's Flexible/Immediate update sheet, listening to native install-state events, and rendering the "Update ready to install" restart banner. It owns **zero SQLite tables**, **zero Expo Router routes**, **zero Settings UI controls**, **zero exports/backups**, and **zero financial calculations**.

### Layer trace & entry points

```text
Root Layout (src/app/_layout.tsx)
  └─ SafeAreaProvider → KeyboardProvider → DatabaseProvider → LocalizationProvider
       → CurrencyPreferencesProvider → WorkspaceProvider → HexColorsProvider
       → AppLockGate → OnboardingGate → DeveloperMessageGate → VersionHistoryGate
       ├─ <InAppUpdateProcessor />                         ← OUTSIDE RouteAwareSafeAreaBoundary!
       │    ├─ useWorkspace()       (@/modules/onboarding)
       │    ├─ useAppLock()         (@/modules/security)
       │    ├─ useInAppUpdate()     (hooks/use-in-app-update.ts)
       │    │    └─ services/in-app-update.service.ts
       │    │         ├─ expo-application (nativeApplicationVersion)
       │    │         ├─ appLockLifecycle (@/modules/security)
       │    │         └─ sp-react-native-in-app-updates v2.0.0
       │    │              ├─ InAppUpdates.android.ts (semver.coerce comparison)
       │    │              └─ SpReactNativeInAppUpdatesModule.java (Play Core app-update:2.1.0)
       │    └─ <InAppUpdateBanner /> (components/in-app-update-banner.tsx)
       └─ <RouteAwareSafeAreaBoundary> → <ExperienceAppShell banner={<SampleWorkspaceBanner />}>
```

| Entry / Action | Current path and observed contract |
| --- | --- |
| Mount & status listener | `_layout.tsx:68` mounts `<InAppUpdateProcessor />` unconditionally inside `VersionHistoryGate`. On Android, `useInAppUpdate()` immediately runs `addUpdateStatusListener()` on mount — constructing the singleton `SpInAppUpdates` (`NativeEventEmitter` + `setStatusUpdateSubscription(true)`) even while App Lock is locked and onboarding is pending ([processor:9](../../src/modules/app-updates/components/in-app-update-processor.tsx#L9), [hook:20](../../src/modules/app-updates/hooks/use-in-app-update.ts#L20)). |
| Initial startup check | When `isReady && !isLocked && state.status === "completed"` and `!hasCheckedRef.current`, schedules a 1500ms `setTimeout` → verifies `!appLockLifecycle.getIsLocked()` → sets `hasCheckedRef.current = true` → calls `checkAndUpdate()`. Cleanup cancels the timer on lock/unmount ([processor:21](../../src/modules/app-updates/components/in-app-update-processor.tsx#L21)). |
| Foreground resume check | When `isReady && !isLocked && state.status === "completed"`, registers `AppState.addEventListener("change", ...)` and calls `void checkAndUpdate()` **synchronously on every `"active"` transition** with no stagger, no cooldown, no session decline tracking, and no in-flight or already-downloaded guard ([processor:35](../../src/modules/app-updates/components/in-app-update-processor.tsx#L35)). |
| Play Store availability check | `checkAppUpdate()` passes `{ curVersion: Application.nativeApplicationVersion }` (`"1.8.0"`) to `instance.checkNeedsUpdate(...)`, which compares Play's integer `availableVersionCode` (e.g. `"23"`) against `"1.8.0"` via `semver.coerce`. Returns `isImmediate = Boolean(isImmediateUpdateAllowed) && (updatePriority ?? 0) >= 4` and `isFlexible = isFlexibleUpdateAllowed !== false`. Non-Android or errors silently return `{ shouldUpdate: false }` ([service:38](../../src/modules/app-updates/services/in-app-update.service.ts#L38)). |
| Start Play update flow | `startAppUpdate({ immediate })` checks `Platform.OS === "android"` and `!appLockLifecycle.getIsLocked()`, then wraps `instance.startUpdate({ updateType })` in `appLockLifecycle.withLockSuspended(...)`. Native `startUpdateFlowForResult` resolves `"Done"` immediately on Activity launch (not on `onActivityResult`). All errors are caught and swallowed ([service:89](../../src/modules/app-updates/services/in-app-update.service.ts#L89)). |
| Banner display & actions | When `status === "downloaded" && !isPromptDismissed && isReady && !isLocked`, `<InAppUpdateBanner />` renders directly above `<RouteAwareSafeAreaBoundary>` with **no top safe-area inset**. **Restart** calls `completeFlexibleUpdate()` → `instance.installUpdate()` → native `appUpdateManager.completeUpdate()` with no double-tap guard or failure feedback. **Later** and **X** both call `dismissDownloadedPrompt()` ([banner:14](../../src/modules/app-updates/components/in-app-update-banner.tsx#L14), [service:135](../../src/modules/app-updates/services/in-app-update.service.ts#L135)). |
| Unused public exports | `checkAndPromptUpdate` is exported from [index.ts](../../src/modules/app-updates/index.ts#L7) with zero in-app callers; it omits the pre-check lock guard (relying on `startAppUpdate`) and ignores `isFlexible`. `progress` and `isDownloading` are returned by `useInAppUpdate()` with no UI consumer. |
| Database, offline & backup boundaries | **0 SQLite reads/writes.** Offline builds or non-Play installs fail `getAppUpdateInfo()` gracefully and never block local UI. However, `<DatabaseProvider>` wraps `<InAppUpdateProcessor />`, so any Local Backup / Google Drive restore or workspace reset that replaces the DB remounts the processor, wiping in-memory `"downloaded"` banner state and re-triggering a startup check. |
| Native Android autolinking | Verified in [PackageList.java](../../android/app/build/generated/autolinking/src/main/java/com/facebook/react/PackageList.java#L74-L99): both `SpReactNativeInAppUpdatesPackage` and its transitive dependency `RNDeviceInfo` are autolinked; `sp-react-native-in-app-updates` declares Play Core `com.google.android.play:app-update:2.1.0` ([library build.gradle](../../node_modules/sp-react-native-in-app-updates/android/build.gradle#L21)). |

**Architecture evaluation:** Module boundaries are clean — `_layout.tsx` imports `InAppUpdateProcessor` only via `@/modules/app-updates`, and `app-updates` imports `useWorkspace` and `useAppLock`/`appLockLifecycle` only via public `@/modules/onboarding` and `@/modules/security` barrels. No Drizzle or SQLite imports exist anywhere in `src/modules/app-updates/`. Minor hygiene gaps: `completeFlexibleUpdate()` calls `console.error` unconditionally in production while every other catch in `in-app-update.service.ts` gates logging behind `if (__DEV__)`.

---

## 3. Executed fixtures and host evidence

Appendix A executes the **actual** `in-app-update.service.ts`, `use-in-app-update.ts`, `in-app-update-processor.tsx`, `in-app-update-banner.tsx`, real `sp-react-native-in-app-updates/lib/commonjs/InAppUpdates.android.js` (with mocked `NativeSpInAppUpdates` TurboModule bridge), and real `app-lock-lifecycle.service.ts` alongside an independent 56-migration SQLite ledger fixture (Cash opening PHP 1,000, Bank PHP 500, expense 100, income 200, transfer 300 to Bank, fee 10, refund 20 → expected Cash **PHP 810**, Bank **PHP 800**, combined **PHP 1,610**). `globalThis.__DEV__ = false` was set to match React Native release runtime behavior (note: in Node without `__DEV__`, hitting a `catch` block throws `ReferenceError: __DEV__ is not defined`).

| Probe | Executed observation | Classification |
| --- | --- | --- |
| **A: SQLite & ledger isolation** | 56 migrations applied; **0 SQLite statements** executed across all App Updates flows; 2 account rows and 6 transaction rows remained field-for-field identical (`Cash=81000`, `Bank=80000`). | Executed pass |
| **B: `AppState "active"` loop, concurrency, wipe & remount** | 3 `"active"` transitions → **3 `checkNeedsUpdate` + 3 `startUpdate` calls** synchronously on frame 1; 2 overlapping `"active"` events while check in flight → **2 concurrent `checkNeedsUpdate` calls**; `DOWNLOADED` (`visible: true`) followed by `"active"` returning `DEVELOPER_TRIGGERED (3)` → `visible` wiped to **`false`**; unmount + remount (DB replacement) → `visible` wiped from `true` to **`false`**. | **Executed failure** (`UPD-F01`, `UPD-F06`) |
| **C: `withLockSuspended` & real `appLockLifecycle`** | With `isPasswordSet: true, autoLockTimeoutMs: 0`: `startAppUpdate()` resolves `"Done"` immediately (`suspensionCount` drops to `0`, only 2.5s grace left). Next `"background"` event locks immediately (`lockedOnBackgroundAfterStart: true`). Transparent `"inactive"` overlay lasting 3.0s (> 2.5s grace) → `"active"` also locks (`lockedAfter3sInactiveDialog: true`). | **Executed failure** (`UPD-F02`) |
| **D: Android `versionCode` vs `versionName` semver** | Real `InAppUpdates.android.ts` with `nativeApplicationVersion = "1.8.0"`: `versionCode: 23` → `{ shouldUpdate: true, storeVersion: "23" }` (passes only because `23.0.0 > 1.8.0`); `versionCode: 1` → **`shouldUpdate: false`** despite Play `UPDATE_AVAILABLE`; with `nativeApplicationVersion = "25.0.0"` and `versionCode: 23` → **`shouldUpdate: false`**. | **Executed failure** (`UPD-F03`) |
| **E: Banner hooks, layout props, double-tap & a11y** | Hidden (`visible={false}`) returns `null` after **3 hook calls** (`useAppTheme`, `useThemeStyles`, `useLocalization`). Double-tapping Restart invokes native `installUpdate()` **2×**. Across `en`/`fil`/`es`: description lengths are **85 / 101 / 93 chars** with `numberOfLines: 2`; `containerLiveRegion: null`; `closeA11yEqualsLater: true`; `closeButton` effective touch target **42×42px** (`18 + 8 + 16`); `secondaryButton` / `primaryButton` have `paddingVertical: 4` (~24px height), `minHeight: null`, no `hitSlop`; `actionsRow` has `flexWrap: null`. | **Executed failure** + source layout risk (`UPD-F04`, `UPD-F07`) |
| **F1–F3: Update-kind fallback, swallowed error & `CANCELED`** | `isImmediateUpdateAllowed: true, isFlexibleUpdateAllowed: false, updatePriority: 2` → `checkAppUpdate()` returns `{ shouldUpdate: true, isImmediate: false, isFlexible: false }`, `useInAppUpdate` calls `startUpdate(0 /* FLEXIBLE */)`, native throws `"Update type unavailable"`, `startAppUpdate` swallows it, `status` stays stuck at **`"available"`**. Both disallowed still returns `shouldUpdate: true`. `DOWNLOADING (2)` → `CANCELED (6)` leaves `status` stuck at **`"downloading"`**. | **Executed failure** (`UPD-F05`) |
| **G1: Cold locked/pending mount** | Mounting `InAppUpdateProcessor` while `isLocked: true, workspace.status: "pending"` adds 0 `AppState` listeners, but immediately executes `setStatusUpdateSubscription(true)` on native `SpInAppUpdates`. | **Executed observation** (`UPD-F07`) |
| **G2: iOS no-op** | With `Platform.OS = "ios"`: `checkAppUpdate`, `startAppUpdate`, `completeFlexibleUpdate`, and `addUpdateStatusListener` perform **0 native calls** and return `{ shouldUpdate: false }`. | Executed pass (`Q-UPD05` policy) |
| **Baseline regression suite** | `node --test src/modules/app-updates/__tests__/in-app-update-lock-gate-f10.test.cjs` (**3/3 pass**), `npx tsc --noEmit` (exit 0), `npm run validate:translations` (`en: 3779, fil: 3779, es: 3779`). | Executed pass |

---

## 4. Findings and four-question pre-change investigation gates

Priority rubric: **P1** = severe UX loop, security/App Lock misfire, or broken core flow on real devices; **P2** = correctness, error/state recovery, layout/accessibility containment, or measurable performance violation requiring remediation before feature sign-off. No financial ledger corruption was found.

### UPD-F01 · P1 [FIXED] · Unthrottled `AppState "active"` checks loop Play update prompts, fire synchronously on frame 1, race concurrently, and wipe `"downloaded"` state

1. **Actual problem:** Probe B reproduces four linked failures on the real processor and hook:
   - Every `AppState "active"` transition calls `checkAndUpdate()` synchronously on frame 1 with 0ms delay and no cooldown (3 transitions → 3 `checkNeedsUpdate` + 3 `startUpdate` calls). On Android, dismissing Google Play's Flexible update sheet or returning from **any** external Activity (Document Picker in Data Import / Local Backup, Photo Picker / Camera in Transactions / Notes, Share Sheet, Google Sign-In, Play Billing) emits `AppState "active"`, immediately re-opening the Play update prompt in a loop or interrupting an active user workflow.
   - Two rapid `"active"` transitions while Play IPC is in flight launch **2 concurrent** `checkNeedsUpdate()` calls (`concurrentInFlightChecks: 2`).
   - When an update is already `"downloaded"` (even after the user tapped "Later"), returning to the app executes `setStatus("checking")` and overwrites `status` to `"idle"` if Play returns `DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS` (`visibleWhenDownloaded: true` → `visibleAfterResumeWithDevTriggered: false`), permanently losing the Restart banner.
   - Violates `AGENTS.md` §19.9 ("Never fire `AppState` `'active'` or `NetInfo` background processors synchronously on frame 1—stagger by 1.0s–2.0s (cancelling on background/unmount)").
2. **Cause & execution path:** [in-app-update-processor.tsx:35–50](../../src/modules/app-updates/components/in-app-update-processor.tsx#L35-L50) calls `void checkAndUpdate()` directly inside `handleAppStateChange` with no `setTimeout` stagger/cleanup, no session/cooldown throttle, and no check for active/downloaded status; [use-in-app-update.ts:50–70](../../src/modules/app-updates/hooks/use-in-app-update.ts#L50-L70) has no `inFlightRef` guard and unconditionally calls `setStatus("checking")` even when `status` is `"downloading"` or `"downloaded"`.
3. **Smallest reasonable fix:**
   - In `in-app-update.service.ts`: add `addUpdateResultListener` wrapping `addIntentSelectionListener` / `removeIntentSelectionListener` (guarded for runtime presence) to observe Play consent cancellations (`IAUInstallStatus.CANCELED`).
   - In `use-in-app-update.ts`: add `inFlightRef`, `statusRef`, `isMountedRef`, and `flexibleDeclinedRef` guards so concurrent calls dedupe, `"checking"` / `"downloading"` / `"downloaded"` states are never overwritten on resume, unmounted calls abort cleanly, and declining a Flexible prompt suppresses repeat Flexible prompts for the session (while still allowing high-priority Immediate escalation).
   - In `in-app-update-processor.tsx`: stagger `AppState "active"` checks by `1500ms` (`RESUME_CHECK_DELAY_MS`, cancelled on non-`"active"`, lock, or unmount), gate resume checks behind `hasCheckedRef.current`, and enforce a 15-minute cooldown (`RESUME_CHECK_COOLDOWN_MS`).
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [in-app-update.service.ts](../../src/modules/app-updates/services/in-app-update.service.ts), [use-in-app-update.ts](../../src/modules/app-updates/hooks/use-in-app-update.ts), and [in-app-update-processor.tsx](../../src/modules/app-updates/components/in-app-update-processor.tsx).
   - Added 4 durable regressions in [in-app-update-f01.test.cjs](../../src/modules/app-updates/__tests__/in-app-update-f01.test.cjs) (frame-1 stagger + background cancel + 15-minute cooldown, Flexible decline session suppression + Immediate escalation, concurrent dedupe + `"downloading"`/`"downloaded"` preservation, and unmount cancellation) and updated [in-app-update-lock-gate-f10.test.cjs](../../src/modules/app-updates/__tests__/in-app-update-lock-gate-f10.test.cjs) to verify `SEC-F10` unlock checking and locked-banner preservation cleanly without relying on re-checking over `"downloaded"`.
   - Verified with `node --test src/modules/app-updates/__tests__/in-app-update-lock-gate-f10.test.cjs src/modules/app-updates/__tests__/in-app-update-f01.test.cjs` (**8/8 passed**) and `npx tsc --noEmit` (exit 0). Release notes intentionally skipped per user instruction.
5. **Pending manual verification:**
   - **Pending (physical Android + Play Internal App Sharing / Internal Testing build):** (a) Dismiss Play's Flexible update sheet ("No thanks") and verify it does **not** immediately re-open on return or after switching apps / returning from Document Picker or Photo Picker; (b) accept Flexible download, let it reach `"Update ready to install"`, background and resume the app (both immediately and after > 15 min) and confirm the banner remains intact and does not re-trigger Play's download sheet; (c) confirm cold-start and foreground resume animations remain smooth (no frame-1 Play IPC stall).

**Shortest reproduction (pre-fix):** Mount `InAppUpdateProcessor` unlocked with a Play Flexible update available → trigger `AppState` `"active"` 3 times → 3 Play prompts launched immediately with 0ms delay; emit `DOWNLOADED` then `"active"` with `DEVELOPER_TRIGGERED (3)` → Restart banner disappeared.

---

### UPD-F02 · P1 [FIXED] · `withLockSuspended` releases immediately on Play Activity launch, causing App Lock self-locking during authorized Play update prompts

1. **Actual problem:** Probe C executes the real `startAppUpdate()` against the real `appLockLifecycle` (with App Lock enabled and `autoLockTimeoutMs: 0`). Because native `startUpdate()` resolves `"Done"` immediately after launching Play's Activity — NOT when the user finishes interacting with the Play prompt — `withLockSuspended` calls `resumeAutoLock()` milliseconds before `MainActivity` backgrounds. When `AppState` transitions to `"background"` (full-screen Immediate or Flexible Activity), `suspensionCount === 0` clears `suspendedUntilTimestamp` and **locks the app immediately** (`lockedOnBackgroundAfterStart: true`). Even if the Play dialog only triggers `"inactive"`, spending > 2.5 seconds (`POST_SUSPENSION_GRACE_MS`) reading the Play dialog causes **App Lock to lock on return** (`lockedAfter3sInactiveDialog: true`).
2. **Cause & execution path:** [SpReactNativeInAppUpdatesModule.java:148–158](../../node_modules/sp-react-native-in-app-updates/android/src/main/java/com/sudoplz/rninappupdates/SpReactNativeInAppUpdatesModule.java#L148-L158) calls `appUpdateManager.startUpdateFlowForResult(...)` and immediately calls `resolutionPromise.resolve("Done")`; the actual Activity completion is delivered later via `onActivityResult` → `IN_APP_UPDATE_RESULT_KEY` ([line 203](../../node_modules/sp-react-native-in-app-updates/android/src/main/java/com/sudoplz/rninappupdates/SpReactNativeInAppUpdatesModule.java#L203)). [in-app-update.service.ts:103–106](../../src/modules/app-updates/services/in-app-update.service.ts#L103-L106) wraps only `await instance.startUpdate(...)` in `appLockLifecycle.withLockSuspended(...)`, so the lock suspension ends before the Play dialog is even interacted with.
3. **Smallest reasonable fix:** Keep `appLockLifecycle.withLockSuspended` active until `instance.addIntentSelectionListener(...)` receives Play's `onActivityResult` (`INSTALLED` or `CANCELED`), `startUpdate()` rejects, or a bounded 60-second safety timeout (`UPDATE_INTENT_RESULT_TIMEOUT_MS`) fires — registering the intent listener before `startUpdate()` and cleaning up the listener and timer in `finally` (with safe fallback if the runtime/mock lacks `addIntentSelectionListener`). No `node_modules` files modified (`AGENTS.md` §16.11).
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [in-app-update.service.ts](../../src/modules/app-updates/services/in-app-update.service.ts) (`UPDATE_INTENT_RESULT_TIMEOUT_MS = 60_000`, `startAppUpdate`).
   - Added 4 durable regressions against the real `appLockLifecycle` in [in-app-update-f02.test.cjs](../../src/modules/app-updates/__tests__/in-app-update-f02.test.cjs): (a) `"background"` during Play Activity stays unlocked and normal immediate auto-lock resumes after `onActivityResult`; (b) transparent `"inactive"` overlay lasting 5s (> 2.5s grace) stays unlocked on `"active"` return; (c) `startUpdate()` rejection immediately releases lock suspension and intent listener without waiting for timeout; (d) 60s safety timeout releases lock suspension and cleans up listener if `onActivityResult` never fires.
   - Updated [in-app-update-f01.test.cjs](../../src/modules/app-updates/__tests__/in-app-update-f01.test.cjs) to flush the event-loop microtask after simulating `onActivityResult` `"6"` before advancing mock timers 15 minutes.
   - Verified with `node --test src/modules/app-updates/__tests__/in-app-update-lock-gate-f10.test.cjs src/modules/app-updates/__tests__/in-app-update-f01.test.cjs src/modules/app-updates/__tests__/in-app-update-f02.test.cjs` (**12/12 passed**), security lifecycle suite (**51/51 passed**), and `npx tsc --noEmit` (exit 0). Release notes intentionally skipped per user instruction.
5. **Pending manual verification:**
   - **Pending (physical Android + Play Internal App Sharing / Internal Testing build):** Enable App Lock with **Immediate (0s)** auto-lock timeout, unlock the app, wait for Google Play's Flexible (and Immediate) update sheet to open, leave it open for > 5 seconds, then tap **No thanks** (and in a second run tap **Update**) — verify Kaizen Finance returns unlocked without a false App Lock prompt, and then press Home to confirm genuine backgrounding still locks immediately.

**Shortest reproduction (pre-fix):** Enable App Lock with Immediate auto-lock (`0ms`) → unlock → trigger `startAppUpdate({ immediate: false })` → Play Activity backgrounds `MainActivity` (or stays open > 2.5s) → App Lock self-locked.

---

### UPD-F03 · P2 [FIXED] · Android `checkAppUpdate()` compares Play's integer `versionCode` against semver `versionName` (`"1.8.0"`)

1. **Actual problem:** Probe D runs the real `sp-react-native-in-app-updates` Android `checkNeedsUpdate()` through `checkAppUpdate()`. Passing `curVersion: Application.nativeApplicationVersion` (`"1.8.0"`) causes the library to run `semver.compare(semver.coerce(String(versionCode)), semver.coerce("1.8.0"))`. For current `versionCode: 22` → store `23`, `"23.0.0" > "1.8.0"` returns `shouldUpdate: true` **only by coincidence**, while returning `"23"` (an integer build code) as `storeVersion`. Whenever Play's `availableVersionCode` is `<=` the app's major version (e.g. `versionCode: 1` vs `"1.8.0"`, or a future `"25.0.0"` vs `versionCode: 23`), `checkAppUpdate()` **falsely returns `{ shouldUpdate: false }` even when Google Play explicitly reported `UPDATE_AVAILABLE`**!
2. **Cause & execution path:** [in-app-update.service.ts:49–52](../../src/modules/app-updates/services/in-app-update.service.ts#L49-L52) passed `Application.nativeApplicationVersion` (Android `versionName`, e.g. `"1.8.0"`) as `curVersion` without a `customVersionComparator`. On Android, [InAppUpdates.android.ts:101–116](../../node_modules/sp-react-native-in-app-updates/src/InAppUpdates.android.ts#L101-L116) passes `String(inAppUpdateInfo.versionCode)` (Android `availableVersionCode` integer) into `compareVersions(newAppV, appVersion)` ([utils.ts:12–16](../../node_modules/sp-react-native-in-app-updates/src/utils.ts#L12-L16)). Per [Expo SDK 57 `expo-application`](https://docs.expo.dev/versions/v57.0.0/sdk/application/), Android's `versionCode` is exposed as `Application.nativeBuildVersion` (`"22"`), NOT `Application.nativeApplicationVersion` (`"1.8.0"`).
3. **Smallest reasonable fix:** Pass `curVersion: Application.nativeBuildVersion?.trim() || undefined` together with a strict integer `compareAndroidVersionCodes(storeVersion, localVersion)` `customVersionComparator` (failing closed to `0` if either side is missing or non-numeric, e.g., when `nativeBuildVersion` is `null` and the library falls back to `getVersion()`), and document in [app-updates.types.ts](../../src/modules/app-updates/types/app-updates.types.ts) that `storeVersion` on Android represents Play's numeric `availableVersionCode` string.
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [in-app-update.service.ts](../../src/modules/app-updates/services/in-app-update.service.ts) (`compareAndroidVersionCodes`, `checkAppUpdate`) and documented in [app-updates.types.ts](../../src/modules/app-updates/types/app-updates.types.ts).
   - Added 4 durable regressions against the real `sp-react-native-in-app-updates` Android implementation in [in-app-update-f03.test.cjs](../../src/modules/app-updates/__tests__/in-app-update-f03.test.cjs): numeric comparator unit tests (`"23"` vs `"22"`, `"100"` vs `"99"`, non-numeric rejection), real library `23 > 22` / `22 === 22` / `21 < 22`, high-semver-major cases (`versionCode 2 > 1` on `"2.5.0"` and `23 > 22` on `"25.0.0"`), and `nativeBuildVersion: null` safe fail-closed behavior.
   - Verified with `node --test src/modules/app-updates/__tests__/in-app-update-lock-gate-f10.test.cjs src/modules/app-updates/__tests__/in-app-update-f01.test.cjs src/modules/app-updates/__tests__/in-app-update-f02.test.cjs src/modules/app-updates/__tests__/in-app-update-f03.test.cjs` (**16/16 passed**) and `npx tsc --noEmit` (exit 0). Release notes intentionally skipped per user instruction.
5. **Pending manual verification:**
   - **Pending (physical Android + Play Internal App Sharing / Internal Testing build):** Install a signed build with lower `android.versionCode` (e.g. `22`), publish a higher `versionCode` (e.g. `23`) on Internal App Sharing / Internal Testing, open the app, and confirm Play's update prompt triggers cleanly; reinstall matching `versionCode` (`23`) and confirm no prompt appears.

**Shortest reproduction (pre-fix):** Call `checkAppUpdate()` with `nativeApplicationVersion = "1.8.0"` and Play returning `{ updateAvailability: AVAILABLE, versionCode: 1 }` (or `"25.0.0"` with `versionCode: 23`) → returned `{ shouldUpdate: false }`.

---

### UPD-F04 · P2 [FIXED] · `InAppUpdateBanner` violates safe-area placement, truncates localized copy, lacks action wrap, fails ≥ 44×44 touch targets, lacks double-tap guard, and has TalkBack gaps

1. **Actual problem:** Confirmed by source inspection and Probe E:
   - **Status-bar / cutout collision & double inset:** `<InAppUpdateProcessor />` rendered `<InAppUpdateBanner />` in [\_layout.tsx:68](../../src/app/_layout.tsx#L68) **outside and above** `<RouteAwareSafeAreaBoundary>` with **no `useSafeAreaInsets()`** (`marginVertical: 8`). On Android devices with status bars / camera cutouts, the banner rendered at `y = 8dp` directly underneath system status bar icons, and pushed `<RouteAwareSafeAreaBoundary edges={["top"]}>` down beneath it (creating an extra top safe-area gap below the banner) while also intruding above full-screen modal routes (`/local-backup`, `/data-import`, etc.).
   - **Silent truncation of essential guidance:** [in-app-update-banner.tsx:34](../../src/modules/app-updates/components/in-app-update-banner.tsx#L34) capped description at `numberOfLines={2}`. In `en` (85 chars), `es` (93 chars), and `fil` (101 chars: *"Matagumpay na na-download ang bagong bersyon ng Kaizen. I-restart ngayon upang makumpleto ang update."*), inside a ~178–218dp text column on 320–360dp portrait widths (especially at 130%–200% font scale), the instruction to restart was silently cut off with no detail view.
   - **Non-wrapping action row:** `actionsRow` ([line 121](../../src/modules/app-updates/components/in-app-update-banner.tsx#L121)) used `flexDirection: "row"` with no `flexWrap: "wrap"`, and buttons lacked `flexShrink: 1`. At 200% font scale on 320dp width (256dp inner width), `"Más tarde"` + `"Reiniciar"` + icon + paddings risked horizontal overflow/clipping.
   - **Undersized touch targets (`AGENTS.md` §19.8):**
     - `closeButton`: 18px icon + 4px×2 padding = 26px + `hitSlop={8}` = **42×42px** (< 44×44px).
     - `secondaryButton` ("Later") and `primaryButton` ("Restart"): `paddingVertical: 4` (~24px height), `minHeight: undefined`, no `hitSlop` — nearly half the required 44px height.
   - **Accessibility & double-tap gaps:** Container had `accessibilityRole="alert"` without `accessibilityLiveRegion="polite"`; close `"X"` button reused `accessibilityLabel={t("appUpdates.later")}` (duplicating the visible `"Later"` button instead of a distinct close/dismiss label); `onDismiss`/`onRestart` did not call `Keyboard.dismiss()`; rapid double-taps on Restart invoked `completeFlexibleUpdate()` twice (`doubleTapInstallCalls: 2`) with no pending/disabled state.
2. **Cause & execution path:** Placement in [\_layout.tsx:68–75](../../src/app/_layout.tsx#L68-L75); styles and JSX in [in-app-update-banner.tsx:26–157](../../src/modules/app-updates/components/in-app-update-banner.tsx#L26-L157).
3. **Smallest reasonable fix:**
   - Move `<InAppUpdateProcessor />` inside `<RouteAwareSafeAreaBoundary>` in [\_layout.tsx](../../src/app/_layout.tsx) (keeping the processor permanently mounted across route changes while eliminating the status-bar collision and double safe-area gap on normal routes) and expose a lightweight primitive boolean context `useIsTopSafeAreaApplied()` from [route-aware-safe-area-boundary.tsx](../../src/components/route-aware-safe-area-boundary.tsx) so `InAppUpdateBanner` adds `useSafeAreaInsets().top` only when rendered on full-screen modal routes (`edges={[]}`) or standalone.
   - Gate `InAppUpdateBanner` behind an outer `if (!props.visible) return null;` wrapper so hidden renders execute 0 hooks.
   - Remove `numberOfLines={2}` from description and add `flexShrink: 1` on title/description/button labels; add `flexWrap: "wrap"` to `actionsRow` and `flexShrink: 1` / `maxWidth: "100%"` + `minHeight: 44` on both action buttons; set `minHeight: 44, minWidth: 44` + `hitSlop: 12` on `closeButton`.
   - Add `accessibilityLiveRegion="polite"`, switch the close button label to localized `common.close` (`"Close"` / `"Isara"` / `"Cerrar"`), call `Keyboard.dismiss()` on both dismiss and restart, and add a synchronous `isRestartingRef` + disabled state double-tap guard on Restart (resetting on throw).
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [route-aware-safe-area-boundary.tsx](../../src/components/route-aware-safe-area-boundary.tsx), [\_layout.tsx](../../src/app/_layout.tsx), and [in-app-update-banner.tsx](../../src/modules/app-updates/components/in-app-update-banner.tsx).
   - Added 5 durable regressions in [in-app-update-f04.test.cjs](../../src/modules/app-updates/__tests__/in-app-update-f04.test.cjs): `_layout.tsx` safe-area placement contract, 0-hook hidden guard, conditional `insets.top` application (no double gap on normal routes, status-bar clearance on `edges=[]` modal routes), full `en`/`fil`/`es` non-truncation/wrap/≥ 44×44 touch-target/TalkBack assertions, and `Keyboard.dismiss()` + Restart single-invoke/error-recovery guard.
   - Verified with `node --test src/modules/app-updates/__tests__/in-app-update-lock-gate-f10.test.cjs src/modules/app-updates/__tests__/in-app-update-f01.test.cjs src/modules/app-updates/__tests__/in-app-update-f02.test.cjs src/modules/app-updates/__tests__/in-app-update-f03.test.cjs src/modules/app-updates/__tests__/in-app-update-f04.test.cjs` (**21/21 passed**), `npm run validate:translations` (`en: 3779, fil: 3779, es: 3779`), and `npx tsc --noEmit` (exit 0). Release notes intentionally skipped per user instruction.
5. **Pending manual verification:**
   - **Pending (physical Android device visual & TalkBack matrix):** With `InAppUpdateBanner` visible on a device with status bar/cutout, inspect at 320–390dp portrait and 130%–200% font scale in English, Filipino, and Spanish: (a) banner sits cleanly below status bar with no double top gap on Dashboard/Settings and no status-bar overlap on full-screen modals (`/local-backup`, `/data-import`); (b) full Filipino/Spanish description wraps without clipping and `"Más tarde"` + `"Reiniciar"` wrap cleanly inside the card; (c) TalkBack announces the banner dynamically and speaks distinct `"Close"`/`"Isara"`/`"Cerrar"` vs `"Later"`/`"Mamaya"`/`"Más tarde"` labels; (d) tapping Close/Later/Restart with an open keyboard dismisses the keyboard cleanly on first tap.

**Shortest reproduction (pre-fix):** Emit `IAUInstallStatus.DOWNLOADED (11)` on an Android phone with status bar/cutout in Filipino at 150% font scale → banner overlapped status bar, Filipino description clipped at 2 lines, and all 3 buttons were under 44px touch height.

---

### UPD-F05 · P2 [FIXED] · Update-type mismatch, swallowed `startAppUpdate()` errors, and ignored `CANCELED` status leave `useInAppUpdate` stuck in stale states

1. **Actual problem:** Probe F1–F3 reproduces three state-machine failures:
   - When Play allows **only Immediate** (`isImmediateUpdateAllowed: true, isFlexibleUpdateAllowed: false`) with `updatePriority < 4`, `checkAppUpdate()` returned `{ shouldUpdate: true, isImmediate: false, isFlexible: false }`. Both `useInAppUpdate` and `checkAndPromptUpdate` ignored `isFlexible` and called `startAppUpdate({ immediate: false })` → native rejected `"Update type unavailable"`.
   - When Play allows **neither** update type (`isImmediateUpdateAllowed: false, isFlexibleUpdateAllowed: false`, e.g., low storage/battery), `checkAppUpdate()` still returned `shouldUpdate: true` and fired a guaranteed-failing `startUpdate()`.
   - Because `startAppUpdate()` caught and swallowed all exceptions and returned `Promise<void>`, `useInAppUpdate`'s `catch { setStatus("failed"); }` block was unreachable in RN runtime — leaving `status` stuck at **`"available"`** instead of `"failed"`/`"idle"`.
   - When Google Play emitted `IAUInstallStatus.CANCELED (6)` during a download, `useInAppUpdate`'s `switch` fell into `default: break`, leaving `status` stuck at **`"downloading"`** (`isDownloading: true`) indefinitely.
2. **Cause & execution path:** [in-app-update.service.ts:93–104](../../src/modules/app-updates/services/in-app-update.service.ts#L93-L104) computed `isFlexible` without gating `shouldUpdate`; `startAppUpdate()` returned `Promise<void>` on failure; [use-in-app-update.ts:47–63](../../src/modules/app-updates/hooks/use-in-app-update.ts#L47-L63) handled only `DOWNLOADING`, `DOWNLOADED`, `FAILED`, `INSTALLED` (omitting `PENDING`, `INSTALLING`, and `CANCELED`).
3. **Smallest reasonable fix:**
   - In [in-app-update.service.ts](../../src/modules/app-updates/services/in-app-update.service.ts): return `shouldUpdate: false` from `checkAppUpdate()` when `!isImmediate && !isFlexible` (skipping guaranteed-failing calls when neither mode is allowed or when only Immediate is allowed for priority < 4 per `Q-UPD02` default); return `Promise<boolean>` from `startAppUpdate()` (`true` on launch, `false` on guard/rejection); add a pre-check lock guard to `checkAndPromptUpdate()`; return `boolean` from `completeFlexibleUpdate()` and guard its error log behind `if (__DEV__)`.
   - In [use-in-app-update.ts](../../src/modules/app-updates/hooks/use-in-app-update.ts): guard against `!isImmediate && result.isFlexible === false`, transition `status` out of `"available"` to `"failed"` (or `"idle"` if locked) when `startAppUpdate()` returns `false`, reset `"available"` to `"idle"` on any consent `CANCELED` result, and handle `PENDING` (`"downloading"`), `INSTALLING` (preserve status), `CANCELED` (`"idle"` + clear `progress`), `FAILED` (`"failed"` + clear `progress`), and `INSTALLED` (`"idle"` + clear `progress`).
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [in-app-update.service.ts](../../src/modules/app-updates/services/in-app-update.service.ts) and [use-in-app-update.ts](../../src/modules/app-updates/hooks/use-in-app-update.ts).
   - Added 5 durable regressions in [in-app-update-f05.test.cjs](../../src/modules/app-updates/__tests__/in-app-update-f05.test.cjs): Immediate-only + low-priority skip, both-disallowed skip, Immediate-only + priority ≥ 4 launch + cancel reset, rejected `startAppUpdate` → `false` & `"failed"` status, full `PENDING`/`DOWNLOADING`/`CANCELED`/`DOWNLOADED`/`INSTALLING`/`INSTALLED`/`FAILED` state-machine coverage, and `completeFlexibleUpdate()` boolean return + `__DEV__`-gated logging.
   - Verified with `node --test src/modules/app-updates/__tests__/in-app-update-lock-gate-f10.test.cjs src/modules/app-updates/__tests__/in-app-update-f01.test.cjs src/modules/app-updates/__tests__/in-app-update-f02.test.cjs src/modules/app-updates/__tests__/in-app-update-f03.test.cjs src/modules/app-updates/__tests__/in-app-update-f04.test.cjs src/modules/app-updates/__tests__/in-app-update-f05.test.cjs` (**26/26 passed**) and `npx tsc --noEmit` (exit 0). Release notes intentionally skipped per user instruction.
5. **Pending manual verification:**
   - **Pending (physical Android + Play Internal App Sharing / Internal Testing build):** (a) Start a Flexible update download and cancel it from the Android Play download notification — confirm the app does not get stuck in a downloading state and can check again after the cooldown; (b) test a priority ≥ 4 release on Play's track to confirm the Immediate prompt opens cleanly and canceling returns cleanly to the app without getting stuck.

**Shortest reproduction (pre-fix):** Mock Play returning `{ updateAvailability: AVAILABLE, versionCode: 23, isImmediateUpdateAllowed: true, isFlexibleUpdateAllowed: false, updatePriority: 2 }` → `checkAndUpdate()` invoked `startUpdate(FLEXIBLE)`, swallowed native error, and left `status === "available"`. Emit `DOWNLOADING` then `CANCELED` → `status` remained `"downloading"`.

---

### UPD-F06 · P2 [FIXED] · Database-replacement remount wipes downloaded banner, startup check overlaps root modals, and cross-restart Play recovery is limited

1. **Actual problem:**
   - **Database replacement remount (executed in Probe B):** `<InAppUpdateProcessor />` is mounted inside `<DatabaseProvider>` ([_layout.tsx:50–74](../../src/app/_layout.tsx#L50-L74)). When Local Backup Restore, Google Drive Restore, or workspace reset replaces SQLite and increments `<DatabaseProvider>`'s subtree key, `InAppUpdateProcessor` unmounted and remounted: any already-downloaded Flexible update banner (`visible: true`) was **lost** (`visibleAfterRemount: false`), `flexibleDeclined` reset, and `hasCheckedRef.current` reset to `false`, triggering a redundant Play Store check 1.5s after restore.
   - **Modal overlap on startup (source-confirmed):** `VersionHistoryGate` opens `VersionHistoryModal` at **350ms** ([version-history-gate.tsx:28](../../src/modules/version-history/components/version-history-gate.tsx#L28)) and `DeveloperMessageGate` opens `DeveloperMessageModal` at **750ms** ([developer-message-gate.tsx:46](../../src/modules/developer-message/components/developer-message-gate.tsx#L46)). `InAppUpdateProcessor` launched Play's native update Activity at **1500ms** without checking `isVersionHistoryPending()`, interrupting the user mid-changelog.
   - **Cross-restart recovery of stalled Immediate or already-downloaded Flexible updates (upstream library limitation):** Per Google Play Core docs, apps should resume `DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS` (Immediate) and prompt restart if `appUpdateInfo.installStatus() == InstallStatus.DOWNLOADED` on app restart/resume. However, `sp-react-native-in-app-updates` 2.0.0 ([SpReactNativeInAppUpdatesModule.java:104–126, 142](../../node_modules/sp-react-native-in-app-updates/android/src/main/java/com/sudoplz/rninappupdates/SpReactNativeInAppUpdatesModule.java#L104-L126)) does **not** return `installStatus` from `checkNeedsUpdate()` and rejects `startUpdate()` when `updateAvailability != UPDATE_AVAILABLE`. Because `AGENTS.md` §16.11 forbids editing `node_modules`, this specific Play Core gap remains a documented upstream limitation (`Q-UPD06`).
2. **Cause & execution path:** Component-local `useState`/`useRef` for process-wide native update state inside `<DatabaseProvider>` subtree; no startup coordination with `@/modules/version-history`; upstream omission in `SpReactNativeInAppUpdatesModule.java`.
3. **Smallest reasonable fix:**
   - Move process-wide session state (`status`, `progress`, `isPromptDismissed`, `hasChecked`, `lastCheckAt`, `flexibleDeclined`, `lastPromptedImmediate`) into module-scoped `appUpdateSessionState` in [in-app-update.service.ts](../../src/modules/app-updates/services/in-app-update.service.ts) (with `resetAppUpdateSessionState()` for test isolation) and sync [use-in-app-update.ts](../../src/modules/app-updates/hooks/use-in-app-update.ts) and [in-app-update-processor.tsx](../../src/modules/app-updates/components/in-app-update-processor.tsx) to it — ensuring `<DatabaseProvider>` remounts preserve a `"downloaded"` banner and declined state without firing redundant checks, while resetting `"checking"` to `"idle"` if unmounted mid-flight.
   - In [in-app-update-processor.tsx](../../src/modules/app-updates/components/in-app-update-processor.tsx): check `isVersionHistoryPending()` (wrapped in `try/catch`) via the public `@/modules/version-history` boundary, deferring the initial 1500ms check via `subscribeToVersionHistory` until `VersionHistoryModal` closes (and skipping resume checks while Version History is pending).
   - Retain the upstream `sp-react-native-in-app-updates` 2.0.0 cross-restart recovery gap as an explicit upstream limitation (`Q-UPD06`, zero `node_modules` edits).
4. **Regression proof & resolution (FIXED — December 5, 2026; upstream limitation retained in `Q-UPD06`):**
   - Implemented in [in-app-update.service.ts](../../src/modules/app-updates/services/in-app-update.service.ts), [use-in-app-update.ts](../../src/modules/app-updates/hooks/use-in-app-update.ts), and [in-app-update-processor.tsx](../../src/modules/app-updates/components/in-app-update-processor.tsx).
   - Added 4 durable regressions in [in-app-update-f06.test.cjs](../../src/modules/app-updates/__tests__/in-app-update-f06.test.cjs): DB-replacement remount preserving `visible: true` downloaded banner + suppressing redundant check, Flexible decline surviving remount, startup deferral while `isVersionHistoryPending()` is true until `subscribeToVersionHistory` clears, and mid-check unmount resetting `"checking"` → `"idle"` + safe error degradation. Updated test `beforeEach` isolation in `f10`, `f01`, and `f05` suites.
   - Verified with `node --test src/modules/app-updates/__tests__/in-app-update-lock-gate-f10.test.cjs src/modules/app-updates/__tests__/in-app-update-f01.test.cjs src/modules/app-updates/__tests__/in-app-update-f02.test.cjs src/modules/app-updates/__tests__/in-app-update-f03.test.cjs src/modules/app-updates/__tests__/in-app-update-f04.test.cjs src/modules/app-updates/__tests__/in-app-update-f05.test.cjs src/modules/app-updates/__tests__/in-app-update-f06.test.cjs` (**30/30 passed**) and `npx tsc --noEmit` (exit 0). Release notes intentionally skipped per user instruction.
5. **Pending manual verification:**
   - **Pending (physical Android + Play Internal App Sharing / Internal Testing build):** (a) After a Flexible update reaches the `"Update ready to install"` banner, restore a Local Backup (triggering `<DatabaseProvider>` remount) and confirm the banner remains visible and no duplicate Play prompt opens; (b) install over a previous version so `VersionHistoryModal` auto-opens on launch while a newer Play build is available, and confirm Play's update prompt waits until after closing Version History.

**Shortest reproduction (pre-fix):** Emit `DOWNLOADED` (`visible: true`), then unmount and remount `InAppUpdateProcessor` (simulating DB restore) → `visible` dropped to `false` and `hasCheckedRef` reset.

---

### UPD-F07 · P2 [FIXED] · Hidden banner hook execution, unused byte-progress re-renders, and cold-start native initialization while locked

1. **Actual problem:** Confirmed by Probes E and G1 plus source inspection against `AGENTS.md` §19:
   - **Hidden banner hooks (`AGENTS.md` §19.3):** [in-app-update-banner.tsx:19–23](../../src/modules/app-updates/components/in-app-update-banner.tsx#L19-L23) called `useAppTheme()`, `useThemeStyles(createStyles)`, and `useLocalization()` **before `if (!visible) return null;`** (`hiddenBannerHookCalls: 3`). (Already remediated in `UPD-F04`.)
   - **Unused download-progress re-renders:** [use-in-app-update.ts](../../src/modules/app-updates/hooks/use-in-app-update.ts) called `setProgress({ bytesDownloaded, totalBytesToDownload })` with a fresh object (and `setStatus("downloading")` without a same-value bailout) on every native Play `onStateUpdate` byte event, forcing `InAppUpdateProcessor` to re-render repeatedly during a 40–80MB background download even though `InAppUpdateProcessor` renders **zero** progress UI.
   - **Cold-start native init while locked/pending:** Probe G1 confirmed mounting `InAppUpdateProcessor` while `isLocked: true` and `workspace.status === "pending"` immediately instantiated `SpInAppUpdates`, bound `NativeEventEmitter`, and sent `SpInAppUpdates.setStatusUpdateSubscription(true)` on cold-start frame 1 before unlock or onboarding completion.
2. **Cause & execution path:** Unconditional `setProgress` and `setStatus` in [use-in-app-update.ts](../../src/modules/app-updates/hooks/use-in-app-update.ts) and unconditional `useEffect` subscription regardless of `isReady`/`isLocked`/`state.status` in [in-app-update-processor.tsx](../../src/modules/app-updates/components/in-app-update-processor.tsx).
3. **Smallest reasonable fix:**
   - Outer visibility guard in [in-app-update-banner.tsx](../../src/modules/app-updates/components/in-app-update-banner.tsx) (`UPD-F04` — 0 hidden hooks).
   - Add `UseInAppUpdateOptions` (`{ enabled?: boolean; trackProgress?: boolean }`, both defaulting to `true` for standalone callers) to [use-in-app-update.ts](../../src/modules/app-updates/hooks/use-in-app-update.ts): skip native status/result listener registration when `!enabled`, omit `setProgress` React state updates when `!trackProgress`, and bail out of `setStatus` / `setIsPromptDismissed` when the value did not change.
   - Track `hasActivated` in `appUpdateSessionState` ([in-app-update.service.ts](../../src/modules/app-updates/services/in-app-update.service.ts)) and pass `{ enabled: isEligible || appUpdateSessionState.hasActivated, trackProgress: false }` from [in-app-update-processor.tsx](../../src/modules/app-updates/components/in-app-update-processor.tsx) — keeping cold-start locked and onboarding frames at **0** Play Core native calls while keeping listeners alive across warm locks so in-flight Flexible downloads finishing while locked are still captured and revealed on unlock.
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [in-app-update.service.ts](../../src/modules/app-updates/services/in-app-update.service.ts), [use-in-app-update.ts](../../src/modules/app-updates/hooks/use-in-app-update.ts), and [in-app-update-processor.tsx](../../src/modules/app-updates/components/in-app-update-processor.tsx) (building on the `UPD-F04` hidden-banner visibility guard in [in-app-update-banner.tsx](../../src/modules/app-updates/components/in-app-update-banner.tsx)).
   - Added 3 durable regressions in [in-app-update-f07.test.cjs](../../src/modules/app-updates/__tests__/in-app-update-f07.test.cjs): 0 `SpInAppUpdates` constructor / listener calls while locked or during onboarding + warm-lock listener retention after activation; 25 consecutive `DOWNLOADING` byte events triggering only 1 state update (`idle` → `downloading`) in `InAppUpdateProcessor` while still revealing the banner on `DOWNLOADED`; and standalone `useInAppUpdate()` preserving default `trackProgress: true`. Updated `SEC-F10` Test 1b in [in-app-update-lock-gate-f10.test.cjs](../../src/modules/app-updates/__tests__/in-app-update-lock-gate-f10.test.cjs) to verify both cold-start lock deferral (0 listeners) and warm-lock `DOWNLOADED` capture.
   - Verified with all 8 App Updates test files (`node --test --test-concurrency=1 src/modules/app-updates/__tests__/*.test.cjs`, **33/33 passed**) and `npx tsc --noEmit` (exit 0). Release notes intentionally skipped per user instruction.
5. **Pending manual verification:**
   - **Pending (physical Android release build + React Native DevTools Profiler):** (a) Profile cold start with App Lock enabled (and on a fresh onboarding launch) and confirm no Play Core init work runs on frame 1 before unlock/onboarding completion; (b) accept a Flexible update download while browsing Transactions/Dashboard with React DevTools Highlight Updates enabled and confirm `InAppUpdateProcessor` does not flash/re-render continuously during the background download; (c) lock the phone mid-download, wait for download completion, unlock, and confirm the **Update ready to install** banner appears cleanly.

**Shortest reproduction (pre-fix):** Render `InAppUpdateBanner({ visible: false })` → 3 hooks ran. Mount `InAppUpdateProcessor` while `isLocked: true` → native `setStatusUpdateSubscription(true)` ran on frame 1. Emit 25 `DOWNLOADING` byte events → 25 `setProgress` re-renders fired with no progress UI.

---

## 5. Runtime performance assessment — 60–120fps (`AGENTS.md` §19)

No release APK was rebuilt in this audit pass; native frame timing on physical devices remains deferred to post-sign-off release QA. All host-verifiable performance defects (`UPD-F01`, `UPD-F04`, `UPD-F06`, `UPD-F07`) are remediated.

| Path / Metric | Post-remediation measurement / complexity | Assessment & 60–120fps impact |
| --- | --- | --- |
| SQLite queries | **0 SQLite statements** owned by App Updates (verified in Probe A across 56 migrations); startup check reads 1 $O(1)$ primary-key `settings` row via `isVersionHistoryPending()` once on unlocked startup | **Pass.** Zero ledger contention, zero query-plan risk, $O(1)$ data cost. |
| Cold-start frame 1 (locked or onboarding) | **0** `SpInAppUpdates` constructor calls and **0** native status/result listener calls while locked or during onboarding (`UPD-F07`) | **Pass.** Native bridge initialization deferred until unlocked + onboarding completed (`hasActivated` latch retains warm-lock listener). |
| Initial Play update check | Deferred 1500ms via `setTimeout`, cancelled on lock/unmount, deferred while `VersionHistoryModal` is pending (`UPD-F06`), 1 async native IPC | **Pass.** Zero cold-start frame-1 blocking and no modal collision with changelog. |
| Foreground resume (`AppState "active"`) | Staggered **1500ms** (`RESUME_CHECK_DELAY_MS`), cancelled on non-`"active"`/lock/unmount, gated by **15-minute cooldown** (`RESUME_CHECK_COOLDOWN_MS`), in-flight dedupe, active-download preservation, and session Flexible decline suppression (`UPD-F01`) | **Pass (`AGENTS.md` §19.9 compliant).** Zero synchronous frame-1 Play IPC on resume or picker returns. |
| Background download progress events | `InAppUpdateProcessor` passes `trackProgress: false` + same-value state bailout: **1** state update (`idle` → `downloading`) across 25 consecutive `DOWNLOADING` byte events (`UPD-F07`) | **Pass.** Eliminates continuous root-sibling re-render churn during 40–80MB Flexible downloads. |
| Hidden banner (`visible={false}`) | **0** hook executions behind outer visibility guard (`UPD-F04` / `UPD-F07`, `AGENTS.md` §19.3 compliant) | **Pass.** Zero theme/style/localization/safe-area work while hidden. |
| Context & route subscriptions | Subscribes only to `useWorkspace()` and `useAppLock()`; `TopSafeAreaAppliedContext` provides a primitive boolean read only while banner is visible | **Pass.** No route-change re-render cascade. |
| Native release-build FPS (60–120fps) | **Not measured** (no APK rebuild per user instruction) | **Deferred** to post-sign-off global release QA. |

---

## 6. Unified text layout, containment, reflow, localization, and accessibility review

Per `AGENTS.md` §21 and [AUDIT_CHECKLIST.md](../AUDIT_CHECKLIST.md), all text-layout, localization, and accessibility findings for App Updates are consolidated in this single report.

### Localization parity (`en` / `fil` / `es`)

`npm run validate:translations` passes (`en: 3779, fil: 3779, es: 3779`). All four `appUpdates.*` keys live in `src/infrastructure/localization/translations/locales/{en,fil,es}/app-info.ts` and are registered in each locale's `index.ts`. No hardcoded English UI literals exist in `InAppUpdateBanner`.

| Key | English (`en`) | Filipino (`fil`) | Spanish (`es`) | Longest |
| --- | --- | --- | --- | --- |
| `updateDownloadedTitle` | `Update ready to install` (23) | `Handa nang i-install ang update` (31) | `Actualización lista para instalar` (33) | `es` (33) |
| `updateDownloadedDescription` | `A new version of Kaizen has finished downloading. Restart now to complete the update.` (85) | `Matagumpay na na-download ang bagong bersyon ng Kaizen. I-restart ngayon upang makumpleto ang update.` (101) | `Se ha descargado una nueva versión de Kaizen. Reinicia ahora para completar la actualización.` (93) | `fil` (101) |
| `restartToApply` | `Restart` (7) | `I-restart` (9) | `Reiniciar` (9) | `fil`/`es` (9) |
| `later` | `Later` (5) | `Mamaya` (6) | `Más tarde` (9) | `es` (9) |

### Surface inspection (`InAppUpdateBanner` + `_layout.tsx` host)

| Surface check | Evidence level | Observation |
| --- | --- | --- |
| Top & landscape safe-area containment | **Code fixed (`UPD-F04`) / needs native screenshot** | `<InAppUpdateProcessor />` moved inside `<RouteAwareSafeAreaBoundary>` in `_layout.tsx`; `InAppUpdateBanner` conditionally applies `insets.top` when `useIsTopSafeAreaApplied()` is `false` (`edges=[]` modal routes / standalone) and applies `insets.left` / `insets.right` in landscape cutouts. |
| Card header & title wrapping | **Code hardened / needs native validation** | `textContainer` uses `flex: 1, minWidth: 0` with `flexShrink: 1` on title/description; decorative download icon container is hidden from TalkBack/VoiceOver. Verify 200% font scale wrapping for Spanish `Actualización` on 320dp portrait. |
| Description truncation | **Code fixed (`UPD-F04`) / needs native screenshot** | Removed `numberOfLines={2}` so English (85), Spanish (93), and Filipino (101) descriptions wrap completely and expand card height without clipping. |
| Action button row reflow | **Code fixed (`UPD-F04`) / needs native screenshot** | Added `flexWrap: "wrap"` to `actionsRow` and `flexShrink: 1` / `maxWidth: "100%"` to both buttons and labels so `"Más tarde"` + `"Reiniciar"` wrap cleanly at 200% font scale. |
| Touch target geometry (≥ 44×44px) | **Code fixed (`UPD-F04`)** | Close button has `minHeight: 44, minWidth: 44` + `hitSlop: 12`; Later and Restart buttons have `minHeight: 44` and `paddingVertical: theme.spacing.sm`. |
| Privacy mode | **Pass (source-confirmed)** | Displays zero monetary values, account names, or private user data. Hidden while App Lock is locked (`visible={isDownloaded && isReady && !isLocked}`). |
| Screen reader (TalkBack / VoiceOver) | **Code fixed (`UPD-F04`) / needs device validation** | Added `accessibilityLiveRegion="polite"` on the alert container, distinct localized `common.close` label on the close `"X"` button, `accessibilityState={{ disabled: isRestarting }}` on Restart, and decorative hiding on the icon container. |
| Keyboard & modal interaction | **Code fixed (`UPD-F04`, `UPD-F06`) / needs device validation** | Dismiss and Restart both call `Keyboard.dismiss()`; Restart has a synchronous double-tap guard (`isRestartingRef`); startup checks defer while `VersionHistoryModal` is pending. |

### Pending physical-device native acceptance matrix (after remediation)

Because no release APK was rebuilt and no physical Android device was attached in this pass, the following matrix remains **pending native sign-off** (cannot be proven by host/JS tests):

- [ ] **Widths & orientations:** 320dp, 360dp, and 390dp portrait widths, landscape, and tablet/desktop split layout (`>= 768dp`) with status bar & camera cutout/notch visible.
- [ ] **Font & display scale:** 100%, ~130%, ~150%, and ~200% Android system font scale + enlarged display size with `InAppUpdateBanner` visible.
- [ ] **Locales:** English, Filipino, and Spanish (`fil` 101-char description, `es` `"Más tarde"` + `"Reiniciar"` actions) with zero clipping, zero overlap, and full visible copy.
- [ ] **States & overlays:** Banner visible over Dashboard, Settings, full-screen modal routes, open keyboard on Transaction Form, and alongside `SampleWorkspaceBanner`; hidden while `AppLockGate` is locked.
- [ ] **TalkBack & touch ergonomics:** Live announcement on banner appearance, distinct spoken labels for Close vs Later vs Restart, ≥ 44×44 effective hit areas.
- [ ] **Google Play Internal App Sharing / Internal Testing track:**
  - Signed release build installed from Play (lower `versionCode`, e.g. `22`, update `23`): Flexible prompt accept → background download → `InAppUpdateBanner` appears → Restart applies update; Flexible prompt decline → no immediate re-prompt loop on return; App Lock (`0ms` immediate timeout) enabled → no false self-lock during Play dialog; high-priority (`>= 4`) Immediate update flow; offline / sideloaded build fails silently with zero UI stall.
- [ ] **Release-build performance:** Cold start, foreground resume, and scrolling at 60–120fps (8.3–16.6ms frame budget) in release build.

---

## 7. Settled product policies and accepted deferrals (v1.8.0)

Confirmed December 5, 2026. No additional code changes required beyond `UPD-F01`–`UPD-F07`.

| ID | Topic | Settled policy / disposition (v1.8.0) |
| --- | --- | --- |
| **Q-UPD01** | **Flexible decline & resume cooldown** | **Accepted as implemented:** suppress automatic Flexible re-prompts for the rest of the **app session** (while still allowing priority ≥ 4 Immediate escalation), with **1.5s** resume stagger and **15-minute** cooldown (`RESUME_CHECK_COOLDOWN_MS`). |
| **Q-UPD02** | **Immediate-only low-priority fallback** | **Accepted as implemented:** skip prompting (`shouldUpdate: false`) when Play allows only Immediate with `updatePriority < 4`, avoiding forced blocking screens for low-priority updates. |
| **Q-UPD03** | **Banner host & Sample Workspace** | **Accepted as implemented:** `<InAppUpdateProcessor />` stays permanently mounted inside `<RouteAwareSafeAreaBoundary>` with conditional top + landscape safe-area insets; automatic checks remain enabled across completed Personal and Sample workspaces. |
| **Q-UPD04** | **Manual "Check for updates" in Settings** | **Accepted as implemented:** keep App Updates purely automatic for v1.8.0 (no manual Settings button or store fallback UI). |
| **Q-UPD05** | **iOS update behavior** | **Accepted as implemented:** keep Android-only clean no-op for v1.8.0 until iOS App Store distribution is active. |
| **Q-UPD06** | **Upstream Play Core cross-restart recovery** | **Accepted limitation:** `sp-react-native-in-app-updates` 2.0.0 omits `installStatus()` from `checkNeedsUpdate()` and rejects `startUpdate()` on `DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS`. Retained without modifying `node_modules` (`AGENTS.md` §16.11); in-session/DB-restore persistence is covered by `UPD-F06`. |
| **Deferred QA** | **Hardware Play delivery, §6 layout matrix, FPS & one-time `DeveloperMessageModal` overlap** | Live Play Internal App Sharing flow, physical-device §6 visual/TalkBack/keyboard/landscape matrix, and release-build 60–120fps profiling are **deferred to global release QA**; one-time `DeveloperMessageModal` (750ms) startup overlap is accepted as low-risk for v1.8.0. |

---

## 8. Verification matrix and sign-off summary

| Check | Status | Result / Note |
| --- | --- | --- |
| `node --test --test-concurrency=1 src/modules/app-updates/__tests__/*.test.cjs` | Executed | **33/33 passed** across all 8 suites (`SEC-F10` + `UPD-F01`–`UPD-F07`). |
| `node --test --test-concurrency=1 src/modules/security/__tests__/*.test.cjs` | Executed | **51/51 passed** (App Lock lifecycle & consumer verification). |
| `npm run validate:translations` | Executed | **Passed** (`en: 3779, fil: 3779, es: 3779`). |
| `npx tsc --noEmit` | Executed | **Passed** (exit 0). |
| Disposable host probe (Appendix A — intake baseline) | Executed | **Ran clean** (exit 0 at intake); confirmed 0 SQLite queries / ledger isolation across 56 migrations and reproduced `UPD-F01`–`UPD-F07` prior to remediation. |
| Android autolinking check (`PackageList.java` & Gradle) | Source-verified | `SpReactNativeInAppUpdatesPackage`, `RNDeviceInfo`, and `play:app-update:2.1.0` confirmed linked. |
| Release APK rebuild (`npm run android:apk:release`) | **Deferred** | Intentionally skipped per user instruction. |
| Full repo `npm test`, Play Internal App Sharing, native §6 layout/TalkBack matrix, release-APK 60–120fps profiling | **Deferred** | Post-sign-off global release QA before store release (does not block feature code sign-off). |

**Checklist summary:**
- [x] Reviewed all 30 existing audit/checklist documents and selected next priority (**App Updates**).
- [x] Mapped entry points, layer trace, native bindings, `AppLockGate` / `DatabaseProvider` / `VersionHistoryGate` interactions, and independent SQLite financial fixture.
- [x] Executed actual production-code host probes and separated reproduced defects, upstream library limits, source layout risks, and policy questions.
- [x] Unified text-layout, localization, accessibility, and 60–120fps performance review into this single report.
- [x] Settled policy questions (`Q-UPD01`–`Q-UPD06`) and remediated `UPD-F01`–`UPD-F07` (plus landscape/a11y polish) with 33 durable regressions and consumer verification.
- [x] Recorded native Play Internal App Sharing, §6 layout/TalkBack matrix, and release-build 60–120fps profiling as **post-sign-off QA** (matching Hex Colors, Labels, Security, and Localization disposition).

**Outcome:** App Updates is **ready for feature code sign-off**. Complete live Play Internal App Sharing, §6 physical-device visual/TalkBack checks, and release-build profiling during global release QA before store release. No release note or version bump is applied unless scheduled. **Monitor is the next unaudited feature in the recorded queue (`Monitor → Developer Message → Version History → Walkthrough`).**

---

## Appendix A. Reproducible disposable host probe

Run from the repository root with Node 24 (`node -`). Touches no persistent database, sends no network requests, and modifies no repository files. Assertions and outputs verify current pre-remediation behavior (including reproduced defects); a zero exit code confirms reproduction, **not** that defects are fixed.

```javascript
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
globalThis.__DEV__ = false;

const root = process.cwd();
const req = Module.createRequire(path.join(root, "package.json"));
const ts = req("typescript");

// 1. Real migrated SQLite DB + independent PHP ledger fixture
const sqlite = new DatabaseSync(":memory:");
sqlite.exec("PRAGMA foreign_keys=ON");
const journal = req("./drizzle/meta/_journal.json");
for (const entry of journal.entries) {
  const sqlText = fs.readFileSync(
    path.join(root, "drizzle", entry.tag + ".sql"),
    "utf8",
  );
  for (const stmt of sqlText.split("--> statement-breakpoint")) {
    if (stmt.trim()) sqlite.exec(stmt);
  }
}

const seedTime = Date.UTC(2026, 11, 5);
const typeId = sqlite.prepare("SELECT id FROM account_types LIMIT 1").get().id;
for (const [id, opening] of [
  ["audit_cash", 100000],
  ["audit_bank", 50000],
]) {
  sqlite
    .prepare(
      "INSERT INTO accounts (id,account_type_id,name,currency_code,opening_balance_minor_units,opening_balance_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)",
    )
    .run(id, typeId, id, "PHP", opening, seedTime, seedTime, seedTime);
}
for (const [id, account, type, amount, group] of [
  ["audit_expense", "audit_cash", "expense", -10000, null],
  ["audit_income", "audit_cash", "income", 20000, null],
  ["audit_out", "audit_cash", "transfer", -30000, "audit_transfer"],
  ["audit_in", "audit_bank", "transfer", 30000, "audit_transfer"],
  ["audit_fee", "audit_cash", "expense", -1000, "audit_transfer"],
  ["audit_refund", "audit_cash", "expense", 2000, null],
]) {
  sqlite
    .prepare(
      "INSERT INTO transactions (id,account_id,type,currency_code,amount_minor_units,transaction_group_id,occurred_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?)",
    )
    .run(id, account, type, "PHP", amount, group, seedTime, seedTime, seedTime);
}
const accountsBefore = sqlite.prepare("SELECT * FROM accounts ORDER BY id").all();
const ledgerBefore = sqlite
  .prepare("SELECT * FROM transactions ORDER BY id")
  .all();
assert.equal(
  100000 +
    ledgerBefore
      .filter((t) => t.account_id === "audit_cash")
      .reduce((n, t) => n + t.amount_minor_units, 0),
  81000,
);
assert.equal(
  50000 +
    ledgerBefore
      .filter((t) => t.account_id === "audit_bank")
      .reduce((n, t) => n + t.amount_minor_units, 0),
  80000,
);

let dbStatementsDuringUpdates = 0;

// 2. Controlled native/React harness
let platformOS = "android";
let nativeAppVersion = "1.8.0";
let mockWorkspaceStatus = "completed";
let mockLockState = { isLocked: false, isReady: true };
let appStateListeners = [];
let nativeEmitterListeners = {};
let statusSubCalls = [];
let nativeCheckImpl = async () => ({
  updateAvailability: 2,
  versionCode: 23,
  isFlexibleUpdateAllowed: true,
  isImmediateUpdateAllowed: true,
  updatePriority: 2,
});
let nativeCheckCalls = 0;
let nativeStartCalls = [];
let nativeStartImpl = async (updateType) => {
  nativeStartCalls.push(updateType);
  return "Done";
};
let nativeInstallCalls = 0;
let bannerHookCalls = 0;
let currentLocale = "en";
const mockSecurityConfig = {
  isPasswordSet: true,
  isBiometricsEnabled: false,
  autoLockTimeoutMs: 0,
};

let activeReact = null;
const reactProxy = new Proxy(
  {},
  {
    get(_t, prop) {
      if (prop === "__esModule") return true;
      if (prop === "default") return reactProxy;
      return activeReact[prop];
    },
  },
);
const jsxRuntime = {
  jsx(type, props) {
    return { type, props: props || {} };
  },
  jsxs(type, props) {
    return { type, props: props || {} };
  },
  Fragment: "Fragment",
};

const theme = {
  colors: {
    surface: "#FFFFFF",
    primary: "#10B981",
    onPrimary: "#FFFFFF",
    textPrimary: "#111827",
    textSecondary: "#6B7280",
  },
  spacing: { xs: 4, sm: 8, md: 16, lg: 20, xl: 24 },
  borderRadius: { medium: 8, large: 12, round: 9999 },
  typography: {
    fontSize: { xs: 12, sm: 14, md: 16 },
    fontWeight: { medium: "500", bold: "700" },
  },
};

const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/")
      ? path.join(root, "src", request.slice(2))
      : request,
    parent,
    ...rest,
  );
};

require.extensions[".ts"] = require.extensions[".tsx"] = (m, filename) => {
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
    fileName: filename,
  }).outputText;
  m._compile(code, filename);
};

const enAppInfo = req(
  "./src/infrastructure/localization/translations/locales/en/app-info.ts",
).appUpdates;
const filAppInfo = req(
  "./src/infrastructure/localization/translations/locales/fil/app-info.ts",
).appUpdates;
const esAppInfo = req(
  "./src/infrastructure/localization/translations/locales/es/app-info.ts",
).appUpdates;
const localeMap = { en: enAppInfo, fil: filAppInfo, es: esAppInfo };

const fakeNativeSpInAppUpdates = {
  setStatusUpdateSubscription(active) {
    statusSubCalls.push(active);
  },
  async checkNeedsUpdate() {
    nativeCheckCalls += 1;
    return nativeCheckImpl();
  },
  async startUpdate(updateType) {
    return nativeStartImpl(updateType);
  },
  installUpdate() {
    nativeInstallCalls += 1;
  },
  addListener() {},
  removeListeners() {},
};

class FakeNativeEventEmitter {
  addListener(eventName, cb) {
    if (!nativeEmitterListeners[eventName]) nativeEmitterListeners[eventName] = [];
    nativeEmitterListeners[eventName].push(cb);
    return {
      remove: () => {
        nativeEmitterListeners[eventName] = (
          nativeEmitterListeners[eventName] || []
        ).filter((l) => l !== cb);
      },
    };
  }
}

Module._load = function (request, parent, ...rest) {
  if (request === "react") return reactProxy;
  if (request === "react/jsx-runtime") return jsxRuntime;
  if (request === "react-native") {
    return {
      Platform: {
        get OS() {
          return platformOS;
        },
        select: (obj) => obj[platformOS] ?? obj.default,
      },
      AppState: {
        addEventListener(_evt, cb) {
          appStateListeners.push(cb);
          return {
            remove() {
              appStateListeners = appStateListeners.filter((l) => l !== cb);
            },
          };
        },
      },
      NativeEventEmitter: FakeNativeEventEmitter,
      StyleSheet: { create: (s) => s },
      View: "View",
      Text: "Text",
      Pressable: "Pressable",
    };
  }
  if (request === "expo-application") {
    return {
      get nativeApplicationVersion() {
        return nativeAppVersion;
      },
      nativeBuildVersion: "22",
    };
  }
  if (request === "react-native-device-info") {
    return {
      getVersion: () => nativeAppVersion,
      getBundleId: () => "com.kaizen.finance.app",
    };
  }
  if (
    request === "./NativeSpInAppUpdates" &&
    parent?.filename?.includes("sp-react-native-in-app-updates")
  ) {
    return { __esModule: true, default: fakeNativeSpInAppUpdates };
  }
  if (request === "sp-react-native-in-app-updates") {
    const AndroidInAppUpdates = req(
      "sp-react-native-in-app-updates/lib/commonjs/InAppUpdates.android.js",
    ).default;
    const types = req("sp-react-native-in-app-updates/lib/commonjs/types.js");
    return {
      __esModule: true,
      default: AndroidInAppUpdates,
      IAUUpdateKind: types.AndroidUpdateType,
      IAUInstallStatus: types.AndroidInstallStatus,
    };
  }
  if (request === "lucide-react-native") {
    return new Proxy({}, { get: (_o, k) => String(k) });
  }
  if (request === "@/hooks/use-app-theme") {
    return {
      useAppTheme: () => {
        bannerHookCalls += 1;
        return theme;
      },
      useThemeStyles: (fn) => {
        bannerHookCalls += 1;
        return fn(theme);
      },
    };
  }
  if (request === "@/infrastructure/localization") {
    return {
      useLocalization: () => {
        bannerHookCalls += 1;
        return {
          locale: currentLocale,
          t: (key) => {
            const sub = key.replace(/^appUpdates\./, "");
            return localeMap[currentLocale][sub] ?? key;
          },
        };
      },
    };
  }
  if (request === "@/modules/onboarding") {
    return {
      useWorkspace: () => ({ state: { status: mockWorkspaceStatus } }),
    };
  }
  if (
    request === "./security-state.service" &&
    parent?.filename?.includes("app-lock-lifecycle.service")
  ) {
    return {
      getSecurityConfig: async () => mockSecurityConfig,
      registerBiometricPromptGuard: () => {},
      subscribeSecurityConfigChanged: () => () => {},
    };
  }
  if (request === "@/modules/security") {
    return {
      useAppLock: () => mockLockState,
      appLockLifecycle: realAppLockLifecycle,
    };
  }
  if (request === "@/infrastructure/database/client") {
    dbStatementsDuringUpdates += 1;
    throw new Error("App updates must not import database client");
  }
  return originalLoad.call(this, request, parent, ...rest);
};

const {
  appLockLifecycle: realAppLockLifecycle,
} = req("./src/modules/security/services/app-lock-lifecycle.service.ts");
const service = req("./src/modules/app-updates/services/in-app-update.service.ts");
const { useInAppUpdate } = req(
  "./src/modules/app-updates/hooks/use-in-app-update.ts",
);
const { InAppUpdateProcessor } = req(
  "./src/modules/app-updates/components/in-app-update-processor.tsx",
);
const { InAppUpdateBanner } = req(
  "./src/modules/app-updates/components/in-app-update-banner.tsx",
);

function createHarness(renderFn) {
  const states = [], refs = [], effects = [], callbacks = [];
  let sC = 0, rC = 0, eC = 0, cC = 0;
  const impl = {
    useState(init) {
      const i = sC++;
      if (!(i in states)) states[i] = typeof init === "function" ? init() : init;
      return [states[i], (v) => { states[i] = typeof v === "function" ? v(states[i]) : v; }];
    },
    useRef(init) {
      const i = rC++;
      if (!(i in refs)) refs[i] = { current: init };
      return refs[i];
    },
    useCallback(fn, deps) {
      const i = cC++;
      const prev = callbacks[i];
      if (!prev || !deps || !prev.deps || deps.length !== prev.deps.length || deps.some((d, k) => !Object.is(d, prev.deps[k]))) {
        callbacks[i] = { fn, deps };
      }
      return callbacks[i].fn;
    },
    useEffect(fn, deps) {
      const i = eC++;
      const prev = effects[i];
      if (!prev || !deps || !prev.deps || deps.length !== prev.deps.length || deps.some((d, k) => !Object.is(d, prev.deps[k]))) {
        effects[i] = { fn, deps, cleanup: prev?.cleanup, dirty: true };
      }
    },
  };
  return {
    render() {
      sC = rC = eC = cC = 0;
      activeReact = impl;
      let tree;
      try { tree = renderFn(); } finally { activeReact = null; }
      for (const eff of effects) {
        if (eff && eff.dirty) {
          eff.dirty = false;
          if (typeof eff.cleanup === "function") eff.cleanup();
          eff.cleanup = eff.fn();
        }
      }
      return tree;
    },
    unmount() {
      for (const eff of effects) {
        if (eff && typeof eff.cleanup === "function") eff.cleanup();
      }
    },
  };
}

function allNodes(node) {
  if (!node || typeof node !== "object") return [];
  const ch = node.props?.children;
  return [node, ...(Array.isArray(ch) ? ch : [ch]).flatMap(allNodes)];
}

async function flush() {
  for (let i = 0; i < 12; i++) await Promise.resolve();
}

function emitNativeStatus(status, bytesDownloaded = 0, totalBytesToDownload = 100) {
  for (const fn of nativeEmitterListeners["in_app_update_status"] || []) {
    fn({
      status: String(status),
      bytesDownloaded: String(bytesDownloaded),
      totalBytesToDownload: String(totalBytesToDownload),
    });
  }
}

(async () => {
  const emit = (id, data) => console.log(id, JSON.stringify(data));
  await realAppLockLifecycle.initialize();

  // G1: Cold locked/pending native subscription
  mockLockState = { isLocked: true, isReady: true };
  mockWorkspaceStatus = "pending";
  statusSubCalls = [];
  const listenersBefore = appStateListeners.length;
  const lockedMount = createHarness(() => InAppUpdateProcessor());
  lockedMount.render();
  emit("G1_COLD_LOCKED_INIT", {
    statusSubCallsWhileLockedAndPending: [...statusSubCalls],
    processorAppStateListenersAdded: appStateListeners.length - listenersBefore,
  });
  lockedMount.unmount();

  realAppLockLifecycle.unlock();
  mockLockState = { isLocked: false, isReady: true };
  mockWorkspaceStatus = "completed";

  // D: Android versionCode vs versionName semver mismatch
  nativeAppVersion = "1.8.0";
  nativeCheckImpl = async () => ({ updateAvailability: 2, versionCode: 23, isFlexibleUpdateAllowed: true, isImmediateUpdateAllowed: true, updatePriority: 2 });
  const d1 = await service.checkAppUpdate();
  nativeCheckImpl = async () => ({ updateAvailability: 2, versionCode: 1, isFlexibleUpdateAllowed: true, isImmediateUpdateAllowed: true, updatePriority: 5 });
  const d2 = await service.checkAppUpdate();
  nativeAppVersion = "25.0.0";
  nativeCheckImpl = async () => ({ updateAvailability: 2, versionCode: 23, isFlexibleUpdateAllowed: true, isImmediateUpdateAllowed: true, updatePriority: 5 });
  const d3 = await service.checkAppUpdate();
  nativeAppVersion = "1.8.0";
  emit("D_VERSION_SEMVER_MISMATCH", { vc23_vs_1_8_0: d1, vc1_vs_1_8_0: d2, vc23_vs_25_0_0: d3 });

  // F1-F3: Update-kind fallback, swallowed error, ignored CANCELED
  nativeStartCalls = [];
  nativeCheckImpl = async () => ({ updateAvailability: 2, versionCode: 23, isFlexibleUpdateAllowed: false, isImmediateUpdateAllowed: true, updatePriority: 2 });
  nativeStartImpl = async (updateType) => {
    nativeStartCalls.push(updateType);
    if (updateType === 0) throw new Error("Update type unavailable");
    return "Done";
  };
  const checkF1 = await service.checkAppUpdate();
  const hookF1 = createHarness(() => useInAppUpdate());
  let h1 = hookF1.render();
  await h1.checkAndUpdate();
  h1 = hookF1.render();
  emit("F1_IMMEDIATE_ONLY_LOW_PRIORITY", {
    checkResult: checkF1,
    attemptedStartUpdateTypes: [...nativeStartCalls],
    hookStatusAfterSwallowedFailure: h1.status,
  });
  nativeCheckImpl = async () => ({ updateAvailability: 2, versionCode: 23, isFlexibleUpdateAllowed: false, isImmediateUpdateAllowed: false, updatePriority: 0 });
  const checkF2 = await service.checkAppUpdate();
  emitNativeStatus(2, 50, 100);
  const statusWhileDownloading = hookF1.render().status;
  emitNativeStatus(6, 50, 100);
  const statusAfterCanceled = hookF1.render().status;
  hookF1.unmount();
  emit("F2_F3_DISALLOWED_AND_CANCELED", { bothDisallowedCheckResult: checkF2, statusWhileDownloading, statusAfterCanceled });

  // C: Premature withLockSuspended release
  nativeStartImpl = async (updateType) => { nativeStartCalls.push(updateType); return "Done"; };
  realAppLockLifecycle.unlock();
  await service.startAppUpdate({ immediate: false });
  const suspendedImmediatelyAfterStart = realAppLockLifecycle.isSuspended();
  for (const l of [...appStateListeners]) await l("background");
  const lockedOnBackgroundAfterStart = realAppLockLifecycle.getIsLocked();
  realAppLockLifecycle.unlock();
  realAppLockLifecycle.resetSuspension();
  await service.startAppUpdate({ immediate: false });
  const realDateNow = Date.now;
  const t0 = realDateNow();
  Date.now = () => t0 + 100;
  for (const l of [...appStateListeners]) await l("inactive");
  Date.now = () => t0 + 3100;
  for (const l of [...appStateListeners]) await l("active");
  const lockedAfter3sInactiveDialog = realAppLockLifecycle.getIsLocked();
  Date.now = realDateNow;
  realAppLockLifecycle.unlock();
  emit("C_PREMATURE_LOCK_SUSPENSION", { suspendedImmediatelyAfterStart, lockedOnBackgroundAfterStart, lockedAfter3sInactiveDialog });

  // B: AppState "active" loop, concurrency, downloaded wipe & remount
  nativeCheckCalls = 0;
  nativeStartCalls = [];
  nativeCheckImpl = async () => ({ updateAvailability: 2, versionCode: 23, isFlexibleUpdateAllowed: true, isImmediateUpdateAllowed: true, updatePriority: 2 });
  const proc = createHarness(() => InAppUpdateProcessor());
  let pTree = proc.render();
  const procListener = appStateListeners[appStateListeners.length - 1];
  procListener("active"); await flush();
  procListener("active"); await flush();
  procListener("active"); await flush();
  const checksAfter3Active = nativeCheckCalls;
  const startsAfter3Active = nativeStartCalls.length;

  let resolveSlowCheck;
  nativeCheckCalls = 0;
  nativeCheckImpl = () => new Promise((res) => { resolveSlowCheck = res; });
  procListener("active");
  procListener("active");
  const concurrentInFlightChecks = nativeCheckCalls;
  resolveSlowCheck({ updateAvailability: 2, versionCode: 23, isFlexibleUpdateAllowed: true, isImmediateUpdateAllowed: true, updatePriority: 2 });
  await flush();

  emitNativeStatus(11, 100, 100);
  const visibleWhenDownloaded = proc.render().props.visible;
  nativeCheckImpl = async () => ({ updateAvailability: 3, versionCode: 23, isFlexibleUpdateAllowed: true, isImmediateUpdateAllowed: true, updatePriority: 2 });
  procListener("active");
  await flush();
  const visibleAfterResumeWithDevTriggered = proc.render().props.visible;

  emitNativeStatus(11, 100, 100);
  const visibleBeforeRemount = proc.render().props.visible;
  proc.unmount();
  const procAfterRemount = createHarness(() => InAppUpdateProcessor());
  const visibleAfterRemount = procAfterRemount.render().props.visible;
  procAfterRemount.unmount();
  emit("B_APPSTATE_LOOP_AND_WIPE", {
    checksAfter3Active, startsAfter3Active, concurrentInFlightChecks,
    visibleWhenDownloaded, visibleAfterResumeWithDevTriggered, visibleBeforeRemount, visibleAfterRemount,
  });

  // E: Banner hooks, layout, double-tap & a11y
  bannerHookCalls = 0;
  const hiddenBanner = createHarness(() => InAppUpdateBanner({ visible: false, onRestart() {}, onDismiss() {} }));
  const hiddenTree = hiddenBanner.render();
  const hiddenBannerHookCalls = bannerHookCalls;
  hiddenBanner.unmount();

  nativeInstallCalls = 0;
  const tapBanner = createHarness(() => InAppUpdateBanner({ visible: true, onRestart: () => service.completeFlexibleUpdate(), onDismiss() {} }));
  const restartBtn = allNodes(tapBanner.render()).filter((n) => n.type === "Pressable")[2];
  restartBtn.props.onPress();
  restartBtn.props.onPress();
  tapBanner.unmount();

  const localeMetrics = {};
  for (const loc of ["en", "fil", "es"]) {
    currentLocale = loc;
    const visBanner = createHarness(() => InAppUpdateBanner({ visible: true, onRestart() {}, onDismiss() {} }));
    const tree = visBanner.render();
    const nodes = allNodes(tree);
    const texts = nodes.filter((n) => n.type === "Text");
    const pressables = nodes.filter((n) => n.type === "Pressable");
    const actionsRow = nodes.find((n) => n.type === "View" && n.props?.style?.justifyContent === "flex-end");
    const styleOf = (p) => (typeof p.props.style === "function" ? p.props.style({ pressed: false })[0] : p.props.style);
    localeMetrics[loc] = {
      titleChars: String(texts[0].props.children).length,
      descChars: String(texts[1].props.children).length,
      descNumberOfLines: texts[1].props.numberOfLines,
      laterChars: String(texts[2].props.children).length,
      restartChars: String(texts[3].props.children).length,
      containerLiveRegion: tree.props.accessibilityLiveRegion ?? null,
      closeA11yEqualsLater: pressables[0].props.accessibilityLabel === texts[2].props.children,
      closeHitSlop: pressables[0].props.hitSlop,
      closePadding: styleOf(pressables[0]).padding,
      laterMinHeight: styleOf(pressables[1]).minHeight ?? null,
      laterPaddingVertical: styleOf(pressables[1]).paddingVertical,
      restartMinHeight: styleOf(pressables[2]).minHeight ?? null,
      restartPaddingVertical: styleOf(pressables[2]).paddingVertical,
      actionsFlexWrap: actionsRow?.props?.style?.flexWrap ?? null,
    };
    visBanner.unmount();
  }
  emit("E_BANNER_LAYOUT_HOOKS_A11Y", { hiddenReturnsNull: hiddenTree === null, hiddenBannerHookCalls, doubleTapInstallCalls: nativeInstallCalls, localeMetrics });

  // G2: iOS no-op
  platformOS = "ios";
  nativeCheckCalls = 0; nativeStartCalls = []; nativeInstallCalls = 0;
  const iosCheck = await service.checkAppUpdate();
  await service.startAppUpdate({ immediate: false });
  service.completeFlexibleUpdate();
  service.addUpdateStatusListener(() => {})();
  emit("G2_IOS_NOOP", { iosCheck, nativeCheckCalls, nativeStartCalls: nativeStartCalls.length, nativeInstallCalls });

  // A: SQLite & ledger isolation
  assert.equal(dbStatementsDuringUpdates, 0);
  assert.deepEqual(sqlite.prepare("SELECT * FROM accounts ORDER BY id").all(), accountsBefore);
  assert.deepEqual(sqlite.prepare("SELECT * FROM transactions ORDER BY id").all(), ledgerBefore);
  emit("A_SQLITE_LEDGER_ISOLATION", { migrations: journal.entries.length, dbStatementsDuringUpdates, accountsUnchanged: accountsBefore.length, transactionsUnchanged: ledgerBefore.length });
  sqlite.close();
})().catch((err) => { console.error(err); process.exit(1); });
```
