const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");
const { DatabaseSync } = require("node:sqlite");

const root = path.resolve(__dirname, "../../..");
let sqlite;
let database;
const scheduledNotifications = [];
let activeQueue = [];

const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(
    this,
    request.startsWith("@/") ? path.join(root, request.slice(2)) : request,
    parent,
    ...rest,
  );
};

const createMock = () => {
  const fn = () => createMock();
  return new Proxy(fn, {
    get: (_target, prop) => {
      if (prop === Symbol.toPrimitive) return () => "";
      if (prop === "create") return (s) => s || {};
      return createMock();
    },
  });
};

const originalLoad = Module._load;
Module._load = function (request, ...args) {
  if (request === "@/infrastructure/database/client") {
    return {
      get db() {
        return database;
      },
    };
  }
  if (request === "react-native") {
    return new Proxy(
      {
        Platform: { OS: "android" },
        DeviceEventEmitter: { emit: () => {}, addListener: () => ({ remove: () => {} }) },
        StyleSheet: { create: (s) => s || {}, hairlineWidth: 1, flatten: (s) => s },
      },
      {
        get(target, prop) {
          if (prop in target) return target[prop];
          return createMock();
        },
      },
    );
  }
  if (request === "expo-notifications") {
    return {
      SchedulableTriggerInputTypes: { DATE: "date", DAILY: "daily" },
      getAllScheduledNotificationsAsync: async () => [...activeQueue],
      cancelScheduledNotificationAsync: async (id) => {
        activeQueue = activeQueue.filter((item) => item.identifier !== id);
      },
      scheduleNotificationAsync: async (req) => {
        scheduledNotifications.push(req);
        activeQueue = activeQueue.filter((item) => item.identifier !== req.identifier);
        activeQueue.push(req);
      },
    };
  }
  if (request.includes("drizzle/migrations") || request.endsWith("migrations")) {
    return {};
  }
  if (
    request.startsWith("expo") ||
    request.startsWith("@expo") ||
    request.startsWith("react") ||
    request === "lucide-react-native"
  ) {
    return createMock();
  }
  return originalLoad.call(this, request, ...args);
};

