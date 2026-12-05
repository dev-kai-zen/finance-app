# Monitor (SQLite Monitor) audit — v1.8.0

**Date:** December 5, 2026 (Asia/Manila)

**Reviewed commit:** `882e9e651eaea7292c4a649b5948d8052ea45ee9` (clean Git working tree at intake).

**Stage:** **Ready for feature code sign-off** (December 5, 2026). All nine findings (`MON-F01`–`MON-F09`), the verification gap (`MON-V01`), layout/landscape polish, and all six product/architecture policies (`Q-MON01`–`Q-MON06`) are settled and verified with durable host regressions (**34/34** Monitor, **39/39** Global Search, **24/24** Localization, **30/30** Database, **4/4** Settings tests, `validate:translations`, and `npx tsc --noEmit` passing). **Post-sign-off QA** (native Android Expo SQLite bridge smoke check, physical-device §6 layout/TalkBack/keyboard matrix, release APK gating, and 60–120fps profiling) is explicitly deferred to global release QA — not blocking code sign-off and not claiming native hardware certification.

**Result:** **READY FOR FEATURE CODE SIGN-OFF (§6 native matrix, Android SQLite bridge smoke test, release APK gating & 60–120fps profiling deferred to global release QA).** Remediations landed on the working tree after intake commit `882e9e651eaea7292c4a649b5948d8052ea45ee9`. Release notes were skipped per user instruction; no release APK was rebuilt and no Git commit was created.

