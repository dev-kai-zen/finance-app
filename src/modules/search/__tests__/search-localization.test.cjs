const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function loadTranslationDict(locale) {
  const filePath = path.resolve(
    __dirname,
    `../../../infrastructure/localization/translations/${locale}.ts`,
  );
  const exports = {};
  const compiled = ts.transpileModule(fs.readFileSync(filePath, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  vm.runInNewContext(compiled, { exports });
  return exports[locale];
}

function makeTranslator(dict) {
  return (key, options) => {
    const parts = key.split(".");
    let cur = dict;
    for (const part of parts) {
      cur = cur?.[part];
    }
    if (typeof cur !== "string") {
      return options?.defaultValue ?? key;
    }
    if (!options) return cur;
    return cur.replace(/%\{(\w+)\}/g, (_, token) =>
      options[token] !== undefined && options[token] !== null
        ? String(options[token])
        : `%{${token}}`,
    );
  };
}

function createLocalizedSearchHarness({ locale, dict, isPrivate = false }) {
  const slots = [];
  const effects = [];
  const cleanups = [];
  const paintCallbacks = new Set();
  const timers = new Map();
  let cursor = 0;
  let dirty = false;
  let now = 0;
  let timerId = 0;
  let unmounted = false;
  let output;
  let currentQuery = "";

  const same = (a, b) =>
    a && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));

  const react = {
    useState(initial) {
      const i = cursor++;
      if (!(i in slots)) {
        slots[i] = typeof initial === "function" ? initial() : initial;
      }
      return [
        slots[i],
        (value) => {
          assert.equal(unmounted, false);
          const next = typeof value === "function" ? value(slots[i]) : value;
          if (!Object.is(next, slots[i])) {
            slots[i] = next;
            dirty = true;
          }
        },
      ];
    },
    useRef(initial) {
      const i = cursor++;
      return slots[i] ?? (slots[i] = { current: initial });
    },
    useMemo(create, deps) {
      const i = cursor++;
      if (!same(slots[i]?.deps, deps)) {
        slots[i] = { deps, value: create() };
      }
      return slots[i].value;
    },
    useCallback(cb, deps) {
      return react.useMemo(() => cb, deps);
    },
    useEffect(effect, deps) {
      const i = cursor++;
      if (!same(slots[i], deps)) {
        slots[i] = deps;
        effects.push(() => {
          cleanups[i]?.();
          cleanups[i] = effect();
        });
      }
    },
  };

  const t = makeTranslator(dict);
  const exports = {};
  const source = fs.readFileSync(
    path.resolve(__dirname, "../hooks/use-general-search.ts"),
    "utf8",
  );
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;

  const txDate = new Date(2026, 11, 1); // Dec 1, 2026
  const subDate = new Date(2026, 11, 15); // Dec 15, 2026

  vm.runInNewContext(compiled, {
    exports,
    console,
    setTimeout(cb, delay) {
      const id = ++timerId;
      timers.set(id, { cb, at: now + delay });
      return id;
    },
    clearTimeout(id) {
      timers.delete(id);
    },
    require(name) {
      if (name === "react") return react;
      if (name === "@/infrastructure/localization") {
        return { useLocalization: () => ({ locale, t }) };
      }
      if (name === "@/modules/settings") {
        return {
          usePrivacyMode: () => ({ isPrivate }),
          formatPrivacyAmount: (amt, priv) => (priv ? "••••••" : amt),
        };
      }
      if (name === "@/utils/currency") {
        return { formatCurrency: (amt, code) => `${code} ${(amt / 100).toFixed(2)}` };
      }
      if (name === "@/utils/schedule-after-paint") {
        return {
          scheduleAfterPaint: (cb) => {
            paintCallbacks.add(cb);
            return () => paintCallbacks.delete(cb);
          },
        };
      }
      if (name === "../constants/search-catalog") {
        return { SEARCH_CATALOG: [], SUGGESTED_SHORTCUT_IDS: [] };
      }
      if (name === "@/modules/transactions") {
        return {
          searchTransactions: () => [
            {
              id: "tx_blank",
              name: "",
              categoryName: null,
              note: null,
              occurredAt: txDate,
              amountMinorUnits: -5000,
              currencyCode: "PHP",
              type: "expense",
            },
          ],
        };
      }
      if (name === "@/modules/accounts") {
        return { searchAccounts: () => [], searchPockets: () => [] };
      }
      if (name === "@/modules/categories") return { searchCategories: () => [] };
      if (name === "@/modules/budgets") return { searchBudgets: () => [] };
      if (name === "@/modules/goals") return { searchGoals: () => [] };
      if (name === "@/modules/labels") return { searchLabels: () => [] };
      if (name === "@/modules/notes") {
        return {
          searchNotes: () => [
            { id: "note_blank", title: "", contentPreview: "Some note", color: null },
          ],
        };
      }
      if (name === "@/modules/scheduled-transactions") {
        return {
          searchScheduledTransactions: () => [
            { id: "sched_weekly", name: "", note: null, frequency: "weekly", intervalCount: 1, amountMinorUnits: 50000, currencyCode: "PHP" },
            { id: "sched_monthly", name: "Rent", note: null, frequency: "monthly", intervalCount: 1, amountMinorUnits: 1200000, currencyCode: "PHP" },
            { id: "sched_biweekly", name: "Allowance", note: null, frequency: "weekly", intervalCount: 2, amountMinorUnits: 30000, currencyCode: "PHP" },
            { id: "sched_once", name: "Tax", note: null, frequency: "once", intervalCount: 1, amountMinorUnits: 80000, currencyCode: "PHP" },
          ],
        };
      }
      if (name === "@/modules/subscriptions") {
        return {
          searchSubscriptions: () => [
            {
              id: "sub_1",
              name: "Music",
              status: "active",
              billingCycle: "monthly",
              amountMinorUnits: 14900,
              currencyCode: "PHP",
              nextRenewalDate: subDate,
              archivedAt: null,
              color: null,
            },
          ],
        };
      }
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });

  function settle() {
    let iterations = 0;
    do {
      assert.ok(++iterations < 30);
      cursor = 0;
      dirty = false;
      output = exports.useGeneralSearch(currentQuery, true);
      effects.splice(0).forEach((run) => run());
    } while (dirty);
    return output;
  }

  return {
    txDate,
    subDate,
    run(query) {
      currentQuery = query;
      settle();
      now += 150;
      for (const [id, timer] of [...timers]) {
        if (timer.at <= now) {
          timers.delete(id);
          timer.cb();
        }
      }
      settle();
      const jobs = [...paintCallbacks];
      paintCallbacks.clear();
      jobs.forEach((fn) => fn());
      return settle();
    },
    unmount() {
      cleanups.forEach((fn) => fn?.());
      unmounted = true;
    },
  };
}

test("GSQE-F08: Global Search formats dates by app locale, localizes fallbacks, and replaces raw schedule enums in EN, FIL, and ES", () => {
  const cases = [
    {
      locale: "en",
      bcp47: "en-US",
      fallbackTx: "Transaction",
      fallbackNote: "Note",
      fallbackSchedule: "Scheduled Transaction",
      weekly: "Weekly",
      monthly: "Monthly",
      biweekly: "Every 2 weeks",
      once: "Once",
    },
    {
      locale: "fil",
      bcp47: "fil-PH",
      fallbackTx: "Transaksyon",
      fallbackNote: "Tala",
      fallbackSchedule: "Naka-iskedyul na Transaksyon",
      weekly: "Lingguhan",
      monthly: "Buwan-buwan",
      biweekly: "Tuwing 2 linggo",
      once: "Isang beses",
    },
    {
      locale: "es",
      bcp47: "es-ES",
      fallbackTx: "Transacción",
      fallbackNote: "Nota",
      fallbackSchedule: "Transacción programada",
      weekly: "Semanal",
      monthly: "Mensual",
      biweekly: "Cada 2 semanas",
      once: "Una vez",
    },
  ];

  for (const c of cases) {
    const dict = loadTranslationDict(c.locale);
    const h = createLocalizedSearchHarness({ locale: c.locale, dict });
    const res = h.run("test");

    const byCategory = new Map(res.sections.map((s) => [s.category, s.data]));

    // 1. Transaction fallback title + app-locale date formatting
    const tx = byCategory.get("transaction")[0];
    assert.equal(tx.title, c.fallbackTx, `${c.locale}: transaction fallback title`);
    const expectedTxDate = h.txDate.toLocaleDateString(c.bcp47, {
      month: "short",
      day: "numeric",
    });
    assert.ok(
      tx.description.startsWith(expectedTxDate),
      `${c.locale}: expected transaction date "${expectedTxDate}" in "${tx.description}"`,
    );

    // 2. Subscription renewal date formatted with app locale
    const sub = byCategory.get("subscription")[0];
    const expectedSubDate = h.subDate.toLocaleDateString(c.bcp47, {
      month: "short",
      day: "numeric",
    });
    assert.ok(
      sub.description.includes(expectedSubDate),
      `${c.locale}: expected renewal date "${expectedSubDate}" in "${sub.description}"`,
    );

    // 3. Note blank-title fallback
    const note = byCategory.get("note")[0];
    assert.equal(note.title, c.fallbackNote, `${c.locale}: note fallback title`);

    // 4. Schedules: localized fallback title & localized recurrence (no raw lowercase enum)
    const schedules = byCategory.get("schedule");
    assert.equal(schedules[0].title, c.fallbackSchedule, `${c.locale}: schedule fallback title`);
    assert.ok(schedules[0].description.startsWith(`${c.weekly} · `), `${c.locale}: weekly schedule description = ${schedules[0].description}`);
    assert.ok(schedules[1].description.startsWith(`${c.monthly} · `), `${c.locale}: monthly schedule description = ${schedules[1].description}`);
    assert.ok(schedules[2].description.startsWith(`${c.biweekly} · `), `${c.locale}: biweekly schedule description = ${schedules[2].description}`);
    assert.ok(schedules[3].description.startsWith(`${c.once} · `), `${c.locale}: once schedule description = ${schedules[3].description}`);

    for (const s of schedules) {
      assert.equal(/^(once|daily|weekly|monthly|yearly)\s·/.test(s.description), false, `${c.locale}: raw enum must not appear in "${s.description}"`);
    }

    h.unmount();
  }
});

test("GSQE-F08: TransactionFormModal footer Cancel, Save Record, and Saving... localize visible and accessibility copy in EN, FIL, and ES", () => {
  const formPath = path.resolve(
    __dirname,
    "../../transactions/components/transaction-form-modal.tsx",
  );
  const source = fs.readFileSync(formPath, "utf8");

  // Extract actual footerRow JSX block from production TransactionFormModal
  const startIdx = source.indexOf('<View style={styles.footerRow}>');
  const endIdx = source.indexOf('</KeyboardStickyView>', startIdx);
  assert.ok(startIdx > 0 && endIdx > startIdx, "footerRow block must exist in TransactionFormModal");
  const footerJsx = source.slice(startIdx, endIdx).trim();

  const expected = {
    en: { cancel: "Cancel", save: "Save Record", saving: "Saving..." },
    fil: { cancel: "Kanselahin", save: "I-save ang Rekord", saving: "Nagsi-save..." },
    es: { cancel: "Cancelar", save: "Guardar registro", saving: "Guardando..." },
  };

  for (const locale of ["en", "fil", "es"]) {
    const dict = loadTranslationDict(locale);
    const t = makeTranslator(dict);

    for (const pending of [false, true]) {
      const exports = {};
      const wrapped = `export function renderFooter({ t, pending, styles, cancelRef, saveRef, handleRequestClose, handleSave }) { return (${footerJsx}); }`;
      const compiled = ts.transpileModule(wrapped, {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
          jsx: ts.JsxEmit.ReactJSX,
        },
      }).outputText;

      vm.runInNewContext(compiled, {
        exports,
        require(name) {
          if (name === "react/jsx-runtime") {
            return {
              jsx: (type, props) => ({ type, props: props || {} }),
              jsxs: (type, props) => ({ type, props: props || {} }),
            };
          }
          throw new Error(`Unexpected require: ${name}`);
        },
        View: "View",
        Pressable: "Pressable",
        Text: "Text",
      });

      const tree = exports.renderFooter({
        t,
        pending,
        styles: {},
        cancelRef: null,
        saveRef: null,
        handleRequestClose: () => {},
        handleSave: () => {},
      });

      const [cancelBtn, saveBtn] = tree.props.children;
      const expectedSave = pending ? expected[locale].saving : expected[locale].save;

      assert.equal(cancelBtn.props.accessibilityLabel, expected[locale].cancel);
      assert.equal(cancelBtn.props.children.props.children, expected[locale].cancel);
      assert.equal(saveBtn.props.accessibilityLabel, expectedSave);
      assert.equal(saveBtn.props.children.props.children, expectedSave);
    }
  }
});
