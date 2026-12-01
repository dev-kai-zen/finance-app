const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm"), ts = require("typescript");
const source = fs.readFileSync(path.join(__dirname, "../hooks/use-data-import.ts"), "utf8");
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;

function setup() {
  const hooks = [], effects = [], timers = new Map(), paints = new Set(), jobs = [];
  let cursor = 0, reads = 0, historyReads = 0, api, nextTimer = 0;
  let catalogShouldThrow = false;
  let replaceListener = null;
  let pickImpl = async () => file;
  let mappingImpl = async (_doc, opts) => opts;
  const same = (a, b) => a && b && a.length === b.length && a.every((v, i) => v === b[i]);
  const effect = (fn, deps) => {
    const index = cursor++, old = hooks[index];
    if (!old || !same(old.deps, deps)) {
      hooks[index] = { deps, cleanup: old?.cleanup };
      effects.push(() => { old?.cleanup?.(); hooks[index].cleanup = fn(); });
    }
  };
  const catalog = { accounts: [], categories: [], accountTypes: [], currencies: ["PHP"], sourceKeys: [], fingerprints: [] };
  const file = { document: { headers: ["Date"], rows: [{ number: 2, cells: ["2026-01-02"] }] }, hash: "file", name: "file.csv" };
  class ImportValidationError extends Error {}
  class ImportWorkCancelled extends Error {}
  const imports = {
    react: {
      useState(initial) {
        const index = cursor++;
        hooks[index] ??= { value: typeof initial === "function" ? initial() : initial };
        return [hooks[index].value, (next) => { hooks[index].value = typeof next === "function" ? next(hooks[index].value) : next; }];
      },
      useRef(initial) { const index = cursor++; return hooks[index] ??= { current: initial }; },
      useCallback(fn, deps) { const index = cursor++; if (!hooks[index] || !same(hooks[index].deps, deps)) hooks[index] = { deps, fn }; return hooks[index].fn; },
      useEffect: effect,
    },
    "expo-router": { useFocusEffect: (fn) => effect(fn, [fn]) },
    "react-native": { DeviceEventEmitter: { emit: () => {} } },
    "@/infrastructure/database": {
      subscribeToDatabaseReplacement: (fn) => {
        replaceListener = fn;
        return () => { if (replaceListener === fn) replaceListener = null; };
      },
    },
    "@/utils/schedule-after-paint": { scheduleAfterPaint: (fn) => { paints.add(fn); return () => paints.delete(fn); } },
    "@/modules/currencies": { useCurrencyPreferences: () => ({ preferences: { defaultCurrency: "PHP" } }) },
    "@/modules/pro": { PRO_LIMITS: { FREE_MAX_ACCOUNTS: 5 }, useProStatus: () => ({ isPro: false }) },
    "../services/import-catalog.service": {
      getImportCatalog: () => {
        reads++;
        if (catalogShouldThrow) throw new Error("db unavailable");
        return catalog;
      },
    },
    "../services/prepare-import-preview.service": { prepareImportPreviewAsync: (...args) => new Promise((resolve, reject) => jobs.push({ args, resolve, reject })) },
    "../services/import-files.service": { pickImportFile: (...args) => pickImpl(...args) },
    "../services/commit-import.service": {},
    "../repositories/imports.repository": { listImportHistory: () => { historyReads++; return []; } },
    "../utils/csv": { ImportValidationError, suggestColumns: () => ({ date: 0 }), parseImportDate: () => new Date(2026, 0, 2) },
    "../utils/import-preview": { sourceAccountNames: () => ["Cash"], sourceCategories: () => [] },
    "../utils/import-work": { ImportWorkCancelled },
    "../utils/import-analysis": { analyzeImportAsync: async () => ({ accountNames: ["Cash"], categoryNames: [], types: [], dates: null, transfer: {} }) },
    "../utils/prepare-import-mappings": { prepareImportMappingsAsync: (...args) => mappingImpl(...args) },
  };
  const module = { exports: {} };
  vm.runInNewContext(code, {
    module, exports: module.exports, require: (name) => { assert.ok(name in imports, name); return imports[name]; },
    setTimeout: (fn) => { timers.set(++nextTimer, fn); return nextTimer; },
    clearTimeout: (id) => timers.delete(id),
  });
  const render = () => { cursor = 0; api = module.exports.useDataImport(); while (effects.length) effects.shift()(); return api; };
  const flushTimers = () => { const pending = [...timers.values()]; timers.clear(); pending.forEach((fn) => fn()); };
  const flushPaints = () => { const pending = [...paints]; paints.clear(); pending.forEach((fn) => fn()); };
  return {
    render, flushTimers, flushPaints, jobs, file,
    get reads() { return reads; },
    get historyReads() { return historyReads; },
    setCatalogShouldThrow(value) { catalogShouldThrow = value; },
    setPickImpl(fn) { pickImpl = fn; },
    setMappingImpl(fn) { mappingImpl = fn; },
    triggerDatabaseReplacement() { replaceListener?.(); },
    unmount() { hooks.forEach((hook) => hook?.cleanup?.()); },
    async pick() { const picking = api.pick(); flushTimers(); await picking; return render(); },
  };
}

