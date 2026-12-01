const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const vm = require('node:vm');
const ts = require('typescript');

const root = path.resolve(__dirname, '../../../..');
let fixtureRoot;

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}

function cleanupDir(dir) {
  const target = path.resolve(dir);
  assert.ok(target.startsWith(path.resolve(os.tmpdir()) + path.sep));
  assert.ok(target.includes('finance-lbf07-'));
  fs.rmSync(target, { recursive: true, force: true });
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
    Math,
    Uint8Array,
    DataView,
    TextEncoder,
    TextDecoder,
    JSON,
    setTimeout,
    clearTimeout,
    process: { env: { EXPO_OS: 'android' } },
    require(name) {
      assert.ok(name in imports, `Unexpected import ${name} in ${relativePath}`);
      return imports[name];
    },
  });
  return exports;
}

function makeBackupHeaderBytes(createdAt) {
  const header = Buffer.from(
    JSON.stringify({
      formatVersion: 2,
      createdAt: createdAt.toISOString(),
      appVersion: '1.8.0',
      databaseBytes: 128,
      databaseSha256: '0'.repeat(64),
      protection: { name: 'none' },
    }),
  );
  const prefix = Buffer.alloc(12);
  prefix.write('KAIZENP1');
  prefix.writeUInt32BE(header.length, 8);
  return Buffer.concat([prefix, header, Buffer.alloc(128)]);
}

function createFilesRepoHarness() {
  fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'finance-lbf07-'));
  let fileOpenCount = 0;

  class Directory {
    constructor(...parts) {
      this.uri = path.join(...parts.map((p) => p.uri ?? p));
    }
    get exists() {
      return fs.existsSync(this.uri);
    }
    create() {
      fs.mkdirSync(this.uri, { recursive: true });
    }
    list() {
      if (!this.exists) return [];
      return fs.readdirSync(this.uri).map((name) => new File(this.uri, name));
    }
    delete() {
      cleanupDir(this.uri);
    }
  }

  class File {
    constructor(...parts) {
      this.uri = path.join(...parts.map((p) => p.uri ?? p));
      this.name = path.basename(this.uri);
    }
    get exists() {
      return fs.existsSync(this.uri);
    }
    get size() {
      return fs.statSync(this.uri).size;
    }
    get lastModified() {
      return fs.statSync(this.uri).mtimeMs;
    }
    open(mode) {
      fileOpenCount += 1;
      const fd = fs.openSync(this.uri, mode);
      let offset = 0;
      return {
        readBytes(length) {
          const bytes = Buffer.alloc(length);
          const n = fs.readSync(fd, bytes, 0, length, offset);
          offset += n;
          return bytes.subarray(0, n);
        },
        close() {
          fs.closeSync(fd);
        },
      };
    }
  }

  const Paths = {
    get document() {
      return path.join(fixtureRoot, 'document');
    },
    get cache() {
      return path.join(fixtureRoot, 'cache');
    },
    get availableDiskSpace() {
      return 1024 * 1024 * 1024;
    },
  };

  const backupsDir = path.join(Paths.document, 'local-backups');
  fs.mkdirSync(backupsDir, { recursive: true });

  const backupFormat = loadTs('src/modules/local-backup/utils/backup-format.ts', {
    '@noble/hashes/scrypt.js': { scryptAsync: async () => new Uint8Array(32) },
    '@noble/hashes/utils.js': {
      bytesToHex: () => '0'.repeat(64),
      utf8ToBytes: (s) => new TextEncoder().encode(s),
    },
    'expo-crypto': {},
    './portable-backup': {
      isPortableBackup: () => false,
      unpackPortableBackup: async () => ({}),
      MAX_PORTABLE_BACKUP_BYTES: 32 * 1024 * 1024,
      hashBackupBytes: async () => '0'.repeat(64),
      copyBackupBytes: async () => {},
    },
  });

  const repo = loadTs(
    'src/modules/local-backup/repositories/local-backup-files.repository.ts',
    {
      '../utils/portable-backup': {
        PortableBackupError: Error,
        // Use microtask yield so 1,000-file host benchmark runs deterministically without Windows 15.6ms timer drag
        yieldBackupWork: () => Promise.resolve(),
      },
      'expo-crypto': { randomUUID: () => '12345678-1234-1234-1234-1234567890ab' },
      'expo-file-system': {
        Directory,
        File,
        FileMode: { ReadOnly: 'r' },
        Paths,
      },
      '@/modules/local-backup/utils/backup-format': backupFormat,
    },
  );

  function seedBackups(count, { corruptNewestCount = 0 } = {}) {
    const baseMs = Date.UTC(2026, 0, 1, 0, 0, 0);
    for (let i = 0; i < count; i++) {
      const createdAt = new Date(baseMs + i * 60_000);
      const stamp = createdAt.toISOString().replaceAll(':', '-');
      const suffix = String(i).padStart(8, '0');
      const filePath = path.join(
        backupsDir,
        `kaizen-finance-manual-${stamp}-${suffix}.kfb`,
      );
      const isCorrupt = i >= count - corruptNewestCount;
      fs.writeFileSync(
        filePath,
        isCorrupt ? Buffer.from('NOT-A-VALID-KFB') : makeBackupHeaderBytes(createdAt),
      );
    }
  }

  return {
    repo,
    seedBackups,
    resetOpenCount() {
      fileOpenCount = 0;
    },
    get fileOpenCount() {
      return fileOpenCount;
    },
  };
}

