import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  Keyboard,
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
  PageLoadingState,
  ThemedSwitch,
} from "@/components";
import {
  useLocalization,
  type TranslationKey,
} from "@/infrastructure/localization";
import { useExperiencePreferences, usePrivacyMode } from "@/modules/settings";
import { isTabletOrDesktop } from "@/constants/layout";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { MonitorQueryResultGrid } from "../components/monitor-query-result-grid";
import { useMonitor } from "../hooks/use-monitor";
import type { MonitorTab, TableDataResult, TableInfo } from "../types/monitor.types";
import { inspectMonitorSql } from "../utils/inspect-monitor-sql";

type MonitorTranslate = ReturnType<typeof useLocalization>["t"];

const QUERY_PRESETS: readonly {
  id: string;
  labelKey: TranslationKey;
  sql: string;
}[] = [
  {
    id: "accounts",
    labelKey: "monitor.presetAccounts",
    sql: "SELECT id, name, currency_code, opening_balance_minor_units, is_archived FROM accounts;",
  },
  {
    id: "transactions",
    labelKey: "monitor.presetTransactions",
    sql: "SELECT * FROM transactions ORDER BY occurred_at DESC LIMIT 50;",
  },
  {
    id: "categories",
    labelKey: "monitor.presetCategories",
    sql: "SELECT id, name, type, hex_colors_id, icon, is_system FROM categories ORDER BY type, name;",
  },
  {
    id: "account_types",
    labelKey: "monitor.presetAccountTypes",
    sql: "SELECT id, name, account_group, hex_colors_id, icon_key FROM account_types;",
  },
  {
    id: "settings",
    labelKey: "monitor.presetSettings",
    sql: "SELECT * FROM settings;",
  },
  {
    id: "database_info",
    labelKey: "monitor.presetDatabaseInfo",
    sql: "SELECT (SELECT page_count FROM pragma_page_count) AS page_count, (SELECT page_size FROM pragma_page_size) AS page_size, (SELECT journal_mode FROM pragma_journal_mode) AS journal_mode;",
  },
];

const MonitorTableCard = memo(function MonitorTableCard({
  table,
  onOpen,
  styles,
  t,
}: {
  table: TableInfo;
  onOpen: (tableName: string) => void;
  styles: ReturnType<typeof createStyles>;
  t: MonitorTranslate;
}) {
  const handlePress = useCallback(() => {
    onOpen(table.name);
  }, [onOpen, table.name]);

  const columnPreview =
    table.columns
      .map((c) => c.name)
      .slice(0, 4)
      .join(", ") + (table.columns.length > 4 ? "..." : "");

  return (
    <Pressable
      accessibilityLabel={t("monitor.viewTableAccessibility", {
        name: table.name,
      })}
      accessibilityRole="button"
      onPress={handlePress}
      style={({ pressed }) => [
        styles.tableCard,
        pressed && styles.tableCardPressed,
      ]}
    >
      <View style={styles.tableCardHeader}>
        <Text ellipsizeMode="tail" numberOfLines={1} style={styles.tableNameText}>
          {table.name}
        </Text>
        <View style={styles.rowCountBadge}>
          <Text style={styles.rowCountText}>
            {table.rowCount === 1
              ? t("monitor.rowCountSingular", { count: table.rowCount })
              : t("monitor.rowCountPlural", { count: table.rowCount })}
          </Text>
        </View>
      </View>

      <Text style={styles.columnSummaryText}>
        {table.columns.length === 1
          ? t("monitor.columnSummarySingular", {
              count: table.columns.length,
              columns: columnPreview,
            })
          : t("monitor.columnSummaryPlural", {
              count: table.columns.length,
              columns: columnPreview,
            })}
      </Text>

      <View style={styles.cardFooter}>
        <Text style={styles.inspectLink}>{t("monitor.browseRecords")}</Text>
      </View>
    </Pressable>
  );
});

