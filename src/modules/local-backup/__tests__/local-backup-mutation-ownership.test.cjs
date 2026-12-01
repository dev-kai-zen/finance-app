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

function loadTsx(relativePath, imports, globals = {}) {
  const exports = {};
  const code = ts.transpileModule(
    fs.readFileSync(path.join(root, relativePath), 'utf8'),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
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
    process: { env: { EXPO_OS: 'android' } },
    ...globals,
    require(name) {
      assert.ok(name in imports, `Unexpected import ${name} in ${relativePath}`);
      return imports[name];
    },
  });
  return exports;
}

function createReactMock() {
  const slots = [];
  let cursor = 0;
  let effects = [];
  const cleanups = [];
  let stateWriteCountAfterUnmount = 0;
  let unmounted = false;

  const react = {
    useState(initial) {
      const idx = cursor++;
      if (!(idx in slots)) {
        slots[idx] = typeof initial === 'function' ? initial() : initial;
      }
      return [
        slots[idx],
        (next) => {
          if (unmounted) stateWriteCountAfterUnmount += 1;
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
      effects.push(fn);
    },
  };

  return {
    react,
    resetCursor() {
      cursor = 0;
    },
    flushEffects() {
      const pending = effects;
      effects = [];
      for (const fn of pending) {
        const cleanup = fn();
        if (typeof cleanup === 'function') cleanups.push(cleanup);
      }
    },
    unmount() {
      unmounted = true;
      for (const cleanup of cleanups) cleanup();
    },
    get stateWriteCountAfterUnmount() {
      return stateWriteCountAfterUnmount;
    },
  };
}

function createUseLocalBackupHarness(overrides = {}) {
  const mockReact = createReactMock();
  const counts = {
    create: 0,
    restore: 0,
    pick: 0,
    export: 0,
    delete: 0,
    list: 0,
  };
  const config = {
    enabled: false,
    frequency: 'daily',
    timeOfDay: '02:00',
    weekday: 0,
    dayOfMonth: 1,
  };

  const hookModule = loadTsx('src/modules/local-backup/hooks/use-local-backup.ts', {
    react: mockReact.react,
    'expo-router': {
      useFocusEffect: mockReact.react.useEffect,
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
      DEFAULT_AUTOMATIC_BACKUP_CONFIG: { ...config },
      getAutomaticBackupConfig: () => ({ ...config }),
    },
    '@/modules/local-backup/repositories/local-backup-files.repository': {
      listLocalBackupFiles: async () => {
        counts.list += 1;
        return overrides.listLocalBackupFiles
          ? overrides.listLocalBackupFiles(counts.list)
          : [];
      },
      getLatestLocalBackupSummary: async () => {
        counts.list += 1;
        const items = overrides.listLocalBackupFiles
          ? await overrides.listLocalBackupFiles(counts.list)
          : [];
        return {
          latestBackup: items.find((f) => f.valid) ?? null,
          totalCount: items.length,
        };
      },
    },
    '@/modules/local-backup/services/configure-automatic-local-backup.service': {
      configureAutomaticLocalBackup: (next) => ({ config: next, initialBackupPromise: null }),
    },
    '@/modules/local-backup/services/create-local-backup.service': {
      createLocalBackup: async (...args) => {
        counts.create += 1;
        return overrides.createLocalBackup
          ? overrides.createLocalBackup(...args)
          : { size: 2048, attachmentCoverage: 'included' };
      },
    },
    '@/modules/local-backup/services/delete-local-backup.service': {
      deleteLocalBackup: (uri) => {
        counts.delete += 1;
        if (overrides.deleteLocalBackup) return overrides.deleteLocalBackup(uri, counts.delete);
      },
    },
    '@/modules/local-backup/services/local-backup-events': {
      getAutomaticBackupStatus: () => ({ status: 'idle', message: null, updatedAt: null }),
      clearAutomaticBackupStatus: () => {},
      subscribeToAutomaticBackupStatus: () => () => {},
      subscribeToLocalBackupChanges: () => () => {},
    },
    '@/modules/local-backup/services/pick-local-backup.service': {
      pickLocalBackupForRestore: async () => {
        counts.pick += 1;
        return overrides.pickLocalBackupForRestore
          ? overrides.pickLocalBackupForRestore()
          : { name: 'picked.kfb', uri: 'file:///picked.kfb', createdAt: new Date(), passwordProtected: false };
      },
    },
    '@/modules/local-backup/services/restore-local-backup.service': {
      consumeLocalRestoreNotice: () => null,
      restoreLocalBackup: async (...args) => {
        counts.restore += 1;
        if (overrides.restoreLocalBackup) return overrides.restoreLocalBackup(...args);
      },
    },
    '@/modules/local-backup/services/share-local-backup.service': {
      shareLocalBackup: async (...args) => {
        counts.export += 1;
        if (overrides.shareLocalBackup) return overrides.shareLocalBackup(...args);
      },
    },
    '@/modules/local-backup/utils/portable-backup': {
      isRecoverableAttachmentBackupError: () => false,
    },
  });

  function render() {
    mockReact.resetCursor();
    return hookModule.useLocalBackup({ listVisible: true });
  }

  return {
    render,
    flushEffects: mockReact.flushEffects,
    unmount: mockReact.unmount,
    counts,
    get stateWriteCountAfterUnmount() {
      return mockReact.stateWriteCountAfterUnmount;
    },
  };
}

test('LB-F04: double-invoking createBackup before re-render runs once and overlapping refresh cannot unlock idle early', async () => {
  const createGate = deferred();
  const listGate = deferred();
  let listCalls = 0;

  const env = createUseLocalBackupHarness({
    createLocalBackup: () => createGate.promise,
    listLocalBackupFiles: () => {
      listCalls += 1;
      return listCalls === 1 ? listGate.promise : Promise.resolve([]);
    },
  });

  const initial = env.render();
  env.flushEffects(); // starts initial refresh()

  // Invoke createBackup twice synchronously from the same render before any re-render.
  const first = initial.createBackup(null);
  const second = initial.createBackup(null);

  assert.equal(env.counts.create, 1, 'Second overlapping create must be blocked synchronously');
  assert.equal(await second, false);
  assert.equal(env.render().operation, 'creating');

  // Complete the initial refresh() while createBackup is STILL pending.
  listGate.resolve([]);
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(
    env.render().operation,
    'creating',
    'Completing refresh must never unlock an in-flight mutation to idle',
  );

  // Another unrelated refresh() while still creating also keeps operation === "creating".
  await env.render().refresh();
  assert.equal(env.render().operation, 'creating');

  // Resolve createBackup -> finishes cleanly and transitions to idle with one notice.
  createGate.resolve({ size: 4096, attachmentCoverage: 'included' });
  assert.equal(await first, true);
  const finalState = env.render();
  assert.equal(finalState.operation, 'idle');
  assert.equal(finalState.notice?.variant, 'success');
});

test('LB-F04: double-invoking restoreBackup, pickBackup, exportBackup, and removeBackup before re-render executes each once', async () => {
  const restoreGate = deferred();
  const pickGate = deferred();
  const exportGate = deferred();
  const deleteListGate = deferred();
  const candidate = {
    name: 'b.kfb',
    uri: 'file:///b.kfb',
    createdAt: new Date(),
    passwordProtected: false,
  };
  const file = { ...candidate, id: candidate.uri, size: 100, kind: 'manual', valid: true };

  const env = createUseLocalBackupHarness({
    restoreLocalBackup: () => restoreGate.promise,
    pickLocalBackupForRestore: () => pickGate.promise,
    shareLocalBackup: () => exportGate.promise,
    listLocalBackupFiles: () => deleteListGate.promise,
  });

  // Restore double-invoke + cross-mutation rejection (create blocked during restore).
  const s1 = env.render();
  const r1 = s1.restoreBackup(candidate, null);
  const r2 = s1.restoreBackup(candidate, null);
  const cBlocked = s1.createBackup(null);
  assert.equal(env.counts.restore, 1);
  assert.equal(env.counts.create, 0);
  assert.equal(await r2, false);
  assert.equal(await cBlocked, false);
  restoreGate.resolve();
  assert.equal(await r1, true);

  // Pick double-invoke.
  const s2 = env.render();
  const p1 = s2.pickBackup();
  const p2 = s2.pickBackup();
  assert.equal(env.counts.pick, 1);
  assert.equal(await p2, null);
  pickGate.resolve(candidate);
  assert.equal((await p1)?.uri, candidate.uri);

  // Export double-invoke.
  const s3 = env.render();
  const e1 = s3.exportBackup(file);
  const e2 = s3.exportBackup(file);
  assert.equal(env.counts.export, 1);
  await e2;
  exportGate.resolve();
  await e1;

  // Delete double-invoke.
  const s4 = env.render();
  const d1 = s4.removeBackup(file);
  const d2 = s4.removeBackup(file);
  assert.equal(env.counts.delete, 1);
  assert.equal(await d2, false);
  deleteListGate.resolve([]);
  assert.equal(await d1, true);
});

test('LB-F04: overlapping refresh calls resolving out of order keep the latest list', async () => {
  const firstRead = deferred();
  const secondRead = deferred();
  const env = createUseLocalBackupHarness({
    listLocalBackupFiles: (call) => (call === 1 ? firstRead.promise : secondRead.promise),
  });

  const s = env.render();
  const r1 = s.refresh();
  const r2 = s.refresh();

  const newerList = [{ id: 'new', uri: 'file:///new.kfb', name: 'new.kfb', createdAt: new Date(), size: 2, kind: 'manual', passwordProtected: false, valid: true }];
  const olderList = [{ id: 'old', uri: 'file:///old.kfb', name: 'old.kfb', createdAt: new Date(), size: 1, kind: 'manual', passwordProtected: false, valid: true }];

  secondRead.resolve(newerList);
  await r2;
  assert.equal(env.render().backups[0]?.id, 'new');

  firstRead.resolve(olderList);
  await r1;
  assert.equal(env.render().backups[0]?.id, 'new', 'Stale older refresh must not overwrite newer list');
  assert.equal(env.render().operation, 'idle');
});

test('LB-F04: failed removeBackup returns false with error notice and permits immediate retry', async () => {
  const env = createUseLocalBackupHarness({
    deleteLocalBackup: (_uri, attempt) => {
      if (attempt === 1) throw new Error('storage locked');
    },
  });
  const file = {
    id: 'file:///a.kfb',
    uri: 'file:///a.kfb',
    name: 'a.kfb',
    createdAt: new Date(),
    size: 100,
    kind: 'manual',
    passwordProtected: false,
    valid: true,
  };

  env.render();
  env.flushEffects();
  await Promise.resolve();

  const failed = await env.render().removeBackup(file);
  assert.equal(failed, false);
  assert.equal(env.render().operation, 'idle');
  assert.equal(env.render().notice?.variant, 'error');
  assert.match(env.render().notice?.message ?? '', /storage locked/);

  const retried = await env.render().removeBackup(file);
  assert.equal(retried, true);
  assert.equal(env.counts.delete, 2);
  assert.equal(env.render().operation, 'idle');
});

test('LB-F04: stale mutation and refresh completions after unmount do not mutate state', async () => {
  const createGate = deferred();
  const listGate = deferred();
  const env = createUseLocalBackupHarness({
    createLocalBackup: () => createGate.promise,
    listLocalBackupFiles: () => listGate.promise,
  });

  const s = env.render();
  env.flushEffects();
  const createPromise = s.createBackup(null);
  const refreshPromise = s.refresh();

  env.unmount();

  listGate.resolve([]);
  createGate.resolve({ size: 512, attachmentCoverage: 'included' });
  await Promise.all([createPromise, refreshPromise]);

  assert.equal(env.stateWriteCountAfterUnmount, 0, 'Unmounted hook must ignore late async completions');
});

test('LB-F04: BackupPassphraseModal guards simultaneous keyboard submit and button press before re-render', async () => {
  const mockReact = createReactMock();
  const submitGate = deferred();
  let submitCalls = 0;
  let cancelCalls = 0;

  const createElement = (type, props, ...children) => ({
    type,
    props: { ...(props ?? {}), children: children.length <= 1 ? children[0] : children },
  });
  const jsxRuntime = {
    jsx: (type, props) => ({ type, props }),
    jsxs: (type, props) => ({ type, props }),
    Fragment: Symbol('Fragment'),
  };

  const modalModule = loadTsx('src/modules/local-backup/components/backup-passphrase-modal.tsx', {
    react: mockReact.react,
    'react/jsx-runtime': jsxRuntime,
    'react-native': {
      ActivityIndicator: 'ActivityIndicator',
      Keyboard: { dismiss: () => {} },
      KeyboardAvoidingView: 'KeyboardAvoidingView',
      Modal: 'Modal',
      Pressable: 'Pressable',
      ScrollView: 'ScrollView',
      StyleSheet: { create: (s) => s },
      Text: 'Text',
      TextInput: 'TextInput',
      View: 'View',
    },
    'react-native-safe-area-context': {
      useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
    },
    'lucide-react-native': {
      AlertCircle: 'AlertCircle',
      Check: 'Check',
      KeyRound: 'KeyRound',
      ShieldOff: 'ShieldOff',
      X: 'X',
    },
    '@/infrastructure/localization': {
      useLocalization: () => ({
        locale: 'en',
        t: (key) => (key === 'localBackup.passphrase.closeAccessibility' ? 'Close' : key),
      }),
    },
    '@/hooks/use-app-theme': {
      useAppTheme: () => ({
        colors: {
          primary: '#000',
          danger: '#c00',
          textMuted: '#666',
          onPrimary: '#fff',
          overlay: '#0008',
          surface: '#fff',
          border: '#ccc',
          textPrimary: '#000',
          textSecondary: '#444',
          surfaceMuted: '#eee',
        },
        spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 20 },
        borderRadius: { medium: 8, large: 12 },
        shadows: { modal: {} },
        typography: {
          fontSize: { xs: 12, sm: 14, base: 16 },
          lineHeight: { xs: 16 },
          fontWeight: { semibold: '600', bold: '700' },
        },
      }),
      useThemeStyles: (factory) =>
        factory({
          colors: {
            primary: '#000',
            danger: '#c00',
            textMuted: '#666',
            onPrimary: '#fff',
            overlay: '#0008',
            surface: '#fff',
            border: '#ccc',
            textPrimary: '#000',
            textSecondary: '#444',
            surfaceMuted: '#eee',
          },
          spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 20 },
          borderRadius: { medium: 8, large: 12 },
          shadows: { modal: {} },
          typography: {
            fontSize: { xs: 12, sm: 14, base: 16 },
            lineHeight: { xs: 16 },
            fontWeight: { semibold: '600', bold: '700' },
          },
        }),
    },
    '@/modules/local-backup/utils/backup-format': {
      validateBackupPassphrase: () => null,
    },
  });

  function findAll(node, predicate, out = []) {
    if (!node || typeof node !== 'object') return out;
    if (Array.isArray(node)) {
      for (const item of node) findAll(item, predicate, out);
      return out;
    }
    if (predicate(node)) out.push(node);
    if (node.props?.children) findAll(node.props.children, predicate, out);
    return out;
  }

  function renderPassphraseModal(props) {
    mockReact.resetCursor();
    const outer = modalModule.BackupPassphraseModal(props);
    return outer && typeof outer.type === 'function' ? outer.type(outer.props) : outer;
  }

  const tree = renderPassphraseModal({
    visible: true,
    mode: 'restore',
    pending: false,
    onCancel: () => {
      cancelCalls += 1;
    },
    onSubmit: () => {
      submitCalls += 1;
      return submitGate.promise;
    },
  });
  mockReact.flushEffects();

  const textInputs = findAll(tree, (n) => n.type === 'TextInput');
  assert.equal(textInputs.length, 1);
  // Enter valid passphrase and re-render.
  textInputs[0].props.onChangeText('correct-horse-battery-staple');

  const rendered = renderPassphraseModal({
    visible: true,
    mode: 'restore',
    pending: false,
    onCancel: () => {
      cancelCalls += 1;
    },
    onSubmit: () => {
      submitCalls += 1;
      return submitGate.promise;
    },
  });

  const input = findAll(rendered, (n) => n.type === 'TextInput')[0];
  const pressables = findAll(rendered, (n) => n.type === 'Pressable');
  const submitButton = pressables.at(-1);
  const closeButton = pressables.find((p) => p.props?.accessibilityLabel === 'Close');

  // Fire keyboard Done AND Restore button tap synchronously before any re-render.
  const first = input.props.onSubmitEditing();
  const second = submitButton.props.onPress();
  closeButton.props.onPress();

  assert.equal(submitCalls, 1, 'Keyboard submit + button press must invoke onSubmit once');
  assert.equal(cancelCalls, 0, 'Close must be blocked while submitting');

  submitGate.resolve(true);
  await Promise.all([first, second]);
  assert.equal(cancelCalls, 1, 'Successful submit closes modal once');
  assert.ok(createElement);
});
