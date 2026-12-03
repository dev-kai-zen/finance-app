# Onboarding audit — v1.8.0

**Reviewed December 3, 2026 (Asia/Manila)** at `b27a83733fc32dd961b98c422843f599a06fc3ef`. The working tree was clean at intake. This is a documentation-only review under the [feature audit checklist](../AUDIT_CHECKLIST.md) and [repository architecture rules](../../AGENTS.md). The app pins Expo `~57.0.25`. [Expo SDK 57 reference](https://docs.expo.dev/versions/v57.0.0/)

**Disposition:** Remediation review required. A migrated SQLite probe reproduced a rejected setup followed by a duplicate opening balance on retry. The stored currency and the resumed screen's currency source diverge after an interrupted import. Android Welcome clipped content and hid setup actions with large text. Sample data ownership and release-device acceptance remain open.

## 1. Coverage and priority

Reviewed all 23 existing documents under `audits/` for scope, recorded results, deferrals and the next feature. The 20 dedicated reports were:

| Area | Existing reports reviewed |
| --- | --- |
| Ledger and planning | [Transactions](transactions-audit-v1.8.0.md), [Accounts](accounts-audit-v1.8.0.md), [Credit Cards](credit-cards-audit-v1.8.0.md), [Categories](categories-audit-v1.8.0.md), [Budgets](budgets-audit-v1.8.0.md), [Goals](goals-audit-v1.8.0.md), [Scheduled Transactions](scheduled-transactions-audit-v1.8.0.md), [Subscriptions](subscriptions-audit-v1.8.0.md) |
| Overviews and shared entry points | [Dashboard](dashboard-audit-v1.8.0.md), [Calendar](calendar-audit-v1.8.0.md), [Reports](reports-audit-v1.8.0.md), [Global Search and Quick Entry](global-search-quick-entry-audit-v1.8.0.md), [Notifications, Reminders and Widgets](notifications-reminders-widgets-audit-v1.8.0.md) |
| Setup dependencies and recovery | [Settings](settings-audit-v1.8.0.md), [Currencies](currencies-audit-v1.8.0.md), [Localization](localization-audit-v1.8.0.md), [Data Import](data-import-audit-v1.8.0.md), [Local Backup](local-backup-audit-v1.8.0.md), [Google Drive Backup](google-drive-backup-audit-v1.8.0.md), [Security](security-audit-v1.8.0.md) |

Also reviewed the [checklist](../AUDIT_CHECKLIST.md), the [localization refactor record](localization-refactor-v1.8.0.md), and the historical [text-layout review](text-layout-review-v1.8.0.md). Onboarding is the first uncovered feature explicitly named by Security. Earlier reviews cover its language step, reset, and sample-to-personal import as consumer paths. The broader [screen-by-screen audit](../../V1_8_0_v4_SCREEN_BY_SCREEN_FLOW_AUDIT.md#20-reset-and-onboarding--settings-action--startup-gate--import-setup) and [remediation plan](../../V1_8_0_REMEDIATION_PLAN.md) supply historical baselines, particularly P1-06 and P1-16.

The next fresh feature in the established queue is **Notes**, followed by Chat with Kai, Pro / Ads and Support Development, then Labels, Hex Colors, App Updates, Monitor, Developer Message, Version History and Walkthrough. This pass takes the first uncovered priority. Earlier reports retain their own acceptance records.

## 2. Contracts, ownership and action review

Onboarding owns the workspace status, mode, strategy, primary currency and sample revision in SQLite `settings`. The durable states are pending, completed sample and completed personal. Account, category, transaction, schedule and goal services own their records. Existing account data can qualify a legacy store for automatic adoption. An explicit pending marker from a guided import keeps the regular startup gate in setup.

| Entry or action | Execution path and expected result |
| --- | --- |
| Fresh launch, upgrade or reset | Root layout → database migrations → localized providers → WorkspaceProvider → AppLockGate → OnboardingGate. A fresh store opens Welcome, an established store mounts the normal stack. App Lock owns access before either path. DB replacement rebuilds the provider tree. See [root layout](../../src/app/_layout.tsx), [gate](../../src/modules/onboarding/components/onboarding-gate.tsx) and [database provider](../../src/infrastructure/database/database-provider.tsx). |
| Guided setup | Welcome → nickname → language → currency → account choice → account or import as applicable → optional daily reminder → Ready. Back retains in-memory fields while the screen remains mounted. Language uses the existing preference save and retry path. The locked account-only CSV path owns file selection, review, safety backup and commit. See [screen](../../src/modules/onboarding/screens/onboarding-screen.tsx), [guided steps](../../src/modules/onboarding/components/guided-onboarding-steps.tsx) and [import commit](../../src/modules/data-import/services/commit-import.service.ts). |
| Finish guided setup | Screen → WorkspaceProvider → workspace service → owning domain services and onboarding repository → SQLite. Custom creates one first account and assigns it as the default. Recommended creates four zero-opening-balance accounts and sets Cash/Bank defaults. Manual leaves the protected fallbacks. Import preserves the imported records and selects a first active account for both defaults when one exists. The guided completion should report success once the durable operation commits. See [workspace service](../../src/modules/onboarding/services/workspace.service.ts) and [repository](../../src/modules/onboarding/repositories/onboarding.repository.ts). |
| Sample workspace | Welcome → sample preview → load sample. Load seeds categories, accounts, pockets and transactions in one transaction. After launch, App Shell and Settings expose the personal setup request. Back from the sample exit hub can return to sample. Direct manual/recommended completion uses the shared sample-clear service. The guided import commits replacement before Finish. See [sample banner](../../src/modules/onboarding/components/sample-workspace-banner.tsx), [Settings](../../src/modules/settings/screens/settings-screen.tsx) and [workspace service](../../src/modules/onboarding/services/workspace.service.ts). |
| Dashboard, reminders, backup and restore | Dashboard renders the manual checklist and links to the appropriate account/category screen. Daily reminder writes use the permission-aware notification hook. Auto backup and Drive sync use personal-workspace gates. Restore-only opens the Drive panel and restored state is finalized after database publication. Onboarding has no standalone export. See [Dashboard](../../src/modules/dashboard/screens/dashboard-screen.tsx), [reminder hook](../../src/modules/notifications/hooks/use-notification-settings.ts), [local restore](../../src/modules/local-backup/services/restore-local-backup.service.ts), [Drive restore](../../src/modules/google-drive-backup/services/restore-google-drive-backup.service.ts) and [Quick Sync](../../src/modules/google-drive-backup/services/quick-sync.service.ts). |

Local personal/sample setup uses SQLite without waiting for the network. Currency and other Settings writes can queue background sync intent, subject to workspace gates. Drive restore and OS permission prompts have external dependencies. Finance processors mounted below OnboardingGate stay off during setup. The gate and provider are generally thin. The cross-module imports from Accounts and Settings called out in ONB-F06 bypass their public entry points.

## 3. Executed evidence

The disposable probes use the existing Onboarding test harness, which applies the committed migrations to Node SQLite with foreign keys enabled and invokes production TypeScript services through Drizzle's Expo adapter. React Native and native services use the harness stubs. Probe success means its observed result was reproduced, including the defects.

| Evidence | Independent result |
| --- | --- |
| Existing Onboarding and consumer suites | **391 passed, 0 failed** across Onboarding, Data Import, Localization, Settings, Security, Google Drive Backup and Local Backup. The sample seed contains 8 accounts, 2 pockets and 31 transaction records, including 1 in Trash. Repeating sample load keeps those counts. Sample-to-manual clears tested accounts/transactions and preserves two protected categories. Recommended yields four zero-balance accounts, two bank pockets, and Cash/Bank defaults. The tests exercise a rollback after sample clearing, legacy adoption, and the sample → account import → Finish path. See [Onboarding regressions](../../src/modules/onboarding/__tests__/onboarding.test.cjs) and [import regressions](../../src/modules/data-import/__tests__/commit-import.test.cjs). |
| A — Currency minor units | A JPY account opened at `1234` and a BHD account opened at `1.234` each stored exactly 1,234 minor units with its own currency code. Foreign key check was clean. Existing guided tests also verify the custom account and simple defaults. |
| B — Recovery and retry | A fault on the second currency write made guided completion reject. SQLite already contained a completed personal workspace and one USD 12.34 account. Removing the fault and retrying the same draft left two such accounts and 2,468 total opening minor units. See ONB-F01. |
| C — Sample ownership | With one disposable note added to loaded sample data, manual completion cleared the transaction table and retained the note in personal mode. Foreign key check was clean. See ONB-F03. |
| D — Startup and restore | A pending store with an existing account remains pending on ordinary initialization. Explicit restored-workspace finalization adopted it, returned the stored default USD, and persisted completed personal status. This is the restore-specific behavior. Statement counts appear in §5. |
| E — Interrupted import | Pending metadata said USD and the existing imported-account fixture stored USD 2,550 minor units. The active currency preference remained PHP. The resumed form initializes from that preference. See ONB-F02. |
| F — Query plan | Both account-presence queries during a fresh initialization had no row cap and used a temporary B-tree for ordering. See ONB-F05. |
| Type and catalog validation | `npx tsc --noEmit` exited 0. `npm run validate:translations` passed with 3,378 keys in each of English, Filipino and Spanish. Catalog parity covers keys used by the catalogs, while ONB-F04 identifies strings that bypass them. |

## 4. Findings and pre-change investigation

P1 covers incorrect or duplicated financial setup. P2 covers recovery, UX, accessibility, performance or maintainability. Findings distinguish executed proof from source evidence. Each set of four answers describes a possible fix and its regression proof for later review.

### ONB-F01 · P1 · Setup reports failure after commit, and retry duplicates an account

1. **Problem.** Probe B produced one durable USD 12.34 opening balance after the rejected promise and two after retry. The user can see failed setup on Ready while the store already says setup is complete.
2. **Cause.** `completeGuidedSetup` commits the first transaction, then calls `saveCurrencyPreferences(getCurrencyPreferences())`. That operation starts a second settings transaction and publishes to listeners. An exception reaches `WorkspaceProvider.run`, which leaves the prior state in memory and presents the error. Custom setup has no operation guard against a second call. [Workspace service](../../src/modules/onboarding/services/workspace.service.ts#L123) · [Currency service](../../src/modules/currencies/services/currency-preferences.service.ts#L84) · [Provider](../../src/modules/onboarding/providers/workspace-provider.tsx#L46)
3. **Smallest fix.** Persist the authoritative currency once in the setup transaction and use a post-commit publication path that cannot report a failed setup. Guard duplicate submissions synchronously at the provider boundary before the first await.
4. **Regression proof.** Inject pre-commit and post-commit faults separately using the real migrated store. Assert rollback on pre-commit failure, one USD 12.34 account and completed UI on post-commit failure, preserved defaults, and one side effect on paired finish presses. Repeat with recommended, manual, import and sample conversion.

### ONB-F02 · P1 · An interrupted USD import resumes with a PHP form default

1. **Problem.** Probe E confirms the committed account and pending metadata retain USD, while currency preferences still return PHP. After a process restart the screen starts again at Welcome and shows the preference as the guided selection. Accepting that default can complete a PHP workspace around the existing USD account or initialize another account in PHP. The imported account itself keeps USD.
2. **Cause.** Import calls `markOnboardingPendingInContext(tx, draft.defaultCurrency)`, and `readWorkspaceStateFromDatabase` returns the persisted pending currency. The onboarding screen initializes `guidedCurrency` from `currencyPreferences.defaultCurrency` and mirrors that source with an effect. The import strategy, nickname draft, ready step and imported count are in-memory only. [Import commit](../../src/modules/data-import/services/commit-import.service.ts#L91) · [Workspace service](../../src/modules/onboarding/services/workspace.service.ts#L77) · [Screen](../../src/modules/onboarding/screens/onboarding-screen.tsx#L64)
3. **Smallest fix.** Initialize the pending form from the explicitly persisted import currency when present. Keep the regular app default for clean setups and allow deliberate currency changes. Product should decide whether an interrupted import resumes after account choice or returns to Welcome with a visible record of the retained import.
4. **Regression proof.** Commit an account-only CSV with no currency column while guided USD is selected, restart with PHP as the app preference, open the currency step, and finish with the correct defaults without rerunning the import. Verify existing account ID, denomination, amount and import history. Cover fresh setup, cancel before import, sample conversion, JPY, BHD, and deliberate override.

### ONB-F03 · P2 · Sample notes carry into the personal workspace

1. **Problem.** Probe C establishes retention. The sample banner says changes here are temporary, but the note became visible to the personal workspace after completing setup. The product decision is whether sample-created Notes should be discarded with practice records or explicitly retained with user consent. No attachment bytes or cloud upload were tested.
2. **Cause.** Notes can be created through the normal stack in sample mode. `clearSampleWorkspaceIfNeeded` clears scheduled activity, transactions, goals, accounts and custom categories. Notes has an independent table and creation has no workspace gate. [Sample banner](../../src/modules/onboarding/components/sample-workspace-banner.tsx) · [Cleanup service](../../src/modules/onboarding/services/workspace.service.ts#L223) · [Create Note](../../src/modules/notes/services/create-note.service.ts)
3. **Smallest fix.** Decide the retention contract first. If discarding, use the existing ownership boundary and make Notes record cleanup atomic with sample exit, with safe after-commit cleanup of attachment files. If retaining, tell the user on the sample and exit surfaces. Check the same contract for labels, subscriptions, budgets and settings before changing cleanup.
4. **Regression proof.** Create a sample note through the real Notes service with and without attachments, cancel setup once, then exercise manual, recommended and guided import. Assert the agreed note and file outcome, rollback when transition fails, and that fresh/legacy personal records survive.

### ONB-F04 · P2 · Localized copy and accessible state gaps

1. **Problem.** Source confirms English-only copy in the sample preview and exit hub, direct manual/recommended confirmation, restore wrapper, workspace errors, sample banner, dashboard checklist, and several action labels. The Back accessibility label can announce returning to Welcome while the handler moves one step back. Currency rows show selection with a check icon but publish no selected state. Progress dots expose a role without current/total values. The reminder row and inner switch each have the same accessible label.
2. **Cause.** The branches and components use literal strings, independent navigation labels, and inconsistent accessibility props. Equality of the three catalogs does not cover these JSX literals. [Onboarding screen](../../src/modules/onboarding/screens/onboarding-screen.tsx) · [Guided steps](../../src/modules/onboarding/components/guided-onboarding-steps.tsx) · [Step shell](../../src/modules/onboarding/components/onboarding-step-shell.tsx) · [Dashboard checklist](../../src/modules/onboarding/components/manual-setup-checklist.tsx)
3. **Smallest fix.** Localize the existing strings and action labels in the owning catalogs, expose selected and progress values, and provide a single accessible switch for the reminder. Preserve localized language-write behavior already covered in the Localization audit.
4. **Regression proof.** Render the relevant Onboarding branches, failure modal, Sample banner and Dashboard checklist with en/fil/es, assert meaningful accessible state and action paths, then check TalkBack/VoiceOver reading and focus after Back, switching and dismissing.

### ONB-F05 · P2 · Synchronous setup work and unbounded existence reads

1. **Problem.** Host probes counted 138 synchronous prepared statements for sample creation and 122 for sample-to-guided recommended. Provider marks busy and immediately invokes the service, so the spinner can wait behind the write. Startup/restore account-presence probes hydrate whole sorted row sets, with temporary B-tree ordering in the measured query plans.
2. **Cause.** WorkspaceProvider starts the operation in the same call stack. Sample seed and guided completion include synchronous Expo SQLite calls. `hasAccountWorkspaceData` checks `listAccounts().length` and `listAccountTypes().some(...)`; the import default lookup also hydrates all accounts. [Provider](../../src/modules/onboarding/providers/workspace-provider.tsx#L46) · [Accounts workspace service](../../src/modules/accounts/services/workspace-accounts.service.ts#L138) · [Accounts repository](../../src/modules/accounts/repositories/accounts.repository.ts#L10)
3. **Smallest fix.** Run bounded existence and first-active queries through Accounts, preserving current ordering and inclusion rules where they affect the chosen account. Let busy UI paint before non-trivial setup work while keeping one owner and one atomic financial write. Profile the write and only change batching if measured JS stalls remain.
4. **Regression proof.** Assert capped SQL work and query plan on fresh, legacy, archived-only and large restore fixtures. Retain the same selected active account and sample counts. Verify first paint, in-flight action gating and no duplicate writes, then profile release-device frame timings.

### ONB-F06 · P2 · Cross-module imports bypass the public boundary

1. **Problem.** Source confirms one Accounts utility deep import in the screen and three Settings service deep imports from the workspace service.
2. **Cause.** The screen imports `accounts/utils/account-input` and the service reaches into `settings/services/` for experience defaults, default accounts and nickname persistence. These call sites bypass the owner modules' public interfaces. [Onboarding screen](../../src/modules/onboarding/screens/onboarding-screen.tsx#L35) · [Workspace service](../../src/modules/onboarding/services/workspace.service.ts#L1)
3. **Smallest fix.** Reuse narrowly scoped exports on the owners' public interfaces, preserving transaction context and avoiding a new eager dependency cycle.
4. **Regression proof.** Typecheck, run both owner suites with Onboarding and inspect a fresh startup/import smoke test for circular loading or added eager work.

### ONB-F07 · P2 · Narrow and large-text Welcome clipping

1. **Problem.** Native reproduced on the installed v1.8.0 Android build. At 360dp and 150%, the second Welcome bullet is cut off and the third starts below the scroll area. At 320dp and 200%, all three bullets are absent from view, Restore is largely below the viewport, and See an example workspace is missing from the visible footer. A swipe at 320dp did not recover the actions. Related source risks remain for the assisted header/search with keyboard, the one-line sample warning and 36dp sample action, and the notification icon/copy/switch row. See §6 for evidence.
2. **Cause.** The outer guided host is a flex view, while the shell pins the heading and footer around an inner scroll area and has a 360dp minimum height. The banner and switch row have competing horizontal siblings. [Step shell](../../src/modules/onboarding/components/onboarding-step-shell.tsx#L34) · [Sample banner](../../src/modules/onboarding/components/sample-workspace-banner.tsx#L16) · [Guided steps](../../src/modules/onboarding/components/guided-onboarding-steps.tsx#L595)
3. **Smallest fix.** Let Welcome's content and actions scroll together when the viewport cannot fit them. Preserve the current layout at comfortable sizes. Verify the related rows in §6 and use a 44dp effective sample action with a readable complete warning. Keep layout changes local and use the existing native scrolling rather than adding JS measurement to text input.
4. **Regression proof.** Capture whole-screen before/after evidence at the same width, font/display scale, locale, data and keyboard state. Check footer reachability, no overlap or unnoticed clipping, screen reader navigation and a useful complete value path for any intentionally shortened secondary label.

### ONB-F08 · P2 · Reminder save outcome can be misleading

1. **Problem.** Source risk. The Off handler updates the step display before it knows whether SQLite accepted the write. With a write failure, Ready can omit a reminder which remains stored as enabled. Permission denial on enable returns false, while the screen omits the hook's save/load errors. Navigation can continue while an enable prompt or save is pending.
2. **Cause.** The screen maintains its own reminder value, discards the false-result path for disable, and passes only general workspace busy state to the step. The reminder hook owns authoritative values and catches write failures. [Screen handler](../../src/modules/onboarding/screens/onboarding-screen.tsx#L105) · [Notification hook](../../src/modules/notifications/hooks/use-notification-settings.ts#L119)
3. **Smallest fix.** Use the existing authoritative setting and save result, guard pending changes, and expose localized retry/permission feedback while allowing users to skip reminders deliberately.
4. **Regression proof.** Inject an aborted update on disable, deny and grant permissions on separate runs, and test rapid toggle and Continue. Assert persisted state and Ready agree, then check back/re-entry and that any async reminder synchronization stays separate from personal setup completion.

## 5. Runtime performance against 60–120fps

| Operation, isolated host probe | Synchronous prepared statements and row bounds |
| --- | --- |
| Fresh workspace initialization | **3 SELECTs**. One bounded settings read, followed by full account and account-type reads when no completed or explicitly pending state exists. The account reads have no `LIMIT`. Both use temp B-tree sorts in the measured plans. |
| Valid completed or explicit pending startup | **1 SELECT** limited by the five onboarding settings keys. |
| Reminder settings on mounting the onboarding screen | **1 deferred SELECT** for the reminder settings group. The hook cancels on cleanup/replacement. The screen mounts the hook on Welcome and consumes settings before the notification step needs them. |
| Fresh sample creation | **138 statements** in the fixture, including 34 SELECTs, 102 INSERTs and begin/commit. Fixture size is fixed. Synchronous seed work runs on the JS call stack. |
| Sample to guided recommended | **122 statements** in the fixture, including 10 SELECTs, 10 DELETEs, one UPDATE, 97 INSERTs and two begin/commit pairs. Cleanup work scales with populated relation rows. The second transaction is the redundant preference write in ONB-F01. |
| Finalize restored explicit-pending store with four existing accounts | **8 statements** in the fixture, three SELECTs and five upserts. A valid completed marker requires only the settings read. An account/type presence check scales with fetched rows. |

Counts exclude migrations, parent providers, the native platform, backup file I/O and real processor work. They establish work shape and query timing relative to the event, without measuring native frame duration. Currency search uses an in-memory fixed catalog and zero SQLite queries per keystroke, though the step creates all matching row elements in its scroll view. Brand and active-step JSX can re-render on the provider's busy/error updates because it exposes one memoized context to the gate, Settings, Dashboard and backup consumers. The normal Stack stays unmounted during setup, so the main navigation consumers do not take per-keystroke updates from the wizard. The targeted native profile should measure first press to busy paint, largest practice-workspace conversion, currency list scroll and keyboard, and dashboard entry using the **16.6ms at 60fps / 8.3ms at 120fps** budgets.

## 6. Unified native layout, localization and accessibility

**Android Welcome smoke and visual evidence.** A disposable secondary user launched the installed v1.8.0 (versionCode 22) on a Pixel-class `sdk_gphone64_x86_64` emulator running Android 14/API 34. The installed APK's exact source revision was unavailable. All three screenshots use default display density (440 dpi), English, portrait, a fresh workspace and closed keyboard. At 320dp, the captured screen was byte-identical after an attempted upward swipe. Android process-exit logs also recorded Google Play Services' font provider dying during the session, which limited reliable interaction past Welcome.

| Logical viewport and font scale | Content width and system insets | Observed result |
| --- | --- | --- |
| 393 × 851dp, 100% | ~361dp content width after screen padding. Status/navigation insets ~49/48dp. | All three Welcome bullets and all three actions are visible. [Screenshot](onboarding-evidence/android-393dp-100pct.png) |
| 360 × 720dp, 150% | 328dp content width. Status/navigation insets ~42/48dp. | Second bullet is clipped at the lower edge of its area and the third is below it. All three action labels are visible. [Screenshot](onboarding-evidence/android-360dp-150pct.png) |
| 320 × 640dp, 200% | 288dp content width. Status/navigation insets ~37/48dp. | The bulleted area is out of view. Get started remains visible, Restore a backup is below the navigation area, and the sample action is off-screen. [Screenshot](onboarding-evidence/android-320dp-200pct.png) |

Welcome should expose each description and all three actions through readable reflow or scrolling at supported widths and text sizes. Other steps and locales below remain pending on a stable release candidate.

| Surface and state | Fixture and expected behavior |
| --- | --- |
| Welcome, sample preview, sample banner and exit hub | Exercise en/fil/es, narrow width and largest fonts. Keep the backup/example links, warning, sample badge and exit CTA visible or scrollable. Verify the 44×44 effective target and cancel/Back behavior. Findings ONB-F04 and ONB-F07. |
| Nickname, language, currency and account strategy | Use a 40-character nickname with unbroken text or accents, long translated options, selected check and error/retry. On Currency test matching and empty search with keyboard open and closed. Ensure pinned content yields enough room to read rows and reach Continue. Verify selected semantics and the announced progress. Findings ONB-F04 and ONB-F07. |
| Custom account and calculator | Use a valid 100-character account name, accented text and emoji, zero, negative and large valid amounts within the supported currency precision. Check JPY, PHP and BHD, template chips and error, including keyboard, Android Back and calculator dismissal. Confirm the amount and action remain legible. |
| Import, reminders, Ready and completion | Exercise a long valid CSV filename, native file picker cancel/retry, partial setup restart, permission denial and failure, with long account/nickname text and translated reminder copy. Check pressed, pending, disabled and completion states, TalkBack/VoiceOver navigation and whether hidden account amounts are announced in consumers. No monetary total appears on Ready. The Dashboard, Search and backup reports own their downstream privacy behavior. Findings ONB-F01, ONB-F02, ONB-F07 and ONB-F08. |
| Direct manual/recommended, restore and Dashboard checklist | Exercise sample replacement warning, restored-data confirmation and manual checklist progress at narrow width and larger fonts. Check confirm, error and next incomplete step. Validate keyboard and Back with Drive sign-in and passphrase dialogs. |

Complete the matrix at 320/360/390 logical dp, normal and approximately 130/150/200% font scale, and larger display size. Include the smallest supported form factor and tablet/split-window where supported. The Android manifest locks the main activity to portrait. Use valid lengths and amounts for each fixture, keep supported text scaling enabled, and capture whole-screen screenshots with OS, insets and scale recorded. Screen-reader focus, action reachability and text containment need device evidence for each reproduced defect.

## 7. Review and sign-off

- [x] Inventory existing coverage and select the next priority feature.
- [x] Trace entry, state, ownership, cross-feature actions, persistence and recovery paths.
- [x] Exercise migrated SQLite setup, fault/retry, currency and recovery probes, host consumer suites, catalog parity and TypeScript.
- [ ] Settle the interrupted-import resume and sample-created record retention policies before remediation.
- [ ] Fix and retest ONB-F01 and ONB-F02 before feature sign-off. Review ONB-F03 through ONB-F08 with the owning modules.
- [ ] Complete release-candidate layout, keyboard/system Back, TalkBack/VoiceOver, offline/native providers, restore, and release-device frame profiling. Native performance acceptance is open.

## Appendix. Repeating the host checks

```powershell
$suites = @(rg --files src/modules/onboarding src/modules/data-import src/modules/localization src/modules/settings src/modules/security src/modules/google-drive-backup src/modules/local-backup -g '*.test.cjs')
node --test --test-concurrency=4 @suites
npx tsc --noEmit
npm run validate:translations
```

To repeat the audit-only SQLite checks, reuse the migrated setup from [onboarding.test.cjs](../../src/modules/onboarding/__tests__/onboarding.test.cjs) in a disposable harness:

- **Probe B.** Create a `BEFORE INSERT ON settings` trigger that aborts when `NEW.key = 'currency_display_symbol'` and the store already has `onboarding.status = 'completed'`. Call `completeGuidedSetup({ currencyCode: "USD", account: { name: "Audit wallet", template: "cash", openingAmount: "12.34" } })`. After the rejected promise, read both workspace state and matching account rows. Drop the trigger, repeat the same call, and read the matching rows again.
- **Probes A and C.** On fresh migrated fixtures call guided custom setup with JPY `1234` and BHD `1.234` and read the stored currency/minor-unit pairs. Separately load sample, insert `notes(id,title,content,created_at,updated_at)` with `audit-note`, `Practice only`, `Fictional text`, `1`, `1`, complete manual setup and read `notes`, `transactions` and `PRAGMA foreign_key_check`.
- **Probes D, E and F.** Count SQL at the harness `prepareSync` boundary after migrations and reset the count for each operation. Execute `EXPLAIN QUERY PLAN` on the two emitted account/type reads. Start a separate fixture with `markOnboardingPendingInContext(db, "USD")`, make one USD 25.50 account, then compare `initializeWorkspaceState()`, `getCurrencyPreferences()` and the stored account. For restore finalization set the actual default USD and call `finalizeRestoredWorkspace()` on the pending store.
