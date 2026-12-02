# Currencies audit — v1.8.0

**Date:** December 2, 2026 — Asia/Manila

**Reviewed commit:** `abe9185de9e3210a2b02f46891e0d2932da421e6`

**Working tree:** Clean before investigation. This audit adds only this report.

**Stage:** **Feature audit sign-off complete (December 2, 2026).** `CUR-F01`–`CUR-F10` fixed, `CUR-V01` resolved, `Q-CUR01`–`Q-CUR05` settled or accepted; §7 native matrix and release-build FPS profiling recorded as **accepted deferrals** with **no further production code changes**. Store-wide release QA (optional smoke, backup/restore lifecycle) remains tracked outside this feature audit.

**Result:** **READY FOR FEATURE AUDIT SIGN-OFF (§7 & FPS Accepted Deferral).** All audited findings, harness gaps, and policy questions are resolved at code/host level with durable regressions and consumer suites passing. The §7 unified layout/keyboard/TalkBack–VoiceOver matrix and per-feature 60–120fps profiling were **not executed** on device and are **explicitly accepted as deferred** with no additional currencies code changes; this does not certify final store release device evidence (see global release checklist / other feature native queues).

This documentation-only audit follows [AUDIT_CHECKLIST.md](../AUDIT_CHECKLIST.md) and [AGENTS.md](../../AGENTS.md), Sections 17–21. No production code, permanent tests, migrations, dependencies, release notes or application versions changed. No commit was created. Each proposed production correction includes the four required pre-change answers; none is represented as implemented.

