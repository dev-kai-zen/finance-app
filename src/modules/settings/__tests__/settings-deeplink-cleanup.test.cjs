const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const screenFile = path.resolve(
  __dirname,
  "../screens/settings-screen.tsx",
);

function extractTargetFocusEffectJs() {
  const sourceText = fs.readFileSync(screenFile, "utf8");
  const sourceFile = ts.createSourceFile(
    screenFile,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
  );
  let effectNode = null;
  function visit(node) {
    if (
      ts.isCallExpression(node) &&
      node.expression.getText(sourceFile) === "useFocusEffect" &&
      node.arguments[0]?.getText(sourceFile).includes("handledTargetRef.current === targetKey")
    ) {
      effectNode = node;
      return;
    }
    ts.forEachChild(node, visit);
  }
  visit(sourceFile);
  assert.ok(effectNode, "Expected target useFocusEffect in settings-screen.tsx");
  return ts.transpileModule(`${effectNode.getText(sourceFile)};`, {
    compilerOptions: { target: ts.ScriptTarget.ES2022 },
  }).outputText;
}

const effectJs = extractTargetFocusEffectJs();

function createDeferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function createHarness(overrides = {}) {
  const timers = new Map();
  let nextTimerId = 0;
  let cleanup = null;

  const events = {
    highlights: [],
    scrolls: [],
    navigations: [],
    modals: [],
    measurements: 0,
  };

  const handledTargetRef = overrides.handledTargetRef ?? { current: null };
  const targetRequestIdRef = overrides.targetRequestIdRef ?? { current: 0 };

  const makeModalSetter = (name) => (value) => {
    if (value) events.modals.push(name);
  };

  function mount(params) {
    const deps = {
      useFocusEffect(cb) {
        cleanup = cb() || null;
      },
      useCallback(fn) {
        return fn;
      },
      target: params.target,
      openModal: params.openModal,
      handledTargetRef,
      targetRequestIdRef,
      setHighlightedTarget(val) {
        events.highlights.push(val);
      },
      measureTargetInAncestor: async (...args) => {
        events.measurements += 1;
        if (params.measureTargetInAncestor) {
          return params.measureTargetInAncestor(...args);
        }
        return null;
      },
      scrollContentRef: { current: {} },
      itemScrollY: { current: params.itemScrollY ?? {} },
      scrollRef: {
        current: {
          scrollTo(opts) {
            events.scrolls.push(opts);
          },
        },
      },
      WALKTHROUGH_SCROLL_TOP_OFFSET: 24,
      router: {
        navigate(route) {
          events.navigations.push(route);
        },
      },
      setIsSecurityOpen: makeModalSetter("security"),
      setIsThemePickerOpen: makeModalSetter("theme"),
      setIsHexColorsOpen: makeModalSetter("hexColors"),
      setIsNicknameModalOpen: makeModalSetter("nickname"),
      setIsExpensePickerOpen: makeModalSetter("expense"),
      setIsIncomePickerOpen: makeModalSetter("income"),
      setIsResetDataOpen: makeModalSetter("reset"),
      setIsVersionHistoryOpen: makeModalSetter("versionHistory"),
      setIsDeveloperMessageOpen: makeModalSetter("developerMessage"),
      setIsHapticsModalOpen: makeModalSetter("haptics"),
      setIsSoundModalOpen: makeModalSetter("sound"),
      setIsGesturesModalOpen: makeModalSetter("gestures"),
      setIsChatSettingsOpen: makeModalSetter("chat"),
      setIsPaywallOpen: makeModalSetter("pro"),
      setTimeout(fn, ms) {
        const id = ++nextTimerId;
        timers.set(id, { fn, ms });
        return id;
      },
      clearTimeout(id) {
        timers.delete(id);
      },
    };

    new Function(...Object.keys(deps), effectJs)(...Object.values(deps));
  }

  function runCleanup() {
    if (cleanup) {
      const fn = cleanup;
      cleanup = null;
      fn();
    }
  }

  async function fireTimerByDelay(ms) {
    const entry = [...timers.entries()].find(([, t]) => t.ms === ms);
    assert.ok(entry, `Expected timer with delay ${ms}ms`);
    timers.delete(entry[0]);
    entry[1].fn();
    await Promise.resolve();
    await Promise.resolve();
  }

  return {
    timers,
    events,
    handledTargetRef,
    targetRequestIdRef,
    mount,
    runCleanup,
    fireTimerByDelay,
  };
}

