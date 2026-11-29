import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { AlertTriangle, Target } from "lucide-react-native";
import {
  AppButton,
  ConfirmModal,
  FloatingActionButton,
  PageContainer,
  PageErrorState,
  PageLoadingState,
  useHeaderWalkthroughAction,
} from "@/components";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { AnchoredAdDock } from "@/modules/ads";
import { PRO_LIMITS, ProFeatureModal, useProGuard } from "@/modules/pro";
import { useExperiencePreferences } from "@/modules/settings";
import { useLocalization } from "@/infrastructure/localization";
import {
  GoalCongratulationsModal,
  GoalsWalkthroughOverlay,
  WalkthroughIntroModal,
  useGoalsWalkthrough,
  useWalkthroughIntro,
  useWalkthroughRegistry,
  useWalkthroughTarget,
  WalkthroughRegistryProvider,
  WALKTHROUGH_SCROLL_TOP_OFFSET,
  type WalkthroughTargetId,
} from "@/modules/walkthrough";
import { GoalCard } from "../components/goal-card";
import { GoalFormModal } from "../components/goal-form-modal";
import { GoalSummaryHeader } from "../components/goal-summary-header";
import { useGoals, type GoalFilter } from "../hooks/use-goals";
import type { GoalInput, GoalStatus, GoalWithProgress } from "../types/goal.types";

interface GoalListItemProps {
  goal: GoalWithProgress;
  isFirst: boolean;
  markCompleteRef?: React.Ref<View>;
  onDeleteGoal: (goal: GoalWithProgress) => void;
  onEditGoal: (goal: GoalWithProgress) => void;
  onToggleGoalStatus: (goalId: string, status: GoalStatus) => void;
  setFundingDestinationGoal?: (goal: GoalWithProgress | null) => void;
}

const GoalListItem = React.memo(function GoalListItem({
  goal,
  isFirst,
  markCompleteRef,
  onDeleteGoal,
  onEditGoal,
  onToggleGoalStatus,
  setFundingDestinationGoal,
}: GoalListItemProps) {
  const router = useRouter();
  const handleDelete = useCallback(() => onDeleteGoal(goal), [onDeleteGoal, goal]);
  const handleEdit = useCallback(() => onEditGoal(goal), [onEditGoal, goal]);
  const handleToggle = useCallback(
    (status: GoalStatus) => onToggleGoalStatus(goal.id, status),
    [onToggleGoalStatus, goal.id],
  );

  return (
    <GoalCard
      goal={goal}
      markCompleteRef={isFirst ? markCompleteRef : undefined}
      onDelete={handleDelete}
      onAddFunds={() => {
        const accounts = goal.linkedAccounts ?? [];
        const pockets = goal.linkedPockets ?? [];
        const total = accounts.length + pockets.length;
        if (total > 1 && typeof setFundingDestinationGoal === "function") {
          setFundingDestinationGoal(goal);
          return;
        }
        const hasAccount = accounts.length > 0;
        const targetAccountId = hasAccount
          ? accounts[0].id
          : pockets[0]?.accountId;
        const targetPocketId = hasAccount
          ? undefined
          : pockets[0]?.id;

        const queryParts = ["action=new", "type=income"];
        if (targetAccountId) {
          queryParts.push(`accountId=${encodeURIComponent(targetAccountId)}`);
        }
        if (targetPocketId) {
          queryParts.push(`pocketId=${encodeURIComponent(targetPocketId)}`);
        }
        router.push(`/transactions?${queryParts.join("&")}` as any);
      }}
      onEdit={handleEdit}
      onPress={handleEdit}
      onToggleStatus={handleToggle}
    />
  );
});

