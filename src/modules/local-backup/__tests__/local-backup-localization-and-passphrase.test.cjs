const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const root = path.resolve(__dirname, '../../../..');

function loadTs(relativePath, imports = {}) {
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
    RegExp,
    Math,
    Intl,
    process: { env: { EXPO_OS: 'android' } },
    require(name) {
      assert.ok(name in imports, `Unexpected import ${name} in ${relativePath}`);
      return imports[name];
    },
  });
  return exports;
}

function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      flatten(v, key, out);
    } else {
      out[key] = v;
    }
  }
  return out;
}

function placeholdersOf(text) {
  return [...String(text).matchAll(/%\{([^}]+)\}/g)].map((m) => m[1]).sort();
}

function makeTranslator(dict) {
  const flat = flatten(dict);
  return (key, options = {}) => {
    const template = flat[key];
    assert.ok(typeof template === 'string', `Missing translation key: ${key}`);
    return template.replace(/%\{([^}]+)\}/g, (_, name) => String(options[name] ?? ''));
  };
}

const en = loadTs('src/infrastructure/localization/translations/en.ts').en;
const fil = loadTs('src/infrastructure/localization/translations/fil.ts').fil;
const es = loadTs('src/infrastructure/localization/translations/es.ts').es;

test('LB-F08: localBackup and backupSchedule keys have full en/fil/es parity and matching placeholders', () => {
  for (const namespace of ['localBackup', 'backupSchedule']) {
    const enFlat = flatten(en[namespace], namespace);
    const filFlat = flatten(fil[namespace], namespace);
    const esFlat = flatten(es[namespace], namespace);

    const enKeys = Object.keys(enFlat).sort();
    assert.deepEqual(Object.keys(filFlat).sort(), enKeys, `fil missing/extra keys in ${namespace}`);
    assert.deepEqual(Object.keys(esFlat).sort(), enKeys, `es missing/extra keys in ${namespace}`);

    for (const key of enKeys) {
      assert.ok(typeof enFlat[key] === 'string' && enFlat[key].trim().length > 0, `en.${key} empty`);
      assert.ok(typeof filFlat[key] === 'string' && filFlat[key].trim().length > 0, `fil.${key} empty`);
      assert.ok(typeof esFlat[key] === 'string' && esFlat[key].trim().length > 0, `es.${key} empty`);
      assert.deepEqual(
        placeholdersOf(filFlat[key]),
        placeholdersOf(enFlat[key]),
        `fil placeholder mismatch for ${key}`,
      );
      assert.deepEqual(
        placeholdersOf(esFlat[key]),
        placeholdersOf(enFlat[key]),
        `es placeholder mismatch for ${key}`,
      );
    }
  }

  // Spot-check that Filipino and Spanish actually translate core copy rather than duplicating English
  assert.notEqual(fil.localBackup.backUpNow, en.localBackup.backUpNow);
  assert.notEqual(es.localBackup.backUpNow, en.localBackup.backUpNow);
  assert.notEqual(fil.localBackup.passphrase.createTitle, en.localBackup.passphrase.createTitle);
  assert.notEqual(es.localBackup.passphrase.createTitle, en.localBackup.passphrase.createTitle);
  assert.notEqual(fil.backupSchedule.daily, en.backupSchedule.daily);
  assert.notEqual(es.backupSchedule.daily, en.backupSchedule.daily);
});

