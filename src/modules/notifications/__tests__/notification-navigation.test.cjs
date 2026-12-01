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
      jsx: ts.JsxEmit.ReactJSX,
    },
    fileName: filename,
  }).outputText;

  const exports = {};
  vm.runInNewContext(
    transpiled,
    {
      exports,
      console,
      setTimeout,
      clearTimeout,
      require: (name) => {
        assert.ok(name in dependencies, `Unexpected dependency: ${name}`);
        return dependencies[name];
      },
    },
    { filename },
  );
  return exports;
}

const DEFAULT_ACTION = "expo.modules.notifications.actions.DEFAULT";

function makeResponse({
  id = "notif-1",
  date = 1796112000000,
  actionIdentifier = DEFAULT_ACTION,
  data = {},
} = {}) {
  return {
    actionIdentifier,
    notification: {
      date,
      request: {
        identifier: id,
        content: {
          title: "Test",
          body: "Body",
          data,
        },
      },
    },
  };
}

function createHarness(overrides = {}) {
  let listener = null;
  let clearCalls = 0;
  let lastResponse = null;

  const state = {
    os: "android",
    useSyncApi: true,
    onGetLastAsync: async () => lastResponse,
    ...overrides,
  };

  const notificationsMock = {
    DEFAULT_ACTION_IDENTIFIER: DEFAULT_ACTION,
    addNotificationResponseReceivedListener: (cb) => {
      listener = cb;
      return {
        remove: () => {
          listener = null;
        },
      };
    },
  };

  if (state.useSyncApi) {
    notificationsMock.getLastNotificationResponse = () => lastResponse;
    notificationsMock.clearLastNotificationResponse = () => {
      clearCalls += 1;
      lastResponse = null;
    };
  } else {
    notificationsMock.getLastNotificationResponseAsync = async () =>
      state.onGetLastAsync();
    notificationsMock.clearLastNotificationResponseAsync = async () => {
      clearCalls += 1;
      lastResponse = null;
    };
  }

  const mod = loadTs("../services/notification-navigation.service.ts", {
    "react-native": {
      Platform: {
        get OS() {
          return state.os;
        },
      },
    },
    "expo-notifications": notificationsMock,
  });

  return {
    mod,
    setLastResponse: (res) => {
      lastResponse = res;
    },
    emitWarmResponse: (res) => {
      if (listener) listener(res);
    },
    get clearCalls() {
      return clearCalls;
    },
  };
}

test("NW-F09: consumes cold-start notification response once across all owned destinations and clears native cache", async () => {
  const cases = [
    { data: { type: "new-transaction" }, expected: "/transactions" },
    { data: { type: "credit-cards", url: "/credit-cards" }, expected: "/credit-cards" },
    { data: { type: "scheduled-transactions", url: "/calendar" }, expected: "/calendar" },
    { data: { type: "reports", url: "/reports" }, expected: "/reports" },
    { data: { type: "budgets", url: "/budgets" }, expected: "/budgets" },
    { data: { type: "goals", url: "/goals" }, expected: "/goals" },
    { data: { type: "subscriptions", url: "/subscriptions" }, expected: "/subscriptions" },
    { data: { type: "subscriptions" }, expected: "/subscriptions" },
  ];

  for (let i = 0; i < cases.length; i += 1) {
    const h = createHarness({ useSyncApi: i % 2 === 0 });
    const routes = [];
    h.setLastResponse(makeResponse({ id: `cold-${i}`, data: cases[i].data }));

    const consumed = await h.mod.consumeInitialNotificationResponse((r) => routes.push(r));
    assert.equal(consumed, true, `Expected cold-start navigation for ${JSON.stringify(cases[i].data)}`);
    assert.deepEqual(routes, [cases[i].expected]);
    assert.equal(h.clearCalls, 1, "Native last response must be cleared after consumption");
  }
});

test("NW-F09: deduplicates identical tap across cold-start replay, warm listener, and remounts while allowing new taps", async () => {
  const h = createHarness({ useSyncApi: true });
  const routes = [];
  const tap1 = makeResponse({ id: "bill-1", date: 1000, data: { type: "credit-cards", url: "/credit-cards" } });

  const unsub = h.mod.subscribeToNotificationResponses((r) => routes.push(r));

  // Same response seen via cold-start AND warm listener AND simulated remount
  h.setLastResponse(tap1);
  await h.mod.consumeInitialNotificationResponse((r) => routes.push(r));
  h.emitWarmResponse(tap1);
  h.setLastResponse(tap1); // simulate stale native cache surviving remount
  await h.mod.consumeInitialNotificationResponse((r) => routes.push(r));

  assert.deepEqual(routes, ["/credit-cards"], "Identical tap must navigate strictly once");

  // A genuinely new tap (different date or id) navigates normally
  const tap2 = makeResponse({ id: "sub-2", date: 2000, data: { type: "subscriptions", url: "/subscriptions" } });
  h.emitWarmResponse(tap2);
  assert.deepEqual(routes, ["/credit-cards", "/subscriptions"]);

  unsub();
});