References consulted: [Expo SDK 57](https://docs.expo.dev/versions/v57.0.0/) and [SDK 57 SQLite](https://docs.expo.dev/versions/v57.0.0/sdk/sqlite/). The repository declares Expo `~57.0.25`, React Native `0.86.3` and app version `1.8.0`. Host SQLite results do not certify native rendering or frame rate.

## 1. Existing audit inventory and priority

Reviewed all **19 existing Markdown documents** in `audits/`, including the checklist, for recorded scope, status, evidence limits and the remaining queue. This is a coverage review, not a rerun of every historical audit. Later remediation/disposition records take precedence over retained investigation text.

| Existing document | Recorded coverage and remaining qualification |
| --- | --- |
| [Checklist](../AUDIT_CHECKLIST.md) | Governs financial, recovery, architecture, performance and unified layout evidence. |
| [Accounts](accounts-audit-v1.8.0.md) | Signed off as recorded; owns account denomination, opening balances and pockets. |
| [Transactions](transactions-audit-v1.8.0.md) | Signed off as recorded; owns signed ledger amounts, original currency, FX snapshots, transfers and fees. |
| [Dashboard](dashboard-audit-v1.8.0.md) | Ready as recorded; home-currency aggregates consume currency services and formatting. |
| [Google Drive Backup](google-drive-backup-audit-v1.8.0.md) | Signed off as recorded; covers transport and Quick Sync rather than all currency lifecycle rules. |
| [Categories](categories-audit-v1.8.0.md) | Functional sign-off; native/performance follow-up remains. |
| [Budgets](budgets-audit-v1.8.0.md) | BUD-F01–F14 resolved as recorded. This audit separately tests catalog changes after a budget exists. `CUR-V01` harness gap resolved. |
| [Credit Cards](credit-cards-audit-v1.8.0.md) | Ready as recorded, with accepted policies and release-candidate acceptance items. |
| [Scheduled Transactions](scheduled-transactions-audit-v1.8.0.md) | Ready with explicit scale/polish deferrals and intentional amount visibility. |
| [Calendar](calendar-audit-v1.8.0.md) | CAL-F01–F12 resolved as recorded; its historical Reports recommendation has since been completed. |
| [Subscriptions](subscriptions-audit-v1.8.0.md) | SUB-F01–F09 resolved as recorded; currency catalog protection is a separate shared contract. |
| [Reports](reports-audit-v1.8.0.md) | REP-F01–F14/policies resolved as recorded. No fresh Reports audit is needed to fill the queue. |
| [Goals](goals-audit-v1.8.0.md) | Code sign-off; native notifications, accessibility and performance remain pending. |
| [Data Import](data-import-audit-v1.8.0.md) | Code sign-off with native acceptance pending; imports consume the active currency catalog. |
| [Local Backup](local-backup-audit-v1.8.0.md) | Code sign-off with native acceptance pending; currency metadata must survive database replacement. |
| [Global Search / Quick Entry](global-search-quick-entry-audit-v1.8.0.md) | Code sign-off with native acceptance pending; a shared currency picker is also used by transaction entry. |
| [Notifications / Reminders / Widgets](notifications-reminders-widgets-audit-v1.8.0.md) | Code sign-off with delivery/launcher/performance acceptance pending. Its next group was Settings/currencies/localization/security/onboarding. |
| [Settings](settings-audit-v1.8.0.md) | Latest dedicated report: SET-F01–F10/policies resolved at code level. Explicitly excludes complete Currency, Language, Security and Onboarding certification. |
| [Historical layout review](text-layout-review-v1.8.0.md) | Contains an older queue and recorded layout decisions. Retained unchanged; new layout work belongs in this unified report. |

**Selected priority: Currencies.** Settings explicitly recommends Currencies next because denomination and conversion changes affect already-reviewed money features. There was no dedicated Currencies audit.

**Following fresh-feature queue:** Language/localization → Security/App Lock → Onboarding → Notes → Chat with Kai → Pro/ads → remaining support features/catalogs, including Labels. Existing native acceptance gaps remain with their original reports. A passing utility test or another feature's broad coverage does not sign off these remaining features.

## 2. Contracts, ownership and relationships

Expected contracts:

1. Changing display style or the default currency does not rewrite existing amounts, denominations or saved transaction FX snapshots.
2. Once any durable money record relies on a currency's decimal exponent, editing/deleting the currency cannot silently reinterpret that money.
3. Catalog changes, formatting and selection snapshots agree; saved custom metadata is presented truthfully.
4. Writes succeed locally without waiting for network access. Related deletions are atomic; UI refresh failure is distinguishable from persistence failure.
5. Closed catalogs execute no management queries. Queries are deferred, bounded and cancellable, and typing performs no SQLite work during render.
6. Loading/error/retry, dismiss/keyboard, selection, accessibility and localized layout remain usable across supported devices.

| Surface / owner | Execution path and consumers |
| --- | --- |
| Currency Setup | [Thin route](../../src/app/currency-setup.tsx) → public `@/modules/currencies` → [screen](../../src/modules/currencies/screens/currency-setup-screen.tsx). Settings opens `/currency-setup`. |
| Preference controls | Screen → `useCurrencyPreferences` → [provider](../../src/modules/currencies/providers/currency-preferences-provider.tsx) → [preference service](../../src/modules/currencies/services/currency-preferences.service.ts) → preference repository → SQLite `settings`. |
| Catalog manager | [CurrencyCatalogModal](../../src/modules/currencies/components/currency-catalog-modal.tsx) → `useCurrencies` / `useCurrencyMutations` → list/create/update/delete services → catalog/usage repositories. Help, usage details, editor, confirmation and error modals are part of this surface. |
| General selection | [CurrencyPickerModal](../../src/modules/currencies/components/currency-picker-modal.tsx) → [useCurrencyOptions](../../src/modules/currencies/hooks/use-currency-options.ts) → active catalog repository. Accounts, Goals and the Transaction currency adapter consume it. |
| Conversion | Public conversion/aggregation/rate-display services → rate repository and [currency utilities](../../src/utils/currency.ts). Dashboard, Accounts, Reports, Calendar, Budgets, Goals, Subscriptions and Widgets depend on this behavior. |
| Catalog boot/replacement | Provider and management hooks invoke `seedCurrenciesIfEmpty`; provider subscribes to database replacement and reloads preferences/exponents. |
| Backup/sync | `currencies` and `exchange_rates` belong to the user-data/Quick Sync watched-table registry. Preference writes explicitly queue Quick Sync because `settings` is excluded from the generic watcher. Actual uploads were not executed. |

`currencies.code` is the primary key; decimal exponents are constrained to 0–3. The active/sort/code index supports the catalog read. `exchange_rates` has a unique base/quote index. Financial currency codes are text, without foreign keys to the catalog. Accounts, goals, transactions, category budgets, subscriptions, schedules and presets can retain codes independently. Monthly budget targets inherit their budget's denomination. This makes service protection essential.

The existing transaction currency field preserves typed/original denomination when applicable; account deltas and saved rate snapshots have distinct roles. No new ledger calculation or currency abstraction is proposed here.

## 3. Action and state review

| Action / state | Observed behavior |
| --- | --- |
| Open Setup / reopen catalog | Screen and its always-mounted closed catalog each mount `useCurrencies`. Both perform seeding checks and full usage hydration immediately in an effect. CUR-F02. |
| Select default / negative style / separators | Sheet starts a preference draft; confirmation writes all five preferences transactionally, publishes formatting and notifies listeners after persistence. Atomic rollback probe passes. No screen error/pending recovery is provided if save throws. CUR-F05. |
| Toggle symbol/color | Immediate local preference write; no network await. Provider memoizes its value, but state and dispatch share one context. CUR-F10. |
| Search catalog | Loaded catalog filtering is O(C) JS. The catalog renders every matching row in a ScrollView; rows are not memoized. |
| Create custom currency | Normalizes code, validates code/name/symbol/exponent and checks duplicates. Database primary key is authoritative. Form limits code/name/symbol to 8/80/12 characters, whereas services only bound code/exponent. Custom default/rate support requires a policy decision. |
| Type a new code | A 300ms duplicate effect exists, but `canSave` also calls the same SQLite-capable service during render for valid unknown codes. CUR-F06. |
| Edit decimal places | Account/goal/transaction/default checks protect some currencies. Budget/subscription/preset references are absent. CUR-F01. Built-in identity edits are rejected. |
| Delete / retry | Rate rows and catalog row are deleted in one transaction. Built-in deletion is undone by the next management refresh's seed call. CUR-F03. Delete confirmation closes even on failure; editor remains. |
| Read failure / post-save refresh failure | Management hook has `finally` without an error/retry result. Picker's deferred query also has no catch. Mutation hook catches both the write and `onSuccess` refresh as one failure. CUR-F05. |
| Usage details | Five synchronous queries run in a component `useMemo`. The usage message excludes rate-only reasons and is not refreshed on ordinary catalog/default changes. CUR-F06/F07. |
| Close / back / dirty editor | Catalog editor Back uses shared `FullScreenFormModal` `isDirty` + `UnsavedChangesModal` (save / discard / keep editing); list Back still closes without dirty prompt. Native keyboard first-tap covered by §7 **accepted deferral**. |
| Replacement / reset / restore | Provider reloads preference and exponent snapshots; picker cancels/replaces deferred reads. Management hook subscribes to replacement but runs a full synchronous refresh. Complete native restore/reset flows were not repeated. |
| Premium / workspace | Currency code paths have no explicit Pro gate; whether custom currencies should be premium is a policy question, not a demonstrated bypass. No workspace or purchase was changed. |
| Export | No dedicated currency export action exists. Financial exports and backup snapshots consume stored money/currency data; changing display preferences must preserve those values. Full export/restore integration remains in the regression plan. |

## 4. Executed evidence and independent fixtures

Host: Node `v22.23.5`, SQLite `3.54.1`; all **54** journal migrations applied to disposable `:memory:` databases. Production services and Drizzle repositories were loaded using the existing currency seed-test adapter. Sync was stubbed, so probes cannot upload data. Hook probes use controlled React lifecycle functions, not a mounted native application. Appendix A preserves the executable probes.

| Check | Actual result / evidence limit |
| --- | --- |
| Currency module + currency utilities/snapshots | **30/30 passed**, no failures/skips. Covers seeds, preferences formatting, picker lifecycle, independent conversions and catalog pair snapshot precision. Some tests are SQL/mocked UI checks rather than complete production workflows. |
| Consumer and localization suites | **46/46 passed** after `CUR-V01` harness repair (`budget-form-currency.test.cjs` localization and `budget-period` stubs). |
| `npx tsc --noEmit` | **Exit 0.** No source code was changed. |
| Probe A — unlinked custom subscription | For XTS with 2 decimals and amount `12345`, usage reasons were empty. Actual `updateCurrency` changed display from `XTS 123.45` to `XTS 12.345`. Actual deletion succeeded while the subscription retained XTS; display fell back to `XTS 123.45`. |
| Probe B — built-in budget | USD budget retained stored `12345`; actual catalog exponent edit changed formatting from `$123.45` to `$12.345`. USD was neither an account currency nor the current default. |
| Probe C — catalog work | **153 currencies; 1,531 SELECTs** for `listCurrenciesWithUsage`. Host observations across probe runs: roughly **179–282ms**, with an empty ledger. Adapter overhead is included; this is not device frame timing. |
| Probe D — built-in delete/reseed | EUR was deleted, then recreated by the real seed function. Its persisted rate rows remained deleted; rate lookup still returned offline fallback `635000`. |
| Probe E — custom metadata/capabilities | Saved symbol `T$` was returned by the catalog, but `formatCurrency(12345, "XTS")` produced `XTS 12.345`. Custom default save was rejected; conversion without a custom quote threw clearly. |
| Probe F — failure rollback | Trigger rejected the fourth preference INSERT. Earlier writes rolled back; all five read-back preferences matched their original values. |
| Probe G — independent conversion truth | Explicit PHP book: USD `600000`, JPY `4000`, KWD `2000000`, PHP `10000`. USD 100.00 → PHP 6,000.00; USD −123.45 → PHP −7,407.00; JPY 1,000 → PHP 400.00; KWD 1.000 → PHP 200.00. All expected minor-unit assertions passed. These are deliberate fixture rates, not current market quotes. |
| Probe H — two mounted management hooks | Actual `useCurrencies` mount effects executed **3,066 SELECTs** on an already seeded database. This models Setup plus its closed catalog; provider startup and Strict Mode repeats are excluded. |
| Probe I — commit then refresh failure | Actual mutation hook returned `false` after a successful custom INSERT when its refresh callback threw; the currency existed in SQLite. |
| Literal localization key scan | All **52 unique literal `t("…")` keys** in currency production source exist in English, Filipino and Spanish. This does not cover dynamic usage keys, hardcoded copy, translation quality or glyph geometry. |
| Native availability | `adb devices -l` listed no connected devices. No screenshots, keyboard/screen-reader tests, release APK or FPS measurements were produced. |

Valid reproduction for Probe B through the UI: choose USD as default; create a USD category budget of 123.45 without creating a USD account/goal/transaction; switch default to PHP; edit USD decimal places to 3 in the catalog; inspect the existing budget. The fixture and actual catalog services were executed on the host; these complete UI steps still require native confirmation. Probe A inserts a schema-valid unlinked subscription directly; it is not claimed as a native end-to-end reproduction.

Commands executed:

```powershell
node --test src/modules/currencies/__tests__/*.test.cjs src/utils/__tests__/currency.test.cjs src/utils/__tests__/currency-exchange-snapshot.test.cjs
node --test src/modules/budgets/__tests__/budget-form-currency.test.cjs src/modules/subscriptions/__tests__/subscription-remediation.test.cjs src/modules/transactions/__tests__/form-integrity.test.cjs src/infrastructure/localization/__tests__/localization.test.cjs
npx tsc --noEmit
adb devices -l
```

## 5. Prioritized findings and four-question gates

P1 = financial meaning/data safety; P2 = performance, recovery or materially incomplete behavior; P3 = interaction/engineering follow-up. **`CUR-F01`–`CUR-F10`, `CUR-V01`, and `Q-CUR01`–`Q-CUR05` are resolved at the code/harness level; §7 native matrix and FPS profiling are accepted deferrals (not executed).** Source risks are not native-reproduced failures unless reopened by release QA.

| ID | Priority / evidence | Finding |
| --- | --- | --- |
| CUR-F01 | **P1 [FIXED] — executed services + migrated SQLite** | Usage protection misses stored budget/subscription/preset denominations. |
| CUR-F02 | **P2 [FIXED] — executed query counts + source path** | Closed catalog and Setup duplicate 1,533-query refreshes. |
| CUR-F03 | **P2 [FIXED] — executed services + source callback** | Deleting a built-in currency immediately reseeds it. |
| CUR-F04 | **P2 [FIXED] — executed services/formatter** | Custom symbols are stored but not used for money formatting. |
| CUR-F05 | **P2 [FIXED] — executed callback + source paths** | Read/refresh failures lack truthful recovery and can misreport committed writes. |
| CUR-F06 | **P2 [FIXED] — source-confirmed** | Render-time SQL bypasses code debounce and UI boundaries. |
| CUR-F07 | **P2 [FIXED] — source-confirmed** | Independent catalog snapshots do not invalidate after ordinary catalog writes. |
| CUR-F08 | **P2 [FIXED] — source-confirmed** | Shared picker, validation errors and help accessibility retain English copy. |
| CUR-F09 | **P2/P3 [FIXED — code level; §7 accepted deferral]** | Long symbols/header text and large text — host/style hardened; native matrix not run (accepted). |
| CUR-F10 | **P3 [FIXED — code level; FPS accepted deferral]** | Provider state/dispatch split — host regressions pass; release profiler not run for this audit (accepted). |

### CUR-F01 — P1 [FIXED] — incomplete denomination protection

1. **Actual problem:** Probes A/B change decimal interpretation of existing money without changing the stored amount; deletion can leave a custom currency reference without its metadata. A budget is a normal reachable case even with no accounts in that currency.
2. **Cause/path:** [updateCurrency](../../src/modules/currencies/services/update-currency.service.ts#L20) and [deleteCurrency](../../src/modules/currencies/services/delete-currency.service.ts#L16) depend on [isCurrencyReferencedInLedger](../../src/modules/currencies/repositories/currency-usage.repository.ts#L65). Its reasons query checks accounts, goals, transactions, rate rows and default settings only. Category budgets, subscriptions and transaction presets are absent. Schedule amounts currently inherit their account currency, so omission of schedules is not separately asserted as a reachable corruption path.
3. **Smallest reasonable fix:** Add missing durable-money reference checks through owning features' public services, and use the same complete result for edit/delete and usage explanations. Preserve archived/trashed references needed for recovery. Do not rescale saved amounts, broaden catalog identity changes, or build a second ledger. A new focused public service is justified only where an owning feature lacks the necessary capability.
4. **Regression proof:** Actual create/edit/delete service tests against migrated SQLite for each reference independently: budget and monthly targets after a default change, unlinked/archived subscription, preset typed in another currency, original transaction currency, account/goal/default, archived account and trashed transaction. Assert unchanged exponent and amounts on rejection; genuinely unused custom currency deletion must still succeed atomically with rate cleanup.
5. **Resolution (FIXED — December 2, 2026):**
   - Added focused public single-code (`count*ByCurrencyCode`) and batched (`get*CurrencyCodes` via `SELECT DISTINCT`) reference services in each owning module (`@/modules/accounts`, `@/modules/goals`, `@/modules/transactions` for transactions + presets, `@/modules/budgets`, `@/modules/subscriptions`, and `@/modules/scheduled-transactions`), exported via `deferFunction` through each module's `index.ts`.
   - Scoped [currency-usage.repository.ts](../../src/modules/currencies/repositories/currency-usage.repository.ts) strictly to currencies-owned tables (`exchange_rates` and `settings.default_currency`) and centralized all cross-domain protection, usage explanations, and batched lookups in [currency-usage.service.ts](../../src/modules/currencies/services/currency-usage.service.ts).
   - Updated [updateCurrency](../../src/modules/currencies/services/update-currency.service.ts) and [deleteCurrency](../../src/modules/currencies/services/delete-currency.service.ts) to run the existence + complete durable-money reference check atomically inside `context.transaction(...)`, and updated [listCurrenciesWithUsage](../../src/modules/currencies/services/list-currencies-with-usage.service.ts) to use `listReferencedCurrencyCodes(context)` once (reducing catalog listing from `1 + 10C` / 1,531 SELECTs to `<= 12` batched O(1)-statement SELECTs while keeping exact parity).
   - Extended `CurrencyUsageReasonKind` in [currency.types.ts](../../src/modules/currencies/types/currency.types.ts), updated [formatCurrencyUsageMessage](../../src/modules/currencies/utils/format-currency-usage-message.ts), switched [currency-catalog-modal.tsx](../../src/modules/currencies/components/currency-catalog-modal.tsx) to import `getCurrencyUsageReasons` from `currency-usage.service.ts`, and added matching translations in `en.ts`, `fil.ts`, and `es.ts`.
   - Added durable migrated-SQLite regression suite [currency-denomination-protection.test.cjs](../../src/modules/currencies/__tests__/currency-denomination-protection.test.cjs) (7/7 passing; 71/71 passing across currency, utility, localization, subscription, and transaction form-integrity suites; `npx tsc --noEmit` exit 0) covering budgets + monthly targets after default switch (including disabled budgets), unlinked + archived subscriptions, active + soft-deleted presets, archived schedules, trashed transactions, archived accounts, goals, default currency, unused custom currency edit/delete + rate cleanup, tri-locale usage messages, and batched SQL statement bounds/parity. Release notes intentionally skipped per user instruction.

### CUR-F02 — P2 [FIXED] — duplicate synchronous management reads

1. **Actual problem:** Probe H counts 3,066 warm SELECTs for Setup's two hooks. The hidden catalog does management work before opening; expensive synchronous work has no after-paint cancellation/skeleton boundary.
2. **Cause/path:** [Setup](../../src/modules/currencies/screens/currency-setup-screen.tsx#L43) calls `useCurrencies` for a count and always renders the catalog. [Catalog line 60](../../src/modules/currencies/components/currency-catalog-modal.tsx#L60) calls it even when invisible. [List service](../../src/modules/currencies/services/list-currencies-with-usage.service.ts#L9) independently computes `isUsed` and `isLocked`; each invokes the same five queries. Each hook additionally performs two seeding/catalog SELECTs.
3. **Smallest reasonable fix:** Add a visibility wrapper before mounting manager hooks; use a lightweight snapshot/count for Setup; calculate identical flags once and batch currency usage by owning domains. Defer/cancel expensive manager reads and show the existing native-driven loading shell. Gate seed/repair work at initialization/maintenance rather than ordinary list refresh. Retain the already lightweight general picker path.
4. **Regression proof:** Closed manager invokes zero management reads; Setup avoids usage hydration; SQL count remains bounded as catalog grows; grouped/existence results equal existing counts for all protected references. Test blur/unmount/replacement cancellation and refresh loading state. Profile release-device navigation and input with 1k–10k ledger fixtures after the fix.
5. **Resolution (FIXED — December 2, 2026):**
   - Added an early-return visibility guard (`if (!props.visible) return null`) in [currency-catalog-modal.tsx](../../src/modules/currencies/components/currency-catalog-modal.tsx), switching its `AccountSearchBox` import to the public `@/modules/accounts` boundary, displaying `<PageLoadingState variant="list" />` while loading, and replacing the eager `ScrollView` `.map(...)` with a virtualized `FlatList` + `React.memo` `CurrencyCatalogRow` + stable `useCallback` handlers.
   - Added `countActiveCurrencies` in [currencies.repository.ts](../../src/modules/currencies/repositories/currencies.repository.ts) (`SEARCH currencies USING COVERING INDEX currencies_active_sort_index`) and deferred/cancellable [use-active-currency-count.ts](../../src/modules/currencies/hooks/use-active-currency-count.ts); updated [currency-setup-screen.tsx](../../src/modules/currencies/screens/currency-setup-screen.tsx) to consume `useActiveCurrencyCount()` instead of `useCurrencies()` and pass `onCatalogChanged={refreshCurrencyCount}` to `CurrencyCatalogModal`.
   - Refactored [use-currencies.ts](../../src/modules/currencies/hooks/use-currencies.ts) to defer `listCurrenciesWithUsage()` after paint via `runDeferredSyncQuery` with unmount/replacement cancellation and coalescing, and removed `seedCurrenciesIfEmpty()` from ordinary list refreshes.
   - Added workspace-generation-gated `ensureCurrenciesSeededForCurrentWorkspace()` in [seed-currencies.service.ts](../../src/modules/currencies/services/seed-currencies.service.ts) and wired [currency-preferences-provider.tsx](../../src/modules/currencies/providers/currency-preferences-provider.tsx) to invoke it on boot and database replacement only. Retained the batched O(1)-statement `listCurrenciesWithUsage` from CUR-F01 and the already lightweight general picker (`CurrencyPickerModal` / `useCurrencyOptions`).
   - Added durable regression suite [currency-catalog-lifecycle.test.cjs](../../src/modules/currencies/__tests__/currency-catalog-lifecycle.test.cjs) (4/4 passing; 53/53 passing across currency, utility, localization, and seed-defaults suites; `npx tsc --noEmit` exit 0) verifying zero hidden-catalog hooks/reads, `PageLoadingState` + `FlatList` virtualization/callback stability, deferred/cancellable/coalesced `useCurrencies` & `useActiveCurrencyCount`, 1 covering-index `COUNT(*)` query on Setup, and once-per-workspace-generation seed gating. Release-device FPS **accepted deferral** for this audit. Release notes intentionally skipped per user instruction.

### CUR-F03 — P2 [FIXED] — built-in deletion is undone

1. **Actual problem:** Probe D deletes EUR, then the next seed recreates it. The UI's own successful-delete refresh follows that path, while the rate deletion remains committed.
2. **Cause/path:** [deleteCurrency](../../src/modules/currencies/services/delete-currency.service.ts) permits an unused built-in. `useCurrencyMutations.remove` calls `onSuccess` → `useCurrencies.refresh` → [seedCurrenciesIfEmpty](../../src/modules/currencies/services/seed-currencies.service.ts#L11), which replenishes every missing built-in.
3. **Smallest reasonable fix:** Settle Q-CUR01. If built-ins must always exist, reject/hide their delete action and state that rule. If catalog removal is supported, preserve that decision across initialization rather than immediately reseeding it. Do not remove required offline rates silently.
4. **Regression proof:** Invoke the actual delete-plus-refresh path, close/reopen, cold initialize and restore. Assert the chosen deletion policy and rate behavior. Custom deletion and rollback must continue to work.
5. **Resolution (FIXED — December 2, 2026; `Q-CUR01` settled — keep built-ins permanent):**
   - Added an explicit `if (!existing.isCustom)` guard inside `context.transaction(...)` in [delete-currency.service.ts](../../src/modules/currencies/services/delete-currency.service.ts), rejecting built-in currency deletion before running ledger-reference checks or touching `exchange_rates`.
   - Updated `canDeleteCurrency` in [currency-catalog-modal.tsx](../../src/modules/currencies/components/currency-catalog-modal.tsx) to require `Boolean(editor.source?.isCustom) && !editor.source?.isLocked`, hiding the Delete action for all built-in currencies while keeping it available for unlocked custom currencies.
   - Updated `currency.builtinEditHint` across `en.ts`, `fil.ts`, and `es.ts` to state that built-in currencies cannot be renamed or deleted (and decimal places can only be changed before use).
   - Added durable regressions in [currency-denomination-protection.test.cjs](../../src/modules/currencies/__tests__/currency-denomination-protection.test.cjs) and [currency-catalog-lifecycle.test.cjs](../../src/modules/currencies/__tests__/currency-catalog-lifecycle.test.cjs) (55/55 passing across currency, utility, localization, and seed-defaults suites; `npx tsc --noEmit` exit 0) verifying built-in delete rejection, persisted `exchange_rates` preservation across refresh/reseed, atomic custom deletion + rollback on trigger failure, and modal `onDelete` visibility across built-in / unlocked-custom / locked-custom states. Release notes intentionally skipped per user instruction.

### CUR-F04 — P2 [FIXED] — saved symbol is not used for amounts

1. **Actual problem:** Probe E saves XTS symbol `T$`, but amount formatting uses `XTS ` instead. Picker badges and financial displays disagree.
2. **Cause/path:** [refreshActiveCurrencyCatalog](../../src/modules/currencies/services/currency-catalog.service.ts#L10) publishes exponents only. [formatCurrency](../../src/utils/currency.ts#L668) reads static `CURRENCY_SYMBOLS`, falling back to code; saved custom symbols never reach it.
3. **Smallest reasonable fix:** Publish a validated symbol snapshot with the existing active catalog and use it consistently in formatting, keeping code-display and hidden-symbol options authoritative. Do not query SQLite from the formatter or mutate static built-in constants. If custom symbols are intentionally badge-only, explicitly settle and document that alternative.
4. **Regression proof:** Create/edit custom symbols, reopen/replace database and format positive/negative/zero values at 0/2/3 decimals; assert symbol/code/hidden modes and no extra SQL per amount. Check exports and built-in symbols for parity.
5. **Resolution (FIXED — December 2, 2026; `Q-CUR05` settled — display saved custom symbols consistently):**
   - Added an in-memory `activeCurrencySymbols` snapshot with `setActiveCurrencySymbols` and `getCurrencySymbol` in [src/utils/currency.ts](../../src/utils/currency.ts) (never mutating static `CURRENCY_SYMBOLS` and never querying SQLite during formatting), and wired [formatCurrency](../../src/utils/currency.ts) and [amount-calculator-modal.tsx](../../src/components/amount-calculator-modal.tsx) to use `getCurrencySymbol(currencyCode)` while keeping `options.useCode`, `options.hideCurrency`, and `preferences.displayCurrency === false` authoritative.
   - Updated [refreshActiveCurrencyCatalog](../../src/modules/currencies/services/currency-catalog.service.ts) to build and publish both exponents and validated display symbols from its single existing `listCurrencies(context)` read (preserving exact built-in parity from `CURRENCY_SYMBOLS`, stripping control characters on custom symbols, spacing alphanumeric-ending custom symbols such as `PTS ` so they never collide with digits, and resetting to static defaults when the catalog is empty or replaced).
   - Added migrated-SQLite regressions in [currency-denomination-protection.test.cjs](../../src/modules/currencies/__tests__/currency-denomination-protection.test.cjs) (56/56 passing across currency, utility, localization, and seed-defaults suites; `npx tsc --noEmit` exit 0) verifying 0/2/3 decimal positive/negative/zero formatting, symbol edits, `useCode`/`hideCurrency`/`displayCurrency: false` authority, built-in parity, zero SQLite queries during formatting, and custom symbol cleanup on deletion/database replacement. Release notes intentionally skipped per user instruction.

### CUR-F05 — P2 [FIXED] — read errors and committed-write outcomes

1. **Actual problem:** Probe I returns save failure despite a persisted new currency. Initial management reads, picker reads and preference saves have no feature error/retry presentation.
2. **Cause/path:** [Mutation hook](../../src/modules/currencies/hooks/use-currency-mutations.ts#L17) wraps `action()` and `onSuccess()` in one catch. [Management hook](../../src/modules/currencies/hooks/use-currencies.ts#L16) only has `finally`; [picker hook](../../src/modules/currencies/hooks/use-currency-options.ts#L16) delegates to a deferred utility that also only has `finally`. Setup's `confirmSheet`/switch callbacks let preference errors escape. Existing preference SQL atomicity itself passes Probe F.
3. **Smallest reasonable fix:** Represent initial/refresh failures with retry, preserve valid snapshots/drafts, and distinguish committed mutation success from refresh failure. Catch preference persistence errors at the hook/provider boundary and surface them through Setup. Do not retry a committed creation automatically or add a global error framework.
4. **Regression proof:** Inject SELECT failures, second-stage refresh failures, catalog refresh failure after commit, and each preference-write failure. Assert truthful result, retained draft, retry without duplicate records and unchanged preferences on rollback; verify replacement cancellation and native toast/modal/keyboard behavior.
5. **Resolution (FIXED — December 2, 2026):**
   - Separated committed mutation writes (`action()`) from post-save refresh (`onSuccess()`) in [use-currency-mutations.ts](../../src/modules/currencies/hooks/use-currency-mutations.ts), returning `true` when the write commits even if refresh throws and surfacing refresh failure separately via `refreshError` / `clearRefreshError` without re-running the write.
   - Updated [run-deferred-sync-query.ts](../../src/utils/run-deferred-sync-query.ts) so `onMarkLoaded` runs only after a successful query (not in `finally` on throw), and added `try/catch` error capture, valid-snapshot preservation on same-workspace refresh failures, workspace-isolation reset on replacement, and `error` / `refresh` exposure to [use-currencies.ts](../../src/modules/currencies/hooks/use-currencies.ts), [use-currency-options.ts](../../src/modules/currencies/hooks/use-currency-options.ts), and [use-active-currency-count.ts](../../src/modules/currencies/hooks/use-active-currency-count.ts).
   - Added full-state error + Retry UI (on initial load failure) and inline Retry banner while preserving the valid `FlatList` (on refresh / post-save refresh failure) in [currency-catalog-modal.tsx](../../src/modules/currencies/components/currency-catalog-modal.tsx) and [currency-picker-modal.tsx](../../src/modules/currencies/components/currency-picker-modal.tsx), with tri-locale keys in `en.ts`, `fil.ts`, and `es.ts`.
   - Caught preference persistence errors inside [currency-preferences-provider.tsx](../../src/modules/currencies/providers/currency-preferences-provider.tsx) returning `{ ok: true, preferences } | { ok: false, error }` without mutating global context state on rollback or adding error state to the shared context, and updated [currency-setup-screen.tsx](../../src/modules/currencies/screens/currency-setup-screen.tsx) to keep open option sheets/drafts intact on failure and display a recoverable error `NotificationModal` for both sheet confirms and switch toggles.
   - Added durable failure-injection regression suite [currency-error-recovery.test.cjs](../../src/modules/currencies/__tests__/currency-error-recovery.test.cjs) (4/4 passing; 60/60 passing across currency, utility, localization, and seed-defaults suites; `npx tsc --noEmit` exit 0). Native toast/modal/keyboard — §7 **accepted deferral**. Release notes intentionally skipped per user instruction.

### CUR-F06 — P2 [FIXED] — SQL during render and boundary violations

1. **Actual problem:** New-code rendering can synchronously query SQLite on every valid unknown-code change despite the 300ms effect; opening Usage executes five queries during render.
2. **Cause/path:** [Catalog `canSave`](../../src/modules/currencies/components/currency-catalog-modal.tsx#L209) calls `isCurrencyCodeInUse`, whose fallback queries the repository. [Usage `useMemo`](../../src/modules/currencies/components/currency-catalog-modal.tsx#L69) directly imports/calls a repository. The same component deep-imports Accounts' search box; [Transaction adapter](../../src/modules/transactions/components/transaction-currency-picker-modal.tsx#L1) deep-imports the Currency picker. The usage repository also queries other domains directly, contrary to the required cross-module service ownership.
3. **Smallest reasonable fix:** Keep render validation pure using a loaded set plus debounced lookup state; retain authoritative duplicate validation on save. Fetch usage through a feature hook after paint. Use existing public Accounts/Currencies exports and owning-domain services for reference capabilities. Avoid relocating shared components or rewriting unrelated repositories.
4. **Regression proof:** Instrument SQLite and type `XTS12345`: zero render-time/keystroke queries before debounce; cancel obsolete lookups on close/replacement; save still rejects an actual duplicate. Usage loads with an interactive shell/error path. Verify touched imports and typecheck public consumers.
5. **Resolution (FIXED — December 2, 2026):**
   - Added pure in-memory `isKnownCurrencyCode(rawCode, loadedCodeSet)` in [currency-catalog.service.ts](../../src/modules/currencies/services/currency-catalog.service.ts), removed `isCurrencyCodeInUse` from render-time `canSave` in [currency-catalog-modal.tsx](../../src/modules/currencies/components/currency-catalog-modal.tsx), wired `loadedCodeSet` + 300ms debounced lookup with `subscribeToDatabaseReplacement` + unmount cancellation, and retained authoritative duplicate validation on save.
   - Created deferred, cancellable [use-currency-usage.ts](../../src/modules/currencies/hooks/use-currency-usage.ts) (via `runDeferredSyncQuery` + `subscribeToDatabaseReplacement` + `try/catch`) and replaced render-time `useMemo(() => getCurrencyUsageReasons(...))` in [currency-catalog-modal.tsx](../../src/modules/currencies/components/currency-catalog-modal.tsx) with loading and error states (tri-locale `usageModalLoading`/`usageModalError` in `en.ts`, `fil.ts`, `es.ts`).
   - Eliminated all remaining cross-module deep imports into `@/modules/currencies/` by updating [transaction-currency-picker-modal.tsx](../../src/modules/transactions/components/transaction-currency-picker-modal.tsx) and [workspace.service.ts](../../src/modules/onboarding/services/workspace.service.ts) to import from public `@/modules/currencies` (complementing the public `@/modules/accounts` and owning-domain usage service fixes from `CUR-F01`/`CUR-F02`).
   - Added durable regressions in [currency-catalog-lifecycle.test.cjs](../../src/modules/currencies/__tests__/currency-catalog-lifecycle.test.cjs) (62/62 passing across currency, utility, localization, and seed-defaults suites; `npx tsc --noEmit` exit 0; zero deep `@/modules/currencies/` imports found across `src/`) verifying zero render-time SQL while typing `XTS12345`, replacement cancellation, authoritative duplicate save rejection, and deferred/cancellable/error-safe `useCurrencyUsage`. Release notes intentionally skipped per user instruction.

### CUR-F07 — P2 [FIXED] — snapshots stay stale after catalog writes

1. **Actual problem:** Manager refresh updates its own list, but the Setup count and any separately mounted selector snapshot are not invalidated by ordinary create/update/delete. This is source-confirmed; no native stale-screen capture was taken.
2. **Cause/path:** [useCurrencies](../../src/modules/currencies/hooks/use-currencies.ts) and [useCurrencyOptions](../../src/modules/currencies/hooks/use-currency-options.ts) subscribe only to database replacement. Mutation success refreshes one hook instance. Updating the active exponent map is not a React catalog-change notification.
3. **Smallest reasonable fix:** Publish one catalog-change signal after successful writes and refresh active lightweight consumers, or pass the parent a targeted refresh where sufficient. Coalesce/cancel deferred reads and avoid a full database-replacement broadcast or new root context for catalog edits.
4. **Regression proof:** Mount independent count/manager/picker consumers; create, edit, delete and restore; assert one invalidation per successful mutation, no notification after rollback, no hidden management reads, and no stale selection overwriting a replaced workspace.
5. **Resolution (FIXED — December 2, 2026):**
   - Added lightweight module-scoped `subscribeToCurrencyCatalogChanges` / `notifyCurrencyCatalogChanged` in [currency-catalog.service.ts](../../src/modules/currencies/services/currency-catalog.service.ts) (exported via `@/modules/currencies`, without adding a root Context or broadcasting database replacement) and emitted one notification strictly after committed writes + `refreshActiveCurrencyCatalog` in [create-currency.service.ts](../../src/modules/currencies/services/create-currency.service.ts) (now wrapped in `context.transaction`), [update-currency.service.ts](../../src/modules/currencies/services/update-currency.service.ts), and [delete-currency.service.ts](../../src/modules/currencies/services/delete-currency.service.ts).
   - Subscribed active consumers with coalesced/cancellable `runDeferredSyncQuery` refreshes: [use-active-currency-count.ts](../../src/modules/currencies/hooks/use-active-currency-count.ts), [use-currency-options.ts](../../src/modules/currencies/hooks/use-currency-options.ts), [use-currencies.ts](../../src/modules/currencies/hooks/use-currencies.ts) (also subscribed to `subscribeToCurrencyPreferences`), and [use-currency-usage.ts](../../src/modules/currencies/hooks/use-currency-usage.ts) (also subscribed to `subscribeToCurrencyPreferences`). Closed modals remain unmounted and execute zero hidden reads.
   - Guarded pending deferred selections in [currency-picker-modal.tsx](../../src/modules/currencies/components/currency-picker-modal.tsx) with `getDatabaseReplacementGeneration()` and `subscribeToDatabaseReplacement(...)` so a replacement cancels any in-flight selection before `onSelect` can fire.
   - Added durable regressions in [currency-catalog-lifecycle.test.cjs](../../src/modules/currencies/__tests__/currency-catalog-lifecycle.test.cjs) and [currency-picker.test.cjs](../../src/modules/currencies/__tests__/currency-picker.test.cjs) (63/63 passing across currency, utility, localization, and seed-defaults suites; `npx tsc --noEmit` exit 0) verifying one invalidation per committed create/update/delete across independent count/manager/picker consumers, zero notifications on rollback, zero hidden management reads when closed, and cancellation of pending picker selections on database replacement. Release notes intentionally skipped per user instruction.

### CUR-F08 — P2 [FIXED] — localized surface remains incomplete

1. **Actual problem:** Shared picker visibly uses “Search currencies”, “Loading currencies”, “Selected” and “No currencies found.”; close/clear labels and default title are English. Service errors are displayed verbatim in the manager. Option-sheet help accessibility appends English “help”.
2. **Cause/path:** [Picker](../../src/modules/currencies/components/currency-picker-modal.tsx#L44), [option sheet](../../src/modules/currencies/components/currency-option-sheet.tsx) and create/update/delete/preference services contain literal English strings. The Transaction adapter supplies English title/subtitle. The 52-key parity check cannot cover these literals.
3. **Smallest reasonable fix:** Use the existing localization mechanism for presentation and translate stable validation outcomes at the UI boundary; add English/Filipino/Spanish strings together. Preserve device-region-based automatic number formatting, which is explicitly described by the current option label.
4. **Regression proof:** All picker/loading/empty/selected/help/close/error states in three languages, including actual rejected service calls and screen-reader labels. Check interpolation, large localized numbers, and consumer-supplied titles. Do not treat key existence as language quality or native layout acceptance.
5. **Resolution (FIXED — December 2, 2026):**
   - Added typed `CurrencyServiceError`, `toCurrencyErrorPayload`, and `formatCurrencyError` in [currency-errors.ts](../../src/modules/currencies/utils/currency-errors.ts), updated [create-currency.service.ts](../../src/modules/currencies/services/create-currency.service.ts), [update-currency.service.ts](../../src/modules/currencies/services/update-currency.service.ts), [delete-currency.service.ts](../../src/modules/currencies/services/delete-currency.service.ts), and [currency-preferences.service.ts](../../src/modules/currencies/services/currency-preferences.service.ts) to throw stable coded errors (preserving existing English `Error.message`), exposed `errorPayload` from [use-currency-mutations.ts](../../src/modules/currencies/hooks/use-currency-mutations.ts), and translated mutation errors at the UI boundary in [currency-catalog-modal.tsx](../../src/modules/currencies/components/currency-catalog-modal.tsx).
   - Localized [currency-picker-modal.tsx](../../src/modules/currencies/components/currency-picker-modal.tsx) via `useLocalization()` (default title, both close backdrop & X button accessibility labels, search placeholder & clear label, loading message, selected badge, empty state, and error/retry copy), localized consumer picker titles/subtitles in [transaction-currency-picker-modal.tsx](../../src/modules/transactions/components/transaction-currency-picker-modal.tsx) and [account-form-modal.tsx](../../src/modules/accounts/components/account-form-modal.tsx), and localized [currency-option-sheet.tsx](../../src/modules/currencies/components/currency-option-sheet.tsx) help accessibility (`currency.optionHelpAccessibility`) and fallback labels while preserving device-region-based automatic number formatting.
   - Added matching tri-locale strings across `en.ts`, `fil.ts`, and `es.ts`, and added durable tri-locale regressions in [currency-error-recovery.test.cjs](../../src/modules/currencies/__tests__/currency-error-recovery.test.cjs) (64/64 passing across currency, utility, localization, and seed-defaults suites; `npx tsc --noEmit` exit 0) covering actual rejected service calls, interpolation, picker states, close/clear labels, and option-sheet help accessibility across English, Filipino, and Spanish. Native language-quality/layout — §7 **accepted deferral**. Release notes intentionally skipped per user instruction.

### CUR-F09 — P2/P3 [FIXED — code level; §7 accepted deferral] — unified layout and touch-target finding

1. **Actual problem:** Source risk: valid 12-character custom symbols compete with names, selected markers and controls; fixed 40/44px symbol badge heights may clip large text. Sheet/picker title rows lack explicit shrinking/reflow for long titles. Source-confirmed target gap: manager Add is 40×40 without hit slop. No overlap or clipping is claimed as device-reproduced.
2. **Cause/path:** Catalog `headerAddBtn` at [line 485](../../src/modules/currencies/components/currency-catalog-modal.tsx#L485); catalog/picker `symbolBadge`; picker header title and selected suffix; option-sheet `modalTitleRow`/`modalTitle` and horizontal action row. Existing `copy.flex: 1/minWidth: 0` and single-line picker name are useful but do not prove sibling containment.
3. **Smallest reasonable fix:** First reproduce the matrix in §7. Make only demonstrated native flex/min-height/wrap adjustments; provide at least 44×44 effective Add target. Ensure full essential values/actions remain readable. Do not solve collisions by disabling system scaling, clipping content or adding per-keystroke measurement loops.
4. **Regression proof:** Same device/data/language/settings before and after; whole-surface screenshots, keyboard open/closed, screen-reader navigation and large amounts in consumers. Automated style checks can support, not replace, native evidence.
5. **Resolution (FIXED at code level — December 2, 2026; §7 native matrix accepted deferral):**
   - Increased touch targets to ≥ 44×44 effective area: [currency-catalog-modal.tsx](../../src/modules/currencies/components/currency-catalog-modal.tsx) (`headerAddBtn` 44×44 with `flexShrink: 0`, `usedChipRow` `minHeight: 44` + `hitSlop={6}`, `retryInlineBtn` `minHeight: 44` + `hitSlop={8}`), [currency-picker-modal.tsx](../../src/modules/currencies/components/currency-picker-modal.tsx) (`closeBtn` `minHeight: 44` / `minWidth: 44` + `hitSlop={12}`, `retryInlineBtn` `minHeight: 44` + `hitSlop={8}`), and [screen-title-with-help.tsx](../../src/components/screen-title-with-help.tsx) (`HelpIconButton` `hitSlop={10}` for 46×46 effective target, plus `flexShrink: 1`/`minWidth: 0` on title container/text).
   - Replaced fixed `height: 44` / `height: 40` on `symbolBadge` in [currency-catalog-modal.tsx](../../src/modules/currencies/components/currency-catalog-modal.tsx) and [currency-picker-modal.tsx](../../src/modules/currencies/components/currency-picker-modal.tsx) with `minHeight`, `maxWidth: "36%"`, `flexShrink: 1`, `paddingHorizontal`, `paddingVertical`, and centered text so valid 12-character symbols grow/wrap cleanly at 130%–200% system text without clipping or crushing siblings.
   - Added explicit header shrink/wrap and row reflow containment: [currency-picker-modal.tsx](../../src/modules/currencies/components/currency-picker-modal.tsx) (`header` gap, `title` `flex: 1`/`minWidth: 0`, wrapping `codeRow` for code + selected badge, removed single-line `numberOfLines={1}` on `name`, added full `accessibilityLabel`, wrapping `errorBanner`); [currency-option-sheet.tsx](../../src/modules/currencies/components/currency-option-sheet.tsx) (`modalTitle` `flexShrink: 1`, `modalTitleCopy`/`modalTitleRow`/`optionLabel`/`searchInput` `minWidth: 0`, `optionsList` `flexShrink: 1` for keyboard compression, `actions` `flexWrap: "wrap"` + `flexShrink: 0`, `action` `paddingVertical` + `flexShrink: 1`); [currency-setup-screen.tsx](../../src/modules/currencies/screens/currency-setup-screen.tsx) (`icon` `flexShrink: 0` and clean `accessibilityLabel` when `value` is absent). Preserved `allowFontScaling` everywhere and added zero `onLayout` measurement loops.
   - Added style/accessibility regression checks in [currency-error-recovery.test.cjs](../../src/modules/currencies/__tests__/currency-error-recovery.test.cjs) (65/65 passing across currency, utility, localization, and seed-defaults suites; `npx tsc --noEmit` exit 0). Whole-surface physical-device §7 matrix **not executed**; **accepted deferral** with no further production code changes. Release notes intentionally skipped per user instruction.

### CUR-F10 — P3 [FIXED — code level; FPS accepted deferral] — provider render and subscription scope

1. **Actual problem:** State and dispatch consumers share one currency context; preference changes replace the callback/value and notify all subscribers. Formatting globals are written during provider render. This is an engineering/performance risk, not an executed stale-format or dropped-frame reproduction.
2. **Cause/path:** [Provider line 46](../../src/modules/currencies/providers/currency-preferences-provider.tsx#L46) mutates active formatting; `updatePreferences` closes over the full preference object; lines 85–94 memoize a combined `{ preferences, updatePreferences }`. Many mounted financial screens/rows subscribe. Memoization is present; the report does not call the value un-memoized.
3. **Smallest reasonable fix:** Follow the state/dispatch split required by AGENTS.md when remediating this provider, retain a stable dispatch and committed formatting publication, and avoid adding unrelated navigation subscriptions or providers. Preserve synchronous service formatting behavior and replacement semantics; settle details with profiler evidence before broader optimization.
4. **Regression proof:** Two preference actions before re-render do not lose either update; failed writes do not publish; replacement updates formatting; dispatcher-only consumers remain stable. Profile actual mounted screens/rows with Highlight Updates and record render/JS time. Necessary rerenders to display a changed format are expected.
5. **Resolution (FIXED at code level — December 2, 2026; release FPS profiling accepted deferral):**
   - Split [currency-preferences-provider.tsx](../../src/modules/currencies/providers/currency-preferences-provider.tsx) into `CurrencyPreferencesStateContext` and `CurrencyPreferencesDispatchContext` (per `AGENTS.md` §19.2), exporting `useCurrencyPreferencesState` and `useCurrencyPreferencesDispatch` alongside backward-compatible memoized `useCurrencyPreferences` in [use-currency-preferences.ts](../../src/modules/currencies/hooks/use-currency-preferences.ts) and `@/modules/currencies`.
   - Backed `updatePreferences` with `preferencesRef` and `useCallback(..., [])` so its identity stays permanently stable across preference changes and back-to-back partial updates before re-render merge cleanly without lost updates while failed writes leave ref, state, SQLite, and active formatting globals unchanged.
   - Removed the render-body `setActiveCurrencyFormattingPreferences` mutation from `CurrencyPreferencesProvider`, added pure `getActiveCurrencyLocale()` in [currency.ts](../../src/utils/currency.ts), and moved formatting publication strictly to committed effects (`[preferences, locale]`), synchronous service commits (`saveCurrencyPreferences`), and `subscribeToDatabaseReplacement`.
   - Added durable provider + migrated-SQLite regressions in [currency-error-recovery.test.cjs](../../src/modules/currencies/__tests__/currency-error-recovery.test.cjs) (66/66 passing across currency, utility, localization, and seed-defaults suites; `npx tsc --noEmit` exit 0) covering zero render-body mutations, back-to-back updates without loss, failed-write isolation, replacement formatting updates, and strict dispatcher reference stability. Release-build FPS profiling **not executed** for this audit (**accepted deferral**). Release notes intentionally skipped per user instruction.

### CUR-V01 — [RESOLVED — December 2, 2026] Budget regression harness was stale

The consumer run had failed five tests in [budget-form-currency.test.cjs](../../src/modules/budgets/__tests__/budget-form-currency.test.cjs#L161) before assertions because `CustomMonthlyEditor` now imports `useLocalization` and `getLocalizedMonthNames`. **Resolution:** Extended the `editor()` harness with `@/infrastructure/localization`, `../utils/budget-period`, and minimal `t()` stubs for month edit and apply-all labels. **12/12** budget-form-currency tests pass; this does not reopen historically resolved BUD-F01/BUD-F07 production findings.

## 6. Performance assessment — 60–120fps

This report itself has **zero runtime impact**. The current paths below need remediation/profiling against the **8.3–16.6ms JS frame budget**.

| Path | Statement count / complexity / render implications |
| --- | --- |
| Provider initialization | One five-key preference SELECT during state initialization, then two catalog SELECTs in the seed effect on an already normalized catalog. Fresh/missing catalog adds up to 153 INSERTs in one transaction; this is not gated by a maintenance revision in the provider. |
| One management refresh | `2 + (1 + 10C)` SELECTs: two seed/catalog reads, one active list, twice five usage queries per currency. At C=153: **1,533**. Reads are synchronous and immediate, without an after-paint cancel handle. |
| Setup with closed manager | Two management hooks: **3,066** warm SELECTs, excluding provider/Strict Mode. No focus hook duplicates were found; duplication is across instances. Returning to an already mounted route does not itself refresh either list. |
| Usage work | Accounts/goals full scans per currency; exchange-rate OR filter scans its covering index; transaction counts use a currency index. Cost includes O(C·(A+G+R)) repeated scan work, plus indexed transaction counts and per-code probes. It is not O(1) with ledger/catalog size. Returned currency rows are O(C), not full-ledger JS hydration. |
| General picker | Closed wrapper mounts no hook. Open performs one deferred active-list SELECT, with cancellation/coalescing on replacement/unmount, and virtualizes rows with memo/stable callbacks. O(C) snapshot/filter; no usage queries. Error recovery still needs CUR-F05. |
| Catalog search/editor | Search is O(C) in memory; ScrollView mounts all filtered rows. Inline row callbacks rebuild with manager renders. Unknown valid editor codes can add a synchronous SELECT during render; usage popup adds five. |
| Preference save | Five upserts inside one transaction, then format publication/listener notification. Simple constant-size work, but synchronous UI callbacks have no pending/error handling. Shared preference context can notify mounted screens/rows. |
| Conversion/formatting | Conversion uses integer/BigInt arithmetic, normally O(1) per amount; aggregate helpers are O(rows) or O(distinct currencies). A supplied rate map avoids repeat rate SELECTs. Formatting reads memory, not SQLite; custom-symbol support must keep it that way. |

Observed `EXPLAIN QUERY PLAN` for actual emitted SQL:

| Query | Observed plan |
| --- | --- |
| Active currencies ordered by sort/code | `SEARCH currencies USING INDEX currencies_active_sort_index (is_active=?)`; no temp B-tree. |
| Accounts / goals currency counts | `SCAN accounts` / `SCAN goals`. |
| Transaction currency count | `SEARCH transactions USING COVERING INDEX transactions_currency_code_index (currency_code=?)`. |
| Rate usage by base OR quote | `SCAN exchange_rates USING COVERING INDEX exchange_rates_base_quote_idx`. |
| Default setting | `SEARCH settings USING INDEX sqlite_autoindex_settings_1 (key=?)`. |

These plans were obtained from the migration-backed fixture, not inferred from schema declarations. First remove duplicated/hidden work and batch checks; only add descriptive named indexes if realistic plans justify them. No migration is proposed solely to hide the N+1 pattern. No dynamic unbounded IN list was found on these currency paths; newly batched ID lookups must retain the ≤500-ID rule.

Release-device FPS acceptance for currencies was **not run** and is an **accepted deferral** for this feature audit (reference scenarios: cold/warm Setup, catalog open, search/type/save, picker scroll/select, database replacement, startup/resume with 1k/10k+ ledger rows). Optional release QA may profile before store release without reopening this audit unless regressions are demonstrated.

## 7. Unified text layout, accessibility and interaction matrix

**Evidence status:** **ACCEPTED DEFERRAL — December 2, 2026.** The matrix below was **not executed** on physical hardware (no device/OS, widths, font scale, screenshots, TalkBack/VoiceOver, or keyboard captures). Product accepts deferral with **no further production code changes** for currencies; host/style regressions for `CUR-F09` remain the code-level authority. Optional release QA may run a minimal smoke (Setup → catalog editor → shared picker) before store release without reopening this audit unless a native defect is reproduced. No standalone layout review file was created.

**Reference matrix** (retained for optional release QA; not claimed as executed):

Run each surface at **320/360/390 logical pixels**, smallest supported device, landscape and supported tablet/split-window sizes; record actual available width. Repeat English/Filipino/Spanish at normal, ~130%, 150% and 200% system text plus larger display size. Keep text scaling enabled.

| Surface / state | Valid fixtures and exact check | Evidence required |
| --- | --- | --- |
| Setup card | Long localized default-currency name, automatic-format label, symbol/color switches, all negative/separator choices. Copy must wrap without crossing switches or leaving the rounded card. | Whole card + adjacent rows; accessibility focus and full values. |
| Catalog rows | Custom code `XTS12345`, 80-character name, valid 12-character symbol `ABCDEFGHIJKL`; repeat emoji/accented/unbroken names. Check 0/2/3 decimal metadata, last row, empty/search/loading/error states. | Badge grows/reflows within row; name/control remain available; no clipped symbol or adjacent-row intrusion. |
| Catalog header/editor | Add target, long title, all name/symbol/exponent/code fields, duplicate/validation errors, used chip/details, edit/create/locked/disabled states. Open/close keyboard and nested help/error/delete confirmation. | Save/Delete/Back/close reachable; 44×44 effective targets; dirty draft behavior explicitly accepted or corrected. |
| Default/format/negative sheets | Long localized title plus help/close; search and radio options; no results; selected state; Cancel/OK at 200% text with keyboard. | No title-control collision or concealed actions; scroll list shrinks as needed. Verify first-tap close and system Back. |
| Shared picker | Account/Goal/Transaction titles, long selected name and symbol plus selected marker; search/loading/error/empty/pending/close. | Full name available through an accessible detail/edit path if visually truncated; selected marker and close stay operable. |
| Financial consumers | `999,999,999.99`, zero/negative values, privacy masks, JPY integer and KWD three-decimal amounts; all separator and sign formats. Respect each consumer's existing privacy policy. | No missing digits or unreadable shrinking; displayed and accessibility amounts agree. Existing feature-specific layout criteria remain in their reports. |

For each failed surface, retain CUR-F09 with a subcase, navigation steps, valid fixture, language, device/OS, actual width/insets, system settings, expected/actual behavior and whole-surface screenshot. After remediation repeat identical settings and affected consumers. No native geometry sign-off follows from `flexShrink`, `numberOfLines` or a mocked JSX assertion alone.

Privacy: currency names/rates are not themselves account balances. Usage details reveal counts, and the picker does not display money. Verify that adding accessibility labels never exposes masked consumer amounts; the audit does not change historical exceptions accepted by other features.

## 8. Product questions and accepted boundaries

| ID | Decision needed / recommendation |
| --- | --- |
| Q-CUR01 | **[SETTLED — December 2, 2026]** Built-in currencies are permanent and cannot be deleted (implemented in `CUR-F03`; Delete is hidden in the catalog modal and rejected in `deleteCurrency`, preserving built-in catalog entries and `exchange_rates`). |
| Q-CUR02 | **[ACCEPTED — December 2, 2026]** Conversion-rate rows alone do **not** lock decimal edits or deletion; durable money, default currency, and related references do (`currency-usage.service.ts`). Usage details may still list rate counts; locking behavior matches services and denomination-protection regressions. |
| Q-CUR03 | **[ACCEPTED — December 2, 2026]** Custom currencies may exist in the catalog with saved symbols; **default home currency** remains the supported built-in list; cross-currency totals/conversion require an explicit stored quote (no 1:1 fallback). Probe E documents this boundary, not a conversion defect. |
| Q-CUR04 | **[SETTLED — December 2, 2026]** Catalog editor Back confirms when dirty via shared `FullScreenFormModal` / `UnsavedChangesModal` (`isEditorDirty` in [currency-catalog-modal.tsx](../../src/modules/currencies/components/currency-catalog-modal.tsx)); list-level Back closes without prompt. Native keyboard/system-Back covered by §7 **accepted deferral**. |
| Q-CUR05 | **[SETTLED — December 2, 2026]** Saved custom symbols are displayed consistently across financial formatting and calculator inputs via the active catalog snapshot (implemented in `CUR-F04`), while `useCode`, `hideCurrency`, and `displayCurrency: false` remain authoritative for explicit code displays and exports. |

### Clarifications vs validation (record)

| ID | Type | Status | Summary |
| --- | --- | --- | --- |
| Q-CUR01 | Policy | **Settled** | Built-in currencies cannot be deleted. |
| Q-CUR02 | Policy | **Accepted** | Rate-only references do not lock edit/delete. |
| Q-CUR03 | Policy | **Accepted** | Built-in-only default; custom codes need explicit quotes for conversion. |
| Q-CUR04 | Policy / UX | **Settled** | Confirm on dirty when leaving catalog editor (shared unsaved-changes flow). |
| Q-CUR05 | Policy | **Settled** | Saved custom symbols used in formatting. |
| CUR-V01 | Validation | **Resolved** | Budget consumer harness stubs updated; 12/12 pass. |
| §7-NATIVE | Acceptance | **Accepted deferral** | Full §7 device matrix not run; no currencies code change. |
| §7-FPS | Acceptance | **Accepted deferral** | Release-build 60–120fps profiling not run for this feature; no currencies code change. |

Positive boundaries retained: preference upserts roll back together; rate/catalog deletion uses a transaction; unsupported quotes fail explicitly; saved transaction rates are separate from current catalog rates; active picker reads are lightweight/deferred; backup registry includes currency data; native/table change watchers queue background Quick Sync without a UI network await. Provider replacement reloads formatting/exponents. These source/host observations do not replace full encrypted/unencrypted restore and native lifecycle acceptance.

## 9. Remediation order and sign-off

1. ~~Protect all stored money denominations (CUR-F01) before allowing further exponent/deletion changes.~~ **[FIXED — December 2, 2026]**
2. ~~Settle built-in/custom support policies; correct delete (`CUR-F03` / `Q-CUR01`) and symbol behavior (`CUR-F04` / `Q-CUR05`).~~ **[FIXED — December 2, 2026]**
3. ~~Remove closed/duplicate management work (`CUR-F02`) and render-time SQL; use owning public capabilities (`CUR-F06`).~~ **[FIXED — December 2, 2026]**
4. ~~Make refresh/error (`CUR-F05`) and invalidation (`CUR-F07`) truthful and cancellable; repair `CUR-V01` and settle `Q-CUR04` confirm-on-dirty.~~ **[FIXED — December 2, 2026]**
5. ~~Complete localized UI/accessibility (`CUR-F08`), source target gaps (`CUR-F09`) and provider discipline (`CUR-F10`).~~ **[FIXED at code level — December 2, 2026]** §7 native matrix and FPS profiling **accepted deferral** — no further currencies production changes.

Required regression expansion: actual owning services for protected references; preference atomicity and no ledger mutation; default/display changes preserve exports, refunds, splits, fees, transfers and saved FX snapshots; complete custom metadata/rates/preferences round trip through backup/reset/restore; repeated save/delete/selection and failure recovery; workspace replacement cancels stale jobs. Use independent expected money, not copied production calculations. Query tests must assert bounded statement counts, plans and parity at scale.

- [x] Inventory every existing audit/checklist and select the next uncovered priority.
- [x] Trace entry points, actions, owners, consumers, tables and sync paths.
- [x] Execute production currency services against migrated disposable SQLite and independent amount fixtures.
- [x] Record actual test results, including failures; TypeScript passes.
- [x] Assess SQL count, plans, complexity, hidden work, provider/row rendering and frame-budget risk.
- [x] Include source layout risks and exact native matrix in this report.
- [x] Resolve CUR-F01–F10, CUR-V01, and Q-CUR01–Q-CUR05; add durable regressions.
- [x] Restore the five blocked Budget assertions and rerun relevant consumers (`46/46` consumer currency/budget currency suites).
- [x] §7 unified layout/keyboard/TalkBack–VoiceOver matrix — **accepted deferral** (not executed on device; no production code change).
- [x] Release-build 60–120fps profiling for currencies surfaces — **accepted deferral** (not executed; no production code change).
- [x] **Currencies feature audit sign-off** (findings, policies, regressions, and deferrals recorded).
- [ ] Store-wide final release device pass (optional release QA smoke; encrypted/unencrypted restore lifecycle) — tracked outside this feature audit.

**Decision:** **READY FOR FEATURE AUDIT SIGN-OFF (§7 & FPS Accepted Deferral).** All currency findings (`CUR-F01`–`CUR-F10`), `CUR-V01`, and `Q-CUR01`–`Q-CUR05` are resolved or accepted with automated regressions. Native §7 and FPS evidence are **intentionally deferred** without additional currencies code changes. The next fresh-feature recommendation from Settings remains **Language/localization**, then Security/App Lock and Onboarding.

Documentation alone does not require release notes or a version decision. If production fixes are implemented later, follow the repository's release-note/localization and semantic-version decision rules at that time.

## Appendix A. Reproducible host probes

Run the following JavaScript from the repository root with Node (for example, pipe a PowerShell literal here-string to `node`). It reuses the existing migrated seed-test adapter, opens only in-memory SQLite, stubs Quick Sync and compiles a virtual module without writing application files. Assertions for A/B/D/E/I intentionally reproduce current defects/boundaries; their passing does not mean feature acceptance. H mocks React effects and does not render a native screen. Timings vary by host.

```javascript
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
let bootstrap = fs.readFileSync('src/modules/currencies/__tests__/seed-currencies.test.cjs', 'utf8').split('beforeEach(connect);')[0];
bootstrap = bootstrap.replace('const root = path.resolve(__dirname, "../../..");', 'const root = path.join(process.cwd(), "src");');
bootstrap = bootstrap.replace('let sqlite;', 'let sqlite; let queryLog = [];');
bootstrap = bootstrap.replace('if (\n    request.startsWith("expo")', 'if (request === "@/infrastructure/sync") return { queueDebouncedQuickSync() {} };\n  if (\n    request.startsWith("expo")');
bootstrap = bootstrap.replace('executeSync(params) {', 'executeSync(params) { queryLog.push({ query, params });');
bootstrap = bootstrap.replace('executeForRawResultSync(params) {', 'executeForRawResultSync(params) { queryLog.push({ query, params });');
const body = String.raw`
const currency = require('@/utils/currency');
const { createCurrency } = require('@/modules/currencies/services/create-currency.service');
const { updateCurrency } = require('@/modules/currencies/services/update-currency.service');
const { deleteCurrency } = require('@/modules/currencies/services/delete-currency.service');
const { listCurrenciesWithUsage } = require('@/modules/currencies/services/list-currencies-with-usage.service');
const { getCurrencyUsageReasons, isCurrencyReferencedInLedger } = require('@/modules/currencies/repositories/currency-usage.repository');
const { getCurrencyByCode } = require('@/modules/currencies/repositories/currencies.repository');
const { getExchangeRateMap } = require('@/modules/currencies/repositories/exchange-rates.repository');
const { saveCurrencyPreferences, getCurrencyPreferences } = require('@/modules/currencies/services/currency-preferences.service');
const { performance } = require('node:perf_hooks');
function reset() { if (sqlite) sqlite.close(); connect(); seedCurrenciesIfEmpty(database); queryLog = []; currency.setActiveCurrencyFormattingPreferences(currency.DEFAULT_CURRENCY_PREFERENCES, 'en-PH'); }
function output(id, value) { console.log(id, JSON.stringify(value)); }
reset();
// Valid unlinked subscription: no account/goal/default/transaction references to XTS.
createCurrency({code:'XTS',name:'Test currency',symbol:'T$',minorUnitExponent:2}, database);
const now = Date.now();
sqlite.prepare('INSERT INTO subscriptions (id,name,amount_minor_units,currency_code,first_billing_date,next_renewal_date,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)').run('audit_sub','Unlinked subscription',12345,'XTS',now,now,now,now);
const reasons = getCurrencyUsageReasons('XTS',database);
assert.equal(isCurrencyReferencedInLedger('XTS',database),false);
const before = currency.formatCurrency(12345,'XTS');
updateCurrency({code:'XTS',minorUnitExponent:3}, database);
const after = currency.formatCurrency(12345,'XTS');
assert.notEqual(before, after);
deleteCurrency('XTS',database);
assert.equal(getCurrencyByCode('XTS',database),null);
assert.equal(sqlite.prepare("SELECT currency_code FROM subscriptions WHERE id='audit_sub'").get().currency_code,'XTS');
output('A-unlinked-subscription', {reasons,before,after,afterDelete:currency.formatCurrency(12345,'XTS'),remainingReference:'XTS'});
reset();
// An ordinary built-in budget in a non-default currency also bypasses the lock.
sqlite.prepare('INSERT INTO categories (id,name,type,created_at,updated_at) VALUES (?,?,?,?,?)').run('audit_cat','Food','expense',now,now);
sqlite.prepare('INSERT INTO category_budgets (id,category_id,amount_minor_units,currency_code,start_date,created_at,updated_at) VALUES (?,?,?,?,?,?,?)').run('audit_budget','audit_cat',12345,'USD',now,now,now);
assert.equal(isCurrencyReferencedInLedger('USD',database),false);
const budgetBefore=currency.formatCurrency(12345,'USD');
updateCurrency({code:'USD',minorUnitExponent:3},database);
assert.equal(sqlite.prepare("SELECT amount_minor_units FROM category_budgets WHERE id='audit_budget'").get().amount_minor_units,12345);
output('B-budget-denomination', {before:budgetBefore,after:currency.formatCurrency(12345,'USD'),stored:12345});
reset();
queryLog=[];
const start=performance.now();
const managed=listCurrenciesWithUsage(database);
const elapsed=performance.now()-start;
const selectQueries=queryLog.filter(q=>/^\s*select\b/i.test(q.query));
assert.equal(selectQueries.length,1+10*managed.length);
output('C-management-queries',{currencies:managed.length,selects:selectQueries.length,hostMs:Number(elapsed.toFixed(2)),plans:[...new Map(selectQueries.map(q=>[q.query,q])).values()].map(q=>({sql:q.query,plan:sqlite.prepare('EXPLAIN QUERY PLAN '+q.query).all(...q.params).map(r=>r.detail)}))});
reset();
deleteCurrency('EUR',database);
assert.equal(getCurrencyByCode('EUR',database),null);
seedCurrenciesIfEmpty(database);
assert.ok(getCurrencyByCode('EUR',database));
output('D-built-in-reappears',{reseeded:!!getCurrencyByCode('EUR',database),rateRows:sqlite.prepare("SELECT count(*) AS n FROM exchange_rates WHERE quote_currency='EUR'").get().n,rateFallback:getExchangeRateMap('PHP',database).get('EUR')});
reset();
createCurrency({code:'XTS',name:'Test currency',symbol:'T$',minorUnitExponent:3},database);
assert.equal(currency.formatCurrency(12345,'XTS'),'XTS 12.345');
assert.throws(()=>saveCurrencyPreferences({...currency.DEFAULT_CURRENCY_PREFERENCES,defaultCurrency:'XTS'},database),/supported currency/);
assert.throws(()=>currency.convertCurrencyMinorUnits(12345,'XTS','PHP',getExchangeRateMap('PHP',database)),/No exchange rate/);
output('E-custom-capabilities',{catalogSymbol:getCurrencyByCode('XTS',database).symbol,formatted:currency.formatCurrency(12345,'XTS'),defaultRejected:true,missingQuoteRejected:true});
reset();
const original=getCurrencyPreferences(database);
sqlite.exec("CREATE TRIGGER audit_fail_pref BEFORE INSERT ON settings WHEN NEW.key='currency_negative_format' BEGIN SELECT RAISE(ABORT,'audit failure'); END;");
assert.throws(()=>saveCurrencyPreferences({...original,defaultCurrency:'USD',displayCurrency:false},database));
assert.deepEqual(getCurrencyPreferences(database),original);
output('F-preference-rollback',{atomic:true});
reset();
const rates=new Map([['USD',600000],['JPY',4000],['KWD',2000000],['PHP',10000]]);
assert.equal(currency.convertCurrencyMinorUnits(10000,'USD','PHP',rates),600000);
assert.equal(currency.convertCurrencyMinorUnits(-12345,'USD','PHP',rates),-740700);
assert.equal(currency.convertCurrencyMinorUnits(1000,'JPY','PHP',rates),40000);
assert.equal(currency.convertCurrencyMinorUnits(1000,'KWD','PHP',rates),20000);
output('G-independent-conversions',{USD100toPHP:600000,USDminus12345toPHP:-740700,JPY1000toPHP:40000,KWD1toPHP:20000});
reset();
const oldLoadForHook=Module._load;
const effects=[];
Module._load=function(request,...args){
 if(request==='react') return {useCallback:fn=>fn,useState:initial=>[initial,()=>{}],useEffect:fn=>effects.push(fn)};
 if(request==='@/infrastructure/database/database-replacement') return {subscribeToDatabaseReplacement:()=>()=>{}};
 return oldLoadForHook.call(this,request,...args);
};
const {useCurrencies}=require('@/modules/currencies/hooks/use-currencies');
queryLog=[]; useCurrencies(); useCurrencies();
effects.forEach(fn=>fn());
const warmSelects=queryLog.filter(q=>/^\s*select\b/i.test(q.query)).length;
assert.equal(warmSelects,3066);
output('H-two-mounted-hooks',{selects:warmSelects,includesHiddenCatalog:true,providerExcluded:true});
reset();
const {useCurrencyMutations}=require('@/modules/currencies/hooks/use-currency-mutations');
const mutation=useCurrencyMutations(()=>{throw Error('audit refresh failure');});
const result=mutation.create({code:'XTS',name:'Test currency',symbol:'T$',minorUnitExponent:2});
assert.equal(result,false); assert.ok(getCurrencyByCode('XTS',database));
output('I-committed-but-failed',{reportedSuccess:result,persisted:!!getCurrencyByCode('XTS',database)});
Module._load=oldLoadForHook;
output('runtime',{node:process.version,sqlite:sqlite.prepare('SELECT sqlite_version() AS version').get().version,migrations:journal.entries.length});
sqlite.close();
`;
const probe = new Module(path.join(process.cwd(), '.currency-audit-host.cjs'), module);
probe.filename=path.join(process.cwd(), '.currency-audit-host.cjs');
probe.paths=Module._nodeModulePaths(process.cwd());
probe._compile(bootstrap+'\n'+body,probe.filename);
```
