import { memo } from "react";
import { Check, Crown } from "lucide-react-native";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";

export interface ThemePresetCardProps {
  preset: AppTheme;
  selected: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  isProLocked?: boolean;
  isApplying?: boolean;
}

export const ThemePresetCard = memo(function ThemePresetCard({
  preset,
  selected,
  onPress,
  style,
  isProLocked,
  isApplying,
}: ThemePresetCardProps) {
  const activeTheme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();

  return (
    <Pressable
      accessibilityLabel={t("themePicker.presetCardAccessibility", {
        name: preset.name,
        mode:
          preset.mode === "light"
            ? t("themePicker.modeLight")
            : t("themePicker.modeDark"),
      })}
      accessibilityRole="button"
      accessibilityState={{ selected: selected || isApplying }}
      disabled={isApplying}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        (selected || isApplying) && styles.cardSelected,
        pressed && styles.cardPressed,
        style,
      ]}
    >
      {isApplying ? (
        <View style={styles.applyingOverlay}>
          <ActivityIndicator color={activeTheme.colors.primary} size="small" />
          <Text style={styles.applyingText}>
            {t("themePicker.applyingTheme", { defaultValue: "Applying Theme..." })}
          </Text>
        </View>
      ) : null}

      <View style={styles.titleRow}>
        <View style={styles.nameRow}>
          <Text style={styles.name}>
            {preset.name}
          </Text>
          {isProLocked ? (
            <View style={styles.proChip}>
              <Crown color="#D97706" size={10} />
              <Text style={styles.proChipText}>PRO</Text>
            </View>
          ) : null}
        </View>

        <View
          style={[
            styles.selection,
            (selected || isApplying) && styles.selectionSelected,
          ]}
        >
          {isApplying ? (
            <ActivityIndicator color={activeTheme.colors.onPrimary} size="small" />
          ) : selected ? (
            <Check color={activeTheme.colors.onPrimary} size={14} strokeWidth={3} />
          ) : null}
        </View>
      </View>

      <FinanceThemePreview preset={preset} />

      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={styles.swatches}
      >
        {[
          preset.colors.background,
          preset.colors.primary,
          preset.colors.accent,
        ].map((color, index) => (
          <View
            key={`${preset.id}-${color}-${index}`}
            style={[
              styles.swatch,
              {
                backgroundColor: color,
                borderColor: preset.colors.borderStrong,
              },
            ]}
          />
        ))}
      </View>
    </Pressable>
  );
});

export function ThemeSwatchPreview({ preset }: { preset: AppTheme }) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        swatchPreviewStyles.container,
        {
          backgroundColor: preset.colors.background,
          borderColor: preset.colors.borderStrong,
        },
      ]}
    >
      <View
        style={[
          swatchPreviewStyles.surface,
          { backgroundColor: preset.colors.surface },
        ]}
      >
        <View
          style={[
            swatchPreviewStyles.primary,
            { backgroundColor: preset.colors.primary },
          ]}
        />
        <View
          style={[
            swatchPreviewStyles.accent,
            { backgroundColor: preset.colors.accent },
          ]}
        />
      </View>
    </View>
  );
}