test("V2-08: pending previews clear immediately, coalesce typing, and reject stale results", async () => {
  const env = setup(); env.render(); assert.equal(env.reads, 0);
  env.flushPaints(); env.render(); assert.equal(env.reads, 1);
  let state = await env.pick();
  assert.equal(state.preview, null); assert.equal(state.previewPending, true);
  env.flushTimers(); env.flushPaints(); assert.equal(env.jobs.length, 1);
  const old = env.jobs[0];
  state.patch({ source: "A" }); state = env.render();
  state.patch({ source: "AB" }); state = env.render();
  state.patch({ source: "ABC" }); state = env.render();
  assert.equal(env.reads, 2); assert.equal(env.jobs.length, 1);
  assert.equal(old.args[5].isCancelled(), true);
  env.flushTimers(); env.flushPaints(); assert.equal(env.jobs.length, 2);
  old.resolve({ ready: true, signature: "stale", rows: [] }); await new Promise(setImmediate);
  state = env.render(); assert.equal(state.preview, null); assert.equal(state.previewPending, true);
  env.jobs[1].resolve({ ready: true, signature: "current", rows: [] }); await new Promise(setImmediate);
  state = env.render(); assert.equal(state.preview.signature, "current"); assert.equal(state.previewPending, false);
  state.patch({ source: "next" }); state = env.render();
  assert.equal(state.preview, null); assert.equal(state.previewPending, true);
  env.flushTimers(); env.flushPaints();
  const last = env.jobs.at(-1); env.unmount(); assert.equal(last.args[5].isCancelled(), true);
});

test("V2-08: unmount cancels the initial database read and a queued preview", async () => {
  const env = setup(); env.render(); env.unmount(); env.flushPaints(); assert.equal(env.reads, 0);
  const other = setup(); other.render(); other.flushPaints(); other.render(); await other.pick();
  other.unmount(); other.flushTimers(); other.flushPaints(); assert.equal(other.jobs.length, 0);
});

test("IMP-F04: history query is deferred until step === 'history'", () => {
  const env = setup();
  let state = env.render();
  env.flushPaints();
  state = env.render();
  assert.equal(env.historyReads, 0, "History must not be queried on mount / step file");

  state.setStep("history");
  state = env.render();
  assert.equal(env.historyReads, 1, "History must be queried when navigating to step history");
});

test("failed reload clears stale ready preview and successful retry recovers cleanly", async () => {
  const env = setup();
  env.render();
  env.flushPaints();
  env.render();
  await env.pick();
  env.flushTimers();
  env.flushPaints();
  env.jobs[0].resolve({ ready: true, signature: "sig-1", rows: [] });
  await new Promise(setImmediate);

  let state = env.render();
  assert.equal(state.preview?.ready, true);

  // Trigger a failing reload
  env.setCatalogShouldThrow(true);
  const reloading = state.reload();
  env.flushTimers();
  const ok = await reloading;
  assert.equal(ok, false);

  state = env.render();
  assert.equal(state.error, "failed");
  assert.equal(state.preview, null, "Stale ready preview must be cleared after failed reload");
  assert.equal(state.previewPending, false, "Failed reload must not leave infinite previewPending spinner");

  // Retry reload once database is healthy again
  env.setCatalogShouldThrow(false);
  const retry = state.reload();
  env.flushTimers();
  const retryOk = await retry;
  assert.equal(retryOk, true);

  state = env.render();
  assert.equal(state.error, null);
  assert.equal(state.previewPending, true);
  env.flushTimers();
  env.flushPaints();
  assert.equal(env.jobs.length, 2);
  env.jobs[1].resolve({ ready: true, signature: "sig-2", rows: [] });
  await new Promise(setImmediate);
  state = env.render();
  assert.equal(state.preview?.signature, "sig-2");
});

test("database replacement invalidates in-flight pick and matching completions", async () => {
  const env = setup();
  env.render();
  env.flushPaints();
  let state = env.render();

  let resolvePick;
  env.setPickImpl(() => new Promise((resolve) => { resolvePick = resolve; }));

  const picking = state.pick();
  env.flushTimers();
  await new Promise(setImmediate);
  assert.equal(env.render().busy, true);

  // Simulate database replacement while native picker is still open
  env.triggerDatabaseReplacement();
  state = env.render();
  assert.equal(state.busy, false, "Replacement must release busy state");
  assert.equal(state.step, "file");
  assert.equal(state.file, null);

  // Stale picker resolves after replacement -> must be ignored
  resolvePick(env.file);
  const pickResult = await picking;
  assert.equal(pickResult, false);
  state = env.render();
  assert.equal(state.file, null, "Stale pick must not populate file after DB replacement");
  assert.equal(state.step, "file", "Stale pick must not advance step after DB replacement");

  // Also test unmount during in-flight matching
  env.flushPaints();
  env.setPickImpl(async () => env.file);
  state = await env.pick();
  assert.equal(state.step, "columns");

  let resolveMapping, cancelledCheck;
  env.setMappingImpl((_doc, opts, _cat, workOpts) => {
    cancelledCheck = workOpts.isCancelled;
    return new Promise((resolve) => { resolveMapping = () => resolve(opts); });
  });
  const matchingPromise = state.matching();
  env.flushTimers();
  await new Promise(setImmediate);
  assert.equal(cancelledCheck(), false);

  env.unmount();
  assert.equal(cancelledCheck(), true, "Unmount must mark in-flight matching as cancelled");
  resolveMapping();
  const matchOk = await matchingPromise;
  assert.equal(matchOk, false);
});


