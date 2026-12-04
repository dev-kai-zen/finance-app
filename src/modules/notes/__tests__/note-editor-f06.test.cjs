const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../../..");

let launchCameraCalls = 0;
let pendingPickerResult = null;

const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

Module._load = function (request, parent, ...rest) {
  if (request === "expo-image-picker") {
    return {
      launchCameraAsync: async () => {
        launchCameraCalls += 1;
        await new Promise((resolve) => setTimeout(resolve, 20));
        return { canceled: true, assets: [] };
      },
      launchImageLibraryAsync: async () => ({ canceled: true, assets: [] }),
      requestCameraPermissionsAsync: async () => ({ granted: true }),
      getPendingResultAsync: async () => pendingPickerResult,
      MediaTypeOptions: { Images: "images" },
    };
  }
  if (request === "@/modules/security") {
    return {
      appLockLifecycle: {
        withLockSuspended: async (work) => work(),
      },
    };
  }
  if (request === "react-native") {
    return { Platform: { OS: "android" } };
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

function mountUseNoteAttachments(editorSessionId = 1) {
  let cursor = 0;
  const slots = [];
  const effects = [];
  const cleanups = [];
  const hookPath = path.resolve(__dirname, "../hooks/use-note-attachments.ts");
  const localRequire = Module.createRequire(hookPath);

  const same = (a, b) =>
    a && b && a.length === b.length && a.every((value, i) => Object.is(value, b[i]));

  const react = {
    useState(initial) {
      const index = cursor++;
      if (!(index in slots)) {
        slots[index] = typeof initial === "function" ? initial() : initial;
      }
      return [
        slots[index],
        (value) => {
          slots[index] =
            typeof value === "function" ? value(slots[index]) : value;
        },
      ];
    },
    useRef(initial) {
      const index = cursor++;
      return slots[index] ?? (slots[index] = { current: initial });
    },
    useCallback(callback, deps) {
      const index = cursor++;
      if (!same(slots[index]?.deps, deps)) {
        slots[index] = { deps, callback };
      }
      return slots[index].callback;
    },
    useEffect(callback, deps) {
      const index = cursor++;
      if (!same(slots[index], deps)) {
        slots[index] = deps;
        effects.push(() => {
          cleanups[index]?.();
          cleanups[index] = callback();
        });
      }
    },
  };

  const code = ts.transpileModule(fs.readFileSync(hookPath, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: hookPath,
  }).outputText;

  const exports = {};
  vm.runInNewContext(code, {
    exports,
    require: (name) => (name === "react" ? react : localRequire(name)),
    process: { env: {} },
  });
  const { useNoteAttachments } = exports;

  return {
    render() {
      cursor = 0;
      const value = useNoteAttachments([], editorSessionId);
      effects.splice(0).forEach((run) => run());
      return value;
    },
    unmount() {
      cleanups.forEach((cleanup) => cleanup?.());
    },
  };
}

test("NOTE-F06: concurrent camera picks execute at most once", async () => {
  launchCameraCalls = 0;
  pendingPickerResult = null;
  const hook = mountUseNoteAttachments(1);
  try {
    const state = hook.render();
    await Promise.all([state.pickFromCamera(), state.pickFromCamera()]);
    assert.equal(launchCameraCalls, 1);
  } finally {
    hook.unmount();
  }
});

test("NOTE-F06: recovered Android picker results attach for the active editor session", async () => {
  pendingPickerResult = {
    canceled: false,
    assets: [
      {
        uri: "file:///tmp/recovered.jpg",
        fileName: "recovered.jpg",
        mimeType: "image/jpeg",
        fileSize: 10,
      },
    ],
  };

  const hook = mountUseNoteAttachments(3);
  try {
    let state = hook.render();
    await state.recoverPendingPickerResults();
    state = hook.render();
    assert.equal(state.drafts.length, 1);
    assert.equal(state.drafts[0].name, "recovered.jpg");
  } finally {
    hook.unmount();
  }
});

test("NOTE-F06: save and attachment sheet guard hooks are present in production components", () => {
  const editorSource = fs.readFileSync(
    path.resolve(__dirname, "../components/note-editor-modal.tsx"),
    "utf8",
  );
  const gridSource = fs.readFileSync(
    path.resolve(__dirname, "../components/note-attachments-grid.tsx"),
    "utf8",
  );
  assert.match(editorSource, /saveInFlightRef\.current/);
  assert.match(
    editorSource,
    /if \(saving \|\| picking \|\| saveInFlightRef\.current\)/,
  );
  assert.match(gridSource, /pickDelayRef/);
  assert.match(gridSource, /clearPickDelay/);
  assert.match(gridSource, /disabled=\{picking\}/);
});