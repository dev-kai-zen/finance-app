const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const root = path.resolve(__dirname, '../../../..');

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}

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
    Map,
    Error,
    Date,
    Uint8Array,
    TextDecoder,
    setTimeout,
    clearTimeout,
    console,
    ...globals,
    require(name) {
      assert.ok(name in imports, `Unexpected import ${name} in ${relativePath}`);
      return imports[name];
    },
  });
  return exports;
}

function createIsolationHarness() {
  const events = [];
  const savedFiles = [];
  let pruneCount = 0;
  let telemetryCount = 0;
  let settingsReadCount = 0;
  let isPro = true;
  let personalWorkspace = true;
  let replacingDepth = 0;
  let snapshotLock = Promise.resolve();
  let config = {
    enabled: true,
    frequency: 'daily',
    timeOfDay: '02:00',
    weekday: 0,
    dayOfMonth: 1,
  };
  let portableGate = null;
  let portableStarted = null;

  const coordinator = loadTs('src/infrastructure/sync/quick-sync-operation-coordinator.ts', {
    './quick-sync-debounce': { cancelDebouncedQuickSync() {} },
    './quick-sync-state': {
      getQuickSyncState: () => ({ status: 'idle', enabled: true }),
      setQuickSyncRuntimeStatus() {},
    },
  });

  async function withDatabaseSnapshotLock(fn) {
    const previous = snapshotLock;
    let release = () => {};
    snapshotLock = new Promise((resolve) => {
      release = resolve;
    });
    try {
      await previous;
      return await fn();
    } finally {
      release();
    }
  }

  const databaseModule = {
    isDatabaseReplacing: () => replacingDepth > 0,
    setDatabaseReplacing(value) {
      replacingDepth = value ? replacingDepth + 1 : Math.max(0, replacingDepth - 1);
    },
    withDatabaseSnapshotLock,
    async createDatabaseSnapshot() {
      return withDatabaseSnapshotLock(async () => {
        events.push('snapshot.create');
        return new Uint8Array([1, 2, 3, 4]);
      });
    },
    async replaceDatabaseFromSnapshot() {
      return withDatabaseSnapshotLock(async () => {
        events.push('db.replace');
        return { cleanupErrors: [] };
      });
    },
    announceDatabaseReplacement() {
      events.push('db.announce');
    },
    sqliteDatabase: {
      getFirstSync: () => ({ foreign_keys: 1 }),
      execSync() {},
    },
    db: {
      transaction(fn) {
        return fn({});
      },
    },
    runSafeMigrations: async () => {},
  };

  const syncModule = {
    ...coordinator,
    cancelDebouncedQuickSync() {},
    clearQuickSyncRemoteTracking() {
      events.push('sync.clearTracking');
    },
    clearQuickSyncRemoteBaselineOnManualRestore() {
      events.push('sync.clearBaseline');
    },
    clearQuickSyncRemoteConflict() {},
    saveQuickSyncConfig() {},
    setQuickSyncRuntimeStatus() {},
    queueDebouncedQuickSync() {
      events.push('sync.queueDebounced');
    },
  };

  const portableBackupModule = {
    isRecoverableAttachmentBackupError: () => false,
  };

  const filesRepo = {
    async listLocalBackupFiles() {
      events.push('files.list');
      return [...savedFiles];
    },
    async saveLocalBackupFile(bytes, createdAt, kind) {
      events.push(`files.save:${kind}`);
      const file = {
        id: `file:///${kind}-${savedFiles.length + 1}.kfb`,
        uri: `file:///${kind}-${savedFiles.length + 1}.kfb`,
        name: `kaizen-finance-${kind}-${savedFiles.length + 1}.kfb`,
        createdAt,
        size: bytes.byteLength,
        kind,
        passwordProtected: false,
        valid: true,
      };
      savedFiles.push(file);
      return file;
    },
    async pruneAutomaticLocalBackups() {
      pruneCount += 1;
      events.push('files.pruneAutomatic');
    },
    async pruneSafetyLocalBackups() {
      events.push('files.pruneSafety');
    },
    deleteAllLocalBackupFiles() {
      events.push('files.deleteAll');
      savedFiles.length = 0;
    },
    async readLocalBackupFile() {
      return new Uint8Array([9, 9, 9]);
    },
  };

  const settingsRepo = {
    normalizeAutomaticBackupConfig(next) {
      return { ...next };
    },
    getAutomaticBackupConfig() {
      settingsReadCount += 1;
      return { ...config };
    },
    saveAutomaticBackupConfig(next) {
      config = { ...next };
      events.push(`settings.save:enabled=${next.enabled}`);
      return { ...config };
    },
  };

  const backupAttachmentsStub = {
    async createPortableSnapshot(snapshot, assertCurrent) {
      assertCurrent?.();
      events.push('portable.start');
      if (portableStarted) portableStarted.resolve();
      if (portableGate) await portableGate.promise;
      assertCurrent?.();
      events.push('portable.done');
      return snapshot;
    },
    prepareBackupRestore: async (backup) => backup.database,
    legacyAttachmentNotice: () => '',
  };

  const backupFormatStub = {
    async createDatabaseBackup(payload) {
      events.push('archive.pack');
      return payload;
    },
    async readDatabaseBackup() {
      return {
        createdAt: new Date('2026-12-01T00:00:00Z'),
        database: new Uint8Array([5, 6, 7]),
        attachments: [],
      };
    },
  };

  const createArchiveService = loadTs(
    'src/modules/local-backup/services/create-backup-archive.service.ts',
    {
      'expo-constants': { expoConfig: { version: '1.8.0' } },
      './backup-attachments.service': backupAttachmentsStub,
      '@/infrastructure/database': databaseModule,
      '@/modules/local-backup/utils/backup-format': backupFormatStub,
      '@/modules/local-backup/utils/portable-backup': portableBackupModule,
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

  const createLocalBackupService = loadTs(
    'src/modules/local-backup/services/create-local-backup.service.ts',
    {
      '@/modules/local-backup/repositories/local-backup-files.repository': filesRepo,
      './create-backup-archive.service': createArchiveService,
      '@/infrastructure/telemetry': {
        logTelemetryEvent() {
          telemetryCount += 1;
        },
      },
      './local-backup-events': eventsModule,
    },
  );

  const onboardingModule = {
    isPersonalWorkspace: () => personalWorkspace,
    finalizeRestoredWorkspace() {
      events.push('onboarding.finalize');
    },
  };

  const proModule = {
    getCurrentProStatus: () => ({ isPro }),
  };

  const automaticService = loadTs(
    'src/modules/local-backup/services/automatic-local-backup.service.ts',
    {
      '@/infrastructure/database': databaseModule,
      '@/infrastructure/sync': syncModule,
      '@/modules/onboarding': onboardingModule,
      '@/modules/local-backup/repositories/local-backup-files.repository': filesRepo,
      '@/modules/local-backup/repositories/local-backup-settings.repository': settingsRepo,
      '@/modules/local-backup/utils/automatic-backup-schedule': {
        isAutomaticBackupDue: () => true,
      },
      '@/modules/pro': proModule,
      './create-local-backup.service': createLocalBackupService,
      './local-backup-events': eventsModule,
    },
  );

  const configureService = loadTs(
    'src/modules/local-backup/services/configure-automatic-local-backup.service.ts',
    {
      '@/infrastructure/database': databaseModule,
      '@/infrastructure/sync': syncModule,
      '@/modules/local-backup/repositories/local-backup-settings.repository': settingsRepo,
      '@/modules/pro': proModule,
      './automatic-local-backup.service': automaticService,
      './local-backup-events': eventsModule,
    },
  );

  const clearStorageService = loadTs(
    'src/modules/local-backup/services/clear-local-backup-storage.service.ts',
    {
      '../repositories/local-backup-files.repository': filesRepo,
      './automatic-local-backup.service': automaticService,
      './local-backup-events': eventsModule,
    },
  );

  const restoreService = loadTs(
    'src/modules/local-backup/services/restore-local-backup.service.ts',
    {
      '@/infrastructure/database': databaseModule,
      '@/infrastructure/sync': syncModule,
      '@/modules/onboarding': onboardingModule,
      '@/modules/local-backup/repositories/local-backup-files.repository': filesRepo,
      '@/modules/local-backup/utils/backup-format': backupFormatStub,
      './backup-attachments.service': backupAttachmentsStub,
      './create-local-backup.service': createLocalBackupService,
      './local-backup-events': eventsModule,
    },
  );

  const resetService = loadTs(
    'src/modules/settings/services/reset-app-data.service.ts',
    {
      'expo-sqlite': {},
      'drizzle-orm/expo-sqlite': {},
      '../../../../drizzle/migrations': {},
      '@/infrastructure/database/schema': {},
      '@/infrastructure/database': databaseModule,
      '@/infrastructure/sync': syncModule,
      '../repositories/reset-data.repository': {
        deleteAllUserData() {
          events.push('reset.deleteRows');
        },
      },
      './experience-preferences.service': {
        invalidateExperiencePreferencesCache() {},
      },
      '@/modules/google-drive-backup': {
        resetGoogleDriveConnectionForAppReset: async () => {
          events.push('reset.disconnectDrive');
        },
      },
      '@/modules/local-backup': {
        clearLocalBackupStorage: clearStorageService.clearLocalBackupStorage,
      },
      '@/modules/notes': {
        clearNoteAttachmentStorage() {},
        invalidateNoteWorkspaceWrites() {},
      },
      '@/modules/transactions': { clearTransactionAttachmentStorage() {} },
      '@/modules/security': {
        clearAllSecurityCredentials: async () => {},
        appLockLifecycle: { unlock() {} },
      },
    },
  );

  return {
    coordinator,
    automaticService,
    configureService,
    clearStorageService,
    restoreService,
    resetService,
    events,
    savedFiles,
    pausePortable() {
      portableStarted = deferred();
      portableGate = deferred();
      return { started: portableStarted.promise, release: () => portableGate.resolve() };
    },
    setPro(next) {
      isPro = next;
    },
    setPersonalWorkspace(next) {
      personalWorkspace = next;
    },
    get config() {
      return config;
    },
    get stats() {
      return {
        pruneCount,
        telemetryCount,
        settingsReadCount,
        replacingDepth,
      };
    },
  };
}

test('LB-F02: resetAppData drains an in-flight automatic backup and prevents old workspace files from being saved after reset', async () => {
  const env = createIsolationHarness();
  const gate = env.pausePortable();

  const autoPromise = env.automaticService.runAutomaticLocalBackupIfDue();
  await gate.started;

  // Start reset while automatic backup already serialized old snapshot and is packing attachments.
  const resetPromise = env.resetService.resetAppData();
  await Promise.resolve();

  // Reset must wait for the tracked automatic job to drain before mutating DB or deleting files.
  assert.equal(env.events.includes('reset.deleteRows'), false);
  assert.equal(env.coordinator.isQuickSyncReplacementPending(), true);

  gate.release();
  const [autoResult] = await Promise.all([autoPromise, resetPromise]);
  await new Promise((resolve) => setTimeout(resolve, 10));

  assert.equal(autoResult, null, 'Cancelled automatic backup must resolve to null');
  assert.deepEqual(env.savedFiles, [], 'No old-workspace archive may survive or appear after reset');
  assert.equal(env.stats.pruneCount, 0, 'Cancelled job must not run retention pruning');
  assert.equal(env.stats.telemetryCount, 0, 'Cancelled job must not log backup_performed');
  assert.equal(env.events.includes('files.save:automatic'), false);
  assert.equal(env.events.includes('reset.deleteRows'), true);
  assert.equal(env.events.includes('files.deleteAll'), true);
  assert.equal(env.stats.replacingDepth, 0);
  assert.equal(env.coordinator.isQuickSyncReplacementPending(), false);
});

test('LB-F02: restoreLocalBackup drains an in-flight automatic backup without deadlock and blocks stale archive/pruning', async () => {
  const env = createIsolationHarness();
  const gate = env.pausePortable();

  const autoPromise = env.automaticService.runAutomaticLocalBackupIfDue();
  await gate.started;

  const restorePromise = env.restoreService.restoreLocalBackup('file:///incoming.kfb', null);
  await Promise.resolve();

  // Restore must wait for the automatic job to drain before creating its safety copy or replacing DB.
  assert.equal(env.events.includes('db.replace'), false);

  gate.release();
  const [autoResult] = await Promise.all([autoPromise, restorePromise]);
  await new Promise((resolve) => setTimeout(resolve, 10));

  assert.equal(autoResult, null);
  assert.equal(env.events.includes('files.save:automatic'), false, 'Old automatic backup must not publish');
  assert.equal(env.events.includes('files.save:safety'), true, 'Pre-restore safety copy must still be saved');
  assert.equal(env.events.includes('db.replace'), true, 'Restore must complete cleanly with no lock inversion');
  assert.equal(env.stats.pruneCount, 0, 'Old automatic job must not prune backups in restored workspace');
  assert.equal(env.savedFiles.length, 1);
  assert.equal(env.savedFiles[0].kind, 'safety');
});

test('LB-F02: disabling automatic backups mid-flight cancels publication, and re-enabling starts a fresh run cleanly', async () => {
  const env = createIsolationHarness();
  const gate = env.pausePortable();

  const firstRun = env.automaticService.runAutomaticLocalBackupIfDue();
  await gate.started;

  // User turns automatic backups OFF while firstRun is packing.
  env.configureService.configureAutomaticLocalBackup({
    ...env.config,
    enabled: false,
  });

  // Re-enable immediately before firstRun settles to verify coalescing does not return stale null.
  const reEnabled = env.configureService.configureAutomaticLocalBackup({
    ...env.config,
    enabled: true,
  });

  gate.release();
  const firstResult = await firstRun;
  await reEnabled.initialBackupPromise;

  assert.equal(firstResult, null, 'Disabled in-flight job must not save');
  assert.equal(env.savedFiles.length, 1, 'Fresh run after re-enabling must save exactly one backup');
  assert.equal(env.stats.pruneCount, 1);
});

test('LB-F02: Pro entitlement loss mid-flight aborts automatic backup before file publication or pruning', async () => {
  const env = createIsolationHarness();
  const gate = env.pausePortable();

  const autoPromise = env.automaticService.runAutomaticLocalBackupIfDue();
  await gate.started;

  env.setPro(false);
  gate.release();

  const result = await autoPromise;
  assert.equal(result, null);
  assert.deepEqual(env.savedFiles, []);
  assert.equal(env.stats.pruneCount, 0);
});

test('LB-F02: leaving personal workspace (e.g. sample mode) mid-flight aborts before saving or pruning', async () => {
  const env = createIsolationHarness();
  const gate = env.pausePortable();

  const autoPromise = env.automaticService.runAutomaticLocalBackupIfDue();
  await gate.started;

  env.setPersonalWorkspace(false);
  gate.release();

  const result = await autoPromise;
  assert.equal(result, null);
  assert.deepEqual(env.savedFiles, []);
  assert.equal(env.stats.pruneCount, 0);
});

test('LB-F02: cloud Quick Sync invalidation does not spuriously cancel an offline local automatic backup', async () => {
  const env = createIsolationHarness();
  const gate = env.pausePortable();

  const autoPromise = env.automaticService.runAutomaticLocalBackupIfDue();
  await gate.started;

  // Disconnecting Google Drive / disabling Quick Sync invalidates cloud ops, not local workspace identity.
  env.coordinator.invalidateQuickSyncOperations();
  gate.release();

  const result = await autoPromise;
  assert.ok(result, 'Offline local automatic backup must still complete');
  assert.equal(env.savedFiles.length, 1);
  assert.equal(env.stats.pruneCount, 1);
});

test('LB-F02: concurrent due calls on the same session coalesce and direct storage clear invalidates active work', async () => {
  const env = createIsolationHarness();
  const gate = env.pausePortable();

  const first = env.automaticService.runAutomaticLocalBackupIfDue();
  const second = env.automaticService.runAutomaticLocalBackupIfDue();
  assert.equal(first, second, 'Same-session due calls must share one active promise');
  await gate.started;

  env.clearStorageService.clearLocalBackupStorage();
  gate.release();

  const [r1, r2] = await Promise.all([first, second]);
  assert.equal(r1, null);
  assert.equal(r2, null);
  assert.deepEqual(env.savedFiles, []);
  assert.equal(env.stats.pruneCount, 0);
});
