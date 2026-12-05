import * as SQLite from "expo-sqlite";
import { DATABASE_NAME, sqliteDatabase } from "@/infrastructure/database/client";
import { isDevModeAllowed } from "@/utils/dev-mode";
import type {
  ColumnInfo,
  ExecuteMonitorQueryOptions,
  QueryResult,
  TableDataResult,
  TableInfo,
} from "../types/monitor.types";
import { collectQueryResultColumns } from "../utils/collect-query-result-columns";
import { inspectMonitorSql } from "../utils/inspect-monitor-sql";

function readSelectStatementColumnNames(sql: string): string[] {
  if (typeof sqliteDatabase.prepareSync !== "function") {
    return [];
  }

  try {
    const statement = sqliteDatabase.prepareSync(sql);
    try {
      return statement.getColumnNamesSync();
    } finally {
      statement.finalizeSync?.();
    }
  } catch {
    return [];
  }
}

export const DEFAULT_MONITOR_PAGE_SIZE = 50;
export const MAX_MONITOR_PAGE_SIZE = 200;
export const MAX_CONSOLE_RESULT_ROWS = 200;
const MAX_CONSOLE_CUSTOM_ROW_CAP = 1000;

function quoteSqliteIdentifier(name: string): string {
  return `"${name.replace(/"/g, '""')}"`;
}

function quoteSqliteStringLiteral(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function clampPositiveInt(value: number, fallback: number, max: number): number {
  if (!Number.isFinite(value)) return fallback;
  const floored = Math.floor(value);
  if (floored < 1) return 1;
  return Math.min(floored, max);
}

function clampNonNegativeInt(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.floor(value));
}

function tableExistsInMaster(tableName: string): boolean {
  const row = sqliteDatabase.getFirstSync<{ name: string }>(
    `SELECT name FROM sqlite_master WHERE type = 'table' AND name = ${quoteSqliteStringLiteral(tableName)} LIMIT 1;`,
  );
  return row?.name === tableName;
}

function assertDevModeAllowed(): void {
  if (!isDevModeAllowed()) {
    throw new Error("SQLite Monitor is not available in this build.");
  }
}

export function getDatabaseJournalMode(): string {
  if (!isDevModeAllowed()) {
    return "UNKNOWN";
  }
  const row = sqliteDatabase.getFirstSync<{ journal_mode?: string }>(
    "PRAGMA journal_mode;",
  );
  const mode = row?.journal_mode?.trim();
  return mode ? mode.toUpperCase() : "UNKNOWN";
}

export function getAllTables(): TableInfo[] {
  if (!isDevModeAllowed()) {
    return [];
  }
  try {
    const tables = sqliteDatabase.getAllSync<{ name: string; sql: string }>(
      "SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name ASC;",
    );

    const result: TableInfo[] = [];

    for (const table of tables) {
      try {
        const quotedName = quoteSqliteIdentifier(table.name);
        const countRow = sqliteDatabase.getFirstSync<{ count: number }>(
          `SELECT COUNT(*) AS count FROM ${quotedName};`,
        );
        const columns = sqliteDatabase.getAllSync<ColumnInfo>(
          `PRAGMA table_info(${quotedName});`,
        );

        result.push({
          name: table.name,
          rowCount: countRow?.count ?? 0,
          columns,
          sql: table.sql || "",
        });
      } catch {
        result.push({
          name: table.name,
          rowCount: 0,
          columns: [],
          sql: table.sql || "",
        });
      }
    }

    return result;
  } catch (err) {
    if (__DEV__) {
      console.error("Failed to query SQLite tables:", err);
    }
    throw err;
  }
}

export function getTableData(
  tableName: string,
  limit = DEFAULT_MONITOR_PAGE_SIZE,
  offset = 0,
): TableDataResult {
  if (!isDevModeAllowed()) {
    return {
      rows: [],
      columns: [],
      totalCount: 0,
    };
  }
  try {
    if (!tableName || !tableExistsInMaster(tableName)) {
      return {
        rows: [],
        columns: [],
        totalCount: 0,
      };
    }

    const safeLimit = clampPositiveInt(
      limit,
      DEFAULT_MONITOR_PAGE_SIZE,
      MAX_MONITOR_PAGE_SIZE,
    );
    const safeOffset = clampNonNegativeInt(offset);
    const quotedName = quoteSqliteIdentifier(tableName);

    const countRow = sqliteDatabase.getFirstSync<{ count: number }>(
      `SELECT COUNT(*) AS count FROM ${quotedName};`,
    );
    const totalCount = countRow?.count ?? 0;

    const rows = sqliteDatabase.getAllSync<any>(
      `SELECT * FROM ${quotedName} LIMIT ${safeLimit} OFFSET ${safeOffset};`,
    );

    let columns: string[] = collectQueryResultColumns(rows);
    if (columns.length === 0) {
      const colInfo = sqliteDatabase.getAllSync<ColumnInfo>(
        `PRAGMA table_info(${quotedName});`,
      );
      columns = colInfo.map((c) => c.name);
    }

    return {
      rows,
      columns,
      totalCount,
    };
  } catch (err) {
    if (__DEV__) {
      console.error(`Failed to fetch records for table ${tableName}:`, err);
    }
    throw err;
  }
}

