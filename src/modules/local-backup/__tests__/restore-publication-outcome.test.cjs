const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { DatabaseSync, backup } = require('node:sqlite');
const ts = require('typescript');

const root = path.resolve(__dirname, '../../../..');
const tables = [
  'account_types', 'accounts', 'categories', 'credit_card_details', 'hex_colors',
  'pockets', 'settings', 'transactions', 'fund_groups', 'fund_group_accounts',
  'fund_group_pockets', 'transaction_presets', 'transaction_schedules',
  'transaction_schedule_occurrences', 'transaction_schedule_postings',
  'transaction_attachments', 'sync_operations',
];

function loadTs(relativePath, imports, globals = {}) {
  const exports = {};
  const code = ts.transpileModule(
    fs.readFileSync(path.join(root, relativePath), 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
  ).outputText;
  vm.runInNewContext(code, {
    exports,
    Promise,
    Set,
    Error,
    Date,
    Uint8Array,
    TextDecoder,
    setTimeout,
    clearTimeout,
    ...globals,
    require(name) {
      assert.ok(name in imports, `Unexpected import ${name} in ${relativePath}`);
      return imports[name];
    },
  });
  return exports;
}

function createRestoreHarness(t, options = {}) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'finance-lbf01-'));
  const handles = [];
  const faults = new Map();
  const events = [];
  let phase = 'preflight';
  let deserializations = 0;

  const step = (name) => {
    events.push(name);
    if (faults.has(name)) throw faults.get(name);
  };

  function wrap(filename, label) {
    const native = new DatabaseSync(filename);
    const handle = {
      native,
      filename,
      label,
      closed: false,
      async serializeAsync() {
        step(`${label}.serialize`);
        return new Uint8Array(fs.readFileSync(filename));
      },
      async getFirstAsync(sql) {
        step(`${label}.integrity`);
        return native.prepare(sql).get();
      },
      async getAllAsync(sql) {
        step(`${label}.tables`);
        return native.prepare(sql).all();
      },
      async execAsync(sql) {
        const operation = sql.includes('wal_checkpoint')
          ? 'checkpoint'
          : sql.includes('journal_mode')
            ? 'wal'
            : 'foreignKeys';
        step(`${label}.${phase}.${operation}`);
        native.exec(sql);
      },
      async closeAsync() {
        events.push(`${label}.close`);
        native.close();
        handle.closed = true;
        if (faults.has(`${label}.close`)) throw faults.get(`${label}.close`);
      },
    };
    handles.push(handle);
    return handle;
  }

  function createFixtureDb(name, amount) {
    const filename = path.join(directory, `${name}.db`);
    const native = new DatabaseSync(filename);
    for (const table of tables) {
      native.exec(`CREATE TABLE ${table}(id TEXT PRIMARY KEY, amount INTEGER)`);
    }
    native.prepare('INSERT INTO transactions VALUES (?, ?)').run(name, amount);
    native.close();
    return filename;
  }

  const live = wrap(createFixtureDb('original', 1000), 'live');
  const incomingSnapshot = new Uint8Array(
    fs.readFileSync(createFixtureDb('incoming', 2000)),
  );

  const snapshotApi = loadTs(
    'src/infrastructure/database/snapshot.ts',
    {
      'expo-sqlite': {
        async deserializeDatabaseAsync(bytes) {
          const label = ++deserializations % 2 ? 'candidate' : 'recovery';
          step(`${label}.deserialize`);
          const filename = path.join(directory, `temp-${deserializations}.db`);
          fs.writeFileSync(filename, bytes);
          return wrap(filename, label);
        },
        async backupDatabaseAsync({ sourceDatabase, destDatabase }) {
          phase = sourceDatabase.label === 'candidate' ? 'published' : 'rollback';
          step(`copy.${phase}`);
          await backup(sourceDatabase.native, destDatabase.filename);
          step(`copy.${phase}.after`);
        },
      },
      'drizzle-orm/expo-sqlite': {},
      './schema': {},
      '../../../drizzle/migrations': {},
      './client': { db: {}, sqliteDatabase: live },
      './migrator': {
        async runSafeMigrations(_db, _migrations, opts) {
          assert.equal(opts.forceFullCheck, true);
          step('migrate');
        },
      },
    },
    {
      setTimeout: (callback) => setTimeout(callback, 0),
    },
  );

  const coordinator = loadTs('src/infrastructure/sync/quick-sync-operation-coordinator.ts', {
    './quick-sync-debounce': { cancelDebouncedQuickSync() {} },
    './quick-sync-state': {
      getQuickSyncState: () => ({ status: 'idle', enabled: true }),
      setQuickSyncRuntimeStatus() {},
    },
  });

  let announced = 0;
  let finalized = 0;
  let baselineCleared = 0;
  let conflictCleared = 0;
  const savedConfigs = [];
  const runtimeStatuses = [];
  let cancelDebounceCount = 0;

  const databaseModule = {
    ...snapshotApi,
    announceDatabaseReplacement() {
      announced += 1;
      events.push('announceDatabaseReplacement');
    },
  };

  const syncModule = {
    ...coordinator,
    cancelDebouncedQuickSync() {
      cancelDebounceCount += 1;
      events.push('cancelDebouncedQuickSync');
    },
    saveQuickSyncConfig(patch) {
      savedConfigs.push(patch);
      events.push('saveQuickSyncConfig');
      if (faults.has('saveQuickSyncConfig')) throw faults.get('saveQuickSyncConfig');
    },
    clearQuickSyncRemoteConflict() {
      conflictCleared += 1;
      events.push('clearQuickSyncRemoteConflict');
      if (faults.has('clearQuickSyncRemoteConflict')) {
        throw faults.get('clearQuickSyncRemoteConflict');
      }
    },
    clearQuickSyncRemoteBaselineOnManualRestore() {
      baselineCleared += 1;
      events.push('clearQuickSyncRemoteBaselineOnManualRestore');
      if (faults.has('clearQuickSyncRemoteBaselineOnManualRestore')) {
        throw faults.get('clearQuickSyncRemoteBaselineOnManualRestore');
      }
    },
    setQuickSyncRuntimeStatus(status) {
      runtimeStatuses.push(status);
      events.push(`setQuickSyncRuntimeStatus:${status}`);
    },
    downloadGoogleDriveBackupFile: async () => new Uint8Array([1, 2, 3]),
    getGoogleDriveQuickSyncFileMetadata: async () => null,
    getQuickSyncConfig: () => ({
      enabled: true,
      network: 'any',
      fileId: 'qs-file',
      lastSyncedAt: null,
    }),
    getQuickSyncDeviceMetadata: () => ({ deviceId: 'dev-1' }),
    getQuickSyncLocalChangeGeneration: () => 0,
    queueDebouncedQuickSync() {},
    createQuickSyncRevisionId: () => 'rev-1',
    uploadOrUpdateGoogleDriveQuickSyncBackup: async () => null,
    evaluateQuickSyncRemoteState: () => ({ status: 'synced' }),
    setQuickSyncRemoteConflict() {},
    resolveGoogleDriveQuickSyncBackupFile: async () => null,
    updateQuickSyncDeviceMetadata() {},
  };

  const onboardingModule = {
    finalizeRestoredWorkspace() {
      finalized += 1;
      events.push('finalizeRestoredWorkspace');
      if (faults.has('finalizeRestoredWorkspace')) {
        throw faults.get('finalizeRestoredWorkspace');
      }
    },
  };

  const backupCreatedAt = new Date('2026-12-01T08:00:00.000Z');
  const sharedBackupImports = {
    readDatabaseBackup: async () => ({
      createdAt: backupCreatedAt,
      database: incomingSnapshot,
      attachments: [],
    }),
    prepareBackupRestore: async (backupData) => backupData.database,
    legacyAttachmentNotice: () => '',
  };

  const eventsModule = {
    getAutomaticBackupStatus: () => ({ status: 'idle', message: null, updatedAt: null }),
    recordAutomaticBackupStatus: () => {},
    clearAutomaticBackupStatus: () => {},
    subscribeToAutomaticBackupStatus: () => () => {},
    emitLocalBackupChanged: () => {},
    subscribeToLocalBackupChanges: () => () => {},
  };

  const localRestoreService = loadTs(
    'src/modules/local-backup/services/restore-local-backup.service.ts',
    {
      '@/infrastructure/database': databaseModule,
      '@/infrastructure/sync': syncModule,
      '@/modules/onboarding': onboardingModule,
      '@/modules/local-backup/repositories/local-backup-files.repository': {
        readLocalBackupFile: async () => new Uint8Array([1, 2, 3]),
      },
      '@/modules/local-backup/utils/backup-format': sharedBackupImports,
      './backup-attachments.service': sharedBackupImports,
      './create-local-backup.service': {
        createLocalBackup: async () => {
          events.push('createSafetyBackup');
          return { attachmentCoverage: options.safetyCoverage ?? 'included' };
        },
      },
      './local-backup-events': eventsModule,
    },
  );

  const driveRestoreService = loadTs(
    'src/modules/google-drive-backup/services/restore-google-drive-backup.service.ts',
    {
      '@/infrastructure/database': databaseModule,
      '@/infrastructure/sync': syncModule,
      '@/modules/onboarding': onboardingModule,
      '@/modules/local-backup': sharedBackupImports,
      './google-drive-auth.service': {
        restoreGoogleDriveSession: async () => ({ email: 'user@example.com' }),
        withGoogleDriveAccessToken: async (fn) => fn('token'),
      },
    },
  );

  function createHookHarness() {
    const slots = [];
    let cursor = 0;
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
      useEffect: () => {},
    };
    const hookModule = loadTs('src/modules/local-backup/hooks/use-local-backup.ts', {
      react,
      'expo-router': {
        useFocusEffect: () => {},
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
      '@/modules/local-backup/repositories/local-backup-settings.repository': {
        DEFAULT_AUTOMATIC_BACKUP_CONFIG: {
          enabled: false,
          frequency: 'daily',
          timeOfDay: '02:00',
          weekday: 0,
          dayOfMonth: 1,
        },
        getAutomaticBackupConfig: () => ({
          enabled: false,
          frequency: 'daily',
          timeOfDay: '02:00',
          weekday: 0,
          dayOfMonth: 1,
        }),
      },
      '@/modules/local-backup/repositories/local-backup-files.repository': {
        listLocalBackupFiles: async () => [],
        getLatestLocalBackupSummary: async () => ({ latestBackup: null, totalCount: 0 }),
      },
      '@/modules/local-backup/services/configure-automatic-local-backup.service': {
        configureAutomaticLocalBackup: async () => {},
      },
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
      '@/modules/local-backup/services/restore-local-backup.service': localRestoreService,
      '@/modules/local-backup/services/share-local-backup.service': {
        shareLocalBackup: async () => {},
      },
      '@/modules/local-backup/utils/portable-backup': {
        isRecoverableAttachmentBackupError: () => false,
      },
    });
    return () => {
      cursor = 0;
      return hookModule.useLocalBackup();
    };
  }

  t.after(() => {
    for (const handle of handles) {
      if (!handle.closed) {
        try {
          handle.native.close();
        } catch {}
      }
    }
    const absolute = path.resolve(directory);
    assert.equal(path.dirname(absolute), path.resolve(os.tmpdir()));
    assert.ok(path.basename(absolute).startsWith('finance-lbf01-'));
    fs.rmSync(absolute, { recursive: true, force: true });
  });

  return {
    snapshotApi,
    localRestoreService,
    driveRestoreService,
    coordinator,
    faults,
    events,
    createHookHarness,
    balance: () =>
      live.native.prepare('SELECT sum(amount) AS amount FROM transactions').get().amount,
    get stats() {
      return {
        announced,
        finalized,
        baselineCleared,
        conflictCleared,
        cancelDebounceCount,
        savedConfigs,
        runtimeStatuses,
      };
    },
    resetFaultsForRetry() {
      faults.clear();
      deserializations = 0;
      phase = 'preflight';
    },
  };
}

