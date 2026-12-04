const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function loadTs(relativePath, dependencies) {
  const filename = path.resolve(__dirname, relativePath);
  const source = fs.readFileSync(filename, "utf8");
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
    fileName: filename,
  }).outputText;

  const exports = {};
  vm.runInNewContext(
    transpiled,
    {
      exports,
      console,
      require: (name) => {
        assert.ok(name in dependencies, `Unexpected dependency: ${name}`);
        return dependencies[name];
      },
    },
    { filename },
  );
  return exports;
}

const DEFAULT_SETTINGS = {
  dailyReminderEnabled: false,
  dailyReminderTime: "20:00",
  monthlySummaryReminderEnabled: false,
  monthlySummaryReminderTime: "10:00",
  creditCardsReminderEnabled: false,
  creditCardsReminderTime: "09:00",
  creditCardsLeadDays: [0, 1, 3],
  creditLimitAlertsEnabled: false,
  scheduledTransactionsReminderEnabled: false,
  scheduledTransactionsReminderTime: "09:00",
  scheduledTransactionsLeadDays: [0, 1],
  budgetThresholdAlertsEnabled: false,
  savingsGoalAlertsEnabled: false,
};

function createHookRunner(overrides = {}) {
  const stateSlots = [];
  const refSlots = [];
  const effects = [];
  const cleanups = [];
  let cursor = 0;
  let refCursor = 0;
  let effectCursor = 0;
  let pendingAfterPaint = [];
  const dbListeners = new Set();
  const syncStatusListeners = new Set();

  const calls = {
    reads: 0,
    persists: [],
    syncs: [],
    permissionChecks: 0,
    permissionRequests: 0,
  };

  const mocks = {
    dbSettings: { ...DEFAULT_SETTINGS, dailyReminderEnabled: true, dailyReminderTime: "08:00" },
    readThrows: false,
    persistThrows: false,
    hasPermission: true,
    requestGranted: true,
    ...overrides,
  };

  const fakeReact = {
    useState: (initial) => {
      const idx = cursor++;
      if (!(idx in stateSlots)) {
        stateSlots[idx] = typeof initial === "function" ? initial() : initial;
      }
      const setState = (next) => {
        if (typeof next === "function") {
          // Simulate React Strict Mode double-invocation of functional updaters
          const first = next(stateSlots[idx]);
          const second = next(stateSlots[idx]);
          stateSlots[idx] = second;
          return first;
        }
        stateSlots[idx] = next;
      };
      return [stateSlots[idx], setState];
    },
    useRef: (initial) => {
      const idx = refCursor++;
      if (!(idx in refSlots)) {
        refSlots[idx] = { current: initial };
      }
      return refSlots[idx];
    },
    useCallback: (fn) => fn,
    useEffect: (fn, deps) => {
      const idx = effectCursor++;
      effects[idx] = { fn, deps };
    },
  };

  const mod = loadTs("../hooks/use-notification-settings.ts", {
    react: fakeReact,
    "@/infrastructure/database/database-replacement": {
      subscribeToDatabaseReplacement: (listener) => {
        dbListeners.add(listener);
        return () => dbListeners.delete(listener);
      },
    },
    "@/utils/schedule-after-paint": {
      scheduleAfterPaint: (cb) => {
        const job = { cb, cancelled: false };
        pendingAfterPaint.push(job);
        return () => {
          job.cancelled = true;
        };
      },
    },
    "../constants/reminder-settings.constants": {
      DEFAULT_REMINDER_SETTINGS: DEFAULT_SETTINGS,
    },
    "../repositories/reminder-settings.repository": {
      getReminderSettings: () => {
        calls.reads += 1;
        if (mocks.readThrows) throw new Error("sqlite read locked");
        return { ...mocks.dbSettings };
      },
    },
    "../services/persist-reminder-settings.service": {
      persistReminderSettings: (patch) => {
        calls.persists.push(patch);
        if (mocks.persistThrows) throw new Error("sqlite write failed");
        mocks.dbSettings = { ...mocks.dbSettings, ...patch };
        return patch;
      },
    },
    "../services/sync-all-reminders.service": {
      getLastReminderSyncStatus: () => ({ ok: true, failedDomains: [], updatedAt: 0 }),
      subscribeToReminderSyncStatus: (listener) => {
        syncStatusListeners.add(listener);
        return () => syncStatusListeners.delete(listener);
      },
      syncAllReminders: async (snapshot) => {
        calls.syncs.push(snapshot);
        return { ok: true, failedDomains: [] };
      },
    },
    "../services/notification-permissions.service": {
      checkNotificationPermissions: async () => {
        calls.permissionChecks += 1;
        return mocks.hasPermission;
      },
      requestNotificationPermissions: async () => {
        calls.permissionRequests += 1;
        return mocks.requestGranted;
      },
    },
  });

  let latest;
  function render() {
    cursor = 0;
    refCursor = 0;
    effectCursor = 0;
    latest = mod.useNotificationSettings();
    return latest;
  }

  function mountEffects() {
    for (let i = 0; i < effects.length; i += 1) {
      if (effects[i] && !cleanups[i]) {
        cleanups[i] = effects[i].fn();
      }
    }
  }

  function flushPaint() {
    const queue = pendingAfterPaint;
    pendingAfterPaint = [];
    for (const job of queue) {
      if (!job.cancelled) job.cb();
    }
    return render();
  }

  function unmount() {
    for (const cleanup of cleanups) {
      if (typeof cleanup === "function") cleanup();
    }
  }

  return {
    mocks,
    calls,
    render,
    mountEffects,
    flushPaint,
    unmount,
    announceDatabaseReplacement: () => dbListeners.forEach((fn) => fn()),
    get current() {
      return latest;
    },
  };
}

