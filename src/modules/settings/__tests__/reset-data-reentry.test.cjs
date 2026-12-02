const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

global.__DEV__ = true;

const root = path.resolve(__dirname, "../../..");
let activeReact = null;
let scheduledPaints = [];
let resetServiceCalls = 0;
let replacementAnnouncements = 0;
let nextResetImpl = async () => {
  replacementAnnouncements += 1;
};

const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

function createDeferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function flushPaints() {
  const pending = scheduledPaints.splice(0);
  for (const job of pending) {
    if (!job.cancelled) job.fn();
  }
}

function createHookHarness(useHook) {
  let states = [];
  let refs = [];
  let effects = [];
  let mounted = false;
  let unmounted = false;
  let setStateAfterUnmountCount = 0;
  let stateIndex = 0;
  let refIndex = 0;
  let currentResult;

  const reactShim = {
    useState(initial) {
      const idx = stateIndex++;
      if (!mounted) {
        states[idx] = typeof initial === "function" ? initial() : initial;
      }
      const setState = (next) => {
        if (unmounted) {
          setStateAfterUnmountCount += 1;
          return;
        }
        const prev = states[idx];
        const value = typeof next === "function" ? next(prev) : next;
        if (!Object.is(prev, value)) {
          states[idx] = value;
          render();
        }
      };
      return [states[idx], setState];
    },
    useRef(initial) {
      const idx = refIndex++;
      if (!mounted) {
        refs[idx] = { current: initial };
      }
      return refs[idx];
    },
    useCallback(fn) {
      return fn;
    },
    useEffect(fn) {
      if (!mounted) {
        const cleanup = fn();
        if (typeof cleanup === "function") {
          effects.push(cleanup);
        }
      }
    },
  };

  function render() {
    stateIndex = 0;
    refIndex = 0;
    activeReact = reactShim;
    currentResult = useHook();
    mounted = true;
    return currentResult;
  }

  render();

  return {
    get current() {
      return currentResult;
    },
    get setStateAfterUnmountCount() {
      return setStateAfterUnmountCount;
    },
    unmount() {
      unmounted = true;
      effects.splice(0).forEach((cleanup) => cleanup());
    },
  };
}

const reactProxy = new Proxy(
  {},
  {
    get(_target, prop) {
      if (!activeReact) {
        throw new Error(`React hook ${String(prop)} called outside harness`);
      }
      return activeReact[prop];
    },
  },
);

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

Module._load = function (request, parent, ...rest) {
  if (request === "react") {
    return reactProxy;
  }
  if (request === "@/utils/schedule-after-paint") {
    return {
      scheduleAfterPaint: (fn) => {
        const job = { fn, cancelled: false };
        scheduledPaints.push(job);
        return () => {
          job.cancelled = true;
        };
      },
    };
  }
  if (request === "../services/reset-app-data.service") {
    return {
      resetAppData: async () => {
        resetServiceCalls += 1;
        return nextResetImpl();
      },
    };
  }
  return originalLoad.call(this, request, parent, ...rest);
};

require.extensions[".ts"] = require.extensions[".tsx"] = (module, filename) => {
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      jsx: ts.JsxEmit.ReactJSX,
    },
    fileName: filename,
  }).outputText;
  module._compile(code, filename);
};

const { useResetData } = require("@/modules/settings/hooks/use-reset-data");

beforeEach(() => {
  scheduledPaints = [];
  resetServiceCalls = 0;
  replacementAnnouncements = 0;
  nextResetImpl = async () => {
    replacementAnnouncements += 1;
  };
});