for (const closePoint of ['candidate.close', 'recovery.close']) {
  test(`LB-F01: local restore with ${closePoint} failure after publication resolves with warning notice and completes housekeeping`, async (t) => {
    const env = createRestoreHarness(t);
    env.faults.set(closePoint, new Error(`${closePoint} failed`));

    const renderBeforeRemount = env.createHookHarness();
    const initialState = renderBeforeRemount();
    const ok = await initialState.restoreBackup(
      { name: 'backup.kfb', uri: 'file:///backup.kfb', createdAt: new Date(), passwordProtected: false },
      null,
    );
    await new Promise((resolve) => setTimeout(resolve, 10));

    assert.equal(ok, true, 'Published restore must not report failure to caller hook');
    assert.equal(renderBeforeRemount().notice, null, 'Caller hook must not show a false Backup failed error');
    assert.equal(env.balance(), 2000, 'Incoming ledger must be live');
    assert.equal(env.snapshotApi.isDatabaseReplacing(), false);
    assert.equal(env.stats.finalized, 1, 'Workspace onboarding alignment must still run');
    assert.equal(env.stats.baselineCleared, 1, 'Quick Sync baseline must still be cleared');
    assert.equal(env.stats.conflictCleared, 1, 'Quick Sync conflict must still be cleared');
    assert.equal(env.stats.announced, 1, 'Exactly one replacement announcement must fire');

    // Simulate DatabaseProvider remounting LocalBackupScreen.
    const renderAfterRemount = env.createHookHarness();
    const remountedNotice = renderAfterRemount().notice;
    assert.ok(remountedNotice, 'Remounted screen must receive a truthful post-restore notice');
    assert.equal(remountedNotice.variant, 'warning');
    assert.match(remountedNotice.message, /was restored and is now active/);
    assert.match(remountedNotice.message, /temporary database cleanup could not finish/);
    assert.equal(env.localRestoreService.consumeLocalRestoreNotice(), null, 'Notice is consumed once');

    // Subsequent snapshot/restore operations remain unblocked.
    env.resetFaultsForRetry();
    await env.snapshotApi.createDatabaseSnapshot();
  });
}

