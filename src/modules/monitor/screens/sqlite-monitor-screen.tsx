import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import {
  ConfirmModal,
  HorizontalScrollView,
  InfoModal,
  NotificationModal,
  PageContainer,
  PageEmptyState,
  PageHeader,
  ThemedSwitch,
} from "@/components";
import { useLocalization } from "@/infrastructure/localization";
import { useExperiencePreferences } from "@/modules/settings";
import { isTabletOrDesktop } from "@/constants/layout";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { MonitorQueryResultGrid } from "../components/monitor-query-result-grid";
import { useMonitor } from "../hooks/use-monitor";
import type { MonitorTab } from "../types/monitor.types";
import { inspectMonitorSql } from "../utils/inspect-monitor-sql";

const QUERY_PRESETS = [
  { label: "Accounts", sql: "SELECT id, name, currency_code, opening_balance_minor_units, is_archived FROM accounts;" },
  { label: "Transactions", sql: "SELECT * FROM transactions ORDER BY occurred_at DESC LIMIT 50;" },
  { label: "Categories", sql: "SELECT id, name, type, hex_colors_id, icon, is_system FROM categories ORDER BY type, name;" },
  { label: "Account Types", sql: "SELECT id, name, account_group, hex_colors_id, icon_key FROM account_types;" },
  { label: "Settings", sql: "SELECT * FROM settings;" },
  {
    label: "Database Info",
    sql: "SELECT (SELECT page_count FROM pragma_page_count) AS page_count, (SELECT page_size FROM pragma_page_size) AS page_size, (SELECT journal_mode FROM pragma_journal_mode) AS journal_mode;",
  },
];

export function SqliteMonitorScreen() {
  const router = useRouter();
  const { developerMode, isDevModeAllowed } = useExperiencePreferences();
  const { t } = useLocalization();

  if (!isDevModeAllowed || !developerMode) {
    return (
      <PageContainer>
        <PageEmptyState
          actionLabel={t("settings.sqliteMonitorReturnHome")}
          description={t("settings.sqliteMonitorUnavailableMessage")}
          onAction={() => router.replace("/")}
          title={t("settings.sqliteMonitorUnavailableTitle")}
        />
      </PageContainer>
    );
  }

  return <SqliteMonitorContent />;
}