test('LB-F08: notices, domain errors, and dates format using the selected app locale across en, fil, and es', () => {
  const {
    formatBackupDateTime,
    localizeBackupError,
    localizeBackupNotice,
  } = loadTs('src/modules/local-backup/utils/localize-backup-copy.ts');
  const { formatBackupScheduleTimeDisplay } = loadTs('src/utils/backup-schedule.ts');

  const tEn = makeTranslator(en);
  const tFil = makeTranslator(fil);
  const tEs = makeTranslator(es);
  const sampleDate = new Date('2026-12-01T14:30:00Z');

  // Selected locale drives date formatting even when device locale differs
  const dateEn = formatBackupDateTime(sampleDate, 'en', tEn);
  const dateEs = formatBackupDateTime(sampleDate, 'es', tEs);
  assert.notEqual(dateEs, dateEn, 'Spanish date formatting should honor selected es locale');
  assert.equal(formatBackupDateTime(new Date(0), 'fil', tFil), fil.localBackup.unknownDate);
  assert.equal(formatBackupDateTime(new Date(0), 'es', tEs), es.localBackup.unknownDate);

  // Schedule time formatting accepts locale without throwing
  assert.ok(formatBackupScheduleTimeDisplay('14:30', 'es').length > 0);
  assert.equal(formatBackupScheduleTimeDisplay('14:30'), '2:30 PM');

  // Restored notice with date, records-only safety copy, legacy attachments, and cleanup warning
  const restoreNotice = {
    variant: 'warning',
    message: 'English fallback',
    details: {
      kind: 'restored',
      restoredAt: sampleDate,
      safetyRecordsOnly: true,
      legacyAttachments: true,
      hasCleanupWarnings: true,
      syncPaused: false,
    },
  };
  const filRestored = localizeBackupNotice(restoreNotice, tFil, 'fil');
  const esRestored = localizeBackupNotice(restoreNotice, tEs, 'es');
  assert.match(filRestored, /Na-restore ang backup/);
  assert.match(filRestored, /records-only pre-restore safety copy/);
  assert.match(esRestored, /Copia del/);
  assert.match(esRestored, /restaurada y ahora está activa/);
  assert.ok(esRestored.includes(dateEs));

  // Saved notice with refresh failure
  const savedRefreshFail = {
    variant: 'warning',
    message: 'English fallback',
    details: {
      kind: 'saved',
      protected: true,
      recordsOnly: false,
      sizeLabel: '1.2 MB',
      refreshFailed: true,
    },
  };
  assert.match(localizeBackupNotice(savedRefreshFail, tEs, 'es'), /1\.2 MB/);
  assert.match(localizeBackupNotice(savedRefreshFail, tEs, 'es'), /Reintentar/);
  assert.match(localizeBackupNotice(savedRefreshFail, tFil, 'fil'), /Subukan muli/);

  // Domain errors map to localized copy in fil and es
  const samples = [
    ['Incorrect backup password.', 'incorrectPassphrase'],
    ['There is not enough device storage to save this backup.', 'storageFull'],
    ['There is not enough device storage to restore this backup.', 'restoreStorageFull'],
    ['There are too many attachments for one portable backup.', 'tooManyAttachments'],
    ['This backup exceeds the supported 32 MiB portable backup size.', 'tooLarge'],
    ['An attachment is missing or changed.', 'attachmentMissingOrChanged'],
    ['That backup file is no longer available.', 'fileUnavailable'],
    ['The backup header is invalid.', 'invalidBackup'],
  ];
  for (const [raw, key] of samples) {
    assert.equal(localizeBackupError(raw, tFil), fil.localBackup.errors[key]);
    assert.equal(localizeBackupError(raw, tEs), es.localBackup.errors[key]);
  }
});