const MonitorSchemaCard = memo(function MonitorSchemaCard({
  table,
  styles,
  t,
}: {
  table: TableInfo;
  styles: ReturnType<typeof createStyles>;
  t: MonitorTranslate;
}) {
  return (
    <View style={styles.schemaCard}>
      <View style={styles.schemaCardHeader}>
        <Text style={styles.schemaTableName}>{table.name}</Text>
        <Text style={styles.schemaColCount}>
          {table.columns.length === 1
            ? t("monitor.columnCountSingular", { count: table.columns.length })
            : t("monitor.columnCountPlural", { count: table.columns.length })}
        </Text>
      </View>

      {/* Column Table */}
      <HorizontalScrollView
        nestedScrollEnabled
        showArrows={false}
        showsHorizontalScrollIndicator
        style={styles.colTableScroll}
      >
        <View style={styles.colDetailsTable}>
          <View style={styles.colTableHeaderRow}>
            <Text style={[styles.colHeaderCell, styles.colNameCell]}>
              {t("monitor.schemaColumnHeader")}
            </Text>
            <Text style={[styles.colHeaderCell, styles.colTypeCell]}>
              {t("monitor.schemaTypeHeader")}
            </Text>
            <Text style={[styles.colHeaderCell, styles.colFlagCell]}>PK</Text>
            <Text style={[styles.colHeaderCell, styles.colFlagCell]}>NOT NULL</Text>
          </View>
          {table.columns.map((col) => (
            <View key={col.cid} style={styles.colTableRow}>
              <Text selectable style={[styles.colCell, styles.colNameCell, styles.colNameText]}>
                {col.name}
              </Text>
              <Text
                style={[
                  styles.colCell,
                  styles.colTypeCell,
                  { color: styles.typeColor.color },
                ]}
              >
                {col.type || "BLOB"}
              </Text>
              <Text style={[styles.colCell, styles.colFlagCell]}>
                {col.pk ? "✓" : "—"}
              </Text>
              <Text style={[styles.colCell, styles.colFlagCell]}>
                {col.notnull ? "✓" : "—"}
              </Text>
            </View>
          ))}
        </View>
      </HorizontalScrollView>

      {/* DDL SQL Block */}
      {table.sql ? (
        <View style={styles.ddlBlock}>
          <Text selectable style={styles.ddlCodeText}>{table.sql};</Text>
        </View>
      ) : null}
    </View>
  );
});

interface MonitorTableRecordsModalProps {
  visible: boolean;
  selectedTable: string | null;
  tableData: TableDataResult | null;
  tableDataLoading: boolean;
  tableDataError: string | null;
  tablePage: number;
  tablePageSize: number;
  onGoToPage: (page: number) => void;
  onRetry: () => void;
  onClose: () => void;
}

function MonitorTableRecordsModal(props: MonitorTableRecordsModalProps) {
  if (!props.visible) return null;
  return <MonitorTableRecordsModalContent {...props} />;
}

