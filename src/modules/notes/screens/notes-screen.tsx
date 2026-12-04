import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  useWindowDimensions,
  View,
  type ListRenderItemInfo,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";

import { ConfirmModal, useHeaderWalkthroughAction } from "@/components";
import { FloatingActionButton } from "@/components/floating-action-button";
import {
  PageContainer,
  PageEmptyState,
  PageErrorState,
  PageLoadingState,
} from "@/components/page-container";
import { isTabletOrDesktop } from "@/constants/layout";
import type { AppTheme } from "@/constants/theme";
import { useAppTheme, useThemeStyles } from "@/hooks/use-app-theme";
import { AnchoredAdDock } from "@/modules/ads";
import { PRO_LIMITS, ProFeatureModal, useProGuard } from "@/modules/pro";
import { useLocalization } from "@/infrastructure/localization";
import { StickyNote } from "lucide-react-native";
import {
  NotesWalkthroughOverlay,
  WalkthroughIntroModal,
  useNotesWalkthrough,
  useWalkthroughIntro,
  useWalkthroughRegistry,
  useWalkthroughTarget,
  WalkthroughRegistryProvider,
  WALKTHROUGH_SCROLL_TOP_OFFSET,
  type WalkthroughTargetId,
} from "@/modules/walkthrough";
import { NoteCardTile } from "../components/note-card-tile";
import { NoteEditorModal } from "../components/note-editor-modal";
import { NoteSortFilterBar } from "../components/note-sort-filter-bar";
import { NoteTableRow } from "../components/note-table-row";
import { useNotes } from "../hooks/use-notes";
import type { Note, NoteAttachmentDraft } from "../types/note.types";

export function NotesScreen(props?: {
  initialAction?: "new";
  initialNoteId?: string;
}) {
  return (
    <WalkthroughRegistryProvider>
      <NotesScreenContent {...props} />
    </WalkthroughRegistryProvider>
  );
}

