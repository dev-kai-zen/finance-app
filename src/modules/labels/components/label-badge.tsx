import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { X } from "lucide-react-native";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";
import type { LabelBadgeItem } from "../types/label.types";

export interface LabelBadgeProps {
  label: LabelBadgeItem;
  size?: "sm" | "md";
  onPress?: () => void;
  onRemove?: () => void;
}

export function LabelBadge({
  label,
  size = "sm",
  onPress,
  onRemove,
}: LabelBadgeProps) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const isSm = size === "sm";

  const color = label.color;
  const customBg = color ? `${color}20` : undefined;
  const customBorder = color ? `${color}50` : undefined;
  const customText = color ?? undefined;

  const content = (
    <View
      style={[
        styles.badge,
        isSm ? styles.badgeSm : styles.badgeMd,
        customBg ? { backgroundColor: customBg } : null,
        customBorder ? { borderColor: customBorder } : null,
      ]}
    >
      <Text
        style={[
          styles.text,
          isSm ? styles.textSm : styles.textMd,
          customText ? { color: customText } : null,
        ]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        #{label.name}
      </Text>
      {onRemove && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("labels.removeBadge", { name: label.name })}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          onPress={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          style={styles.removeBtn}
        >
          <X
            size={isSm ? 10 : 12}
            color={customText ?? theme.colors.textMuted}
          />
        </Pressable>
      )}
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} hitSlop={4}>
        {content}
      </Pressable>
    );
  }

  return content;
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    badge: {
      alignItems: "center",
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.border,
      borderRadius: theme.borderRadius.round,
      borderWidth: 1,
      flexDirection: "row",
      flexShrink: 1,
      justifyContent: "center",
      maxWidth: "100%",
      minWidth: 0,
    },
    badgeSm: {
      gap: 3,
      paddingHorizontal: theme.spacing.xs + 2,
      paddingVertical: 2,
    },
    badgeMd: {
      gap: 5,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 4,
    },
    text: {
      color: theme.colors.textSecondary,
      flexShrink: 1,
      fontWeight: theme.typography.fontWeight.medium,
    },
    textSm: {
      fontSize: 10,
      lineHeight: 13,
    },
    textMd: {
      fontSize: theme.typography.fontSize.xs,
      lineHeight: 16,
    },
    removeBtn: {
      alignItems: "center",
      flexShrink: 0,
      justifyContent: "center",
      marginLeft: 1,
      minHeight: 44,
      minWidth: 28,
    },
  });
}