test('LB-F01: post-publication finalizeRestoredWorkspace failure still clears Quick Sync baseline and reports warning', async (t) => {
  const env = createRestoreHarness(t);
  env.faults.set('finalizeRestoredWorkspace', new Error('onboarding write busy'));

  await env.localRestoreService.restoreLocalBackup('file:///backup.kfb', null);
  await new Promise((resolve) => setTimeout(resolve, 10));

  assert.equal(env.balance(), 2000);
  assert.equal(env.stats.baselineCleared, 1);
  assert.equal(env.stats.conflictCleared, 1);
  assert.equal(env.stats.announced, 1);

  const notice = env.localRestoreService.consumeLocalRestoreNotice();
  assert.ok(notice);
  assert.equal(notice.variant, 'warning');
  assert.match(notice.message, /was restored and is now active/);
  assert.match(notice.message, /workspace setup alignment could not finish/);
});

test('LB-F01: post-publication saveQuickSyncConfig failure still clears conflict/baseline and reports warning', async (t) => {
  const env = createRestoreHarness(t);
  env.faults.set('saveQuickSyncConfig', new Error('settings busy'));

  await env.localRestoreService.restoreLocalBackup('file:///backup.kfb', null);
  await new Promise((resolve) => setTimeout(resolve, 10));

  assert.equal(env.balance(), 2000);
  assert.equal(env.stats.finalized, 1);
  assert.equal(env.stats.baselineCleared, 1);
  assert.equal(env.stats.conflictCleared, 1);
  assert.equal(env.stats.announced, 1);

  const notice = env.localRestoreService.consumeLocalRestoreNotice();
  assert.ok(notice);
  assert.equal(notice.variant, 'warning');
  assert.match(notice.message, /was restored and is now active/);
  assert.match(notice.message, /Quick Sync settings could not be fully reset/);
});

