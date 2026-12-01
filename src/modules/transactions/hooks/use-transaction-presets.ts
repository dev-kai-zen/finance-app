import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { runDeferredSyncQuery } from "@/utils/run-deferred-sync-query";
import {
  listActiveTransactionPresets,
  listArchivedTransactionPresets,
} from "../repositories/transaction-presets.repository";
import { transactionPresetErrorMessage } from "../schemas/transaction-preset.schema";
import { archiveTransactionPreset } from "../services/archive-transaction-preset.service";
import { deleteTransactionPreset } from "../services/delete-transaction-preset.service";
import { permanentlyDeleteTransactionPreset } from "../services/permanently-delete-transaction-preset.service";
import { reorderTransactionPresets } from "../services/reorder-transaction-presets.service";
import { restoreTransactionPreset } from "../services/restore-transaction-preset.service";
import { saveTransactionPreset } from "../services/save-transaction-preset.service";
import type {
  PresetSortBy,
  TransactionPreset,
  TransactionPresetInput,
} from "../types/transaction-preset.types";
import {
  readPresetSortPreference,
  writePresetSortPreference,
} from "../utils/preset-sort-preference";

export type UseTransactionPresetsOptions = {
  initialSortBy?: PresetSortBy;
  skipQuery?: boolean;
  includeArchived?: boolean;
};