test("NW-F09: rejects unowned URLs, deleted routes, test notifications, and dismiss actions safely", async () => {
  const h = createHarness({ useSyncApi: true });
  const routes = [];

  const ignoredPayloads = [
    makeResponse({ id: "ext-1", data: { type: "budgets", url: "https://evil.example/phish" } }),
    makeResponse({ id: "del-2", data: { type: "budgets", url: "/deleted-screen" } }),
    makeResponse({ id: "test-3", data: { type: "test" } }),
    makeResponse({ id: "dismiss-4", actionIdentifier: "com.apple.UNNotificationDismissActionIdentifier", data: { type: "goals", url: "/goals" } }),
    makeResponse({ id: "empty-5", data: {} }),
  ];

  for (const res of ignoredPayloads) {
    h.setLastResponse(res);
    const navigated = await h.mod.consumeInitialNotificationResponse((r) => routes.push(r));
    assert.equal(navigated, false);
  }

  assert.deepEqual(routes, []);
});

test("NW-F09: cancelled async cold-start check does not navigate or consume response after unmount", async () => {
  let resolveAsync;
  const pendingPromise = new Promise((res) => {
    resolveAsync = res;
  });

  const h = createHarness({
    useSyncApi: false,
    onGetLastAsync: () => pendingPromise,
  });

  let cancelled = false;
  const routes = [];
  const pendingResponse = makeResponse({
    id: "cold-async-1",
    data: { type: "goals", url: "/goals" },
  });

  const runPromise = h.mod.consumeInitialNotificationResponse((r) => routes.push(r), {
    isCancelled: () => cancelled,
  });

  // Unmount happens before async lookup settles
  cancelled = true;
  resolveAsync(pendingResponse);
  const firstResult = await runPromise;

  assert.equal(firstResult, false);
  assert.deepEqual(routes, []);
  assert.equal(h.clearCalls, 0, "Cancelled call must not consume response before mount is ready");

  // Once real processor mounts, the same response can still be consumed cleanly
  const h2 = createHarness({
    useSyncApi: false,
    onGetLastAsync: async () => pendingResponse,
  });
  const secondResult = await h2.mod.consumeInitialNotificationResponse((r) => routes.push(r));
  assert.equal(secondResult, true);
  assert.deepEqual(routes, ["/goals"]);
});

test("NW-F09: NotificationsReminderProcessor wires both warm listener and cold-start consumption with unmount cancellation", async () => {
  let cleanup = null;
  const scheduledCallbacks = [];
  const pushedRoutes = [];
  let consumeCalls = 0;
  let capturedCancelCheck = null;

  const processorMod = loadTs("../components/notifications-reminder-processor.tsx", {
    react: {
      useEffect: (fn) => {
        cleanup = fn();
      },
    },
    "react/jsx-runtime": { jsx: () => null, jsxs: () => null },
    "react-native": {
      Platform: { OS: "android" },
      AppState: { addEventListener: () => ({ remove: () => {} }) },
    },
    "expo-router": {
      useRouter: () => ({ push: (route) => pushedRoutes.push(route) }),
    },
    "expo-sqlite": {
      addDatabaseChangeListener: () => ({ remove: () => {} }),
    },
    "@/infrastructure/localization": {
      subscribeToLanguagePreference: () => () => {},
    },
    "@/modules/pro": {
      subscribeToProStatus: () => () => {},
    },
    "@/utils/schedule-after-interactions": {
      scheduleAfterInteractions: (cb) => {
        const entry = { cb, cancelled: false };
        scheduledCallbacks.push(entry);
        return () => {
          entry.cancelled = true;
        };
      },
    },
    "../services/sync-all-reminders.service": {
      getReminderDomainsForTable: () => null,
      invalidateReminderDomains: () => {},
      syncAllReminders: async () => {},
    },
    "../services/notification-navigation.service": {
      subscribeToNotificationResponses: () => () => {},
      consumeInitialNotificationResponse: async (onNavigate, opts) => {
        consumeCalls += 1;
        capturedCancelCheck = opts?.isCancelled;
        onNavigate("/subscriptions");
        return true;
      },
    },
  });

  processorMod.NotificationsReminderProcessor();

  // Execute scheduled interaction callbacks (syncAllReminders + consumeInitialNotificationResponse)
  for (const entry of scheduledCallbacks) {
    if (!entry.cancelled) entry.cb();
  }

  assert.equal(consumeCalls, 1);
  assert.deepEqual(pushedRoutes, ["/subscriptions"]);
  assert.equal(capturedCancelCheck(), false);

  cleanup();
  assert.equal(capturedCancelCheck(), true, "Unmount must mark cancellation flag true");
});