test('LB-F01: pre-publication rollback failure keeps original ledger, does not remount, and reports error', async (t) => {
  const env = createRestoreHarness(t);
  env.faults.set('migrate', new Error('migration failed'));

  const renderHook = env.createHookHarness();
  const ok = await renderHook().restoreBackup(
    { name: 'backup.kfb', uri: 'file:///backup.kfb', createdAt: new Date(), passwordProtected: false },
    null,
  );
  await new Promise((resolve) => setTimeout(resolve, 10));

  assert.equal(ok, false);
  assert.equal(env.balance(), 1000, 'Original ledger must remain live after clean rollback');
  assert.equal(env.stats.announced, 0, 'Clean pre-publication rollback must not trigger spurious remount');
  assert.equal(env.stats.finalized, 0);
  assert.equal(env.stats.baselineCleared, 0);
  assert.equal(env.localRestoreService.consumeLocalRestoreNotice(), null);
  assert.equal(renderHook().notice?.variant, 'error');
  assert.match(renderHook().notice?.message ?? '', /migration failed/);

  // Safe retry succeeds cleanly.
  env.resetFaultsForRetry();
  const retryOk = await renderHook().restoreBackup(
    { name: 'backup.kfb', uri: 'file:///backup.kfb', createdAt: new Date(), passwordProtected: false },
    null,
  );
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(retryOk, true);
  assert.equal(env.balance(), 2000);
  assert.equal(env.stats.announced, 1);
  assert.equal(env.localRestoreService.consumeLocalRestoreNotice()?.variant, 'success');
});

