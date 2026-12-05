import { memo, useCallback } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { HorizontalScrollView } from "@/components";
import type { AppTheme } from "@/constants/theme";
import { useThemeStyles } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";

const DEFAULT_CELL_WIDTH = 148;
const MAX_CELL_TEXT_LENGTH = 500;

export function formatCellValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "NULL";
  }
  if (value instanceof Uint8Array || value instanceof ArrayBuffer || ArrayBuffer.isView(value)) {
    return `<BLOB ${value.byteLength} bytes>`;
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === "object") {
    try {
      const serialized = JSON.stringify(value);
      return serialized.length > MAX_CELL_TEXT_LENGTH
        ? `${serialized.slice(0, MAX_CELL_TEXT_LENGTH)}…`
        : serialized;
    } catch {
      return String(value);
    }
  }
  const text = String(value);
  return text.length > MAX_CELL_TEXT_LENGTH
    ? `${text.slice(0, MAX_CELL_TEXT_LENGTH)}…`
    : text;
}

const MonitorGridRow = memo(function MonitorGridRow({
  columns,
  row,
  cellWidth,
  styles,
}: {
  columns: string[];
  row: Record<string, unknown>;
  cellWidth: number;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={styles.gridDataRow}>
      {columns.map((col) => (
        <View key={col} style={[styles.gridDataCell, { width: cellWidth }]}>
          <Text selectable style={styles.gridDataCellText}>
            {formatCellValue(row[col])}
          </Text>
        </View>
      ))}
    </View>
  );
});

const keyExtractor = (_item: Record<string, unknown>, index: number) =>
  String(index);

export function MonitorQueryResultGrid({
  columns,
  rows,
  cellWidth = DEFAULT_CELL_WIDTH,
  maxBodyHeight = 420,
}: {
  columns: string[];
  rows: ReadonlyArray<Record<string, unknown>>;
  cellWidth?: number;
  maxBodyHeight?: number;
}) {
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const tableWidth = Math.max(columns.length * cellWidth, cellWidth);

  const renderRow = useCallback(
    ({ item }: { item: Record<string, unknown> }) => (
      <MonitorGridRow
        cellWidth={cellWidth}
        columns={columns}
        row={item}
        styles={styles}
      />
    ),
    [cellWidth, columns, styles],
  );

  if (columns.length === 0) {
    return (
      <Text style={styles.emptyText}>{t("monitor.emptyZeroColumns")}</Text>
    );
  }

  return (
    <HorizontalScrollView
      nestedScrollEnabled
      showArrows={false}
      showsHorizontalScrollIndicator
      style={styles.horizontalScroll}
    >
      <View style={[styles.tableGrid, { width: tableWidth }]}>
        <View style={styles.gridHeaderRow}>
          {columns.map((col) => (
            <View key={col} style={[styles.gridHeaderCell, { width: cellWidth }]}>
              <Text selectable style={styles.gridHeaderCellText}>
                {col}
              </Text>
            </View>
          ))}
        </View>

        {rows.length === 0 ? (
          <View style={styles.emptyRow}>
            <Text style={styles.emptyText}>{t("monitor.emptyNoRows")}</Text>
          </View>
        ) : (
          <FlatList
            data={rows as Record<string, unknown>[]}
            initialNumToRender={20}
            keyExtractor={keyExtractor}
            maxToRenderPerBatch={20}
            nestedScrollEnabled
            renderItem={renderRow}
            showsVerticalScrollIndicator
            style={{ maxHeight: maxBodyHeight }}
            windowSize={5}
          />
        )}
      </View>
    </HorizontalScrollView>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    horizontalScroll: {
      flexGrow: 0,
    },
    tableGrid: {
      borderColor: theme.colors.border,
      borderRadius: 8,
      borderWidth: 1,
      overflow: "hidden",
    },
    gridHeaderRow: {
      backgroundColor: theme.colors.surfaceMuted,
      borderBottomColor: theme.colors.border,
      borderBottomWidth: 1,
      flexDirection: "row",
    },
    gridHeaderCell: {
      borderRightColor: theme.colors.border,
      borderRightWidth: 1,
      justifyContent: "center",
      paddingHorizontal: 10,
      paddingVertical: 8,
    },
    gridHeaderCellText: {
      color: theme.colors.textPrimary,
      fontSize: 12,
      fontWeight: "700",
    },
    gridDataRow: {
      borderBottomColor: theme.colors.border,
      borderBottomWidth: 1,
      flexDirection: "row",
    },
    gridDataCell: {
      borderRightColor: theme.colors.border,
      borderRightWidth: 1,
      justifyContent: "center",
      paddingHorizontal: 10,
      paddingVertical: 8,
    },
    gridDataCellText: {
      color: theme.colors.textSecondary,
      fontSize: 12,
      lineHeight: 16,
    },
    emptyRow: {
      alignItems: "center",
      padding: 24,
    },
    emptyText: {
      color: theme.colors.textSecondary,
      fontSize: 13,
      fontStyle: "italic",
    },
  });
}
