import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  ArrowDownLeft,
  ArrowRightLeft,
  Check,
  ChevronRight,
  Landmark,
  WalletCards,
  X,
} from "lucide-react-native";
import { AppButton } from "@/components";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { useLocalization } from "@/infrastructure/localization";
import type { GoalWithProgress } from "../types/goal.types";

export interface GoalFundingDestination {
  accountId?: string;
  pocketId?: string | null;
  name?: string;
}

export interface GoalFundingModalProps {
  goal: GoalWithProgress | null;
  visible: boolean;
  onClose: () => void;
  onSelectMethod: (
    method: "income" | "transfer",
    destination?: GoalFundingDestination,
  ) => void;
}

interface DestinationOption {
  key: string;
  type: "account" | "pocket";
  accountId: string;
  pocketId: string | null;
  name: string;
  detail: string | null;
}

export function GoalFundingModal({
  goal,
  visible,
  onClose,
  onSelectMethod,
}: GoalFundingModalProps) {
  if (!visible || !goal) return null;

  return (
    <GoalFundingModalContent
      goal={goal}
      onClose={onClose}
      onSelectMethod={onSelectMethod}
      visible={visible}
    />
  );
}

function GoalFundingModalContent({
  goal,
  visible,
  onClose,
  onSelectMethod,
}: GoalFundingModalProps & { goal: GoalWithProgress }) {
  const theme = useAppTheme();
  const styles = useThemeStyles(createStyles);
  const { t } = useLocalization();

  const destinations = useMemo<DestinationOption[]>(() => {
    const list: DestinationOption[] = [];
    for (const acc of goal.linkedAccounts ?? []) {
      list.push({
        key: `acc-${acc.id}`,
        type: "account",
        accountId: acc.id,
        pocketId: null,
        name: acc.name,
        detail: null,
      });
    }
    for (const pock of goal.linkedPockets ?? []) {
      list.push({
        key: `pock-${pock.id}`,
        type: "pocket",
        accountId: pock.accountId,
        pocketId: pock.id,
        name: pock.name,
        detail: pock.accountName ?? null,
      });
    }
    return list;
  }, [goal]);

  const [selectedKey, setSelectedKey] = useState<string>(() => {
    return destinations[0]?.key ?? "";
  });

  useEffect(() => {
    if (destinations.length > 0 && (!selectedKey || !destinations.some((d) => d.key === selectedKey))) {
      setSelectedKey(destinations[0].key);
    }
  }, [destinations, selectedKey]);

  const selectedDestination = useMemo(() => {
    const found = destinations.find((d) => d.key === selectedKey);
    if (found) {
      return {
        accountId: found.accountId,
        pocketId: found.pocketId,
        name: found.name,
      };
    }
    return undefined;
  }, [destinations, selectedKey]);

  const handleAction = (method: "income" | "transfer") => {
    onSelectMethod(method, selectedDestination);
  };

  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      transparent
      visible={visible}
    >
      <Pressable onPress={onClose} style={styles.backdrop}>
        <Pressable
          accessibilityViewIsModal
          onPress={(e) => e.stopPropagation()}
          style={styles.sheet}
        >
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.headerTextContainer}>
              <Text
                adjustsFontSizeToFit
                minimumFontScale={0.85}
                numberOfLines={1}
                style={styles.title}
              >
                {t("goals.destination.methodTitle")}
              </Text>
              <Text numberOfLines={1} style={styles.subtitle}>
                {t("goals.destination.methodSubtitle", { name: goal.name })}
              </Text>
            </View>
            <Pressable
              accessibilityLabel={t("goals.destination.cancel")}
              accessibilityRole="button"
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              onPress={onClose}
              style={styles.closeButton}
            >
              <X color={theme.colors.textSecondary} size={20} />
            </Pressable>
          </View>

          {/* Multiple destinations selection */}
          {destinations.length > 1 ? (
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>
                {t("goals.destination.selectDestinationTitle")}
              </Text>
              <ScrollView
                nestedScrollEnabled
                showsVerticalScrollIndicator={false}
                style={styles.destinationsList}
              >
                {destinations.map((item) => {
                  const isSelected = item.key === selectedKey;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      key={item.key}
                      onPress={() => setSelectedKey(item.key)}
                      style={[
                        styles.destinationItem,
                        isSelected && styles.destinationItemSelected,
                      ]}
                    >
                      <View style={styles.destinationItemLeft}>
                        {item.type === "account" ? (
                          <Landmark
                            color={isSelected ? theme.colors.primary : theme.colors.textSecondary}
                            size={18}
                          />
                        ) : (
                          <WalletCards
                            color={isSelected ? theme.colors.primary : theme.colors.textSecondary}
                            size={18}
                          />
                        )}
                        <View style={styles.destinationNameContainer}>
                          <Text
                            numberOfLines={1}
                            style={[
                              styles.destinationItemTitle,
                              isSelected && styles.destinationItemTitleSelected,
                            ]}
                          >
                            {item.name}
                          </Text>
                          {item.detail ? (
                            <Text numberOfLines={1} style={styles.destinationItemDetail}>
                              {item.detail}
                            </Text>
                          ) : null}
                        </View>
                      </View>
                      {isSelected ? (
                        <Check color={theme.colors.primary} size={18} strokeWidth={2.5} />
                      ) : null}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          ) : destinations.length === 1 ? (
            <View style={styles.singleDestinationBadge}>
              <Landmark color={theme.colors.primary} size={14} />
              <Text numberOfLines={1} style={styles.singleDestinationText}>
                {destinations[0].name}
                {destinations[0].detail ? ` • ${destinations[0].detail}` : ""}
              </Text>
            </View>
          ) : null}

          {/* Funding Method Action Cards */}
          <View style={styles.actionCardsContainer}>
            {/* Record Income Card */}
            <Pressable
              accessibilityRole="button"
              onPress={() => handleAction("income")}
              style={({ pressed }) => [
                styles.actionCard,
                pressed && styles.actionCardPressed,
              ]}
            >
              <View
                style={[
                  styles.actionIconCircle,
                  { backgroundColor: `${theme.colors.success}18` },
                ]}
              >
                <ArrowDownLeft color={theme.colors.success} size={20} strokeWidth={2.5} />
              </View>
              <View style={styles.actionCardBody}>
                <Text
                  adjustsFontSizeToFit
                  minimumFontScale={0.85}
                  numberOfLines={1}
                  style={styles.actionCardTitle}
                >
                  {t("goals.destination.recordIncome")}
                </Text>
                <Text numberOfLines={2} style={styles.actionCardDescription}>
                  {t("goals.destination.recordIncomeDesc")}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>

            {/* Transfer Funds Card */}
            <Pressable
              accessibilityRole="button"
              onPress={() => handleAction("transfer")}
              style={({ pressed }) => [
                styles.actionCard,
                pressed && styles.actionCardPressed,
              ]}
            >
              <View
                style={[
                  styles.actionIconCircle,
                  { backgroundColor: `${theme.colors.primary}18` },
                ]}
              >
                <ArrowRightLeft color={theme.colors.primary} size={20} strokeWidth={2.5} />
              </View>
              <View style={styles.actionCardBody}>
                <Text
                  adjustsFontSizeToFit
                  minimumFontScale={0.85}
                  numberOfLines={1}
                  style={styles.actionCardTitle}
                >
                  {t("goals.destination.transferFunds")}
                </Text>
                <Text numberOfLines={2} style={styles.actionCardDescription}>
                  {t("goals.destination.transferFundsDesc")}
                </Text>
              </View>
              <ChevronRight color={theme.colors.textMuted} size={18} />
            </Pressable>
          </View>

          {/* Cancel Button */}
          <View style={styles.footerContainer}>
            <AppButton
              label={t("goals.destination.cancel")}
              onPress={onClose}
              variant="secondary"
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      justifyContent: "flex-end",
    },
    sheet: {
      backgroundColor: theme.colors.surface,
      borderTopLeftRadius: theme.borderRadius.large,
      borderTopRightRadius: theme.borderRadius.large,
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.lg,
      paddingBottom: theme.spacing.xl,
      maxHeight: "85%",
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: theme.spacing.md,
    },
    headerTextContainer: {
      flex: 1,
      marginRight: theme.spacing.sm,
    },
    title: {
      fontSize: theme.typography.fontSize.lg,
      fontWeight: theme.typography.fontWeight.bold,
      color: theme.colors.textPrimary,
      marginBottom: 2,
    },
    subtitle: {
      fontSize: theme.typography.fontSize.sm,
      color: theme.colors.textSecondary,
    },
    closeButton: {
      padding: theme.spacing.xs,
      borderRadius: theme.borderRadius.round,
      backgroundColor: theme.colors.surfaceMuted,
    },
    singleDestinationBadge: {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      gap: theme.spacing.xs,
      backgroundColor: theme.colors.surfaceMuted,
      paddingVertical: 5,
      paddingHorizontal: theme.spacing.sm,
      borderRadius: theme.borderRadius.small,
      marginBottom: theme.spacing.md,
      maxWidth: "100%",
    },
    singleDestinationText: {
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textSecondary,
      flexShrink: 1,
    },
    sectionContainer: {
      marginBottom: theme.spacing.md,
    },
    sectionTitle: {
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.semibold,
      color: theme.colors.textMuted,
      textTransform: "uppercase",
      letterSpacing: 0.5,
      marginBottom: theme.spacing.xs,
    },
    destinationsList: {
      maxHeight: 140,
    },
    destinationItem: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: theme.borderRadius.medium,
      marginBottom: 6,
      borderWidth: 1.5,
      borderColor: "transparent",
      minHeight: 48,
    },
    destinationItemSelected: {
      borderColor: theme.colors.primary,
      backgroundColor: `${theme.colors.primary}12`,
    },
    destinationItemLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.sm,
      flex: 1,
      marginRight: theme.spacing.sm,
    },
    destinationNameContainer: {
      flex: 1,
    },
    destinationItemTitle: {
      fontSize: theme.typography.fontSize.sm,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
    },
    destinationItemTitleSelected: {
      color: theme.colors.primary,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    destinationItemDetail: {
      fontSize: theme.typography.fontSize.xs,
      color: theme.colors.textMuted,
      marginTop: 1,
    },
    actionCardsContainer: {
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.lg,
    },
    actionCard: {
      flexDirection: "row",
      alignItems: "center",
      padding: theme.spacing.md,
      borderRadius: theme.borderRadius.medium,
      backgroundColor: theme.colors.surfaceMuted,
      borderWidth: 1,
      borderColor: theme.colors.border,
      minHeight: 64,
    },
    actionCardPressed: {
      opacity: 0.75,
      backgroundColor: theme.colors.surface,
    },
    actionIconCircle: {
      width: 42,
      height: 42,
      borderRadius: 21,
      alignItems: "center",
      justifyContent: "center",
      marginRight: theme.spacing.md,
    },
    actionCardBody: {
      flex: 1,
      marginRight: theme.spacing.xs,
    },
    actionCardTitle: {
      fontSize: theme.typography.fontSize.md,
      fontWeight: theme.typography.fontWeight.semibold,
      color: theme.colors.textPrimary,
      marginBottom: 2,
    },
    actionCardDescription: {
      fontSize: theme.typography.fontSize.xs,
      color: theme.colors.textSecondary,
      lineHeight: 16,
    },
    footerContainer: {
      paddingTop: theme.spacing.xs,
    },
  });
}