test('LB-F01: catastrophic rollback failure announces remount and preserves error notice across remount', async (t) => {
  const env = createRestoreHarness(t);
  env.faults.set('migrate', new Error('migration failed'));
  env.faults.set('copy.rollback', new Error('rollback copy failed'));

  await assert.rejects(
    env.localRestoreService.restoreLocalBackup('file:///backup.kfb', null),
    /safety backup/,
  );
  await new Promise((resolve) => setTimeout(resolve, 10));

  assert.equal(env.stats.announced, 1, 'Uncertain DB state after failed rollback must still remount');
  const notice = env.localRestoreService.consumeLocalRestoreNotice();
  assert.ok(notice);
  assert.equal(notice.variant, 'error');
  assert.match(notice.message, /safety backup/);
});

test('LB-F01: shared Google Drive restore with handle-close failure resolves with warning notice and clears baseline', async (t) => {
  const env = createRestoreHarness(t);
  env.faults.set('candidate.close', new Error('candidate close failed'));

  await env.driveRestoreService.restoreGoogleDriveBackup('drive-file-1', null);
  await new Promise((resolve) => setTimeout(resolve, 10));

  assert.equal(env.balance(), 2000);
  assert.equal(env.stats.finalized, 1);
  assert.equal(env.stats.baselineCleared, 1);
  assert.equal(env.stats.announced, 1);

  const notice = env.driveRestoreService.consumeRestoreNotice();
  assert.ok(notice);
  assert.equal(notice.variant, 'warning');
  assert.match(notice.message, /was restored and is now active/);
  assert.match(notice.message, /temporary database cleanup could not finish/);
});

test('LB-F01: concurrent invalidation during local publication still aligns workspace, quarantines sync, and leaves truthful warning notice', async (t) => {
  const env = createRestoreHarness(t);
  let triggered = false;
  const origPush = env.events.push.bind(env.events);
  env.events.push = (...args) => {
    if (!triggered && args[0] === 'live.published.checkpoint') {
      triggered = true;
      env.coordinator.invalidateQuickSyncOperations();
    }
    return origPush(...args);
  };

  await assert.rejects(
    env.localRestoreService.restoreLocalBackup('file:///backup.kfb', null),
    /superseded/,
  );
  await new Promise((resolve) => setTimeout(resolve, 10));

  assert.equal(env.balance(), 2000);
  assert.equal(env.stats.finalized, 1, 'Workspace alignment must still run before superseding');
  assert.equal(env.stats.savedConfigs.at(-1)?.enabled, false);
  assert.equal(env.stats.runtimeStatuses.at(-1), 'disabled');
  assert.equal(env.stats.announced, 1);
  const notice = env.localRestoreService.consumeLocalRestoreNotice();
  assert.ok(notice, 'Remounted screen must receive a truthful warning notice after superseded publication');
  assert.equal(notice.variant, 'warning');
  assert.match(notice.message, /was restored and is now active/);
  assert.match(notice.message, /Quick Sync was paused/);
});
