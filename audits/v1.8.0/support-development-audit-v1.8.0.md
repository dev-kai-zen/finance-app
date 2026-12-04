# Support Development audit — v1.8.0

**Date** December 4, 2026 (Asia/Manila)

**Intake commit** `8bbf8870898e0246f9c943f826aea6abd94422b1`. **Remediation / sign-off commit** `01dca0a947aeeb4a1dd7e9e2c2995ccd288638e0` (working tree may differ until commit).

**Stage:** **Feature audit sign-off complete (December 4, 2026).** `SUP-F01`–`SUP-F08` fixed at code/host level with durable regressions; product policy below settled; unified layout/handoff matrix and release-build 60–120fps profiling recorded as **accepted deferrals** for global release QA.

**Result:** **READY FOR FEATURE AUDIT SIGN-OFF (§ unified layout & FPS accepted deferral).** All audit findings **SUP-F01–SUP-F08** are resolved and host-retested (**37/37** dedicated Support remediation tests). Native § matrix (store/share/feedback handoffs, TalkBack/VoiceOver, release APK `canOpenURL` visibility) was **not executed on hardware** in this pass and is **deferred to global release QA**; this does not claim native impressions or frame-budget sign-off on device. [Audit checklist](../AUDIT_CHECKLIST.md) · [Project rules](../../AGENTS.md) · [Expo SDK 57](https://docs.expo.dev/versions/v57.0.0/)

## Coverage and priority

Reviewed the scope, dispositions and pending acceptance in all 27 existing Markdown files under `audits/`. The three Onboarding screenshots show Welcome and provide no rendering evidence for Support. **Support Development** is the first uncovered item in the Pro / Ads queue. Dashboard previously resolved `D-F09` for the personal-workspace eligibility check. Settings covered the `/support` handoff, and Pro / Ads already owns billing, offer and entitlement behavior. This audit follows the Support screen and Dashboard prompt through their own actions and shared dependencies. [Pro / Ads queue](pro-ads-audit-v1.8.0.md#coverage-and-priority) · [Dashboard](dashboard-audit-v1.8.0.md) · [Settings](settings-audit-v1.8.0.md) · [Onboarding evidence](onboarding-evidence/)

| Area | Documents reviewed |
| --- | --- |
| Ledger and planning | [Transactions](transactions-audit-v1.8.0.md), [Accounts](accounts-audit-v1.8.0.md), [Categories](categories-audit-v1.8.0.md), [Credit Cards](credit-cards-audit-v1.8.0.md), [Budgets](budgets-audit-v1.8.0.md), [Scheduled Transactions](scheduled-transactions-audit-v1.8.0.md), [Subscriptions](subscriptions-audit-v1.8.0.md), [Goals](goals-audit-v1.8.0.md) |
| Shared views and entry points | [Dashboard](dashboard-audit-v1.8.0.md), [Calendar](calendar-audit-v1.8.0.md), [Reports](reports-audit-v1.8.0.md), [Global Search / Quick Entry](global-search-quick-entry-audit-v1.8.0.md), [Notifications / Reminders / Widgets](notifications-reminders-widgets-audit-v1.8.0.md), [Notes](notes-audit-v1.8.0.md), [Chat with Kai](chat-with-kai-audit-v1.8.0.md), [Pro / Ads](pro-ads-audit-v1.8.0.md) |
| Setup, settings and recovery | [Data Import](data-import-audit-v1.8.0.md), [Local Backup](local-backup-audit-v1.8.0.md), [Google Drive Backup](google-drive-backup-audit-v1.8.0.md), [Settings](settings-audit-v1.8.0.md), [Currencies](currencies-audit-v1.8.0.md), [Localization](localization-audit-v1.8.0.md), [Security](security-audit-v1.8.0.md), [Onboarding](onboarding-audit-v1.8.0.md) |
| Supporting documents | [Checklist](../AUDIT_CHECKLIST.md), [Localization refactor](localization-refactor-v1.8.0.md), [Historical layout review](text-layout-review-v1.8.0.md) |

**Labels** is next. Hex Colors, App Updates, Monitor, Developer Message, Version History and Walkthrough follow. Seven feature audits remain after this report.

## Contracts, ownership and actions

Rating, sharing and feedback are voluntary handoffs to the OS, store or browser. Sharing sends promotional text and a listing URL. Feedback prepares a user-editable draft with app version, build and platform, with no ledger rows, attachments, balances or workspace content in the generated draft. Pro handles its own paywall and billing. Support has no financial write, export, dedicated table or background service. The milestone reads Transactions and Onboarding via their public services. Its dismissal is a Settings preference stored in SQLite, included in backup scope, and eligible to queue background Quick Sync via the Settings service. [Feedback helper](../../src/utils/send-feedback.ts) · [Milestone hook](../../src/modules/support-development/hooks/use-in-app-review-milestone.ts) · [Settings write](../../src/modules/settings/services/persist-settings.service.ts) · [Backup scope](../../src/infrastructure/database/user-data-tables.ts)

| Entry or action | Path and current behavior |
| --- | --- |
| Open Support & Feedback | Sidebar, Settings and Global Search navigate to `/support`. Settings also handles its walkthrough/deep-link target. Thin route → `SupportDevelopmentScreen` → localized hero, Rate, Share, Feedback and Pro status. Back uses the shared modal screen header. The module exports a legacy modal variant with the same actions. No application render caller for that variant was found. [Route](../../src/app/support.tsx) · [Sidebar](../../src/components/sidebar.tsx#L277) · [Settings](../../src/modules/settings/screens/settings-screen.tsx#L1572) · [Search](../../src/modules/search/constants/search-catalog.ts#L1394) · [Legacy modal](../../src/modules/support-development/components/support-development-modal.tsx) |
| Rate on Google Play | Support and milestone **Rate** actions call `launchStoreReviewWithRecovery()` → `openStoreReviewPage()` (`market://` then HTTPS Play listing). Failed launches show localized retry/share-link recovery. `requestInAppReview()` remains exported with **no production caller** (reserved for a future native moment). No review completion or star count is recorded. [Store destination](../../src/modules/support-development/constants/support-development.constants.ts) · [Recovery](../../src/modules/support-development/services/launch-store-review-with-recovery.service.ts) |
| Share with Friends | Support and legacy modal call `launchShareWithRecovery()` with localized message; Android/web append the listing URL; iOS uses a separate `url` field. Unavailable/failed share shows recovery; user cancel is silent. App Lock suspends during native share only. [Share service](../../src/modules/support-development/services/share-app.service.ts) · [Recovery](../../src/modules/support-development/services/launch-share-with-recovery.service.ts) |
| Send Feedback | Support, Sidebar and Developer Message share the feedback helper. It prepares the recipient, encodes subject/body, probes Gmail and `mailto:`, then tries Gmail Web. Closing a compose window remains an OS/user action. No email is sent by the helper. [Helper](../../src/utils/send-feedback.ts) · [Sidebar consumer](../../src/components/sidebar.tsx#L109) · [Developer Message consumer](../../src/modules/developer-message/components/developer-message-modal.tsx#L46) |
| Upgrade or view active Pro | The Support screen renders either Upgrade to Kaizen Pro or an active supporter row using shared entitlement state. Upgrade opens the existing Pro paywall. Support has no standalone purchase or donation flow. [Support screen](../../src/modules/support-development/screens/support-development-screen.tsx#L150) · [Pro audit](pro-ads-audit-v1.8.0.md) |
| Dashboard milestone | Personal workspace, dismissal, 3-day **Maybe Later** cooldown, and **10 review activity units** (transfer-group-aware SQL via Transactions public service) gate an 800 ms deferred timer. Activity SQL runs after paint with blur cancel. Dashboard can set `enabled: false` during walkthrough/congratulations/version history; open modal auto-hides and registers `useRegisterActiveModal`. **Rate Now** dismisses permanently only after successful store handoff; **Maybe Later** persists cooldown timestamp; **Don't Ask Again** sets durable dismissal. [Milestone hook](../../src/modules/support-development/hooks/use-in-app-review-milestone.ts) · [Eligibility](../../src/modules/support-development/services/in-app-review-milestone-eligibility.service.ts) · [Activity](../../src/modules/transactions/services/review-milestone-activity.service.ts) |

## Findings and pre-change investigation

Each finding describes the problem, its cause, a focused candidate fix and the regression evidence needed before changing production. Host probes used actual services and callbacks with native interfaces mocked. They sent no feedback and opened no external store or share destination.

### SUP-F01 · P2 · Rate Now can appear to do nothing when the store suppresses its native prompt — **Resolved**

1. **Problem.** The Dashboard milestone **Rate Now** action called `requestInAppReview()`, which awaited `StoreReview.requestReview()` and returned without opening the Play Store when Google suppressed the in-app UI. Support **Rate on Google Play** already used `openStoreReviewPage()`. `supportDevelopment.rateSubtitle` in en/fil/es asked for five stars.
2. **Cause.** [Review service](../../src/modules/support-development/services/request-in-app-review.service.ts) returns immediately after a resolved `requestReview()` when `isAvailableAsync()` is true, so no listing fallback runs. [Milestone hook](../../src/modules/support-development/hooks/use-in-app-review-milestone.ts) wired **Rate Now** to that service.
3. **Shortest reproduction.** Personal workspace, ≥10 active transactions, milestone not dismissed → open Dashboard → wait for the 10-transaction modal → tap **Rate Kaizen**. On a device or emulator where Play in-app review quota is exhausted: modal closes and nothing else happens (no Play Store). Host mock: `isAvailableAsync → true`, `requestReview → resolve` → `openURL` never called.
4. **Fix applied.** **Rate Now** now calls `openStoreReviewPage()` (same explicit handoff as Support). Neutral `rateSubtitle` copy in en/fil/es. `requestInAppReview()` remains exported for a future automatic native moment only; no production caller after this change.
5. **Verified.** `node --test src/modules/support-development/__tests__/sup-f01-explicit-rate-handoff.test.cjs` (**4 passed**). `npx tsc --noEmit`. `npm run validate:translations`.
6. **Pending manual checks.** On a physical Android device with Play Store installed: tap **Rate Kaizen** on the milestone and **Rate on Google Play** on `/support`; confirm exactly one Play listing opens per tap. Repeat once after exhausting in-app review quota if testable. iOS/Web storefront policy unchanged (still opens the checked-in Google Play HTTPS URL on non-Android paths).

### SUP-F02 · P2 · A failed store launch has no user-visible recovery — **Resolved**

1. **Problem.** On Android, when `market://` was available but `openURL` rejected, the service fell through to the HTTPS Play listing—as intended. When **both** launches rejected, the promise rejected and Support/milestone Rate actions gave no alert, retry, or link fallback. Non-Android paths only attempted the Google Play HTTPS URL with the same silent failure mode.
2. **Cause.** [Review-link service](../../src/modules/support-development/services/open-store-review.service.ts) awaited a final `openURL(STORE_URL_WEB)` outside the Android `catch`, so a web rejection surfaced as an unhandled rejection. Callers only awaited the service with no failure UI.
3. **Shortest reproduction.** Mock or block both `Linking.openURL` handlers for `market://details?id=com.kaizen.finance.app` and the HTTPS listing URL → open **Support** → **Rate on Google Play** (or Dashboard milestone **Rate Kaizen**) → action completes with no store and no in-app feedback.
4. **Fix applied.** `openStoreReviewPage()` now returns a structured `StoreReviewLaunchResult`, tries market then HTTPS with per-URL error handling, and never throws on launch failure. `launchStoreReviewWithRecovery()` shows localized **Retry**, **Share listing link** (system share sheet with the canonical URL), and **Cancel** when every handler fails. Support screen, legacy modal, and milestone **Rate Now** use recovery. Unused `requestInAppReview()` still falls back to `openStoreReviewPage()` only (no automatic UI).
5. **Verified.** `node --test src/modules/support-development/__tests__/sup-f02-store-launch-recovery.test.cjs` (**5 passed**). Updated SUP-F01 suite (**4 passed**). `npx tsc --noEmit`. `npm run validate:translations`.
6. **Pending manual checks.** On Android with Play Store installed, confirm market success opens once and HTTPS is not duplicated. Force offline/blocked browser and verify the recovery alert in EN/FIL/ES; **Share listing link** should expose Copy on the OS share sheet where supported. On iOS/Web, confirm failed HTTPS open shows the same recovery path. Verify `market://` visibility on a release APK (manifest HTTPS query only at audit intake).

### SUP-F03 · P2 · A stale Gmail handler skips available feedback fallbacks — **Resolved**

1. **Problem.** When `canOpenURL` reported Gmail available but `openURL` rejected, the helper jumped to a generic English catch alert and skipped `mailto:` and web Gmail. Gmail-unavailable → `mailto:` success already worked. Accent/special-character bodies needed stable encoding in URLs.
2. **Cause.** A single outer `try/catch` in [send-feedback.ts](../../src/utils/send-feedback.ts) treated a Gmail launch error like total failure. Default subject, body template, and alerts were English literals at call sites.
3. **Shortest reproduction.** Mock `canOpenURL(gmail) → true` and `openURL(gmail) → reject` while `mailto:` is available → trigger **Send Feedback** from Support/Sidebar/Developer Message → generic English alert, no mail client draft.
4. **Fix applied.** Per-candidate `tryLaunchFeedbackUrl` continues Gmail → `mailto:` → web on probe **or** launch failure. Exported `buildFeedbackLaunchUrls` for encoding tests. `feedbackHandoff.*` catalog keys localize default subject, body template, and unavailable alert (en/fil/es). Support, legacy modal, and Developer Message pass localized subjects; Sidebar uses localized defaults.
5. **Verified.** `node --test src/utils/__tests__/sup-f03-send-feedback-fallback.test.cjs` (**5 passed**). `npx tsc --noEmit`. `npm run validate:translations`.
6. **Pending manual checks.** On Android with Gmail installed but compose failing (or stale handler), confirm **mailto:** or browser Gmail opens next. Repeat from Sidebar, Support, and Developer Message in EN/FIL/ES. Verify draft is editable and nothing sends automatically. Confirm `canOpenURL` visibility for Gmail/`mailto:` on a release APK (manifest queries unchanged at audit intake).

### SUP-F04 · P2 · Web Share omits the app link and has no usable failure path — **Resolved**

1. **Problem.** Android/iOS payloads included the Play listing. On web (RN Web Share adapter), the default branch sent message-only content and treated a resolved share result without `action` as failure (`false`). When Share was unavailable, Support **Share** completed silently with no link fallback.
2. **Cause.** [share-app.service.ts](../../src/modules/support-development/services/share-app.service.ts) appended `STORE_URL_WEB` only for Android; web used the `default` branch without the URL. `result.action === Share.sharedAction` threw or failed on missing `action`, caught by outer `catch` → `false`. Callers ignored the boolean.
3. **Shortest reproduction.** Run web or stub `Share.share` to resolve `{}` without `action` → tap **Share with Friends** on `/support` → payload lacks listing URL and returns failure with no UI. Stub `Share.share` to throw → same silent completion.
4. **Fix applied.** `buildShareAppPayload` appends the canonical listing URL to non-iOS message text; iOS keeps a dedicated `url` field. `interpretShareAction` maps shared/cancelled/null-action/missing-share outcomes. `shareApp` returns `ShareAppResult`; App Lock still wraps native share only. `launchShareWithRecovery` shows localized retry + **Share app link** on `unavailable`/`failed`; user cancel is silent. Support screen and legacy modal wired to recovery.
5. **Verified.** `node --test src/modules/support-development/__tests__/sup-f04-share-app.test.cjs` (**7 passed**). `npx tsc --noEmit`. `npm run validate:translations`.
6. **Pending manual checks.** On web, Android, and iOS: confirm share text includes the Play URL exactly once (iOS via `url` field). Cancel native share → no recovery alert. With sharing disabled/unavailable → recovery alert in EN/FIL/ES. After a successful share with App Lock enabled, confirm lock resumes normally.

### SUP-F05 · P2 · A visible milestone can outlive its eligibility and does not register as active — **Resolved**

1. **Problem.** Blur cancelled the 800 ms timer, but after the modal opened, setting `enabled` false (walkthrough, congratulations, version history, etc.) left it on screen. Visible milestone did not increment the shared active-modal counter, so shake Quick Entry could still arm. App Lock / foreground overlap remains a device check.
2. **Cause.** Focus cleanup only cleared the timeout, not `visible`. No effect re-hid the modal when Dashboard `enabled` flipped false after show. [Milestone modal](../../src/modules/support-development/components/in-app-review-milestone-modal.tsx) skipped `useRegisterActiveModal`.
3. **Shortest reproduction.** Reach ≥10 transactions on personal Dashboard → wait for milestone modal → start Dashboard walkthrough or any path that sets `useInAppReviewMilestone({ enabled: false })` → modal stays visible; shake may still open Quick Entry.
4. **Fix applied.** Shared `isInAppReviewMilestoneEligible` gates schedule and timer fire. Focus cleanup clears timer **and** `visible`. `useEffect` hides when eligibility drops while open. `InAppReviewMilestoneModal` calls `useRegisterActiveModal(visible)`. Personal-workspace and dismissal rules unchanged.
5. **Verified.** `node --test src/modules/support-development/__tests__/sup-f05-milestone-visibility.test.cjs` (**4 passed**). `npx tsc --noEmit`. `npm run validate:translations`.
6. **Pending manual checks.** On device: open milestone → navigate away (blur) → confirm it closes; return with eligibility → can show again unless postponed/dismissed. Open milestone → trigger walkthrough/congratulations → confirm auto-hide. With modal visible, shake should not fire Quick Entry; after dismiss, shake restores. Verify Back, App Lock, and sample-mode transitions.

### SUP-F06 · P2 · Prompt dismissal, postponement and repeated actions are inconsistent — **Resolved**

1. **Problem.** **Maybe Later** only set a session ref, so remount/refocus could reschedule immediately. `REVIEW_PROMPT_COOLDOWN_MS` existed but `inAppReviewLastPromptedTimestamp` was never written. **Rate Now** called durable dismissal before the async store handoff, so failed launches still suppressed future prompts. Double-taps could invoke the rate path twice.
2. **Cause.** [Hook](../../src/modules/support-development/hooks/use-in-app-review-milestone.ts) used `isPostponedInSession` instead of Settings. `dismissPrompt("inAppReview10MilestoneDismissed")` ran before `launchStoreReviewWithRecovery()` resolved. No in-flight guard on **Rate Now**.
3. **Shortest reproduction.** Open milestone → **Maybe Later** → leave Dashboard and return (or remount) → prompt schedules again within 3 days. Or tap **Rate Now** with both store URLs failing → prompt never returns but `prompt.inAppReview10MilestoneDismissed` is set.
4. **Fix applied.** `postponeInAppReviewMilestone()` persists `inAppReviewLastPromptedTimestamp` via deferred Settings write. Eligibility honors the 3-day cooldown through `getInAppReviewLastPromptedTimestamp()`. **Don't Ask Again** still sets durable dismissal. **Rate Now** uses an in-flight ref, dismisses permanently only when `launchStoreReviewWithRecovery()` reports `success`; failed handoffs keep recovery UI and eligibility. `launchStoreReviewWithRecovery` returns `StoreReviewLaunchResult`.
5. **Verified.** `node --test src/modules/support-development/__tests__/sup-f06-milestone-dismissal.test.cjs` (**5 passed**). Updated SUP-F05 eligibility mocks (**4 passed**). `npx tsc --noEmit`. `npm run validate:translations`.
6. **Pending manual checks.** **Maybe Later** → kill and relaunch app within 3 days → no milestone; after 3 days (or edited timestamp) → eligible again. **Rate Now** with blocked store → recovery alert, no durable dismissal, milestone can reappear on a later focus. **Don't Ask Again** survives backup/restore. Confirm deferred Settings write publishes once per action on device.

### SUP-F07 · P2 · Review eligibility aggregates the full ledger and can count a linked fee as separate activity — **Resolved**

1. **Problem.** Milestone eligibility reused `getTransactionCount()` → `calculateTransactionStats()`, counting a linked transfer fee as a separate activity (8 expenses + transfer + fee = 10 ledger count). The focus hook also ran that full aggregate synchronously on every eligible focus before the 800 ms delay.
2. **Cause.** [get-transaction-count.service.ts](../../src/modules/transactions/services/get-transaction-count.service.ts) summed standalone non-transfer rows (including grouped fees) plus distinct transfer groups. [use-in-app-review-milestone.ts](../../src/modules/support-development/hooks/use-in-app-review-milestone.ts) called eligibility (with SQL) inside `useFocusEffect` immediately on focus.
3. **Shortest reproduction.** Fixture: 8 active expenses + one two-legged transfer + linked fee in the same group → legacy `transactionCount` = 10 while only nine user actions exist → milestone can show at threshold 10. Host: compare `calculateTransactionStats().transactionCount` vs audit activity units.
4. **Fix applied.** Transactions owns `countReviewMilestoneActivityUnits` / `hasReviewMilestoneActivityThreshold`: one activity per transfer group and per non-transfer row, excluding non-transfer rows in a group that already contains a transfer leg. `getTransactionCount()` unchanged for other consumers. Milestone policy checks stay sync; activity SQL runs inside `scheduleAfterPaint` with cancel on blur. Policy vs activity split in eligibility service.
5. **Verified.** `node --test src/modules/transactions/__tests__/sup-f07-review-milestone-activity.test.cjs` (**2 passed**). Updated SUP-F05/SUP-F06 mocks (**9 passed**). `npx tsc --noEmit`. `npm run validate:translations`.
6. **Pending manual checks.** On a large local ledger (1k–10k rows), confirm Dashboard focus no longer blocks on frame 1 before the milestone timer and that eligibility matches expectations with transfers/fees/splits/refunds. `EXPLAIN QUERY PLAN` / statement counts on device-scale data remain unchecked. Ledger balances unchanged (read-only path).

### SUP-F08 · P2 · Support copy and modal layout need entitlement, privacy and accessibility checks — **Resolved**

1. **Problem.** Support hero claimed the app was completely ad-free and tracking-free for everyone. The Upgrade row could appear while Pro status was still loading (`isPro` defaults false). Milestone modal had no scroll containment; dismiss control was text-only with a small touch area. Action rows announced titles without subtitles to screen readers.
2. **Cause.** Single `heroDescription` string; `useProStatus()` `isLoading` ignored on [Support screen](../../src/modules/support-development/screens/support-development-screen.tsx). Title-only `accessibilityLabel`s. Milestone card was a fixed-height centered column without `ScrollView` or 44px dismiss ergonomics.
3. **Shortest reproduction.** Open `/support` on a Free account → hero reads ad-free/tracking-free while ads may show. Cold open before RevenueCat/cache resolves → **Upgrade to Kaizen Pro** flashes. Trigger milestone on a short/large-text device → **Don't ask again** can sit below the fold. TalkBack on Rate row → hears title only.
4. **Fix applied.** `heroDescriptionFree` / `heroDescriptionPro` + `proStatusLoading` in en/fil/es; hero picks copy by `isPro`. Pro section shows a non-action loading row until `isLoading` is false, then Pro badge or Upgrade. `buildSupportActionAccessibilityLabel` adds title + subtitle on Support screen and legacy modal rows. Milestone modal wraps the card in a safe-area-bounded `ScrollView`; dismiss/backdrop use `minHeight: 44` and hit slop. Row reflow hardening (`minWidth: 0`, `flexShrink` on copy, fixed icons/chevrons) on `/support` and the legacy modal; modal scroll containers use top-aligned content so tall Spanish/large-text layouts scroll instead of clipping.
5. **Verified.** `node --test src/modules/support-development/__tests__/sup-f08-support-layout-a11y.test.cjs` (**5 passed**). `npx tsc --noEmit`. `npm run validate:translations`.
6. **Pending manual checks.** Free vs Pro hero in EN/FIL/ES with ads enabled/disabled and analytics on/off. Screen reader order on Support actions and milestone buttons. Short viewport + 150–200% text on milestone; paywall open/close from Support. Native clipping/TalkBack/VoiceOver on device.

## Performance and data integrity

| Path | Evidence and impact |
| --- | --- |
| Support screen and external actions | Rate, Share and Feedback perform zero direct synchronous SQLite statements. They pass bounded text and URL payloads. The visible Screen has fixed sections with no ledger-dependent list. Pro status and paywall work remain with the shared Pro hook and service. |
| Eligible Dashboard focus (post SUP-F07) | Sync path on focus: policy reads only (workspace, dismissal flags, cooldown timestamp). **Activity threshold SQL** runs inside `scheduleAfterPaint` with cancel on blur, then the 800 ms timer. Sample/non-personal workspace skips the timer. One bounded activity-units aggregate replaces the legacy full `calculateTransactionStats()` gate for the milestone. Large-ledger frame timing on device remains a release QA check. |
| Navigation and repeated renders | `useFocusEffect` depends on stable eligibility callbacks; blur clears timer, deferred work, and `visible`. Permanent dismissal and cooldown writes use the shared Settings deferred path. Native 60–120fps sign-off on Dashboard re-entry with 1k–10k rows is deferred to global release QA. |
| State and ledger parity | The migrated SQLite fixture included Cash and Bank opening balances, signed expense and transfer values, a linked fee and a trashed expense. Full account and transaction rows matched before and after the Support and prompt probes. Only the dismissal preference changed. Amount conversion, refund arithmetic, balance updates and export logic remain outside the feature. |

Host probes and remediation suites cover SQL semantics, handoff recovery, and callback lifecycle. Release-build profiling for Dashboard focus, milestone entrance, OS handoff, and App Lock resume on large ledgers is **accepted deferral** to global release QA.

## Unified text layout, accessibility and native acceptance

**Status: CODE HARDENED; NATIVE VALIDATION ACCEPTED DEFERRAL (December 4, 2026).** Host-side reflow and scroll containment for Support hero rows, legacy modal actions, and milestone copy are in code (see **SUP-F08**) with `sup-f08-support-layout-a11y.test.cjs` guards. The matrix below was **not re-executed** on physical hardware after remediation (no refreshed device/OS, width, font-scale, screenshot, or TalkBack/VoiceOver session captured) and is **explicitly accepted as deferred** to global release QA with **no further Support Development production code changes required for this feature audit sign-off**. Test 320, 360 and 390dp portrait, the smallest supported window, landscape and tablet/split-window where available. Use normal, 130%, 150% and 200% text scale, larger display size, and English, Filipino and Spanish with matched fixtures. Record OS, insets, usable width and exact scale. Capture the full affected card and adjacent content.

| Surface | Acceptance checks |
| --- | --- |
| Support hero, section labels, action cards and Pro state | Long title and subtitle reflow without losing icons, chevrons or essential guidance. Check unknown/Free/Pro labels, paid badge and scrolling to the last action on short screens. TalkBack/VoiceOver should announce the action and useful context in the intended order. |
| Dashboard milestone | Test a short viewport, tall text, pending eligibility, Now/Later/Don't Ask Again, Back, background and App Lock. All actions remain visible or reachable by scrolling. Check touch size, no overlap with the background shell, focus containment, subsequent focus restoration and shake suppression. |
| Store, share and feedback handoffs | Use Play Store installed/missing, browser blocked/offline, no mail app, canceled share, Web Share unavailable, locale-specific email body and long error/retry labels. Check that users return to the app safely and no private finance text appears in generated payloads or accessibility output. Use test destinations and abandon real drafts. |
| Paywall handoff | Verify modal stacking, back behavior and scroll position when entering and returning from the existing Pro paywall. The Pro / Ads audit owns storefront pricing and native purchase acceptance. |

## Product policy (settled for sign-off)

| Topic | Decision (December 4, 2026) | Code anchor |
| --- | --- | --- |
| Review milestone threshold | **10 review activity units** (transfer-group-aware; linked transfer fees do not double-count). | `MIN_TRANSACTIONS_FOR_REVIEW_PROMPT` in [support-development.constants.ts](../../src/modules/support-development/constants/support-development.constants.ts); [countReviewMilestoneActivityUnits](../../src/modules/transactions/repositories/transactions.repository.ts) |
| **Maybe Later** interval | **3 calendar days** persisted via `inAppReviewLastPromptedTimestamp`. | `REVIEW_PROMPT_COOLDOWN_MS` |
| Non-Android **Rate** destination | **Google Play listing URL** on all platforms until an App Store SKU exists; accepted limitation for Android-primary distribution. | `STORE_URL_WEB` / `STORE_URL_MARKET` |
| Review completion tracking | **None** — no star count or completion analytics in-app. | By design |
| Legacy `SupportDevelopmentModal` | **Keep exported** for parity/reuse; canonical UX is `/support` screen. No in-app render caller at audit intake. | [support-development-modal.tsx](../../src/modules/support-development/components/support-development-modal.tsx) |
| Android `canOpenURL` / package visibility | Verify on **release APK** during global QA; add intent queries **only if** handoffs fail without recovery. | Deferred — no preemptive manifest change |

## Validation and sign-off

- [x] Remediate and retest **SUP-F01**–**SUP-F08** (December 4, 2026).
- [x] **Code/host feature audit sign-off** — findings, settled policy above, host regressions, `tsc`, and catalogs complete.
- [ ] **Final release device acceptance (deferred)** — unified layout matrix, store/share/feedback smoke, milestone + App Lock + shake, TalkBack/VoiceOver, large-ledger FPS, release APK `market://`/`mailto:` visibility. Track in global release QA; does not block **this** feature audit sign-off.

- **37 passed, 0 failed** across dedicated Support remediation suites (`sup-f01`–`sup-f08`, `sup-f03` feedback, `sup-f07` transactions activity). Intake consumer suites (**292 passed** across 61 files) remain valid for Settings `/support` handoff contracts.
- **Independent host probes** at intake reused the migrated SQLite fixture, Support callbacks, Settings service, and fake focus/timer plumbing (audit runner `%TEMP%/finance-support-development-v180-audit.cjs`). Remediation added committed tests under `src/modules/support-development/__tests__/`, `src/utils/__tests__/`, and `src/modules/transactions/__tests__/`.
- `npx tsc --noEmit` exit **0**. `npm run validate:translations` — **3,627** keys per locale (en/fil/es).

## Repeating the remediation checks

```bash
node --test src/modules/support-development/__tests__/sup-f*.test.cjs src/utils/__tests__/sup-f03-send-feedback-fallback.test.cjs src/modules/transactions/__tests__/sup-f07-review-milestone-activity.test.cjs
npx tsc --noEmit
npm run validate:translations
```

---

**Decision (December 4, 2026):** **READY FOR FEATURE AUDIT SIGN-OFF (unified layout & FPS accepted deferral).** All Support Development findings (**SUP-F01**–**SUP-F08**) and settled product policy are resolved with automated regressions (**37/37**); `npx tsc --noEmit` exit 0. Native unified layout/handoff matrix, TalkBack/VoiceOver, release APK visibility probes, and release-build 60–120fps profiling are **intentionally deferred** to global release QA with **no further Support Development production code required** for this feature audit sign-off. **Labels** is next in the v1.8.0 audit queue. Release notes skipped per user instruction during remediation.
