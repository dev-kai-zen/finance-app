# Security / App Lock audit — v1.8.0

**Date:** December 3, 2026 — Asia/Manila

**Reviewed commit:** `0b44c3c1cfb43236fc8572118368ac82b7841f8a`

**Working tree:** Clean before investigation. This pass adds only this report.

**Stage:** **Feature audit sign-off complete (December 3, 2026).** `SEC-F01`–`SEC-F10` fixed at code/host level with durable regressions and `Q-SEC01`–`Q-SEC05` settled or accepted; §7 native layout/keyboard/TalkBack–VoiceOver matrix, hardware Keystore/BiometricPrompt smoke test, and release-build 60–120fps profiling recorded as **accepted deferrals** for global release QA.

**Result:** **READY FOR FEATURE AUDIT SIGN-OFF (§7 & FPS Accepted Deferral).** All ten findings (`SEC-F01`–`SEC-F10`, including three P1 defects) and all five product/policy questions (`Q-SEC01`–`Q-SEC05`) are resolved or settled at code/host level with durable regressions passing (**112/112 passed, 0 failed** across 18 security, app-updates, settings, local-backup, google-drive-backup, gestures, and search suites; `npx tsc --noEmit` exit 0; `npm run validate:translations` exit 0 with `en: 3378`, `fil: 3378`, `es: 3378`). No financial ledger corruption was found: all Security operations execute **0 SQLite statements** and preserve every ledger column and balance. The §7 physical-device layout/keyboard/TalkBack–VoiceOver matrix, real-device Keystore/BiometricPrompt/Play Store hardware checks, and release-build 60–120fps profiling were **not executed** on physical hardware and are **explicitly accepted as deferred** for global release QA; this does not claim native rendering, screen-reader, or device frame-rate certification.

This documentation-only audit follows [AUDIT_CHECKLIST.md](../AUDIT_CHECKLIST.md) and [AGENTS.md](../../AGENTS.md), Sections 17–21. No production code, permanent tests, dependencies, migrations, release notes, application versions, or commits changed. The four pre-change answers below describe proposed corrections; none has been implemented or accepted by this report. Layout and accessibility checks remain in this unified document.

