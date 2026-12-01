const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const vm = require('node:vm');
const { DatabaseSync } = require('node:sqlite');
const ts = require('typescript');

const root = path.resolve(__dirname, '../../../..');
const repoRequire = Module.createRequire(path.join(root, 'package.json'));

function loadDrizzle() {
  const originalLoad = Module._load;
  Module._load = function patchedLoad(name, ...args) {
    if (name === 'expo-sqlite') return {};
    return originalLoad.call(this, name, ...args);
  };
  try {
    return repoRequire('drizzle-orm/expo-sqlite').drizzle;
  } finally {
    Module._load = originalLoad;
  }
}

function loadTs(relativePath, imports) {
  const exports = {};
  const code = ts.transpileModule(
    fs.readFileSync(path.join(root, relativePath), 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
  ).outputText;
  vm.runInNewContext(code, {
    exports,
    Promise,
    Error,
    Date,
    Object,
    String,
    Boolean,
    Number,
    require(name) {
      assert.ok(name in imports, `Unexpected import ${name} in ${relativePath}`);
      return imports[name];
    },
  });
  return exports;
}

function createScheduleHarness(t, options = {}) {
  const drizzle = loadDrizzle();
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(
    'CREATE TABLE settings(key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL)',
  );

  let failInsertAt = Infinity;
  let insertCount = 0;
  let selectCount = 0;
  let transactionCount = 0;
  let isPro = options.isPro ?? true;
  let quickSyncQueued = 0;
  let invalidatedCount = 0;
  let dueCalls = 0;
  let nextDueBackupImpl = options.runDueBackup ?? (async () => null);
  let listedBackups = [];

  const nativeClient = {
    execSync(sql) {
      sqlite.exec(sql);
    },
    prepareSync(query) {
      return {
        executeSync(params = []) {
          if (/^insert/i.test(query)) {
            insertCount += 1;
            if (insertCount === failInsertAt) {
              throw new Error(`injected write failure #${insertCount}`);
            }
          }
          const stmt = sqlite.prepare(query);
          if (/^select/i.test(query)) {
            selectCount += 1;
            const rows = stmt.all(...params);
            return { getAllSync: () => rows };
          }
          return stmt.run(...params);
        },
        executeForRawResultSync(params = []) {
          selectCount += 1;
          const rows = sqlite.prepare(query).all(...params);
          return { getAllSync: () => rows.map(Object.values) };
        },
      };
    },
  };

  const baseDb = drizzle(nativeClient);
  const db = Object.assign(Object.create(Object.getPrototypeOf(baseDb)), baseDb, {
    transaction(callback) {
      transactionCount += 1;
      sqlite.exec('BEGIN');
      try {
        const result = callback(baseDb);
        sqlite.exec('COMMIT');
        return result;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
  });

  const scheduleUtils = loadTs('src/utils/backup-schedule.ts', {});
  const settingsSchema = loadTs('src/infrastructure/database/schema/settings.ts', {
    'drizzle-orm/sqlite-core': repoRequire('drizzle-orm/sqlite-core'),
  });

  const settingsRepo = loadTs(
    'src/modules/local-backup/repositories/local-backup-settings.repository.ts',
    {
      'drizzle-orm': repoRequire('drizzle-orm'),
      '@/infrastructure/database/client': { db },
      '@/infrastructure/database/schema': settingsSchema,
      '@/utils/backup-schedule': scheduleUtils,
    },
  );

  const eventsModule = {
    getAutomaticBackupStatus: () => ({ status: 'idle', message: null, updatedAt: null }),
    recordAutomaticBackupStatus: () => {},
    clearAutomaticBackupStatus: () => {},
    subscribeToAutomaticBackupStatus: () => () => {},
    emitLocalBackupChanged: () => {},
    subscribeToLocalBackupChanges: () => () => {},
  };

  const configureService = loadTs(
    'src/modules/local-backup/services/configure-automatic-local-backup.service.ts',
    {
      '@/infrastructure/database': { db },
      '@/infrastructure/sync': {
        queueDebouncedQuickSync() {
          quickSyncQueued += 1;
        },
      },
      '@/modules/local-backup/repositories/local-backup-settings.repository': settingsRepo,
      '@/modules/pro': {
        getCurrentProStatus: () => ({ isPro }),
      },
      './automatic-local-backup.service': {
        invalidateAutomaticLocalBackups() {
          invalidatedCount += 1;
        },
        runAutomaticLocalBackupIfDue() {
          dueCalls += 1;
          return nextDueBackupImpl();
        },
      },
      './local-backup-events': eventsModule,
    },
  );

  function createHookHarness() {
    const slots = [];
    let cursor = 0;
    const cleanups = [];
    const react = {
      useState(initial) {
        const idx = cursor++;
        if (!(idx in slots)) {
          slots[idx] = typeof initial === 'function' ? initial() : initial;
        }
        return [
          slots[idx],
          (next) => {
            slots[idx] = typeof next === 'function' ? next(slots[idx]) : next;
          },
        ];
      },
      useRef(initial) {
        const idx = cursor++;
        if (!(idx in slots)) {
          slots[idx] = { current: initial };
        }
        return slots[idx];
      },
      useCallback: (fn) => fn,
      useEffect(fn) {
        const cleanup = fn();
        if (typeof cleanup === 'function') cleanups.push(cleanup);
      },
    };
    const hookModule = loadTs('src/modules/local-backup/hooks/use-local-backup.ts', {
      react,
      'expo-router': {
        useFocusEffect(fn) {
          const cleanup = fn();
          if (typeof cleanup === 'function') cleanups.push(cleanup);
        },
      },
      '@/infrastructure/database': {
        subscribeToDatabaseReplacement: () => () => {},
      },
      '@/utils/schedule-after-paint': {
        scheduleAfterPaint: (fn) => {
          fn();
          return () => {};
        },
      },
      '@/modules/local-backup/repositories/local-backup-settings.repository': settingsRepo,
      '@/modules/local-backup/repositories/local-backup-files.repository': {
        listLocalBackupFiles: async () => [...listedBackups],
        getLatestLocalBackupSummary: async () => ({
          latestBackup: listedBackups.find((f) => f.valid) ?? null,
          totalCount: listedBackups.length,
        }),
      },
      '@/modules/local-backup/services/configure-automatic-local-backup.service': configureService,
      '@/modules/local-backup/services/create-local-backup.service': {
        createLocalBackup: async () => ({ size: 1, attachmentCoverage: 'included' }),
      },
      '@/modules/local-backup/services/delete-local-backup.service': {
        deleteLocalBackup() {},
      },
      '@/modules/local-backup/services/local-backup-events': eventsModule,
      '@/modules/local-backup/services/pick-local-backup.service': {
        pickLocalBackupForRestore: async () => null,
      },
      '@/modules/local-backup/services/restore-local-backup.service': {
        consumeLocalRestoreNotice: () => null,
        restoreLocalBackup: async () => {},
      },
      '@/modules/local-backup/services/share-local-backup.service': {
        shareLocalBackup: async () => {},
      },
      '@/modules/local-backup/utils/portable-backup': {
        isRecoverableAttachmentBackupError: () => false,
      },
    });
    return {
      render() {
        cursor = 0;
        return hookModule.useLocalBackup({ listVisible: true });
      },
      unmount() {
        for (const fn of cleanups) fn();
      },
    };
  }

  t.after(() => {
    sqlite.close();
  });

  return {
    settingsRepo,
    configureService,
    createHookHarness,
    setFailInsertAt(position) {
      failInsertAt = position;
    },
    setPro(next) {
      isPro = next;
    },
    setRunDueBackup(fn) {
      nextDueBackupImpl = fn;
    },
    setListedBackups(files) {
      listedBackups = files;
    },
    resetCounters() {
      insertCount = 0;
      selectCount = 0;
      transactionCount = 0;
      quickSyncQueued = 0;
      invalidatedCount = 0;
      dueCalls = 0;
    },
    get stats() {
      return {
        insertCount,
        selectCount,
        transactionCount,
        quickSyncQueued,
        invalidatedCount,
        dueCalls,
      };
    },
  };
}

const plain = (value) => ({ ...value });

for (const failPosition of [1, 2, 3, 4, 5]) {
  test(`LB-F03: failure on upsert #${failPosition} rolls back all 5 keys atomically and preserves prior schedule`, (t) => {
    const env = createScheduleHarness(t);
    const initial = {
      enabled: false,
      frequency: 'daily',
      timeOfDay: '02:00',
      weekday: 0,
      dayOfMonth: 1,
    };
    env.configureService.configureAutomaticLocalBackup(initial);
    env.resetCounters();

    env.setFailInsertAt(failPosition);
    assert.throws(
      () =>
        env.configureService.configureAutomaticLocalBackup({
          enabled: true,
          frequency: 'weekly',
          timeOfDay: '18:00',
          weekday: 2,
          dayOfMonth: 15,
        }),
      new RegExp(`injected write failure #${failPosition}`),
    );

    assert.deepEqual(
      plain(env.settingsRepo.getAutomaticBackupConfig()),
      initial,
      'All 5 previous schedule values must remain untouched after rollback',
    );
    assert.equal(env.stats.transactionCount, 1);
    assert.equal(env.stats.quickSyncQueued, 0, 'Failed transaction must not queue sync');
    assert.equal(env.stats.dueCalls, 0, 'Failed transaction must not launch due backup');
  });
}

test('LB-F03: commits all 5 normalized keys in 1 transaction and enforces Free vs Pro normalization', (t) => {
  const env = createScheduleHarness(t, { isPro: true });
  env.resetCounters();

  const proResult = env.configureService.configureAutomaticLocalBackup({
    enabled: true,
    frequency: 'monthly',
    timeOfDay: '99:99',
    weekday: 99,
    dayOfMonth: 31,
  });

  const expectedPro = {
    enabled: true,
    frequency: 'monthly',
    timeOfDay: '02:00',
    weekday: 0,
    dayOfMonth: 1,
  };
  assert.deepEqual(plain(proResult.config), expectedPro);
  assert.deepEqual(plain(env.settingsRepo.getAutomaticBackupConfig()), expectedPro);
  assert.equal(env.stats.transactionCount, 1);
  assert.equal(env.stats.insertCount, 5);
  assert.equal(env.stats.quickSyncQueued, 1);
  assert.equal(env.stats.dueCalls, 1);

  // Free user cannot enable automatic backups; effective normalized config is returned and stored.
  env.setPro(false);
  env.resetCounters();
  const freeResult = env.configureService.configureAutomaticLocalBackup({
    enabled: true,
    frequency: 'weekly',
    timeOfDay: '8:30',
    weekday: 3,
    dayOfMonth: 12,
  });
  const expectedFree = {
    enabled: false,
    frequency: 'weekly',
    timeOfDay: '08:30',
    weekday: 3,
    dayOfMonth: 12,
  };
  assert.deepEqual(plain(freeResult.config), expectedFree);
  assert.deepEqual(plain(env.settingsRepo.getAutomaticBackupConfig()), expectedFree);
  assert.equal(freeResult.initialBackupPromise, null);
  assert.equal(env.stats.invalidatedCount, 1);
  assert.equal(env.stats.dueCalls, 0);
});

test('LB-F03: initial backup failure (disk full) keeps saved schedule enabled in UI and surfaces truthful warning notice', async (t) => {
  const env = createScheduleHarness(t, {
    runDueBackup: async () => {
      throw new Error('There is not enough device storage to save this backup.');
    },
  });
  const hook = env.createHookHarness();

  const updateResult = hook.render().updateAutomaticConfig({
    enabled: true,
    frequency: 'weekly',
    weekday: 2,
    timeOfDay: '18:00',
  });

  assert.equal(updateResult.ok, true, 'Schedule persistence itself succeeded');
  assert.equal(updateResult.config.enabled, true);
  assert.equal(updateResult.config.frequency, 'weekly');
  assert.equal(hook.render().config.enabled, true, 'UI must immediately show persisted enabled state');
  assert.equal(env.settingsRepo.getAutomaticBackupConfig().enabled, true);

  // Wait for detached initialBackupPromise rejection handler to run.
  await new Promise((resolve) => setTimeout(resolve, 10));

  const afterBackupFailure = hook.render();
  assert.equal(afterBackupFailure.config.enabled, true, 'Backup failure must never revert saved schedule');
  assert.equal(afterBackupFailure.notice?.variant, 'warning');
  assert.match(afterBackupFailure.notice?.message ?? '', /schedule was saved/);
  assert.match(afterBackupFailure.notice?.message ?? '', /not enough device storage/);
});

test('LB-F03: rapid successive schedule edits preserve all prior fields even while initial due backup is pending', async (t) => {
  let resolvePendingBackup;
  const pendingBackup = new Promise((resolve) => {
    resolvePendingBackup = resolve;
  });
  const env = createScheduleHarness(t, {
    runDueBackup: () => pendingBackup,
  });
  const hook = env.createHookHarness();

  // Capture a single render's callback (simulating rapid taps before React re-renders).
  const { updateAutomaticConfig } = hook.render();
  const r1 = updateAutomaticConfig({ enabled: true });
  const r2 = updateAutomaticConfig({ frequency: 'weekly' });
  const r3 = updateAutomaticConfig({ weekday: 4 });
  const r4 = updateAutomaticConfig({ timeOfDay: '18:30' });

  assert.equal(r1.ok, true);
  assert.equal(r2.ok, true);
  assert.equal(r3.ok, true);
  assert.equal(r4.ok, true);

  const expected = {
    enabled: true,
    frequency: 'weekly',
    timeOfDay: '18:30',
    weekday: 4,
    dayOfMonth: 1,
  };
  assert.deepEqual(plain(r4.config), expected);
  assert.deepEqual(plain(hook.render().config), expected);
  assert.deepEqual(plain(env.settingsRepo.getAutomaticBackupConfig()), expected);

  // Completing the background backup updates the backup list without reverting config.
  const createdFile = {
    id: 'file:///auto-1.kfb',
    uri: 'file:///auto-1.kfb',
    name: 'kaizen-finance-automatic-1.kfb',
    createdAt: new Date(),
    size: 1234,
    kind: 'automatic',
    passwordProtected: false,
    valid: true,
  };
  env.setListedBackups([createdFile]);
  resolvePendingBackup(createdFile);
  await new Promise((resolve) => setTimeout(resolve, 10));

  assert.deepEqual(plain(hook.render().config), expected);
  assert.equal(hook.render().backups.length, 1);
  assert.equal(hook.render().notice, null);
});