export function useTransactionPresets(
  initialSortByOrOptions?: PresetSortBy | UseTransactionPresetsOptions,
) {
  const options =
    typeof initialSortByOrOptions === "object"
      ? initialSortByOrOptions
      : { initialSortBy: initialSortByOrOptions };
  const skipQuery = options.skipQuery ?? false;
  const includeArchived = options.includeArchived ?? false;
  const hasExplicitInitialSort = options.initialSortBy !== undefined;

  const [sortBy, setSortByState] = useState<PresetSortBy>(
    () => options.initialSortBy ?? "sort_order",
  );
  const [presets, setPresets] = useState<TransactionPreset[]>([]);
  const [archivedPresets, setArchivedPresets] = useState<TransactionPreset[]>([]);
  const [loading, setLoading] = useState(!skipQuery);
  const [archivedLoading, setArchivedLoading] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sortByRef = useRef<PresetSortBy>(sortBy);
  sortByRef.current = sortBy;
  const hasHydratedPrefRef = useRef(hasExplicitInitialSort);
  const hasLoadedActiveRef = useRef(false);
  const hasLoadedArchivedRef = useRef(false);
  const archivedRequestedRef = useRef(includeArchived);
  const focusedRef = useRef(false);
  const activeRequestIdRef = useRef(0);
  const archivedRequestIdRef = useRef(0);
  const cancelActiveRef = useRef<(() => void) | null>(null);
  const cancelArchivedRef = useRef<(() => void) | null>(null);

  const cancelActive = useCallback(() => {
    activeRequestIdRef.current += 1;
    cancelActiveRef.current?.();
    cancelActiveRef.current = null;
  }, []);

  const cancelArchived = useCallback(() => {
    archivedRequestIdRef.current += 1;
    cancelArchivedRef.current?.();
    cancelArchivedRef.current = null;
  }, []);

  const resolveSortPreference = useCallback((): PresetSortBy => {
    if (!hasHydratedPrefRef.current) {
      hasHydratedPrefRef.current = true;
      const persisted = readPresetSortPreference();
      if (persisted !== sortByRef.current) {
        sortByRef.current = persisted;
        setSortByState(persisted);
      }
    }
    return sortByRef.current;
  }, []);

  const refresh = useCallback(() => {
    cancelActive();
    if (skipQuery) {
      setLoading(false);
      return;
    }
    const requestId = activeRequestIdRef.current;
    const shouldIncludeArchived = includeArchived || archivedRequestedRef.current;
    if (shouldIncludeArchived) {
      cancelArchived();
    }

    cancelActiveRef.current = runDeferredSyncQuery(
      {
        hasCachedResult: hasLoadedActiveRef.current,
        setLoading,
        onMarkLoaded: () => {
          hasLoadedActiveRef.current = true;
        },
      },
      () => {
        cancelActiveRef.current = null;
        if (requestId !== activeRequestIdRef.current) return;
        try {
          const activeSort = resolveSortPreference();
          setPresets(listActiveTransactionPresets({ sortBy: activeSort }));
          if (shouldIncludeArchived) {
            setArchivedPresets(
              listArchivedTransactionPresets({ sortBy: activeSort }),
            );
            hasLoadedArchivedRef.current = true;
            setArchivedLoading(false);
          }
          setError(null);
        } catch (cause) {
          setError(transactionPresetErrorMessage(cause));
        }
      },
    );
  }, [
    cancelActive,
    cancelArchived,
    includeArchived,
    resolveSortPreference,
    skipQuery,
  ]);

  const loadArchivedPresets = useCallback(() => {
    archivedRequestedRef.current = true;
    cancelArchived();
    if (skipQuery) {
      setArchivedLoading(false);
      return;
    }
    const requestId = archivedRequestIdRef.current;
    cancelArchivedRef.current = runDeferredSyncQuery(
      {
        hasCachedResult: hasLoadedArchivedRef.current,
        setLoading: setArchivedLoading,
        onMarkLoaded: () => {
          hasLoadedArchivedRef.current = true;
        },
      },
      () => {
        cancelArchivedRef.current = null;
        if (requestId !== archivedRequestIdRef.current) return;
        try {
          const activeSort = resolveSortPreference();
          setArchivedPresets(
            listArchivedTransactionPresets({ sortBy: activeSort }),
          );
          setError(null);
        } catch (cause) {
          setError(transactionPresetErrorMessage(cause));
        }
      },
    );
  }, [cancelArchived, resolveSortPreference, skipQuery]);

  useFocusEffect(
    useCallback(() => {
      focusedRef.current = true;
      if (skipQuery) {
        cancelActive();
        cancelArchived();
        archivedRequestedRef.current = includeArchived;
        setLoading(false);
        setArchivedLoading(false);
      } else {
        if (includeArchived) {
          archivedRequestedRef.current = true;
        }
        refresh();
      }
      return () => {
        focusedRef.current = false;
        cancelActive();
        cancelArchived();
      };
    }, [cancelActive, cancelArchived, includeArchived, refresh, skipQuery]),
  );

  const setSortBy = useCallback(
    (newSort: PresetSortBy) => {
      hasHydratedPrefRef.current = true;
      sortByRef.current = newSort;
      setSortByState(newSort);
      writePresetSortPreference(newSort);
      if (!skipQuery && focusedRef.current) {
        refresh();
      }
    },
    [refresh, skipQuery],
  );

  const save = useCallback(
    async (input: TransactionPresetInput, id?: string): Promise<boolean> => {
      try {
        setPending(true);
        setError(null);
        saveTransactionPreset(input, id);
        refresh();
        return true;
      } catch (cause) {
        setError(transactionPresetErrorMessage(cause));
        return false;
      } finally {
        setPending(false);
      }
    },
    [refresh],
  );

  const archive = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        setPending(true);
        setError(null);
        archiveTransactionPreset(id);
        archivedRequestedRef.current = true;
        refresh();
        return true;
      } catch (cause) {
        setError(transactionPresetErrorMessage(cause));
        return false;
      } finally {
        setPending(false);
      }
    },
    [refresh],
  );

  const remove = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        setPending(true);
        setError(null);
        deleteTransactionPreset(id);
        refresh();
        return true;
      } catch (cause) {
        setError(transactionPresetErrorMessage(cause));
        return false;
      } finally {
        setPending(false);
      }
    },
    [refresh],
  );

  const restore = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        setPending(true);
        setError(null);
        restoreTransactionPreset(id);
        archivedRequestedRef.current = true;
        refresh();
        return true;
      } catch (cause) {
        setError(transactionPresetErrorMessage(cause));
        return false;
      } finally {
        setPending(false);
      }
    },
    [refresh],
  );

  const permanentlyDelete = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        setPending(true);
        setError(null);
        permanentlyDeleteTransactionPreset(id);
        archivedRequestedRef.current = true;
        refresh();
        return true;
      } catch (cause) {
        setError(transactionPresetErrorMessage(cause));
        return false;
      } finally {
        setPending(false);
      }
    },
    [refresh],
  );

  const reorder = useCallback(
    async (orderedIds: string[]): Promise<boolean> => {
      try {
        setPending(true);
        setError(null);
        reorderTransactionPresets(orderedIds);
        refresh();
        return true;
      } catch (cause) {
        setError(transactionPresetErrorMessage(cause));
        return false;
      } finally {
        setPending(false);
      }
    },
    [refresh],
  );

  const clearError = useCallback(() => setError(null), []);

  return {
    presets,
    archivedPresets,
    sortBy,
    setSortBy,
    loading,
    archivedLoading,
    pending,
    error,
    refresh,
    loadArchivedPresets,
    savePreset: save,
    archivePreset: archive,
    deletePreset: remove,
    restorePreset: restore,
    permanentlyDeletePreset: permanentlyDelete,
    reorderPresets: reorder,
    clearError,
  };
}
