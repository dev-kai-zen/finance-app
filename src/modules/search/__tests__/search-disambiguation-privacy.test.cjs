const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function createSearchPresentationHarness({ isPrivate = false, hiddenAmountLabel = "Hidden amount" } = {}) {
  const slotsByKey = new Map();
  const cleanupsByKey = new Map();
  const pendingEffects = [];
  const paintCallbacks = new Set();
  const timers = new Map();
  let now = 0;
  let timerId = 0;
  let dirty = false;
  let unmounted = false;
  let activeKey = "root";
  let cursor = 0;

  const same = (a, b) =>
    a && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));

  function getSlots(key) {
    if (!slotsByKey.has(key)) slotsByKey.set(key, []);
    return slotsByKey.get(key);
  }
  function getCleanups(key) {
    if (!cleanupsByKey.has(key)) cleanupsByKey.set(key, []);
    return cleanupsByKey.get(key);
  }

  const react = {
    memo: (fn) => fn,
    useState(initial) {
      const key = activeKey;
      const slots = getSlots(key);
      const i = cursor++;
      if (!(i in slots)) {
        slots[i] = typeof initial === "function" ? initial() : initial;
      }
      return [
        slots[i],
        (value) => {
          assert.equal(unmounted, false, "State must not update after unmount");
          const next = typeof value === "function" ? value(slots[i]) : value;
          if (!Object.is(next, slots[i])) {
            slots[i] = next;
            dirty = true;
          }
        },
      ];
    },
    useRef(initial) {
      const slots = getSlots(activeKey);
      const i = cursor++;
      if (!(i in slots)) slots[i] = { current: initial };
      return slots[i];
    },
    useMemo(create, deps) {
      const slots = getSlots(activeKey);
      const i = cursor++;
      if (!same(slots[i]?.deps, deps)) {
        slots[i] = { deps, value: create() };
      }
      return slots[i].value;
    },
    useCallback(callback, deps) {
      return react.useMemo(() => callback, deps);
    },
    useEffect(effect, deps) {
      const key = activeKey;
      const slots = getSlots(key);
      const cleanups = getCleanups(key);
      const i = cursor++;
      if (!same(slots[i], deps)) {
        slots[i] = deps;
        pendingEffects.push(() => {
          cleanups[i]?.();
          cleanups[i] = effect();
        });
      }
    },
    createElement(type, props, ...children) {
      return { type, props: { ...(props || {}), children } };
    },
  };

  const jsxRuntime = {
    jsx: (type, props) => ({ type, props: props || {} }),
    jsxs: (type, props) => ({ type, props: props || {} }),
    Fragment: "Fragment",
  };

  function compileModule(absPath, requireFn) {
    const exports = {};
    const compiled = ts.transpileModule(fs.readFileSync(absPath, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
      },
    }).outputText;

    vm.runInNewContext(compiled, {
      exports,
      console,
      setTimeout(callback, delay) {
        const id = ++timerId;
        timers.set(id, { callback, at: now + delay, delay });
        return id;
      },
      clearTimeout(id) {
        timers.delete(id);
      },
      require(name) {
        if (name === "react") return { default: react, ...react };
        if (name === "react/jsx-runtime") return jsxRuntime;
        return requireFn(name);
      },
    });
    return exports;
  }

  let privacyFlag = isPrivate;
  let isSearchOpen = true;
  const navigatedRoutes = [];

  const translations = {
    "search.hiddenAmount": hiddenAmountLabel,
    "search.sectionTransactions": "TRANSACTIONS",
    "search.sectionAccounts": "ACCOUNTS",
    "search.sectionPockets": "POCKETS",
    "search.sectionCategories": "CATEGORIES",
    "search.sectionBudgets": "BUDGETS",
    "search.sectionGoals": "SAVINGS GOALS",
    "search.sectionNotes": "NOTES",
    "search.sectionSchedules": "SCHEDULED TRANSACTIONS",
    "search.sectionLabels": "LABELS & TAGS",
    "search.sectionSubscriptions": "SUBSCRIPTIONS",
    "search.screenCategoriesExpense": "Expense Categories",
    "search.screenCategoriesIncome": "Income Categories",
    "search.suggestedTitle": "SUGGESTED",
    "search.errorSubtitle": "Error",
    "subscriptions.cycleMonthly": "Monthly",
  };

  const t = (key, opts) => translations[key] ?? opts?.defaultValue ?? key;

  const formatCurrency = (minorUnits, code) => {
    const sign = minorUnits < 0 ? "-" : "";
    const abs = (Math.abs(minorUnits) / 100).toFixed(2);
    return `${sign}${code} ${abs}`;
  };

  const useGeneralSearchModule = compileModule(
    path.resolve(__dirname, "../hooks/use-general-search.ts"),
    (name) => {
      if (name === "@/infrastructure/localization") return { useLocalization: () => ({ t }) };
      if (name === "@/utils/currency") return { formatCurrency };
      if (name === "@/utils/schedule-after-paint") {
        return {
          scheduleAfterPaint: (cb) => {
            paintCallbacks.add(cb);
            return () => paintCallbacks.delete(cb);
          },
        };
      }
      if (name === "@/modules/settings") {
        return {
          usePrivacyMode: () => ({ isPrivate: privacyFlag }),
          formatPrivacyAmount: (amount, priv) => (priv ? "••••••" : amount),
        };
      }
      if (name === "../constants/search-catalog") {
        return { SEARCH_CATALOG: [], SUGGESTED_SHORTCUT_IDS: [] };
      }
      if (name === "@/modules/transactions") {
        return {
          searchTransactions: () => [
            {
              id: "tx_1",
              name: "Coffee",
              categoryName: "Food",
              note: "Morning latte secret",
              occurredAt: new Date(2026, 11, 1),
              amountMinorUnits: -15000,
              currencyCode: "PHP",
              type: "expense",
            },
            {
              id: "tx_2",
              name: "Coffee",
              categoryName: "Food",
              note: "Refund from cafe",
              occurredAt: new Date(2026, 10, 28),
              amountMinorUnits: 15000,
              currencyCode: "PHP",
              type: "expense",
            },
            {
              id: "tx_note_only",
              name: "",
              categoryName: null,
              note: "Private wire note",
              occurredAt: new Date(2026, 10, 20),
              amountMinorUnits: -50000,
              currencyCode: "PHP",
              type: "expense",
            },
          ],
        };
      }
      if (name === "@/modules/accounts") {
        return {
          searchAccounts: () => [
            { id: "acc_php", name: "Savings", currencyCode: "PHP", accountTypeName: "Bank" },
            { id: "acc_usd", name: "Savings", currencyCode: "USD", accountTypeName: "Wallet" },
          ],
          searchPockets: () => [
            { id: "poc_1", name: "Emergency", accountId: "acc_php", accountName: "BDO" },
            { id: "poc_2", name: "Emergency", accountId: "acc_usd", accountName: "GCash" },
          ],
        };
      }
      if (name === "@/modules/categories") {
        return {
          searchCategories: () => [
            { id: "cat_exp", name: "Bonus", type: "expense" },
            { id: "cat_inc", name: "Bonus", type: "income" },
          ],
        };
      }
      if (name === "@/modules/budgets") {
        return {
          searchBudgets: () => [
            { id: "bud_1", categoryId: "cat_exp", categoryName: "Food", amountMinorUnits: 500000, currencyCode: "PHP" },
          ],
        };
      }
      if (name === "@/modules/goals") {
        return {
          searchGoals: () => [
            { id: "goal_1", name: "Emergency", targetAmountMinorUnits: 10000000, currencyCode: "PHP" },
          ],
        };
      }
      if (name === "@/modules/notes") {
        return {
          searchNotes: () => [
            { id: "note_1", title: "Meeting", contentPreview: "Discuss Q4 salary numbers", color: null },
            { id: "note_2", title: "Meeting", contentPreview: "Dentist appointment Friday", color: null },
          ],
        };
      }
      if (name === "@/modules/scheduled-transactions") {
        return {
          searchScheduledTransactions: () => [
            { id: "sched_1", name: "", note: "Secret rent memo", frequency: "monthly", amountMinorUnits: 1200000, currencyCode: "PHP" },
          ],
        };
      }
      if (name === "@/modules/labels") {
        return {
          searchLabels: () => [{ id: "lbl_1", name: "Work", color: null }],
        };
      }
      if (name === "@/modules/subscriptions") {
        return {
          searchSubscriptions: () => [
            {
              id: "sub_1",
              name: "Cloud",
              status: "active",
              billingCycle: "monthly",
              amountMinorUnits: 54900,
              currencyCode: "PHP",
              nextRenewalDate: new Date(2026, 11, 15),
              archivedAt: null,
              color: null,
            },
          ],
        };
      }
      throw new Error(`Unexpected dependency in use-general-search: ${name}`);
    },
  );

  const themeMock = {
    colors: {
      background: "#fff",
      border: "#ccc",
      danger: "#ef4444",
      onPrimary: "#fff",
      primary: "#2563eb",
      surface: "#f8fafc",
      surfaceMuted: "#f1f5f9",
      textMuted: "#64748b",
      textPrimary: "#0f172a",
      textSecondary: "#475569",
    },
    spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 },
    borderRadius: { small: 6, medium: 10, large: 14, round: 999 },
  };

  const modalModule = compileModule(
    path.resolve(__dirname, "../components/general-search-modal.tsx"),
    (name) => {
      if (name === "react-native") {
        return {
          Keyboard: { dismiss: () => {} },
          Modal: "Modal",
          Platform: { OS: "android" },
          Pressable: "Pressable",
          SectionList: "SectionList",
          StyleSheet: { create: (s) => s, absoluteFill: {} },
          Text: "Text",
          TextInput: "TextInput",
          View: "View",
          useWindowDimensions: () => ({ width: 320, height: 640 }),
        };
      }
      if (name === "expo-router") {
        return { useRouter: () => ({ navigate: (route) => navigatedRoutes.push(route) }) };
      }
      if (name === "react-native-safe-area-context") {
        return { useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) };
      }
      if (name === "lucide-react-native") {
        return new Proxy({}, { get: (_, prop) => String(prop) });
      }
      if (name === "@/components/page-container") return { PageLoadingState: "PageLoadingState" };
      if (name === "@/constants/layout") return { isTabletOrDesktop: () => false };
      if (name === "@/hooks") return { useRegisterActiveModal: () => {} };
      if (name === "@/hooks/use-app-theme") {
        return {
          useAppTheme: () => themeMock,
          useThemeStyles: (factory) => factory(themeMock),
        };
      }
      if (name === "@/infrastructure/localization") return { useLocalization: () => ({ t }) };
      if (name === "../context/search-context") {
        return {
          useSearch: () => ({
            isSearchOpen,
            closeSearch: () => {
              isSearchOpen = false;
            },
          }),
        };
      }
      if (name === "../hooks/use-general-search") return useGeneralSearchModule;
      throw new Error(`Unexpected dependency in general-search-modal: ${name}`);
    },
  );

  let lastTree = null;
  const mountedComponentKeys = new Set();

  function renderNode(node, pathKey) {
    if (!node || typeof node !== "object") return node;
    if (Array.isArray(node)) {
      return node.map((child, idx) => renderNode(child, `${pathKey}.${idx}`));
    }
    if (typeof node.type === "function") {
      const compKey = `${pathKey}:${node.type.name || "anon"}`;
      mountedComponentKeys.add(compKey);
      const prevKey = activeKey;
      const prevCursor = cursor;
      activeKey = compKey;
      cursor = 0;
      const rendered = node.type(node.props || {});
      activeKey = prevKey;
      cursor = prevCursor;
      return renderNode(rendered, compKey);
    }
    const nextProps = { ...(node.props || {}) };
    if (nextProps.children !== undefined) {
      nextProps.children = renderNode(nextProps.children, `${pathKey}.c`);
    }
    return { ...node, props: nextProps };
  }

  function settle() {
    let iterations = 0;
    do {
      assert.ok(++iterations < 40, "Render loop must settle");
      dirty = false;
      const prevKeys = new Set(mountedComponentKeys);
      mountedComponentKeys.clear();
      lastTree = renderNode(
        { type: modalModule.GeneralSearchModal, props: {} },
        "root",
      );
      for (const oldKey of prevKeys) {
        if (!mountedComponentKeys.has(oldKey)) {
          const cleanups = cleanupsByKey.get(oldKey) || [];
          cleanups.forEach((fn) => fn?.());
          cleanupsByKey.delete(oldKey);
          slotsByKey.delete(oldKey);
        }
      }
      pendingEffects.splice(0).forEach((run) => run());
    } while (dirty);
    return lastTree;
  }

  function findNode(node, predicate) {
    if (!node || typeof node !== "object") return null;
    if (Array.isArray(node)) {
      for (const child of node) {
        const hit = findNode(child, predicate);
        if (hit) return hit;
      }
      return null;
    }
    if (predicate(node)) return node;
    if (node.props?.children !== undefined) {
      return findNode(node.props.children, predicate);
    }
    return null;
  }

  function collectText(node, out = []) {
    if (typeof node === "string" || typeof node === "number") {
      out.push(String(node));
    } else if (Array.isArray(node)) {
      node.forEach((n) => collectText(n, out));
    } else if (node && typeof node === "object" && node.props) {
      collectText(node.props.children, out);
    }
    return out;
  }

  function renderSectionRows() {
    const sectionList = findNode(lastTree, (n) => n.type === "SectionList");
    assert.ok(sectionList, "SectionList must render");
    const rowsByCategory = new Map();
    for (const section of sectionList.props.sections) {
      const renderedRows = section.data.map((item, idx) => {
        const element = sectionList.props.renderItem({ item });
        const tree = renderNode(element, `row.${section.category}.${idx}`);
        return {
          item,
          tree,
          texts: collectText(tree),
          accessibilityLabel: tree.props.accessibilityLabel,
          onPress: tree.props.onPress,
        };
      });
      rowsByCategory.set(section.category, renderedRows);
    }
    return rowsByCategory;
  }

  return {
    settle,
    renderSectionRows,
    navigatedRoutes,
    typeQuery(text) {
      const input = findNode(lastTree, (n) => n.type === "TextInput");
      input.props.onChangeText(text);
      return settle();
    },
    setPrivate(next) {
      privacyFlag = next;
      return settle();
    },
    advance(ms) {
      now += ms;
      for (const [id, timer] of [...timers]) {
        if (timer.at <= now) {
          timers.delete(id);
          timer.callback();
        }
      }
      return settle();
    },
    paint() {
      const jobs = [...paintCallbacks];
      paintCallbacks.clear();
      jobs.forEach((job) => job());
      return settle();
    },
    unmount() {
      for (const cleanups of cleanupsByKey.values()) {
        cleanups.forEach((fn) => fn?.());
      }
      cleanupsByKey.clear();
      mountedComponentKeys.clear();
      unmounted = true;
    },
  };
}