test("SET-F05 (Probe F): deduplicates double-invokes before render, during paint deferral, and while in flight", async () => {
  const gate = createDeferred();
  nextResetImpl = async () => {
    await gate.promise;
    replacementAnnouncements += 1;
  };

  const hook = createHookHarness(useResetData);
  assert.equal(hook.current.pending, false);

  // Two immediate synchronous invocations before any paint or render settle
  const first = hook.current.resetData();
  const second = hook.current.resetData();
  assert.equal(first, second);
  assert.equal(hook.current.pending, true);
  // Busy state painted before heavy reset service runs
  assert.equal(resetServiceCalls, 0);
  assert.equal(scheduledPaints.length, 1);

  flushPaints();
  await Promise.resolve();
  assert.equal(resetServiceCalls, 1);

  // Third invocation while resetAppData is still awaiting
  const third = hook.current.resetData();
  assert.equal(third, first);
  assert.equal(resetServiceCalls, 1);

  gate.resolve();
  const results = await Promise.all([first, second, third]);
  assert.deepEqual(results, [true, true, true]);
  assert.equal(resetServiceCalls, 1);
  assert.equal(replacementAnnouncements, 1);
  assert.equal(hook.current.pending, false);
  assert.equal(hook.current.error, null);

  hook.unmount();
});

test("SET-F05: releases in-flight ownership on failure and supports clean retry", async () => {
  let attempt = 0;
  const retryGate = createDeferred();
  nextResetImpl = async () => {
    attempt += 1;
    if (attempt === 1) {
      throw new Error("storage busy");
    }
    await retryGate.promise;
    replacementAnnouncements += 1;
  };

  const hook = createHookHarness(useResetData);

  const failedRun = hook.current.resetData();
  flushPaints();
  assert.equal(await failedRun, false);
  assert.equal(resetServiceCalls, 1);
  assert.equal(replacementAnnouncements, 0);
  assert.equal(hook.current.pending, false);
  assert.equal(hook.current.error, "resetData.resetFailed");

  // Retry succeeds and blocks concurrent submissions while pending
  const retryRun = hook.current.resetData();
  assert.equal(hook.current.pending, true);
  assert.equal(hook.current.error, null);

  // clearError is a safe no-op while in flight
  hook.current.clearError();

  const duplicateRetry = hook.current.resetData();
  assert.equal(duplicateRetry, retryRun);

  flushPaints();
  await Promise.resolve();
  assert.equal(resetServiceCalls, 2);

  retryGate.resolve();
  assert.equal(await retryRun, true);
  assert.equal(resetServiceCalls, 2);
  assert.equal(replacementAnnouncements, 1);
  assert.equal(hook.current.pending, false);
  assert.equal(hook.current.error, null);

  hook.unmount();
});

test("SET-F05: unmounting while reset is in flight skips post-unmount state updates", async () => {
  const gate = createDeferred();
  nextResetImpl = async () => {
    await gate.promise;
    replacementAnnouncements += 1;
  };

  const hook = createHookHarness(useResetData);
  const run = hook.current.resetData();
  flushPaints();
  await Promise.resolve();
  assert.equal(resetServiceCalls, 1);

  // DatabaseProvider unmounts Settings tree during replacement
  hook.unmount();
  gate.resolve();
  assert.equal(await run, true);
  assert.equal(hook.setStateAfterUnmountCount, 0);
});

test("SET-F05: ResetDataModal preserves RESET phrase guard, pending suppression, and keyboard dismissal", () => {
  const modalSource = fs.readFileSync(
    path.join(root, "modules/settings/components/reset-data-modal.tsx"),
    "utf8",
  );
  assert.match(modalSource, /RESET_DATA_CONFIRMATION_PHRASE = "RESET"/);
  assert.match(modalSource, /if \(pending\) return;\s*Keyboard\.dismiss\(\);/);
  assert.match(
    modalSource,
    /if \(pending \|\| !isConfirmed\) return;\s*Keyboard\.dismiss\(\);/,
  );
  assert.match(modalSource, /disabled=\{!isConfirmed \|\| pending\}/);
  assert.match(modalSource, /onRequestClose=\{handleCancel\}/);

  const screenSource = fs.readFileSync(
    path.join(root, "modules/settings/screens/settings-screen.tsx"),
    "utf8",
  );
  assert.match(
    screenSource,
    /<ResetDataModal[\s\S]*onCancel=\{\(\) => \{\s*if \(resetData\.pending\) return;/,
  );
});
