import type { ReactNode } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScrollDownIndicator } from "@/components/scroll-down-indicator";
import type { AppTheme } from "@/constants/theme";
import { useThemeStyles } from "@/hooks/use-app-theme";
import { useScrollDownIndicator } from "@/hooks/use-scroll-down-indicator";
import { useLocalization } from "@/infrastructure/localization";

export function OnboardingProgressDots({
  currentIndex,
  total,
}: {
  currentIndex: number;
  total: number;
}) {
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const currentStep = Math.min(Math.max(currentIndex + 1, 1), Math.max(total, 1));
  return (
    <View
      accessible
      accessibilityLabel={t("onboarding.stepProgressLabel", {
        current: currentStep,
        total,
      })}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 1, max: total, now: currentStep }}
      style={styles.dotsRow}
    >
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={[
            styles.dot,
            index <= currentIndex ? styles.dotActive : styles.dotInactive,
          ]}
        />
      ))}
    </View>
  );
}

export function OnboardingStepShell({
  children,
  description,
  footer,
  pinnedHeader,
  progressIndex,
  progressTotal,
  scrollVariant = "body",
  showScrollHint = false,
  title,
}: {
  title: string;
  description: string;
  progressIndex?: number;
  progressTotal?: number;
  footer?: ReactNode;
  pinnedHeader?: ReactNode;
  /** When `unified`, title, body, and footer scroll together (Welcome at large text). */
  scrollVariant?: "body" | "unified";
  showScrollHint?: boolean;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();
  const { scrollRef, canScrollDown, scrollToNext, scrollProps } =
    useScrollDownIndicator<ScrollView>({ threshold: 24, scrollStep: 180 });

  const headerBlock = (
    <View style={styles.header}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );

  return (
    <View style={[styles.shell, { paddingBottom: Math.max(insets.bottom, 16) }]}>
      {progressIndex !== undefined && progressTotal !== undefined ? (
        <OnboardingProgressDots currentIndex={progressIndex} total={progressTotal} />
      ) : null}
      {scrollVariant === "unified" ? (
        <View style={styles.scrollHost}>
          <ScrollView
            contentContainerStyle={styles.unifiedScrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={styles.scroll}
          >
            {headerBlock}
            {pinnedHeader ? (
              <View style={styles.pinnedHeader}>{pinnedHeader}</View>
            ) : null}
            {children}
            {footer ? <View style={styles.footer}>{footer}</View> : null}
          </ScrollView>
        </View>
      ) : (
        <>
          {headerBlock}
          {pinnedHeader ? <View style={styles.pinnedHeader}>{pinnedHeader}</View> : null}
          <View style={styles.scrollHost}>
            <ScrollView
              ref={scrollRef}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              style={styles.scroll}
              {...(showScrollHint ? scrollProps : {})}
            >
              {children}
            </ScrollView>
            {showScrollHint ? (
              <ScrollDownIndicator
                accessibilityLabel={t("onboarding.moreItemsBelow")}
                bottomOffset={6}
                onPress={() => scrollToNext(180)}
                visible={canScrollDown}
              />
            ) : null}
          </View>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </>
      )}
    </View>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    shell: {
      flex: 1,
      gap: theme.spacing.md,
      minHeight: 0,
    },
    dotsRow: {
      alignSelf: "center",
      flexDirection: "row",
      gap: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
    },
    dot: {
      borderRadius: theme.borderRadius.round,
      height: 8,
      width: 8,
    },
    dotActive: {
      backgroundColor: theme.colors.primary,
    },
    dotInactive: {
      backgroundColor: theme.colors.borderStrong,
    },
    header: {
      gap: theme.spacing.sm,
      paddingHorizontal: theme.spacing.xs,
    },
    pinnedHeader: {
      gap: theme.spacing.sm,
    },
    scrollHost: {
      flex: 1,
      position: "relative",
    },
    title: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.display,
      fontWeight: theme.typography.fontWeight.bold,
      letterSpacing: -0.7,
      lineHeight: theme.typography.lineHeight.display,
    },
    description: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.base,
      lineHeight: theme.typography.lineHeight.base,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      gap: theme.spacing.sm,
      paddingBottom: theme.spacing.sm,
    },
    unifiedScrollContent: {
      flexGrow: 1,
      gap: theme.spacing.md,
      paddingBottom: theme.spacing.sm,
    },
    footer: {
      gap: theme.spacing.sm,
      paddingTop: theme.spacing.sm,
    },
  });
}