function NotesScreenContent({
  initialNoteId,
  initialAction,
}: {
  initialAction?: "new";
  initialNoteId?: string;
}) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isDesktop = isTabletOrDesktop(width);
  const theme = useAppTheme();
  const { t } = useLocalization();
  const styles = useThemeStyles(createStyles);

  const {
    notes,
    hasAnyNotes,
    totalNotesCount,
    loading,
    search,
    setSearch,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    createNote,
    updateNote,
    deleteNote,
    error: loadError,
    refresh,
    cancelRefresh,
    clearError,
    resolveNoteById,
    hasMore,
    loadMore,
    loadingMore,
  } = useNotes({ autoRefresh: false });
  const { guardAction, paywallVisible, closePaywall, guardMeta } =
    useProGuard();

  const [editorVisible, setEditorVisible] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteModalError, setDeleteModalError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const handledActionRef = useRef<string | null>(null);
  const handledNoteIdRef = useRef<string | null>(null);

  // Walkthrough targets & coordination
  const emptyCreateRef = useWalkthroughTarget("notesEmptyCreateButton");
  const searchRef = useWalkthroughTarget("notesSearch");
  const viewModeRef = useWalkthroughTarget("notesViewMode");
  const sortFilterRef = useWalkthroughTarget("notesSortFilter");
  const hasNoteInList = notes.length > 0;
  const firstNoteRef = useWalkthroughTarget(
    hasNoteInList ? "notesFirstItem" : null,
  );
  const fabRef = useWalkthroughTarget(totalNotesCount > 0 ? "notesFab" : null);

  const scrollRef = useRef<FlatList<Note>>(null);
  const scrollContentRef = useRef<View>(null);
  const didAutoStartWalkthroughRef = useRef(false);
  const { measureTargetInAncestor } = useWalkthroughRegistry();

  const handleScrollToTarget = useCallback(
    (targetId: WalkthroughTargetId) => {
      if (targetId === "notesFab") {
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

        scrollRef.current?.scrollToOffset({
          offset: Math.max(0, layout.y - WALKTHROUGH_SCROLL_TOP_OFFSET),
          animated: true,
        });
      })();
    },
    [measureTargetInAncestor],
  );

  const [isPullRefreshing, setIsPullRefreshing] = useState(false);
  const handlePullRefresh = useCallback(() => {
    setIsPullRefreshing(true);
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (isPullRefreshing && !loading) {
      setIsPullRefreshing(false);
    }
  }, [isPullRefreshing, loading]);

  const walkthrough = useNotesWalkthrough({
    hasAnyNotes,
    hasNoteInList,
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
    promptKey: "notesWalkthroughDismissed",
    onStart: walkthrough.startWalkthrough,
  });

  useEffect(() => {
    if (!loading && walkthroughIntro.canTrigger) {
      const timer = setTimeout(() => {
        walkthroughIntro.triggerIfFirstTime();
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [
    loading,
    walkthroughIntro.canTrigger,
    walkthroughIntro.triggerIfFirstTime,
  ]);

  useFocusEffect(
    useCallback(() => {
      refresh();
      return cancelRefresh;
    }, [cancelRefresh, refresh]),
  );

  const handleOpenNewNote = useCallback(() => {
    if (totalNotesCount >= PRO_LIMITS.FREE_MAX_NOTES) {
      guardAction(
        () => {
          setSelectedNote(null);
          setEditorVisible(true);
        },
        {
          featureTitle: t("pro.limits.notesTitle"),
          featureDescription: t("pro.limits.notesDesc", {
            count: PRO_LIMITS.FREE_MAX_NOTES,
          }),
        },
      );
      return;
    }
    setSelectedNote(null);
    setEditorVisible(true);
  }, [guardAction, totalNotesCount, t]);

  useEffect(() => {
    if (!loading && initialAction === "new") {
      if (handledActionRef.current !== "new") {
        handledActionRef.current = "new";
        handleOpenNewNote();
        router.setParams({ action: undefined });
      }
    } else if (!initialAction) {
      handledActionRef.current = null;
    }
  }, [handleOpenNewNote, initialAction, loading, router]);

  useEffect(() => {
    if (!initialNoteId) {
      handledNoteIdRef.current = null;
      return;
    }
    if (loading || handledNoteIdRef.current === initialNoteId) {
      return;
    }

    const openResolvedNote = (note: Note) => {
      handledNoteIdRef.current = initialNoteId;
      setSelectedNote(note);
      setEditorVisible(true);
      router.setParams({ noteId: undefined });
    };

    const found = notes.find((n) => n.id === initialNoteId);
    if (found) {
      openResolvedNote(found);
      return;
    }

    const cancel = resolveNoteById(initialNoteId, (note) => {
      if (handledNoteIdRef.current === initialNoteId) {
        return;
      }
      handledNoteIdRef.current = initialNoteId;
      router.setParams({ noteId: undefined });
      if (note) {
        setSelectedNote(note);
        setEditorVisible(true);
      }
    });
    return cancel;
  }, [initialNoteId, loading, notes, resolveNoteById, router]);

  const handleSelectNote = useCallback(
    (note: Note) => {
      resolveNoteById(note.id, (full) => {
        if (full) {
          setSelectedNote(full);
          setEditorVisible(true);
        }
      });
    },
    [resolveNoteById],
  );

  const renderNoteItem = useCallback(
    ({ item, index }: ListRenderItemInfo<Note>) => {
      if (viewMode === "tiles") {
        return (
          <View style={styles.tileCol}>
            <NoteCardTile
              note={item}
              onPress={handleSelectNote}
              tileRef={index === 0 ? firstNoteRef : undefined}
            />
          </View>
        );
      }
      return (
        <NoteTableRow
          note={item}
          onDelete={handleConfirmDeleteFromRow}
          onPress={handleSelectNote}
          rowRef={index === 0 ? firstNoteRef : undefined}
        />
      );
    },
    [firstNoteRef, handleSelectNote, viewMode, styles.tileCol],
  );

  const noteListKeyExtractor = useCallback((item: Note) => item.id, []);

  const handleConfirmDeleteFromRow = (note: Note) => {
    setDeleteModalError(null);
    setNoteToDelete(note);
  };

  const handleExecuteDelete = async () => {
    if (!noteToDelete || deletePending) return;
    const id = noteToDelete.id;
    setDeletePending(true);
    setDeleteModalError(null);
    try {
      await deleteNote(id);
      setNoteToDelete(null);
    } catch {
      setDeleteModalError(t("notesScreen.deleteFailed"));
    } finally {
      setDeletePending(false);
    }
  };

  const handleRetryLoad = useCallback(() => {
    clearError();
    refresh();
  }, [clearError, refresh]);

  const handleSaveNote = async (payload: {
    title: string;
    content: string;
    color: string | null;
    isPinned: boolean;
    drafts: NoteAttachmentDraft[];
    removedAttachmentIds: string[];
  }) => {
    try {
      setSaving(true);
      if (selectedNote) {
        await updateNote({
          id: selectedNote.id,
          title: payload.title,
          content: payload.content,
          color: payload.color,
          isPinned: payload.isPinned,
          addedAttachments: payload.drafts,
          removedAttachmentIds: payload.removedAttachmentIds,
        });
      } else {
        await createNote({
          title: payload.title,
          content: payload.content,
          color: payload.color,
          isPinned: payload.isPinned,
          attachments: payload.drafts,
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteNote = async (id: string) => {
    await deleteNote(id);
  };

  const isSearchActive = search.trim().length > 0;
  const hasNoNotes = notes.length === 0;
  const showNotesList = !loading && !loadError && notes.length > 0;
  const [isBottomAdVisible, setIsBottomAdVisible] = useState(false);

  const contentSpacing = useThemeStyles(createContentSpacing);
  const listRefreshControl = useMemo(
    () => (
      <RefreshControl
        colors={[theme.colors.primary]}
        onRefresh={handlePullRefresh}
        refreshing={isPullRefreshing}
        tintColor={theme.colors.primary}
      />
    ),
    [
      handlePullRefresh,
      isPullRefreshing,
      theme.colors.primary,
    ],
  );

  return (
    <View style={styles.screenWrapper}>
      <PageContainer
        scrollable={!showNotesList}
        scrollContentRef={scrollContentRef}
        refreshing={!showNotesList ? isPullRefreshing : undefined}
        onRefresh={!showNotesList ? handlePullRefresh : undefined}
        contentContainerStyle={contentSpacing}
        scrollEnabled={
          walkthroughIntro.scrollEnabled && !walkthrough.isWalkthroughActive
        }
        floatingAction={
          totalNotesCount > 0 ? (
            <FloatingActionButton
              accessibilityLabel={t("notesScreen.fabAddA11y")}
              fabRef={fabRef}
              onPress={handleOpenNewNote}
              style={isBottomAdVisible ? styles.fabAboveAdDock : undefined}
            />
          ) : undefined
        }
      >
        <View style={styles.container}>
          {/* Keep search controls mounted while results load. */}
          {(totalNotesCount > 0 || isSearchActive) && (
            <NoteSortFilterBar
              onSearchChange={setSearch}
              onSortByChange={setSortBy}
              onViewModeChange={setViewMode}
              search={search}
              searchRef={searchRef}
              sortBy={sortBy}
              sortFilterRef={sortFilterRef}
              viewMode={viewMode}
              viewModeRef={viewModeRef}
            />
          )}
          {loading ? (
            <PageLoadingState
              message={t("notesScreen.loading")}
              variant="cards"
            />
          ) : loadError ? (
            <PageErrorState
              message={loadError ?? t("notesScreen.loadFailed")}
              onRetry={handleRetryLoad}
            />
          ) : hasNoNotes && !isSearchActive ? (
            /* Empty state when user hasn't created any notes yet */
            <PageEmptyState
              actionLabel={t("notesScreen.emptyAction")}
              actionRef={emptyCreateRef}
              description={t("notesScreen.emptyDescription")}
              onAction={handleOpenNewNote}
              title={t("notesScreen.emptyTitle")}
            />
          ) : hasNoNotes && isSearchActive ? (
            <PageEmptyState
              actionLabel={t("notesScreen.noMatchClear")}
              description={t("notesScreen.noMatchDescription", { query: search })}
              onAction={() => setSearch("")}
              title={t("notesScreen.noMatchTitle")}
            />
          ) : (
            <FlatList
              ref={scrollRef}
              columnWrapperStyle={
                viewMode === "tiles" ? styles.tilesRow : undefined
              }
              contentContainerStyle={styles.listContent}
              data={notes}
              initialNumToRender={12}
              key={viewMode}
              keyExtractor={noteListKeyExtractor}
              ListFooterComponent={
                loadingMore ? (
                  <ActivityIndicator
                    color={theme.colors.primary}
                    style={styles.listFooterSpinner}
                  />
                ) : null
              }
              maxToRenderPerBatch={8}
              numColumns={viewMode === "tiles" ? 2 : 1}
              onEndReached={hasMore ? loadMore : undefined}
              onEndReachedThreshold={0.35}
              refreshControl={listRefreshControl}
              renderItem={renderNoteItem}
              scrollEnabled={
                walkthroughIntro.scrollEnabled && !walkthrough.isWalkthroughActive
              }
              windowSize={7}
            />
          )}
        </View>
      </PageContainer>

      <AnchoredAdDock
        onVisibilityChange={setIsBottomAdVisible}
        placement="notes"
      />

      {editorVisible ? (
        <NoteEditorModal
          note={selectedNote}
          onClose={() => setEditorVisible(false)}
          onDelete={handleDeleteNote}
          onSave={handleSaveNote}
          saving={saving}
          visible={editorVisible}
        />
      ) : null}

      {Boolean(noteToDelete) ? (
        <ConfirmModal
          cancelLabel={t("common.cancel")}
          confirmLabel={t("common.delete")}
          message={t("notesScreen.deleteMessage", {
            title:
              noteToDelete?.title ?? t("notesScreen.deleteFallbackTitle"),
          })}
          error={deleteModalError}
          onCancel={() => {
            if (deletePending) return;
            setNoteToDelete(null);
            setDeleteModalError(null);
          }}
          onConfirm={handleExecuteDelete}
          pending={deletePending}
          title={t("notesScreen.deleteTitle")}
          variant="destructive"
          visible={Boolean(noteToDelete)}
        />
      ) : null}

      {paywallVisible ? (
        <ProFeatureModal
          featureDescription={guardMeta?.featureDescription}
          featureTitle={guardMeta?.featureTitle}
          onClose={closePaywall}
          visible={paywallVisible}
        />
      ) : null}

      {walkthroughIntro.isIntroVisible ? (
        <WalkthroughIntroModal
          visible={walkthroughIntro.isIntroVisible}
          title={t("notesWalkthrough.introTitle")}
          subtitle={t("notesWalkthrough.introSubtitle")}
          message={t("notesWalkthrough.introMessage")}
          icon={<StickyNote color={theme.colors.primary} size={32} />}
          onStart={walkthroughIntro.handleStart}
          onSkip={walkthroughIntro.handleSkip}
        />
      ) : null}

      {/* Notes Walkthrough Overlay */}
      {walkthrough.isWalkthroughActive ? (
        <NotesWalkthroughOverlay
          onEmptyCreatePress={() => {
            walkthrough.completeWalkthrough();
            handleOpenNewNote();
          }}
          onFabPress={() => {
            walkthrough.completeWalkthrough();
            handleOpenNewNote();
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
      ) : null}

      {/* Block interaction while waiting for the first-time modal */}
      {walkthroughIntro.isWaitingForIntro ? (
        <View pointerEvents="auto" style={styles.interactionBlocker} />
      ) : null}
    </View>
  );
}

function createContentSpacing(theme: AppTheme) {
  return { paddingTop: theme.spacing.lg };
}

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    screenWrapper: {
      flex: 1,
    },
    fabAboveAdDock: {
      bottom: 16,
    },
    interactionBlocker: {
      ...StyleSheet.absoluteFill,
      backgroundColor: "transparent",
      zIndex: 99999,
    },
    container: {
      width: "100%",
    },
    centered: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: theme.spacing.xxl,
      width: "100%",
    },
    tilesRow: {
      gap: theme.spacing.sm,
      justifyContent: "space-between",
    },
    tileCol: {
      flex: 1,
      maxWidth: "48.5%",
    },
    listContent: {
      gap: theme.spacing.sm,
      paddingBottom: theme.spacing.sm,
      width: "100%",
    },
    listFooterSpinner: {
      marginVertical: theme.spacing.md,
    },
  });
}
