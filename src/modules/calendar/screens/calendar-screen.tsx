import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import {
  ConfirmModal,
  PageContainer,
  PageErrorState,
  PageLoadingState,
  useHeaderWalkthroughAction,
} from "@/components";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { AnchoredAdDock } from "@/modules/ads";
import {
  TransactionDetailModal,
  TransactionFormModal,
  useTransactionPresets,
  useTransactions,
  type TransactionListItem,
} from "@/modules/transactions";
import { ProGate, useProStatus } from "@/modules/pro";
import { useLocalization } from "@/infrastructure/localization";
import { Calendar as CalendarIcon } from "lucide-react-native";
import {
  CalendarWalkthroughOverlay,
  WalkthroughIntroModal,
  useCalendarWalkthrough,
  useWalkthroughIntro,
  useWalkthroughRegistry,
  useWalkthroughTarget,
  WALKTHROUGH_SCROLL_TOP_OFFSET,
  WalkthroughRegistryProvider,
  type WalkthroughTargetId,
} from "@/modules/walkthrough";
import { CalendarBalanceSheetTab } from "../components/calendar-balance-sheet-tab";
import { CalendarGrid } from "../components/calendar-grid";
import { CalendarMonthHeader } from "../components/calendar-month-header";
import { CalendarNetTab } from "../components/calendar-net-tab";
import { CalendarSchedulesTab } from "../components/calendar-schedules-tab";
import { CalendarScopeBadge } from "../components/calendar-scope-badge";
import { CalendarSummaryRibbon } from "../components/calendar-summary-ribbon";
import {
  CalendarTabsHeader,
  type CalendarTabsHeaderHandle,
} from "../components/calendar-tabs-header";
import { CalendarTransactionsTab } from "../components/calendar-transactions-tab";
import { useCalendarData } from "../hooks/use-calendar-data";
import type { CalendarTab } from "../types/calendar.types";

export function CalendarScreen() {
  return (
    <WalkthroughRegistryProvider>
      <CalendarScreenContent />
    </WalkthroughRegistryProvider>
  );
}

