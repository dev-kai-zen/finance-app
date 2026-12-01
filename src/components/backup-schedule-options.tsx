import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ChevronRight, Clock } from "lucide-react-native";

import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";
import { TransactionDateTimePickerModal } from "@/modules/transactions";
import {
  formatBackupScheduleTimeDisplay,
  type BackupScheduleFields,
  type BackupScheduleFrequency,
} from "@/utils/backup-schedule";

const WEEKDAY_KEYS = [
  "backupSchedule.weekdays.sun",
  "backupSchedule.weekdays.mon",
  "backupSchedule.weekdays.tue",
  "backupSchedule.weekdays.wed",
  "backupSchedule.weekdays.thu",
  "backupSchedule.weekdays.fri",
  "backupSchedule.weekdays.sat",
] as const;

interface BackupScheduleOptionsProps {
  disabled?: boolean;
  onChange: (schedule: BackupScheduleFields) => void;
  schedule: BackupScheduleFields;
}

export function BackupScheduleOptions({
  disabled = false,
  onChange,
  schedule,
}: BackupScheduleOptionsProps) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t, locale } = useLocalization();
  const [timePickerVisible, setTimePickerVisible] = useState(false);

  const formattedTime = useMemo(
    () => formatBackupScheduleTimeDisplay(schedule.timeOfDay, locale),
    [locale, schedule.timeOfDay],
  );

  const timePickerValue = useMemo(() => {
    const date = new Date();
    const [hourPart, minutePart] = schedule.timeOfDay.split(":");
    date.setHours(
      Number.parseInt(hourPart ?? "2", 10),
      Number.parseInt(minutePart ?? "0", 10),
      0,
      0,
    );
    return date;
  }, [schedule.timeOfDay]);

  const setFrequency = (frequency: BackupScheduleFrequency) => {
    onChange({ ...schedule, frequency });
  };

  const adjustDayOfMonth = (delta: number) => {
    const next = Math.min(28, Math.max(1, schedule.dayOfMonth + delta));
    if (next === schedule.dayOfMonth) return;
    onChange({ ...schedule, dayOfMonth: next });
  };

  return (
    <>
      <View style={styles.frequencyRow}>
        <Text style={styles.frequencyLabel}>
          {t("backupSchedule.frequencyLabel")}
        </Text>
        <View style={styles.frequencyOptions}>
          {(["daily", "weekly", "monthly"] as const).map((frequency) => {
            const selected = schedule.frequency === frequency;
            return (
              <Pressable
                key={frequency}
                accessibilityRole="button"
                accessibilityState={{ selected, disabled }}
                disabled={disabled}
                onPress={() => setFrequency(frequency)}
                style={({ pressed }) => [
                  styles.frequencyOption,
                  selected && styles.frequencyOptionSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.frequencyOptionText,
                    selected && styles.frequencyOptionTextSelected,
                  ]}
                >
                  {t(`backupSchedule.${frequency}`)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.divider} />

      <Pressable
        accessibilityLabel={t("backupSchedule.timeAccessibility", {
          time: formattedTime,
        })}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => setTimePickerVisible(true)}
        style={({ pressed }) => [
          styles.selectableRow,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.rowIconMuted}>
          <Clock color={theme.colors.textSecondary} size={18} />
        </View>
        <View style={styles.rowCopy}>
          <Text style={styles.rowTitle}>{t("backupSchedule.timeLabel")}</Text>
          <Text style={styles.rowDescription}>
            {t("backupSchedule.timeDescription")}
          </Text>
        </View>
        <View style={styles.timeBadge}>
          <Text style={styles.timeBadgeText}>{formattedTime}</Text>
          <ChevronRight color={theme.colors.textMuted} size={18} />
        </View>
      </Pressable>

      {schedule.frequency === "weekly" ? (
        <>
          <View style={styles.divider} />
          <View style={styles.weekdaySection}>
            <Text style={styles.frequencyLabel}>
              {t("backupSchedule.dayOfWeekLabel")}
            </Text>
            <View style={styles.weekdayOptions}>
              {WEEKDAY_KEYS.map((key, weekday) => {
                const selected = schedule.weekday === weekday;
                return (
                  <Pressable
                    key={key}
                    accessibilityRole="button"
                    accessibilityState={{ selected, disabled }}
                    disabled={disabled}
                    onPress={() => onChange({ ...schedule, weekday })}
                    style={({ pressed }) => [
                      styles.weekdayOption,
                      selected && styles.weekdayOptionSelected,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.weekdayOptionText,
                        selected && styles.weekdayOptionTextSelected,
                      ]}
                    >
                      {t(key)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </>
      ) : null}

      {schedule.frequency === "monthly" ? (
        <>
          <View style={styles.divider} />
          <View style={styles.dayOfMonthRow}>
            <View style={styles.rowCopy}>
              <Text style={styles.rowTitle}>
                {t("backupSchedule.dayOfMonthLabel")}
              </Text>
              <Text style={styles.rowDescription}>
                {t("backupSchedule.dayOfMonthDescription")}
              </Text>
            </View>
            <View style={styles.stepper}>
              <Pressable
                accessibilityLabel={t("backupSchedule.earlierDayAccessibility")}
                accessibilityRole="button"
                accessibilityState={{
                  disabled: disabled || schedule.dayOfMonth <= 1,
                }}
                disabled={disabled || schedule.dayOfMonth <= 1}
                onPress={() => adjustDayOfMonth(-1)}
                style={({ pressed }) => [
                  styles.stepperButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.stepperButtonText}>−</Text>
              </Pressable>
              <Text style={styles.stepperValue}>{schedule.dayOfMonth}</Text>
              <Pressable
                accessibilityLabel={t("backupSchedule.laterDayAccessibility")}
                accessibilityRole="button"
                accessibilityState={{
                  disabled: disabled || schedule.dayOfMonth >= 28,
                }}
                disabled={disabled || schedule.dayOfMonth >= 28}
                onPress={() => adjustDayOfMonth(1)}
                style={({ pressed }) => [
                  styles.stepperButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.stepperButtonText}>+</Text>
              </Pressable>
            </View>
          </View>
        </>
      ) : null}

      <TransactionDateTimePickerModal
        mode="time"
        onClose={() => setTimePickerVisible(false)}
        onConfirm={(date) => {
          const h = date.getHours().toString().padStart(2, "0");
          const m = date.getMinutes().toString().padStart(2, "0");
          onChange({ ...schedule, timeOfDay: `${h}:${m}` });
          setTimePickerVisible(false);
        }}
        title={t("backupSchedule.timeLabel")}
        value={timePickerValue}
        visible={timePickerVisible}
      />
    </>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    divider: { backgroundColor: theme.colors.border, height: 1 },
    frequencyRow: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.md,
      justifyContent: "space-between",
      padding: theme.spacing.lg,
    },
    frequencyLabel: {
      color: theme.colors.textPrimary,
      flexShrink: 1,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.medium,
      minWidth: 0,
    },
    frequencyOptions: {
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.medium,
      flexDirection: "row",
      flexShrink: 1,
      flexWrap: "wrap",
      justifyContent: "flex-end",
      padding: theme.spacing.xxs,
    },
    frequencyOption: {
      alignItems: "center",
      borderRadius: theme.borderRadius.small,
      justifyContent: "center",
      minHeight: 44,
      minWidth: 64,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.sm,
    },
    frequencyOptionSelected: { backgroundColor: theme.colors.primary },
    frequencyOptionText: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
      textAlign: "center",
    },
    frequencyOptionTextSelected: { color: theme.colors.onPrimary },
    selectableRow: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.md,
      minHeight: 72,
      padding: theme.spacing.lg,
    },
    rowIconMuted: {
      alignItems: "center",
      height: 24,
      justifyContent: "center",
      width: 24,
    },
    rowCopy: { flex: 1, gap: theme.spacing.xxs, minWidth: 0 },
    rowTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    rowDescription: {
      color: theme.colors.textMuted,
      fontSize: theme.typography.fontSize.xs,
      lineHeight: theme.typography.lineHeight.xs,
    },
    timeBadge: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.xxs,
    },
    timeBadgeText: {
      color: theme.colors.primary,
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    weekdaySection: {
      gap: theme.spacing.sm,
      padding: theme.spacing.lg,
    },
    weekdayOptions: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.xs,
    },
    weekdayOption: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.small,
      justifyContent: "center",
      minHeight: 44,
      minWidth: 44,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.sm,
    },
    weekdayOptionSelected: { backgroundColor: theme.colors.primary },
    weekdayOptionText: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
      textAlign: "center",
    },
    weekdayOptionTextSelected: { color: theme.colors.onPrimary },
    dayOfMonthRow: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.md,
      padding: theme.spacing.lg,
    },
    stepper: {
      alignItems: "center",
      flexDirection: "row",
      gap: theme.spacing.sm,
    },
    stepperButton: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.small,
      justifyContent: "center",
      minHeight: 44,
      minWidth: 44,
    },
    stepperButtonText: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.lg,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    stepperValue: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.semibold,
      minWidth: 28,
      textAlign: "center",
    },
    pressed: { opacity: 0.78 },
  });
}
