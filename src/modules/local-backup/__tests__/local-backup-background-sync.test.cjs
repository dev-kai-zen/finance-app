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

function loadTs(relativePath, imports) {
  const exports = {};
  const code = ts.transpileModule(
    fs.readFileSync(path.join(root, relativePath), 'utf8'),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    },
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
    Array,
    Set,
    setTimeout,
    clearTimeout,
    require(name) {
      assert.ok(name in imports, `Unexpected import ${name} in ${relativePath}`);
      return imports[name];
    },
  });
  return exports;
}

function createEnvironment(options = {}) {
  const eventsModule = loadTs(
    'src/modules/local-backup/services/local-backup-events.ts',
    {},
  );

  let storedFiles = options.initialFiles ? [...options.initialFiles] : [];
  let listCalls = 0;
  let listHandler = options.listHandler ?? (async () => [...storedFiles]);
  let saveHandler = options.saveHandler ?? (async (_bytes, createdAt, kind) => {
    const file = {
      id: `file:///${kind}-${storedFiles.length + 1}.kfb`,
      uri: `file:///${kind}-${storedFiles.length + 1}.kfb`,
      name: `kaizen-finance-${kind}-${storedFiles.length + 1}.kfb`,
      createdAt,
      size: 2048,
      kind,
      passwordProtected: false,
      attachmentCoverage: 'included',
      valid: true,
    };
    storedFiles = [file, ...storedFiles];
    return file;
  });
  let pruneAutomaticHandler = options.pruneAutomaticHandler ?? (async () => {});
  let config = {
    enabled: true,
    frequency: 'daily',
    timeOfDay: '02:00',
    weekday: 0,
    dayOfMonth: 1,
  };
  let isPro = true;
  let isPersonal = true;
  let replacementGen = 1;
  const dbReplacementListeners = new Set();

  const filesRepo = {
    listLocalBackupFiles: async () => {
      listCalls += 1;
      return listHandler(listCalls);
    },
    getLatestLocalBackupSummary: async () => {
      listCalls += 1;
      const items = await listHandler(listCalls);
      return {
        latestBackup: items.find((f) => f.valid) ?? null,
        totalCount: items.length,
      };
    },
    saveLocalBackupFile: async (bytes, createdAt, kind) =>
      saveHandler(bytes, createdAt, kind),
    deleteLocalBackupFile: (uri) => {
      storedFiles = storedFiles.filter((f) => f.uri !== uri);
    },
    deleteAllLocalBackupFiles: () => {
      storedFiles = [];
    },
    pruneAutomaticLocalBackups: async (retain) => pruneAutomaticHandler(retain),
    pruneSafetyLocalBackups: async () => {},
  };

  const settingsRepo = {
    DEFAULT_AUTOMATIC_BACKUP_CONFIG: {
      enabled: false,
      frequency: 'daily',
      timeOfDay: '02:00',
      weekday: 0,
      dayOfMonth: 1,
    },
    getAutomaticBackupConfig: () => ({ ...config }),
    normalizeAutomaticBackupConfig: (c) => ({ ...c }),
    saveAutomaticBackupConfig: (c) => {
      config = { ...c };
      return { ...config };
    },
  };

  const createLocalBackupService = loadTs(
    'src/modules/local-backup/services/create-local-backup.service.ts',
    {
      '@/modules/local-backup/repositories/local-backup-files.repository': filesRepo,
      './create-backup-archive.service': {
        createBackupArchive: async (_passphrase, createdAt = new Date(), opts) => {
          opts?.assertCurrent?.();
          if (options.archiveHandler) {
            return options.archiveHandler(opts);
          }
          return {
            bytes: new Uint8Array([1, 2, 3]),
            createdAt,
            attachmentCoverage: 'included',
          };
        },
      },
      '@/infrastructure/telemetry': { logTelemetryEvent: () => {} },
      './local-backup-events': eventsModule,
    },
  );

  const deleteLocalBackupService = loadTs(
    'src/modules/local-backup/services/delete-local-backup.service.ts',
    {
      '@/modules/local-backup/repositories/local-backup-files.repository': filesRepo,
      './local-backup-events': eventsModule,
    },
  );

  const automaticService = loadTs(
    'src/modules/local-backup/services/automatic-local-backup.service.ts',
    {
      '@/infrastructure/database': {
        isDatabaseReplacing: () => false,
      },
      '@/infrastructure/sync': {
        getReplacementOperationGeneration: () => replacementGen,
        isQuickSyncReplacementPending: () => false,
        isReplacementOperationCurrent: (token) => token === replacementGen,
        trackQuickSyncOperation: (promise) => promise,
      },
      '@/modules/onboarding': {
        isPersonalWorkspace: () => isPersonal,
      },
      '@/modules/local-backup/repositories/local-backup-files.repository': filesRepo,
      '@/modules/local-backup/repositories/local-backup-settings.repository': settingsRepo,
      '@/modules/local-backup/utils/automatic-backup-schedule': {
        isAutomaticBackupDue: () => true,
      },
      '@/modules/pro': {
        getCurrentProStatus: () => ({ isPro }),
      },
      './create-local-backup.service': createLocalBackupService,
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

  const configureService = loadTs(
    'src/modules/local-backup/services/configure-automatic-local-backup.service.ts',
    {
      '@/infrastructure/database': {
        db: { transaction: (fn) => fn({}) },
      },
      '@/infrastructure/sync': {
        queueDebouncedQuickSync: () => {},
      },
      '@/modules/local-backup/repositories/local-backup-settings.repository': settingsRepo,
      '@/modules/pro': {
        getCurrentProStatus: () => ({ isPro }),
      },
      './automatic-local-backup.service': automaticService,
      './local-backup-events': eventsModule,
    },
  );

  function mountHook({ deferPaint = false } = {}) {
    const slots = [];
    let cursor = 0;
    let effectCleanups = [];
    let focusCleanup = null;
    let focusCallback = null;
    let effectsMounted = false;
    let pendingPaintCallbacks = [];
    let cancelledPaints = 0;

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
      useCallback(fn) {
        return fn;
      },
      useEffect(fn) {
        if (!effectsMounted) {
          const cleanup = fn();
          if (typeof cleanup === 'function') effectCleanups.push(cleanup);
        }
      },
    };

    const hookModule = loadTs('src/modules/local-backup/hooks/use-local-backup.ts', {
      react,
      'expo-router': {
        useFocusEffect(fn) {
          focusCallback = fn;
        },
      },
      '@/infrastructure/database': {
        subscribeToDatabaseReplacement(listener) {
          dbReplacementListeners.add(listener);
          return () => dbReplacementListeners.delete(listener);
        },
      },
      '@/utils/schedule-after-paint': {
        scheduleAfterPaint(fn) {
          if (!deferPaint) {
            fn();
            return () => {};
          }
          let cancelled = false;
          const item = {
            run() {
              if (!cancelled) fn();
            },
          };
          pendingPaintCallbacks.push(item);
          return () => {
            if (!cancelled) {
              cancelled = true;
              cancelledPaints += 1;
            }
          };
        },
      },
      '@/modules/local-backup/repositories/local-backup-settings.repository': settingsRepo,
      '@/modules/local-backup/repositories/local-backup-files.repository': filesRepo,
      '@/modules/local-backup/services/configure-automatic-local-backup.service': configureService,
      '@/modules/local-backup/services/create-local-backup.service': createLocalBackupService,
      '@/modules/local-backup/services/delete-local-backup.service': deleteLocalBackupService,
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

    const render = () => {
      cursor = 0;
      const result = hookModule.useLocalBackup({ listVisible: true });
      effectsMounted = true;
      return result;
    };

    const focus = () => {
      if (focusCleanup) {
        focusCleanup();
        focusCleanup = null;
      }
      const cleanup = focusCallback?.();
      focusCleanup = typeof cleanup === 'function' ? cleanup : null;
    };

    const blur = () => {
      if (focusCleanup) {
        focusCleanup();
        focusCleanup = null;
      }
    };

    const unmount = () => {
      blur();
      for (const cleanup of effectCleanups) cleanup();
      effectCleanups = [];
    };

    const flushPaint = () => {
      const queued = pendingPaintCallbacks;
      pendingPaintCallbacks = [];
      for (const item of queued) item.run();
    };

    return {
      render,
      focus,
      blur,
      unmount,
      flushPaint,
      get cancelledPaints() {
        return cancelledPaints;
      },
    };
  }

  return {
    eventsModule,
    createLocalBackupService,
    deleteLocalBackupService,
    automaticService,
    clearStorageService,
    configureService,
    mountHook,
    setListHandler(fn) {
      listHandler = fn;
    },
    setSaveHandler(fn) {
      saveHandler = fn;
    },
    setPruneAutomaticHandler(fn) {
      pruneAutomaticHandler = fn;
    },
    announceDbReplacement() {
      replacementGen += 1;
      for (const listener of dbReplacementListeners) listener();
    },
    get listCalls() {
      return listCalls;
    },
    get storedFiles() {
      return storedFiles;
    },
  };
}

test('LB-F06: no duplicate mount+focus query, refreshes once on external safety/automatic backups, and avoids self-echo double refresh', async () => {
  const env = createEnvironment();
  const h = env.mountHook();

  h.render();
  h.focus();
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(env.listCalls, 1, 'Initial focus must execute strictly one list read');

  // External safety backup (e.g., Data Import) updates mounted manager once
  await env.createLocalBackupService.createLocalBackup(null, 'safety');
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(env.listCalls, 2);
  let state = h.render();
  assert.equal(state.backups.length, 1);
  assert.equal(state.backups[0].kind, 'safety');

  // Background automatic backup updates mounted manager and records succeeded status
  const autoCreated = await env.automaticService.runAutomaticLocalBackupIfDue();
  assert.ok(autoCreated);
  await new Promise((r) => setTimeout(r, 0));
  // automaticService calls listLocalBackupFiles once (due check) + once (prune), plus 1 hook refresh
  state = h.render();
  assert.equal(state.backups.length, 2);
  assert.equal(state.backups[0].kind, 'automatic');
  assert.equal(state.automaticStatus.status, 'succeeded');

  // Manager-owned manual create must not self-echo into a duplicate list refresh
  const callsBeforeCreate = env.listCalls;
  const createdOk = await state.createBackup(null);
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(createdOk, true);
  assert.equal(
    env.listCalls - callsBeforeCreate,
    1,
    'Manager-owned create should refresh strictly once without self-echo',
  );

  h.unmount();
});

test('LB-F06: automatic backup archive save stays distinct from automatic pruning failure', async () => {
  const env = createEnvironment({
    pruneAutomaticHandler: async () => {
      throw new Error('Could not remove expired copy');
    },
  });
  const h = env.mountHook();
  h.render();
  h.focus();
  await new Promise((r) => setTimeout(r, 0));

  const saved = await env.automaticService.runAutomaticLocalBackupIfDue();
  assert.ok(saved, 'Saved automatic archive must still resolve even when pruning throws');
  await new Promise((r) => setTimeout(r, 0));

  const state = h.render();
  assert.equal(state.backups.length, 1);
  assert.equal(state.backups[0].kind, 'automatic');
  assert.equal(state.automaticStatus.status, 'warning');
  assert.match(state.automaticStatus.message, /older automatic copies/i);

  h.unmount();
});

test('LB-F06: processor failure while unmounted persists to next manager mount and clears on dismiss, storage clear, or DB replacement', async () => {
  const env = createEnvironment({
    saveHandler: async () => {
      throw new Error('There is not enough device storage to save this backup.');
    },
  });

  // Trigger automatic failure while NO manager screen is mounted
  await assert.rejects(
    env.automaticService.runAutomaticLocalBackupIfDue(),
    /not enough device storage/i,
  );

  // Open manager later: stored failure is immediately visible
  const h = env.mountHook();
  let state = h.render();
  h.focus();
  assert.equal(state.automaticStatus.status, 'failed');
  assert.match(state.automaticStatus.message, /not enough device storage/i);

  // Dismiss clears status
  state.dismissAutomaticStatus();
  state = h.render();
  assert.equal(state.automaticStatus.status, 'idle');
  assert.equal(state.automaticStatus.message, null);

  // Re-trigger failure, then announce DB replacement (restore remount)
  await assert.rejects(
    env.automaticService.runAutomaticLocalBackupIfDue(),
    /not enough device storage/i,
  );
  state = h.render();
  assert.equal(state.automaticStatus.status, 'failed');

  env.announceDbReplacement();
  await new Promise((r) => setTimeout(r, 0));
  state = h.render();
  assert.equal(state.automaticStatus.status, 'idle');

  // Re-trigger failure, then clear storage
  await assert.rejects(
    env.automaticService.runAutomaticLocalBackupIfDue(),
    /not enough device storage/i,
  );
  env.clearStorageService.clearLocalBackupStorage();
  state = h.render();
  assert.equal(state.automaticStatus.status, 'idle');

  h.unmount();
});

test('LB-F06: focus/blur cancels pending scheduled refresh, skips blurred updates, and coalesces on refocus', async () => {
  const inFlight = deferred();
  const env = createEnvironment();
  const h = env.mountHook({ deferPaint: true });

  h.render();
  h.focus();
  assert.equal(env.listCalls, 0, 'Focus refresh waits for scheduleAfterPaint');

  // Blur before paint fires: pending scheduleAfterPaint is cancelled
  h.blur();
  assert.equal(h.cancelledPaints, 1);
  h.flushPaint();
  assert.equal(env.listCalls, 0, 'Cancelled paint must not invoke listLocalBackupFiles');

  // External backup while blurred does zero background reads
  await env.createLocalBackupService.createLocalBackup(null, 'safety');
  h.flushPaint();
  assert.equal(env.listCalls, 0);

  // Refocus runs one coalesced load after paint and picks up the new safety backup
  h.focus();
  h.flushPaint();
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(env.listCalls, 1);
  let state = h.render();
  assert.equal(state.backups.length, 1);

  // Blur while an in-flight read is still pending: late result must be discarded
  env.setListHandler(() => inFlight.promise);
  void state.refresh();
  h.blur();
  inFlight.resolve([]);
  await new Promise((r) => setTimeout(r, 0));
  state = h.render();
  assert.equal(state.backups.length, 1, 'Stale blurred read must not overwrite rows');

  h.unmount();
});

test('LB-F06: list read failure exposes listError, retains previously loaded rows, and recovers on Retry', async () => {
  const initialFile = {
    id: 'file:///existing.kfb',
    uri: 'file:///existing.kfb',
    name: 'kaizen-finance-manual-existing.kfb',
    createdAt: new Date('2026-11-30T10:00:00Z'),
    size: 4096,
    kind: 'manual',
    passwordProtected: false,
    attachmentCoverage: 'included',
    valid: true,
  };
  let failList = true;
  const env = createEnvironment({
    initialFiles: [initialFile],
    listHandler: async () => {
      if (failList) throw new Error('Storage temporarily unavailable');
      return [...env.storedFiles];
    },
  });

  const h = env.mountHook();
  h.render();
  h.focus();
  await new Promise((r) => setTimeout(r, 0));

  // Initial load failure sets listError without faking a clean empty state
  let state = h.render();
  assert.equal(state.backups.length, 0);
  assert.equal(state.listError, 'Storage temporarily unavailable');
  assert.equal(state.operation, 'idle');

  // Retry succeeds and clears listError
  failList = false;
  const retryOk = await state.refresh();
  assert.equal(retryOk, true);
  state = h.render();
  assert.equal(state.backups.length, 1);
  assert.equal(state.listError, null);

  // Subsequent refresh failure retains existing rows while setting listError
  failList = true;
  const secondRefresh = await state.refresh();
  assert.equal(secondRefresh, false);
  state = h.render();
  assert.equal(state.backups.length, 1, 'Existing rows must be retained on refresh failure');
  assert.equal(state.backups[0].id, initialFile.id);
  assert.equal(state.listError, 'Storage temporarily unavailable');

  h.unmount();
});

test('LB-F06: successful createBackup and removeBackup keep list refresh failure visible instead of overwriting with success', async () => {
  let failList = false;
  const env = createEnvironment({
    listHandler: async () => {
      if (failList) throw new Error('Directory busy');
      return [...env.storedFiles];
    },
  });

  const h = env.mountHook();
  h.render();
  h.focus();
  await new Promise((r) => setTimeout(r, 0));

  // Create succeeds, post-save refresh fails
  failList = true;
  let state = h.render();
  const createdOk = await state.createBackup(null);
  assert.equal(createdOk, true);
  state = h.render();
  assert.equal(state.listError, 'Directory busy');
  assert.equal(state.notice?.variant, 'warning');
  assert.match(state.notice?.message ?? '', /was saved.*could not be refreshed/i);

  // Retry loads the newly created backup
  failList = false;
  assert.equal(await state.refresh(), true);
  state = h.render();
  assert.equal(state.backups.length, 1);
  assert.equal(state.listError, null);

  // Delete succeeds, post-delete refresh fails
  failList = true;
  const deletedOk = await state.removeBackup(state.backups[0]);
  assert.equal(deletedOk, true);
  state = h.render();
  assert.equal(state.listError, 'Directory busy');
  assert.equal(state.notice?.variant, 'warning');
  assert.match(state.notice?.message ?? '', /deleted.*could not be refreshed/i);

  h.unmount();
});

test('LB-F06: cancelled automatic backup does not record a false failed status', async () => {
  const gate = deferred();
  const env = createEnvironment({
    archiveHandler: async (opts) => {
      await gate.promise;
      opts?.assertCurrent?.();
      return {
        bytes: new Uint8Array([1, 2, 3]),
        createdAt: new Date(),
        attachmentCoverage: 'included',
      };
    },
  });

  const pending = env.automaticService.runAutomaticLocalBackupIfDue();
  await new Promise((r) => setTimeout(r, 0));
  env.automaticService.invalidateAutomaticLocalBackups();
  gate.resolve();

  const result = await pending;
  assert.equal(result, null);
  assert.equal(env.eventsModule.getAutomaticBackupStatus().status, 'idle');
});