export function executeRawQuery(
  rawSql: string,
  options: ExecuteMonitorQueryOptions = {},
): QueryResult {
  assertDevModeAllowed();
  const inspection = inspectMonitorSql(rawSql);

  if (inspection.kind === "empty") {
    return {
      columns: [],
      rows: [],
      rowCount: 0,
      executionTimeMs: 0,
      isWrite: false,
    };
  }

  if (inspection.kind === "blocked") {
    throw new Error(
      inspection.error ?? "This SQL statement is not allowed in SQL Console.",
    );
  }

  const isWrite = inspection.kind === "write";
  if (isWrite && !options.allowWrites) {
    throw new Error(
      "Write queries are blocked in read-only mode. Enable \"Allow write queries\" and confirm to execute DML/DDL statements.",
    );
  }

  const start = Date.now();

  if (inspection.returnsRows) {
    const rowCap = clampPositiveInt(
      options.maxRows ?? MAX_CONSOLE_RESULT_ROWS,
      MAX_CONSOLE_RESULT_ROWS,
      MAX_CONSOLE_CUSTOM_ROW_CAP,
    );
    const allRows = sqliteDatabase.getAllSync<Record<string, unknown>>(
      inspection.statement,
    );
    const executionTimeMs = Date.now() - start;
    const totalRowCount = allRows.length;
    const truncated = totalRowCount > rowCap;
    const rows = truncated ? allRows.slice(0, rowCap) : allRows;
    const columnsFromRows = collectQueryResultColumns(rows);
    const columns =
      columnsFromRows.length > 0
        ? columnsFromRows
        : readSelectStatementColumnNames(inspection.statement);

    return {
      columns,
      rows,
      rowCount: rows.length,
      totalRowCount,
      truncated,
      executionTimeMs,
      isWrite,
    };
  }

  const res = sqliteDatabase.runSync(inspection.statement);
  const executionTimeMs = Date.now() - start;

  return {
    columns: ["changes", "lastInsertRowId"],
    rows: [{ changes: res.changes, lastInsertRowId: res.lastInsertRowId }],
    rowCount: res.changes,
    executionTimeMs,
    isWrite,
  };
}

const VACUUM_MAX_ATTEMPTS = 5;
const VACUUM_RETRY_DELAY_MS = 300;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableVacuumError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return (
    message.includes("SQL statements in progress") ||
    message.includes("database is locked") ||
    message.includes("SQLITE_BUSY")
  );
}

export async function vacuumDatabase(): Promise<void> {
  assertDevModeAllowed();
  try {
    await sqliteDatabase.runAsync("PRAGMA wal_checkpoint(TRUNCATE);");
  } catch {
    // Best effort: flush WAL pages before vacuuming.
  }

  const vacuumConnection = SQLite.openDatabaseSync(DATABASE_NAME, {
    useNewConnection: true,
  });

  try {
    await vacuumConnection.runAsync("PRAGMA busy_timeout = 5000;");

    let lastError: unknown;
    for (let attempt = 0; attempt < VACUUM_MAX_ATTEMPTS; attempt += 1) {
      try {
        await vacuumConnection.runAsync("VACUUM;");
        return;
      } catch (error) {
        lastError = error;
        const canRetry =
          isRetryableVacuumError(error) && attempt < VACUUM_MAX_ATTEMPTS - 1;
        if (!canRetry) {
          throw error;
        }
        await delay(VACUUM_RETRY_DELAY_MS * (attempt + 1));
      }
    }

    throw lastError;
  } finally {
    try {
      await vacuumConnection.closeAsync();
    } catch {
      // Best-effort cleanup; never mask the primary VACUUM outcome.
    }
  }
}