test("NW-F08: performs zero SQLite reads during render, one cancellable after-paint read on mount, and aborts cleanly on unmount", () => {
  // Unmount before paint fires -> zero reads
  const early = createHookRunner();
  const initial = early.render();
  assert.equal(early.calls.reads, 0, "Render must not execute synchronous SQLite query");
  assert.equal(initial.isLoading, true);
  early.mountEffects();
  assert.equal(early.calls.reads, 0, "Mount schedules after-paint instead of blocking render");
  early.unmount();
  early.flushPaint();
  assert.equal(early.calls.reads, 0, "Cancelled after-paint callback must not read after unmount");

  // Normal mount -> exactly 1 read after paint
  const h = createHookRunner();
  h.render();
  h.mountEffects();
  const loaded = h.flushPaint();
  assert.equal(h.calls.reads, 1, "Must perform exactly 1 SQLite read on mount");
  assert.equal(loaded.isLoading, false);
  assert.equal(loaded.loadError, null);
  assert.equal(loaded.settings.dailyReminderEnabled, true);
  assert.equal(loaded.settings.dailyReminderTime, "08:00");
  h.unmount();
});

test("NW-F08: read failure exposes loadError without crashing and recovers via retryLoad", () => {
  const h = createHookRunner({ readThrows: true });
  h.render();
  h.mountEffects();
  const errored = h.flushPaint();

  assert.equal(errored.isLoading, false);
  assert.match(errored.loadError, /sqlite read locked/);

  // DB recovers -> retryLoad reloads persisted settings and clears error
  h.mocks.readThrows = false;
  errored.retryLoad();
  const recovered = h.flushPaint();
  assert.equal(recovered.isLoading, false);
  assert.equal(recovered.loadError, null);
  assert.equal(recovered.settings.dailyReminderEnabled, true);
  h.unmount();
});

test("NW-F08: write failure returns false, keeps prior committed state, exposes saveError, and skips OS sync", async () => {
  const h = createHookRunner({ persistThrows: true });
  h.render();
  h.mountEffects();
  h.flushPaint();

  const okSetting = await h.current.updateSetting("dailyReminderEnabled", false);
  const afterFail = h.render();
  assert.equal(okSetting.ok, false, "updateSetting must return ok:false when persistence fails");
  assert.equal(okSetting.reason, "persist");
  assert.equal(afterFail.settings.dailyReminderEnabled, true, "Previous committed state must stay intact");
  assert.match(afterFail.saveError, /sqlite write failed/);
  assert.equal(h.calls.syncs.length, 0, "Failed local save must not trigger OS sync");

  const okLead = afterFail.toggleLeadDay("creditCardsLeadDays", 7);
  const afterLeadFail = h.render();
  assert.equal(okLead, false, "toggleLeadDay must return false when persistence fails");
  assert.deepEqual(afterLeadFail.settings.creditCardsLeadDays, [0, 1, 3]);
  assert.equal(h.calls.syncs.length, 0);

  // Recovery write clears saveError
  h.mocks.persistThrows = false;
  const okRecovered = await afterLeadFail.updateSetting("dailyReminderTime", "07:30");
  const afterOk = h.render();
  assert.equal(okRecovered.ok, true);
  assert.equal(afterOk.saveError, null);
  assert.equal(afterOk.settings.dailyReminderTime, "07:30");
  assert.equal(h.calls.syncs.length, 1);
  h.unmount();
});

