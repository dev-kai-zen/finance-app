# Localization refactor plan for v1.8.0

**Prepared December 3, 2026 (Asia/Manila).** Catalog baseline revision `cef9e02`. The working tree was initially clean. The Onboarding harness and localization audit changed separately during this review, so the test record identifies both states. This plan covers the bundled translation catalogs for Kaizen Finance. The existing localization audit owns the feature findings, including native text layout and accessibility sign-off. [Localization audit](localization-audit-v1.8.0.md) · [Audit checklist](../AUDIT_CHECKLIST.md)

**Implementation record.** The localization audit records the candidate results. [Catalog refactor verification](localization-audit-v1.8.0.md#catalog-refactor-implementation-verification)

## Current implementation and baseline

| Area | Current behavior and implications |
| --- | --- |
| Catalogs and types | `src/infrastructure/localization/translations/{en,fil,es}.ts` contain roughly 4,600 lines each. `translations/index.ts` registers the three locales. English already defines the recursive leaf-path `TranslationKey` and widened shape that Filipino and Spanish check with `satisfies`. The maintenance problem is finding and reviewing related strings across three large files. |
| Runtime and fallback | `utils/translator-cache.ts` lazily creates at most one fixed-locale `I18n` instance per supported locale. The instances share the bundled catalog and bypass the constructor's full-resource merge. `en` is the default and English fallback is enabled. The installed `i18n-js` version is 4.5.4. |
| React and persistence | `LocalizationProvider` takes the first device `languageCode` from `useLocales()` and resolves it against the SQLite setting `app_language_preference`. Stored values are `system`, `en`, `fil`, and `es`. Missing or invalid settings choose `system`; `tl` maps to `fil`; unsupported device languages resolve to `en`. The memoized context exposes `t`; changes update consumers through the existing provider. Settings and guided onboarding share deferred selection, retry, and workspace-replacement behavior. The local upsert stays authoritative if Quick Sync queueing fails. |
| Background consumers | `translateForLocale` and `getEffectiveAppLocale` support translations outside React. Reminder scheduling, notification channels, instant alerts and Android widgets use these paths. Reminders and widgets subscribe to preference changes. Walkthrough descriptors, release notes, and feature-owned key maps also reference catalog paths indirectly. |
| Formatting and grammar | Background month labels use `budgets.months.*` and the existing locale-tag helper maps to `en-US`, `fil-PH`, and `es-ES`. Currency preferences can derive automatic separators from the device language tag and honor explicit formatting choices. The catalogs contain `%{...}` interpolation, including `count` in ordinary strings, and the baseline scan found no plural-category objects. Preserve existing caller-selected forms and locale/date/number/currency behavior. |
| Import and tooling risks | Production has type-only deep imports from `translations/en` in Data Import and Version History. Multiple tests load `en.ts`, `fil.ts`, and `es.ts` directly. Some already follow imports and others transpile one file and execute it in a VM with no local-module loading. A forwarding file alone will break those VM tests. No repository CI workflow, lint script, or standalone translation validator was found. |

The Expo dependency is `~57.0.25`; Metro uses Expo's default config with local SQL and WASM extensions. Static TypeScript imports fit the current bundling model. [Expo SDK 57](https://docs.expo.dev/versions/v57.0.0/) · [Expo Localization SDK 57](https://docs.expo.dev/versions/v57.0.0/sdk/localization/)

### Catalog evidence

A read-only Node probe transpiled and evaluated the three current catalogs, scanned TypeScript object literals, compared sorted leaf paths and placeholder names, and resolved all **10,077 locale/key pairs** with `i18n-js`, fallback disabled, and synthetic values for interpolation. All resolved without a missing key or unresolved placeholder. A separate isolated translator resolved a synthetic Spanish miss to English with interpolation.

| Locale | Lines | Top-level namespaces | String leaves | Interpolated leaves | Values identical to English |
| --- | ---: | ---: | ---: | ---: | ---: |
| English | 4,555 | 72 | 3,359 | 331 | — |
| Filipino | 4,617 | 72 | 3,359 | 331 | 138 |
| Spanish | 4,592 | 72 | 3,359 | 331 | 31 |

The probe found zero missing or extra leaf paths, blank strings, unsupported node types, duplicate sibling properties, literal dots in property names, or cross-locale placeholder-set mismatches. The previous audit recorded 3,358 leaves per locale. Use this revision's 3,359 for the move. Identical strings may be valid, including brands, symbols or shared terminology. Semantic quality and apparently unused keys need manual evidence. In particular, retain keys referenced by descriptors and computed maps, and use existing feature tests to check their real inputs.

## Pre-change investigation gate

1. **What is the actual problem?** A contributor searching for a feature edits three files spanning 13,764 lines combined and multiple unrelated domains. Type checks catch structural mismatches, but the package has no routine validator for interpolation or blank copy. Current catalog evidence shows structural parity.
2. **Why does the current implementation cause it?** `translations/index.ts` imports one large object per locale. Its type contract originates in `en.ts`, alongside every English namespace. Runtime and test consumers depend on the aggregate object and, in some cases, its source path. A copy-and-paste split without a baseline can silently overwrite a namespace, drop a key, or change whitespace and punctuation.
3. **What is the smallest reasonable fix?** Extract existing namespaces into feature files under the centralized catalog, assemble them with explicit properties, move the existing types to a type-only module, and keep lightweight compatibility exports for direct catalog consumers. Add a Node validator and adapt only the test loaders that need to resolve local catalog imports. Keep the language/provider and formatting code out of the migration.
4. **How will we prove it?** Capture the catalogs before extraction, compare every path and exact string after each batch, and verify the real translator with fallback disabled and enabled. Run the existing language persistence, replacement, sync, notification, widget, and consumer tests. Compare release bundle and device results with the pre-refactor baseline.

## Proposed structure

```text
src/infrastructure/localization/translations/
├── index.ts                 # Static locale registry and public type exports
├── types.ts                 # English-derived shape and dotted leaf keys
├── en.ts                    # Compatibility export of the assembled en catalog and types
├── fil.ts                   # Compatibility export of the assembled fil catalog
├── es.ts                    # Compatibility export of the assembled es catalog
└── locales/
    ├── en/
    │   ├── index.ts          # Explicit namespace assembly
    │   ├── common.ts
    │   ├── accounts.ts
    │   ├── transactions.ts
    │   └── …                # Remaining feature files below
    ├── fil/                 # Same files and namespaces
    └── es/                  # Same files and namespaces
```

The 28 proposed files per locale give each feature one place for its copy and related walkthrough strings. Static imports keep bundling straightforward. Adding a namespace requires one explicit entry per locale, which is checked by TypeScript and the validator. All names in the right column are existing top-level namespaces. Each locale entry point assembles them at the same level, so paths such as `transactionForm.*`, `budgets.months.*`, and `versionHistory.v180.*` retain their meaning.

| File in each locale | Namespaces |
| --- | --- |
| `common.ts` | `common` |
| `app-shell.ts` | `navigation`, `brand`, `privacy` |
| `accounts.ts` | `accounts`, `accountsWalkthrough`, `accountFormWalkthrough`, `accountGroupSetupWalkthrough`, `accountTypeFormWalkthrough`, `pocketFormWalkthrough` |
| `transactions.ts` | `transactions`, `transactionForm`, `transactionsWalkthrough`, `transactionFormWalkthrough`, `presetFormWalkthrough`, `txFilterWalkthrough` |
| `categories.ts` | `categories`, `categoriesWalkthrough`, `categoryFormWalkthrough` |
| `data-import.ts` | `dataImport`, `dataImportWalkthrough` |
| `search.ts` | `search` |
| `dashboard.ts` | `dashboard`, `customizeDashboardWalkthrough`, `netWorthInspect` |
| `calendar.ts` | `calendar`, `calendarWalkthrough` |
| `budgets.ts` | `budgets`, `budgetsWalkthrough`, `budgetFormWalkthrough`, `budgetCongratulations` |
| `goals.ts` | `goals`, `goalsWalkthrough`, `goalFormWalkthrough`, `goalCongratulations` |
| `subscriptions.ts` | `subscriptions`, `subscriptionsWalkthrough`, `subscriptionCongratulations` |
| `scheduled-transactions.ts` | `scheduledTransactions`, `scheduledTransactionsWalkthrough`, `scheduleFormWalkthrough`, `scheduleCongratulations` |
| `notes.ts` | `notesWalkthrough`, `noteEditorWalkthrough` |
| `credit-cards.ts` | `creditCardMonitoring`, `creditCardsWalkthrough` |
| `reports.ts` | `reports`, `reportsWalkthrough` |
| `settings.ts` | `settings`, `settingsWalkthrough`, `themePicker`, `resetData` |
| `language.ts` | `language` |
| `currency.ts` | `currency` |
| `backup.ts` | `localBackup`, `googleDriveBackup`, `backupSchedule`, `scheduledBackup`, `sync`, `quickSync` |
| `onboarding.ts` | `onboarding` |
| `security.ts` | `security` |
| `app-info.ts` | `developerMessage`, `supportDevelopment`, `inAppReview`, `appUpdates` |
| `version-history.ts` | `versionHistory` |
| `pro.ts` | `pro` |
| `chat-with-kai.ts` | `chatWithKai` |
| `reminders.ts` | `reminders` |
| `widgets.ts` | `widgets`, `widgetGallery` |

### Types and module boundaries

- English feature modules export plain object literals. Its entry point assembles a single `en` object. Derive `TranslationCatalog` and `TranslationKey` from that object in `types.ts` using a type-only import. Keep the inference on English so the union represents real leaf paths.
- Preserve the current widened string shape and apply `satisfies` directly to Filipino and Spanish namespace literals as they are moved. Check the assembled locale object too. Checking at the literal catches extra properties that a check on an already assigned variable can miss. Use `satisfies Record<SupportedLocale, TranslationCatalogShape<TranslationCatalog>>` on the registry so the supported locale codes and bundled entries agree.
- Keep `TranslationKey` available through both the localization barrel and existing catalog exports. Keep the provider's `t` and the background translation signatures. Type-only imports from `translations/en` can use the compatibility export during this migration. Runtime dependency direction is registry → locale entry → feature literal. A feature literal has no runtime dependency on the registry, the provider, or a feature module.
- Keep `common` for genuinely shared copy. A file name can group related namespaces without creating a new prefix. There is no need to add `validation` or `errors` namespaces for messages already owned by a feature.
- Keep current count strings as leaf keys. If a later feature introduces real `i18n-js` plural objects, register deliberate plural paths and the corresponding locale rules when needed. Extend the type shape only at those paths, and validate categories against the configured `i18n-js` pluralizer and fallback behavior. Test representative counts including zero, one, other, fractions, and locale-specific forms when applicable. Check reserved plural tokens in the context of a known plural path and keep ordinary object keys outside that rule.

## Implementation sequence and tests

### 1. Freeze a reproducible baseline before moving strings

- Capture all three full dictionaries from the unchanged checkout in a temporary location outside the app bundle. Compare sorted path/value pairs for exact equality after each batch and perform direct object comparison against the baseline when a digest differs. Include accents, multiline text, intentional spacing, punctuation, and placeholder order in that comparison. If other localization work lands before extraction, recapture from the new source revision and account for the intervening copy changes.
- The following SHA-256 digests identify the observed revision. For each locale, hash the UTF-8 `JSON.stringify` result for an array of `[dotted path, string]` pairs sorted by path using JavaScript's code-unit order (`<` and `>`). These are migration evidence. The permanent validator should allow intentional future catalog edits.

| Locale | SHA-256 |
| --- | --- |
| `en` | `a909e3403251fbcaab598656b9d1e92e56bf89ae31cacadc6d4af684cf12c35c` |
| `fil` | `6e04f7b3d661b79d81bf34a37294ba04441be303224d51995db93f20ea8af39c` |
| `es` | `73efbdf1856a3d6eba29233f84e914f2ddafcc768c68d5f55843d9fc15a79ffb` |

### 2. Add durable validation and prove that it detects regressions

- Use a small `scripts/validate-translations.cjs` command and the installed TypeScript compiler to reach only the static catalog dependency graph from Node. Keep loader scope local to the command/test process. The CLI should exit nonzero with the locale, file or path, and reason. Add `npm run validate:translations` and a Node test file under `src/infrastructure/localization/__tests__/` for the same validation logic, using temporary fixtures for malformed data.
- Check registration, corresponding locale feature files, recursive object shape, missing/extra paths, blank or invalid leaves, and interpolation placeholder-name parity. Extract placeholders using the installed `i18n-js` syntax, including both supported token forms. Token names must match, with order and grammatical repetition free to vary across languages. Treat duplicate property names as errors before evaluation because evaluation may overwrite them. Use the compiler and explicit namespace assembly to catch duplicate ownership. Keep findings about apparently unused or identical strings advisory and use a documented, path-specific exception only for a deliberate difference.
- Exercise negative fixtures for a missing key, extra key, string/object mismatch, duplicate property, invalid or blank leaf, changed placeholder, and missing locale file. For the real catalog, resolve every leaf with fallback disabled using sentinel values, and assert against missing/unresolved markers. Include at least one concrete interpolation output and one intentionally missing locale value in an isolated fallback fixture so production catalog entries and cached instances remain untouched. Exercise indirect keys through representative release notes, walkthrough steps, notification and widget tests. Add targeted assertions where an existing suite would miss an import or namespace regression.
- Retain the separate `LOC-V01` Onboarding harness fix and verify that the real assertions execute on the migration baseline and candidate. Its test-only stub isolates the production migration entry point while the suite applies the journal's actual SQL to its own fixture.

### 3. Extract by feature in small batches

- Pilot `common` and `language` across all three locales. Adapt catalog-loading code in affected tests to follow local imports through the assembled catalogs, including VM-based loaders in Notifications and Search. A scoped catalog loader can be reused where the same loading pattern recurs. Preserve unrelated test mocks and all behavior assertions. Inventory direct imports and source readers with `rg -n 'localization/translations|translations/.*\.ts' src scripts AGENTS.md` and follow dynamically constructed paths as well.
- Move a few related features at a time across all three locales. Move property literals verbatim. Keep a single source for each namespace throughout the move, and preserve direct imports with forwarding exports. Follow each batch with baseline parity, the catalog validator, `npx tsc --noEmit`, and affected consumer tests. Investigate differences before the next batch.
- Move `TranslationCatalog`, `TranslationCatalogShape`, and the existing nested key type to `types.ts`; preserve the public type exports as each module switches. Compare the three registry objects to the legacy exports by identity. Use short imports and explicit namespace properties so duplicate roots are visible during review.

### 4. Verify, document, and prepare the release

- Run the validator, typecheck, full Node suite, and existing checks available for the branch. Compare any failures by test name and cause against the unchanged baseline and rerun suspect failures in isolation. Add the translation validator to the branch's existing verification entry point when one is configured. The current repository has `npm test` and `npm run typecheck` as local commands, with no checked-in CI workflow found.
- Compare Android production bundles from baseline and candidate using the same Expo/Metro build mode and environment. Check that only the new feature literals contain the strings, each locale assembles once, and bundle-size/startup differences are accounted for. Confirm rebuild and clean cold start with airplane mode enabled.
- Deliver the catalog files, validation tooling and tests, affected test-loader edits, and focused contributor instructions. Update the version-history and architecture references in `AGENTS.md` when the files move, including the path for localized release-note entries. Apply the repository release-note and version-decision rules if implementation includes a user-facing change.
- Keep catalog movement and any later fixes isolated in review. If the extraction must be rolled back, revert the catalog/import changes as a unit. The SQLite schema and stored preference values require no migration.

## Runtime performance and native acceptance

| Path | Expected impact and verification |
| --- | --- |
| Startup and bundle | Static imports build each locale object once during module evaluation. Resource setup remains proportional to the bundled catalog size. No runtime traversal, deep merge, or network read is added. Compare release cold start, JS module evaluation, bundle contents and size, and memory with baseline; preserve the zero-clone cache regression. |
| Navigation, animations and context | File extraction has no render-time work. Keep the existing memoized provider and one translator per locale. A change to the effective locale still rerenders translation consumers, including any mounted Stack screens that consume context. Use DevTools Highlight updates and the Profiler to look for new cascades; use native release traces for frame time under the 8.3–16.6 ms budget on supported 120/60 Hz devices. Include language switches during normal navigation, scrolling, and widget/reminder refresh. |
| SQLite and workspace lifecycle | Added synchronous SQL on mount, focus, and typing is **zero**. Language screen mount/focus/search have zero feature SQL. Provider initialization retains one indexed settings-key lookup, bounded to one row, with index search O(log S) for S settings rows. `getEffectiveAppLocale` retains one such lookup per call. Selection retains the existing deferred indexed upsert and the Quick Sync configuration read when invoked, with subscriber work measured separately. Compare the existing replacement and cancellation regressions and native restore/reset behavior. |

Record baseline and candidate release build IDs, device/OS, viewport, system font and display scale, language, reproduction steps, frame timings, and screenshots in the primary localization audit. Use the audit's existing native checklist for the following checks. [Localization audit native matrix](localization-audit-v1.8.0.md#7-unified-text-layout-localization-accessibility-and-interaction-matrix)

- Switch among English, Filipino, Spanish, and System default in Settings and guided onboarding. Include the device-language mismatch case, the `tl` alias, and the unsupported device language fallback. Verify reactive copy, successful selection announcements, offline restart with each saved choice, and workspace restore/reset while a selection is pending.
- Check representative screens, Help with keyboard and screen reader, background reminders, Android launcher widgets, release notes, and walkthroughs. Use narrow widths (320, 360, and 390 logical px where supported) and normal, roughly 130%, 150%, and 200% font settings where available. Check clipping, overlap, reflow, meaningful truncation, accessibility labels, and action visibility using long strings, dates, plural counts, and large signed currency values. Verify currency settings and exported formats match baseline.
- Follow the existing localization audit's decisions for Q-LOC02 through Q-LOC04. The audit records native layout/accessibility and release-build FPS as accepted deferrals to global release QA. Use that release QA to capture the refactor's device evidence.

## Contributor workflow after the refactor

1. **Add a string** to the owning feature file in `en`, `fil`, and `es` with the same key path. Use existing key naming, preserve interpolation names, and use `t` in React or `translateForLocale` for background copy. Keep user-facing copy in the catalog. Verify intentional fixed protocol IDs, codes, and formats at their owning call sites.
2. **Add a feature** by reusing a related file or creating one consistently named file per locale. Register any new namespace explicitly in each locale's `index.ts`. Reuse an existing `common` key only when it conveys the same meaning in context.
3. **Add a language** by adding its feature files and entry point, registering it in `translations/index.ts`, updating the supported locale type and language metadata used by the picker, and defining any needed device aliases and formatting tag in the central localization helpers. Test selection, persistence, formatting, fallback, and offline restart. Following these steps requires no edits across consumer screens.
4. **Validate** with `npm run validate:translations`, `npx tsc --noEmit`, and the relevant consumer tests. For new plural objects, test the configured resolver with representative counts and verify caller options.

## Baseline verification run

| Check | Result on the unchanged baseline |
| --- | --- |
| Catalog probe | Passed for all three catalogs and 10,077 real lookups with fallback disabled. An isolated fallback/interpolation case passed. Node `v22.23.5`, npm `11.5.2`, and `i18n-js` `4.5.4`. |
| Targeted Node tests | Repeat run passed **61/61**. The first concurrent run reported 60 passes and one failure; its summary did not capture the failing test name. Suites covered infrastructure localization, deferred writes, notification delivery, currency preferences, Settings replacement, version history, and currency/FX utilities. |
| Onboarding alone | Initially **failed before assertions** with `ERR_IMPORT_ATTRIBUTE_MISSING` on the migration JSON loader path. The separate `LOC-V01` harness fix appeared during this review. Rerun after that change **passed 13/13**, exit 0. |
| `npm test` | Initial clean-tree run recorded **1,387 passed, 4 failed**. Failures were Onboarding's loader, the credit-card `Q-CC02` and `Q-CC04` cases, and the transaction budget-link `BUD-F02` case. The three feature assertions reproduced when their files were rerun individually. |
| `npm test` after the separate Onboarding harness fix | **1,399 passed, 4 failed**. Onboarding ran successfully. The three feature failures above recurred, and the `LOC-F05` translator-cache test failed in the full run but passed in isolation. That test includes a 16.6 ms host timing assertion. The filtered full-run output did not identify the failing assertion. Preserve the deterministic cache assertions and use release-device traces for FPS sign-off. |
| `npx tsc --noEmit` | **Passed**, exit 0. |
| Release bundle, device layout, TalkBack/VoiceOver, offline restart and FPS | Pending implementation and native verification. |

The file split is ready for sign-off when exact catalog parity, translator behavior, existing consumer regressions, and native checks are recorded for the same candidate. Keep the test harness and any baseline failures visible until the relevant assertions have run and their results have been explained.
