import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { CheckCircle2, Target, TrendingUp } from "lucide-react-native";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";
import { useCurrencyPreferences } from "@/modules/currencies";
import { formatPrivacyAmount, usePrivacyMode } from "@/modules/settings";
import { formatCurrency } from "@/utils/currency";
import type { GoalSummaryStats } from "../types/goal.types";

export interface GoalSummaryHeaderProps {
  summary: GoalSummaryStats;
  currencyCode?: string;
  totalTargetRef?: React.Ref<View>;
}

export function GoalSummaryHeader({
  summary,
  currencyCode,
  totalTargetRef,
}: GoalSummaryHeaderProps) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const { preferences } = useCurrencyPreferences();
  const { isPrivate } = usePrivacyMode();

  const activeCurrency =
    currencyCode ?? summary.currencyCode ?? preferences.defaultCurrency ?? "PHP";

  const {
    totalTargetMinorUnits,
    totalSavedMinorUnits,
    totalRemainingMinorUnits,
    overallProgressPercentage,
    activeGoalsCount,
    completedGoalsCount,
    totalGoalsCount,
  } = summary;

  const remaining =
    totalRemainingMinorUnits !== undefined
      ? totalRemainingMinorUnits
      : Math.max(0, totalTargetMinorUnits - totalSavedMinorUnits);
  const clampedProgress = Math.min(100, Math.max(0, overallProgressPercentage));

  return (
    <View style={styles.container}>
      {/* Main Hero Card */}
      <View collapsable={false} ref={totalTargetRef} style={styles.heroCard}>
        <View style={styles.heroTopRow}>
          <View style={styles.heroTargetCol}>
            <Text style={styles.heroSubheading}>{t("goals.summary.totalTarget")}</Text>
            <Text adjustsFontSizeToFit minimumFontScale={0.75} numberOfLines={1} style={styles.heroTargetAmount}>
              {formatPrivacyAmount(formatCurrency(totalTargetMinorUnits, activeCurrency), isPrivate)}
            </Text>
          </View>
          <View style={styles.percentageBadge}>
            <TrendingUp color={theme.colors.primary} size={16} />
            <Text style={styles.percentageText}>
              {isPrivate ? "••%" : `${clampedProgress}%`}
            </Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {
                width: isPrivate ? "0%" : `${clampedProgress}%`,
                backgroundColor:
                  clampedProgress >= 100
                    ? theme.colors.success
                    : theme.colors.primary,
              },
            ]}
          />
        </View>

        {/* Saved & Remaining Stats */}
        <View style={styles.heroBottomRow}>
          <View style={styles.statCol}>
            <Text style={styles.statLabel}>{t("goals.summary.savedSoFar")}</Text>
            <Text
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              numberOfLines={1}
              style={[
                styles.statValueSaved,
                !preferences.colorAmounts && {
                  color: theme.colors.textPrimary,
                },
              ]}
            >
              {formatPrivacyAmount(formatCurrency(totalSavedMinorUnits, activeCurrency), isPrivate)}
            </Text>
          </View>
          <View style={[styles.statCol, styles.alignRight]}>
            <Text style={styles.statLabel}>{t("goals.summary.remainingShortfall")}</Text>
            <Text adjustsFontSizeToFit minimumFontScale={0.75} numberOfLines={1} style={styles.statValueRemaining}>
              {formatPrivacyAmount(formatCurrency(remaining, activeCurrency), isPrivate)}
            </Text>
          </View>
        </View>
      </View>

      {/* Quick Stat Counter Cards */}
      <View style={styles.statsRow}>
        <View style={styles.statMiniCard}>
          <View style={styles.miniTopRow}>
            <View
              style={[
                styles.miniIconWrapper,
                { backgroundColor: `${theme.colors.primary}18` },
              ]}
            >
              <Target color={theme.colors.primary} size={18} />
            </View>
            <Text style={styles.miniCount}>{activeGoalsCount}</Text>
          </View>
          <Text adjustsFontSizeToFit minimumFontScale={0.8} numberOfLines={1} style={styles.miniLabel}>{t("goals.summary.inProgress")}</Text>
        </View>

        <View style={styles.statMiniCard}>
          <View style={styles.miniTopRow}>
            <View
              style={[
                styles.miniIconWrapper,
                { backgroundColor: `${theme.colors.success}18` },
              ]}
            >
              <CheckCircle2 color={theme.colors.success} size={18} />
            </View>
            <Text style={styles.miniCount}>{completedGoalsCount}</Text>
          </View>
          <Text adjustsFontSizeToFit minimumFontScale={0.8} numberOfLines={1} style={styles.miniLabel}>{t("goals.summary.completed")}</Text>
        </View>

        <View style={styles.statMiniCard}>
          <View style={styles.miniTopRow}>
            <View
              style={[
                styles.miniIconWrapper,
                { backgroundColor: `${theme.colors.textSecondary}18` },
              ]}
            >
              <TrendingUp color={theme.colors.textSecondary} size={18} />
            </View>
            <Text style={styles.miniCount}>{totalGoalsCount}</Text>
          </View>
          <Text adjustsFontSizeToFit minimumFontScale={0.8} numberOfLines={1} style={styles.miniLabel}>{t("goals.summary.totalGoals")}</Text>
        </View>
      </View>
    </View>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    container: {
      gap: theme.spacing.md,
      marginBottom: theme.spacing.lg,
    },
    heroCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: theme.spacing.lg,
      ...theme.shadows.card,
    },
    heroTopRow: {
      gap: theme.spacing.sm,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: theme.spacing.md,
    },
    heroTargetCol: {
      flex: 1,
      minWidth: 0,
      marginRight: theme.spacing.xs,
    },
    heroSubheading: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
      letterSpacing: 0.8,
      textTransform: "uppercase",
      marginBottom: theme.spacing.xxs,
    },
    heroTargetAmount: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.title,
      fontWeight: theme.typography.fontWeight.bold,
    },
    percentageBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
      backgroundColor: `${theme.colors.primary}15`,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.borderRadius.round,
      flexShrink: 0,
    },
    percentageText: {
      color: theme.colors.primary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.bold,
    },
    progressTrack: {
      height: theme.spacing.sm,
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.borderRadius.round,
      overflow: "hidden",
      marginBottom: theme.spacing.md,
    },
    progressFill: {
      height: "100%",
      borderRadius: theme.borderRadius.round,
    },
    heroBottomRow: {
      gap: theme.spacing.sm,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingTop: theme.spacing.xs,
    },
    statCol: {
      flex: 1,
      minWidth: 0,
    },
    statLabel: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      marginBottom: theme.spacing.xxs,
    },
    statValueSaved: {
      color: theme.colors.success,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    statValueRemaining: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    alignRight: {
      alignItems: "flex-end",
    },
    statsRow: {
      flexDirection: "row",
      gap: theme.spacing.sm,
    },
    statMiniCard: {
      flex: 1,
      alignItems: "stretch",
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      gap: theme.spacing.xs,
      padding: theme.spacing.sm,
    },
    miniTopRow: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.sm,
    },
    miniIconWrapper: {
      alignItems: "center",
      borderRadius: theme.borderRadius.small,
      height: theme.spacing.xxl,
      justifyContent: "center",
      width: theme.spacing.xxl,
    },
    miniCount: {
      color: theme.colors.textPrimary,
      flex: 1,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.bold,
    },
    miniLabel: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.medium,
    },
  });
}