test("NW-F08: Strict-Mode updater replay never duplicates persistence or OS scheduling; denied permission aborts cleanly", async () => {
  const h = createHookRunner({ hasPermission: false, requestGranted: false });
  h.render();
  h.mountEffects();
  h.flushPaint();

  // Permission denied -> false, zero writes, zero syncs
  const denied = await h.current.updateSetting("monthlySummaryReminderEnabled", true);
  assert.equal(denied.ok, false);
  assert.equal(denied.reason, "permission");
  assert.equal(h.calls.persists.length, 0);
  assert.equal(h.calls.syncs.length, 0);

  // Permission granted -> rapid sequential writes execute once each (no replay duplication)
  h.mocks.hasPermission = true;
  assert.equal(
    (await h.current.updateSetting("monthlySummaryReminderEnabled", true)).ok,
    true,
  );
  assert.equal(h.current.toggleLeadDay("creditCardsLeadDays", 7), true);
  assert.equal(h.calls.persists.length, 2);
  assert.equal(h.calls.syncs.length, 2);

  const finalState = h.render();
  assert.equal(finalState.settings.monthlySummaryReminderEnabled, true);
  assert.deepEqual(Array.from(finalState.settings.creditCardsLeadDays), [0, 1, 3, 7]);

  // Database replacement triggers fresh reload
  h.mocks.dbSettings = { ...DEFAULT_SETTINGS, dailyReminderTime: "22:15" };
  h.announceDatabaseReplacement();
  const replaced = h.flushPaint();
  assert.equal(replaced.settings.dailyReminderTime, "22:15");
  h.unmount();
});

test("NW-F08: persistReminderSettings validates times, lead days, and booleans at service boundary", () => {
  const saved = [];
  const quickSyncKeys = [];
  const service = loadTs("../services/persist-reminder-settings.service.ts", {
    "@/infrastructure/sync": {
      queueDebouncedQuickSync: (keys) => quickSyncKeys.push(keys),
    },
    "../constants/reminder-settings.constants": {
      AVAILABLE_LEAD_DAYS: [0, 1, 2, 3, 4, 5, 6, 7],
    },
    "../repositories/reminder-settings.repository": {
      saveReminderSettings: (patch) => saved.push(patch),
    },
  });

  // Invalid inputs throw before touching repository
  assert.throws(() => service.persistReminderSettings({ dailyReminderTime: "25:00" }), /Invalid time format/);
  assert.throws(() => service.persistReminderSettings({ dailyReminderTime: "9:00" }), /Invalid time format/);
  assert.throws(() => service.persistReminderSettings({ dailyReminderTime: "12:60" }), /Invalid time format/);
  assert.throws(() => service.persistReminderSettings({ creditCardsLeadDays: [] }), /at least one lead day/);
  assert.throws(() => service.persistReminderSettings({ creditCardsLeadDays: [9] }), /Invalid lead day/);
  assert.throws(() => service.persistReminderSettings({ scheduledTransactionsLeadDays: [-1] }), /Invalid lead day/);
  assert.throws(() => service.persistReminderSettings({ dailyReminderEnabled: "yes" }), /Invalid boolean/);
  assert.equal(saved.length, 0);

  // Valid unsorted/duplicate lead days normalize cleanly
  const result = service.persistReminderSettings({
    dailyReminderTime: "08:15",
    creditCardsLeadDays: [7, 1, 7, 0],
    dailyReminderEnabled: true,
  });
  assert.deepEqual(Array.from(result.creditCardsLeadDays), [0, 1, 7]);
  assert.equal(result.dailyReminderTime, "08:15");
  assert.equal(result.dailyReminderEnabled, true);
  assert.equal(saved.length, 1);
  assert.equal(quickSyncKeys.length, 1);
});