test("SET-F07 (Probe K inverted): child 350ms modal/navigation timer is cleared on cleanup", async () => {
  const h = createHarness();
  h.mount({
    target: "settingsSupportDevelopment",
    openModal: "true",
    itemScrollY: { settingsSupportDevelopment: 500 },
  });

  // Fire outer 250ms scroll timer -> schedules child 350ms modalTimer
  await h.fireTimerByDelay(250);
  const childTimersBeforeCleanup = [...h.timers.values()].filter(
    (t) => t.ms === 350,
  );
  assert.equal(childTimersBeforeCleanup.length, 1);

  // Blur / unmount cleanup clears EVERY timer including the 350ms child timer
  h.runCleanup();
  assert.equal(h.timers.size, 0);

  // Even if the captured child callback were forcibly invoked after cleanup, generation guard blocks it
  childTimersBeforeCleanup[0].fn();
  assert.deepEqual(h.events.navigations, []);
  assert.deepEqual(h.events.modals, []);
});

test("SET-F07: cleanup during pending measureTargetInAncestor cancels scroll and child timer scheduling", async () => {
  const measureGate = createDeferred();
  const h = createHarness();
  h.mount({
    target: "settingsSupportDevelopment",
    openModal: "true",
    measureTargetInAncestor: () => measureGate.promise,
  });

  // Start measurement at 250ms, then blur/unmount BEFORE it resolves
  await h.fireTimerByDelay(250);
  assert.equal(h.events.measurements, 1);

  h.runCleanup();
  assert.equal(h.timers.size, 0);

  // Measurement resolves after cleanup -> must not scroll or schedule 350ms child timer
  measureGate.resolve({ y: 420 });
  await Promise.resolve();
  await Promise.resolve();

  assert.deepEqual(h.events.scrolls, []);
  assert.equal(h.timers.size, 0);
  assert.deepEqual(h.events.navigations, []);
});

test("SET-F07: cleanup before outer 250ms timer fires prevents measurement, scroll, and navigation", () => {
  const h = createHarness();
  h.mount({
    target: "settingsSecurity",
    openModal: "true",
  });

  assert.equal(h.timers.size, 2); // 250ms scrollTimer + 3500ms clearHighlightTimer
  h.runCleanup();
  assert.equal(h.timers.size, 0);
  assert.equal(h.events.measurements, 0);
  assert.deepEqual(h.events.scrolls, []);
  assert.deepEqual(h.events.modals, []);
});

test("SET-F07: changing target mid-flight cancels old /support timer and opens only latest target once", async () => {
  const h = createHarness();
  h.mount({
    target: "settingsSupportDevelopment",
    openModal: "true",
    itemScrollY: {
      settingsSupportDevelopment: 600,
      settingsTheme: 200,
    },
  });

  // First target schedules its 350ms /support timer
  await h.fireTimerByDelay(250);
  assert.equal(
    [...h.timers.values()].filter((t) => t.ms === 350).length,
    1,
  );

  // Params change to settingsTheme -> cleanup cancels old /support timer
  h.runCleanup();
  assert.equal(h.timers.size, 0);

  h.mount({
    target: "settingsTheme",
    openModal: "true",
    itemScrollY: {
      settingsSupportDevelopment: 600,
      settingsTheme: 200,
    },
  });

  await h.fireTimerByDelay(250);
  await h.fireTimerByDelay(350);
  await h.fireTimerByDelay(3500);

  assert.deepEqual(h.events.navigations, []);
  assert.deepEqual(h.events.modals, ["theme"]);
  assert.equal(h.events.scrolls.at(-1).y, 176); // 200 - 24
  assert.equal(h.events.highlights.at(-1), null);
});

test("SET-F07: happy path falls back to itemScrollY on measure error, navigates once, and deduplicates refocus", async () => {
  const h = createHarness();
  h.mount({
    target: "settingsSupportDevelopment",
    openModal: "true",
    itemScrollY: { settingsSupportDevelopment: 300 },
    measureTargetInAncestor: async () => {
      throw new Error("layout unavailable");
    },
  });

  await h.fireTimerByDelay(250);
  assert.equal(h.events.scrolls.length, 1);
  assert.equal(h.events.scrolls[0].y, 276); // 300 - 24

  await h.fireTimerByDelay(350);
  assert.deepEqual(h.events.navigations, ["/support"]);

  await h.fireTimerByDelay(3500);
  assert.equal(h.events.highlights.at(-1), null);

  // Returning from /support refocuses Settings with same params -> does not re-navigate
  h.runCleanup();
  h.mount({
    target: "settingsSupportDevelopment",
    openModal: "true",
    itemScrollY: { settingsSupportDevelopment: 300 },
  });
  assert.equal(h.timers.size, 0);
  assert.deepEqual(h.events.navigations, ["/support"]);
});