function MonitorTableRecordsModalContent({
  visible,
  selectedTable,
  tableData,
  tableDataLoading,
  tableDataError,
  tablePage,
  tablePageSize,
  onGoToPage,
  onRetry,
  onClose,
}: MonitorTableRecordsModalProps) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const isDesktop = isTabletOrDesktop(width);
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const modalGridMaxHeight =
    height < 500
      ? Math.max(100, Math.floor(height * 0.3))
      : Math.min(420, Math.max(160, Math.floor(height * 0.45)));

  const totalPages = tableData
    ? Math.max(1, Math.ceil(tableData.totalCount / tablePageSize))
    : 1;
  const rangeStart =
    tableData && tableData.rows.length > 0
      ? tablePage * tablePageSize + 1
      : 0;
  const rangeEnd =
    tableData && tableData.rows.length > 0
      ? rangeStart + tableData.rows.length - 1
      : 0;
  const canGoPrev = tablePage > 0;
  const canGoNext = tablePage + 1 < totalPages;

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      transparent
      visible={visible}
    >
      <View accessibilityViewIsModal style={styles.modalOverlay}>
        <Pressable
          accessibilityLabel={t("monitor.dismissRecordsAccessibility")}
          accessibilityRole="button"
          onPress={onClose}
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
            <View style={styles.modalHeaderText}>
              <Text style={styles.modalTitle}>{selectedTable}</Text>
              <Text style={styles.modalSubtitle}>
                {t("monitor.totalRecordsSubtitle", {
                  count: tableData?.totalCount ?? 0,
                })}
              </Text>
            </View>
            <Pressable
              accessibilityLabel={t("common.close")}
              accessibilityRole="button"
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              onPress={onClose}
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
                  accessibilityLabel={t("monitor.retryLoadingRecordsAccessibility")}
                  accessibilityRole="button"
                  onPress={onRetry}
                  style={styles.inlineRetryBtn}
                >
                  <Text style={styles.inlineRetryBtnText}>{t("common.retry")}</Text>
                </Pressable>
              </View>
            ) : tableDataLoading && !tableData ? (
              <PageLoadingState variant="list" />
            ) : tableData ? (
              <>
                {tableData.totalCount > 0 ? (
                  <Text style={styles.resultHintText}>
                    {tableData.columns.length > 3
                      ? t("monitor.showingRowsRangeWithColumns", {
                          start: rangeStart,
                          end: rangeEnd,
                          total: tableData.totalCount,
                          columns: tableData.columns.length,
                        })
                      : t("monitor.showingRowsRange", {
                          start: rangeStart,
                          end: rangeEnd,
                          total: tableData.totalCount,
                        })}
                  </Text>
                ) : null}

                <View style={styles.modalGridContainer}>
                  <MonitorQueryResultGrid
                    columns={tableData.columns}
                    maxBodyHeight={modalGridMaxHeight}
                    rows={tableData.rows}
                  />
                </View>

                {tableData.totalCount > tablePageSize ? (
                  <View style={styles.paginationBar}>
                    <Pressable
                      accessibilityLabel={t("monitor.previousPageAccessibility")}
                      accessibilityRole="button"
                      accessibilityState={{ disabled: !canGoPrev }}
                      disabled={!canGoPrev}
                      onPress={() => onGoToPage(tablePage - 1)}
                      style={[
                        styles.paginationBtn,
                        !canGoPrev && styles.paginationBtnDisabled,
                      ]}
                    >
                      <Text style={styles.paginationBtnText}>
                        {t("monitor.previousPageAction")}
                      </Text>
                    </Pressable>
                    <Text style={styles.paginationMeta}>
                      {t("monitor.pageOfTotal", {
                        current: tablePage + 1,
                        total: totalPages,
                      })}
                    </Text>
                    <Pressable
                      accessibilityLabel={t("monitor.nextPageAccessibility")}
                      accessibilityRole="button"
                      accessibilityState={{ disabled: !canGoNext }}
                      disabled={!canGoNext}
                      onPress={() => onGoToPage(tablePage + 1)}
                      style={[
                        styles.paginationBtn,
                        !canGoNext && styles.paginationBtnDisabled,
                      ]}
                    >
                      <Text style={styles.paginationBtnText}>
                        {t("monitor.nextPageAction")}
                      </Text>
                    </Pressable>
                  </View>
                ) : null}
              </>
            ) : null}
          </View>
        </View>
      </View>
    </Modal>
  );
}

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
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const { isPrivate } = usePrivacyMode();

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
    tableDataLoading,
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

  const totalRecords = useMemo(
    () => tables.reduce((acc, t) => acc + t.rowCount, 0),
    [tables],
  );

  const handleRunQuery = () => {
    Keyboard.dismiss();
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
    Keyboard.dismiss();
    setCustomQuery(sql);
    runQuery(sql, { allowWrites: false });
  };

  const handleOpenTable = useCallback(
    (tableName: string) => {
      Keyboard.dismiss();
      setSelectedTable(tableName);
      setIsRecordModalOpen(true);
    },
    [setSelectedTable],
  );

  const handleCloseRecordModal = useCallback(() => {
    Keyboard.dismiss();
    setIsRecordModalOpen(false);
    setSelectedTable(null);
  }, [setSelectedTable]);

  const handleVacuum = async () => {
    if (isVacuumingRef.current || isVacuuming) return;
    isVacuumingRef.current = true;
    setIsVacuuming(true);
    try {
      const res = await vacuum();
      if (!isMountedRef.current) return;
      if (res.success) {
        setVacuumResult({
          title: t("monitor.vacuumSuccessTitle"),
          message: t("monitor.vacuumSuccessMessage"),
          variant: "success",
        });
      } else {
        setVacuumResult({
          title: t("monitor.vacuumFailedTitle"),
          message: res.error ?? t("monitor.vacuumFailedFallback"),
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
          breadcrumb={t("monitor.breadcrumb")}
          primaryAction={{
            disabled: isVacuuming,
            label: isVacuuming
              ? t("monitor.vacuumingAction")
              : t("monitor.vacuumDbAction"),
            onPress: handleVacuum,
          }}
          secondaryActions={[
            {
              accessibilityLabel: t("monitor.refreshTablesAccessibility"),
              label: t("monitor.refreshAction"),
              onPress: refreshTables,
            },
          ]}
        />
      }
      onRefresh={refreshTables}
      refreshing={loading}
    >
      <View style={styles.container}>
        {isPrivate ? (
          <View
            accessibilityRole="alert"
            style={styles.stealthWarningBanner}
          >
            <Text style={styles.stealthWarningTitle}>
              {t("monitor.stealthModeWarningTitle")}
            </Text>
            <Text style={styles.stealthWarningMessage}>
              {t("monitor.stealthModeWarningMessage")}
            </Text>
          </View>
        ) : null}

        {tablesError ? (
          <View style={styles.inlineErrorCard}>
            <Text style={styles.inlineErrorText}>{tablesError}</Text>
            <Pressable
              accessibilityLabel={t("monitor.retryLoadingTablesAccessibility")}
              accessibilityRole="button"
              onPress={refreshTables}
              style={styles.inlineRetryBtn}
            >
              <Text style={styles.inlineRetryBtnText}>{t("common.retry")}</Text>
            </Pressable>
          </View>
        ) : null}

        {/* Summary Overview Banner */}
        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>
              {t("monitor.metricTotalTables")}
            </Text>
            <Text
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              numberOfLines={1}
              style={styles.metricValue}
            >
              {tables.length}
            </Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>
              {t("monitor.metricTotalRows")}
            </Text>
            <Text
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              numberOfLines={1}
              style={[styles.metricValue, styles.primaryValue]}
            >
              {totalRecords.toLocaleString()}
            </Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>
              {t("monitor.metricJournalMode")}
            </Text>
            <Text
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              numberOfLines={1}
              style={styles.metricValue}
            >
              {journalMode}
            </Text>
          </View>
        </View>

        {/* Tab Switcher */}
        <View accessibilityRole="tablist" style={styles.tabBar}>
          {(["tables", "console", "schema"] as const).map((tab) => {
            const active = activeTab === tab;
            const labels = {
              tables: t("monitor.tabTables", { count: tables.length }),
              console: t("monitor.tabConsole"),
              schema: t("monitor.tabSchema"),
            };

            return (
              <Pressable
                key={tab}
                accessibilityLabel={labels[tab]}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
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
        {activeTab === "tables" &&
          (loading && tables.length === 0 && !tablesError ? (
            <PageLoadingState variant="cards" />
          ) : (
            <View style={styles.tablesGrid}>
              {tables.map((tbl) => (
                <MonitorTableCard
                  key={tbl.name}
                  onOpen={handleOpenTable}
                  styles={styles}
                  t={t}
                  table={tbl}
                />
              ))}
            </View>
          ))}

        {/* Tab 2: SQL Console */}
        {activeTab === "console" && (
          <View style={styles.consoleCard}>
            <Text style={styles.consoleTitle}>
              {t("monitor.executeRawSqlTitle")}
            </Text>

            {/* Presets */}
            <HorizontalScrollView
              contentContainerStyle={styles.presetsScroll}
            >
              {QUERY_PRESETS.map((p) => {
                const presetLabel = t(p.labelKey);
                return (
                  <Pressable
                    key={p.id}
                    accessibilityLabel={t("monitor.runPresetAccessibility", {
                      label: presetLabel,
                    })}
                    accessibilityRole="button"
                    onPress={() => handleSelectPreset(p.sql)}
                    style={styles.presetPill}
                  >
                    <Text style={styles.presetText}>{presetLabel}</Text>
                  </Pressable>
                );
              })}
            </HorizontalScrollView>

            {/* SQL Input */}
            <TextInput
              accessibilityLabel={t("monitor.sqlInputAccessibility")}
              autoCapitalize="none"
              autoCorrect={false}
              multiline
              numberOfLines={4}
              onChangeText={setCustomQuery}
              placeholder={t("monitor.sqlInputPlaceholder")}
              placeholderTextColor={styles.placeholder.color}
              style={styles.sqlInput}
              value={customQuery}
            />

            <View style={styles.consoleActionsRow}>
              <View style={styles.writeToggleRow}>
                <Text style={styles.writeToggleLabel}>
                  {t("monitor.allowWriteQueries")}
                </Text>
                <ThemedSwitch
                  accessibilityLabel={t("monitor.allowWriteQueries")}
                  onValueChange={handleToggleAllowWriteQueries}
                  value={allowWriteQueries}
                />
              </View>
              <Pressable
                accessibilityLabel={t("monitor.executeQueryAccessibility")}
                accessibilityRole="button"
                onPress={handleRunQuery}
                style={styles.runQueryBtn}
              >
                <Text style={styles.runQueryBtnText}>
                  {t("monitor.runQueryAction")}
                </Text>
              </Pressable>
            </View>

            {/* Query Results */}
            {queryResult && (
              <View style={styles.resultBox}>
                <View style={styles.resultHeader}>
                  <Text style={styles.resultMetaText}>
                    {queryResult.truncated && queryResult.totalRowCount
                      ? t("monitor.queryResultMetaTruncated", {
                          shown: queryResult.rowCount,
                          total: queryResult.totalRowCount,
                          columns: queryResult.columns.length,
                          ms: queryResult.executionTimeMs,
                        })
                      : t("monitor.queryResultMeta", {
                          rows: queryResult.rowCount,
                          columns: queryResult.columns.length,
                          ms: queryResult.executionTimeMs,
                        })}
                  </Text>
                  {queryResult.truncated && queryResult.totalRowCount ? (
                    <Text style={styles.resultTruncatedText}>
                      {t("monitor.queryResultTruncatedHint", {
                        shown: queryResult.rowCount,
                        total: queryResult.totalRowCount,
                      })}
                    </Text>
                  ) : null}
                  {queryResult.columns.length > 3 ? (
                    <Text style={styles.resultHintText}>
                      {t("monitor.scrollHorizontallyHint")}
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
        {activeTab === "schema" &&
          (loading && tables.length === 0 && !tablesError ? (
            <PageLoadingState variant="cards" />
          ) : (
            <View style={styles.schemaList}>
              {tables.map((tbl) => (
                <MonitorSchemaCard
                  key={tbl.name}
                  styles={styles}
                  t={t}
                  table={tbl}
                />
              ))}
            </View>
          ))}
      </View>

      {/* Vacuum In-Progress Modal */}
      {isVacuuming ? (
        <Modal
          animationType="fade"
          onRequestClose={() => {}}
          transparent
          visible
        >
          <View
            accessibilityLiveRegion="polite"
            accessibilityRole="alert"
            accessibilityViewIsModal
            style={styles.vacuumOverlay}
          >
            <View style={styles.vacuumCard}>
              <ScrollView
                bounces={false}
                contentContainerStyle={styles.vacuumCardContent}
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.vacuumIconContainer}>
                  <ActivityIndicator color={theme.colors.primary} size="large" />
                </View>
                <Text style={styles.vacuumModalTitle}>
                  {t("monitor.vacuumingTitle")}
                </Text>
                <Text style={styles.vacuumModalMessage}>
                  {t("monitor.vacuumingMessage")}
                </Text>
              </ScrollView>
            </View>
          </View>
        </Modal>
      ) : null}

      <InfoModal
        buttonLabel={t("common.ok")}
        message={vacuumResult?.message ?? ""}
        onClose={() => setVacuumResult(null)}
        title={vacuumResult?.title ?? ""}
        variant={vacuumResult?.variant ?? "info"}
        visible={vacuumResult !== null}
      />

      <NotificationModal
        message={queryError ?? ""}
        onClose={clearQueryError}
        title={t("monitor.queryFailedTitle")}
        variant="error"
        visible={Boolean(queryError)}
      />

      <ConfirmModal
        confirmLabel={t("monitor.confirmWriteAction")}
        message={
          pendingWriteSql
            ? t("monitor.confirmWriteMessage", {
                sql: pendingWriteSql.trim(),
              })
            : ""
        }
        onCancel={() => setPendingWriteSql(null)}
        onConfirm={handleConfirmWriteQuery}
        title={t("monitor.confirmWriteTitle")}
        variant="destructive"
        visible={pendingWriteSql !== null}
      />

      <MonitorTableRecordsModal
        onClose={handleCloseRecordModal}
        onGoToPage={goToTablePage}
        onRetry={reloadSelectedTable}
        selectedTable={selectedTable}
        tableData={tableData}
        tableDataError={tableDataError}
        tableDataLoading={tableDataLoading}
        tablePage={tablePage}
        tablePageSize={tablePageSize}
        visible={isRecordModalOpen}
      />
    </PageContainer>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    container: {
      gap: theme.spacing.lg,
      paddingBottom: 80,
    },
    stealthWarningBanner: {
      backgroundColor: `${theme.colors.warning}18`,
      borderColor: theme.colors.warning,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      gap: 4,
      padding: theme.spacing.md,
    },
    stealthWarningTitle: {
      color: theme.colors.textPrimary,
      fontSize: 13,
      fontWeight: "700",
    },
    stealthWarningMessage: {
      color: theme.colors.textSecondary,
      fontSize: 12,
      lineHeight: 17,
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
      flexWrap: "wrap",
      gap: 4,
      padding: 4,
    },
    tabItem: {
      alignItems: "center",
      borderRadius: theme.borderRadius.medium - 2,
      flex: 1,
      justifyContent: "center",
      minHeight: 44,
      minWidth: 96,
      paddingHorizontal: 8,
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
      textAlign: "center",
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
      flexWrap: "wrap",
      gap: 8,
      justifyContent: "space-between",
      marginBottom: 6,
    },
    tableNameText: {
      color: theme.colors.textPrimary,
      flex: 1,
      flexShrink: 1,
      fontSize: 16,
      fontWeight: "700",
      minWidth: 0,
    },
    rowCountBadge: {
      alignSelf: "flex-start",
      backgroundColor: `${theme.colors.primary}20`,
      borderColor: `${theme.colors.primary}40`,
      borderRadius: 12,
      borderWidth: 1,
      flexShrink: 0,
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
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderRadius: 16,
      borderWidth: 1,
      justifyContent: "center",
      minHeight: 44,
      paddingHorizontal: 14,
      paddingVertical: 10,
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
      flexShrink: 1,
      gap: theme.spacing.sm,
      maxWidth: "100%",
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
      flexShrink: 0,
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
      flexWrap: "wrap",
      gap: 8,
      justifyContent: "space-between",
      marginBottom: 12,
    },
    schemaTableName: {
      color: theme.colors.textPrimary,
      flex: 1,
      flexShrink: 1,
      fontSize: 16,
      fontWeight: "700",
      minWidth: 0,
    },
    schemaColCount: {
      color: theme.colors.textSecondary,
      flexShrink: 0,
      fontSize: 12,
    },
    colTableScroll: {
      flexGrow: 0,
      marginBottom: 12,
    },
    colDetailsTable: {
      borderColor: theme.colors.border,
      borderRadius: 6,
      borderWidth: 1,
      minWidth: "100%",
      overflow: "hidden",
    },
    colTableHeaderRow: {
      backgroundColor: theme.colors.surfaceMuted,
      flexDirection: "row",
      gap: 8,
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
      gap: 8,
      paddingHorizontal: 10,
      paddingVertical: 6,
    },
    colCell: {
      color: theme.colors.textPrimary,
      fontSize: 12,
    },
    colNameCell: {
      width: 220,
    },
    colNameText: {
      fontWeight: "600",
    },
    colTypeCell: {
      width: 110,
    },
    colFlagCell: {
      width: 76,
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
      gap: 12,
      justifyContent: "space-between",
      marginBottom: 16,
    },
    modalHeaderText: {
      flex: 1,
      minWidth: 0,
    },
    modalTitle: {
      color: theme.colors.textPrimary,
      flexShrink: 1,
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
      borderRadius: 22,
      flexShrink: 0,
      height: 44,
      justifyContent: "center",
      minHeight: 44,
      minWidth: 44,
      width: 44,
    },
    closeBtnText: {
      color: theme.colors.textSecondary,
      fontSize: 14,
      fontWeight: "bold",
    },
    modalTableScroll: {
      flex: 1,
      minHeight: 0,
    },
    modalGridContainer: {
      flexShrink: 1,
      minHeight: 0,
    },
    vacuumOverlay: {
      alignItems: "center",
      backgroundColor: theme.colors.overlay,
      flex: 1,
      justifyContent: "center",
      padding: theme.spacing.lg,
    },
    vacuumCard: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      maxHeight: "90%",
      maxWidth: 360,
      padding: theme.spacing.xl,
      width: "100%",
      ...theme.shadows.card,
    },
    vacuumCardContent: {
      alignItems: "center",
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
