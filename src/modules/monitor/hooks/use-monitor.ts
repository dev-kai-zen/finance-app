import { useCallback, useEffect, useRef, useState } from "react";
import { DeviceEventEmitter } from "react-native";
import { useFocusEffect } from "expo-router";
import { useLocalization } from "@/infrastructure/localization";
import { scheduleAfterPaint } from "@/utils/schedule-after-paint";
import {
  DEFAULT_MONITOR_PAGE_SIZE,
  getAllTables,
  getDatabaseJournalMode,
  getTableData,
} from "../repositories/monitor.repository";
import {
  executeMonitorQuery,
  MONITOR_MUTATION_SOURCE_ID,
} from "../services/execute-monitor-query.service";
import { vacuumMonitorDatabase } from "../services/vacuum-database.service";
import type {
  ExecuteMonitorQueryOptions,
  QueryResult,
  TableDataResult,
  TableInfo,
} from "../types/monitor.types";

export function useMonitor() {
  const { t } = useLocalization();
  const tRef = useRef(t);
  tRef.current = t;
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [journalMode, setJournalMode] = useState<string>("—");
  const [tablesError, setTablesError] = useState<string | null>(null);
  const [selectedTable, setSelectedTableState] = useState<string | null>(null);
  const [tablePage, setTablePage] = useState(0);
  const [tableReloadNonce, setTableReloadNonce] = useState(0);
  const [tableData, setTableData] = useState<TableDataResult | null>(null);
  const [tableDataLoading, setTableDataLoading] = useState(false);
  const [tableDataError, setTableDataError] = useState<string | null>(null);
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const isMountedRef = useRef(true);
  const isVacuumingRef = useRef(false);
  const tablesRequestIdRef = useRef(0);
  const tableDataRequestIdRef = useRef(0);
  const cancelTablesReadRef = useRef<(() => void) | null>(null);
  const cancelTableDataReadRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      cancelTablesReadRef.current?.();
      cancelTablesReadRef.current = null;
      cancelTableDataReadRef.current?.();
      cancelTableDataReadRef.current = null;
    };
  }, []);

  const refreshTables = useCallback(() => {
    cancelTablesReadRef.current?.();
    cancelTablesReadRef.current = null;
    const requestId = ++tablesRequestIdRef.current;
    setLoading(true);
    setTablesError(null);

    cancelTablesReadRef.current = scheduleAfterPaint(() => {
      cancelTablesReadRef.current = null;
      if (!isMountedRef.current || requestId !== tablesRequestIdRef.current) {
        return;
      }
      try {
        const list = getAllTables();
        const mode = getDatabaseJournalMode();
        if (!isMountedRef.current || requestId !== tablesRequestIdRef.current) {
          return;
        }
        setTables(list);
        setJournalMode(mode);
      } catch (err: any) {
        if (__DEV__) {
          console.error("Failed to load monitor tables:", err);
        }
        if (isMountedRef.current && requestId === tablesRequestIdRef.current) {
          setTablesError(err?.message || tRef.current("monitor.loadTablesFailed"));
        }
      } finally {
        if (isMountedRef.current && requestId === tablesRequestIdRef.current) {
          setLoading(false);
        }
      }
    });
  }, []);

  const loadTableData = useCallback((tableName: string, page = 0) => {
    cancelTableDataReadRef.current?.();
    cancelTableDataReadRef.current = null;
    const requestId = ++tableDataRequestIdRef.current;
    setTableDataLoading(true);
    setTableDataError(null);

    cancelTableDataReadRef.current = scheduleAfterPaint(() => {
      cancelTableDataReadRef.current = null;
      if (!isMountedRef.current || requestId !== tableDataRequestIdRef.current) {
        return;
      }
      try {
        const safePage = Math.max(0, Math.floor(page));
        const data = getTableData(
          tableName,
          DEFAULT_MONITOR_PAGE_SIZE,
          safePage * DEFAULT_MONITOR_PAGE_SIZE,
        );
        if (!isMountedRef.current || requestId !== tableDataRequestIdRef.current) {
          return;
        }
        setTableData(data);
      } catch (err: any) {
        if (__DEV__) {
          console.error(`Failed to load data for ${tableName}:`, err);
        }
        if (isMountedRef.current && requestId === tableDataRequestIdRef.current) {
          setTableData(null);
          setTableDataError(
            err?.message ||
              tRef.current("monitor.loadTableRecordsFailed", {
                table: tableName,
              }),
          );
        }
      } finally {
        if (isMountedRef.current && requestId === tableDataRequestIdRef.current) {
          setTableDataLoading(false);
        }
      }
    });
  }, []);

  const setSelectedTable = useCallback((tableName: string | null) => {
    setSelectedTableState(tableName);
    setTablePage(0);
    setTableDataError(null);
    if (tableName !== null) {
      setTableData(null);
      setTableDataLoading(true);
      setTableReloadNonce((n) => n + 1);
    } else {
      setTableDataLoading(false);
    }
  }, []);

  const goToTablePage = useCallback((page: number) => {
    setTablePage(Math.max(0, Math.floor(page)));
  }, []);

  const reloadSelectedTable = useCallback(() => {
    if (selectedTable) {
      setTableReloadNonce((n) => n + 1);
    }
  }, [selectedTable]);

  const clearQueryError = useCallback(() => {
    setQueryError(null);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshTables();
      const subscription =
        typeof DeviceEventEmitter?.addListener === "function"
          ? DeviceEventEmitter.addListener(
              "FINANCE_APP_TRANSACTION_MUTATED",
              (payload?: { sourceId?: string }) => {
                if (payload?.sourceId === MONITOR_MUTATION_SOURCE_ID) return;
                refreshTables();
              },
            )
          : null;
      return () => {
        subscription?.remove();
        cancelTablesReadRef.current?.();
        cancelTablesReadRef.current = null;
      };
    }, [refreshTables]),
  );

  useEffect(() => {
    if (selectedTable) {
      loadTableData(selectedTable, tablePage);
    } else {
      cancelTableDataReadRef.current?.();
      cancelTableDataReadRef.current = null;
      tableDataRequestIdRef.current += 1;
      setTableDataLoading(false);
      setTableData(null);
      setTableDataError(null);
    }
  }, [selectedTable, tablePage, tableReloadNonce, loadTableData]);

  const runQuery = useCallback(
    (sql: string, options?: ExecuteMonitorQueryOptions) => {
      try {
        setQueryError(null);
        const res = executeMonitorQuery(sql, options);
        setQueryResult(res);
        if (res.isWrite) {
          refreshTables();
        }
      } catch (err: any) {
        setQueryError(err?.message || tRef.current("monitor.sqlExecutionError"));
        setQueryResult(null);
      }
    },
    [refreshTables],
  );

  const vacuum = useCallback(async () => {
    if (isVacuumingRef.current) {
      return {
        success: false,
        error: tRef.current("monitor.vacuumInProgressError"),
      };
    }
    isVacuumingRef.current = true;
    try {
      setQueryError(null);
      await vacuumMonitorDatabase();
      if (isMountedRef.current) {
        refreshTables();
      }
      return { success: true, error: null };
    } catch (err: any) {
      const rawMessage =
        err?.message || tRef.current("monitor.vacuumFailedFallback");
      const msg = rawMessage.includes("SQL statements in progress")
        ? tRef.current("monitor.vacuumBusyError")
        : rawMessage;
      if (__DEV__) {
        console.error("Failed to vacuum SQLite database:", err);
      }
      return { success: false, error: msg };
    } finally {
      isVacuumingRef.current = false;
    }
  }, [refreshTables]);

  return {
    tables,
    journalMode,
    tablesError,
    selectedTable,
    setSelectedTable,
    tablePage,
    tablePageSize: DEFAULT_MONITOR_PAGE_SIZE,
    goToTablePage,
    reloadSelectedTable,
    tableData,
    tableDataLoading,
    tableDataError,
    queryResult,
    queryError,
    clearQueryError,
    loading,
    runQuery,
    vacuum,
    refreshTables,
  };
}
