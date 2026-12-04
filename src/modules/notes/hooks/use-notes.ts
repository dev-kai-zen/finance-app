import { useCallback, useEffect, useRef, useState } from "react";
import { useLocalization } from "@/infrastructure/localization";
import { runDeferredSyncQuery } from "@/utils/run-deferred-sync-query";

import {
  DEFAULT_NOTE_SORT_OPTION,
  DEFAULT_NOTE_VIEW_MODE,
  NOTES_LIST_PAGE_SIZE,
} from "../constants/notes.constants";
import {
  countNotes,
  findNoteById,
  listNotesPage,
} from "../repositories/notes.repository";
import { createNote as createNoteService } from "../services/create-note.service";
import { updateNote as updateNoteService } from "../services/update-note.service";
import { deleteNote as deleteNoteService } from "../services/delete-note.service";
import type {
  CreateNoteInput,
  Note,
  NotePageCursor,
  NoteSortOption,
  NoteViewMode,
  UpdateNoteInput,
} from "../types/note.types";

export function useNotes(options?: {
  autoRefresh?: boolean;
  skipQuery?: boolean;
  pageSize?: number;
}) {
  const autoRefresh = options?.autoRefresh ?? true;
  const skipQuery = options?.skipQuery ?? false;
  const pageSize = options?.pageSize ?? NOTES_LIST_PAGE_SIZE;
  const { t } = useLocalization();

  const [notes, setNotes] = useState<Note[]>([]);
  const [totalNotesCount, setTotalNotesCount] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(!skipQuery);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<NoteSortOption>(DEFAULT_NOTE_SORT_OPTION);
  const [viewMode, setViewMode] = useState<NoteViewMode>(DEFAULT_NOTE_VIEW_MODE);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [resolvedQuery, setResolvedQuery] = useState(() => ({
    search: "", sortBy: DEFAULT_NOTE_SORT_OPTION,
  }));

  const cancelPendingRef = useRef<(() => void) | null>(null);
  const cancelLoadMoreRef = useRef<(() => void) | null>(null);
  const nextCursorRef = useRef<NotePageCursor | null>(null);
  const hasMoreRef = useRef(false);
  const loadingMoreRef = useRef(false);
  const hasLoadedOnceRef = useRef(false);
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (!search.trim()) {
      setDebouncedSearch("");
      return;
    }
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 150);
    return () => clearTimeout(timer);
  }, [search]);

  const cancelRefresh = useCallback(() => {
    cancelPendingRef.current?.();
    cancelPendingRef.current = null;
    cancelLoadMoreRef.current?.();
    cancelLoadMoreRef.current = null;
    loadingMoreRef.current = false;
    setLoadingMore(false);
  }, []);

  const applyPageResult = useCallback(
    (page: ReturnType<typeof listNotesPage>, mode: "replace" | "append") => {
      nextCursorRef.current = page.nextCursor;
      hasMoreRef.current = page.hasMore;
      setHasMore(page.hasMore);
      setNotes((current) =>
        mode === "append" ? [...current, ...page.items] : page.items,
      );
      setTotalNotesCount(countNotes());
    },
    [],
  );

  const refresh = useCallback(() => {
    cancelRefresh();
    if (skipQuery) return;

    const requestId = ++requestIdRef.current;
    const trimmedSearch = debouncedSearch.trim();

    cancelPendingRef.current = runDeferredSyncQuery(
      {
        hasCachedResult: hasLoadedOnceRef.current,
        setLoading,
        onMarkLoaded: () => {
          hasLoadedOnceRef.current = true;
        },
      },
      () => {
        cancelPendingRef.current = null;
        if (requestId !== requestIdRef.current) return;
        try {
          setError(null);
          const page = listNotesPage({
            search: trimmedSearch || undefined,
            sortBy,
            limit: pageSize,
            cursor: null,
            includeTotalCount: true,
          });
          applyPageResult(page, "replace");
        } catch (err) {
          setNotes([]);
          setHasMore(false);
          hasMoreRef.current = false;
          nextCursorRef.current = null;
          setError(
            err instanceof Error && err.message
              ? err.message
              : t("notesScreen.loadFailed"),
          );
        } finally {
          setResolvedQuery({ search: trimmedSearch, sortBy });
        }
      },
    );
  }, [applyPageResult, cancelRefresh, debouncedSearch, pageSize, skipQuery, sortBy, t]);

  const loadMore = useCallback(() => {
    if (
      skipQuery ||
      !hasMoreRef.current ||
      loadingMoreRef.current ||
      !nextCursorRef.current
    ) {
      return;
    }

    const requestId = requestIdRef.current;
    const trimmedSearch = debouncedSearch.trim();
    const cursor = nextCursorRef.current;
    loadingMoreRef.current = true;
    setLoadingMore(true);

    cancelLoadMoreRef.current = runDeferredSyncQuery(
      { hasCachedResult: true, setLoading: () => {} },
      () => {
        cancelLoadMoreRef.current = null;
        if (requestId !== requestIdRef.current) return;
        try {
          const page = listNotesPage({
            search: trimmedSearch || undefined,
            sortBy,
            limit: pageSize,
            cursor,
            includeTotalCount: false,
          });
          applyPageResult(page, "append");
        } catch (err) {
          setError(
            err instanceof Error && err.message
              ? err.message
              : t("notesScreen.loadFailed"),
          );
        } finally {
          loadingMoreRef.current = false;
          setLoadingMore(false);
        }
      },
    );
  }, [applyPageResult, debouncedSearch, pageSize, skipQuery, sortBy, t]);

  useEffect(() => {
    if (autoRefresh && !skipQuery) refresh();
    return cancelRefresh;
  }, [autoRefresh, cancelRefresh, refresh, skipQuery]);

  const createNote = useCallback(
    async (input: CreateNoteInput): Promise<Note> => {
      try {
        const created = await createNoteService(input);
        refresh();
        return created;
      } catch (err) {
        const msg =
          err instanceof Error && err.message
            ? err.message
            : t("notesEditor.saveFailed");
        setError(msg);
        throw err;
      }
    },
    [refresh, t],
  );

  const updateNote = useCallback(
    async (input: UpdateNoteInput): Promise<Note> => {
      try {
        const updated = await updateNoteService(input);
        refresh();
        return updated;
      } catch (err) {
        const msg =
          err instanceof Error && err.message
            ? err.message
            : t("notesEditor.saveFailed");
        setError(msg);
        throw err;
      }
    },
    [refresh, t],
  );

  const deleteNote = useCallback(
    async (id: string): Promise<void> => {
      try {
        await deleteNoteService(id);
        refresh();
      } catch (err) {
        const msg =
          err instanceof Error && err.message
            ? err.message
            : t("notesScreen.deleteFailed");
        setError(msg);
        throw err;
      }
    },
    [refresh, t],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const resolveNoteById = useCallback(
    (id: string, onResolved: (note: Note | null) => void) => {
      return runDeferredSyncQuery(
        { hasCachedResult: true, setLoading: () => {} },
        () => {
          try {
            onResolved(findNoteById(id));
          } catch {
            onResolved(null);
          }
        },
      );
    },
    [],
  );

  return {
    notes,
    totalNotesCount,
    hasAnyNotes: totalNotesCount > 0,
    hasMore,
    loadingMore,
    loading: !skipQuery && (loading || search.trim() !== resolvedQuery.search || sortBy !== resolvedQuery.sortBy),
    error,
    search,
    setSearch,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    createNote,
    updateNote,
    deleteNote,
    refresh,
    loadMore,
    cancelRefresh,
    clearError,
    resolveNoteById,
  };
}