function CalendarScreenContent() {
  const router = useRouter();
  const theme = useAppTheme();
  const { t } = useLocalization();
  const styles = useThemeStyles(createStyles);
  const { isPro } = useProStatus();

  const {
    activeMonth,
    selectedDay,
    activeTab,
    loading,
    error: calendarError,
    balanceSheetError,
    retryBalanceSheet,
    isTabLoading,
    gridCells,
    scopedTransactions,
    scopedSchedules,
    summaryMetrics,
    categoryBreakdown,
    balanceSheetData,
    accounts,
    categories,
    pockets,
    goToPrevMonth,
    goToNextMonth,
    goToToday,
    toggleSelectDay,
    clearDaySelection,
    setActiveTab,
    refreshAll,
    postOccurrence,
    skipOccurrence,
    schedulesPendingAction,
    schedulesError,
    clearSchedulesError,
    loading: calendarLoading,
  } = useCalendarData();

  const {
    recordTransaction,
    recordTransfer,
    editTransaction,
    editTransfer,
    deleteTx,
    pendingAction,
    error: txError,
    clearError: clearTxError,
  } = useTransactions({ skipQuery: true });

  // Transaction modals state
  const [inspectedTransaction, setInspectedTransaction] =
    useState<TransactionListItem | null>(null);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [prefilledTransaction, setPrefilledTransaction] =
    useState<TransactionListItem | null>(null);
  const [isEditingTransaction, setIsEditingTransaction] = useState(false);
  const [pendingDeleteTxId, setPendingDeleteTxId] = useState<string | null>(
    null,
  );

  const {
    presets,
    loading: presetsLoading,
    archivedLoading: archivedPresetsLoading,
    loadArchivedPresets,
    pending: presetPending,
    error: presetError,
    clearError: onClearPresetError,
    savePreset,
    deletePreset,
    archivePreset,
    restorePreset,
    permanentlyDeletePreset,
    reorderPresets,
    archivedPresets,
    sortBy: presetSortBy,
    setSortBy: onChangePresetSortBy,
  } = useTransactionPresets({ skipQuery: !formModalOpen });

  // Schedule action modals state
  const [pendingPostScheduleId, setPendingPostScheduleId] = useState<
    string | null
  >(null);
  const [pendingSkipScheduleId, setPendingSkipScheduleId] = useState<
    string | null
  >(null);

  const isScheduleActionPending = Boolean(
    pendingPostScheduleId || pendingSkipScheduleId,
  );
  const fatalCalendarError = isScheduleActionPending ? null : calendarError;

  // Walkthrough targets & coordination
  const navControlsRef = useWalkthroughTarget("calArrows");
  const transactionsTabRef = useWalkthroughTarget("calTransactionsTab");
  const schedulesTabRef = useWalkthroughTarget("calSchedulesTab");
  const netTabRef = useWalkthroughTarget("calNetTab");
  const balanceSheetTabRef = useWalkthroughTarget("calBalanceSheetTab");

  const scrollRef = useRef<ScrollView>(null);
  const scrollContentRef = useRef<View>(null);
  const tabsHeaderRef = useRef<CalendarTabsHeaderHandle>(null);
  const didAutoStartWalkthroughRef = useRef(false);
  const { measureTargetInAncestor } = useWalkthroughRegistry();

  const handlePrepareTabTarget = useCallback(
    (targetId: WalkthroughTargetId) => {
      if (targetId === "calTransactionsTab") {
        tabsHeaderRef.current?.scrollTabIntoView("transactions");
      } else if (targetId === "calSchedulesTab") {
        tabsHeaderRef.current?.scrollTabIntoView("schedules");
      } else if (targetId === "calNetTab") {
        tabsHeaderRef.current?.scrollTabIntoView("net");
      } else if (targetId === "calBalanceSheetTab") {
        tabsHeaderRef.current?.scrollTabIntoView("balance_sheet");
      }
    },
    [],
  );

  const handleScrollToTarget = useCallback(
    (targetId: WalkthroughTargetId) => {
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

  const walkthrough = useCalendarWalkthrough({
    onPrepareTabTarget: handlePrepareTabTarget,
    onTabChange: setActiveTab,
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
    promptKey: "calendarWalkthroughDismissed",
    onStart: walkthrough.startWalkthrough,
  });

  useEffect(() => {
    if (walkthroughIntro.canTrigger) {
      const timer = setTimeout(() => {
        walkthroughIntro.triggerIfFirstTime();
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [walkthroughIntro.canTrigger, walkthroughIntro.triggerIfFirstTime]);

  // Handlers for transactions
  const handleInspectTransaction = useCallback((tx: TransactionListItem) => {
    setInspectedTransaction(tx);
  }, []);

  const handleCloseInspectTransaction = useCallback(() => {
    setInspectedTransaction(null);
  }, []);

  const handleEditTransaction = useCallback((tx: TransactionListItem) => {
    setInspectedTransaction(null);
    setPrefilledTransaction(tx);
    setIsEditingTransaction(true);
    setFormModalOpen(true);
  }, []);

  const handleDeleteTransaction = useCallback((id: string) => {
    setPendingDeleteTxId(id);
  }, []);

  const handleNavigateToSchedules = useCallback(() => {
    router.navigate("/transactions/scheduled" as any);
  }, [router]);

  const handlePostOccurrence = useCallback((id: string) => {
    setPendingPostScheduleId(id);
  }, []);

  const handleSkipOccurrence = useCallback((id: string) => {
    setPendingSkipScheduleId(id);
  }, []);

  const handleConfirmDeleteTx = async () => {
    if (!pendingDeleteTxId) return;
    const success = await deleteTx(pendingDeleteTxId);
    if (success) {
      setInspectedTransaction(null);
      setPendingDeleteTxId(null);
      refreshAll();
    }
  };

  const handleConfirmPostSchedule = () => {
    if (!pendingPostScheduleId) return;
    const ok = postOccurrence(pendingPostScheduleId);
    if (ok) {
      setPendingPostScheduleId(null);
      refreshAll();
    }
  };

  const handleConfirmSkipSchedule = () => {
    if (!pendingSkipScheduleId) return;
    const ok = skipOccurrence(pendingSkipScheduleId);
    if (ok) {
      setPendingSkipScheduleId(null);
      refreshAll();
    }
  };

  const handleSelectTab = (tab: CalendarTab) => {
    setActiveTab(tab);
  };

  const reportableAccountCount = useMemo(
    () => accounts.filter((a) => !a.isArchived && !a.hideFromReports).length,
    [accounts],
  );

  const balanceSheetAccountCount =
    balanceSheetData.assets.accountTypes.length > 0 ||
    balanceSheetData.liabilities.accountTypes.length > 0
      ? balanceSheetData.assets.accountTypes.reduce(
          (sum, g) => sum + g.accounts.length,
          0,
        ) +
        balanceSheetData.liabilities.accountTypes.reduce(
          (sum, g) => sum + g.accounts.length,
          0,
        )
      : reportableAccountCount;

  const currentTabCount =
    activeTab === "transactions"
      ? scopedTransactions.length
      : activeTab === "schedules"
        ? scopedSchedules.length
        : activeTab === "balance_sheet"
          ? balanceSheetAccountCount
          : scopedTransactions.length;

  // List windowing (50 at a time) for 60-120fps smoothness without ANR
  const [visibleTxCount, setVisibleTxCount] = useState(50);
  const visibleTxCountRef = useRef(visibleTxCount);
  visibleTxCountRef.current = visibleTxCount;
  const isPaginatingScrollRef = useRef(false);
  const paginatedFromHeightRef = useRef(0);

  // Reset pagination when activeMonth or selectedDay changes
  useEffect(() => {
    setVisibleTxCount(50);
    isPaginatingScrollRef.current = false;
    paginatedFromHeightRef.current = 0;
  }, [activeMonth.year, activeMonth.month, selectedDay]);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      // Only paginate whole-month transaction list (single-day selection does not need windowing)
      if (
        activeTab !== "transactions" ||
        selectedDay !== null ||
        visibleTxCountRef.current >= scopedTransactions.length
      ) {
        return;
      }
      const { layoutMeasurement, contentOffset, contentSize } =
        event.nativeEvent;

      // Prevent momentum scroll frames from bursting multiple pages before layout expands
      if (isPaginatingScrollRef.current) {
        if (contentSize.height <= paginatedFromHeightRef.current) {
          return;
        }
        isPaginatingScrollRef.current = false;
      }

      // Ensure the content actually exceeds the viewport and user has scrolled down
      if (
        contentOffset.y > 50 &&
        contentSize.height > layoutMeasurement.height &&
        layoutMeasurement.height + contentOffset.y >= contentSize.height - 250
      ) {
        isPaginatingScrollRef.current = true;
        paginatedFromHeightRef.current = contentSize.height;
        setVisibleTxCount((prev) => {
          if (prev < scopedTransactions.length) {
            return Math.min(prev + 50, scopedTransactions.length);
          }
          return prev;
        });
      }
    },
    [activeTab, selectedDay, scopedTransactions.length],
  );

  const handleLoadMoreTransactions = useCallback(() => {
    isPaginatingScrollRef.current = false;
    paginatedFromHeightRef.current = 0;
    setVisibleTxCount((prev) =>
      Math.min(prev + 50, scopedTransactions.length),
    );
  }, [scopedTransactions.length]);

  return (
    <View style={styles.screenWrapper}>
      <PageContainer
        onScroll={handleScroll}
        scrollContentRef={scrollContentRef}
        scrollEventThrottle={32}
        scrollRef={scrollRef}
        scrollEnabled={
          walkthroughIntro.scrollEnabled && !walkthrough.isWalkthroughActive
        }
      >
      <View style={styles.content}>
        {/* 1. Month Navigation Header */}
        <CalendarMonthHeader
          activeMonth={activeMonth}
          navControlsRef={navControlsRef}
          onNextMonth={goToNextMonth}
          onPrevMonth={goToPrevMonth}
          onToday={goToToday}
        />

        {loading ? (
          <PageLoadingState message={t("calendar.loading.calendar")} variant="grid" />
        ) : fatalCalendarError ? (
          <PageErrorState message={fatalCalendarError} onRetry={refreshAll} />
        ) : (
          <>
            {/* 2. Calendar Grid */}
            <CalendarGrid
              activeTab={activeTab}
              cells={gridCells}
              onToggleDay={toggleSelectDay}
              selectedDay={selectedDay}
            />

            {/* 3. Scope Indicator / Clear Filter Badge */}
            <CalendarScopeBadge
              activeMonth={activeMonth}
              activeTab={activeTab}
              itemCount={currentTabCount}
              onClearDay={clearDaySelection}
              selectedDay={selectedDay}
            />

            {/* 4. Mini Summary Ribbon */}
            <CalendarSummaryRibbon
              activeTab={activeTab}
              isLoading={isTabLoading}
              isMonthScope={selectedDay === null}
              metrics={summaryMetrics}
            />

            {/* 5. Segmented Tabs Header */}
            <CalendarTabsHeader
              ref={tabsHeaderRef}
              activeTab={activeTab}
              balanceSheetRef={balanceSheetTabRef}
              isPro={isPro}
              netRef={netTabRef}
              onSelectTab={handleSelectTab}
              scheduleCount={scopedSchedules.length}
              schedulesRef={schedulesTabRef}
              transactionCount={scopedTransactions.length}
              transactionsRef={transactionsTabRef}
            />

            {/* 6. Active Tab Content */}
            {isTabLoading ? (
              <PageLoadingState
                message={
                  activeTab === "transactions"
                    ? t("calendar.loading.transactions")
                    : activeTab === "schedules"
                      ? t("calendar.loading.schedules")
                      : activeTab === "net"
                        ? t("calendar.loading.netEarnings")
                        : t("calendar.loading.balanceSheet")
                }
                variant={
                  activeTab === "net" || activeTab === "balance_sheet"
                    ? "cards"
                    : "list"
                }
              />
            ) : activeTab === "balance_sheet" && balanceSheetError ? (
              <PageErrorState
                message={balanceSheetError}
                onRetry={retryBalanceSheet}
              />
            ) : (
              <>
                {activeTab === "transactions" && (
                  <CalendarTransactionsTab
                    onDeleteTransaction={handleDeleteTransaction}
                    onLoadMore={handleLoadMoreTransactions}
                    onPressTransaction={handleInspectTransaction}
                    selectedDay={selectedDay}
                    totalCount={scopedTransactions.length}
                    transactions={scopedTransactions}
                    visibleCount={visibleTxCount}
                  />
                )}

                {activeTab === "schedules" && (
                  <CalendarSchedulesTab
                    accounts={accounts}
                    categories={categories}
                    onNavigateToSchedules={handleNavigateToSchedules}
                    onPostOccurrence={handlePostOccurrence}
                    onSkipOccurrence={handleSkipOccurrence}
                    schedules={scopedSchedules}
                    selectedDay={selectedDay}
                  />
                )}

                {activeTab === "net" && (
                  <ProGate
                    featureDescription="Visualize daily income vs expense variance, cash flow spikes, and net balance trajectories across your calendar with Kaizen Pro."
                    featureTitle="Net Earnings Calendar"
                    mode="blur"
                  >
                    <CalendarNetTab
                      categoryBreakdown={categoryBreakdown}
                      isMonthScope={selectedDay === null}
                      metrics={summaryMetrics}
                    />
                  </ProGate>
                )}

                {activeTab === "balance_sheet" && (
                  <ProGate
                    featureDescription="Track daily asset, liability, and equity trends directly on your calendar timeline with Kaizen Pro."
                    featureTitle="Balance Sheet Projections"
                    mode="blur"
                  >
                    <CalendarBalanceSheetTab
                      activeMonth={activeMonth}
                      balanceSheet={balanceSheetData}
                      selectedDay={selectedDay}
                    />
                  </ProGate>
                )}
              </>
            )}
          </>
        )}
      </View>

      {/* Transaction Details Modal */}
      <TransactionDetailModal
        onClose={handleCloseInspectTransaction}
        onDelete={handleDeleteTransaction}
        onEdit={handleEditTransaction}
        transaction={inspectedTransaction}
        visible={inspectedTransaction !== null}
      />

      {/* Create / Edit Transaction Modal */}
      <TransactionFormModal
        accounts={accounts}
        archivedPresets={archivedPresets}
        archivedPresetsLoading={archivedPresetsLoading}
        categories={categories}
        error={txError}
        initialTransaction={prefilledTransaction}
        isEditing={isEditingTransaction}
        onArchivePreset={archivePreset}
        onClearError={clearTxError}
        onClearPresetError={onClearPresetError}
        onLoadArchivedPresets={loadArchivedPresets}
        onClose={() => {
          setFormModalOpen(false);
          setPrefilledTransaction(null);
          setIsEditingTransaction(false);
          clearTxError();
        }}
        onDeletePreset={deletePreset}
        onPermanentlyDeletePreset={permanentlyDeletePreset}
        onReorderPresets={reorderPresets}
        onRestorePreset={restorePreset}
        onSavePreset={savePreset}
        onSaveTransaction={async (input, preset, atts) => {
          const success = await recordTransaction(input, preset, atts);
          if (success) refreshAll();
          return Boolean(success);
        }}
        onSaveTransfer={async (input, preset, atts) => {
          const success = await recordTransfer(input, preset, atts);
          if (success) refreshAll();
          return Boolean(success);
        }}
        onUpdateTransaction={async (id, input, atts) => {
          const success = await editTransaction(id, input, atts);
          if (success) refreshAll();
          return success;
        }}
        onUpdateTransfer={async (input, atts) => {
          const success = await editTransfer(input, atts);
          if (success) refreshAll();
          return success;
        }}
        pending={pendingAction}
        pockets={pockets}
        presetPending={presetPending}
        presets={presets}
        presetsLoading={presetsLoading}
        loading={calendarLoading}
        onCategoriesChanged={() => void refreshAll()}
        visible={formModalOpen}
      />

      {/* Delete Transaction Confirmation */}
      <ConfirmModal
        cancelLabel={t("common.keep")}
        confirmLabel={t("common.delete")}
        error={pendingDeleteTxId ? txError : null}
        message={t("calendar.confirm.deleteTransactionMessage")}
        onCancel={() => {
          setPendingDeleteTxId(null);
          clearTxError();
        }}
        onConfirm={handleConfirmDeleteTx}
        pending={pendingAction}
        title={t("calendar.confirm.deleteTransactionTitle")}
        variant="destructive"
        visible={pendingDeleteTxId !== null}
      />

      {/* Post Schedule Occurrence Confirmation */}
      <ConfirmModal
        cancelLabel={t("common.cancel")}
        confirmLabel={t("calendar.confirm.postNow")}
        error={pendingPostScheduleId ? schedulesError : null}
        message={t("calendar.confirm.postScheduleMessage")}
        onCancel={() => {
          setPendingPostScheduleId(null);
          clearSchedulesError();
        }}
        onConfirm={handleConfirmPostSchedule}
        pending={schedulesPendingAction}
        title={t("calendar.confirm.postScheduleTitle")}
        variant="primary"
        visible={pendingPostScheduleId !== null}
      />

      {/* Skip Schedule Occurrence Confirmation */}
      <ConfirmModal
        cancelLabel={t("common.cancel")}
        confirmLabel={t("calendar.confirm.skipOccurrence")}
        error={pendingSkipScheduleId ? schedulesError : null}
        message={t("calendar.confirm.skipScheduleMessage")}
        onCancel={() => {
          setPendingSkipScheduleId(null);
          clearSchedulesError();
        }}
        onConfirm={handleConfirmSkipSchedule}
        pending={schedulesPendingAction}
        title={t("calendar.confirm.skipScheduleTitle")}
        variant="destructive"
        visible={pendingSkipScheduleId !== null}
      />

      <WalkthroughIntroModal
        visible={walkthroughIntro.isIntroVisible}
        title={t("calendarWalkthrough.introTitle")}
        subtitle={t("calendarWalkthrough.introSubtitle")}
        message={t("calendarWalkthrough.introMessage")}
        icon={<CalendarIcon color={theme.colors.primary} size={32} />}
        onStart={walkthroughIntro.handleStart}
        onSkip={walkthroughIntro.handleSkip}
      />

      {/* Calendar Walkthrough Overlay */}
      <CalendarWalkthroughOverlay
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

      <AnchoredAdDock placement="calendar" />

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
    interactionBlocker: {
      ...StyleSheet.absoluteFill,
      backgroundColor: "transparent",
      zIndex: 99999,
    },
    content: {
      gap: theme.spacing.md,
      paddingTop: theme.spacing.sm,
      paddingBottom: 40,
    },
  });
}