test("GSQE-F07: renders distinguishing descriptions for same-name results and navigates to exact record ID", () => {
  const h = createSearchPresentationHarness({ isPrivate: false });
  h.settle();
  h.typeQuery("coffee");
  h.advance(150);
  h.paint();

  const rows = h.renderSectionRows();

  // Same-name transactions: visually distinguished by date, amount/sign, and note
  const txRows = rows.get("transaction");
  assert.equal(txRows.length, 3);
  assert.ok(txRows[0].texts.some((t) => t.includes("-PHP 150.00") && t.includes("Morning latte secret")));
  assert.ok(txRows[1].texts.some((t) => t.includes("PHP 150.00") && !t.includes("-PHP 150.00") && t.includes("Refund from cafe")));
  assert.notEqual(txRows[0].texts.join("|"), txRows[1].texts.join("|"));

  // Same-name accounts: distinguished by type & currency
  const accRows = rows.get("account");
  assert.ok(accRows[0].texts.includes("Bank · PHP"));
  assert.ok(accRows[1].texts.includes("Wallet · USD"));

  // Same-name pockets: distinguished by parent account name
  const pocRows = rows.get("pocket");
  assert.ok(pocRows[0].texts.some((t) => t.includes("BDO")));
  assert.ok(pocRows[1].texts.some((t) => t.includes("GCash")));

  // Same-name categories: distinguished by expense vs income
  const catRows = rows.get("category");
  assert.ok(catRows[0].texts.includes("Expense Categories"));
  assert.ok(catRows[1].texts.includes("Income Categories"));

  // Same-name notes: distinguished by content preview
  const noteRows = rows.get("note");
  assert.ok(noteRows[0].texts.some((t) => t.includes("Discuss Q4 salary numbers")));
  assert.ok(noteRows[1].texts.some((t) => t.includes("Dentist appointment Friday")));

  // Labels whose description equals badge do NOT render redundant duplicate text
  const labelRows = rows.get("label");
  const labelBadgeOccurrences = labelRows[0].texts.filter((t) => t === "LABELS & TAGS").length;
  assert.equal(labelBadgeOccurrences, 1, "Redundant description matching badge must not render twice");

  // Pressing the second same-name transaction navigates to tx_2 specifically
  txRows[1].onPress();
  h.advance(60);
  assert.equal(h.navigatedRoutes.length, 1);
  assert.ok(h.navigatedRoutes[0].includes("inspectId=tx_2"));

  h.unmount();
});

