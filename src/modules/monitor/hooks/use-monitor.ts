import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_MONITOR_PAGE_SIZE,
  getAllTables,
  getTableData,
} from "../repositories/monitor.repository";
import { executeMonitorQuery } from "../services/execute-monitor-query.service";
import { vacuumMonitorDatabase } from "../services/vacuum-database.service";
import type {
  ExecuteMonitorQueryOptions,
  QueryResult,
  TableDataResult,
  TableInfo,
} from "../types/monitor.types";

export function useMonitor() {
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [selectedTable, setSelectedTableState] = useState<string | null>(null);
  const [tablePage, setTablePage] = useState(0);
  const [tableData, setTableData] = useState<TableDataResult | null>(null);
  const [queryResult, setQueryResult] = useState<QueryResult | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const isMountedRef = useRef(true);
  const isVacuumingRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const refreshTables = useCallback(() => {
    try {
      setLoading(true);
      const list = getAllTables();
      setTables(list);
    } catch (err: any) {
      console.error("Failed to load monitor tables:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadTableData = useCallback((tableName: string, page = 0) => {
    try {
      const safePage = Math.max(0, Math.floor(page));
      const data = getTableData(
        tableName,
        DEFAULT_MONITOR_PAGE_SIZE,
        safePage * DEFAULT_MONITOR_PAGE_SIZE,
      );
      setTableData(data);
    } catch (err: any) {
      if (__DEV__) {
        console.error(`Failed to load data for ${tableName}:`, err);
      }
    }
  }, []);

  const setSelectedTable = useCallback((tableName: string | null) => {
    setSelectedTableState(tableName);
    setTablePage(0);
  }, []);

  const goToTablePage = useCallback((page: number) => {
    setTablePage(Math.max(0, Math.floor(page)));
  }, []);

  useEffect(() => {
    refreshTables();
  }, [refreshTables]);

  useEffect(() => {
    if (selectedTable) {
      loadTableData(selectedTable, tablePage);
    } else {
      setTableData(null);
    }
  }, [selectedTable, tablePage, loadTableData]);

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
        setQueryError(err?.message || "SQL Execution Error");
        setQueryResult(null);
      }
    },
    [refreshTables],
  );

  const vacuum = useCallback(async () => {
    if (isVacuumingRef.current) {
      return {
        success: false,
        error: "Database vacuum is already in progress.",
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
      const rawMessage = err?.message || "Failed to vacuum SQLite database.";
      const msg = rawMessage.includes("SQL statements in progress")
        ? "Database is busy with other queries. Wait a moment and try VACUUM again."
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
    selectedTable,
    setSelectedTable,
    tablePage,
    tablePageSize: DEFAULT_MONITOR_PAGE_SIZE,
    goToTablePage,
    tableData,
    queryResult,
    queryError,
    clearQueryError: () => setQueryError(null),
    loading,
    runQuery,
    vacuum,
    refreshTables,
  };
}