test('LB-F08: BackupPassphraseModal gates hooks when hidden, enforces >=44px close target, dismisses keyboard, and localizes validation', async () => {
  let hookCalls = 0;
  let keyboardDismissCalls = 0;
  const slots = [];
  let cursor = 0;
  const react = {
    useState(initial) {
      hookCalls += 1;
      const idx = cursor++;
      if (!(idx in slots)) slots[idx] = typeof initial === 'function' ? initial() : initial;
      return [
        slots[idx],
        (next) => {
          slots[idx] = typeof next === 'function' ? next(slots[idx]) : next;
        },
      ];
    },
    useRef(initial) {
      hookCalls += 1;
      const idx = cursor++;
      if (!(idx in slots)) slots[idx] = { current: initial };
      return slots[idx];
    },
    useEffect() {
      hookCalls += 1;
    },
  };
  const jsxRuntime = {
    jsx: (type, props) => ({ type, props }),
    jsxs: (type, props) => ({ type, props }),
    Fragment: Symbol('Fragment'),
  };
  const tEs = makeTranslator(es);

  const modalModule = loadTs('src/modules/local-backup/components/backup-passphrase-modal.tsx', {
    react,
    'react/jsx-runtime': jsxRuntime,
    'react-native': {
      ActivityIndicator: 'ActivityIndicator',
      Keyboard: {
        dismiss() {
          keyboardDismissCalls += 1;
        },
      },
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
      useSafeAreaInsets: () => ({ top: 24, right: 0, bottom: 16, left: 0 }),
    },
    'lucide-react-native': {
      AlertCircle: 'AlertCircle',
      Check: 'Check',
      KeyRound: 'KeyRound',
      ShieldOff: 'ShieldOff',
      X: 'X',
    },
    '@/infrastructure/localization': {
      useLocalization: () => ({ locale: 'es', t: tEs }),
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
      validateBackupPassphrase: (value) =>
        value.length < 12 ? 'short' : value.length > 128 ? 'long' : null,
    },
  });

  function findAll(node, predicate, out = []) {
    if (!node || typeof node !== 'object') return out;
    if (Array.isArray(node)) {
      for (const item of node) findAll(item, predicate, out);
      return out;
    }
    if (typeof node.type === 'function') {
      return findAll(node.type(node.props), predicate, out);
    }
    if (predicate(node)) out.push(node);
    if (node.props?.children) findAll(node.props.children, predicate, out);
    return out;
  }

  // 1. When visible=false, returns null immediately without running any hooks
  const hidden = modalModule.BackupPassphraseModal({
    visible: false,
    mode: 'create',
    pending: false,
    onCancel: () => {},
    onSubmit: async () => true,
  });
  assert.equal(hidden, null);
  assert.equal(hookCalls, 0, 'Hidden BackupPassphraseModal must execute 0 hooks');

  // 2. Render visible=true in Spanish and verify close target >= 44px + Keyboard.dismiss() on all close paths
  let cancelCalls = 0;
  const renderModal = (overrides = {}) => {
    cursor = 0;
    const outer = modalModule.BackupPassphraseModal({
      visible: true,
      mode: 'create',
      pending: false,
      onCancel: () => {
        cancelCalls += 1;
      },
      onSubmit: async () => false,
      ...overrides,
    });
    return outer.type(outer.props);
  };

  let tree = renderModal();
  const pressables = findAll(tree, (n) => n.type === 'Pressable');
  const closeBtn = pressables.find(
    (p) => p.props?.accessibilityLabel === es.localBackup.passphrase.closeAccessibility,
  );
  assert.ok(closeBtn, 'Localized Spanish close button must exist');
  const closeStyles = closeBtn.props.style({ pressed: false });
  const closeStyleObj = Array.isArray(closeStyles) ? closeStyles[0] : closeStyles;
  assert.ok(closeStyleObj.minWidth >= 44 && closeStyleObj.minHeight >= 44, 'Close target must be >= 44x44px');

  const backdrop = pressables.find(
    (p) => p.props?.accessibilityLabel === es.localBackup.passphrase.dismissAccessibility,
  );
  const modalNode = findAll(tree, (n) => n.type === 'Modal')[0];
  const cancelBtn = pressables.at(-2);

  // Close button, backdrop, Cancel, and onRequestClose all dismiss keyboard and call onCancel
  closeBtn.props.onPress();
  backdrop.props.onPress();
  cancelBtn.props.onPress();
  modalNode.props.onRequestClose();
  assert.equal(keyboardDismissCalls, 4);
  assert.equal(cancelCalls, 4);

  // Pending blocks close & keyboard dismissal
  const pendingTree = renderModal({ pending: true });
  const pendingClose = findAll(pendingTree, (n) => n.type === 'Pressable').find(
    (p) => p.props?.accessibilityLabel === es.localBackup.passphrase.closeAccessibility,
  );
  pendingClose.props.onPress();
  assert.equal(cancelCalls, 4);

  // 3. Switch to "Use a password" and verify localized Spanish validation messages (<12, >128, mismatch)
  const radios = findAll(tree, (n) => n.type === 'Pressable' && n.props?.accessibilityRole === 'radio');
  assert.equal(radios.length, 2);
  assert.equal(radios[0].props.accessibilityState.checked, true);
  assert.equal(radios[0].props.accessibilityState.disabled, false);
  radios[1].props.onPress();

  tree = renderModal();
  let inputs = findAll(tree, (n) => n.type === 'TextInput');
  assert.equal(inputs.length, 2);
  assert.equal(inputs[0].props.placeholder, es.localBackup.passphrase.passwordPlaceholder);

  // Too short (<12) -> inline alert banner (no nested NotificationModal)
  inputs[0].props.onChangeText('short');
  tree = renderModal();
  let submitBtn = findAll(tree, (n) => n.type === 'Pressable').at(-1);
  await submitBtn.props.onPress();
  tree = renderModal();
  assert.equal(findAll(tree, (n) => n.type === 'Modal').length, 1, 'Never stack a second native Modal');
  let alertNode = findAll(tree, (n) => n.props?.accessibilityRole === 'alert')[0];
  assert.ok(alertNode, 'Inline error alert must be rendered inside passphrase card');
  assert.equal(findAll(alertNode, (n) => n.type === 'Text')[0].props.children, es.localBackup.passphrase.errorTooShort);

  // Too long (>128)
  inputs = findAll(tree, (n) => n.type === 'TextInput');
  inputs[0].props.onChangeText('a'.repeat(129));
  tree = renderModal();
  submitBtn = findAll(tree, (n) => n.type === 'Pressable').at(-1);
  await submitBtn.props.onPress();
  tree = renderModal();
  alertNode = findAll(tree, (n) => n.props?.accessibilityRole === 'alert')[0];
  assert.equal(findAll(alertNode, (n) => n.type === 'Text')[0].props.children, es.localBackup.passphrase.errorTooLong);

  // Mismatch
  inputs = findAll(tree, (n) => n.type === 'TextInput');
  inputs[0].props.onChangeText('valid-passphrase-123');
  inputs[1].props.onChangeText('different-passphrase-123');
  tree = renderModal();
  submitBtn = findAll(tree, (n) => n.type === 'Pressable').at(-1);
  await submitBtn.props.onPress();
  tree = renderModal();
  alertNode = findAll(tree, (n) => n.props?.accessibilityRole === 'alert')[0];
  assert.equal(findAll(alertNode, (n) => n.type === 'Text')[0].props.children, es.localBackup.passphrase.errorMismatch);

  // 4. LB-F09: scrollable body with keyboardShouldPersistTaps="handled" + KeyboardAvoidingView behavior
  const scrollViews = findAll(tree, (n) => n.type === 'ScrollView');
  assert.equal(scrollViews.length, 1);
  assert.equal(scrollViews[0].props.keyboardShouldPersistTaps, 'handled');
  const kav = findAll(tree, (n) => n.type === 'KeyboardAvoidingView')[0];
  assert.equal(kav.props.behavior, 'height');
});