const FILTER_TABS: Array<{ key: GoalFilter; label: string }> = [
  { key: "all", label: "All Goals" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
];

export function GoalsScreen(props?: {
  initialAction?: "new";
  initialGoalId?: string;
}) {
  return (
    <WalkthroughRegistryProvider>
      <GoalsScreenContent {...props} />
    </WalkthroughRegistryProvider>
  );
}

function GoalsScreenContent({
  initialGoalId,
  initialAction,
}: {
  initialAction?: "new";
  initialGoalId?: string;
}) {
  const router = useRouter();
  const theme = useAppTheme();
  const { t } = useLocalization();
  const styles = useThemeStyles(createStyles);

  const {
    goals,
    filteredGoals,
    summary,
    filter,
    setFilter,
    loading,
    isPending,
    error,
    clearError,
    saveGoal,
    deleteGoal,
    toggleStatus,
    refresh,
  } = useGoals();
  const [isPullRefreshing, setIsPullRefreshing] = useState(false);

  const filterTabs = useMemo<Array<{ key: GoalFilter; label: string }>>(
    () => [
      { key: "all", label: t("goals.filters.all") },
      { key: "in_progress", label: t("goals.filters.inProgress") },
      { key: "completed", label: t("goals.filters.completed") },
    ],
    [t],
  );

  const handlePullRefresh = useCallback(async () => {
    setIsPullRefreshing(true);
    try {
      await refresh();
    } finally {
      setIsPullRefreshing(false);
    }
  }, [refresh]);
  const { guardAction, paywallVisible, closePaywall, guardMeta } = useProGuard();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [goalToEdit, setGoalToEdit] = useState<GoalWithProgress | null>(null);
  const [goalToDelete, setGoalToDelete] = useState<GoalWithProgress | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [fundingDestinationGoal, setFundingDestinationGoal] = useState<GoalWithProgress | null>(null);
  const handledActionRef = useRef<string | null>(null);
  const handledGoalIdRef = useRef<string | null>(null);

  // Walkthrough targets & coordination
  const totalTargetRef = useWalkthroughTarget("goalTotalTargetCard");
  const statusFiltersRef = useWalkthroughTarget("goalStatusFilters");
  const hasGoalInList = filteredGoals.length > 0;
  const markCompleteRef = useWalkthroughTarget(
    hasGoalInList ? "goalFirstItemMarkComplete" : null,
  );
  const fabRef = useWalkthroughTarget("goalFab");

  const scrollRef = useRef<ScrollView>(null);
  const scrollContentRef = useRef<View>(null);
  const didAutoStartWalkthroughRef = useRef(false);
  const { measureTargetInAncestor } = useWalkthroughRegistry();

  const handleScrollToTarget = useCallback(
    (targetId: WalkthroughTargetId) => {
      if (targetId === "goalFab") {
        return;
      }

      void (async () => {
        const layout = await measureTargetInAncestor(
          targetId,
          scrollContentRef,
        );
        if (!layout) {
          return;
        }

        scrollRef.current?.scrollTo({
          y: Math.max(0, layout.y - WALKTHROUGH_SCROLL_TOP_OFFSET),
          animated: true,
        });
      })();
    },
    [measureTargetInAncestor],
  );

  const walkthrough = useGoalsWalkthrough({
    hasGoalInList,
    onScrollToTarget: handleScrollToTarget,
  });

  useHeaderWalkthroughAction(
    useMemo(
      () => ({
        onStart: walkthrough.startWalkthrough,
        isActive: walkthrough.isWalkthroughActive,
      }),
      [walkthrough.startWalkthrough, walkthrough.isWalkthroughActive],
    ),
  );

  const walkthroughIntro = useWalkthroughIntro({
    promptKey: "goalsWalkthroughDismissed",
    onStart: walkthrough.startWalkthrough,
  });
  const { isPromptDismissed, dismissPrompt } = useExperiencePreferences();

  const [congratulationsVisible, setCongratulationsVisible] = useState(false);

  useEffect(() => {
    if (!loading && walkthroughIntro.canTrigger) {
      const timer = setTimeout(() => {
        walkthroughIntro.triggerIfFirstTime();
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [loading, walkthroughIntro.canTrigger, walkthroughIntro.triggerIfFirstTime]);

  const handleOpenCreate = useCallback(() => {
    if (goals.length >= PRO_LIMITS.FREE_MAX_GOALS) {
      guardAction(() => {
        setGoalToEdit(null);
        setIsFormOpen(true);
      }, {
        featureTitle: t("pro.limits.goalsTitle"),
        featureDescription: t("pro.limits.goalsDesc", {
          count: PRO_LIMITS.FREE_MAX_GOALS,
        }),
      });
      return;
    }
    setGoalToEdit(null);
    setIsFormOpen(true);
  }, [goals.length, guardAction, t]);

  useEffect(() => {
    if (!loading && initialAction === "new") {
      if (handledActionRef.current !== "new") {
        handledActionRef.current = "new";
        handleOpenCreate();
        router.setParams({ action: undefined });
      }
    } else if (!initialAction) {
      handledActionRef.current = null;
    }
  }, [handleOpenCreate, initialAction, loading, router]);

  useEffect(() => {
    if (!loading && initialGoalId && handledGoalIdRef.current !== initialGoalId) {
      const found = goals.find((g) => g.id === initialGoalId);
      if (found) {
        handledGoalIdRef.current = initialGoalId;
        setGoalToEdit(found);
        setIsFormOpen(true);
        router.setParams({ goalId: undefined });
      }
    } else if (!initialGoalId) {
      handledGoalIdRef.current = null;
    }
  }, [goals, initialGoalId, loading, router]);

  const handleOpenEdit = useCallback((goal: GoalWithProgress) => {
    setGoalToEdit(goal);
    setIsFormOpen(true);
  }, []);

  const handleDeleteGoal = useCallback((goal: GoalWithProgress) => {
    setDeleteError(null);
    setGoalToDelete(goal);
  }, []);

  const handleSaveGoal = async (input: GoalInput, existingId?: string | null) => {
    const isFirstGoal = goals.length === 0 && !existingId;
    const result = await saveGoal(input, existingId);
    if (result && isFirstGoal && !isPromptDismissed("firstGoalCelebrated")) {
      dismissPrompt("firstGoalCelebrated");
      setCongratulationsVisible(true);
    }
    return result;
  };

  const handleStartCongratulationsTour = () => {
    setCongratulationsVisible(false);
    const timer = setTimeout(() => {
      walkthrough.startWalkthrough();
    }, 400);
    return () => clearTimeout(timer);
  };

  const handleSkipCongratulations = () => {
    setCongratulationsVisible(false);
  };

  const handleConfirmDelete = async () => {
    if (!goalToDelete) return;
    try {
      setIsDeleting(true);
      setDeleteError(null);
      await deleteGoal(goalToDelete.id);
      setGoalToDelete(null);
    } catch (err: any) {
      setDeleteError(err?.message ?? t("goals.state.deleteFailed"));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleGoalStatus = useCallback(
    async (goalId: string, newStatus: GoalStatus) => {
      try {
        setActionError(null);
        await toggleStatus(goalId, newStatus);
      } catch (err: any) {
        setActionError(err?.message ?? t("goals.state.updateFailed"));
      }
    },
    [toggleStatus, t],
  );

  const [isBottomAdVisible, setIsBottomAdVisible] = useState(false);

  return (
    <View style={styles.screenWrapper}>
      <PageContainer
        scrollRef={scrollRef}
        scrollContentRef={scrollContentRef}
        refreshing={isPullRefreshing}
        onRefresh={handlePullRefresh}
        contentContainerStyle={styles.pageContentContainer}
        scrollEnabled={
          walkthroughIntro.scrollEnabled && !walkthrough.isWalkthroughActive
        }
        floatingAction={
          <FloatingActionButton
            accessibilityLabel={t("goals.state.addGoalFab")}
            fabRef={fabRef}
            onPress={handleOpenCreate}
            style={isBottomAdVisible ? styles.fabAboveAdDock : undefined}
          />
        }
      >
      {/* Summary Metrics */}
      <GoalSummaryHeader
        summary={summary}
        currencyCode={summary.currencyCode}
        totalTargetRef={totalTargetRef}
      />

      {/* Filter Tabs */}
      <View
        collapsable={false}
        ref={statusFiltersRef}
        style={styles.filterTabsWrapper}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterTabsContent}
          style={styles.filterTabsScroll}
        >
          {filterTabs.map((tab) => {
            const isSelected = filter === tab.key;
            const count =
              tab.key === "all"
                ? goals.length
                : tab.key === "in_progress"
                  ? summary.activeGoalsCount
                  : summary.completedGoalsCount;

            return (
              <Pressable
                key={tab.key}
                accessibilityLabel={`${tab.label} filter tab`}
                accessibilityRole="tab"
                accessibilityState={{ selected: isSelected }}
                onPress={() => setFilter(tab.key)}
                style={[
                  styles.filterTab,
                  isSelected && styles.filterTabSelected,
                ]}
              >
                <Text
                  style={[
                    styles.filterTabText,
                    isSelected && styles.filterTabTextSelected,
                  ]}
                >
                  {tab.label}
                </Text>
                <View
                  style={[
                    styles.countBadge,
                    isSelected && styles.countBadgeSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.countBadgeText,
                      isSelected && styles.countBadgeTextSelected,
                    ]}
                  >
                    {count}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Action Error Banner */}
      {actionError && (
        <View style={styles.actionErrorBanner}>
          <AlertTriangle color={theme.colors.danger} size={16} />
          <Text numberOfLines={2} style={styles.actionErrorText}>
            {actionError}
          </Text>
          <Pressable
            accessibilityLabel={t("goals.state.dismiss")}
            hitSlop={6}
            onPress={() => setActionError(null)}
            style={styles.actionErrorDismissBtn}
          >
            <Text style={styles.actionErrorDismissText}>{t("goals.state.dismiss")}</Text>
          </Pressable>
        </View>
      )}

      {/* Main Content Area */}
      {error && goals.length === 0 ? (
        <PageErrorState
          message={error}
          onRetry={() => {
            clearError();
            refresh();
          }}
        />
      ) : loading && goals.length === 0 ? (
        <PageLoadingState message={t("goals.state.loading")} variant="cards" />
      ) : filteredGoals.length === 0 ? (
        <View>
          <View style={styles.emptyStateContainer}>
            <View style={styles.emptyIconCircle}>
              <Target color={theme.colors.primary} size={36} />
            </View>
            <Text style={styles.emptyTitle}>
              {filter === "completed"
                ? t("goals.empty.titleCompleted")
                : filter === "in_progress"
                  ? t("goals.empty.titleInProgress")
                  : t("goals.empty.titleAll")}
            </Text>
            <Text style={styles.emptySubtitle}>
              {filter === "all"
                ? t("goals.empty.subtitleAll")
                : t("goals.empty.subtitleFiltered")}
            </Text>
            <View style={styles.emptyCtaWrap}>
              <AppButton
                label={t("goals.empty.createFirst")}
                onPress={handleOpenCreate}
              />
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.goalsList}>
          {isPending && !isPullRefreshing && goals.length > 0 && (
            <View
              accessibilityLabel={t("goals.state.updating")}
              style={styles.subtleUpdatingRow}
            >
              <ActivityIndicator color={theme.colors.primary} size="small" />
              <Text style={styles.subtleUpdatingText}>{t("goals.state.updating")}</Text>
            </View>
          )}
          {error && goals.length > 0 && (
            <View style={styles.cachedErrorBanner}>
              <AlertTriangle color={theme.colors.warning} size={16} />
              <Text numberOfLines={2} style={styles.cachedErrorText}>
                {error}
              </Text>
              <Pressable
                accessibilityLabel={t("goals.state.retry")}
                hitSlop={6}
                onPress={() => {
                  clearError();
                  refresh();
                }}
                style={styles.cachedErrorRetryBtn}
              >
                <Text style={styles.cachedErrorRetryText}>{t("goals.state.retry")}</Text>
              </Pressable>
            </View>
          )}
          {filteredGoals.map((goal, index) => (
            <GoalListItem
              key={goal.id}
              goal={goal}
              isFirst={index === 0}
              markCompleteRef={markCompleteRef}
              onDeleteGoal={handleDeleteGoal}
              onEditGoal={handleOpenEdit}
              onToggleGoalStatus={handleToggleGoalStatus}
              setFundingDestinationGoal={setFundingDestinationGoal}
            />
          ))}
        </View>
      )}

      {/* Create / Edit Form Modal */}
      <GoalFormModal
        initialGoal={goalToEdit}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveGoal}
        visible={isFormOpen}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        cancelLabel={t("goals.delete.cancel")}
        confirmLabel={t("goals.delete.confirm")}
        error={deleteError}
        message={t("goals.delete.message", { name: goalToDelete?.name ?? "" })}
        onCancel={() => {
          if (!isDeleting) {
            setGoalToDelete(null);
            setDeleteError(null);
          }
        }}
        onConfirm={handleConfirmDelete}
        pending={isDeleting}
        title={t("goals.delete.title")}
        variant="destructive"
        visible={Boolean(goalToDelete)}
      />

      <ProFeatureModal
        featureDescription={guardMeta?.featureDescription}
        featureTitle={guardMeta?.featureTitle}
        onClose={closePaywall}
        visible={paywallVisible}
      />

      {/* Goal Congratulations Modal */}
      <GoalCongratulationsModal
        onClose={handleSkipCongratulations}
        onSkip={handleSkipCongratulations}
        onStartTour={handleStartCongratulationsTour}
        visible={congratulationsVisible}
      />

      <WalkthroughIntroModal
        visible={walkthroughIntro.isIntroVisible}
        title={t("goalsWalkthrough.introTitle")}
        subtitle={t("goalsWalkthrough.introSubtitle")}
        message={t("goalsWalkthrough.introMessage")}
        icon={<Target color={theme.colors.primary} size={32} />}
        onStart={walkthroughIntro.handleStart}
        onSkip={walkthroughIntro.handleSkip}
      />

      {/* Destination Picker Modal for Multi-destination Goals */}
      {fundingDestinationGoal ? (
        <Modal
          animationType="fade"
          onRequestClose={() => setFundingDestinationGoal(null)}
          transparent
          visible={Boolean(fundingDestinationGoal)}
        >
          <Pressable
            onPress={() => setFundingDestinationGoal(null)}
            style={styles.destinationBackdrop}
          >
            <View style={styles.destinationSheet}>
              <Text style={styles.destinationTitle}>{t("goals.destination.title")}</Text>
              <Text style={styles.destinationSubtitle}>
                {t("goals.destination.subtitle", { name: fundingDestinationGoal.name })}
              </Text>
              <ScrollView style={styles.destinationList}>
                {fundingDestinationGoal.linkedAccounts.map((account) => (
                  <Pressable
                    key={`acc-${account.id}`}
                    onPress={() => {
                      setFundingDestinationGoal(null);
                      router.push(
                        `/transactions?action=new&type=income&accountId=${encodeURIComponent(account.id)}` as any,
                      );
                    }}
                    style={styles.destinationItem}
                  >
                    <Text style={styles.destinationItemTitle}>{account.name}</Text>
                    <Text style={styles.destinationItemType}>{t("goals.destination.accountType")}</Text>
                  </Pressable>
                ))}
                {fundingDestinationGoal.linkedPockets.map((pocket) => (
                  <Pressable
                    key={`pock-${pocket.id}`}
                    onPress={() => {
                      setFundingDestinationGoal(null);
                      router.push(
                        `/transactions?action=new&type=income&accountId=${encodeURIComponent(pocket.accountId)}&pocketId=${encodeURIComponent(pocket.id)}` as any,
                      );
                    }}
                    style={styles.destinationItem}
                  >
                    <Text style={styles.destinationItemTitle}>{pocket.name}</Text>
                    <Text style={styles.destinationItemType}>
                      {t("goals.destination.pocketType")} {pocket.accountName ? `• ${pocket.accountName}` : ""}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
              <AppButton
                label={t("goals.destination.cancel")}
                onPress={() => setFundingDestinationGoal(null)}
                variant="secondary"
              />
            </View>
          </Pressable>
        </Modal>
      ) : null}

      {/* Goals Walkthrough Overlay */}
      <GoalsWalkthroughOverlay
        onFabPress={() => {
          walkthrough.completeWalkthrough();
          handleOpenCreate();
        }}
        onNext={walkthrough.nextStep}
        onPrev={walkthrough.prevStep}
        onSkip={walkthrough.skipWalkthrough}
        step={walkthrough.currentStep}
        stepIndex={walkthrough.activeStepIndex}
        targetLayout={walkthrough.activeTargetLayout}
        totalSteps={walkthrough.totalSteps}
        visible={walkthrough.isWalkthroughActive}
      />
      </PageContainer>

      <AnchoredAdDock
        onVisibilityChange={setIsBottomAdVisible}
        placement="goals"
      />

      {/* Block interaction while waiting for the first-time modal */}
      {walkthroughIntro.isWaitingForIntro ? (
        <View
          pointerEvents="auto"
          style={styles.interactionBlocker}
        />
      ) : null}
    </View>
  );
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    screenWrapper: {
      flex: 1,
    },
    pageContentContainer: {
      paddingTop: theme.spacing.lg,
    },
    fabAboveAdDock: {
      bottom: 16,
    },
    interactionBlocker: {
      ...StyleSheet.absoluteFill,
      backgroundColor: "transparent",
      zIndex: 99999,
    },
    filterTabsWrapper: {
      marginBottom: theme.spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      paddingBottom: theme.spacing.sm,
    },
    filterTabsScroll: {
      flexGrow: 0,
    },
    filterTabsContent: {
      flexDirection: "row",
      gap: theme.spacing.sm,
      alignItems: "center",
    },
    filterTabsRow: {
      flexDirection: "row",
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      paddingBottom: theme.spacing.sm,
    },
    filterTab: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.borderRadius.round,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    filterTabSelected: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    filterTabText: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.medium,
    },
    filterTabTextSelected: {
      color: theme.colors.onPrimary,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    countBadge: {
      paddingHorizontal: 6,
      paddingVertical: 1,
      borderRadius: theme.borderRadius.round,
      backgroundColor: theme.colors.surfaceElevated,
    },
    countBadgeSelected: {
      backgroundColor: `${theme.colors.onPrimary}30`,
    },
    countBadgeText: {
      fontSize: 10,
      color: theme.colors.textMuted,
      fontWeight: theme.typography.fontWeight.semibold,
    },
    countBadgeTextSelected: {
      color: theme.colors.onPrimary,
    },
    goalsList: {
      gap: theme.spacing.xs,
      paddingBottom: theme.spacing.xl,
    },
    centered: {
      paddingVertical: theme.spacing.xxl,
      alignItems: "center",
      justifyContent: "center",
    },
    emptyStateContainer: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: theme.spacing.xxl,
      paddingHorizontal: theme.spacing.xl,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.large,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderStyle: "dashed",
      marginVertical: theme.spacing.lg,
    },
    emptyCtaWrap: {
      marginTop: theme.spacing.lg,
    },
    emptyIconCircle: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: `${theme.colors.primary}15`,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: theme.spacing.md,
    },
    emptyTitle: {
      color: theme.colors.textPrimary,
      fontSize: theme.typography.fontSize.lg,
      fontWeight: theme.typography.fontWeight.semibold,
      marginBottom: theme.spacing.xs,
      textAlign: "center",
    },
    emptySubtitle: {
      color: theme.colors.textSecondary,
      fontSize: theme.typography.fontSize.sm,
      textAlign: "center",
      lineHeight: 20,
      maxWidth: 420,
      marginBottom: theme.spacing.lg,
    },
    destinationBackdrop: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      justifyContent: "flex-end",
    },
    destinationSheet: {
      backgroundColor: theme.colors.surface,
      borderTopLeftRadius: theme.borderRadius.large,
      borderTopRightRadius: theme.borderRadius.large,
      padding: theme.spacing.lg,
      maxHeight: "70%",
    },
    destinationTitle: {
      fontSize: theme.typography.fontSize.lg,
      fontWeight: theme.typography.fontWeight.bold,
      color: theme.colors.textPrimary,
      marginBottom: theme.spacing.xs,
    },
    destinationSubtitle: {
      fontSize: theme.typography.fontSize.sm,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.md,
    },
    destinationList: {
      marginBottom: theme.spacing.md,
    },
    destinationItem: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.md,
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.borderRadius.medium,
      marginBottom: theme.spacing.xs,
    },
    destinationItemTitle: {
      fontSize: theme.typography.fontSize.md,
      fontWeight: theme.typography.fontWeight.medium,
      color: theme.colors.textPrimary,
      flex: 1,
    },
    destinationItemType: {
      fontSize: theme.typography.fontSize.xs,
      color: theme.colors.textMuted,
      marginLeft: theme.spacing.sm,
    },
    cachedErrorBanner: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: `${theme.colors.warning}15`,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      borderColor: `${theme.colors.warning}35`,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      marginBottom: theme.spacing.sm,
      gap: theme.spacing.sm,
    },
    cachedErrorText: {
      flex: 1,
      color: theme.colors.warning,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.medium,
    },
    cachedErrorRetryBtn: {
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 4,
      borderRadius: theme.borderRadius.small,
      backgroundColor: `${theme.colors.warning}25`,
    },
    cachedErrorRetryText: {
      color: theme.colors.warning,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.bold,
    },
    actionErrorBanner: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: `${theme.colors.danger}15`,
      borderRadius: theme.borderRadius.medium,
      borderWidth: 1,
      borderColor: `${theme.colors.danger}35`,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      marginBottom: theme.spacing.sm,
      gap: theme.spacing.sm,
    },
    actionErrorText: {
      flex: 1,
      color: theme.colors.danger,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.medium,
    },
    actionErrorDismissBtn: {
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 4,
      borderRadius: theme.borderRadius.small,
      backgroundColor: `${theme.colors.danger}25`,
    },
    actionErrorDismissText: {
      color: theme.colors.danger,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.bold,
    },
    subtleUpdatingRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 6,
      paddingHorizontal: theme.spacing.md,
      backgroundColor: `${theme.colors.primary}10`,
      borderRadius: theme.borderRadius.medium,
      marginBottom: theme.spacing.xs,
      gap: theme.spacing.sm,
    },
    subtleUpdatingText: {
      color: theme.colors.primary,
      fontSize: theme.typography.fontSize.xs,
      fontWeight: theme.typography.fontWeight.medium,
    },
  });
}