afterEach(() => {
  if (fixtureRoot) cleanupDir(fixtureRoot);
  fixtureRoot = undefined;
});

test('LB-F07: zero synchronous SQLite reads on initial render and strictly one config read after paint; full list stays deferred while modal is closed', async () => {
  let configReads = 0;
  let summaryReads = 0;
  let listReads = 0;
  let pendingPaints = [];

  const slots = [];
  let cursor = 0;
  let effectDeps = [];
  let effectCleanups = [];
  let focusCallback = null;
  let focusCleanup = null;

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
      if (!(idx in slots)) slots[idx] = { current: initial };
      return slots[idx];
    },
    useCallback(fn) {
      return fn;
    },
    useEffect(fn, deps) {
      const idx = cursor++;
      const prev = effectDeps[idx];
      const changed =
        !prev ||
        !deps ||
        deps.length !== prev.length ||
        deps.some((d, i) => !Object.is(d, prev[i]));
      if (changed) {
        if (typeof effectCleanups[idx] === 'function') effectCleanups[idx]();
        effectDeps[idx] = deps;
        effectCleanups[idx] = fn();
      }
    },
  };

  const persistedConfig = {
    enabled: true,
    frequency: 'weekly',
    timeOfDay: '03:30',
    weekday: 2,
    dayOfMonth: 1,
  };
  const latest = {
    id: 'file:///newest.kfb',
    uri: 'file:///newest.kfb',
    name: 'kaizen-finance-manual-newest.kfb',
    createdAt: new Date('2026-12-01T00:00:00Z'),
    size: 4096,
    kind: 'manual',
    passwordProtected: false,
    attachmentCoverage: 'included',
    valid: true,
  };

  let lastListIsCancelled = null;
  let listGate = null;

  const hookModule = loadTs('src/modules/local-backup/hooks/use-local-backup.ts', {
    react,
    'expo-router': {
      useFocusEffect(fn) {
        focusCallback = fn;
      },
    },
    '@/infrastructure/database': {
      subscribeToDatabaseReplacement: () => () => {},
    },
    '@/utils/schedule-after-paint': {
      scheduleAfterPaint(fn) {
        let cancelled = false;
        const item = {
          run() {
            if (!cancelled) fn();
          },
        };
        pendingPaints.push(item);
        return () => {
          cancelled = true;
        };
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
      getAutomaticBackupConfig() {
        configReads += 1;
        return { ...persistedConfig };
      },
    },
    '@/modules/local-backup/repositories/local-backup-files.repository': {
      getLatestLocalBackupSummary: async () => {
        summaryReads += 1;
        return { latestBackup: latest, totalCount: 250 };
      },
      listLocalBackupFiles: async (opts) => {
        listReads += 1;
        lastListIsCancelled = opts?.isCancelled ?? null;
        if (listGate) {
          return listGate.promise;
        }
        return [latest];
      },
    },
    '@/modules/local-backup/services/configure-automatic-local-backup.service': {
      configureAutomaticLocalBackup: (c) => ({ config: c, initialBackupPromise: null }),
    },
    '@/modules/local-backup/services/create-local-backup.service': {
      createLocalBackup: async () => latest,
    },
    '@/modules/local-backup/services/delete-local-backup.service': {
      deleteLocalBackup: () => {},
    },
    '@/modules/local-backup/services/local-backup-events': {
      getAutomaticBackupStatus: () => ({ status: 'idle', message: null, updatedAt: null }),
      clearAutomaticBackupStatus: () => {},
      subscribeToAutomaticBackupStatus: () => () => {},
      subscribeToLocalBackupChanges: () => () => {},
    },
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

  const render = (listVisible) => {
    cursor = 0;
    return hookModule.useLocalBackup({ listVisible });
  };
  const flushPaints = () => {
    const queued = pendingPaints;
    pendingPaints = [];
    for (const item of queued) item.run();
  };

  // 1. Initial render with closed modal: ZERO synchronous SQLite or file reads!
  let state = render(false);
  assert.equal(configReads, 0, 'Initial render must perform 0 synchronous SQLite reads');
  assert.equal(summaryReads, 0);
  assert.equal(listReads, 0);
  assert.equal(state.isConfigLoaded, false);

  // 2. Focus runs after paint: strictly 1 config read + 1 summary read + 0 full list scans
  focusCleanup = focusCallback?.() ?? null;
  assert.equal(configReads, 0, 'Focus work must wait for scheduleAfterPaint');
  flushPaints();
  await new Promise((r) => setTimeout(r, 0));

  state = render(false);
  assert.equal(configReads, 1, 'Exactly one config read after initial focus paint');
  assert.equal(summaryReads, 1, 'Exactly one lightweight summary read');
  assert.equal(listReads, 0, 'Full directory header scan must NOT run while modal is closed');
  assert.equal(state.isConfigLoaded, true);
  assert.equal(state.config.enabled, true);
  assert.equal(state.config.frequency, 'weekly');
  assert.equal(state.latestBackup?.id, latest.id);
  assert.equal(state.totalBackupCount, 250);

  // 3. Opening the Restore modal triggers strictly 1 full list scan; closing mid-scan cancels it
  listGate = deferred();
  render(true);
  flushPaints();
  assert.equal(listReads, 1);
  assert.equal(lastListIsCancelled(), false);

  // Close modal mid-scan -> isCancelled immediately flips true and late resolution is discarded
  render(false);
  assert.equal(lastListIsCancelled(), true, 'Closing modal must cancel active list scan');
  listGate.resolve([latest]);
  await new Promise((r) => setTimeout(r, 0));
  state = render(false);
  assert.equal(state.backups.length, 0, 'Cancelled scan result must not populate closed list');

  // 4. Re-open modal and verify out-of-order list reads discard stale completion
  const olderScan = deferred();
  const newerScan = deferred();
  const newerFile = { ...latest, id: 'file:///even-newer.kfb' };
  listGate = olderScan;
  state = render(true);
  flushPaints();

  listGate = newerScan;
  const secondRefresh = state.refreshList();
  newerScan.resolve([newerFile]);
  await secondRefresh;
  olderScan.resolve([latest]);
  await new Promise((r) => setTimeout(r, 0));

  state = render(true);
  assert.equal(state.backups.length, 1);
  assert.equal(state.backups[0].id, newerFile.id);

  focusCleanup?.();
  for (const cleanup of effectCleanups) {
    if (typeof cleanup === 'function') cleanup();
  }
});

test('LB-F07: getLatestLocalBackupSummary stays O(1) header reads at 10, 100, and 1,000 files and skips corrupt newest copies', async () => {
  for (const count of [10, 100, 1000]) {
    if (fixtureRoot) cleanupDir(fixtureRoot);
    const harness = createFilesRepoHarness();
    harness.seedBackups(count);

    harness.resetOpenCount();
    const summary = await harness.repo.getLatestLocalBackupSummary();
    assert.equal(summary.totalCount, count);
    assert.ok(summary.latestBackup?.valid);
    assert.equal(
      harness.fileOpenCount,
      1,
      `Summary at ${count} files must open strictly 1 header (opened ${harness.fileOpenCount})`,
    );
  }

  // Corrupt newest 2 files out of 100 -> opens 3 headers and returns 3rd-newest valid backup
  cleanupDir(fixtureRoot);
  const harness = createFilesRepoHarness();
  harness.seedBackups(100, { corruptNewestCount: 2 });
  harness.resetOpenCount();
  const summary = await harness.repo.getLatestLocalBackupSummary();
  assert.equal(summary.totalCount, 100);
  assert.ok(summary.latestBackup?.valid);
  assert.equal(harness.fileOpenCount, 3);
});

test('LB-F07: listLocalBackupFiles aborts mid-scan when isCancelled flips true', async () => {
  const harness = createFilesRepoHarness();
  harness.seedBackups(200);

  harness.resetOpenCount();
  const cancelledList = await harness.repo.listLocalBackupFiles({
    isCancelled: () => harness.fileOpenCount >= 16,
  });
  assert.equal(cancelledList.length, 0);
  assert.ok(
    harness.fileOpenCount <= 17,
    `Expected early cancellation around 16 opens, saw ${harness.fileOpenCount}`,
  );
});

test('LB-F07: LocalBackupScreen gates closed list modal, memoizes BackupRow, hoists keyExtractor, and formats date once per row', () => {
  const source = fs.readFileSync(
    path.join(root, 'src/modules/local-backup/screens/local-backup-screen.tsx'),
    'utf8',
  );
  assert.match(source, /function LocalBackupListModal\([\s\S]*?if \(!props\.visible\) return null;/);
  assert.match(source, /const BackupRow = memo\(function BackupRow\(/);
  assert.match(source, /const backupKeyExtractor = \(file: LocalBackupFile\)/);
  assert.match(source, /const formattedDate = formatBackupDateTime\(file\.createdAt, locale, t\);/);
  const rowSection = source.slice(source.indexOf('const BackupRow = memo('));
  const rowEnd = rowSection.indexOf('function IconAction(');
  const rowBody = rowSection.slice(0, rowEnd);
  const formatCalls = rowBody.match(/formatBackupDateTime\(/g) ?? [];
  assert.equal(
    formatCalls.length,
    1,
    'BackupRow should format createdAt once per render instead of 4 times',
  );
});