export function FinanceThemePreview({ preset }: { preset: AppTheme }) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        previewStyles.frame,
        {
          backgroundColor: preset.colors.background,
          borderColor: preset.colors.borderStrong,
        },
      ]}
    >
      <View style={previewStyles.header}>
        <View style={previewStyles.headerBrandRow}>
          <View
            style={[
              previewStyles.brandMark,
              { backgroundColor: preset.colors.primary },
            ]}
          />
          <View
            style={[
              previewStyles.headerLine,
              { backgroundColor: preset.colors.textMuted },
            ]}
          />
        </View>
        <View
          style={[
            previewStyles.accentBadge,
            { backgroundColor: `${preset.colors.accent}25` },
          ]}
        >
          <View
            style={[
              previewStyles.accentDot,
              { backgroundColor: preset.colors.accent },
            ]}
          />
          <View
            style={[
              previewStyles.accentLine,
              { backgroundColor: preset.colors.accent },
            ]}
          />
        </View>
      </View>

      <View
        style={[
          previewStyles.balanceCard,
          {
            backgroundColor: preset.colors.surface,
            borderColor: preset.colors.border,
          },
        ]}
      >
        <Text
          maxFontSizeMultiplier={1}
          style={[previewStyles.balanceLabel, { color: preset.colors.textMuted }]}
        >
          BALANCE
        </Text>
        <Text
          maxFontSizeMultiplier={1}
          style={[previewStyles.balance, { color: preset.colors.textPrimary }]}
        >
          PHP 48.6k
        </Text>
        <View style={previewStyles.chart}>
          {[8, 13, 18, 12, 22].map((height, index) => (
            <View
              key={`${preset.id}-bar-${index}`}
              style={[
                previewStyles.chartBar,
                {
                  backgroundColor:
                    index === 4 ? preset.colors.accent : preset.colors.primary,
                  height,
                },
              ]}
            />
          ))}
        </View>
      </View>

      <View style={previewStyles.transactionRow}>
        <View
          style={[
            previewStyles.transactionIcon,
            { backgroundColor: preset.colors.controlSecondary },
          ]}
        />
        <View style={previewStyles.transactionCopy}>
          <View
            style={[
              previewStyles.transactionLine,
              { backgroundColor: preset.colors.textSecondary },
            ]}
          />
          <View
            style={[
              previewStyles.transactionLineShort,
              { backgroundColor: preset.colors.textMuted },
            ]}
          />
        </View>
        <View
          style={[
            previewStyles.amountLine,
            { backgroundColor: preset.colors.danger },
          ]}
        />
      </View>

      <View
        style={[
          previewStyles.primaryCta,
          { backgroundColor: preset.colors.primary },
        ]}
      >
        <View
          style={[
            previewStyles.ctaLine,
            { backgroundColor: preset.colors.onPrimary },
          ]}
        />
      </View>
    </View>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    card: {
      alignItems: "stretch",
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderCurve: "continuous",
      borderRadius: theme.borderRadius.large,
      borderWidth: 2,
      gap: theme.spacing.md,
      minHeight: 210,
      padding: theme.spacing.md,
    },
    cardSelected: {
      borderColor: theme.colors.primary,
      boxShadow: `0 0 0 2px ${theme.colors.focusRing}33`,
    },
    cardPressed: {
      opacity: 0.78,
      transform: [{ scale: 0.99 }],
    },
    titleRow: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.sm,
      justifyContent: "space-between",
    },
    nameRow: {
      flexWrap: "wrap",
      rowGap: 4,
      minWidth: 0,
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      flex: 1,
    },
    name: {
      flexShrink: 1,
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.bold,
    },
    proChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 3,
      paddingHorizontal: 5,
      paddingVertical: 1.5,
      borderRadius: 4,
      backgroundColor: "rgba(217, 119, 6, 0.15)",
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: "rgba(217, 119, 6, 0.4)",
    },
    proChipText: {
      fontSize: 9,
      fontWeight: "800",
      color: "#D97706",
      letterSpacing: 0.4,
    },
    selection: {
      alignItems: "center",
      borderColor: theme.colors.borderStrong,
      borderRadius: theme.borderRadius.round,
      borderWidth: 1.5,
      height: 24,
      justifyContent: "center",
      flexShrink: 0,
      width: 24,
    },
    selectionSelected: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    applyingOverlay: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.large,
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      zIndex: 10,
      opacity: 0.95,
    },
    applyingText: {
      color: theme.colors.primary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.bold,
      letterSpacing: 0.3,
    },
    swatches: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.sm,
      justifyContent: "center",
    },
    swatch: {
      borderRadius: theme.borderRadius.round,
      borderWidth: 1,
      height: 18,
      width: 18,
    },
  });
}

const previewStyles = StyleSheet.create({
  frame: {
    borderCurve: "continuous",
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
    height: 142,
    overflow: "hidden",
    padding: 10,
    width: "100%",
  },
  header: {
    justifyContent: "space-between",
    alignItems: "center",
    flexDirection: "row",
    gap: 5,
  },
  headerBrandRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 5,
  },
  accentBadge: {
    alignItems: "center",
    borderRadius: 99,
    flexDirection: "row",
    gap: 3,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  accentDot: {
    borderRadius: 99,
    height: 4,
    width: 4,
  },
  accentLine: {
    borderRadius: 2,
    height: 2.5,
    width: 14,
  },
  brandMark: {
    borderRadius: 3,
    height: 10,
    width: 10,
  },
  headerLine: {
    borderRadius: 2,
    height: 3,
    opacity: 0.65,
    width: 48,
  },
  balanceCard: {
    borderCurve: "continuous",
    borderRadius: 7,
    borderWidth: 1,
    height: 78,
    padding: 8,
    position: "relative",
  },
  balanceLabel: {
    fontSize: 7, // Deliberately miniature; this is a visual preview, not app copy.
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  balance: {
    fontSize: 15, // Deliberately miniature; this is a visual preview, not app copy.
    fontVariant: ["tabular-nums"],
    fontWeight: "700",
  },
  chart: {
    alignItems: "flex-end",
    bottom: 7,
    flexDirection: "row",
    gap: 3,
    position: "absolute",
    right: 8,
  },
  chartBar: {
    borderRadius: 1,
    opacity: 0.9,
    width: 4,
  },
  transactionRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 5,
  },
  transactionIcon: {
    borderRadius: 3,
    height: 14,
    width: 14,
  },
  transactionCopy: {
    flex: 1,
    gap: 3,
  },
  transactionLine: {
    borderRadius: 2,
    height: 3,
    opacity: 0.7,
    width: 64,
  },
  transactionLineShort: {
    borderRadius: 2,
    height: 2,
    opacity: 0.5,
    width: 42,
  },
  amountLine: {
    borderRadius: 2,
    height: 3,
    opacity: 0.8,
    width: 30,
  },
  primaryCta: {
    alignItems: "center",
    borderRadius: 4,
    height: 12,
    justifyContent: "center",
    marginTop: 2,
  },
  ctaLine: {
    borderRadius: 2,
    height: 3,
    opacity: 0.9,
    width: 28,
  },
});

const swatchPreviewStyles = StyleSheet.create({
  container: {
    borderCurve: "continuous",
    borderRadius: 10,
    borderWidth: 1,
    height: 42,
    padding: 5,
    width: 50,
  },
  surface: {
    alignItems: "flex-end",
    borderCurve: "continuous",
    borderRadius: 6,
    flex: 1,
    justifyContent: "flex-end",
    padding: 4,
  },
  primary: {
    borderRadius: 2,
    height: 7,
    width: 22,
  },
  accent: {
    borderRadius: 2,
    height: 4,
    marginTop: 3,
    width: 13,
  },
});