function SqliteMonitorContent() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isDesktop = isTabletOrDesktop(width);
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);

  const {
    tables,
    journalMode,
    tablesError,
    selectedTable,
    setSelectedTable,
    tablePage,
    tablePageSize,
    goToTablePage,
    reloadSelectedTable,
    tableData,
    tableDataError,
    queryResult,
    queryError,
    clearQueryError,
    loading,
    runQuery,
    vacuum,
    refreshTables,
  } = useMonitor();

  const [activeTab, setActiveTab] = useState<MonitorTab>("tables");
  const [customQuery, setCustomQuery] = useState("SELECT * FROM accounts LIMIT 20;");
  const [allowWriteQueries, setAllowWriteQueries] = useState(false);
  const [pendingWriteSql, setPendingWriteSql] = useState<string | null>(null);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [isVacuuming, setIsVacuuming] = useState(false);
  const isMountedRef = useRef(true);
  const isVacuumingRef = useRef(false);
  const [vacuumResult, setVacuumResult] = useState<{
    title: string;
    message: string;
    variant: "success" | "error";
  } | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const totalRecords = tables.reduce((acc, t) => acc + t.rowCount, 0);

  const handleRunQuery = () => {
    const inspection = inspectMonitorSql(customQuery);
    if (inspection.kind === "write" && allowWriteQueries) {
      setPendingWriteSql(customQuery);
      return;
    }
    runQuery(customQuery, { allowWrites: false });
  };

  const handleConfirmWriteQuery = () => {
    if (!pendingWriteSql) return;
    const sqlToRun = pendingWriteSql;
    setPendingWriteSql(null);
    runQuery(sqlToRun, { allowWrites: true });
  };

  const handleToggleAllowWriteQueries = (enabled: boolean) => {
    setAllowWriteQueries(enabled);
    if (!enabled) {
      setPendingWriteSql(null);
    }
  };

  const handleSelectPreset = (sql: string) => {
    setCustomQuery(sql);
    runQuery(sql, { allowWrites: false });
  };

  const handleOpenTable = (tableName: string) => {
    setSelectedTable(tableName);
    setIsRecordModalOpen(true);
  };

  const handleCloseRecordModal = () => {
    setIsRecordModalOpen(false);
    setSelectedTable(null);
  };

  const handleVacuum = async () => {
    if (isVacuumingRef.current || isVacuuming) return;
    isVacuumingRef.current = true;
    setIsVacuuming(true);
    try {
      const res = await vacuum();
      if (!isMountedRef.current) return;
      if (res.success) {
        setVacuumResult({
          title: "SQLite Vacuum",
          message: "Database vacuumed successfully. Unused pages reclaimed.",
          variant: "success",
        });
      } else {
        setVacuumResult({
          title: "Vacuum Failed",
          message: res.error ?? "Failed to vacuum SQLite database.",
          variant: "error",
        });
      }
    } finally {
      isVacuumingRef.current = false;
      if (isMountedRef.current) {
        setIsVacuuming(false);
      }
    }
  };

  return (
    <PageContainer
      header={
        <PageHeader
          breadcrumb="Kaizen Finance / Developer Tools"
          primaryAction={{
            disabled: isVacuuming,
            label: isVacuuming ? "⚡ VACUUMING..." : "⚡ VACUUM DB",
            onPress: handleVacuum,
          }}
          secondaryActions={[
            {
              accessibilityLabel: "Refresh tables",
              label: "↻ Refresh",
              onPress: refreshTables,
            },
          ]}
        />
      }
      onRefresh={refreshTables}
      refreshing={loading}
    >
      <View style={styles.container}>
        {tablesError ? (
          <View style={styles.inlineErrorCard}>
            <Text style={styles.inlineErrorText}>{tablesError}</Text>
            <Pressable
              accessibilityLabel="Retry loading tables"
              accessibilityRole="button"
              onPress={refreshTables}
              style={styles.inlineRetryBtn}
            >
              <Text style={styles.inlineRetryBtnText}>Retry</Text>
            </Pressable>
          </View>
        ) : null}

        {/* Summary Overview Banner */}
        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>TOTAL TABLES</Text>
            <Text style={styles.metricValue}>{tables.length}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>TOTAL ROWS RECORDED</Text>
            <Text style={[styles.metricValue, styles.primaryValue]}>
              {totalRecords.toLocaleString()}
            </Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>JOURNAL MODE</Text>
            <Text style={styles.metricValue}>{journalMode}</Text>
          </View>
        </View>

        {/* Tab Switcher */}
        <View style={styles.tabBar}>
          {(["tables", "console", "schema"] as const).map((tab) => {
            const active = activeTab === tab;
            const labels = {
              tables: `Tables (${tables.length})`,
              console: "SQL Console",
              schema: "Schema DDL",
            };

            return (
              <Pressable
                key={tab}
                accessibilityLabel={labels[tab]}
                accessibilityRole="button"
                onPress={() => setActiveTab(tab)}
                style={[styles.tabItem, active && styles.tabItemActive]}
              >
                <Text
                  style={[styles.tabText, active && styles.tabTextActive]}
                >
                  {labels[tab]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Tab 1: Tables Browser */}
        {activeTab === "tables" && (
          <View style={styles.tablesGrid}>
            {tables.map((tbl) => (
              <Pressable
                key={tbl.name}
                accessibilityLabel={`View table ${tbl.name}`}
                accessibilityRole="button"
                onPress={() => handleOpenTable(tbl.name)}
                style={({ pressed }) => [
                  styles.tableCard,
                  pressed && styles.tableCardPressed,
                ]}
              >
                <View style={styles.tableCardHeader}>
                  <Text numberOfLines={1} style={styles.tableNameText}>
                    {tbl.name}
                  </Text>
                  <View style={styles.rowCountBadge}>
                    <Text style={styles.rowCountText}>
                      {tbl.rowCount} {tbl.rowCount === 1 ? "row" : "rows"}
                    </Text>
                  </View>
                </View>

                <Text style={styles.columnSummaryText}>
                  {tbl.columns.length} columns: {tbl.columns.map((c) => c.name).slice(0, 4).join(", ")}
                  {tbl.columns.length > 4 ? "..." : ""}
                </Text>

                <View style={styles.cardFooter}>
                  <Text style={styles.inspectLink}>Browse Records ➔</Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {/* Tab 2: SQL Console */}
        {activeTab === "console" && (
          <View style={styles.consoleCard}>
            <Text style={styles.consoleTitle}>EXECUTE RAW SQL QUERY</Text>

            {/* Presets */}
            <HorizontalScrollView
              contentContainerStyle={styles.presetsScroll}
            >
              {QUERY_PRESETS.map((p) => (
                <Pressable
                  key={p.label}
                  accessibilityLabel={`Run preset ${p.label}`}
                  accessibilityRole="button"
                  onPress={() => handleSelectPreset(p.sql)}
                  style={styles.presetPill}
                >
                  <Text style={styles.presetText}>{p.label}</Text>
                </Pressable>
              ))}
            </HorizontalScrollView>

            {/* SQL Input */}
            <TextInput
              autoCapitalize="none"
              autoCorrect={false}
              multiline
              numberOfLines={4}
              onChangeText={setCustomQuery}
              placeholder="Enter SQL query (e.g. SELECT * FROM transactions;)"
              placeholderTextColor={styles.placeholder.color}
              style={styles.sqlInput}
              value={customQuery}
            />

            <View style={styles.consoleActionsRow}>
              <View style={styles.writeToggleRow}>
                <Text style={styles.writeToggleLabel}>Allow write queries</Text>
                <ThemedSwitch
                  accessibilityLabel="Allow write queries"
                  onValueChange={handleToggleAllowWriteQueries}
                  value={allowWriteQueries}
                />
              </View>
              <Pressable
                accessibilityLabel="Execute query"
                accessibilityRole="button"
                onPress={handleRunQuery}
                style={styles.runQueryBtn}
              >
                <Text style={styles.runQueryBtnText}>▶ Run Query</Text>
              </Pressable>
            </View>

            {/* Query Results */}
            {queryResult && (
              <View style={styles.resultBox}>
                <View style={styles.resultHeader}>
                  <Text style={styles.resultMetaText}>
                    {queryResult.rowCount} rows
                    {queryResult.truncated && queryResult.totalRowCount
                      ? ` (of ${queryResult.totalRowCount})`
                      : ""}{" "}
                    · {queryResult.columns.length} columns ·{" "}
                    {queryResult.executionTimeMs}ms
                  </Text>
                  {queryResult.truncated && queryResult.totalRowCount ? (
                    <Text style={styles.resultTruncatedText}>
                      Showing first {queryResult.rowCount} of{" "}
                      {queryResult.totalRowCount} rows. Add LIMIT/OFFSET to
                      inspect other rows.
                    </Text>
                  ) : null}
                  {queryResult.columns.length > 3 ? (
                    <Text style={styles.resultHintText}>
                      Scroll horizontally to see all columns.
                    </Text>
                  ) : null}
                </View>

                <MonitorQueryResultGrid
                  columns={queryResult.columns}
                  rows={queryResult.rows}
                />
              </View>
            )}
          </View>
        )}

        {/* Tab 3: Schema DDL */}
        {activeTab === "schema" && (
          <View style={styles.schemaList}>
            {tables.map((tbl) => (
              <View key={tbl.name} style={styles.schemaCard}>
                <View style={styles.schemaCardHeader}>
                  <Text style={styles.schemaTableName}>{tbl.name}</Text>
                  <Text style={styles.schemaColCount}>{tbl.columns.length} columns</Text>
                </View>

                {/* Column Table */}
                <View style={styles.colDetailsTable}>
                  <View style={styles.colTableHeaderRow}>
                    <Text style={[styles.colHeaderCell, { flex: 2 }]}>COLUMN</Text>
                    <Text style={[styles.colHeaderCell, { flex: 2 }]}>TYPE</Text>
                    <Text style={[styles.colHeaderCell, { flex: 1 }]}>PK</Text>
                    <Text style={[styles.colHeaderCell, { flex: 1 }]}>NOT NULL</Text>
                  </View>
                  {tbl.columns.map((col) => (
                    <View key={col.cid} style={styles.colTableRow}>
                      <Text style={[styles.colCell, { flex: 2, fontWeight: "600" }]}>
                        {col.name}
                      </Text>
                      <Text style={[styles.colCell, { flex: 2, color: styles.typeColor.color }]}>
                        {col.type || "BLOB"}
                      </Text>
                      <Text style={[styles.colCell, { flex: 1 }]}>
                        {col.pk ? "✓" : "—"}
                      </Text>
                      <Text style={[styles.colCell, { flex: 1 }]}>
                        {col.notnull ? "✓" : "—"}
                      </Text>
                    </View>
                  ))}
                </View>

                {/* DDL SQL Block */}
                {tbl.sql ? (
                  <View style={styles.ddlBlock}>
                    <Text style={styles.ddlCodeText}>{tbl.sql};</Text>
                  </View>
                ) : null}
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Vacuum In-Progress Modal */}
      <Modal
        animationType="fade"
        onRequestClose={() => {}}
        transparent
        visible={isVacuuming}
      >
        <View style={styles.vacuumOverlay}>
          <View style={styles.vacuumCard}>
            <View style={styles.vacuumIconContainer}>
              <ActivityIndicator color={theme.colors.primary} size="large" />
            </View>
            <Text style={styles.vacuumModalTitle}>Vacuuming Database</Text>
            <Text style={styles.vacuumModalMessage}>
              Reclaiming unused pages and defragmenting database tables. Please wait...
            </Text>
          </View>
        </View>
      </Modal>

      <InfoModal
        buttonLabel="OK"
        message={vacuumResult?.message ?? ""}
        onClose={() => setVacuumResult(null)}
        title={vacuumResult?.title ?? ""}
        variant={vacuumResult?.variant ?? "info"}
        visible={vacuumResult !== null}
      />

      <NotificationModal
        message={queryError ?? ""}
        onClose={clearQueryError}
        title="SQL query failed"
        variant="error"
        visible={Boolean(queryError)}
      />

      <ConfirmModal
        confirmLabel="Execute Write"
        message={
          pendingWriteSql
            ? `This statement will modify the live SQLite database directly:\n\n${pendingWriteSql.trim()}`
            : ""
        }
        onCancel={() => setPendingWriteSql(null)}
        onConfirm={handleConfirmWriteQuery}
        title="Confirm Write Query"
        variant="destructive"
        visible={pendingWriteSql !== null}
      />

      {/* Selected Table Records Modal */}
      <Modal
        animationType="slide"
        onRequestClose={handleCloseRecordModal}
        transparent
        visible={isRecordModalOpen}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            accessibilityLabel="Dismiss records view"
            onPress={handleCloseRecordModal}
            style={styles.backdrop}
          />
          <View
            style={[
              styles.modalSheet,
              isDesktop && styles.modalSheetDesktop,
              { paddingBottom: Math.max(insets.bottom, 20) },
            ]}
          >
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>{selectedTable}</Text>
                <Text style={styles.modalSubtitle}>
                  {tableData?.totalCount ?? 0} total records
                </Text>
              </View>
              <Pressable
                accessibilityLabel="Close"
                onPress={handleCloseRecordModal}
                style={styles.closeBtn}
              >
                <Text style={styles.closeBtnText}>✕</Text>
              </Pressable>
            </View>

            <View style={styles.modalTableScroll}>
              {tableDataError ? (
                <View style={styles.inlineErrorCard}>
                  <Text style={styles.inlineErrorText}>{tableDataError}</Text>
                  <Pressable
                    accessibilityLabel="Retry loading records"
                    accessibilityRole="button"
                    onPress={reloadSelectedTable}
                    style={styles.inlineRetryBtn}
                  >
                    <Text style={styles.inlineRetryBtnText}>Retry</Text>
                  </Pressable>
                </View>
              ) : tableData ? (
                <>
                  {(() => {
                    const totalPages = Math.max(
                      1,
                      Math.ceil(tableData.totalCount / tablePageSize),
                    );
                    const rangeStart =
                      tableData.rows.length > 0
                        ? tablePage * tablePageSize + 1
                        : 0;
                    const rangeEnd =
                      tableData.rows.length > 0
                        ? rangeStart + tableData.rows.length - 1
                        : 0;
                    const canGoPrev = tablePage > 0;
                    const canGoNext = tablePage + 1 < totalPages;

                    return (
                      <>
                        {tableData.totalCount > 0 ? (
                          <Text style={styles.resultHintText}>
                            Showing {rangeStart}–{rangeEnd} of{" "}
                            {tableData.totalCount} rows
                            {tableData.columns.length > 3
                              ? ` · scroll horizontally for all ${tableData.columns.length} columns.`
                              : "."}
                          </Text>
                        ) : null}

                        <MonitorQueryResultGrid
                          columns={tableData.columns}
                          rows={tableData.rows}
                        />

                        {tableData.totalCount > tablePageSize ? (
                          <View style={styles.paginationBar}>
                            <Pressable
                              accessibilityLabel="Previous page"
                              accessibilityRole="button"
                              accessibilityState={{ disabled: !canGoPrev }}
                              disabled={!canGoPrev}
                              onPress={() => goToTablePage(tablePage - 1)}
                              style={[
                                styles.paginationBtn,
                                !canGoPrev && styles.paginationBtnDisabled,
                              ]}
                            >
                              <Text style={styles.paginationBtnText}>
                                ← Previous
                              </Text>
                            </Pressable>
                            <Text style={styles.paginationMeta}>
                              Page {tablePage + 1} of {totalPages}
                            </Text>
                            <Pressable
                              accessibilityLabel="Next page"
                              accessibilityRole="button"
                              accessibilityState={{ disabled: !canGoNext }}
                              disabled={!canGoNext}
                              onPress={() => goToTablePage(tablePage + 1)}
                              style={[
                                styles.paginationBtn,
                                !canGoNext && styles.paginationBtnDisabled,
                              ]}
                            >
                              <Text style={styles.paginationBtnText}>
                                Next →
                              </Text>
                            </Pressable>
                          </View>
                        ) : null}
                      </>
                    );
                  })()}
                </>
              ) : null}
            </View>
          </View>
        </View>
      </Modal>
    </PageContainer>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    container: {
      gap: theme.spacing.lg,
      paddingBottom: 80,
    },
    inlineErrorCard: {
      alignItems: "center",
      backgroundColor: `${theme.colors.danger}12`,
      borderColor: theme.colors.danger,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      justifyContent: "space-between",
      padding: theme.spacing.md,
    },
    inlineErrorText: {
      color: theme.colors.danger,
      flex: 1,
      flexShrink: 1,
      fontSize: 13,
      fontWeight: "600",
    },
    inlineRetryBtn: {
      alignItems: "center",
      backgroundColor: theme.colors.danger,
      borderRadius: theme.borderRadius.small,
      justifyContent: "center",
      minHeight: 44,
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    inlineRetryBtnText: {
      color: theme.colors.onPrimary,
      fontSize: 13,
      fontWeight: "700",
    },
    placeholder: {
      color: theme.colors.textSecondary,
    },
    typeColor: {
      color: theme.colors.primary,
    },
    metricsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.md,
    },
    metricCard: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      flex: 1,
      minWidth: 130,
      padding: theme.spacing.md,
      ...theme.shadows.card,
    },
    metricLabel: {
      color: theme.colors.textSecondary,
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 0.6,
      marginBottom: 6,
    },
    metricValue: {
      color: theme.colors.textPrimary,
      fontSize: 22,
      fontWeight: "800",
      fontVariant: ["tabular-nums"],
    },
    primaryValue: {
      color: theme.colors.primary,
    },
    tabBar: {
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.medium,
      flexDirection: "row",
      padding: 4,
    },
    tabItem: {
      alignItems: "center",
      borderRadius: theme.borderRadius.medium - 2,
      flex: 1,
      paddingVertical: 10,
    },
    tabItemActive: {
      backgroundColor: theme.colors.surface,
      ...theme.shadows.card,
    },
    tabText: {
      color: theme.colors.textSecondary,
      fontSize: 13,
      fontWeight: "600",
    },
    tabTextActive: {
      color: theme.colors.textPrimary,
      fontWeight: "700",
    },
    tablesGrid: {
      gap: 12,
    },
    tableCard: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      padding: theme.spacing.lg,
      ...theme.shadows.card,
    },
    tableCardPressed: {
      backgroundColor: theme.colors.surfaceMuted,
    },
    tableCardHeader: {
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 6,
    },
    tableNameText: {
      color: theme.colors.textPrimary,
      fontSize: 16,
      fontWeight: "700",
    },
    rowCountBadge: {
      backgroundColor: `${theme.colors.primary}20`,
      borderColor: `${theme.colors.primary}40`,
      borderRadius: 12,
      borderWidth: 1,
      paddingHorizontal: 8,
      paddingVertical: 3,
    },
    rowCountText: {
      color: theme.colors.primary,
      fontSize: 12,
      fontWeight: "700",
    },
    columnSummaryText: {
      color: theme.colors.textSecondary,
      fontSize: 13,
      lineHeight: 18,
    },
    cardFooter: {
      alignItems: "flex-end",
      marginTop: 10,
    },
    inspectLink: {
      color: theme.colors.primary,
      fontSize: 12,
      fontWeight: "600",
    },
    consoleCard: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      padding: theme.spacing.lg,
      ...theme.shadows.card,
    },
    consoleTitle: {
      color: theme.colors.textSecondary,
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 0.8,
      marginBottom: 12,
    },
    presetsScroll: {
      gap: 8,
      marginBottom: 12,
    },
    presetPill: {
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderRadius: 16,
      borderWidth: 1,
      paddingHorizontal: 12,
      paddingVertical: 6,
    },
    presetText: {
      color: theme.colors.textSecondary,
      fontSize: 12,
      fontWeight: "500",
    },
    sqlInput: {
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      color: theme.colors.textPrimary,
      fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
      fontSize: 13,
      minHeight: 90,
      padding: 12,
      textAlignVertical: "top",
    },
    consoleActionsRow: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      justifyContent: "space-between",
      marginTop: 12,
    },
    writeToggleRow: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.sm,
      minHeight: 44,
    },
    writeToggleLabel: {
      color: theme.colors.textSecondary,
      flexShrink: 1,
      fontSize: 13,
      fontWeight: "600",
    },
    runQueryBtn: {
      alignItems: "center",
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.medium,
      justifyContent: "center",
      minHeight: 44,
      paddingHorizontal: 18,
      paddingVertical: 10,
    },
    runQueryBtnText: {
      color: theme.colors.onPrimary,
      fontSize: 14,
      fontWeight: "700",
    },
    resultBox: {
      borderTopColor: theme.colors.border,
      borderTopWidth: 1,
      marginTop: 16,
      paddingTop: 14,
    },
    resultHeader: {
      marginBottom: 8,
    },
    resultMetaText: {
      color: theme.colors.textSecondary,
      fontSize: 12,
      fontWeight: "600",
    },
    resultHintText: {
      color: theme.colors.textMuted,
      fontSize: 11,
      marginTop: 4,
    },
    resultTruncatedText: {
      color: theme.colors.primary,
      fontSize: 12,
      fontWeight: "600",
      marginTop: 4,
    },
    paginationBar: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.sm,
      justifyContent: "space-between",
      marginTop: 12,
    },
    paginationBtn: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      justifyContent: "center",
      minHeight: 44,
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    paginationBtnDisabled: {
      opacity: 0.45,
    },
    paginationBtnText: {
      color: theme.colors.textPrimary,
      fontSize: 13,
      fontWeight: "600",
    },
    paginationMeta: {
      color: theme.colors.textSecondary,
      fontSize: 12,
      fontWeight: "600",
    },
    emptyQueryText: {
      color: theme.colors.textSecondary,
      fontSize: 13,
      fontStyle: "italic",
      marginTop: 8,
    },
    tableGrid: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 8,
      overflow: "hidden",
      marginTop: 6,
    },
    gridHeaderRow: {
      backgroundColor: theme.colors.surfaceMuted,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      flexDirection: "row",
    },
    gridHeaderCell: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      width: 130,
      borderRightWidth: 1,
      borderRightColor: theme.colors.border,
    },
    gridHeaderCellText: {
      color: theme.colors.textPrimary,
      fontSize: 12,
      fontWeight: "700",
    },
    gridDataRow: {
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      flexDirection: "row",
    },
    gridDataCell: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      width: 130,
      borderRightWidth: 1,
      borderRightColor: theme.colors.border,
      justifyContent: "center",
    },
    gridDataCellText: {
      color: theme.colors.textSecondary,
      fontSize: 12,
    },
    schemaList: {
      gap: 14,
    },
    schemaCard: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      padding: theme.spacing.lg,
      ...theme.shadows.card,
    },
    schemaCardHeader: {
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 12,
    },
    schemaTableName: {
      color: theme.colors.textPrimary,
      fontSize: 16,
      fontWeight: "700",
    },
    schemaColCount: {
      color: theme.colors.textSecondary,
      fontSize: 12,
    },
    colDetailsTable: {
      borderColor: theme.colors.border,
      borderRadius: 6,
      borderWidth: 1,
      marginBottom: 12,
      overflow: "hidden",
    },
    colTableHeaderRow: {
      backgroundColor: theme.colors.surfaceMuted,
      flexDirection: "row",
      paddingHorizontal: 10,
      paddingVertical: 6,
    },
    colHeaderCell: {
      color: theme.colors.textSecondary,
      fontSize: 11,
      fontWeight: "700",
    },
    colTableRow: {
      borderTopColor: theme.colors.border,
      borderTopWidth: 1,
      flexDirection: "row",
      paddingHorizontal: 10,
      paddingVertical: 6,
    },
    colCell: {
      color: theme.colors.textPrimary,
      fontSize: 12,
    },
    ddlBlock: {
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: 6,
      padding: 10,
    },
    ddlCodeText: {
      color: theme.colors.textSecondary,
      fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
      fontSize: 11,
      lineHeight: 16,
    },
    modalOverlay: {
      backgroundColor: theme.colors.overlay,
      flex: 1,
      justifyContent: "flex-end",
    },
    backdrop: {
      bottom: 0,
      left: 0,
      position: "absolute",
      right: 0,
      top: 0,
    },
    modalSheet: {
      backgroundColor: theme.colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      height: "85%",
      padding: 20,
      width: "100%",
    },
    modalSheetDesktop: {
      alignSelf: "center",
      borderRadius: 24,
      height: "80%",
      marginBottom: "auto",
      marginTop: "auto",
      maxWidth: 750,
    },
    modalHeader: {
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 16,
    },
    modalTitle: {
      color: theme.colors.textPrimary,
      fontSize: 18,
      fontWeight: "700",
    },
    modalSubtitle: {
      color: theme.colors.textSecondary,
      fontSize: 12,
      marginTop: 2,
    },
    closeBtn: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: 16,
      height: 32,
      justifyContent: "center",
      width: 32,
    },
    closeBtnText: {
      color: theme.colors.textSecondary,
      fontSize: 14,
      fontWeight: "bold",
    },
    modalTableScroll: {
      flex: 1,
    },
    vacuumOverlay: {
      alignItems: "center",
      backgroundColor: theme.colors.overlay,
      flex: 1,
      justifyContent: "center",
      padding: theme.spacing.lg,
    },
    vacuumCard: {
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      maxWidth: 360,
      padding: theme.spacing.xl,
      width: "100%",
      ...theme.shadows.card,
    },
    vacuumIconContainer: {
      alignItems: "center",
      backgroundColor: `${theme.colors.primary}18`,
      borderRadius: theme.borderRadius.round,
      height: 56,
      justifyContent: "center",
      marginBottom: theme.spacing.md,
      width: 56,
    },
    vacuumModalTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.lg,
      fontWeight: theme.typography.fontWeight.bold,
      marginBottom: theme.spacing.xs,
      textAlign: "center",
    },
    vacuumModalMessage: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      lineHeight: 20,
      textAlign: "center",
    },
  });
}