test('LB-F09: layout containment guards bound operationBar, wrap responsive headers/schedules, prevent modal stacking, and enforce >=44px steppers', () => {
  const passphraseSource = fs.readFileSync(
    path.join(root, 'src/modules/local-backup/components/backup-passphrase-modal.tsx'),
    'utf8',
  );
  assert.match(passphraseSource, /maxHeight:\s*"100%"/);
  assert.match(passphraseSource, /keyboardShouldPersistTaps="handled"/);
  assert.match(passphraseSource, /actions:\s*\{[\s\S]*?flexWrap:\s*"wrap"/);
  assert.doesNotMatch(passphraseSource, /NotificationModal/);

  const screenSource = fs.readFileSync(
    path.join(root, 'src/modules/local-backup/screens/local-backup-screen.tsx'),
    'utf8',
  );
  assert.match(screenSource, /operationBar:\s*\{[\s\S]*?left:\s*theme\.spacing\.lg[\s\S]*?right:\s*theme\.spacing\.lg/);
  assert.match(screenSource, /operationText:\s*\{[\s\S]*?flexShrink:\s*1/);
  assert.match(screenSource, /titleRow:\s*\{[\s\S]*?flexWrap:\s*"wrap"/);
  assert.match(screenSource, /summaryCopy:\s*\{[^}]*minWidth:\s*0/);
  assert.match(screenSource, /rowCopy:\s*\{[^}]*minWidth:\s*0/);
  assert.match(screenSource, /backupList:\s*\{[\s\S]*?flexShrink:\s*1/);
  assert.doesNotMatch(screenSource, /backupList:\s*\{[\s\S]*?maxHeight:\s*460/);
  assert.match(screenSource, /passphraseMode !== null &&\s*!backup\.notice &&\s*!backup\.recordsOnlyPrompt/);
  assert.match(screenSource, /Boolean\(backup\.recordsOnlyPrompt\) && !backup\.notice/);

  const scheduleSource = fs.readFileSync(
    path.join(root, 'src/components/backup-schedule-options.tsx'),
    'utf8',
  );
  assert.match(scheduleSource, /frequencyRow:\s*\{[\s\S]*?flexWrap:\s*"wrap"/);
  assert.match(scheduleSource, /selectableRow:\s*\{[\s\S]*?flexWrap:\s*"wrap"/);
  assert.match(scheduleSource, /dayOfMonthRow:\s*\{[\s\S]*?flexWrap:\s*"wrap"/);
  assert.match(scheduleSource, /stepperButton:\s*\{[\s\S]*?minHeight:\s*44[\s\S]*?minWidth:\s*44/);
  assert.match(scheduleSource, /title=\{t\("backupSchedule\.timeLabel"\)\}/);
});