test("GSQE-F07 / Q-GSQE02: Privacy Mode masks amounts and hides note previews in both visual text and accessibilityLabel", () => {
  const h = createSearchPresentationHarness({
    isPrivate: true,
    hiddenAmountLabel: "Hidden amount",
  });
  h.settle();
  h.typeQuery("coffee");
  h.advance(150);
  h.paint();

  const rows = h.renderSectionRows();

  // Transactions: amounts masked as •••••• visually, "Hidden amount" for screen readers, notes hidden from title & description
  const txRows = rows.get("transaction");
  for (const row of txRows) {
    const visual = row.texts.join(" ");
    assert.ok(visual.includes("••••••"), `Transaction visual text must mask amount: ${visual}`);
    assert.equal(visual.includes("150.00"), false, "Raw amount must not appear visually in privacy mode");
    assert.equal(visual.includes("500.00"), false, "Raw amount must not appear visually in privacy mode");
    assert.equal(visual.includes("Morning latte secret"), false, "Transaction note must be hidden in privacy mode");
    assert.equal(visual.includes("Private wire note"), false, "Note-only transaction title must not leak note in privacy mode");

    assert.ok(row.accessibilityLabel.includes("Hidden amount"), `a11y must use spoken hidden label: ${row.accessibilityLabel}`);
    assert.equal(row.accessibilityLabel.includes("150.00"), false, "Raw amount must not leak to screen reader");
    assert.equal(row.accessibilityLabel.includes("••••••"), false, "Screen reader should speak Hidden amount, not bullet symbols");
    assert.equal(row.accessibilityLabel.includes("Morning latte secret"), false, "Transaction note must not leak to screen reader");
    assert.equal(row.accessibilityLabel.includes("Private wire note"), false, "Note-only title must not leak to screen reader");
  }

  // Subscriptions, Budgets, Goals, Schedules: all masked visually and in accessibilityLabel
  for (const [cat, leakedDigits] of [
    ["subscription", "549.00"],
    ["budget", "5000.00"],
    ["goal", "100000.00"],
    ["schedule", "12000.00"],
  ]) {
    const row = rows.get(cat)[0];
    const visual = row.texts.join(" ");
    assert.ok(visual.includes("••••••"), `${cat} visual text must mask amount`);
    assert.equal(visual.includes(leakedDigits), false, `${cat} must not leak raw amount visually`);
    assert.ok(row.accessibilityLabel.includes("Hidden amount"), `${cat} a11y must speak Hidden amount`);
    assert.equal(row.accessibilityLabel.includes(leakedDigits), false, `${cat} a11y must not leak raw amount`);
  }
  assert.equal(
    rows.get("schedule")[0].texts.join(" ").includes("Secret rent memo"),
    false,
    "Schedule note fallback must not leak in privacy mode",
  );

  // Notes: contentPreview omitted from both visual and accessibilityLabel in privacy mode
  for (const row of rows.get("note")) {
    const visual = row.texts.join(" ");
    assert.equal(visual.includes("Discuss Q4 salary numbers"), false);
    assert.equal(visual.includes("Dentist appointment Friday"), false);
    assert.equal(row.accessibilityLabel.includes("Discuss Q4 salary numbers"), false);
    assert.equal(row.accessibilityLabel.includes("Dentist appointment Friday"), false);
  }

  // Toggling Privacy Mode OFF immediately reveals descriptions and amounts without extra queries
  h.setPrivate(false);
  const unmaskedRows = h.renderSectionRows();
  assert.ok(unmaskedRows.get("transaction")[0].texts.join(" ").includes("-PHP 150.00"));
  assert.ok(unmaskedRows.get("note")[0].texts.join(" ").includes("Discuss Q4 salary numbers"));

  h.unmount();
});

test("GSQE-F07 / Q-GSQE02: search.hiddenAmount translation key exists in EN, FIL, and ES", () => {
  for (const file of ["en.ts", "fil.ts", "es.ts"]) {
    const content = fs.readFileSync(
      path.resolve(__dirname, `../../../infrastructure/localization/translations/${file}`),
      "utf8",
    );
    assert.match(content, /hiddenAmount:\s*"[^"]+"/, `${file} must define search.hiddenAmount`);
  }
});