This report follows [AUDIT_CHECKLIST.md](../AUDIT_CHECKLIST.md) and [AGENTS.md](../../AGENTS.md) Sections 16–21, including unified text-layout auditing (no separate layout review file), the 60–120fps runtime performance assessment, and the four-question pre-change investigation gate. The [Expo SDK 57 reference](https://docs.expo.dev/versions/v57.0.0/) (`expo-sqlite` `SQLiteDatabase` / `SQLiteStatement` sync/async APIs) and installed SDK declarations were consulted: Expo `~57.0.25`, React Native `0.86.3`, `expo-sqlite` `~57.0.3`, `drizzle-orm` `^0.45.2`, and application `1.8.0` (`android.versionCode: 22`). Host probes ran on Node `v24.19.0` against real migrated SQLite (56 migrations, 42 tables), real `monitor.repository.ts`, `collect-query-result-columns.ts`, `use-monitor.ts`, `monitor-query-result-grid.tsx`, `sqlite-monitor-screen.tsx`, and `SEARCH_CATALOG`. Per user instruction, no release APK was rebuilt; host checks do not certify physical-device layout geometry, TalkBack/VoiceOver, Android nested-scroll gestures, or release-build frame rate.

---

## 1. Existing audit coverage and priority

Checked all **31 existing Markdown documents under `audits/`** (30 files in `audits/v1.8.0/` plus `audits/AUDIT_CHECKLIST.md`) for scope, status, open findings, and queue order. Recorded dispositions below reflect each report's latest explicit status and are not a fresh recertification of those modules.

| Existing document | Recorded disposition and relevance to Monitor |
| --- | --- |
| [Checklist](../AUDIT_CHECKLIST.md) | Governs audit stages, financial/lifecycle checks, localization, performance, and unified layout review. |
| [Accounts](accounts-audit-v1.8.0.md) | Stage 5 sign-off recorded; `accounts` table (`maintaining_balance_minor_units`, `opening_balance_minor_units`) inspected and directly exposed to raw Monitor SQL (`MON-F02`, `MON-F08`). |
| [App Updates](app-updates-audit-v1.8.0.md) | Ready for feature code sign-off (`UPD-F01`–`F07` fixed); explicitly names **Monitor** next in the uncovered queue (`Monitor → Developer Message → Version History → Walkthrough`). |
| [Budgets](budgets-audit-v1.8.0.md) | Stage 5 sign-off recorded (`BUD-F01`–`F14` fixed); tables visible in Monitor. |
| [Calendar](calendar-audit-v1.8.0.md) | Sign-off recorded (`CAL-F01`–`F12` fixed); no direct Monitor coupling. |
| [Categories](categories-audit-v1.8.0.md) | Functional sign-off recorded (native/perf follow-up pending); `categories` preset in Monitor SQL Console. |
| [Chat with Kai](chat-with-kai-audit-v1.8.0.md) | Feature code sign-off complete (`KAI-F01`–`F09` fixed; device QA deferred); places Monitor next after App Updates. |
| [Credit Cards](credit-cards-audit-v1.8.0.md) | Stage 5 sign-off recorded; owns 29-char tables (`credit_card_installment_plans`, `credit_card_statement_entries`) that stress Monitor card headers (`MON-F08`). |
| [Currencies](currencies-audit-v1.8.0.md) | Feature code sign-off complete (`CUR-F01`–`F10` fixed; native/FPS deferred); currency/rate tables visible in Monitor. |
| [Dashboard](dashboard-audit-v1.8.0.md) | Stage 5 sign-off recorded; fallback target `router.replace("/")` when `/monitor` access is denied (`MON-F01`). |
| [Data Import](data-import-audit-v1.8.0.md) | Code sign-off recorded (`IMP-F01`–`F08` fixed); shares `withDatabaseSnapshotLock` / staged DB safety pattern absent from `vacuumDatabase` (`MON-F03`). |
| [Global Search / Quick Entry](global-search-quick-entry-audit-v1.8.0.md) | Code sign-off recorded (`GSQE-F01`–`F09` fixed); **cross-feature consumer defect found:** `SEARCH_CATALOG` exposes `setting_sqlite_monitor` (`/monitor`) unconditionally even in production builds (`MON-F01`). |
| [Goals](goals-audit-v1.8.0.md) | Code sign-off recorded (`GOAL-F01`–`F12` fixed); `goals` table (`target_amount_minor_units`) visible in Monitor. |
| [Google Drive Backup](google-drive-backup-audit-v1.8.0.md) | Stage 5 sign-off recorded; Quick Sync / backup snapshots contend with `vacuumDatabase`'s unlocked WAL checkpoint + `VACUUM` (`MON-F03`). |
| [Hex Colors](hex-colors-audit-v1.8.0.md) | Code sign-off complete (`HEX-F01`–`F09` fixed); queues Monitor right after App Updates. |
| [Labels](labels-audit-v1.8.0.md) | Code sign-off complete (`LAB-F01`–`F09` fixed); `labels` table visible in Monitor. |
| [Local Backup](local-backup-audit-v1.8.0.md) | Code sign-off recorded (`LB-F01`–`F09` fixed); snapshot create/replace uses `withDatabaseSnapshotLock()` + `isDatabaseReplacing()`, which `vacuumDatabase()` bypasses (`MON-F03`). |
| [Localization](localization-audit-v1.8.0.md) | Feature code sign-off complete (`LOC-F01`–`F08` fixed); sidebar/settings/search Monitor keys exist across `en`/`fil`/`es`, while `src/modules/monitor/` itself has **0% localization** (`MON-F09`). |
| [Localization refactor](localization-refactor-v1.8.0.md) | Supporting catalog-split plan; not a standalone feature audit. |
| [Notes](notes-audit-v1.8.0.md) | Feature code sign-off complete (`NOTE-F01`–`F10` fixed); `notes` table visible in Monitor. |
| [Notifications / Reminders / Widgets](notifications-reminders-widgets-audit-v1.8.0.md) | Code sign-off recorded (`NW-F01`–`F11` fixed); `WidgetSyncProcessor` listens to `addDatabaseChangeListener`, which raw Monitor SQL can fire unexpectedly. |
| [Onboarding](onboarding-audit-v1.8.0.md) | Feature code sign-off complete (`ONB-F01`–`F08` fixed); establishes `Monitor → Developer Message → Version History → Walkthrough` remaining queue. |
| [Pro / Ads](pro-ads-audit-v1.8.0.md) | Feature code sign-off complete (`PRO-F01`–`F09` fixed); no direct Monitor coupling (shares Developer Mode build gate `isDevModeAllowed`). |
| [Reports](reports-audit-v1.8.0.md) | Feature sign-off recorded (`REP-F01`–`F14` fixed); no direct Monitor coupling. |
| [Scheduled Transactions](scheduled-transactions-audit-v1.8.0.md) | Feature sign-off recorded (`ST-F01`–`F08` fixed); owns longest 32-char table `transaction_schedule_occurrences` (`MON-F08`). |
| [Security](security-audit-v1.8.0.md) | Feature code sign-off complete (`SEC-F01`–`F10` fixed); `AppLockGate` protects `/monitor` while locked; Stealth Mode masking is not applied inside Monitor (`Q-MON04`). |
| [Settings](settings-audit-v1.8.0.md) | Code sign-off recorded (`SET-F01`–`F10` fixed); owns `useExperiencePreferences`, 10-tap Developer Mode unlock, and Developer Settings link to `/monitor`. |
| [Subscriptions](subscriptions-audit-v1.8.0.md) | Stage 5 sign-off recorded (`SUB-F01`–`F09` fixed); no direct Monitor coupling. |
| [Support Development](support-development-audit-v1.8.0.md) | Feature code sign-off complete (`SUP-F01`–`F08` fixed); no direct Monitor coupling. |
| [Historical text-layout review](text-layout-review-v1.8.0.md) | Historical cross-feature layout review; all Monitor layout findings are unified inside §6 of this report. |
| [Transactions](transactions-audit-v1.8.0.md) | Stage 5 sign-off recorded; `transactions` preset in Monitor Console; raw SQL writes bypass ledger invariants and `FINANCE_APP_TRANSACTION_MUTATED` (`MON-F02`). |

**Selected priority feature: Monitor (`src/modules/monitor/` + `src/app/monitor.tsx`).** Every one of the 28 previously audited features is at code sign-off or Stage 5 sign-off. **Monitor** is the #1 uncovered feature in the recorded queue, has direct raw read/write/VACUUM access to the live SQLite database (`finance.db`), is exposed through a dedicated Expo Router route (`/monitor`), Sidebar, Settings, and Global Search, and currently has zero production-code test coverage (`MON-V01`).

**Remaining fresh-feature queue after this report:** **Developer Message → Version History → Walkthrough** (3 remaining in the documented queue; Gestures has shared coverage across Settings/Search/Security rather than a standalone sign-off).

---

## 2. Contracts, entry points, ownership, and architecture trace

Monitor provides an in-app developer SQLite inspector: browsing all non-system SQLite tables, viewing up to 50 records per table in a modal grid, running raw SQL queries (plus 6 presets), inspecting table column metadata + `CREATE TABLE` DDL, and running `PRAGMA wal_checkpoint(TRUNCATE)` + `VACUUM` on the live `finance.db` file. Monitor owns **zero SQLite tables** of its own, **one Expo Router route** (`/monitor`), **zero exports/backups**, and **zero financial calculations**, but has unrestricted read/write access to **all 42 application tables**.

### Layer trace & entry points

```text
Entry points:
  ├─ Sidebar (src/components/sidebar.tsx:53)
  │    └─ Hidden by ExperienceAppShell when !experience.developerMode
  ├─ Settings → Developer section (src/modules/settings/screens/settings-screen.tsx:1381, 1484)
  │    └─ Rendered only when experience.isDevModeAllowed && experience.developerMode
  ├─ Global Search (src/modules/search/constants/search-catalog.ts:1315)
  │    └─ UNGATED! Visible to all production users regardless of isDevModeAllowed / developerMode
  └─ Deep link / Stack route (src/app/_layout.tsx:161 → src/app/monitor.tsx)

Route → Feature trace:
  src/app/monitor.tsx (thin adapter)
    └─ SqliteMonitorScreen (src/modules/monitor/screens/sqlite-monitor-screen.tsx)
         ├─ useExperiencePreferences() (@/modules/settings)
         ├─ useMonitor()               (hooks/use-monitor.ts)   ← called BEFORE access guard!
         │    └─ repositories/monitor.repository.ts             ← NO services/ layer!
         │         ├─ sqliteDatabase   (@/infrastructure/database/client)
         │         ├─ SQLite.openDatabaseSync(DATABASE_NAME, { useNewConnection: true })
         │         └─ collectQueryResultColumns() (utils/collect-query-result-columns.ts)
         └─ MonitorQueryResultGrid     (components/monitor-query-result-grid.tsx)
```

| Entry / Action | Current path and observed contract |
| --- | --- |
| Build & runtime dev-mode gate | [dev-mode.ts](../../src/utils/dev-mode.ts#L12-L17) returns `true` when `__DEV__` or `EXPO_PUBLIC_ENABLE_DEV_MODE === "true"` (`android:apk:release` and `android:aab:release` set `false`). `getDeveloperModeEnabled()` returns `false` when `!isDevModeAllowed()`. However, Global Search never checks either flag (`MON-F01`). |
| Route & access denial | [monitor.tsx](../../src/app/monitor.tsx) is a clean 5-line adapter. [sqlite-monitor-screen.tsx:50–61](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx#L50-L61) calls `useMonitor()` unconditionally **before** `if (!isDevModeAllowed || !developerMode)` (line 112), executing 85 synchronous SQLite queries before rendering `<PageErrorState message="SQLite Monitor is not available." onRetry={() => router.replace("/")} />`. |
| Table discovery (`Tables` & `Schema DDL` tabs) | `getAllTables()` ([monitor.repository.ts:37–75](../../src/modules/monitor/repositories/monitor.repository.ts#L37-L75)) queries `sqlite_master`, then loops synchronously over all 42 tables running `SELECT COUNT(*)` and `PRAGMA table_info(...)` (**85 sync statements**). Errors per table or top-level are swallowed to `[]` / `0`. |
| Table records modal (`Browse Records`) | `handleOpenTable(name)` sets `selectedTable` and `isRecordModalOpen = true`. `useMonitor`'s `useEffect` synchronously calls `getTableData(name, 50, 0)`. Closing the modal does **not** clear `selectedTable`, so reopening the same table triggers 0 queries and shows stale rows (`MON-F06`), and the hidden `<Modal>` keeps `<MonitorQueryResultGrid>` mounted (`MON-F07`). |
| SQL Console & presets | 6 presets in [sqlite-monitor-screen.tsx:32–39](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx#L32-L39). Preset #6 (`"PRAGMA page_count; PRAGMA page_size;"`) drops `PRAGMA page_size` (`MON-F02`). `executeRawQuery` classifies queries strictly by `upper.startsWith("SELECT" \| "PRAGMA" \| "EXPLAIN")`, routing CTEs/comments/`VALUES`/`RETURNING` to `runSync` while allowing mutating PRAGMAs on the read path (`MON-F02`). Every `runQuery` also re-runs `refreshTables()` (85 sync queries, `MON-F07`). |
| Database `VACUUM` | `vacuumDatabase()` ([monitor.repository.ts:177–211](../../src/modules/monitor/repositories/monitor.repository.ts#L177-L211)) checkpoints WAL on `sqliteDatabase`, opens a second native connection via `SQLite.openDatabaseSync(DATABASE_NAME, { useNewConnection: true })`, sets `busy_timeout = 5000`, and retries `VACUUM;` up to 5 times (300/600/900/1200ms backoff). Does **not** acquire `withDatabaseSnapshotLock()` or check `isDatabaseReplacing()` (`MON-F03`). |
| Public barrel exports | [index.ts](../../src/modules/monitor/index.ts) exports `SqliteMonitorScreen`, `useMonitor`, types, **and** all 4 raw repository functions (`getAllTables`, `getTableData`, `executeRawQuery`, `vacuumDatabase`). Zero external modules import those repository functions. |
| Offline, backup & DB replacement | Offline-first (zero network calls). `<DatabaseProvider>` remounts the tree on DB replacement (`databaseRevision` key), which re-runs `useMonitor` mount queries — except `vacuumDatabase()` has no snapshot lock against concurrent backup/restore/Quick Sync (`MON-F03`). |

**Architecture evaluation (`AGENTS.md` §§1–16):**
- **Good:** `src/app/monitor.tsx` is a thin adapter; zero Drizzle/SQLite imports inside screens/components/hooks; cross-module `useExperiencePreferences` is imported through `@/modules/settings` public barrel.
- **Violations / Hygiene gaps:**
  1. **Missing `services/` layer for mutating use cases (`AGENTS.md` §2 & §8):** `executeRawQuery` (arbitrary DML/DDL write) and `vacuumDatabase` (multi-step async DB maintenance with WAL checkpoint, separate connection, and retry policy) live directly in `repositories/monitor.repository.ts` and are re-exported raw from `src/modules/monitor/index.ts`.
  2. **Direct internal client import (`monitor.repository.ts:2`):** imports `DATABASE_NAME, sqliteDatabase` from `@/infrastructure/database/client` rather than `@/infrastructure/database` (consistent with some legacy repos, but lacks `withDatabaseSnapshotLock` / `isDatabaseReplacing` from `@/infrastructure/database`).
  3. **Production `console.error` calls:** `monitor.repository.ts:72, 106` and `use-monitor.ts:28, 39, 78` log unconditionally in production builds.
  4. **Dead code & styles:** `refreshTables` (`sqlite-monitor-screen.tsx:60`) is destructured and unused; `loading` from `useMonitor` is completely ignored; 48 lines of orphaned grid styles (`sqlite-monitor-screen.tsx:632–679`) remain after extracting `MonitorQueryResultGrid`.

---

## 3. Executed fixtures and host evidence

Appendix A executes the **actual** `monitor.repository.ts`, `collect-query-result-columns.ts`, `use-monitor.ts`, `monitor-query-result-grid.tsx`, `sqlite-monitor-screen.tsx`, and `SEARCH_CATALOG` against a real migrated SQLite database (**56 Drizzle migrations**, **42 tables**) seeded with an independent PHP ledger fixture (Cash opening PHP 1,000 = `100000`, Bank PHP 500 = `50000`, expense 100 = `-10000`, income 200 = `20000`, transfer 300 = `-30000`/`+30000`, fee 10 = `-1000`, refund 20 = `+2000` → expected Cash **`81000`**, Bank **`80000`**, combined **`161000`**), using an `expo-sqlite`-faithful bridge matching `node_modules/expo-sqlite/build/SQLiteDatabase.js` and `SQLiteStatement.js`. `globalThis.__DEV__ = false` was set to match release runtime behavior.

| Probe | Executed observation | Classification |
| --- | --- | --- |
| **A: Schema inventory, query count & read isolation** | 56 migrations → **42 tables**. `getAllTables()` executed **85 synchronous SQLite statements** (`1 + 2×42`). Longest tables: `transaction_schedule_occurrences` (**32 chars**), `credit_card_installment_plans` (29), `credit_card_statement_entries` (29), `transaction_schedule_postings` (29). Longest columns: `maintaining_balance_minor_units` (**31 chars**), `opening_balance_minor_units` (27), `original_amount_minor_units` (27). Read-only inspection preserved ledger balances field-for-field (`acc_cash: 81000`, `acc_bank: 80000`). | Executed observation (`MON-F07`, `MON-F08`) + ledger read pass |
| **B: `readSelectStatementColumnNames` on real `expo-sqlite` API** | `executeRawQuery("SELECT id, name, currency_code FROM accounts WHERE 1 = 0;")`: (1) unbound `prepareSync` threw `TypeError` (`unboundPrepareErrors: 1`) → `columns: []`; (2) even with bound `prepareSync` + real `SQLiteStatement.getColumnNamesSync()` API → still returned **`columns: []`** because `monitor.repository.ts:28` calls nonexistent `getColumnNames?.()`. | **Executed failure** (`MON-F04`) |
| **C: `executeRawQuery` classification, presets, PRAGMAs & raw DML** | Preset #6 `"PRAGMA page_count; PRAGMA page_size;"` returned only `columns: ["page_count"]` (`hasPageSize: false`). CTE `WITH ... SELECT`, `-- comment\nSELECT`, `VALUES (1, 'hello')`, and `INSERT ... RETURNING` all routed to `runSync`, discarding rows and returning **stale** `changes: 6, lastInsertRowId: 6` from prior inserts. `"PRAGMA foreign_keys = OFF;"` hit the read branch and flipped live `foreign_keys` from `1` → **`0`**. Raw `UPDATE accounts ...` shifted Cash balance from `81000` → **`-19000`** with 0 confirmation, 0 event, 0 sync queue. | **Executed failure** (`MON-F02`) |
| **D: `getTableData` quoting, pagination notice, 1k/5k scale & BLOBs** | `getTableData('accounts"; SELECT 1; --')` escaped the `"` quote and returned all `accounts` rows; valid table `odd"table` failed (`rows: [], totalCount: 0`). On `settings` (3 cols, 81 rows), `getTableData` returned 50 rows with truncation hint hidden (`columns.length <= 3`). Unbounded `SELECT * FROM transactions;` returned **1,006 rows × 16 cols** → **33,234 React element nodes** in `MonitorQueryResultGrid`, and **5,006 rows × 16 cols** → **80,096 cells** (**>165k nodes**) + **16.36ms** SQL alone on host. 64-byte `Uint8Array` BLOB serialized to **567-char** JSON string (`{"0":255,...}`). | **Executed failure** (`MON-F05`, `MON-F07`) |
| **E: Production Global Search leak & denied-mount query waste** | `SEARCH_CATALOG` contains `setting_sqlite_monitor` (`/monitor`) with 8 common keywords (`database`, `tables`, `logs`, `monitor`, etc.) and **0 dev-mode filtering** in `use-general-search.ts`. Rendering `SqliteMonitorScreen` with `isDevModeAllowed: false, developerMode: false` still executed **85 synchronous SQLite queries** before returning `<PageErrorState message="SQLite Monitor is not available." />`. | **Executed failure** (`MON-F01`) |
| **F: `useMonitor` redundant refresh, stale reopen, unstable ref & query plans** | Read-only `runQuery("SELECT id, name FROM accounts LIMIT 1;")` executed **86 synchronous queries** (`1 + 85`). Opening `accounts` (2 rows), inserting 1 account (DB now 3), closing modal without clearing `selectedTable`, and tapping `accounts` again executed **0 queries** and displayed **stale 2 rows**. `clearQueryError` returned a new function reference every render. `EXPLAIN QUERY PLAN` confirmed `SCAN transactions USING COVERING INDEX transactions_currency_code_index` for `COUNT(*)` and `SCAN transactions` for `LIMIT 50`. | **Executed failure** (`MON-F06`, `MON-F07`) |
| **G: `vacuumDatabase` retry & lock bypass** | Retried `SQLITE_BUSY` 3 times with `[300, 600]`ms backoff and closed `vacuumConnection` cleanly. Source confirmed **0 calls** to `withDatabaseSnapshotLock`, `isDatabaseReplacing`, or `isDevModeAllowed`. | **Executed failure / architectural risk** (`MON-F03`) |
| **H: UI tree, localization, privacy & touch-target inspection** | `JOURNAL MODE` displayed literal `"WAL"` while DB was `"memory"`. `useLocalization: false`, `usePrivacyMode: false`, `useFocusEffect: false`, `PageLoadingState: false`, `destructuresLoadingState: false`, `Keyboard.dismiss: false`. `closeBtn` is `32×32`, `hitSlop: null`, `accessibilityRole: null`. Tab buttons use `accessibilityRole: "button"`, `accessibilityState: null`. | **Executed failure** + source layout risk (`MON-F06`, `MON-F08`, `MON-F09`) |
| **Baseline regression suite & checks** | `node --test src/modules/monitor/__tests__/monitor.test.cjs` (**3/3 pass**, **0 production files imported** — `MON-V01`); `npm run validate:translations` (**pass**, `en/fil/es: 3779`); `npx tsc --noEmit` (**pass**, exit 0). | Executed pass (with `MON-V01` coverage gap) |

---

## 4. Findings and four-question pre-change investigation gates

Priority rubric: **P1** = production-build exposure, live database/ledger integrity risk, or concurrent backup/restore corruption risk; **P2** = broken diagnostic functionality, unbounded scaling/performance regression, stale UI state, layout/accessibility collision, or missing localization.

### MON-F01 · P1 [FIXED] · Production Global Search leaks `/monitor`, and denied-access mount still executes 85 synchronous SQLite queries before showing a misleading fallback

1. **Actual problem:** Probe E proves two linked defects affecting official Google Play release builds (`EXPO_PUBLIC_ENABLE_DEV_MODE=false`):
   - `SEARCH_CATALOG` unconditionally includes `setting_sqlite_monitor` (`route: "/monitor"`, keywords `"database"`, `"tables"`, `"logs"`, `"monitor"`, `"developer"`, `"sqlite"`, `"sql"`, `"diagnostics"`). Any regular user searching `"database"`, `"tables"`, or `"logs"` sees **SQLite Monitor** in Global Search and navigates to `/monitor`.
   - When `SqliteMonitorScreen` renders with `!isDevModeAllowed || !developerMode`, `useMonitor()` runs **before** the access guard, executing **85 synchronous SQLite queries** across all 42 tables on the JS thread before discarding the result and rendering `<PageErrorState message="SQLite Monitor is not available." onRetry={() => router.replace("/")} />` — whose hardcoded English title is `"Something went wrong"` and whose `"Retry"` button actually redirects to `"/"`.
   - Separately, `src/modules/monitor/index.ts` exports raw `executeRawQuery` / `vacuumDatabase` (and `getAllTables` / `getTableData`) with no `isDevModeAllowed()` runtime check.
2. **Cause & execution path:** [search-catalog.ts:1315–1332](../../src/modules/search/constants/search-catalog.ts#L1315-L1332) lacked a dev-mode flag and [use-general-search.ts:407–439](../../src/modules/search/hooks/use-general-search.ts#L407-L439) never filtered `SEARCH_CATALOG` by `useExperiencePreferences().developerMode` / `isDevModeAllowed`. [sqlite-monitor-screen.tsx:50–61](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx#L50-L61) invoked `useMonitor()` unconditionally prior to the `if (!isDevModeAllowed || !developerMode)` check at [lines 112–121](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx#L112-L121), and [monitor.repository.ts](../../src/modules/monitor/repositories/monitor.repository.ts) never enforced `isDevModeAllowed()`.
3. **Smallest reasonable fix:**
   - Add `requiresDevMode?: boolean` to `SearchCatalogItem` ([search.types.ts](../../src/modules/search/types/search.types.ts)), mark `setting_sqlite_monitor` with `requiresDevMode: true` ([search-catalog.ts](../../src/modules/search/constants/search-catalog.ts)), and filter `requiresDevMode` items in [use-general-search.ts](../../src/modules/search/hooks/use-general-search.ts) unless `useExperiencePreferences()` reports `isDevModeAllowed && developerMode` (fail-closed when omitted).
   - Split `SqliteMonitorScreen` ([sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx)) into a thin outer access-guard component rendering a localized `<PageEmptyState>` (with `settings.sqliteMonitorUnavailableTitle`, `settings.sqliteMonitorUnavailableMessage`, and `settings.sqliteMonitorReturnHome` across `en`/`fil`/`es`) and an inner `SqliteMonitorContent` component that mounts `useMonitor()` **only** when authorized (**0** SQLite queries on denied mount).
   - Enforce `isDevModeAllowed()` at the entry of `getAllTables`, `getTableData`, `executeRawQuery`, and `vacuumDatabase` in [monitor.repository.ts](../../src/modules/monitor/repositories/monitor.repository.ts) (fail-closed: reads return empty; `executeRawQuery` / `vacuumDatabase` throw).
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [search.types.ts](../../src/modules/search/types/search.types.ts), [search-catalog.ts](../../src/modules/search/constants/search-catalog.ts), [use-general-search.ts](../../src/modules/search/hooks/use-general-search.ts), [sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx), [monitor.repository.ts](../../src/modules/monitor/repositories/monitor.repository.ts), and `src/infrastructure/localization/translations/locales/{en,fil,es}/settings.ts`.
   - Added 4 durable regressions in [monitor-access-gate-f01.test.cjs](../../src/modules/monitor/__tests__/monitor-access-gate-f01.test.cjs): Global Search hides `setting_sqlite_monitor` across `"database"`, `"tables"`, `"logs"`, `"sqlite"`, `"monitor"`, `"developer"` unless `isDevModeAllowed && developerMode` are both `true`; fails closed when `useExperiencePreferences` is omitted; `SqliteMonitorScreen` executes **0** SQLite queries when denied and renders localized `PageEmptyState` across `en`/`fil`/`es` with working `router.replace("/")` action; `monitor.repository.ts` fails closed with **0** SQLite statements / `openDatabaseSync` calls when `isDevModeAllowed() === false` and works normally when allowed against real 56-migration SQLite.
   - Verified with `node --test --test-concurrency=1 --test-reporter=spec src/modules/monitor/__tests__/*.test.cjs src/modules/search/__tests__/*.test.cjs` (**45/45 passed**: 7 Monitor + 38 Search), `node --test src/modules/settings/__tests__/settings-error-and-localization.test.cjs` (**4/4 passed**), `npm run validate:translations` (**passed**, `en/fil/es: 3782`), and `npx tsc --noEmit` (**exit 0**). Release notes skipped per user instruction.
5. **Pending manual verification:**
   - **Pending (physical Android release build `EXPO_PUBLIC_ENABLE_DEV_MODE=false` + dev build):** (a) On a production release build, open Global Search and type `"database"`, `"tables"`, `"logs"`, and `"sqlite"` — confirm **SQLite Monitor** does not appear; (b) on a dev build with Developer Mode **OFF**, confirm Global Search hides **SQLite Monitor**, and if `/monitor` is opened via deep link (`finance-app://monitor`), confirm the localized unavailable state renders cleanly in English, Filipino, and Spanish with a working **Go to Dashboard** button and no `"Something went wrong"` / `"Retry"` copy; (c) enable Developer Mode (10-tap Settings title) and confirm **SQLite Monitor** appears in Global Search and opens normally.

**Shortest reproduction (pre-fix):** Set `isDevModeAllowed = false, developerMode = false` → search `"database"` in Global Search → `setting_sqlite_monitor` appears → open `/monitor` → 85 synchronous SQLite queries execute before `<PageErrorState>` renders `"Something went wrong"` / `"Retry"`.

---

### MON-F02 · P1 [FIXED] · `executeRawQuery` misclassifies CTEs/comments/`VALUES`/`RETURNING`, drops multi-statement presets, and permits silent live-connection PRAGMA & ledger mutation

1. **Actual problem:** Probe C reproduces four linked SQL execution failures against the live 56-migration database:
   - **Broken built-in preset:** Preset #6 (`"PRAGMA page_count; PRAGMA page_size;"`) called `sqliteDatabase.getAllSync(...)`, which prepared only the first statement and silently ignored `PRAGMA page_size;` (`hasPageSize: false`).
   - **Misclassified read/returning queries:** `WITH ... SELECT`, `-- comment\nSELECT`, `/* comment */ SELECT`, `VALUES (...)`, and `INSERT/UPDATE/DELETE ... RETURNING ...` all fell into the `else` (`runSync`) branch because classification checked only `upper.startsWith("SELECT" | "PRAGMA" | "EXPLAIN")`. All returned rows were discarded and replaced with **stale** `changes` / `lastInsertRowId` from the previous write on that connection (`changes: 6, lastInsertRowId: 6` on a read-only CTE).
   - **Live connection PRAGMA corruption:** `PRAGMA foreign_keys = OFF;` (or `PRAGMA journal_mode = DELETE;`) matched `upper.startsWith("PRAGMA")`, executed on the read path, and silently disabled foreign-key enforcement (`foreign_keys: 1 → 0`) on the app's singleton `sqliteDatabase` connection for the rest of the session.
   - **Unguarded ledger mutation & stale app state:** Any `UPDATE`/`DELETE`/`DROP` executed immediately with zero confirmation, zero `FINANCE_APP_TRANSACTION_MUTATED` emission, and zero cache invalidation (Probe C7 shifted Cash balance from `81000` to `-19000` with no warning or downstream screen/cache refresh).
2. **Cause & execution path:** [monitor.repository.ts:145–176](../../src/modules/monitor/repositories/monitor.repository.ts#L145-L176) used naive `startsWith` prefix checks without stripping leading SQL comments, checking statement count, detecting top-level `RETURNING` or `WITH` writes, blocking connection-mutating PRAGMAs, or enforcing a read-only write guard; [sqlite-monitor-screen.tsx:38](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx#L38) defined a 2-statement preset incompatible with single-statement `getAllSync`.
3. **Smallest reasonable fix:**
   - Added pure SQL lexical inspector [inspect-monitor-sql.ts](../../src/modules/monitor/utils/inspect-monitor-sql.ts) to strip comments/strings, reject multi-statement SQL, block connection-mutating PRAGMAs (`=` assignments, non-allowlisted `PRAGMA(...)`, `wal_checkpoint`/`optimize`/`shrink_memory`/`incremental_vacuum`) and transaction/attach control (`ATTACH`/`DETACH`/`BEGIN`/`COMMIT`/`ROLLBACK`/`SAVEPOINT`/`RELEASE`/`VACUUM`), and accurately classify `SELECT`/`VALUES`/`EXPLAIN`/read-only `PRAGMA`/`WITH ... SELECT` vs writes (including `WITH ... UPDATE/DELETE/INSERT` and top-level `RETURNING`).
   - Updated `executeRawQuery(rawSql, { allowWrites = false })` in [monitor.repository.ts](../../src/modules/monitor/repositories/monitor.repository.ts) to enforce read-only mode by default, execute row-returning statements (including `RETURNING`) via `getAllSync`, and return `isWrite`.
   - Added focused service [execute-monitor-query.service.ts](../../src/modules/monitor/services/execute-monitor-query.service.ts) (exported via [index.ts](../../src/modules/monitor/index.ts)) to invoke `invalidateExperiencePreferencesCache()` and emit `DeviceEventEmitter.emit("FINANCE_APP_TRANSACTION_MUTATED", { sourceId: "sqlite-monitor" })` after committed writes, and updated [use-monitor.ts](../../src/modules/monitor/hooks/use-monitor.ts) to call `executeMonitorQuery` and refresh tables only when `res.isWrite` is true.
   - Updated [sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx) with single-statement `"Database Info"` (`SELECT (SELECT page_count FROM pragma_page_count) AS page_count, (SELECT page_size FROM pragma_page_size) AS page_size, (SELECT journal_mode FROM pragma_journal_mode) AS journal_mode;`), a session `"Allow write queries"` `ThemedSwitch` (default `false`), and a destructive `<ConfirmModal>` before executing write statements.
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [inspect-monitor-sql.ts](../../src/modules/monitor/utils/inspect-monitor-sql.ts), [execute-monitor-query.service.ts](../../src/modules/monitor/services/execute-monitor-query.service.ts), [monitor.types.ts](../../src/modules/monitor/types/monitor.types.ts), [monitor.repository.ts](../../src/modules/monitor/repositories/monitor.repository.ts), [use-monitor.ts](../../src/modules/monitor/hooks/use-monitor.ts), [sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx), and [index.ts](../../src/modules/monitor/index.ts).
   - Added 4 durable migrated-SQLite regressions in [monitor-query-safety-f02.test.cjs](../../src/modules/monitor/__tests__/monitor-query-safety-f02.test.cjs): single-statement `"Database Info"` preset + CTEs (`WITH ... SELECT`), leading `--`/`/* */` comments, `VALUES`, `EXPLAIN QUERY PLAN`, and read-only PRAGMAs; blocking of 15 multi-statement/mutating-PRAGMA/transaction-control queries with 0 SQLite calls and `foreign_keys === 1` preserved; default read-only blocking of writes + `RETURNING` row preservation + post-write `invalidateExperiencePreferencesCache()` and `FINANCE_APP_TRANSACTION_MUTATED` emission; and `SqliteMonitorScreen` UI flow (read-only default, `Allow write queries` switch, `ConfirmModal` cancel/confirm).
   - Verified with `node --test --test-concurrency=1 --test-reporter=spec src/modules/monitor/__tests__/*.test.cjs src/modules/search/__tests__/*.test.cjs` (**49/49 passed**: 11 Monitor + 38 Search), `npm run validate:translations` (**passed**, `en/fil/es: 3782`), and `npx tsc --noEmit` (**exit 0**). Release notes skipped per user instruction.
5. **Pending manual verification:**
   - **Pending (physical Android dev build):** (a) Open SQLite Monitor → **SQL Console** and tap **Database Info** — confirm one row displays `page_count`, `page_size`, and `journal_mode`; (b) run `WITH cte AS (SELECT id, name FROM accounts) SELECT * FROM cte;` and confirm actual account rows appear; (c) run `PRAGMA foreign_keys = OFF;` and confirm it is blocked with an error dialog; (d) try an `UPDATE` with **Allow write queries** OFF (blocked), toggle it ON, verify the **Confirm Write Query** modal appears, test Cancel (no change) and Confirm (applies change and refreshes Dashboard/Accounts balances on return).

**Shortest reproduction (pre-fix):** Tap the `"Database Info"` preset → only `page_count` appeared (`page_size` silently lost). Run `"WITH cte AS (SELECT id FROM accounts) SELECT * FROM cte;"` → returned `{ changes: 6, lastInsertRowId: 6 }` instead of account rows. Run `"PRAGMA foreign_keys = OFF;"` → live DB foreign keys became `0`.

---

### MON-F03 · P1 [FIXED] · `vacuumDatabase()` bypasses `withDatabaseSnapshotLock` and `isDatabaseReplacing()`, risking concurrent Backup/Restore/Quick Sync contention

1. **Actual problem:** Probe G confirmed `vacuumDatabase()` executed `PRAGMA wal_checkpoint(TRUNCATE);` on the main connection and opened a second native connection to execute `VACUUM;` without acquiring `withDatabaseSnapshotLock()` or checking `isDatabaseReplacing()`. Because Google Drive Quick Sync (`quick-sync-processor.tsx`), Local Backup (`automatic-local-backup`), Restore (`replaceDatabaseFromSnapshot`), and Workspace Reset (`reset-app-data.service.ts`) all coordinate via `withDatabaseSnapshotLock()` / `isDatabaseReplacing()`, tapping `VACUUM DB` while a background backup, restore, or Quick Sync snapshot was in flight raced directly against `sqliteDatabase.serializeAsync()` / `backupDatabaseAsync()`. Additionally, `vacuumConnection.closeAsync()` in `finally` could mask the primary `VACUUM` outcome, `handleVacuum` / `useMonitor.vacuum` lacked mounted-ref and synchronous double-tap guards, and the `PageHeader` button was not disabled while `isVacuuming` was true.
2. **Cause & execution path:** [monitor.repository.ts:214–249](../../src/modules/monitor/repositories/monitor.repository.ts#L214-L249) never coordinated with `withDatabaseSnapshotLock` or `isDatabaseReplacing` from `@/infrastructure/database` and left `closeAsync()` unguarded in `finally`; [sqlite-monitor-screen.tsx:136–168](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx#L136-L168) and [use-monitor.ts:67–81](../../src/modules/monitor/hooks/use-monitor.ts#L67-L81) lacked mounted/re-entry refs; [page-header.tsx:7–12](../../src/components/page-header.tsx#L7-L12) lacked a `disabled` prop on `PageHeaderAction`.
3. **Smallest reasonable fix:**
   - Added focused service [vacuum-database.service.ts](../../src/modules/monitor/services/vacuum-database.service.ts) enforcing `isDevModeAllowed()`, rejecting immediately when `isDatabaseReplacing()` is true, and serializing `runVacuumDatabase()` inside `withDatabaseSnapshotLock(...)` (re-checking `isDatabaseReplacing()` after acquiring the lock). Exported it as `vacuumDatabase` and `vacuumMonitorDatabase` from [src/modules/monitor/index.ts](../../src/modules/monitor/index.ts).
   - Wrapped `vacuumConnection.closeAsync()` in `try/catch` inside [monitor.repository.ts](../../src/modules/monitor/repositories/monitor.repository.ts) so cleanup errors never mask the primary `VACUUM` outcome.
   - Added `isMountedRef` and synchronous `isVacuumingRef` double-tap guards in [use-monitor.ts](../../src/modules/monitor/hooks/use-monitor.ts) (gating `console.error` behind `__DEV__`) and [sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx).
   - Added optional `disabled?: boolean` (with `accessibilityState={{ disabled }}` and disabled styling) to `PageHeaderAction` in [page-header.tsx](../../src/components/page-header.tsx) and passed `disabled: isVacuuming` from `SqliteMonitorScreen`.
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [vacuum-database.service.ts](../../src/modules/monitor/services/vacuum-database.service.ts), [monitor.repository.ts](../../src/modules/monitor/repositories/monitor.repository.ts), [use-monitor.ts](../../src/modules/monitor/hooks/use-monitor.ts), [sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx), [index.ts](../../src/modules/monitor/index.ts), and [page-header.tsx](../../src/components/page-header.tsx).
   - Added 4 durable regressions in [monitor-vacuum-lock-f03.test.cjs](../../src/modules/monitor/__tests__/monitor-vacuum-lock-f03.test.cjs) exercising the real `snapshot.ts` lock queue & replacement state: serialization behind an active `withDatabaseSnapshotLock` holder (0 checkpoint/`openDatabaseSync` calls until lock release); clean abort with 0 SQLite calls when `isDatabaseReplacing()` is true (both immediately and while queued); retryable `SQLITE_BUSY` backoff + resilient `closeAsync()` cleanup that never masks primary success or error; and `SqliteMonitorScreen` `PageHeader` `disabled` state, rapid double-tap deduplication, and 0 post-unmount state writes.
   - Verified with `node --test --test-concurrency=1 --test-reporter=spec src/modules/monitor/__tests__/*.test.cjs src/infrastructure/database/__tests__/*.test.cjs` (**45/45 passed**: 15 Monitor + 30 Database snapshot/replacement tests) and `npx tsc --noEmit` (**exit 0**). Release notes skipped per user instruction.
5. **Pending manual verification:**
   - **Pending (physical Android dev build):** (a) Open SQLite Monitor and tap **⚡ VACUUM DB** — confirm the button shows **⚡ VACUUMING...** in a disabled state, ignores rapid double-taps, completes cleanly, and refreshes table counts; (b) trigger a background Quick Sync or Local Backup immediately before tapping **⚡ VACUUM DB** — confirm VACUUM queues cleanly behind the snapshot without `SQLITE_BUSY` corruption or crash; (c) navigate away while VACUUM is running (if slow on a large DB) — confirm no unhandled unmount warning or crash occurs.

**Shortest reproduction (pre-fix):** Hold `withDatabaseSnapshotLock` (simulating active Backup/Quick Sync/Restore) and invoke `vacuumDatabase()` → checkpoint and `VACUUM` executed immediately without waiting for the snapshot lock.

---

### MON-F04 · P2 [FIXED] · `readSelectStatementColumnNames` fails on real Expo SDK 57 `expo-sqlite` (unbound `prepareSync` + wrong method name `getColumnNames`), breaking 0-row SELECT headers

1. **Actual problem:** Probe B proved that when any `SELECT` query returned 0 rows (e.g. `SELECT id, name, currency_code FROM accounts WHERE 1 = 0;`), `executeRawQuery` returned `columns: []` instead of `["id", "name", "currency_code"]`, causing `MonitorQueryResultGrid` to display `"Query completed with 0 columns returned."` instead of the column header row + `"No rows returned."`. Two independent bugs caused this on real `expo-sqlite` `~57.0.3`:
   - Extracting `const prepareSync = sqliteDatabase.prepareSync` and calling `prepareSync(sql)` detached `this`, throwing `TypeError` on `this.nativeDatabase.prepareSync(...)` ([SQLiteDatabase.js:221–225](../../node_modules/expo-sqlite/build/SQLiteDatabase.js#L221-L225)).
   - Calling `statement.getColumnNames?.()` used a method name that does not exist on Expo SDK 57 `SQLiteStatement` — the real sync API is **`statement.getColumnNamesSync()`** ([SQLiteStatement.js:64–66](../../node_modules/expo-sqlite/build/SQLiteStatement.js#L64-L66)).
2. **Cause & execution path:** [monitor.repository.ts:14–38](../../src/modules/monitor/repositories/monitor.repository.ts#L14-L38) detached `prepareSync`, invoked `getColumnNames`, and silently swallowed the resulting `TypeError` in `catch { return []; }`.
3. **Smallest reasonable fix:** Call `sqliteDatabase.prepareSync(sql)` directly on `sqliteDatabase` (preserving `this`) and invoke the typed Expo SDK 57 `statement.getColumnNamesSync()`, always calling `statement.finalizeSync?.()` in `finally`.
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [monitor.repository.ts](../../src/modules/monitor/repositories/monitor.repository.ts#L14-L29) (net `-9` lines, removing the unsafe cast).
   - Added 3 durable regressions in [monitor-empty-columns-f04.test.cjs](../../src/modules/monitor/__tests__/monitor-empty-columns-f04.test.cjs) using a class-based Expo SDK 57 `SQLiteDatabase`/`SQLiteStatement` bridge (enforcing bound `this` on `prepareSync` and exposing only `getColumnNamesSync()`): 0-row `SELECT` preserves `["id", "name", "currency_code"]`, finalizes the statement, and renders headers + `"No rows returned."` in `MonitorQueryResultGrid`; 0-row `WITH` CTE and 0-row `UPDATE ... RETURNING` preserve column names and finalize cleanly; and throwing inside `getColumnNamesSync()` still finalizes the prepared statement and degrades cleanly to `[]`.
   - Verified with `node --test --test-concurrency=1 --test-reporter=spec src/modules/monitor/__tests__/*.test.cjs` (**18/18 passed**) and `npx tsc --noEmit` (**exit 0**). Release notes skipped per user instruction.
5. **Pending manual verification:**
   - **Pending (physical Android dev build):** Open SQLite Monitor → **SQL Console**, run `SELECT id, name, currency_code FROM accounts WHERE 1 = 0;`, and confirm the result grid displays the `id`, `name`, and `currency_code` column headers with `"No rows returned."` (instead of `"Query completed with 0 columns returned."`).

**Shortest reproduction (pre-fix):** Run `SELECT id, name, currency_code FROM accounts WHERE 1 = 0;` in SQL Console → `columns` was `[]` and grid displayed `"Query completed with 0 columns returned."`.

---

### MON-F05 · P2 [FIXED] · Unescaped identifier quoting in `getTableData`/`getAllTables`, unpaginated 50-row browse cap with hidden truncation notice, unbounded Console results, and raw `Uint8Array` BLOB serialization

1. **Actual problem:** Probe D confirmed four data-access and grid defects:
   - **Identifier quoting & parameter interpolation:** `getTableData` and `getAllTables` interpolated `"${tableName}"` without escaping embedded `"` (`""`) or validating against `sqlite_master`, and interpolated `LIMIT ${limit} OFFSET ${offset}` raw. Probe D proved `getTableData('accounts"; SELECT 1; --')` returned `accounts` rows while a valid table named `odd"table` failed (`rows: [], totalCount: 0`).
   - **No pagination & hidden truncation warning:** Record Modal hardcoded `limit = 50, offset = 0` with no Previous/Next controls and hid `"Showing up to 50 rows..."` when `tableData.columns.length <= 3` (silently omitting 31 of 81 rows in `settings`).
   - **Unbounded SQL Console & non-virtualized grid:** `executeRawQuery` returned all rows unbounded and `MonitorQueryResultGrid` rendered every row eagerly via `rows.map(...)` (33,234 React nodes at 1k rows; 80,096 cells / >165k nodes at 5k rows).
   - **BLOB formatting blowup:** `formatCellValue` ran `JSON.stringify()` on `Uint8Array` BLOBs, expanding 64 bytes into a 567-char JSON string.
2. **Cause & execution path:** Unescaped template interpolation and missing row cap in [monitor.repository.ts](../../src/modules/monitor/repositories/monitor.repository.ts); fixed `offset = 0` in [use-monitor.ts](../../src/modules/monitor/hooks/use-monitor.ts); `columns.length > 3` guard on the 50-row hint in [sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx); eager `ScrollView` + `rows.map` and `JSON.stringify` in [monitor-query-result-grid.tsx](../../src/modules/monitor/components/monitor-query-result-grid.tsx).
3. **Smallest reasonable fix:**
   - Added `quoteSqliteIdentifier`, `tableExistsInMaster`, integer `limit`/`offset` clamping (`1..200`, `>= 0`), and `MAX_CONSOLE_RESULT_ROWS = 200` capping (`truncated`, `totalRowCount`) in [monitor.repository.ts](../../src/modules/monitor/repositories/monitor.repository.ts) and [monitor.types.ts](../../src/modules/monitor/types/monitor.types.ts).
   - Updated [monitor-query-result-grid.tsx](../../src/modules/monitor/components/monitor-query-result-grid.tsx) to format `Uint8Array`/`ArrayBuffer`/`ArrayBufferView` as `<BLOB N bytes>` (and cap cell text at 500 chars) and virtualize non-empty rows with `FlatList` + `React.memo` `MonitorGridRow`.
   - Added `tablePage` / `tablePageSize` / `goToTablePage` pagination state in [use-monitor.ts](../../src/modules/monitor/hooks/use-monitor.ts), unconditional row-range display + accessible Previous/Next pagination controls in Record Modal, and a truncation banner in SQL Console ([sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx)).
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [monitor.types.ts](../../src/modules/monitor/types/monitor.types.ts), [monitor.repository.ts](../../src/modules/monitor/repositories/monitor.repository.ts), [monitor-query-result-grid.tsx](../../src/modules/monitor/components/monitor-query-result-grid.tsx), [use-monitor.ts](../../src/modules/monitor/hooks/use-monitor.ts), and [sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx).
   - Added 3 durable migrated-SQLite regressions in [monitor-pagination-bounds-f05.test.cjs](../../src/modules/monitor/__tests__/monitor-pagination-bounds-f05.test.cjs): `getTableData('accounts"; SELECT 1; --')` returns empty (0 account leakage), `odd"table` and `odd'table` succeed in `getAllTables`/`getTableData`, `NaN`/negative `limit`/`offset` clamp cleanly; Table Browser paginates 81 3-column `settings` rows (`Showing 1–50 of 81 rows.` / `Page 1 of 2` → Next → `Showing 51–81 of 81 rows.` / `Page 2 of 2`); SQL Console caps 350 rows to 200 with `truncated: true, totalRowCount: 350`, renders virtualized `FlatList`, and formats `Uint8Array(64)` as `<BLOB 64 bytes>` and 2,000-char strings to 500 chars + `…`.
   - Verified with `node --test --test-concurrency=1 --test-reporter=spec src/modules/monitor/__tests__/*.test.cjs` (**21/21 passed**) and `npx tsc --noEmit` (**exit 0**). Release notes skipped per user instruction.
5. **Pending manual verification:**
   - **Pending (physical Android dev build):** (a) Open a table with > 50 rows (including a 3-column table like `settings` or `transactions`) — confirm `"Showing 1–50 of N rows."` appears and **Next → / ← Previous** smoothly browse subsequent pages; (b) in **SQL Console**, run `SELECT * FROM transactions;` on a 250+ row DB — confirm the `"Showing first 200 of N rows"` banner appears and vertical/horizontal scrolling inside the virtualized grid stays smooth; (c) inspect a row with long notes or BLOB data and confirm compact `<BLOB N bytes>` / 500-char cell rendering.

**Shortest reproduction (pre-fix):** Seed 81 `settings` rows → open `settings` in Monitor → only 50 rows rendered with zero truncation hint or Next button. Run `SELECT * FROM transactions;` on a 5k-row DB → 80,096 cells mounted eagerly in one commit.

---

### MON-F06 · P2 [FIXED] · Stale table data on modal reopen, hardcoded `"WAL"` journal mode, missing focus/manual refresh, and silently swallowed load errors

1. **Actual problem:** Probes F and H reproduced four state-accuracy defects:
   - **Hardcoded `"WAL"` metric:** `JOURNAL MODE` displayed literal `"WAL"` instead of querying `PRAGMA journal_mode;` (showing `"WAL"` even when the database's actual journal mode was `"memory"`).
   - **Stale reopened table:** Closing the Record Modal only called `setIsRecordModalOpen(false)` without clearing `selectedTable`, so reopening the same table after mutations ran **0 queries** and rendered stale rows.
   - **No refresh path:** `useMonitor` ran `refreshTables()` once on mount only — no `useFocusEffect`, no `FINANCE_APP_TRANSACTION_MUTATED` listener, no pull-to-refresh, and unused `refreshTables`.
   - **Swallowed read errors:** `getAllTables` and `getTableData` caught SQLite errors, logged `console.error` in production, and returned empty data indistinguishable from an empty database.
2. **Cause & execution path:** Literal `"WAL"` in [sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx); persistent `selectedTable` across modal close/open; mount-only `useEffect` in [use-monitor.ts](../../src/modules/monitor/hooks/use-monitor.ts); catch-and-return-empty blocks in [monitor.repository.ts](../../src/modules/monitor/repositories/monitor.repository.ts).
3. **Smallest reasonable fix:**
   - Added `getDatabaseJournalMode()` (`PRAGMA journal_mode;`), gated `console.error` behind `__DEV__`, and rethrew genuine SQLite read errors from `getAllTables()` and `getTableData()` in [monitor.repository.ts](../../src/modules/monitor/repositories/monitor.repository.ts).
   - Updated [use-monitor.ts](../../src/modules/monitor/hooks/use-monitor.ts) to expose `journalMode`, `tablesError`, `tableDataError`, and `reloadSelectedTable`; increment `tableReloadNonce` on `setSelectedTable`; and replace mount-only `useEffect` with `useFocusEffect` (single focus load, no duplicate mount+focus per `§19.5`) + `FINANCE_APP_TRANSACTION_MUTATED` listener ignoring self-echo (`sourceId: "sqlite-monitor"`).
   - Updated [sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx) to render live `{journalMode}`, wire `refreshTables` to `PageHeader` `secondaryActions` (`↻ Refresh`) and `PageContainer` `onRefresh`, clear `selectedTable` via `handleCloseRecordModal`, and display inline error + Retry banners for `tablesError` and `tableDataError`.
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [monitor.repository.ts](../../src/modules/monitor/repositories/monitor.repository.ts), [use-monitor.ts](../../src/modules/monitor/hooks/use-monitor.ts), and [sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx).
   - Added 3 durable migrated-SQLite regressions in [monitor-state-errors-f06.test.cjs](../../src/modules/monitor/__tests__/monitor-state-errors-f06.test.cjs): live `JOURNAL MODE` renders `"MEMORY"` (not hardcoded `"WAL"`) and reopening `"accounts"` after inserting a 3rd row reloads fresh 3 records; `PageHeader` `↻ Refresh`, `PageContainer` `onRefresh`, and external `FINANCE_APP_TRANSACTION_MUTATED` refresh table counts while self-echo (`sourceId: "sqlite-monitor"`) is ignored; SQLite read errors in `getAllTables()` and `getTableData()` surface inline error cards with working Retry buttons and 0 `console.error` calls when `__DEV__ === false`.
   - Verified with `node --test --test-concurrency=1 --test-reporter=spec src/modules/monitor/__tests__/*.test.cjs` (**24/24 passed**) and `npx tsc --noEmit` (**exit 0**). Release notes skipped per user instruction.
5. **Pending manual verification:**
   - **Pending (physical Android dev build):** (a) Open SQLite Monitor and confirm **JOURNAL MODE** reflects live `WAL` and **↻ Refresh** + pull-to-refresh update counts cleanly; (b) open `accounts`, close the modal, add a new account via Quick Entry or Accounts screen, return to Monitor, and reopen `accounts` — confirm the new row appears immediately without restarting Monitor.

**Shortest reproduction (pre-fix):** Open `accounts` (2 rows) → close modal → insert 1 account → tap `accounts` again → 0 SQL queries ran and modal showed stale 2 rows.

---

### MON-F07 · P2 [FIXED] · Runtime 60–120fps violations: 85 sync queries on mount and every read-only `runQuery`, unused loading skeleton, hidden modal subtree retention, and un-memoized rows

1. **Actual problem:** Probes A, D, F, and H documented five violations of `AGENTS.md` §19:
   - **Frame-1 synchronous mount storm (`§19.7`):** `useMonitor` executed **85 synchronous SQLite queries** (`1 + 2×42` tables) directly on frame 1 without `scheduleAfterPaint` deferral/cancellation and without rendering `PageLoadingState`.
   - **Redundant 85-query storm on read-only queries (`§19.5`):** Running a read-only `SELECT` via `useMonitor.runQuery` executed **86 synchronous SQLite queries** (`1 + 85`) — resolved in `MON-F02` by refreshing tables only when `res.isWrite` is true.
   - **Hidden modal subtree retention & synchronous modal load (`§19.3`):** Closing the Record Modal left `<Modal visible={isRecordModalOpen}>` mounted and `loadTableData` ran synchronously during the modal slide transition.
   - **Unstable callback & un-memoized rows (`§19.6`):** `clearQueryError: () => setQueryError(null)` recreated its reference on every render, and all 42 `tableCard` / `schemaCard` items rendered via inline `.map()` with inline `onPress` closures.
   - **Dead style bloat:** 48 lines of unused grid styles (`emptyQueryText`, `tableGrid`, `gridHeaderRow`, etc.) remained in `sqlite-monitor-screen.tsx`.
2. **Cause & execution path:** Synchronous `refreshTables()` / `loadTableData()` calls and un-memoized `clearQueryError` in [use-monitor.ts](../../src/modules/monitor/hooks/use-monitor.ts); missing `PageLoadingState`, unguarded `<Modal>` elements, un-memoized cards, and dead styles in [sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx).
3. **Smallest reasonable fix:**
   - Deferred `refreshTables()` and `loadTableData()` via `scheduleAfterPaint` with cancel handles cleaned up on re-trigger/blur/close/unmount and monotonic `requestIdRef` guards, exposed `tableDataLoading` (set synchronously on `setSelectedTable` for zero blank-frame flash), and wrapped `clearQueryError` in `useCallback` ([use-monitor.ts](../../src/modules/monitor/hooks/use-monitor.ts)).
   - Rendered `PageLoadingState` while initial tables or modal records are pending; extracted `MonitorTableRecordsModal` behind an outer `if (!props.visible) return null;` guard and gated the Vacuum modal behind `{isVacuuming ? <Modal ... /> : null}`; extracted `React.memo`-wrapped `MonitorTableCard` and `MonitorSchemaCard` with `useCallback`-stabilized `handleOpenTable` and `useMemo`-memoized `totalRecords`; and removed unused `ScrollView` import and 48 lines of dead grid styles ([sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx)).
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [use-monitor.ts](../../src/modules/monitor/hooks/use-monitor.ts) and [sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx).
   - Added 3 durable regressions in [monitor-performance-f07.test.cjs](../../src/modules/monitor/__tests__/monitor-performance-f07.test.cjs): frame-1 mount executes **0** synchronous SQLite queries, renders `PageLoadingState`, mounts **0** hidden `<Modal>` subtrees (`0` `useSafeAreaInsets` calls), and cancels cleanly on unmount before paint (**0** SQLite queries); opening a table modal defers record reads with frame-1 `PageLoadingState` and cancels on early close (**0** SQLite queries), while read-only `runQuery` executes **1** SQLite query (not 86); and `clearQueryError` preserves referential identity across re-renders.
   - Verified with `node --test --test-concurrency=1 --test-reporter=spec src/modules/monitor/__tests__/*.test.cjs` (**27/27 passed**) and `npx tsc --noEmit` (**exit 0**). Release notes skipped per user instruction.
5. **Pending manual verification:**
   - **Pending (physical Android dev build + React Native DevTools Profiler / Highlight Updates):** (a) Navigate to SQLite Monitor on a 1k–5k+ row DB and confirm the header and native-driven `PageLoadingState` skeleton appear immediately without navigation-transition stutter; (b) tap a table card and confirm the Record Modal slides smoothly with its skeleton before records populate; (c) switch tabs / edit SQL input with Highlight Updates enabled and confirm unchanged `MonitorTableCard` / `MonitorSchemaCard` items do not flash unnecessarily.

**Shortest reproduction (pre-fix):** Mount Monitor → 85 sync queries ran immediately on frame 1 with no skeleton and 2 hidden `<Modal>` subtrees mounted. Run `SELECT id FROM accounts LIMIT 1;` → 86 sync queries executed.

---

### MON-F08 · P2 [FIXED] · Unified text layout, containment, reflow, touch-target, and accessibility defects across cards, schema grid, tabs, and modals

1. **Actual problem:** Source inspection and Probe H confirmed multiple `AUDIT_CHECKLIST.md` layout and `AGENTS.md` §19.8 violations across real schema identifiers (up to 32-char table names and 31-char column names):
   - **Table & Schema card header collision/overflow:** `tableNameText` and `schemaTableName` lacked `flex: 1, flexShrink: 1, minWidth: 0`, and headers lacked `gap` and `flexWrap`. Real 32-char `transaction_schedule_occurrences` pushed row/column badges outside card bounds at 320–360dp / 130–200% font scale.
   - **Record Modal header collision & undersized close button:** `modalHeader` lacked `flex: 1, minWidth: 0` on the title wrapper and `gap`; `closeBtn` was **32×32px** with **no `hitSlop`**, **no `accessibilityRole="button"`**, and **no `Keyboard.dismiss()`**. Fixed `maxBodyHeight: 420` risked crowding short landscape viewports.
   - **Schema DDL 4-column table cramming:** `colDetailsTable` packed 4 flex columns (`2:2:1:1`) with zero `gap` and no horizontal scroll inside ~236dp at 320dp width (~78dp for 31-char `maintaining_balance_minor_units`, ~39dp for `"NOT NULL"`), and `ddlCodeText` was not `selectable`.
   - **Tab bar, presets, Console & Vacuum modal ergonomics/a11y:** `tabItem` lacked `minHeight: 44`, `accessibilityRole="tab"`, and `accessibilityState={{ selected }}`; `presetPill` (~28px) fell below 44px; `sqlInput` lacked `accessibilityLabel`; `HorizontalScrollView` arrows overlapped cell text in `MonitorQueryResultGrid`; and `vacuumCard` lacked `ScrollView`/`maxHeight` and modal ARIA attributes.
2. **Cause & execution path:** Missing flex/wrap/minWidth/scroll containment, 44×44 touch target sizing/hitSlop, `Keyboard.dismiss()`, `showArrows={false}`, and ARIA roles/states in [sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx) and [monitor-query-result-grid.tsx](../../src/modules/monitor/components/monitor-query-result-grid.tsx).
3. **Smallest reasonable fix:**
   - Added `adjustsFontSizeToFit minimumFontScale={0.75} numberOfLines={1}` to summary metric values; added `flex: 1, flexShrink: 1, minWidth: 0` + `gap` + `flexWrap: "wrap"` on table/schema/modal headers; wrapped `colDetailsTable` in horizontal scroll (`showArrows={false}`) with explicit column widths (`220`/`110`/`76`/`76`) and made column names + `ddlCodeText` `selectable`.
   - Upgraded `tabBar`/`tabItem` (`accessibilityRole="tablist"` / `"tab"`, `accessibilityState={{ selected }}`, `flexWrap: "wrap"`, `minHeight: 44`, `minWidth: 96`), `presetPill` (`minHeight: 44`), `writeToggleRow` (`flexShrink: 1, maxWidth: "100%"` so long `fil`/`es` labels wrap cleanly), and `closeBtn` (`44×44`, `hitSlop: 12`, `accessibilityRole="button"`); added `accessibilityLabel` on `sqlInput`; wired `Keyboard.dismiss()` on modal open/close and query/preset runs; set `showArrows={false}` on `MonitorQueryResultGrid`; wrapped Record Modal grid in a shrinkable `modalGridContainer` (`flexShrink: 1, minHeight: 0`) with compact landscape height cap (`height < 500 ? Math.max(100, Math.floor(height * 0.3)) : Math.min(420, Math.max(160, Math.floor(height * 0.45)))`) + `paginationBar` `flexShrink: 0` so pagination stays visible on 360dp landscape screens; and wrapped `vacuumCard` in a `maxHeight: "90%"` `ScrollView` with `accessibilityRole="alert"`, `accessibilityLiveRegion="polite"`, and `accessibilityViewIsModal`.
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx) and [monitor-query-result-grid.tsx](../../src/modules/monitor/components/monitor-query-result-grid.tsx).
   - Added 3 durable regressions in [monitor-layout-a11y-f08.test.cjs](../../src/modules/monitor/__tests__/monitor-layout-a11y-f08.test.cjs): metric value font-fitting, `tablist`/`tab`/`selected` + `flexWrap` + `minHeight >= 44`, shrinkable 32-char `transaction_schedule_occurrences` headers, horizontal-scrolling Schema DDL table + selectable `CREATE TABLE` SQL; SQL Console `>= 44px` presets, `sqlInput` `accessibilityLabel`, `Keyboard.dismiss()`, and `MonitorQueryResultGrid` `showArrows={false}`; Record Modal `accessibilityViewIsModal`, `>= 44×44` close button + `hitSlop: 12` + `button` role + `Keyboard.dismiss()` on 640×360 landscape viewport, and Vacuum Modal `ScrollView` + `alert` / `polite` / `accessibilityViewIsModal`.
   - Verified with `node --test --test-concurrency=1 --test-reporter=spec src/modules/monitor/__tests__/*.test.cjs` (**30/30 passed**) and `npx tsc --noEmit` (**exit 0**). Release notes skipped per user instruction.
5. **Pending manual verification:**
   - **Pending (physical Android dev build — §6 native layout/a11y matrix):** (a) Inspect Tables, SQL Console, Schema DDL (`transaction_schedule_occurrences` + `maintaining_balance_minor_units`), Record Modal, and Vacuum Modal at 320–390dp portrait, landscape, and 150–200% system font scale to verify zero text collision, clipping, or off-screen badges/buttons; (b) with keyboard open in SQL Console, tap Run Query / a preset / Close in Record Modal and confirm the keyboard dismisses cleanly on the first tap; (c) verify TalkBack announces tab selected state, SQL input label, Close button, and Vacuum live alert.

**Shortest reproduction (pre-fix):** Open Monitor on a 320dp portrait viewport (or 150–200% font scale) → scroll to `transaction_schedule_occurrences` in Tables and Schema DDL → table name pushed badge/count right, and `maintaining_balance_minor_units` + `NOT NULL` crushed inside 78dp/39dp schema columns; Record Modal `closeBtn` was `32×32` with no `hitSlop` or `Keyboard.dismiss()`.

---

### MON-F09 · P2 [FIXED] · Zero localization inside `src/modules/monitor/` (`en` / `fil` / `es`) and unaddressed Stealth/Privacy Mode behavior

1. **Actual problem:** Probe H confirmed **zero `useLocalization()` calls** inside Monitor's main content (`SqliteMonitorContent`, `MonitorTableCard`, `MonitorSchemaCard`, `MonitorTableRecordsModalContent`, `MonitorQueryResultGrid`, and `useMonitor`), leaving ~68 user-visible UI labels, tabs, presets, accessibility labels, pagination controls, modals, and fallback error messages hardcoded in English when the app is set to Filipino (`fil`) or Spanish (`es`). Additionally, Monitor never read `usePrivacyMode()`, exposing raw unmasked monetary minor units and notes while Stealth / Privacy Mode is active (`Q-MON04`).
2. **Cause & execution path:** [sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx), [monitor-query-result-grid.tsx](../../src/modules/monitor/components/monitor-query-result-grid.tsx), and [use-monitor.ts](../../src/modules/monitor/hooks/use-monitor.ts) hardcoded raw English literals instead of reading `useLocalization()` from `@/infrastructure/localization`, and `SqliteMonitorContent` did not read `usePrivacyMode()` from `@/modules/settings`.
3. **Smallest reasonable fix:**
   - Added dedicated `monitor` translation catalogs in [en/monitor.ts](../../src/infrastructure/localization/translations/locales/en/monitor.ts), [fil/monitor.ts](../../src/infrastructure/localization/translations/locales/fil/monitor.ts), and [es/monitor.ts](../../src/infrastructure/localization/translations/locales/es/monitor.ts) (68 keys each with matching interpolation placeholders) and registered `monitor` in each locale's `index.ts` (`en`, `fil`, `es`).
   - Wired `useLocalization()` into [sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx), [monitor-query-result-grid.tsx](../../src/modules/monitor/components/monitor-query-result-grid.tsx), and [use-monitor.ts](../../src/modules/monitor/hooks/use-monitor.ts) (using a `tRef` in `useMonitor` to preserve stable callback identities, and passing `t` to memoized `MonitorTableCard` / `MonitorSchemaCard`), while intentionally keeping SQL keywords (`PK`, `NOT NULL`, `BLOB`, `NULL`), table/column identifiers, and preset SQL statements untranslated (`Q-MON05` Option A).
   - Wired `usePrivacyMode()` (from `@/modules/settings`) into `SqliteMonitorContent` to render a non-blocking localized Stealth / Privacy Mode warning banner (`accessibilityRole="alert"`) whenever `isPrivate` is true, keeping raw database values inspectable for developer debugging (`Q-MON04` Option A).
4. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [en/monitor.ts](../../src/infrastructure/localization/translations/locales/en/monitor.ts), [fil/monitor.ts](../../src/infrastructure/localization/translations/locales/fil/monitor.ts), [es/monitor.ts](../../src/infrastructure/localization/translations/locales/es/monitor.ts), `locales/{en,fil,es}/index.ts`, [sqlite-monitor-screen.tsx](../../src/modules/monitor/screens/sqlite-monitor-screen.tsx), [monitor-query-result-grid.tsx](../../src/modules/monitor/components/monitor-query-result-grid.tsx), and [use-monitor.ts](../../src/modules/monitor/hooks/use-monitor.ts).
   - Added 3 durable regressions in [monitor-localization-privacy-f09.test.cjs](../../src/modules/monitor/__tests__/monitor-localization-privacy-f09.test.cjs) (catalog key/placeholder parity across `en`/`fil`/`es`, full `fil`/`es` screen/modal/console/schema/grid rendering with zero leftover English chrome literals, and Privacy Mode banner toggle + localized `useMonitor` fallback read error), and updated `f02`–`f08` test harnesses to resolve real English catalog translations via `i18n-js`.
   - Verified with `node --test --test-concurrency=1 --test-reporter=spec src/modules/monitor/__tests__/*.test.cjs` (**33/33 passed**), `node --test --test-concurrency=1 --test-reporter=spec src/infrastructure/localization/__tests__/*.test.cjs` (**24/24 passed**), `npm run validate:translations` (**en: 3850, fil: 3850, es: 3850**), and `npx tsc --noEmit` (**exit 0**). Release notes skipped per user instruction.
5. **Pending manual verification:**
   - **Pending (physical Android dev build):** (a) Switch app language to Filipino (`fil`) and Spanish (`es`), open SQLite Monitor, and spot-check header actions, metrics, tabs, presets, Record Modal pagination, Schema DDL, and Vacuum/Confirm/Error modals for natural wrapping and zero clipped/mixed-language labels at 100% and 150–200% font scale; (b) toggle Privacy / Stealth Mode on and off and confirm the non-blocking warning banner appears/disappears immediately in all three locales.

**Shortest reproduction (pre-fix):** Switch app language to Filipino or Spanish → open SQLite Monitor → top AppShell header was translated, while every card, tab, button, modal, and error inside the screen remained English, and enabling Stealth Mode showed no privacy warning.

---

### MON-V01 · Verification Gap [FIXED] · Existing `monitor.test.cjs` never imports or exercises any production Monitor file

1. **Actual problem:** [src/modules/monitor/__tests__/monitor.test.cjs](../../src/modules/monitor/__tests__/monitor.test.cjs) (3 tests, 74 lines) ran three inline SQL strings directly against `node:sqlite` without importing a single file from `src/modules/monitor/`. Consequently, broken Expo SDK 57 API usage (`getColumnNames`), the broken `Database Info` preset, unescaped table quoting, 85-query redundant refreshes, and the production Global Search leak all passed CI silently. Additionally, `collectQueryResultColumns` lacked a dedicated sparse-row unit test and `src/modules/search/__tests__/search.test.cjs` lacked a direct dev-mode gating assertion for `setting_sqlite_monitor`.
2. **Smallest reasonable fix:** Upgraded [monitor.test.cjs](../../src/modules/monitor/__tests__/monitor.test.cjs) to retain its schema discovery, column metadata, and SELECT assertions while executing them through the real production `monitor.repository.ts` (`getAllTables`, `getTableData`), `execute-monitor-query.service.ts` (`executeMonitorQuery`), and `collect-query-result-columns.ts` (`collectQueryResultColumns`, including sparse/null-omitted row merging); paired with the 8 durable production-code regression suites (`monitor-access-gate-f01.test.cjs` through `monitor-localization-privacy-f09.test.cjs`) covering `inspectMonitorSql`, `vacuumMonitorDatabase`, `useMonitor`, `MonitorQueryResultGrid`, and `SqliteMonitorScreen`; and added a direct `setting_sqlite_monitor` `requiresDevMode: true` + suggested-shortcut exclusion test in [search.test.cjs](../../src/modules/search/__tests__/search.test.cjs).
3. **Regression proof & resolution (FIXED — December 5, 2026):**
   - Implemented in [monitor.test.cjs](../../src/modules/monitor/__tests__/monitor.test.cjs) and [search.test.cjs](../../src/modules/search/__tests__/search.test.cjs) (alongside `f01`–`f09` production suites).
   - Verified with `node --test --test-concurrency=1 --test-reporter=spec src/modules/monitor/__tests__/*.test.cjs` (**33/33 passed**), `node --test --test-concurrency=1 --test-reporter=spec src/modules/search/__tests__/*.test.cjs` (**39/39 passed**), and `npx tsc --noEmit` (**exit 0**). Release notes skipped per user instruction; no production application code was altered for this verification-only change.
4. **Pending manual verification:**
   - **Pending (native Android build):** Host Node tests mock `expo-sqlite`, `react-native`, and `expo-router`; real native Expo SQLite bridge execution (`prepareSync` / `getColumnNamesSync` / `VACUUM` on device) and release APK gating (`EXPO_PUBLIC_ENABLE_DEV_MODE=false`) remain part of the pending §6 physical-device acceptance matrix.

**Shortest reproduction (pre-fix):** Inspect [monitor.test.cjs](../../src/modules/monitor/__tests__/monitor.test.cjs) — zero `require(...)` calls targeted `src/modules/monitor/`, and `src/modules/search/__tests__/search.test.cjs` had zero assertions on `setting_sqlite_monitor.requiresDevMode`.

---

## 5. Runtime performance assessment — 60–120fps (`AGENTS.md` §19)

No release APK was rebuilt in this audit pass; host SQLite timings and rendered-node counts are measured below, while native Android frame timing remains pending release-build device QA.

| Path / Metric | Current measurement / complexity | Assessment & 60–120fps impact |
| --- | --- | --- |
| Mount (`useMonitor` `getAllTables`) | **0 synchronous queries on frame 1** — deferred via `scheduleAfterPaint` (cancelled on blur/unmount, guarded by `requestIdRef`) while `PageLoadingState` skeleton renders (`MON-F07`). | **Pass (`MON-F07` fixed, `§19.5` & `§19.7` compliant).** Non-blocking navigation transition. |
| Denied access mount (`!isDevModeAllowed \|\| !developerMode`) | **0 SQLite queries** (`SqliteMonitorScreen` outer guard returns localized `<PageEmptyState>` before mounting `<SqliteMonitorContent />` / `useMonitor()`; `monitor.repository.ts` fails closed on `!isDevModeAllowed()`). | **Pass (`MON-F01` fixed, `§19.3` compliant).** Zero wasted queries or subtree work on denied mounts. |
| Read-only SQL Console query (`runQuery`) | **1 synchronous SQLite query** (`useMonitor.runQuery` skips `refreshTables()` when `!res.isWrite`, fixed via `MON-F02` & verified in `MON-F07`; was 86 queries). | **Pass (`MON-F02`/`MON-F07` fixed, `§19.5` compliant).** Zero redundant table scans on reads. |
| Bounded SQL Console result (`SELECT * FROM transactions`) | Capped at **200 displayed rows** (`MAX_CONSOLE_RESULT_ROWS = 200`, reporting `totalRowCount` + `truncated`), virtualized with `FlatList` (`initialNumToRender: 20`, `windowSize: 5`, `React.memo` `MonitorGridRow`), and `<BLOB N bytes>` / 500-char cell formatting (`MON-F05`). | **Pass (`MON-F05` fixed, `§19.4` & `§19.6` compliant).** Eliminates 165k-node eager grid mounts. |
| Table Browser modal (`getTableData`) | Deferred via `scheduleAfterPaint` (cancelled on early close) with frame-1 `PageLoadingState` skeleton; outer `if (!visible) return null;` guard in `MonitorTableRecordsModal` mounts **0** `<Modal>` / grid nodes while closed (`MON-F07`). | **Pass (`MON-F07` fixed, `§19.3` & `§19.7` compliant).** Smooth modal open and zero hidden subtree work. |
| List rows & callbacks | `MonitorTableCard` & `MonitorSchemaCard` wrapped in `React.memo`; `handleOpenTable`, `handleCloseRecordModal`, and `clearQueryError` stabilized via `useCallback`; `totalRecords` memoized via `useMemo`; 48 lines of dead styles removed (`MON-F07`). | **Pass (`MON-F07` fixed, `§19.6` compliant).** Eliminates per-render callback churn. |
| Database `VACUUM` | Serialized behind `withDatabaseSnapshotLock()`, aborts cleanly when `isDatabaseReplacing()`, async on dedicated connection with retry backoff + resilient `closeAsync()`, plus `PageHeader` disabled & double-tap/unmount guards (`MON-F03`). | **Pass (`MON-F03` fixed).** Zero snapshot/restore race or post-unmount state writes. |
| Context & root providers | Subscribes only to `useExperiencePreferences()`, `useAppTheme()`, `useWindowDimensions()`, `useSafeAreaInsets()`. No root-level listener added when Monitor is unmounted. | **Pass.** No off-screen root cascade. |
| Native release-build FPS (60–120fps) | **Not measured** (no APK rebuild per user instruction). | **Pending** post-remediation physical-device QA. |

---

## 6. Unified text layout, containment, reflow, localization, and accessibility review

Per `AGENTS.md` §21 and [AUDIT_CHECKLIST.md](../AUDIT_CHECKLIST.md), all text-layout, localization, and accessibility findings for Monitor are consolidated directly in this report.

### Localization parity (`en` / `fil` / `es`)

`npm run validate:translations` passes (`en: 3850, fil: 3850, es: 3850`). All entry-point labels and all Monitor UI strings (`monitor.*` + `common.*` + `settings.sqliteMonitorUnavailable*`) are localized across `en`, `fil`, and `es` (`MON-F01`, `MON-F09`), while SQL keywords (`PK`, `NOT NULL`, `BLOB`, `NULL`) and table/column identifiers remain untranslated.

### Surface inspection (`SqliteMonitorScreen` + `MonitorQueryResultGrid`)

| Surface check | Evidence level | Observation |
| --- | --- | --- |
| Summary metrics row (`TOTAL TABLES`, `TOTAL ROWS RECORDED`, `JOURNAL MODE`) | **Code fixed (`MON-F06`, `MON-F08`) / needs native screenshot** | Metric values use `adjustsFontSizeToFit minimumFontScale={0.75} numberOfLines={1}` and live `PRAGMA journal_mode` (`MON-F06`). |
| Tab switcher (`Tables (42)`, `SQL Console`, `Schema DDL`) | **Code fixed (`MON-F08`) / needs native screenshot** | `tabBar` uses `accessibilityRole="tablist"` + `flexWrap: "wrap"`; `tabItem` uses `accessibilityRole="tab"`, `accessibilityState={{ selected }}`, `minHeight: 44`, `minWidth: 96`, and centered text. |
| Table card header (`tableNameText` + `rowCountBadge`) | **Code fixed (`MON-F08`) / needs native screenshot** | `tableNameText` uses `flex: 1, flexShrink: 1, minWidth: 0, numberOfLines={1}, ellipsizeMode="tail"`; header uses `flexWrap: "wrap", gap: 8` with `flexShrink: 0` badge. |
| Schema card header (`schemaTableName` + `schemaColCount`) | **Code fixed (`MON-F08`) / needs native screenshot** | `schemaTableName` uses `flex: 1, flexShrink: 1, minWidth: 0`; header uses `flexWrap: "wrap", gap: 8` with `flexShrink: 0` count. |
| Schema column details table (`COLUMN / TYPE / PK / NOT NULL`) | **Code fixed (`MON-F08`) / needs native screenshot** | Wrapped in `HorizontalScrollView` (`showArrows={false}`, `showsHorizontalScrollIndicator`) with `220/110/76/76` column widths + `gap: 8`; column names and `ddlCodeText` are `selectable`. |
| SQL Console (`presets`, `sqlInput`, `Run Query`, result grid) | **Code fixed (`MON-F02`, `MON-F05`, `MON-F08`, `MON-F09`) / needs native screenshot** | `presetPill` and `runQueryBtn` are `minHeight: 44`; `writeToggleRow` sets `flexShrink: 1, maxWidth: "100%"` so long localized labels never push the switch off-screen; `sqlInput` has localized `accessibilityLabel`; presets & Run call `Keyboard.dismiss()`; `MonitorQueryResultGrid` uses `showArrows={false}` + virtualized `FlatList`. |
| Record Modal (`modalHeader`, `closeBtn`, grid body) | **Code fixed (`MON-F05`, `MON-F07`, `MON-F08`) / needs native screenshot** | `modalHeaderText` uses `flex: 1, minWidth: 0` + header `gap: 12`; `closeBtn` is `44×44` + `hitSlop: 12` + `accessibilityRole="button"` + `Keyboard.dismiss()`; `accessibilityViewIsModal` set; grid sits inside `modalGridContainer` (`flexShrink: 1, minHeight: 0`) with compact landscape cap (`<= 120dp` at 360dp height) + `paginationBar` `flexShrink: 0`. |
| Vacuum progress modal (`vacuumOverlay` / `vacuumCard`) | **Code fixed (`MON-F03`, `MON-F07`, `MON-F08`) / needs native screenshot** | Mounted only while `isVacuuming`; `vacuumCard` wraps contents in `ScrollView` with `maxHeight: "90%"`; overlay sets `accessibilityRole="alert"`, `accessibilityLiveRegion="polite"`, and `accessibilityViewIsModal`. |
| Denied-access fallback (`PageEmptyState`) | **Code fixed (`MON-F01`) / needs native screenshot** | Replaced hardcoded `PageErrorState` (`"Something went wrong"` / `"Retry"`) with localized `PageEmptyState` (`settings.sqliteMonitorUnavailableTitle`, `sqliteMonitorUnavailableMessage`, `sqliteMonitorReturnHome`) across `en`/`fil`/`es`. |
| Privacy / Stealth Mode | **Code fixed (`MON-F09`, `Q-MON04`) / needs native screenshot** | Reads `usePrivacyMode()` from `@/modules/settings` and renders a non-blocking localized warning banner (`accessibilityRole="alert"`) while `isPrivate` is true, keeping raw database values readable for developer debugging. |

### Pending physical-device native acceptance matrix (post-remediation)

Because no release APK was rebuilt and no physical Android device was attached in this pass, the following checks remain **pending native sign-off**:

- [ ] **Widths & orientations:** 320dp, 360dp, and 390dp portrait, landscape, and tablet/desktop (`>= 768dp`) across Tables, SQL Console, Schema DDL, Record Modal, Vacuum Modal, and Denied state.
- [ ] **Font & display scale:** 100%, ~130%, ~150%, and ~200% system font scale + enlarged display size with actual 32-char table names (`transaction_schedule_occurrences`), 31-char column names (`maintaining_balance_minor_units`), and 999,999,999.99-scale numbers.
- [ ] **Locales:** English, Filipino, and Spanish across all Monitor tabs, modals, presets, and error states (after `MON-F09` remediation).
- [ ] **Keyboard & nested scroll:** SQL Console `TextInput` with soft keyboard open/closed, dismiss tap persistence (`Keyboard.dismiss()`), and vertical/horizontal scrolling inside `MonitorQueryResultGrid` and Record Modal on real Android touch input.
- [ ] **TalkBack & touch ergonomics:** Tab selection announcements (`accessibilityRole="tab"`, `selected`), ≥ 44×44 effective targets on Close, Tabs, Presets, Run Query, and Vacuum, plus Vacuum modal live announcements.
- [ ] **Release build gating & performance:** Verify `android:apk:release` (`EXPO_PUBLIC_ENABLE_DEV_MODE=false`) completely hides `/monitor` from Sidebar, Settings, and Global Search; verify `android:apk:dev` Monitor transitions, table scroll, and 5k-row Console query stay within 60–120fps (8.3–16.6ms).

---

## 7. Product policy questions for review (before remediation)

Per [AUDIT_CHECKLIST.md](../AUDIT_CHECKLIST.md) Step 9, settle these product/engineering policies before changing production code:

| ID | Topic | Options & recommended policy |
| --- | --- | --- |
| **Q-MON01** | **SQL Console write & PRAGMA safety (`MON-F02`)** | **Settled & implemented (Option A — December 5, 2026):** Read-only by default; requires session **"Allow write queries"** toggle + destructive `ConfirmModal` before running DML/DDL, emits `FINANCE_APP_TRANSACTION_MUTATED` + invalidates experience preferences cache on committed writes, and blocks connection-mutating PRAGMAs & transaction/attach control statements. |
| **Q-MON02** | **Module architecture & public barrel (`src/modules/monitor/index.ts`)** | **Settled & implemented (Option A — December 5, 2026):** Added guarded services (`execute-monitor-query.service.ts`, `vacuum-database.service.ts`) under `src/modules/monitor/services/` and tightened [index.ts](../../src/modules/monitor/index.ts) to export only `SqliteMonitorScreen` + Monitor types (removing unused raw repository/hook/service re-exports). |
| **Q-MON03** | **Table Browser paging & SQL Console row cap (`MON-F05`)** | **Settled & implemented (Option A — December 5, 2026):** 50-row Previous/Next pagination in Table Browser with unconditional `"Showing X–Y of N rows"`, and 200-row SQL Console display cap (`MAX_CONSOLE_RESULT_ROWS = 200`) with truncation notice and virtualized `FlatList`. |
| **Q-MON04** | **Stealth / Privacy Mode in SQLite Monitor (`MON-F09`)** | **Settled & implemented (Option A — December 5, 2026):** Displays a non-blocking localized Privacy Mode warning banner (`accessibilityRole="alert"`) when `isPrivate` is true, keeping raw values readable for developer debugging. |
| **Q-MON05** | **Localization scope for Monitor (`MON-F09`)** | **Settled & implemented (Option A — December 5, 2026):** Added `src/infrastructure/localization/translations/locales/{en,fil,es}/monitor.ts` (68 keys) and localized all Monitor UI labels, modals, grid empty states, and hook fallbacks (keeping SQL keywords and table/column identifiers untranslated) per `AGENTS.md` §14. |
| **Q-MON06** | **Global Search exposure (`MON-F01`)** | **Settled & implemented (Option A — December 5, 2026):** `setting_sqlite_monitor` is marked `requiresDevMode: true` and hidden from Global Search whenever `!isDevModeAllowed \|\| !developerMode` (mirroring Sidebar & Settings gating). |

---

## 8. Verification matrix and checklist status

| Check | Status | Result / Note |
| --- | --- | --- |
| `node --test --test-concurrency=1 --test-reporter=spec src/modules/monitor/__tests__/*.test.cjs` | Executed | **34/34 passed** (4 production-wired baseline/barrel tests in `monitor.test.cjs` (`MON-V01`, `Q-MON02`) + 4 `MON-F01` + 4 `MON-F02` + 4 `MON-F03` + 3 `MON-F04` + 3 `MON-F05` + 3 `MON-F06` + 3 `MON-F07` + 3 `MON-F08` + 3 `MON-F09`). |
| `node --test --test-concurrency=1 --test-reporter=spec src/infrastructure/localization/__tests__/*.test.cjs` | Executed | **24/24 passed** (Localization catalog parity, translator cache, and sync isolation). |
| `node --test --test-concurrency=1 --test-reporter=spec src/infrastructure/database/__tests__/*.test.cjs` | Executed | **30/30 passed** (Database snapshot/replacement & user-data tables). |
| `node --test --test-concurrency=1 --test-reporter=spec src/modules/search/__tests__/*.test.cjs` | Executed | **39/39 passed** (Global Search consumer verification, including `setting_sqlite_monitor` `requiresDevMode` gating in `search.test.cjs`). |
| `node --test --test-reporter=spec src/modules/settings/__tests__/settings-error-and-localization.test.cjs` | Executed | **4/4 passed** (Settings localization consumer check after adding `settings.sqliteMonitorUnavailable*` keys). |
| `npm run validate:translations` | Executed | **Passed** (`en: 3850, fil: 3850, es: 3850`). |
| `npx tsc --noEmit` | Executed | **Passed** (exit 0). |
| Disposable host probes A–H (Appendix A) | Executed | **Ran clean** (exit 0); executed real Monitor repository/hook/grid/screen & `SEARCH_CATALOG` against 56-migration SQLite (42 tables) + independent PHP ledger fixture, reproducing `MON-F01`–`MON-F09`. |
| Release APK rebuild (`npm run android:apk:release`) | **Skipped** | Intentionally skipped per user instruction. |
| Native §6 layout/TalkBack/keyboard matrix & 60–120fps profiling | **Pending** | Ready for post-remediation physical-device QA. |

**Checklist summary:**
- [x] Reviewed all 31 existing audit/checklist documents and selected next priority (**Monitor**).
- [x] Mapped all entry points (Sidebar, Settings, Global Search, `/monitor` route), layer trace, dev-mode gate, and backup/sync concurrency boundaries.
- [x] Executed actual production-code host probes against 56-migration SQLite + independent PHP ledger fixture and separated executed failures, source layout risks, and policy questions.
- [x] Unified text-layout, localization, accessibility, and 60–120fps performance review into this single report.
- [x] Settled & implemented all six product/architecture policies (`Q-MON01`–`Q-MON06`).
- [x] Remediated `MON-F01`–`MON-F09` and replaced/expanded `MON-V01` with 34 durable production-code Monitor tests + Search gating coverage.
- [x] Completed host post-remediation verification and marked **Ready for feature code sign-off** (native Android §6 layout/TalkBack/bridge/FPS QA deferred to global release QA).

**Next step:** Monitor is **ready for feature code sign-off**. Remaining fresh-feature audit queue: **Developer Message → Version History → Walkthrough**.

---

## Appendix A. Reproducible disposable host probe summary

Executed on December 5, 2026 (Node `v24.19.0`, `globalThis.__DEV__ = false`, commit `882e9e651eaea7292c4a649b5948d8052ea45ee9`) against an in-memory `node:sqlite` `DatabaseSync` migrated through all **56** Drizzle SQL files in `drizzle/meta/_journal.json` (producing **42** tables) with a `SQLiteDatabase`-faithful bridge matching `node_modules/expo-sqlite/build/SQLiteDatabase.js` and `SQLiteStatement.js`. No persistent database was touched, no network requests were made, and no repository files were modified.

Key recorded probe outputs:

```json
{
  "probeA": {
    "migrationCount": 56,
    "tableCount": 42,
    "getAllTablesStmtCount": 85,
    "longestTables": [
      { "name": "transaction_schedule_occurrences", "len": 32, "cols": 11 },
      { "name": "credit_card_installment_plans", "len": 29, "cols": 10 },
      { "name": "credit_card_statement_entries", "len": 29, "cols": 10 },
      { "name": "transaction_schedule_postings", "len": 29, "cols": 4 }
    ],
    "longestCols": [
      { "table": "accounts", "col": "maintaining_balance_minor_units", "len": 31 },
      { "table": "accounts", "col": "opening_balance_minor_units", "len": 27 },
      { "table": "transactions", "col": "original_amount_minor_units", "len": 27 }
    ],
    "initialBalances": { "acc_bank": 80000, "acc_cash": 81000 },
    "ledgerUnchanged": true
  },
  "probeB": {
    "unbound": { "columns": [], "rowCount": 0, "unboundPrepareErrors": 1 },
    "boundWithRealExpoStatementApi": { "columns": [], "rowCount": 0 }
  },
  "probeC": {
    "presetDbInfo": { "columns": ["page_count"], "hasPageSize": false },
    "cteResult": { "columns": ["changes", "lastInsertRowId"], "rowCount": 6 },
    "commentSelectResult": { "columns": ["changes", "lastInsertRowId"], "rowCount": 6 },
    "valuesResult": { "columns": ["changes", "lastInsertRowId"], "rowCount": 6 },
    "returningResult": { "columns": ["changes", "lastInsertRowId"], "rowCount": 1 },
    "pragmaForeignKeysOff": { "fkBefore": 1, "fkAfter": 0 },
    "rawDmlShift": { "acc_cash_before": 81000, "acc_cash_after": -19000 }
  },
  "probeD": {
    "quotedTableFails": true,
    "settingsTableData": { "columnsCount": 3, "returnedRows": 50, "totalCount": 81, "hintHiddenBecauseColsLe3": true },
    "scaleAt1k": { "unboundedRowCount": 1006, "unboundedColCount": 16, "renderedElementNodesFor1k": 33234 },
    "scaleAt5k": { "unboundedSelectMs": 16.36, "unboundedRowCount": 5006, "estimatedGridCellsFor5k": 80096 },
    "blobFormattedSampleLen": 567
  },
  "probeE": {
    "monitorInSearchCatalog": true,
    "searchFiltersDevMode": false,
    "deniedMountQueryCount": 85,
    "deniedErrorMessage": "SQLite Monitor is not available."
  },
  "probeF": {
    "mountQueryCount": 85,
    "readOnlyRunQueryStmtCount": 86,
    "openAccountsRowsBefore": 2,
    "actualAccountsRowsAfterInsert": 3,
    "reopenSameTableQueries": 0,
    "reopenSameTableRows": 2,
    "staleOnReopen": true,
    "clearQueryErrorUnstableRef": true
  },
  "probeG": {
    "vacuumAttempts": 3,
    "retryDelays": [300, 600],
    "usesSnapshotLock": false,
    "checksIsDatabaseReplacing": false,
    "checksIsDevModeAllowed": false
  },
  "probeH": {
    "actualJournalModeInDb": "memory",
    "hardcodedWalDisplayed": true,
    "usesLocalizationHook": false,
    "usesPrivacyModeHook": false,
    "usesFocusEffect": false,
    "usesLoadingSkeleton": false,
    "closeBtnSize": "32x32",
    "closeBtnHitSlop": null,
    "closeBtnA11yRole": null,
    "tabA11yState": null,
    "usesKeyboardDismiss": false
  }
}
```