The exact [Expo SDK 57 reference](https://docs.expo.dev/versions/v57.0.0/), [LocalAuthentication reference](https://docs.expo.dev/versions/v57.0.0/sdk/local-authentication/), [SecureStore reference](https://docs.expo.dev/versions/v57.0.0/sdk/securestore/), [Crypto reference](https://docs.expo.dev/versions/v57.0.0/sdk/crypto/), and installed package TypeScript definitions were consulted. The project declares Expo `~57.0.25`, `expo-local-authentication` `~57.0.3`, `expo-secure-store` `~57.0.4`, `expo-crypto` `~57.0.3`, React Native `0.86.3`, and app version `1.8.0`.

## 1. Existing audit inventory and priority

Checked all **22 existing Markdown documents under `audits/`**: the checklist, 19 feature audit reports, the localization catalog refactor plan, and the historical text-layout review. This review compared recorded scope, sign-off status, evidence limits, and next-feature recommendations; it is a coverage inventory, not a rerun of earlier audits.

| Existing document | Recorded status / relevance to priority |
| --- | --- |
| [Checklist](../AUDIT_CHECKLIST.md) | Governs audit workflow, independent fixtures, lifecycle/recovery, 60–120fps performance, and unified native layout checks. |
| [Accounts](accounts-audit-v1.8.0.md) | Signed off as recorded; consumes `appLockLifecycle.withLockSuspended` for CSV export dialogs. |
| [Transactions](transactions-audit-v1.8.0.md) | Signed off as recorded; consumes `appLockLifecycle.withLockSuspended` for CSV export and attachment pickers. |
| [Dashboard](dashboard-audit-v1.8.0.md) | Ready as recorded; mounts behind `AppLockGate` when locked. |
| [Google Drive Backup](google-drive-backup-audit-v1.8.0.md) | Signed off as recorded; consumes `appLockLifecycle` for sign-in suspension, Quick Sync deferral, and conflict modal gating. |
| [Categories](categories-audit-v1.8.0.md) | Functional sign-off with native/performance follow-up recorded. |
| [Budgets](budgets-audit-v1.8.0.md) | Signed off as recorded; BUD-F01–F14 resolved. |
| [Credit Cards](credit-cards-audit-v1.8.0.md) | Signed off as recorded; release-candidate checks remain tracked separately. |
| [Scheduled Transactions](scheduled-transactions-audit-v1.8.0.md) | Signed off as recorded with documented scale/polish deferrals. |
| [Calendar](calendar-audit-v1.8.0.md) | Signed off as recorded; CAL-F01–F12 resolved. |
| [Subscriptions](subscriptions-audit-v1.8.0.md) | Signed off as recorded; SUB-F01–F09 resolved. |
| [Reports](reports-audit-v1.8.0.md) | Signed off as recorded; REP-F01–F14 resolved. |
| [Goals](goals-audit-v1.8.0.md) | Code sign-off with physical-device verification pending. |
| [Data Import](data-import-audit-v1.8.0.md) | Code sign-off with physical-device verification pending; consumes `appLockLifecycle.withLockSuspended` for document pickers. |
| [Local Backup](local-backup-audit-v1.8.0.md) | Code sign-off with physical-device verification pending; consumes `appLockLifecycle.withLockSuspended` for share/pick dialogs. |
| [Global Search / Quick Entry](global-search-quick-entry-audit-v1.8.0.md) | Code sign-off with physical-device verification pending; consumes `useAppLock().isLocked` to close/suppress Quick Entry while locked and links to `settingsSecurity`. |
| [Notifications / Reminders / Widgets](notifications-reminders-widgets-audit-v1.8.0.md) | Code-level sign-off with native delivery/launcher checks pending. |
| [Settings](settings-audit-v1.8.0.md) | Code-level sign-off; hosts the Security row and `SecuritySettingsModal`, explicitly excluding full Security/App Lock certification. |
| [Currencies](currencies-audit-v1.8.0.md) | Feature audit sign-off complete (Dec 2, 2026) with §7 & FPS accepted deferrals. |
| [Localization](localization-audit-v1.8.0.md) | Latest signed-off feature audit (Dec 3, 2026) with §7 & FPS accepted deferrals; explicitly names **Security/App Lock** next. |
| [Localization Refactor Plan](localization-refactor-v1.8.0.md) | Supporting catalog split plan; implemented and verified inside the Localization audit. |
| [Historical layout review](text-layout-review-v1.8.0.md) | Older revisit table retained unchanged; superseded for new audits by unified layout auditing inside each feature report. |

**Selected priority: Security / App Lock (`src/modules/security/`).** It is the next uncovered priority feature explicitly named by [localization-audit-v1.8.0.md](localization-audit-v1.8.0.md) and [text-layout-review-v1.8.0.md](text-layout-review-v1.8.0.md). It gates access to the entire financial application at the root layout, owns irreversible Emergency Reset recovery, coordinates OS picker/share suspensions across 8 feature modules, and had no dedicated feature audit.

**Remaining fresh-feature queue:** Onboarding → Notes → Chat with Kai → Pro / Ads & Support Development → remaining catalogs/support features (Labels, Hex Colors, App Updates, Monitor, Developer Message, Version History, and Walkthrough). This is a risk-based sequence, not a claim that unaudited features currently fail.

## 2. Expected contracts, ownership, and data relationships

1. **Fail-closed & durable credentials:** When a password is set, cold start and background return must lock reliably without exposing financial screens or failing open on transient Keystore/Keychain errors. Password writes and deletes must never report success while leaving torn `hash`/`salt` pairs or surviving hashes in native storage.
2. **Offline-first & ledger isolation:** All security state lives in device-encrypted `SecureStore` (`kaizen_security_*`), never in SQLite or cloud sync. Normal password/biometric actions execute zero SQLite queries and never alter accounts, transactions, FX snapshots, or balances.
3. **Truthful recovery & Emergency Reset:** Biometric password reset/removal requires one verified biometric check (never double prompts). Emergency Reset wipes local financial data, clears all security credentials, unlocks `appLockLifecycle`, and transitions cleanly to fresh onboarding without racing `DatabaseProvider` remount.
4. **Authorized OS dialog suspension:** `appLockLifecycle.withLockSuspended(...)` prevents locking during authorized native pickers, share sheets, Google Sign-In, and in-app biometric prompts while unlocked, and reliably resumes locking afterward (including on thrown errors or crashed intents via the 3-minute safety timeout).
5. **Cross-feature & Pro boundaries:** Only `@/modules/security` public exports are imported by other modules. Setting a new password or enabling biometrics gates on Pro (`useProStatus`); removing/changing an existing password or disabling biometrics remains accessible even if Pro lapses so users are never trapped.
6. **Localization, accessibility & containment:** Every prompt, label, validation error, and biometric error renders in English, Filipino, and Spanish without raw internal error codes or hardcoded English overrides. All touch targets meet ≥44×44px, modals dismiss the keyboard cleanly, and every surface remains usable at 320dp and 200% system text scale with the keyboard open.
7. **60–120fps runtime discipline:** Shared lock state does not multiply native Keystore/LocalAuthentication bridge calls across every mounted gate, closed modals mount zero domain hooks, and unlock/settings transitions stay within the 8.3–16.6ms JS frame budget.

| Surface / owner | Execution path and consumers |
| --- | --- |
| Root gate | [Root layout](../../src/app/_layout.tsx) wraps `<OnboardingGate>` and the full app inside `<AppLockGate>` ([app-lock-gate.tsx](../../src/modules/security/components/app-lock-gate.tsx)) → `useAppLock()` → full-screen `<Modal>` hosting `<LockScreen />` ([lock-screen.tsx](../../src/modules/security/components/lock-screen.tsx)). |
| Settings & Search entry | [SettingsScreen](../../src/modules/settings/screens/settings-screen.tsx) (and Search catalog `setting_security` → `/settings?target=settingsSecurity&openModal=true`) opens `<SecuritySettingsModal>` ([security-settings-modal.tsx](../../src/modules/security/components/security-settings-modal.tsx)) → `useSecuritySettings()` → `<PasswordFormModal>` ([password-form-modal.tsx](../../src/modules/security/components/password-form-modal.tsx)) and `<ProFeatureModal>`. |
| Lock recovery | `<LockScreen>` → `<ForgotPasswordModal>` ([forgot-password-modal.tsx](../../src/modules/security/components/forgot-password-modal.tsx)) → `authenticateWithBiometrics` / `setPassword` (Option 1) or `resetAppData()` + `clearAllSecurityCredentials()` + `appLockLifecycle.unlock()` (Option 3 Emergency Reset). |
| Services & crypto | [security-state.service.ts](../../src/modules/security/services/security-state.service.ts), [security-crypto.service.ts](../../src/modules/security/services/security-crypto.service.ts) (`expo-crypto`), [biometrics.service.ts](../../src/modules/security/services/biometrics.service.ts) (`expo-local-authentication`), [app-lock-lifecycle.service.ts](../../src/modules/security/services/app-lock-lifecycle.service.ts) (`AppState`). |
| Persistence | [secure-storage.repository.ts](../../src/modules/security/repositories/secure-storage.repository.ts) → `expo-secure-store` keys: `kaizen_security_password_hash`, `kaizen_security_password_salt`, `kaizen_security_biometrics_enabled`, `kaizen_security_auto_lock_timeout_ms`. In-memory `Map` fallback for web/unavailable environments. Zero SQLite tables or Drizzle migrations. |
| Cross-module lock readers | `useAppLock()` in `AppLockGate`, `LockScreen`, `DeveloperMessageGate`, `VersionHistoryGate`, and `QuickEntryProvider`; `appLockLifecycle.subscribe` / `getIsLocked()` in `QuickSyncProcessor` and `QuickSyncConflictModal`. |
| Cross-module suspension callers | `appLockLifecycle.withLockSuspended(...)` in `export-accounts-csv.service.ts`, `import-files.service.ts`, `google-drive-auth.service.ts`, `pick-local-backup.service.ts`, `share-local-backup.service.ts`, `use-note-attachments.ts`, `share-app.service.ts`, `transaction-attachment-manager-modal.tsx`, `use-transaction-attachments.ts`, and `export-transactions-csv.service.ts`. |
| Module boundaries | **Clean in production:** Zero production deep imports into `@/modules/security/*`; Security imports only public barrels `@/modules/pro` and `@/modules/settings`. (One Settings test file deep-imports `security-settings-modal`.) |

## 3. Action and state review

| Action / state | Current behavior and disposition |
| --- | --- |
| Cold launch (`!isReady`) | `AppLockGate` holds a solid themed `<View>` until `useAppLock` finishes `refreshState()` + `appLockLifecycle.initialize()`. If `init()` rejects, `isReady` stays `false` permanently (`SEC-F03`). |
| Cold launch (password set) | `appLockLifecycle.isLocked` defaults `true`; `AppLockGate` mounts `{children}` AND full-screen `<Modal>` with `<LockScreen />`. Hardware Back is blocked via empty `onRequestClose`. `LockScreen` remounts a separate `useAppLock()`, causing biometric card pop-in (`SEC-F06`) and mounts `InAppUpdateProcessor` / Dashboard behind the modal (`SEC-F10`). |
| Background / Foreground resume | `AppState "background"` records `lastBackgroundTime` without locking; `"active"` awaits 3 async `SecureStore` reads before calling `this.lock()`, creating an unlocked flash frame (`SEC-F03`). |
| Authorized OS pickers / share / Google Sign-In | `withLockSuspended` increments ref-counted `suspensionCount`, arms a 3-minute safety timer, and grants a 2.5s post-suspension grace window (cleared on subsequent genuine `"background"`). Covered by 10 Google Drive auth tests + security lifecycle test. |
| Biometric prompt while unlocked | `setBiometricsEnabled(true)` and `PasswordFormModal` biometric change/remove do **not** call `withLockSuspended`; on Android, `inactive` → `active` locks the app immediately (`SEC-F03`). |
| Password unlock (valid / wrong) | Valid password unlocks and unmounts `LockScreen`. Wrong password renders hardcoded English `"Incorrect password."` in all locales (`SEC-F05`). No attempt throttling/cooldown (`SEC-F08`). `onSubmitEditing` is not guarded by `submitting` (`SEC-F07`). |
| Biometric unlock (auto & manual) | Auto-triggers 200ms after `LockScreen` detects eligible biometrics. Manual tap has no in-flight guard (`SEC-F07`). Native prompt/fallback/cancel strings are hardcoded English (`SEC-F05`). |
| Set / Change / Remove password | Free users see `ProFeatureModal` on Set Password or Enable Biometrics; Change/Remove remain open if password was previously set. UI allows `"    "` into service; service allows 1-char `"a"` (`SEC-F07`). `PasswordFormModal` leaks password visibility toggles across close/reopen (`SEC-F07`). |
| Remove password via biometrics | Prompts for biometrics **twice** (wrong "Reset" copy in modal, then hardcoded English in `removePasswordWithBiometrics`) (`SEC-F04`). |
| Forgot Password → Biometric Reset | Prompts biometrics; on cancel/lockout shows raw `"user_cancel"` / `"lockout"` code (`SEC-F05`). On success, advances to `new_password` stage, saves password via `skipCurrentPasswordVerification`, unlocks, and closes. |
| Forgot Password → Emergency Reset | Requires typing `RESET` (case-insensitive trimmed). Calls `resetAppData()` *before* `clearAllSecurityCredentials()` and `appLockLifecycle.unlock()`, racing with `announceDatabaseReplacement()` remount; modal stays dismissible while `busy` (`SEC-F02`). |
| Native SecureStore I/O errors | Read errors silently fail open (`isPasswordSet: false`); partial write errors leave mismatched hash/salt and permanently lock out the user; delete errors leave zombie hashes (`SEC-F01`). |
| Database restore / normal Reset | `SecureStore` lives outside SQLite, so Local/Drive restore and normal Settings `resetAppData()` preserve existing App Lock credentials (see policy question `Q-SEC01`). |

## 4. Executed validation and independent fixtures

Host: Windows PowerShell, Node `v22.23.5`, SQLite `3.54.1`. Existing test suites, TypeScript compiler, and translation validator were run directly. Disposable host probes (Appendices A & B) exercised actual production `secure-storage.repository.ts`, `security-crypto.service.ts`, `biometrics.service.ts`, `security-state.service.ts`, `app-lock-lifecycle.service.ts`, `use-app-lock.ts`, `LockScreen`, `SecuritySettingsModal`, `PasswordFormModal`, and `ForgotPasswordModal` against controlled native bridge mocks and a migrated 54-migration in-memory SQLite database. Native OS Keystore/Keychain hardware, BiometricPrompt UI, React Native renderer, keyboard geometry, and device frame timings were stubbed and are not certified by these host probes.

| Check | Executed result / limitation |
| --- | --- |
| TypeScript (`npx tsc --noEmit`) | **Passed, exit 0.** |
| Translation validator (`npm run validate:translations`) | **Passed, exit 0** (`en: 3359`, `fil: 3359`, `es: 3359`; `security` namespace has 70 leaf keys per locale). |
| Existing security + consumer suites (7 files) | **56/56 passed, 0 failed** (`security.test.cjs`, `google-drive-auth.test.cjs`, `shake-suppression.test.cjs`, `quick-entry-lifecycle.test.cjs`, `settings-render-and-modal-bounds.test.cjs`, `reset-data-reentry.test.cjs`, `search.test.cjs`). |
| Probe A: `SecureStore` read/write/delete faults | Read error on `PASSWORD_HASH` → `isPasswordSet: false` (**fail-open**). Write error on `PASSWORD_SALT` during change → `setPassword` returned `success: true`, while both `verifyCurrentPassword(new)` and `verifyCurrentPassword(old)` returned `false` (**permanent self-lockout**). Delete error on `PASSWORD_HASH` → `removePassword` returned `success: true`, while `isPasswordSet` remained `true` (**zombie password**). `SEC-F01`. |
| Probe B: Biometric password removal flow | `SecuritySettingsModal` → `PasswordFormModal (mode="remove")` → tap biometric remove triggered **`promptCount: 2`**: Prompt 1 `"Verificar Fingerprint para restablecer"` (`cancelLabel: "Cancel"`), Prompt 2 `"Verify fingerprint to remove password"` (`cancelLabel: "Cancel"`). `SEC-F04`, `SEC-F05`. |
| Probe C: Android biometric prompt while unlocked | With `Platform.OS = "android"` and unlocked session (`autoLockTimeoutMs: 0`), `setBiometricsEnabled(true)` simulating Android `inactive` → `active` during `authenticateAsync` returned `enableBiometricsSuccess: true` AND flipped `appLockLifecycle.getIsLocked()` to **`true`**. `SEC-F03`. |
| Probe D: Emergency Reset replacement race | `ForgotPasswordModal` calling `resetAppData()` (scheduling `setTimeout(..., 0)` replacement) before `clearAllSecurityCredentials()` (20ms delay): remounted `AppLockGate` observed `isPasswordSet: true` and `isLocked: true`; unmounted modal recorded 1 post-unmount state write and fired both `onUnlockSuccess()` and `onClose()` after unmount. `SEC-F02`. |
| Probe E: 5-consumer `useAppLock()` fan-out | Mounting 5 simultaneous `useAppLock()` hooks executed **30 native bridge calls** (`15 SecureStore.getItemAsync + 15 LocalAuthentication.*`); one `setBiometricsEnabled(true)` mutation triggered **36 native bridge calls** (`18 + 18`). `SEC-F06`. |
| Probe F: `es` error masking & raw biometric codes | In Spanish (`es`), `LockScreen` wrong password rendered **`"Incorrect password."`** instead of `"Contraseña incorrecta. Inténtalo de nuevo."`. `ForgotPasswordModal` biometric cancel rendered raw **`"user_cancel"`** instead of `"Escaneo biométrico cancelado. Por favor ingresa tu contraseña para desbloquear."`. `SEC-F05`. |
| Probe G & G2: Validation drift & modal state leak | `setPassword("    ")` returned `{ success: false, error: "Password cannot be empty." }` (passes UI `length >= 4`); `setPassword("a")` returned `{ success: true }` and verified. Closing `PasswordFormModal` cleared `newPassword` (`""`) but left `showNew` unmasked (`secureTextEntry: false`) on reopen. `SEC-F07`. |
| Probe H: Background & async resume flash | After `"background"`, `getIsLocked()` remained `false`; synchronously upon `"active"` before async `SecureStore` reads resolved, `getIsLocked()` remained `false`, flipping to `true` only after the 15ms async reads completed. `SEC-F03`. |
| Probe I: Independent 54-migration ledger fixture | Opening PHP 1,000 + income 250 − expense 100 + expense refund 20 − USD converted expense PHP 56 (`original: -100`, `rate: 560000`) = **PHP 1,114 (`111400` minor units)**. Full Security lifecycle (set/verify/biometrics/change/remove/clear) executed **0 SQLite statements** and preserved all 4 transaction rows and balance identically. |
| Probe J: Security catalog scan (`en`/`fil`/`es`) | 70 leaf keys per locale; longest labels observed in Spanish (`"Contraseña de la aplicación"`, `"Borrar todo y desbloquear"`, `"Guardar y desbloquear"`) and Filipino (`"Nakalimutan ang kasalukuyan? I-verify gamit ang %{biometric}"`). |
| Probe K: Crypto timing & Unicode inputs | 50 `hashPassword` calls median **0.0104 ms** (~10 µs) on host Node crypto; 32-char hex salt, 64-char hex SHA-256 digest; 1,088-char Unicode/emoji password hashed and verified cleanly. `SEC-F08`. |

## 5. Prioritized findings and mandatory four-question gates

| ID | Priority / evidence | Finding |
| --- | --- | --- |
| SEC-F01 | **P1 [FIXED] — executed service/repository probe + source** | `SecureStorageRepository` swallows native `SecureStore` failures into volatile `memoryStore`, causing fail-open reads, torn hash/salt lockouts, and zombie passwords. |
| SEC-F02 | **P1 [FIXED] — executed component/lifecycle probe + source** | Emergency Reset clears credentials and unlocks *after* `resetAppData()` schedules `DatabaseProvider` remount, racing remounted `AppLockGate` and firing post-unmount callbacks; modal can be dismissed mid-reset. |
| SEC-F03 | **P1 [FIXED] — executed lifecycle/service probe + source** | Unlocked biometric prompts omit `withLockSuspended` (Android self-lock); async `"active"` reads create an unlocked flash frame & unmasked background snapshot; `useAppLock` `init()` lacks error recovery and `initialize()` lacks in-flight dedupe. |
| SEC-F04 | **P2 [FIXED] — executed component/service probe + source** | Removing a password with biometrics from `SecuritySettingsModal` triggers two consecutive biometric prompts with mismatched/English copy. |
| SEC-F05 | **P2 [FIXED] — executed component/service probe + source** | Hardcoded English service errors, English `biometricLabel` / OS prompt strings, and raw Expo biometric error codes mask `en`/`fil`/`es` localization. |
| SEC-F06 | **P2 [FIXED] — executed hook fan-out probe + source** | Five independent `useAppLock()` hooks trigger 30–36 native bridge calls per mount/change and `LockScreen` biometric pop-in; `useSecuritySettings()` lacks config subscription, unmount/stale guards, and runs unused biometric checks on `SettingsScreen`. |
| SEC-F07 | **P2 [FIXED] — executed service/component probe + source** | Validation drift (`"    "` vs 1-char password), leaked `show*` toggles and missing close/mode reset in `PasswordFormModal`/`ForgotPasswordModal`, hooks before visibility guard, missing `useRegisterActiveModal`, and unguarded `LockScreen` re-entry. |
| SEC-F08 | **P2 [FIXED] — source + host crypto timing** | Single-round unslowed SHA-256 (~0.01ms), non-constant-time comparison, zero failed-attempt throttling, and backup-migratable Keychain/Android backup settings. |
| SEC-F09 | **P2 [FIXED] — source-confirmed layout/a11y/touch risks; §7 native verification pending** | Non-scrollable `LockScreen` on Android, fixed 40–52px heights, undersized (<44×44) close/back/eye/forgot targets, missing `Keyboard.dismiss()`, unbounded title/badge/button rows, and incomplete screen-reader roles/labels. |
| SEC-F10 | **P3 [FIXED] — source-confirmed consumer interaction** | `InAppUpdateProcessor` triggers update checks/dialogs without checking `isLocked`, and full app subtree mounts behind `AppLockGate` while locked. |

### SEC-F01 — P1 [FIXED] — Silent `SecureStore` error fallback causes fail-open bypass, torn-write lockout, and zombie passwords

1. **Actual problem:** Probe A proved three failure modes when native `SecureStore` throws on an available device: (a) a read error on `PASSWORD_HASH` returns `isPasswordSet: false` (unlocking the app without authentication); (b) a write error on `PASSWORD_SALT` while `PASSWORD_HASH` succeeds reports `{ success: true }` and permanently locks out both the old and new password; (c) a delete error on `PASSWORD_HASH` reports `{ success: true }` while leaving the old hash active in native storage.
2. **Cause/path:** [secure-storage.repository.ts](../../src/modules/security/repositories/secure-storage.repository.ts), lines 23–65, catches native `SecureStore` errors and silently falls through to `memoryStore` even when `isSecureStoreAvailable()` returned `true`. [security-state.service.ts](../../src/modules/security/services/security-state.service.ts), lines 111–114, writes `PASSWORD_HASH` and `PASSWORD_SALT` as two separate unbundled keys via `Promise.all`, making partial failure possible.
3. **Smallest reasonable fix:** Reserve `memoryStore` strictly for environments where `SecureStore` is genuinely unavailable (`Platform.OS === "web"` or `isAvailableAsync() === false`), and propagate native I/O errors from `getSecureItem`/`setSecureItem`/`deleteSecureItem`. Store password salt and hash together in a single atomic value (e.g. versioned `${salt}:${hash}` under one key while keeping backward-compatible read support for legacy separate `PASSWORD_SALT`), so a password update can never tear salt from hash. Treat native read failures during `appLockLifecycle` initialization/resume as fail-closed (or surface an explicit retryable error state rather than silently unlocking).
4. **Regression proof:** Add fault-injection tests in `security.test.cjs` for native `getItemAsync`, `setItemAsync`, and `deleteItemAsync` rejections: verify failed reads never silently return `isPasswordSet: false`, failed password saves return `{ success: false }` without corrupting the prior credential, legacy split-key credentials still verify and migrate cleanly on change, and failed deletes report failure without clearing `isPasswordSet`.
5. **Resolution (FIXED — December 3, 2026):**
   - Updated [secure-storage.repository.ts](../../src/modules/security/repositories/secure-storage.repository.ts) to introduce `SecureStorageError`, restrict volatile `memoryStore` strictly to `Platform.OS === "web"` or `SecureStore.isAvailableAsync() === false`, and propagate native read/write/delete (and availability-check) errors instead of silently falling back.
   - Updated [security-state.service.ts](../../src/modules/security/services/security-state.service.ts) and [security.types.ts](../../src/modules/security/types/security.types.ts) to commit password credentials atomically as a single versioned `v1:${salt}:${hash}` record under `PASSWORD_HASH` (with backward-compatible reads for legacy split `PASSWORD_HASH` + `PASSWORD_SALT` records and best-effort legacy salt cleanup after commit), delete `PASSWORD_HASH` first before secondary cleanup keys in `removePassword` / `removePasswordWithBiometrics` / `clearAllSecurityCredentials`, and surface structured `errorCode: "storage_error"` failures without notifying config listeners when native storage fails.
   - Updated [app-lock-lifecycle.service.ts](../../src/modules/security/services/app-lock-lifecycle.service.ts), [use-app-lock.ts](../../src/modules/security/hooks/use-app-lock.ts), [app-lock-gate.tsx](../../src/modules/security/components/app-lock-gate.tsx), and [lock-screen.tsx](../../src/modules/security/components/lock-screen.tsx) to fail closed (`isLocked: true`, `storageError: true`) on native read errors during startup and foreground resume, expose a retryable fail-closed recovery screen (`retryStorageCheck` + Emergency Reset access) without hanging on `!isReady`, and localize storage error feedback across [en/security.ts](../../src/infrastructure/localization/translations/locales/en/security.ts), [fil/security.ts](../../src/infrastructure/localization/translations/locales/fil/security.ts), and [es/security.ts](../../src/infrastructure/localization/translations/locales/es/security.ts).
   - Added five durable `SEC-F01` fault-injection & legacy-migration regression tests in [security.test.cjs](../../src/modules/security/__tests__/security.test.cjs). Validated with `npx tsc --noEmit` (exit 0), `npm run validate:translations` (`en: 3362`, `fil: 3362`, `es: 3362`), and **61/61 passing** across security + all 6 consumer suites. Release notes intentionally skipped per user instruction.

### SEC-F02 — P1 [FIXED] — Emergency Reset races `DatabaseProvider` remount and permits mid-reset dismissal

1. **Actual problem:** Probe D proved that `ForgotPasswordModal` calls `clearAllSecurityCredentials()` and `appLockLifecycle.unlock()` *after* `resetAppData()` schedules `setTimeout(..., 0)` → `announceDatabaseReplacement()`. When credential deletion takes >0ms, the remounted `AppLockGate` still observes `isPasswordSet: true` and `isLocked: true`, and the unmounted modal executes state writes plus `onUnlockSuccess()` / `onClose()`. Additionally, if `clearAllSecurityCredentials()` fails after `resetAppData()`, financial data is erased while the user stays locked out; and the modal's scrim, close button, and `onRequestClose` remain active while `busy === true`.
2. **Cause/path:** [forgot-password-modal.tsx](../../src/modules/security/components/forgot-password-modal.tsx), lines 157–169, executes `await resetAppData(); await clearAllSecurityCredentials(); appLockLifecycle.unlock();` without a mounted ref or ordering coordination, and lines 175/187/229 allow closing while `busy`. [reset-app-data.service.ts](../../src/modules/settings/services/reset-app-data.service.ts), lines 64–68, immediately schedules `announceDatabaseReplacement()` via `setTimeout(..., 0)`.
3. **Smallest reasonable fix:** Encapsulate emergency reset in a focused Security service (e.g. `performEmergencyReset()` in `security-state.service.ts`) or coordinate order so credential clearing + `appLockLifecycle.unlock()` complete *before* (or atomically ahead of) database replacement announcement, or ensure `clearAllSecurityCredentials()` + `appLockLifecycle.unlock()` run before `resetAppData()` (after `RESET` confirmation, rolling back nothing only if clear fails before data wipe—preventing wiped-yet-locked devices!). Guard modal state updates with `isMountedRef` and block `onRequestClose`/scrim/close/back while `busy === true`.
4. **Regression proof:** Add an actual `ForgotPasswordModal` + `resetAppData` test with delayed `SecureStore.deleteItemAsync` and `announceDatabaseReplacement()` remount: verify credentials are cleared and `appLockLifecycle.getIsLocked() === false` *before* replacement remount, zero post-unmount callbacks/state writes fire, failed credential clear aborts before wiping SQLite, and dismissal is blocked while `busy`.
5. **Resolution (FIXED — December 3, 2026):**
   - Extended [reset-app-data.service.ts](../../src/modules/settings/services/reset-app-data.service.ts) (re-exported via [settings/index.ts](../../src/modules/settings/index.ts)) with backward-compatible `ResetAppDataOptions.beforeAnnounceReplacement`, invoked after the SQLite wipe and managed-file cleanup succeed and **before** `setTimeout(() => announceDatabaseReplacement(), 0)` is scheduled.
   - Added focused service [emergency-reset.service.ts](../../src/modules/security/services/emergency-reset.service.ts) (`performEmergencyReset()`, exported via [security/index.ts](../../src/modules/security/index.ts)) with in-flight promise deduplication, clearing all security credentials and unlocking `appLockLifecycle` inside `beforeAnnounceReplacement`. This simultaneously prevents a failed data wipe from bypassing App Lock, eliminates the remount race against `SecureStore.deleteItemAsync`, and suppresses premature remount on `SecureStorageError` so the user can retry cleanly in-modal.
   - Hardened [forgot-password-modal.tsx](../../src/modules/security/components/forgot-password-modal.tsx) to delegate emergency reset to `performEmergencyReset()`, guard post-unmount state writes/callbacks with `isMountedRef`, prevent rapid double-submits with synchronous `inFlightRef`, dismiss the keyboard on submit/close/back, block `Modal.onRequestClose`, scrim, header close `X`, and header Back while `busy`, and render localized `security.secureStorageError` on storage failure.
   - Added 5 durable regressions in [emergency-reset.test.cjs](../../src/modules/security/__tests__/emergency-reset.test.cjs). Validated with `npx tsc --noEmit` (exit 0), `npm run validate:translations` (`3362/3362/3362`), and **66/66 passing** across security, emergency reset, Settings reset reentry, and all consumer suites. Release notes intentionally skipped per user instruction.

### SEC-F03 — P1 [FIXED] — Android biometric prompt self-locks, async resume flashes unlocked UI, and `init()` can stall

1. **Actual problem:** (a) Probe C proved that enabling biometrics (`setBiometricsEnabled(true)`) on Android while unlocked flips `appLockLifecycle.getIsLocked()` to `true` when the OS BiometricPrompt triggers `inactive` → `active`. (b) Probe H proved `getIsLocked()` remains `false` while backgrounded and synchronously on `"active"` while awaiting 3 `SecureStore` reads, exposing an unlocked flash frame before `<LockScreen>` renders. (c) `appLockLifecycle.initialize()` has no in-flight promise deduplication, and `useAppLock()`'s `void init()` has no `catch`, leaving `AppLockGate` permanently stuck on a blank screen (`!isReady`) if startup reading rejects.
2. **Cause/path:** [biometrics.service.ts](../../src/modules/security/services/biometrics.service.ts) / [security-state.service.ts](../../src/modules/security/services/security-state.service.ts) / [password-form-modal.tsx](../../src/modules/security/components/password-form-modal.tsx) invoke `LocalAuthentication.authenticateAsync` without `appLockLifecycle.withLockSuspended(...)`. [app-lock-lifecycle.service.ts](../../src/modules/security/services/app-lock-lifecycle.service.ts), lines 19–29 and 121–162, caches no config for synchronous lock decisions on background/resume and does not coalesce concurrent `initialize()` calls. [use-app-lock.ts](../../src/modules/security/hooks/use-app-lock.ts), lines 66–75, does not catch rejections inside `init()`.
3. **Smallest reasonable fix:** Wrap unlocked `authenticateWithBiometrics()` calls (or centralize suspension inside `authenticateWithBiometrics` when `!appLockLifecycle.getIsLocked()`) with `appLockLifecycle.withLockSuspended(...)`. Cache the latest `SecurityConfig` inside `appLockLifecycle` (kept fresh via `subscribeSecurityConfigChanged`) so `"background"` (when `autoLockTimeoutMs === 0` and not suspended) or `"active"` can call `this.lock()` **synchronously** without awaiting `SecureStore` before hiding the UI. Deduplicate `initialize()` via an in-flight promise and wrap `useAppLock` `init()` in `try/catch` with safe fail-closed recovery.
4. **Regression proof:** Add tests for Android `inactive` → `active` during `setBiometricsEnabled(true)` and `PasswordFormModal` biometric change/remove (assert `isLocked` stays `false`, and genuine backgrounding afterward still locks); synchronous lock state on background/active without waiting for async `SecureStore`; concurrent `initialize()` calls executing one read; and startup error handling in `useAppLock` never leaving `isReady` permanently `false`.
5. **Resolution (FIXED — December 3, 2026):**
   - Added zero-cycle `setBiometricPromptGuard` in [biometrics.service.ts](../../src/modules/security/services/biometrics.service.ts) (re-exported via [security-state.service.ts](../../src/modules/security/services/security-state.service.ts) as `registerBiometricPromptGuard` so `app-lock-lifecycle.service.ts` preserves its exact dependency graph). Registered in [app-lock-lifecycle.service.ts](../../src/modules/security/services/app-lock-lifecycle.service.ts) so every unlocked `authenticateWithBiometrics()` call runs inside `withLockSuspended(...)`, preventing Android `BiometricPrompt` `inactive` → `active` self-locking while preserving immediate locking on genuine backgrounding afterward.
   - Updated `notifySecurityConfigChanged(patch?)` in [security-state.service.ts](../../src/modules/security/services/security-state.service.ts) to publish synchronous config patches (zero extra `SecureStore` reads), and cached `SecurityConfig` inside [app-lock-lifecycle.service.ts](../../src/modules/security/services/app-lock-lifecycle.service.ts) so `"background"` (when `autoLockTimeoutMs === 0` and not suspended) and `"active"` (when timeout elapsed) call `this.lock()` **synchronously** before awaiting `SecureStore` reconciliation.
   - Added `initializePromise` in-flight deduplication in [app-lock-lifecycle.service.ts](../../src/modules/security/services/app-lock-lifecycle.service.ts) (pairing with `useAppLock()`'s `try/catch/finally` startup recovery added in `SEC-F01`).
   - Added 3 durable regressions in [app-lock-lifecycle-f03.test.cjs](../../src/modules/security/__tests__/app-lock-lifecycle-f03.test.cjs) and added `appLockLifecycle.resetSuspension()` isolation in [security.test.cjs](../../src/modules/security/__tests__/security.test.cjs). Validated with `npx tsc --noEmit` (exit 0) and **69/69 passing** across all 9 security, Settings, Google Drive Auth, Gestures, and Search suites. Release notes intentionally skipped per user instruction.

### SEC-F04 — P2 [FIXED] — Removing password with biometrics prompts the user twice

1. **Actual problem:** Probe B proved that tapping "Forgot password? Remove with Fingerprint" inside `PasswordFormModal` (`mode="remove"`) invokes `LocalAuthentication.authenticateAsync` **twice** in a row: first inside `PasswordFormModal` with `security.verifyBiometricToReset` ("Verify Fingerprint to Reset"), then again inside `removePasswordWithBiometrics()` with hardcoded English `"Verify fingerprint to remove password"`.
2. **Cause/path:** [password-form-modal.tsx](../../src/modules/security/components/password-form-modal.tsx), lines 302–318, runs `authenticateWithBiometrics(...)` itself and then calls `onSubmit({ biometricsVerified: true })`. [security-settings-modal.tsx](../../src/modules/security/components/security-settings-modal.tsx), lines 99–100, forwards `data.biometricsVerified` to `deletePasswordViaBiometrics()` → `removePasswordWithBiometrics()` ([security-state.service.ts](../../src/modules/security/services/security-state.service.ts), line 245), which calls `authenticateWithBiometrics(...)` a second time.
3. **Smallest reasonable fix:** Keep biometric authentication owned in one place: have `PasswordFormModal`'s remove-with-biometrics button invoke `onSubmit({ biometricsVerified: true })` directly (delegating the single prompt to `removePasswordWithBiometrics(promptMessage)`), OR pass localized prompt text into `removePasswordWithBiometrics` without pre-prompting in `PasswordFormModal`. (Keep `change` mode's single pre-verification step consistent and clearly owned.)
4. **Regression proof:** Add an end-to-end component + service test for `SecuritySettingsModal` → `PasswordFormModal (mode="remove")` biometric removal asserting `authenticateAsync` is called **exactly once** with the localized remove prompt, and cancelling that single prompt leaves the password intact with localized feedback.
5. **Resolution (FIXED — December 3, 2026):**
   - Removed the duplicate `authenticateWithBiometrics(...)` call from `PasswordFormModal` (`mode === "remove"`) in [password-form-modal.tsx](../../src/modules/security/components/password-form-modal.tsx) so the button delegates directly to `onSubmit({ biometricsVerified: true })` while preserving `verifyingBiometrics` loading/disable state.
   - Added dedicated localized key `security.verifyBiometricToRemove` across [en/security.ts](../../src/infrastructure/localization/translations/locales/en/security.ts), [fil/security.ts](../../src/infrastructure/localization/translations/locales/fil/security.ts), and [es/security.ts](../../src/infrastructure/localization/translations/locales/es/security.ts), and updated [security-settings-modal.tsx](../../src/modules/security/components/security-settings-modal.tsx) → [use-security-settings.ts](../../src/modules/security/hooks/use-security-settings.ts) → [security-state.service.ts](../../src/modules/security/services/security-state.service.ts) (`removePasswordWithBiometrics(promptMessage?)`) so biometric authentication runs **once** with the localized remove prompt and maps cancel/lockout/storage failures to localized copy (`security.biometricCancelledFallback`, `security.biometricLockoutFallback`, `security.biometricFailedFallback`, `security.secureStorageError`).
   - Added end-to-end component + service regressions in [biometric-remove-f04.test.cjs](../../src/modules/security/__tests__/biometric-remove-f04.test.cjs). Validated with `npx tsc --noEmit` (exit 0), `npm run validate:translations` (`en: 3363`, `fil: 3363`, `es: 3363`), and **71/71 passing** across all 10 security + consumer suites. Release notes intentionally skipped per user instruction.

### SEC-F05 — P2 [FIXED] — Hardcoded English service/biometric copy and raw error codes break `fil`/`es` localization

1. **Actual problem:** Probe F proved that in Spanish (`es`), entering a wrong password on `LockScreen` displays hardcoded English `"Incorrect password."` instead of `"Contraseña incorrecta. Inténtalo de nuevo."`, and cancelling biometrics in `ForgotPasswordModal` displays the raw Expo error code `"user_cancel"`. Additionally, `getBiometricCapabilities()` hardcodes English `"Fingerprint"`, `"Biometrics"`, `"Face ID"`, `"Face Recognition"` into interpolated Filipino/Spanish copy; `authenticateWithBiometrics` hardcodes `"Unlock Kaizen Finance"`, `"Use Password"`, and `"Cancel"`; `security-state.service.ts` returns 15+ hardcoded English error strings rendered directly in `SecuritySettingsModal`/`PasswordFormModal`; and `SecuritySettingsModal` has hardcoded English Pro modal fallbacks.
2. **Cause/path:** [security-state.service.ts](../../src/modules/security/services/security-state.service.ts) returns English prose in `error` fields; [lock-screen.tsx](../../src/modules/security/components/lock-screen.tsx), line 109, uses `result.error ?? t("security.incorrectPassword")` so the truthy English string always wins; [password-form-modal.tsx](../../src/modules/security/components/password-form-modal.tsx), lines 89–91 & 320–323, and [forgot-password-modal.tsx](../../src/modules/security/components/forgot-password-modal.tsx), lines 100–102, render `result.error` directly without mapping `LocalAuthenticationError` codes; [biometrics.service.ts](../../src/modules/security/services/biometrics.service.ts), lines 49–58 & 82–98, uses literal English strings instead of localized keys/parameters.
3. **Smallest reasonable fix:** Return structured error codes (or `TranslationKey`s) from `security-state.service.ts` (preserving `error` for any legacy test or mapping cleanly in hooks/UI), localize biometric type labels (`fingerprint`, `facial`, `biometrics`) and OS prompt/fallback/cancel labels via `en`/`fil`/`es` catalogs (`locales/{en,fil,es}/security.ts`), and extract a tiny shared `resolveBiometricErrorKey(errorCode)` helper inside `src/modules/security/` reused by `LockScreen`, `PasswordFormModal`, and `ForgotPasswordModal`.
4. **Regression proof:** Run `npm run validate:translations` and add `en`/`fil`/`es` tests covering wrong password on `LockScreen`, wrong current password / empty password / biometrics-unavailable in `SecuritySettingsModal` & `PasswordFormModal`, biometric cancel/lockout/failure across all 3 modals, and native prompt arguments (`promptMessage`, `fallbackLabel`, `cancelLabel`).
5. **Resolution (FIXED — December 3, 2026):**
   - Added typed `SecurityErrorCode`, `BiometricLabelType`, `BiometricPromptOptions`, and `SecurityMutationResult` in [security.types.ts](../../src/modules/security/types/security.types.ts), plus pure localization helpers (`normalizeBiometricErrorCode`, `resolveBiometricErrorKey`, `resolveSecurityErrorKey`, `resolveBiometricLabelKey`) in [security-localization.ts](../../src/modules/security/utils/security-localization.ts).
   - Updated [biometrics.service.ts](../../src/modules/security/services/biometrics.service.ts) to emit structured `biometricType` and accept localized `cancelLabel`, and updated [security-state.service.ts](../../src/modules/security/services/security-state.service.ts) to return structured `errorCode`s on every failure path (preserving `error` for backward compatibility) and accept localized `BiometricPromptOptions` (`promptMessage`, `fallbackLabel`, `cancelLabel`).
   - Added 12 localized keys identically across [en/security.ts](../../src/infrastructure/localization/translations/locales/en/security.ts), [fil/security.ts](../../src/infrastructure/localization/translations/locales/fil/security.ts), and [es/security.ts](../../src/infrastructure/localization/translations/locales/es/security.ts), and wired localized biometric labels, OS prompt/fallback/cancel labels, structured error resolution, and Pro modal fallbacks across [lock-screen.tsx](../../src/modules/security/components/lock-screen.tsx), [use-app-lock.ts](../../src/modules/security/hooks/use-app-lock.ts), [use-security-settings.ts](../../src/modules/security/hooks/use-security-settings.ts), [security-settings-modal.tsx](../../src/modules/security/components/security-settings-modal.tsx), [password-form-modal.tsx](../../src/modules/security/components/password-form-modal.tsx), and [forgot-password-modal.tsx](../../src/modules/security/components/forgot-password-modal.tsx).
   - Added multi-locale `en`/`fil`/`es` regressions in [security-localization-f05.test.cjs](../../src/modules/security/__tests__/security-localization-f05.test.cjs) and updated [biometric-remove-f04.test.cjs](../../src/modules/security/__tests__/biometric-remove-f04.test.cjs) to assert localized `Huella digital`, `fallbackLabel`, and `cancelLabel`. Validated with `npx tsc --noEmit` (exit 0), `npm run validate:translations` (`en: 3375`, `fil: 3375`, `es: 3375`), and **75/75 passing** across all 11 security + consumer suites. Release notes intentionally skipped per user instruction.

### SEC-F06 — P2 [FIXED] — Multi-consumer `useAppLock()` bridge fan-out and unguarded `useSecuritySettings()`

1. **Actual problem:** Probe E proved that 5 simultaneous `useAppLock()` mounts (`AppLockGate`, `LockScreen`, `DeveloperMessageGate`, `VersionHistoryGate`, `QuickEntryProvider`) execute **30 native async bridge calls** on mount and **36 calls** on a single security config change. Mounting `LockScreen` inside `AppLockGate` starts with `DEFAULT_CONFIG` (`isBiometricsEnabled: false`), causing the biometric card to pop in asynchronously after initial paint. Separately, `SettingsScreen` calls `useSecuritySettings()` (triggering 3 unused `LocalAuthentication` bridge calls on every Settings mount), and `useSecuritySettings()` lacks `subscribeSecurityConfigChanged`, `mountedRef`, and `requestIdRef` guards.
2. **Cause/path:** [use-app-lock.ts](../../src/modules/security/hooks/use-app-lock.ts) stores state locally per hook call instead of sharing a single provider/store owned by `AppLockGate` (or a shared state module). [use-security-settings.ts](../../src/modules/security/hooks/use-security-settings.ts), lines 17–50, calls `getSecurityConfig()` + `getBiometricCapabilities()` unconditionally on every mount with no subscription, unmount guard, or request-id guard.
3. **Smallest reasonable fix:** Expose a memoized split `AppLockContext` from `AppLockGate` (separating state and stable actions per `AGENTS.md` §19.2) so `LockScreen`, `DeveloperMessageGate`, `VersionHistoryGate`, and `QuickEntryProvider` consume one authoritative state with **zero duplicate bridge calls** and zero `LockScreen` biometric pop-in. In `useSecuritySettings()`, subscribe to `subscribeSecurityConfigChanged`, add `mountedRef` + `requestIdRef` guards, and allow lightweight callers (`SettingsScreen`, which only needs `isPasswordSet`) to skip `getBiometricCapabilities()` (`{ includeBiometrics?: boolean }`).
4. **Regression proof:** Assert mounting 5 `useAppLock()` consumers under `AppLockGate` triggers **1** `getSecurityConfig()` + **1** `getBiometricCapabilities()` set on startup and **1** refresh on config change; assert `LockScreen` renders the biometric section on frame 1 when enabled; assert `useSecuritySettings()` ignores stale out-of-order reads, suppresses post-unmount state updates, and refreshes when credentials change externally.
5. **Resolution (FIXED — December 3, 2026):**
   - Split [use-app-lock.ts](../../src/modules/security/hooks/use-app-lock.ts) into `AppLockStateContext`, referentially stable `AppLockActionsContext` (using `configRef`/`biometricsRef` so action callbacks never churn), `useAppLockController({ enabled })`, and context-backed `useAppLock()` (preserving standalone fallback for isolated unit tests while running zero bridge calls/subscriptions inside any `AppLockGate` descendant).
   - Updated [app-lock-gate.tsx](../../src/modules/security/components/app-lock-gate.tsx) to own a single `useAppLockController()` instance and provide `AppLockActionsContext` + `AppLockStateContext` to `{children}` and `<LockScreen />`, eliminating the 5× native bridge fan-out and painting the biometric card on frame 1.
   - Hardened [use-security-settings.ts](../../src/modules/security/hooks/use-security-settings.ts) with `UseSecuritySettingsOptions.includeBiometrics` (default `true`), `mountedRef`, monotonic `requestIdRef`, memoized `clearError`, and synchronous `subscribeSecurityConfigChanged` patch handling; updated [settings-screen.tsx](../../src/modules/settings/screens/settings-screen.tsx) to call `useSecuritySettings({ includeBiometrics: false })` and removed the now-redundant manual `security.refresh()` on modal close.
   - Added durable regressions in [context-and-settings-f06.test.cjs](../../src/modules/security/__tests__/context-and-settings-f06.test.cjs). Validated with `npx tsc --noEmit` (exit 0) and **77/77 passing** across all 12 security + consumer suites. Release notes intentionally skipped per user instruction.

### SEC-F07 — P2 [FIXED] — Password validation drift, modal state leaks, missing shake suppression, and re-entry gaps

1. **Actual problem:** Probe G/G2 proved: (a) UI checks `newPassword.length < 4` without rejecting whitespace-only `"    "`, sending it to the service's English `"Password cannot be empty."`; (b) `setPassword("a")` succeeds directly in the service despite the 4-character rule; (c) `PasswordFormModal` leaves `showCurrent`/`showNew`/`showConfirm` unmasked across close/reopen, lacks a `visible`/`mode`-change reset effect, and runs 13 hooks before `if (!visible) return null` (`ForgotPasswordModal` runs 11 hooks + effect before `if (!visible) return null` and also leaks `showNew`/`showConfirm`); (d) `SecuritySettingsModal` and `PasswordFormModal` never call `useRegisterActiveModal(visible)`, so shaking the phone while editing a password can launch Quick Entry over the modal; (e) `LockScreen` allows overlapping biometric prompts on repeated taps and double password submits via `onSubmitEditing`.
2. **Cause/path:** [security-state.service.ts](../../src/modules/security/services/security-state.service.ts):90, [password-form-modal.tsx](../../src/modules/security/components/password-form-modal.tsx):51–75 & 118, [forgot-password-modal.tsx](../../src/modules/security/components/forgot-password-modal.tsx):60–84 & 116, [security-settings-modal.tsx](../../src/modules/security/components/security-settings-modal.tsx):41–60, and [lock-screen.tsx](../../src/modules/security/components/lock-screen.tsx):97–124.
3. **Smallest reasonable fix:** Enforce `minLength >= 4` and non-whitespace validation consistently in both `security-state.service.ts` and the modals (trim check only for emptiness; preserve intentional spaces inside valid passwords if desired, or document policy). Wrap `PasswordFormModal` and `ForgotPasswordModal` in outer `if (!props.visible) return null` shells (matching `SecuritySettingsModal`), which automatically resets all local state including `show*` toggles on close and eliminates closed-modal hook cost. Call `useRegisterActiveModal(visible)` in `SecuritySettingsModal` (and `PasswordFormModal` if ever used standalone). Add synchronous ref/in-flight guards to `LockScreen`'s `handlePasswordSubmit` and `handleBiometricPress`.
4. **Regression proof:** Verify `"    "` and `"abc"` fail with localized validation errors in both UI and service; verify closing and reopening `PasswordFormModal` / `ForgotPasswordModal` resets all inputs, errors, stages, and `show*` toggles (`secureTextEntry: true`); verify closed modals invoke zero inner hooks; verify shake gesture is suppressed while `SecuritySettingsModal` is open; and verify rapid double-submit / double-biometric taps on `LockScreen` execute once.
5. **Resolution (FIXED — December 3, 2026):**
   - Added `MIN_PASSWORD_LENGTH = 4`, `validateNewPassword()` in [security-localization.ts](../../src/modules/security/utils/security-localization.ts), and `"password_too_short"` in [security.types.ts](../../src/modules/security/types/security.types.ts), enforcing identical non-whitespace and 4-character minimum rules across [security-state.service.ts](../../src/modules/security/services/security-state.service.ts) (`setPassword`, `resetPasswordWithBiometrics`), [password-form-modal.tsx](../../src/modules/security/components/password-form-modal.tsx), and [forgot-password-modal.tsx](../../src/modules/security/components/forgot-password-modal.tsx) (preserving intentional inner spaces in valid passwords).
   - Wrapped [password-form-modal.tsx](../../src/modules/security/components/password-form-modal.tsx) (with `key={props.mode}`) and [forgot-password-modal.tsx](../../src/modules/security/components/forgot-password-modal.tsx) in outer `if (!props.visible) return null` shells so closed modals run zero inner hooks and reopening always resets `showCurrent`/`showNew`/`showConfirm` (`secureTextEntry: true`), inputs, errors, and stage.
   - Added `useRegisterActiveModal(visible)` in [security-settings-modal.tsx](../../src/modules/security/components/security-settings-modal.tsx) and [password-form-modal.tsx](../../src/modules/security/components/password-form-modal.tsx) to suppress Shake-to-Quick-Entry while editing App Lock settings.
   - Added synchronous `submittingRef`, `biometricInFlightRef`, `isMountedRef`, and disabled `biometricBusy` state to [lock-screen.tsx](../../src/modules/security/components/lock-screen.tsx) to block overlapping `onSubmitEditing` password submits and overlapping auto/manual biometric prompts.
   - Added 4 durable regressions in [validation-modal-reentry-f07.test.cjs](../../src/modules/security/__tests__/validation-modal-reentry-f07.test.cjs). Validated with `npx tsc --noEmit` (exit 0) and **81/81 passing** across all 13 security + consumer suites. Release notes intentionally skipped per user instruction.

### SEC-F08 — P2 [FIXED] — Credential cryptography, attempt throttling, and backup-migration hardening

1. **Actual problem:** Probe K showed `hashPassword` runs a single unslowed SHA-256 digest in **0.0104 ms** (~10 µs) on host, verified with `===` string comparison and zero failed-attempt backoff/throttling in `LockScreen` or `verifyCurrentPassword`. In addition, [secure-storage.repository.ts](../../src/modules/security/repositories/secure-storage.repository.ts):42 stores items with `SecureStore.AFTER_FIRST_UNLOCK` (allowing iOS backup migration across devices), and [app.json](../../app.json):81 configures `"expo-secure-store"` without `configureAndroidBackup: false`.
2. **Cause/path:** [security-crypto.service.ts](../../src/modules/security/services/security-crypto.service.ts), lines 21–43; [security-state.service.ts](../../src/modules/security/services/security-state.service.ts), lines 62–80; [secure-storage.repository.ts](../../src/modules/security/repositories/secure-storage.repository.ts), lines 41–43; [app.json](../../app.json), line 81.
3. **Smallest reasonable fix (pending `Q-SEC03` / `Q-SEC04` product decisions):** Add a constant-time string comparison helper in `security-crypto.service.ts` (zero performance cost). If approved via `Q-SEC04`, upgrade new/changed passwords to a versioned iterated KDF (or PBKDF2-SHA256) with transparent legacy SHA-256 verification and optional in-memory/persisted failed-attempt cooldown after 5 consecutive failures. If approved via `Q-SEC03`, switch new writes to `AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY` (preserving reads of existing items) and evaluate `configureAndroidBackup: false`.
4. **Regression proof:** Verify existing v1.8.0 SHA-256 credentials continue to unlock seamlessly; verify constant-time comparison rejects mismatched/different-length hashes; if KDF/cooldown is adopted, measure unlock latency on a low-end Android device so normal unlock stays responsive without blocking frames.
5. **Resolution (FIXED — December 3, 2026):**
   - Added `constantTimeEqual()` and zero-dependency, chunk-yielded RFC 2898 **PBKDF2-HMAC-SHA256** (`hashPasswordV2` / `verifyPasswordHashV2`, `PBKDF2_ITERATIONS = 10_000`, yielding every 2,000 iterations with precomputed HMAC midstates) in [security-crypto.service.ts](../../src/modules/security/services/security-crypto.service.ts).
   - Updated [security-state.service.ts](../../src/modules/security/services/security-state.service.ts) to store new/changed passwords atomically as `v2:10000:${salt}:${hash}`, transparently verify and opportunistically upgrade legacy `v1:` and split-key SHA-256 credentials on unlock (skipping upgrade when immediately overwriting/removing), and persist progressive failed-attempt throttling (`LOCKOUT_STATE`: 5 fails → 30s, 6 → 60s, 7 → 120s, 8+ → 300s cap with backward clock-skew clamping; cleared on valid password/biometric unlock, password change/removal, and emergency reset).
   - Wired localized countdown feedback (`security.tooManyAttempts` / `security.tooManyAttemptsGeneric` across [en/security.ts](../../src/infrastructure/localization/translations/locales/en/security.ts), [fil/security.ts](../../src/infrastructure/localization/translations/locales/fil/security.ts), and [es/security.ts](../../src/infrastructure/localization/translations/locales/es/security.ts)) and persisted cooldown hydration in [lock-screen.tsx](../../src/modules/security/components/lock-screen.tsx), [use-app-lock.ts](../../src/modules/security/hooks/use-app-lock.ts), and [use-security-settings.ts](../../src/modules/security/hooks/use-security-settings.ts) while keeping Biometrics and Forgot Password accessible during password cooldown.
   - Switched iOS Keychain writes in [secure-storage.repository.ts](../../src/modules/security/repositories/secure-storage.repository.ts) to `SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY`. Verified against Expo SDK 57 `withSecureStore.js` and [AndroidManifest.xml](../../android/app/src/main/AndroidManifest.xml) that `configureAndroidBackup` defaults to `true` and **already applies** `@xml/secure_store_backup_rules` / `@xml/secure_store_data_extraction_rules` to exclude SecureStore from Android Auto Backup, so [app.json](../../app.json) was intentionally left unchanged.
   - Added 5 durable regressions in [crypto-throttle-f08.test.cjs](../../src/modules/security/__tests__/crypto-throttle-f08.test.cjs) (including bit-for-bit PBKDF2 parity against Node `crypto.pbkdf2Sync` across ASCII, >64-byte, and Unicode/emoji passwords). Validated with `npx tsc --noEmit` (exit 0), `npm run validate:translations` (`en: 3377`, `fil: 3377`, `es: 3377`), and **86/86 passing** across all 14 security + consumer suites. Release notes intentionally skipped per user instruction.

### SEC-F09 — P2 [FIXED] — Unified text layout, touch-target, keyboard, and accessibility risks (code/host fixed; native §7 validation pending)

1. **Actual problem/evidence (source-confirmed risks; not yet native-reproduced):**
   - **Scrolling & keyboard overflow (`LockScreen`):** [lock-screen.tsx](../../src/modules/security/components/lock-screen.tsx), lines 141–145, has no `ScrollView` and sets `KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}`. At 320–360dp width or 150–200% font scale with biometric card + error message + keyboard visible, the Unlock and Forgot Password buttons have no scroll path.
   - **Undersized touch targets (<44×44px, `AGENTS.md` §19.8):** `LockScreen` `eyeButton` (~28×28, no `hitSlop`) and `forgotPasswordButton` (~24px height, no `hitSlop`); `PasswordFormModal` `closeButton` (~28×28, no `hitSlop`) and all 3 `eyeButton`s (~26×26, no `hitSlop`); `ForgotPasswordModal` `closeButton` (~28×28, no `hitSlop`), `backButton` (~30×30, no `hitSlop`), `eyeButton`s (~26×26, no `hitSlop`), and `emergencyActionBtn` (`height: 42`); `SecuritySettingsModal` `actionBtn` / `actionBtnPrimary` (`height: 40`).
   - **Keyboard tap dismissal (`AGENTS.md` §19.8):** None of `PasswordFormModal.handleClose`, `ForgotPasswordModal` close/back/submit, `SecuritySettingsModal` close, or `LockScreen` submit/open-forgot call `Keyboard.dismiss()`.
   - **Fixed heights & unbounded rows:** Fixed `height: 40`/`42`/`44`/`48`/`50`/`52` on buttons and `inputContainer`s can clip 150–200% scaled/wrapped text (`minHeight` + `paddingVertical` needed). `SecuritySettingsModal` `headerTitle` lacks `flexShrink: 1, minWidth: 0`, `titleRow` lacks `flexWrap: "wrap"`, `rowCopy` lacks `minWidth: 0`, `card` sets `overflow: "hidden"`, and `buttonActionRow` lacks `flexWrap: "wrap"`. `PasswordFormModal` `headerTitleRow` lacks `flex: 1, minWidth: 0` and `headerTitle` lacks `flexShrink: 1`; `biometricVerifyButtonText` / `biometricVerifiedChipText` lack `flexShrink: 1`; `actions` buttons lack `paddingHorizontal` and wrap fallback. `ForgotPasswordModal` `headerTitleRow` and `cardCopy` lack `minWidth: 0`, `headerTitle` and button/badge texts lack `flexShrink: 1`, and `emergencyWarningBox` sets invalid `ViewStyle` `textAlign: "center"` (line 796).
   - **Screen-reader & accessibility gaps:** Password `eyeButton`s in `PasswordFormModal` (3×) and `ForgotPasswordModal` (2×) have no `accessibilityLabel` or `accessibilityRole="button"`, and `LockScreen` `eyeButton` lacks `accessibilityRole="button"`. All `TextInput`s lack explicit `accessibilityLabel`. Error banners/texts across all 4 surfaces lack `accessibilityRole="alert"` and `accessibilityLiveRegion="assertive"`. `SecuritySettingsModal` `HelpIconButton` reuses `security.menuTitle` instead of a help-specific label.
2. **Cause/path:** Styles and props across [lock-screen.tsx](../../src/modules/security/components/lock-screen.tsx), [security-settings-modal.tsx](../../src/modules/security/components/security-settings-modal.tsx), [password-form-modal.tsx](../../src/modules/security/components/password-form-modal.tsx), and [forgot-password-modal.tsx](../../src/modules/security/components/forgot-password-modal.tsx).
3. **Smallest reasonable fix:** Wrap `LockScreen` body in a `ScrollView` (`contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}`, `keyboardShouldPersistTaps="handled"`) with `react-native-keyboard-controller`'s `KeyboardAvoidingView` (matching `PasswordFormModal`/`ForgotPasswordModal`); convert fixed button/input heights to `minHeight: 44`/`48`/`50` with vertical/horizontal padding; add `hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}` (or ≥44×44 bounds) and `Keyboard.dismiss()` on all close/back/eye/forgot controls; apply `minWidth: 0`, `flexShrink: 1`, and `flexWrap: "wrap"` to header, title/PRO/badge, biometric-action, and footer button rows; add missing `accessibilityRole`/`accessibilityLabel`/`accessibilityLiveRegion` attributes; and remove `textAlign: "center"` from `emergencyWarningBox`. Use pure native flex/wrapping—no JS layout measurement loops.
4. **Regression proof:** Execute the §7 native matrix across 320/360/390dp widths, 100–200% system text scales, `en`/`fil`/`es`, keyboard open/closed, and TalkBack/VoiceOver, capturing whole-surface before/after screenshots; add structural accessibility/touch-target regression assertions alongside native verification.
5. **Resolution (FIXED at code/host level — December 3, 2026; native §7 device sign-off pending):**
   - Wrapped [lock-screen.tsx](../../src/modules/security/components/lock-screen.tsx) in `react-native-keyboard-controller`'s `KeyboardAvoidingView` (`behavior="padding"`) + `ScrollView` (`contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}`, `keyboardShouldPersistTaps="handled"`), added `Keyboard.dismiss()` on password submit, biometric press, and Forgot Password press, and upgraded touch targets (`minHeight`/`minWidth: 44` + `hitSlop: 12`) and `minHeight` button/input sizing.
   - Hardened [security-settings-modal.tsx](../../src/modules/security/components/security-settings-modal.tsx), [password-form-modal.tsx](../../src/modules/security/components/password-form-modal.tsx), and [forgot-password-modal.tsx](../../src/modules/security/components/forgot-password-modal.tsx) with `minWidth: 0`, `flexShrink: 1`, `flexWrap: "wrap"` containment, `minHeight: 44`/`48` + padding (replacing clipping fixed heights), ≥44×44 touch bounds + `hitSlop: 12` on close/back/eye buttons, `Keyboard.dismiss()` on close/submit/biometric actions, and removed invalid `textAlign: "center"` from `emergencyWarningBox`.
   - Added dedicated localized `security.securityHelpLabel` across [en/security.ts](../../src/infrastructure/localization/translations/locales/en/security.ts), [fil/security.ts](../../src/infrastructure/localization/translations/locales/fil/security.ts), and [es/security.ts](../../src/infrastructure/localization/translations/locales/es/security.ts), explicit `accessibilityLabel` on all password/`RESET` `TextInput`s, `accessibilityRole="button"` + localized show/hide labels on all eye toggles, and `accessibilityRole="alert"` + `accessibilityLiveRegion="assertive"` on all error/cooldown banners across all 4 surfaces.
   - Added 4 structural regressions in [layout-a11y-f09.test.cjs](../../src/modules/security/__tests__/layout-a11y-f09.test.cjs) and updated [validation-modal-reentry-f07.test.cjs](../../src/modules/security/__tests__/validation-modal-reentry-f07.test.cjs) to query the newly labelled eye toggle. Validated with `npx tsc --noEmit` (exit 0), `npm run validate:translations` (`en: 3378`, `fil: 3378`, `es: 3378`), and **90/90 passing** across all 15 security + consumer suites. Release notes intentionally skipped per user instruction.

### SEC-F10 — P3 [FIXED] — `InAppUpdateProcessor` and mounted app subtree are active while locked

1. **Actual problem:** While `AppLockGate` covers the screen with a full-screen `<Modal>`, [\_layout.tsx](../../src/app/_layout.tsx) mounts `<InAppUpdateProcessor />`, all other background processors, and `<Stack>` (`DashboardScreen`) immediately underneath. Unlike `DeveloperMessageGate`, `VersionHistoryGate`, `QuickEntryProvider`, and `QuickSyncProcessor` (all of which check `isLocked`), [in-app-update-processor.tsx](../../src/modules/app-updates/components/in-app-update-processor.tsx) does **not** check `isLocked` before running `checkAndUpdate()` after 1.5s or on `AppState "active"`, allowing a Play Store update prompt or `InAppUpdateBanner` to fire while the app is locked. Additionally, mounting `DashboardScreen` + processors before unlock consumes cold-start JS/SQLite work while the user is still on `LockScreen`.
2. **Cause/path:** [app-lock-gate.tsx](../../src/modules/security/components/app-lock-gate.tsx), lines 24–43, renders `{children}` unconditionally once `isReady` is true; [in-app-update-processor.tsx](../../src/modules/app-updates/components/in-app-update-processor.tsx), lines 8–49, does not gate on `isLocked`.
3. **Smallest reasonable fix:** Gate `InAppUpdateProcessor` on `!isLocked && isReady` (matching `VersionHistoryGate` and `DeveloperMessageGate`). Deferring `{children}` mount on cold-start lock (while preserving `{children}` mounted across warm background→lock→unlock so navigation state/unsaved forms are not destroyed!) is an optional cold-start optimization worth evaluating only with release-APK startup profiling—do not unmount `{children}` on warm lock, as that would wipe open transaction forms and navigation stacks!
4. **Regression proof:** Verify `InAppUpdateProcessor` defers `checkAndUpdate()` and hides `InAppUpdateBanner` while `isLocked` is `true`, and checks once unlocked; verify locking an already-unlocked session preserves mounted screen/form state on unlock.
5. **Resolution (FIXED — December 3, 2026):**
   - Gated [in-app-update-processor.tsx](../../src/modules/app-updates/components/in-app-update-processor.tsx) on `isReady && !isLocked` via `useAppLock()` (shared context, 0 extra native bridge calls) and synchronous `appLockLifecycle.getIsLocked()` checks inside the 1500ms timer and `AppState "active"` handler; deferred setting `hasCheckedRef.current = true` until the timer executes so locking mid-timer retries cleanly on next unlock; and gated `<InAppUpdateBanner visible={isDownloaded && isReady && !isLocked} />`.
   - Hardened [use-in-app-update.ts](../../src/modules/app-updates/hooks/use-in-app-update.ts) and [in-app-update.service.ts](../../src/modules/app-updates/services/in-app-update.service.ts) to abort `startAppUpdate()` if the app locks while `checkAppUpdate()` is in flight, and wrapped `instance.startUpdate(...)` in `appLockLifecycle.withLockSuspended(...)` so interacting with the authorized Play Store update dialog while unlocked does not trigger a false self-lock. Preserved `{children}` mounting in `AppLockGate` across warm lock so active screens and unsaved forms are never wiped.
   - Added 3 durable regressions in [in-app-update-lock-gate-f10.test.cjs](../../src/modules/app-updates/__tests__/in-app-update-lock-gate-f10.test.cjs). Validated with `npx tsc --noEmit` (exit 0) and **93/93 passing** across all 16 security + consumer suites. Release notes intentionally skipped per user instruction.

## 6. Runtime performance assessment — 60–120fps

This documentation-only audit changes no runtime code. Host probes measured SQLite counts, native bridge call counts, and SHA-256 timing; native release-build 60–120fps frame timing remains unmeasured.

| Path | Query bounds / complexity / frame implications |
| --- | --- |
| SQLite queries | **0 SQLite queries** across all Security read/write/verify/lock/unlock operations (verified on 54-migration DB in Probe I). Emergency Reset delegates to `resetAppData()` (one-off destructive wipe, already audited in Settings). |
| Cold-start native bridge fan-out | Currently **5 simultaneous `useAppLock()` mounts** execute **30 async native calls** (`15 SecureStore + 15 LocalAuthentication`) on cold start, plus **36 calls** per security setting mutation (`SEC-F06`). Sharing context via `AppLockGate` reduces this to **6 calls total** (1× `getSecurityConfig` + 1× `getBiometricCapabilities`), an 80–83% reduction in bridge traffic. |
| Settings screen mount | `SettingsScreen` calls `useSecuritySettings()` unconditionally, adding **6 async native calls** (`3 SecureStore + 3 LocalAuthentication`) even though it only reads `config.isPasswordSet` (`SEC-F06`). `SecuritySettingsModal` already gates its subtree behind an outer `if (!props.visible) return null` (verified by `settings-render-and-modal-bounds.test.cjs`). |
| Closed child modals | `PasswordFormModal` and `ForgotPasswordModal` execute theme/insets/localization/state hooks before `if (!visible) return null` (`SEC-F07`). They run zero SQLite/domain queries, so impact is minor, but wrapping them in an outer guard brings them into full `AGENTS.md` §19.3 compliance. |
| Password hashing & typing | Live typing in password inputs executes **0 SQLite queries and 0 crypto calls** ($O(1)$ React state). On submit, single SHA-256 takes ~0.01ms on host (`Probe K`). If `Q-SEC04` upgrades to an iterated KDF, verify async native execution so it never stalls the JS thread beyond 8.3–16.6ms. |
| Context & style discipline | All 4 UI components hoist `createStyles` at module scope (compliant with §19.6). Introducing split state/action context in `AppLockGate` with `useMemo`/`useCallback` will avoid re-render cascades across root gates. |
| Proposed layout fixes (`SEC-F09`) | Pure React Native `ScrollView`, `minHeight`, `flexShrink: 1`, `minWidth: 0`, `flexWrap: "wrap"`, and `hitSlop` add zero JS measurement loops (`onLayout` waterfalls) and zero SQLite work. |

**Native checks not executed:** Android/iOS release-build cold-start TTI with App Lock enabled vs disabled; foreground resume transition latency and unlocked-flash capture on 60Hz/120Hz devices; BiometricPrompt animation handoff; keyboard open/close smoothness on `LockScreen`/`PasswordFormModal`/`ForgotPasswordModal`; React Native DevTools Highlight Updates / Profiler across `AppLockGate` lock/unlock transitions. Passing TypeScript and host probes does not establish native FPS compliance.

## 7. Unified text layout, localization, accessibility, and interaction matrix

**Status: SOURCE RISKS IDENTIFIED (`SEC-F05`, `SEC-F09`); NATIVE VALIDATION NOT EXECUTED.** All findings below are **source risk / needs native validation**; no physical device screenshots, TalkBack/VoiceOver recordings, or glyph-geometry measurements have been captured yet.

Apply [AUDIT_CHECKLIST.md](../AUDIT_CHECKLIST.md) at **320, 360, and 390 logical-pixel portrait widths**, smallest supported device, and tablet/split-window layouts where supported (app config locks portrait on phones, supports tablet on iOS). Record actual available content width and safe-area insets. Test **normal (~100%), ~130%, 150%, and 200% system font scale** plus larger display size across **English, Filipino, and Spanish** with the same data and states.

| Surface / state | Fixture and expected behavior | Evidence level & required proof |
| --- | --- | --- |
| `LockScreen` (password-only & password + biometrics) | Long localized subtitle (`enterPasswordOrBiometrics`), biometric button (`tapToScan` with localized biometric label), password field (masked/unmasked, long password & Unicode/emoji), error banner (`incorrectPassword`, `biometricCancelledFallback`, `biometricLockoutFallback`, `biometricFailedFallback`), Unlock button, Forgot Password button. Open software keyboard on Android & iOS at 320dp + 200% scale: all inputs, errors, Unlock, and Forgot Password remain scrollable, readable, non-overlapping, and ≥44×44 touch targets. | **Source risk (`SEC-F09`) / needs native validation.** Whole-screen captures (keyboard closed & open), actual width/insets/font scale, TalkBack/VoiceOver focus order & alert announcements. |
| `SecuritySettingsModal` (Free & Pro; Off & Set; Hardware / No hardware / Not enrolled) | Header (`menuTitle` + `HelpIconButton` + `X` close — Spanish `"Contraseña y huella digital"`), error banner, App Password card (`appPassword` + `PRO` chip + `SET`/`OFF`/`NAKA-SET`/`DESACTIVADO` badge), action buttons (`Set Password` + `PRO` badge, or `Change` + `Remove`), Biometrics card (`biometricTitle` + `PRO` chip + subtitle + `ThemedSwitch`), Info help dialog (`securityNote`). No clipping inside `overflow: "hidden"` cards; buttons grow vertically when wrapped and stay ≥44px tall. | **Source risk (`SEC-F09`) / needs native validation.** Whole-modal captures in Free & Pro states across `en`/`fil`/`es`, 320dp + 200% scale, plus Help dialog scroll/dismissal. |
| `PasswordFormModal` (`set`, `change`, `remove`; biometrics on/off; error shown) | Header (`setPasswordTitle` / `changePasswordTitle` / `removePasswordTitle` + `X` close), `removePasswordWarning`, current/new/confirm password inputs + eye toggles, `biometricVerifyButton` (long Filipino `"Nakalimutan ang kasalukuyan? I-verify gamit ang ..."`), `biometricVerifiedChip`, validation/service error, Cancel + Submit footer buttons (`Actualizar contraseña`, `I-update ang Password`). Keyboard open & closed: header close button stays reachable, eye/close buttons dismiss keyboard on first tap, footer buttons never clip text. | **Source risk (`SEC-F09`) / needs native validation.** Captures of all 3 modes with keyboard open & closed at 320dp + 200% scale; verify eye-button TalkBack/VoiceOver labels. |
| `ForgotPasswordModal` (`options`, `new_password`, `confirm_reset`; biometrics on/off; `busy`) | Header (back button + title `"¿Restablecer todos los datos?"` + close button), biometric reset card + primary CTA, emergency reset warning card + danger CTA, verified badge, new/confirm password inputs, `RESET` confirmation input, Cancel + `"Borrar todo y desbloquear"` / `"Guardar y desbloquear"` footer buttons. Keyboard open & closed: full warning text readable without clipping, `RESET` input unobstructed, close/back targets ≥44×44 and disabled while `busy`. | **Source risk (`SEC-F09`) / needs native validation.** Captures of all 3 stages with keyboard open & closed across `en`/`fil`/`es`, 320dp + 200% scale; TalkBack/VoiceOver focus trap & error announcements. |
| OS BiometricPrompt & Settings Security row | System biometric sheet displays localized prompt, fallback, and cancel labels in `en`/`fil`/`es`. Settings row (`settingsSecurity`) shows `PRO` chip (Free) and configured/not-configured subtitle without colliding with chevron. | **Source risk (`SEC-F05`, `SEC-F09`) / needs native validation.** Device screenshots of native Android BiometricPrompt / iOS Face ID / Touch ID prompts in `en`, `fil`, `es`. |
| Privacy & accessibility invariants | Masked passwords remain obscured (`secureTextEntry: true`) on modal open/reopen; screen reader never reads masked password characters when unmasked toggle is off; switching App Lock on/off does not alter Stealth/Privacy mode or any financial display values. | **Source risk (`SEC-F07`, `SEC-F09`) / needs native validation.** TalkBack/VoiceOver verification on `LockScreen` and `PasswordFormModal`. |

For any native reproduction, record under `SEC-F09` (or owning `SEC-F*` ID) the exact device/OS, logical width/insets, font/display scale, language, navigation steps, expected vs actual behavior, whole-surface before/after screenshots, and post-fix retest across affected consumers.

## 8. Product questions and retained boundaries

| ID | Question / settled disposition (December 3, 2026) |
| --- | --- |
| Q-SEC01 | **[SETTLED — IMPLEMENTED]** Normal Settings **Reset Data** (`resetAppData()` in [reset-app-data.service.ts](../../src/modules/settings/services/reset-app-data.service.ts)) now clears App Lock credentials via `clearAllSecurityCredentials()` and unlocks `appLockLifecycle` before scheduling `announceDatabaseReplacement()` (matching Emergency Reset and the *"start over"* copy), verified by [emergency-reset.test.cjs](../../src/modules/security/__tests__/emergency-reset.test.cjs). |
| Q-SEC02 | **[SETTLED — ACCEPTED AS-IS]** `autoLockTimeoutMs` remains intentionally immediate-only (`0ms`) for `v1.8.0` (matching `security.securityNote` copy). A timeout selector can be evaluated in a future minor release if requested. |
| Q-SEC03 | **[SETTLED — IMPLEMENTED IN `SEC-F08`]** iOS `SecureStore` writes use `SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY`; Android backup-exclusion rules (`@xml/secure_store_backup_rules` / `@xml/secure_store_data_extraction_rules`) were verified active in `AndroidManifest.xml` via `expo-secure-store`'s default `configureAndroidBackup: true`. |
| Q-SEC04 | **[SETTLED — IMPLEMENTED IN `SEC-F08`]** Upgraded new/changed passwords to chunked `v2:` PBKDF2-HMAC-SHA256 (`10,000` iterations, `2,000`-iteration yield slices) with `constantTimeEqual()`, transparent `v1:`/legacy upgrade on unlock, and persisted 5-attempt progressive cooldown (`30s`→`60s`→`120s`→`300s`). |
| Q-SEC05 | **[SETTLED — DEFERRED TO FUTURE RELEASE]** Android `FLAG_SECURE` / iOS app-switcher privacy blur deferred to a future opt-in setting so `v1.8.0` does not unexpectedly block manual user screenshots of receipts, budgets, or reports. |

**Retained positive boundaries:**
- Security executes **0 SQLite queries**, writes **0 Drizzle migrations**, and never touches financial tables or sync queues (except Emergency Reset invoking `resetAppData()`).
- Production cross-module boundaries are strictly respected: zero deep imports into `@/modules/security/*`, and all 10 external OS picker/share/Google Sign-In suspension callers go through `@/modules/security`'s `appLockLifecycle.withLockSuspended`.
- `DeveloperMessageGate`, `VersionHistoryGate`, `QuickEntryProvider`, `QuickSyncProcessor`, and `QuickSyncConflictModal` already gate prompts/gestures/sync conflicts on lock state, and `SecuritySettingsModal` already uses an outer `if (!props.visible) return null` guard.
- Existing `en`/`fil`/`es` translation catalog has 70/70/70 structural parity with zero missing keys or placeholder mismatches.

## 9. Remediation order and sign-off record

Recommended order after settling `Q-SEC01`–`Q-SEC05`:

1. **Fix `SEC-F01` (P1) — [FIXED — December 3, 2026]:** Propagate native `SecureStore` I/O errors (reserve `memoryStore` for genuinely unavailable platforms), store `v1:${salt}:${hash}` atomically under one key with legacy read compatibility, delete `PASSWORD_HASH` first, and fail closed on read errors with retryable recovery.
2. **Fix `SEC-F02` (P1) — [FIXED — December 3, 2026]:** Coordinated credential clearing and `appLockLifecycle.unlock()` inside `resetAppData({ beforeAnnounceReplacement })` via `performEmergencyReset()`, deduplicated concurrent resets, guarded unmount callbacks with `isMountedRef`, and blocked modal dismissal while `busy`.
3. **Fix `SEC-F03` (P1) — [FIXED — December 3, 2026]:** Suspended auto-lock automatically around unlocked biometric prompts via `registerBiometricPromptGuard`, cached `SecurityConfig` synchronously in `appLockLifecycle` for zero-flash background/active locking, and deduplicated concurrent `initialize()` calls (paired with `useAppLock` `init()` recovery from `SEC-F01`).
4. **Fix `SEC-F04` & `SEC-F05` (P2) — [FIXED — December 3, 2026]:** Eliminated double biometric prompting on password removal (`SEC-F04`), added structured `SecurityErrorCode`s + shared `security-localization.ts` helpers, and localized biometric labels, OS prompt/fallback/cancel strings, service errors, and Pro modal fallbacks across `en`/`fil`/`es` (`SEC-F05`).
5. **Fix `SEC-F06` & `SEC-F07` (P2) — [FIXED — December 3, 2026]:** Shared split `AppLockStateContext`/`AppLockActionsContext` from `AppLockGate` and hardened/scoped `useSecuritySettings()` (`SEC-F06`); aligned 4-char/non-whitespace validation, wrapped `PasswordFormModal`/`ForgotPasswordModal` in outer visibility guards, registered active modals for shake suppression, and added `LockScreen` re-entry guards (`SEC-F07`).
6. **Fix `SEC-F08` & `SEC-F10` (P2/P3) — [FIXED — December 3, 2026]:** Added constant-time comparison, chunked `v2:` PBKDF2-HMAC-SHA256 with transparent legacy upgrade, persisted 5-attempt progressive cooldown, and iOS `AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY` (`SEC-F08`); gated `InAppUpdateProcessor`, `useInAppUpdate`, and `startAppUpdate` on `!isLocked && isReady` / `appLockLifecycle.withLockSuspended` (`SEC-F10`).
7. **Fix `SEC-F09` (P2) — [FIXED at code/host level — December 3, 2026] & run native §7 + FPS validation:** Made `LockScreen` scrollable with `react-native-keyboard-controller`, enforced ≥44×44 targets, `Keyboard.dismiss()`, flex/wrap containment, and screen-reader roles/labels across all 4 surfaces; remaining: execute the physical-device §7 matrix and release-build 60–120fps profiling.

- [x] Inventory all 22 existing audit/checklist documents and select the next uncovered priority (`Security / App Lock`).
- [x] Map all entry points, modals, hooks, services, `SecureStore` keys, and cross-module consumers/suspension callers.
- [x] Exercise actual production services, repository, hooks, and modals via reproducible host probes (Probes A–K) and an independent 54-migration SQLite ledger fixture.
- [x] Run `npx tsc --noEmit`, `npm run validate:translations`, and 56 existing security + consumer regression tests.
- [x] Record prioritized findings (`SEC-F01`–`SEC-F10`) with all four `AGENTS.md` §20 pre-change gate answers, §19 performance assessment, unified §7 layout/accessibility matrix, and `Q-SEC01`–`Q-SEC05` policy questions.
- [x] Review findings and settle `Q-SEC01`–`Q-SEC05` with the developer (`Q-SEC01` implemented in `resetAppData()`; `Q-SEC02` immediate-only accepted; `Q-SEC03`/`Q-SEC04` implemented in `SEC-F08`; `Q-SEC05` deferred to future opt-in release).
- [x] Implement approved fixes (`SEC-F01`–`SEC-F10`, `Q-SEC01`) surgically with durable regressions and rerun `npx tsc --noEmit` (exit 0), `npm run validate:translations` (`en: 3378`, `fil: 3378`, `es: 3378`), and affected consumer suites (**112/112 passing** across 18 suites).
- [x] Record physical-device §7 layout/keyboard/TalkBack–VoiceOver matrix, hardware Keystore/BiometricPrompt/Play Store smoke checks, and release-build 60–120fps profiling as **explicit accepted deferrals** for global release QA.
- [x] Final Security / App Lock feature audit sign-off complete (**December 3, 2026** — code/host sign-off with accepted native §7 & FPS deferrals). Next recommended feature audit: **Onboarding**.

## Appendix A. Reproducible service, repository, and lifecycle probe (Probes A, C, G, H, J, K)

Run from the repository root with Node (zero workspace files written). Uses actual production security modules with controllable native bridge stubs to reproduce `SEC-F01`, `SEC-F03`, `SEC-F07`, and `SEC-F08`.

```javascript
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const assert = require("node:assert/strict");
const nodeCrypto = require("node:crypto");
const { performance } = require("node:perf_hooks");
const ts = require("typescript");

const root = path.join(process.cwd(), "src");
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

let platformOS = "android";
let secureMap = new Map();
let failGetKeys = new Set();
let failSetKeys = new Set();
let failDeleteKeys = new Set();
let getDelayMs = 0;
let bioPrompts = [];
let bioResult = { success: true };
let onBioPrompt = null;
let appStateListeners = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};
require.extensions[".ts"] = (mod, filename) =>
  mod._compile(
    ts.transpileModule(fs.readFileSync(filename, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
    filename,
  );
Module._load = function (request, parent, ...rest) {
  if (request === "react-native") {
    return {
      get Platform() { return { OS: platformOS }; },
      AppState: {
        addEventListener: (_e, cb) => {
          appStateListeners.push(cb);
          return { remove: () => { appStateListeners = appStateListeners.filter((l) => l !== cb); } };
        },
      },
      StyleSheet: { create: (s) => s, absoluteFill: {}, hairlineWidth: 1 },
    };
  }
  if (request === "expo-secure-store") {
    return {
      AFTER_FIRST_UNLOCK: 1,
      isAvailableAsync: async () => true,
      getItemAsync: async (key) => {
        if (getDelayMs > 0) await sleep(getDelayMs);
        if (failGetKeys.has(key)) throw new Error(`Keystore read error: ${key}`);
        return secureMap.get(key) ?? null;
      },
      setItemAsync: async (key, value) => {
        if (failSetKeys.has(key)) throw new Error(`Keystore write error: ${key}`);
        secureMap.set(key, String(value));
      },
      deleteItemAsync: async (key) => {
        if (failDeleteKeys.has(key)) throw new Error(`Keystore delete error: ${key}`);
        secureMap.delete(key);
      },
    };
  }
  if (request === "expo-crypto") {
    return {
      getRandomBytesAsync: async (n) => nodeCrypto.randomBytes(n),
      randomUUID: () => nodeCrypto.randomUUID(),
      digestStringAsync: async (_a, s) => nodeCrypto.createHash("sha256").update(s).digest("hex"),
      CryptoDigestAlgorithm: { SHA256: "SHA-256" },
    };
  }
  if (request === "expo-local-authentication") {
    return {
      hasHardwareAsync: async () => true,
      isEnrolledAsync: async () => true,
      supportedAuthenticationTypesAsync: async () => [1],
      authenticateAsync: async (opts) => {
        bioPrompts.push(opts);
        if (onBioPrompt) await onBioPrompt(opts);
        return bioResult;
      },
      AuthenticationType: { FINGERPRINT: 1, FACIAL_RECOGNITION: 2, IRIS: 3 },
    };
  }
  return originalLoad.call(this, request, parent, ...rest);
};

const stateSvc = require("@/modules/security/services/security-state.service");
const cryptoSvc = require("@/modules/security/services/security-crypto.service");
const { appLockLifecycle } = require("@/modules/security/services/app-lock-lifecycle.service");
const { SECURE_STORAGE_KEYS } = require("@/modules/security/repositories/secure-storage.repository");

(async () => {
  // Probe A: fail-open read, torn hash+salt lockout, phantom delete
  await stateSvc.setPassword("secret1234");
  failGetKeys.add(SECURE_STORAGE_KEYS.PASSWORD_HASH);
  const failOpen = await stateSvc.getSecurityConfig();
  failGetKeys.clear();
  failSetKeys.add(SECURE_STORAGE_KEYS.PASSWORD_SALT);
  const torn = await stateSvc.setPassword("newpass5678", "secret1234");
  failSetKeys.clear();
  const matchNew = await stateSvc.verifyCurrentPassword("newpass5678");
  const matchOld = await stateSvc.verifyCurrentPassword("secret1234");
  secureMap.clear();
  await stateSvc.setPassword("keepme1234");
  failDeleteKeys.add(SECURE_STORAGE_KEYS.PASSWORD_HASH);
  const phantomDel = await stateSvc.removePassword("keepme1234");
  failDeleteKeys.clear();
  console.log("A", { failOpen: failOpen.isPasswordSet, torn: torn.success, matchNew: matchNew.success, matchOld: matchOld.success, phantomDel: phantomDel.success, zombie: (await stateSvc.getSecurityConfig()).isPasswordSet });

  // Probe C: Android BiometricPrompt inactive -> active self-lock
  secureMap.clear();
  await stateSvc.setPassword("pass1234");
  await appLockLifecycle.initialize();
  appLockLifecycle.unlock();
  onBioPrompt = async () => {
    for (const l of appStateListeners) await l("inactive");
    for (const l of appStateListeners) await l("active");
  };
  await stateSvc.setBiometricsEnabled(true);
  onBioPrompt = null;
  console.log("C", { lockedAfterAndroidBioPrompt: appLockLifecycle.getIsLocked() });
  appLockLifecycle.unlock();

  // Probe H: Background & async active flash window
  getDelayMs = 15;
  for (const l of appStateListeners) await l("background");
  const lockedBg = appLockLifecycle.getIsLocked();
  const activeRun = Promise.all(appStateListeners.map((l) => l("active")));
  const lockedSyncActive = appLockLifecycle.getIsLocked();
  await activeRun;
  getDelayMs = 0;
  console.log("H", { lockedBg, lockedSyncActive, lockedAfterReads: appLockLifecycle.getIsLocked() });

  // Probe G & K
  secureMap.clear();
  console.log("G", { spaces: await stateSvc.setPassword("    "), oneChar: await stateSvc.setPassword("a") });
  const salt = await cryptoSvc.generateSalt();
  const t0 = performance.now();
  for (let i = 0; i < 50; i++) await cryptoSvc.hashPassword("1234", salt);
  console.log("K", { avgMs: +((performance.now() - t0) / 50).toFixed(4) });
})();
```

## Appendix B. Reproducible component, fan-out, and migrated-SQLite ledger probe (Probes B, D, E, F, G2, I)

Executed against disposable in-memory SQLite migrated with all **54 Drizzle journal migrations** (reusing the `seed-currencies.test.cjs` bootstrap) plus actual production `useAppLock`, `LockScreen`, `SecuritySettingsModal`, `PasswordFormModal`, and `ForgotPasswordModal`.

Key observed outputs on commit `0b44c3c`:

```json
I-ledger-zero-sql {"migrations":54,"sqliteVersion":"3.54.1","sqlExecutedBySecurity":0,"balanceMinorUnits":111400,"rowsPreserved":4}
E-useAppLock-fanout {"consumerCount":5,"mountBridgeCalls":{"secureGetCount":15,"bioCapCalls":15,"totalBridgeCalls":30},"mutationFanoutBridgeCalls":{"secureGetCount":18,"bioCapCalls":18,"totalBridgeCalls":36}}
B-double-biometric-remove {"promptCount":2,"prompts":[{"promptMessage":"Verificar Fingerprint para restablecer","cancelLabel":"Cancel"},{"promptMessage":"Verify fingerprint to remove password","cancelLabel":"Cancel"}],"passwordRemovedAfter":true}
F-localization-masking {"locale":"es","expectedEsIncorrectPassword":"Contraseña incorrecta. Inténtalo de nuevo.","actualLockScreenErrorRendered":"Incorrect password.","actualForgotRawErrorRendered":"user_cancel","expectedEsBiometricCancel":"Escaneo biométrico cancelado. Por favor ingresa tu contraseña para desbloquear."}
D-emergency-reset-race {"remountedIsPasswordSetBeforeClearFinished":true,"remountedIsLockedBeforeClearFinished":true,"postUnmountStateWrites":1,"onUnlockSuccessCalledAfterUnmount":true,"onCloseCalledAfterUnmount":true,"finalIsPasswordSet":false}
G2-password-modal-state-leak {"newPasswordClearedOnClose":true,"showNewLeakedUnmaskedOnReopen":true}
```

## Appendix C. Existing validation commands

```powershell
npx tsc --noEmit
# Observed: exit 0

npm run validate:translations
# Observed: Translation catalogs passed validation (en: 3359, fil: 3359, es: 3359).

node --test `
  src/modules/security/__tests__/security.test.cjs `
  src/modules/google-drive-backup/__tests__/google-drive-auth.test.cjs `
  src/modules/gestures/__tests__/shake-suppression.test.cjs `
  src/modules/gestures/__tests__/quick-entry-lifecycle.test.cjs `
  src/modules/settings/__tests__/settings-render-and-modal-bounds.test.cjs `
  src/modules/settings/__tests__/reset-data-reentry.test.cjs `
  src/modules/search/__tests__/search.test.cjs
# Observed: 56 passed, 0 failed
```