require.extensions[".tsx"] = require.extensions[".ts"] = (module, filename) => {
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

function aliasSelectColumns(query) {
  const selectMatch = query.match(/^\s*select\s+/i);
  if (!selectMatch) return query;
  const selectStart = selectMatch[0].length;
  let depth = 0;
  let quote = null;
  let fromStart = -1;

  for (let index = selectStart; index < query.length; index += 1) {
    const char = query[index];
    if (quote) {
      if (char === quote && query[index - 1] !== "\\") quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") {
      quote = char;
      continue;
    }
    if (char === "(") depth += 1;
    else if (char === ")") depth -= 1;
    else if (depth === 0 && /^\sfrom\s/i.test(query.slice(index))) {
      fromStart = index;
      break;
    }
  }

  if (fromStart < 0) return query;
  const selectList = query.slice(selectStart, fromStart);
  const columns = [];
  let columnStart = 0;
  depth = 0;
  quote = null;
  for (let index = 0; index <= selectList.length; index += 1) {
    const char = selectList[index];
    if (quote) {
      if (char === quote && selectList[index - 1] !== "\\") quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") quote = char;
    else if (char === "(") depth += 1;
    else if (char === ")") depth -= 1;
    else if ((char === "," && depth === 0) || index === selectList.length) {
      columns.push(selectList.slice(columnStart, index).trim());
      columnStart = index + 1;
    }
  }

  return `${query.slice(0, selectStart)}${columns
    .map((column, index) =>
      `${column.replace(/\s+as\s+"[^"]+"\s*$/i, "")} AS "__raw_${index}"`,
    )
    .join(", ")}${query.slice(fromStart)}`;
}

const { drizzle } = require("drizzle-orm/expo-sqlite");
const schema = require("@/infrastructure/database/schema");

function setupTestDb() {
  scheduledNotifications.length = 0;
  activeQueue = [];
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON;");

  const journal = require(path.join(root, "../drizzle/meta/_journal.json"));
  for (const entry of journal.entries) {
    const file = path.join(root, "../drizzle", `${entry.tag}.sql`);
    const sqlContent = fs.readFileSync(file, "utf-8");
    for (const stmt of sqlContent.split("--> statement-breakpoint")) {
      const trimmed = stmt.trim();
      if (trimmed) sqlite.exec(trimmed);
    }
  }

  database = drizzle(
    {
      prepareSync(query) {
        return {
          executeSync(params) {
            const stmt = sqlite.prepare(query);
            if (
              /^\s*(select|pragma|with)\b/i.test(query) ||
              /\breturning\b/i.test(query)
            ) {
              const rows = stmt.all(...params);
              return {
                getAllSync: () => rows,
                getFirstSync: () => rows[0] ?? null,
              };
            }
            const result = stmt.run(...params);
            return {
              changes: Number(result.changes),
              lastInsertRowId: Number(result.lastInsertRowid),
            };
          },
          executeForRawResultSync(params) {
            const stmt = sqlite.prepare(aliasSelectColumns(query));
            const rows = stmt.all(...params);
            return { getAllSync: () => rows.map((row) => Object.values(row)) };
          },
        };
      },
    },
    { schema },
  );

  const now = Date.now();
  sqlite.exec(`
    INSERT INTO account_types (id, name, account_group, sort_order, icon_key, is_system, created_at, updated_at)
    VALUES ('act_dep', 'Deposit', 'asset', 0, 'landmark', 1, ${now}, ${now});
    INSERT INTO accounts (id, account_type_id, name, currency_code, opening_balance_minor_units, opening_balance_at, is_archived, sort_order, created_at, updated_at)
    VALUES ('acc_1', 'act_dep', 'Checking', 'PHP', 100000, ${now}, 0, 0, ${now}, ${now});
    INSERT INTO categories (id, name, type, icon, is_system, sort_order, created_at, updated_at)
    VALUES ('cat_rent', 'Rent', 'expense', 'home', 1, 0, ${now}, ${now});
  `);
}

const {
  saveScheduledTransactionInContext,
} = require("../../scheduled-transactions/services/save-scheduled-transaction.service.ts");
const {
  scheduleTxReminders,
} = require("../services/schedule-tx-reminders.service.ts");

function addOneTimeSchedule(name, dueDate) {
  return saveScheduledTransactionInContext(
    {
      transactionType: "expense",
      accountId: "acc_1",
      categoryId: "cat_rent",
      amountMinorUnits: -50000,
      name,
      frequency: "once",
      intervalCount: 1,
      startsAt: dueDate,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      endMode: "never",
      weekendPolicy: "exact",
      autoPost: false,
    },
    undefined,
    database,
  );
}

function localDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

test("NW-F05 (Probe D + day 30/31/36/37/38): includes advance reminders inside 30-day alert horizon across year boundary and excludes out-of-horizon alerts", async () => {
  setupTestDb();
  try {
    const s30 = addOneTimeSchedule("Due Day 30", new Date(2026, 11, 31, 9, 0));
    const s31 = addOneTimeSchedule("Rent Jan 1", new Date(2027, 0, 1, 9, 0));
    const s36 = addOneTimeSchedule("Due Day 36", new Date(2027, 0, 6, 9, 0));
    const s37 = addOneTimeSchedule("Due Day 37", new Date(2027, 0, 7, 9, 0));
    const s38 = addOneTimeSchedule("Due Day 38", new Date(2027, 0, 8, 9, 0));

    // Case 1: now = Dec 1, 2026 00:00 -> alert horizon ends Dec 31, 2026 00:00
    const res1 = await scheduleTxReminders(
      true,
      "09:00",
      [0, 1, 7],
      new Date(2026, 11, 1, 0, 0, 0, 0),
    );
    assert.equal(res1.ok, true);

    const byId1 = new Map(
      activeQueue.map((item) => [item.identifier, localDateKey(item.trigger.date)]),
    );

    // Day 30 (Dec 31 09:00): lead 7 (Dec 24 09:00) and lead 1 (Dec 30 09:00) included; lead 0 (Dec 31 09:00 > Dec 31 00:00) excluded
    assert.equal(byId1.get(`reminder-sched-${s30.id}_1_7`), "2026-12-24 09:00");
    assert.equal(byId1.get(`reminder-sched-${s30.id}_1_1`), "2026-12-30 09:00");
    assert.equal(byId1.has(`reminder-sched-${s30.id}_1_0`), false);

    // Day 31 (Jan 1, 2027 09:00 — Probe D): lead 7 (Dec 25 09:00) MUST be scheduled; lead 1/0 excluded
    assert.equal(byId1.get(`reminder-sched-${s31.id}_1_7`), "2026-12-25 09:00");
    assert.equal(byId1.has(`reminder-sched-${s31.id}_1_1`), false);
    assert.equal(byId1.has(`reminder-sched-${s31.id}_1_0`), false);

    // Day 36 (Jan 6, 2027 09:00): lead 7 (Dec 30 09:00) included; lead 1/0 excluded
    assert.equal(byId1.get(`reminder-sched-${s36.id}_1_7`), "2026-12-30 09:00");
    assert.equal(byId1.has(`reminder-sched-${s36.id}_1_1`), false);

    // Day 37 (Jan 7 09:00): lead 7 is Dec 31 09:00 > Dec 31 00:00 -> excluded at 00:00
    assert.equal(byId1.has(`reminder-sched-${s37.id}_1_7`), false);
    // Day 38 (Jan 8 09:00): always excluded
    assert.equal(byId1.has(`reminder-sched-${s38.id}_1_7`), false);

    // Case 2: now = Dec 1, 2026 10:00 -> alert horizon ends Dec 31, 2026 10:00
    // Now Day 37's lead-7 alert (Dec 31 09:00 <= Dec 31 10:00) MUST be scheduled; Day 38 remains excluded
    const res2 = await scheduleTxReminders(
      true,
      "09:00",
      [0, 1, 7],
      new Date(2026, 11, 1, 10, 0, 0, 0),
    );
    assert.equal(res2.ok, true);
    const byId2 = new Map(
      activeQueue.map((item) => [item.identifier, localDateKey(item.trigger.date)]),
    );
    assert.equal(byId2.get(`reminder-sched-${s37.id}_1_7`), "2026-12-31 09:00");
    assert.equal(byId2.has(`reminder-sched-${s38.id}_1_7`), false);
  } finally {
    sqlite.close();
  }
});

test("NW-F05: handles short-month boundary (Jan 31 -> Mar 3), same-day midnight due dates, and invalid lead day clamping", async () => {
  setupTestDb();
  try {
    // Jan 31, 2026 + 30 calendar days = Mar 2, 2026; due Mar 3, 2026 with lead 7 -> Feb 24, 2026 09:00
    const marchBill = addOneTimeSchedule("March Bill", new Date(2026, 2, 3, 18, 0));
    // Same-day midnight occurrence on Jan 31, 2026 00:00 with now = 08:00 and reminder time 09:00
    const todayBill = addOneTimeSchedule("Today Midnight Bill", new Date(2026, 0, 31, 0, 0));
    // Far-future occurrence due May 1, 2026 must NOT be included even if malformed lead day 90 is passed
    const farBill = addOneTimeSchedule("May Bill", new Date(2026, 4, 1, 9, 0));

    const res = await scheduleTxReminders(
      true,
      "09:00",
      [0, 7, 90, -1, 2.5],
      new Date(2026, 0, 31, 8, 0, 0, 0),
    );
    assert.equal(res.ok, true);

    const byId = new Map(
      activeQueue.map((item) => [item.identifier, localDateKey(item.trigger.date)]),
    );

    assert.equal(byId.get(`reminder-sched-${marchBill.id}_1_7`), "2026-02-24 09:00");
    assert.equal(byId.get(`reminder-sched-${todayBill.id}_1_0`), "2026-01-31 09:00");
    assert.equal(byId.has(`reminder-sched-${farBill.id}_1_90`), false);
    assert.equal(byId.has(`reminder-sched-${farBill.id}_1_7`), false);

    // Same-day reminder time earlier than now (07:00 <= 08:00) is excluded
    const resPast = await scheduleTxReminders(
      true,
      "07:00",
      [0],
      new Date(2026, 0, 31, 8, 0, 0, 0),
    );
    assert.equal(resPast.ok, true);
    assert.equal(activeQueue.length, 0);
  } finally {
    sqlite.close();
  }
});

test("NW-F05: preserves exact local wall-clock hour across spring/fall DST transition dates", async () => {
  setupTestDb();
  try {
    // March 2026 (US/EU spring-forward window) and November 2026 (fall-back window)
    const springBill = addOneTimeSchedule("Spring Bill", new Date(2026, 2, 20, 12, 0));
    const fallBill = addOneTimeSchedule("Fall Bill", new Date(2026, 10, 10, 12, 0));

    await scheduleTxReminders(true, "08:45", [7], new Date(2026, 1, 15, 10, 0, 0, 0));
    const springMatch = activeQueue.find(
      (item) => item.identifier === `reminder-sched-${springBill.id}_1_7`,
    );
    assert.ok(springMatch, "Spring bill advance reminder should be scheduled");
    assert.equal(localDateKey(springMatch.trigger.date), "2026-03-13 08:45");

    await scheduleTxReminders(true, "08:45", [7], new Date(2026, 9, 10, 10, 0, 0, 0));
    const fallMatch = activeQueue.find(
      (item) => item.identifier === `reminder-sched-${fallBill.id}_1_7`,
    );
    assert.ok(fallMatch, "Fall bill advance reminder should be scheduled");
    assert.equal(localDateKey(fallMatch.trigger.date), "2026-11-03 08:45");
  } finally {
    sqlite.close();
  }
});
