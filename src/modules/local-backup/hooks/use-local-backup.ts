import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";

import { subscribeToDatabaseReplacement } from "@/infrastructure/database";
import {
  getAutomaticBackupConfig,
} from "@/modules/local-backup/repositories/local-backup-settings.repository";
import { listLocalBackupFiles } from "@/modules/local-backup/repositories/local-backup-files.repository";
import { configureAutomaticLocalBackup } from "@/modules/local-backup/services/configure-automatic-local-backup.service";
import { createLocalBackup } from "@/modules/local-backup/services/create-local-backup.service";
import { deleteLocalBackup } from "@/modules/local-backup/services/delete-local-backup.service";
import {
  clearAutomaticBackupStatus,
  getAutomaticBackupStatus,
  subscribeToAutomaticBackupStatus,
  subscribeToLocalBackupChanges,
  type AutomaticBackupStatus,
} from "@/modules/local-backup/services/local-backup-events";
import { pickLocalBackupForRestore } from "@/modules/local-backup/services/pick-local-backup.service";
import {
  consumeLocalRestoreNotice,
  restoreLocalBackup,
} from "@/modules/local-backup/services/restore-local-backup.service";
import { shareLocalBackup } from "@/modules/local-backup/services/share-local-backup.service";
import {
  isRecoverableAttachmentBackupError,
  type BackupAttachmentFailureCode,
} from "@/modules/local-backup/utils/portable-backup";
import type {
  AutomaticBackupConfig,
  BackupNotice,
  LocalBackupFile,
  LocalBackupOperation,
  LocalRestoreCandidate,
} from "@/modules/local-backup/types/backup.types";
import { scheduleAfterPaint } from "@/utils/schedule-after-paint";

let hookInstanceCounter = 0;

export interface LocalBackupRecordsOnlyPrompt {
  action: "create" | "restore";
  reason: BackupAttachmentFailureCode;
  passphrase: string | null;
  candidate?: LocalRestoreCandidate;
}

export interface AutomaticConfigUpdateResult {
  ok: boolean;
  config: AutomaticBackupConfig;
  error?: string;
}

type LocalBackupMutationOperation = Exclude<
  LocalBackupOperation,
  "idle" | "loading"
>;

export function useLocalBackup() {
  const sourceIdRef = useRef<string | null>(null);
  if (sourceIdRef.current === null) {
    sourceIdRef.current = `local-backup-hook-${++hookInstanceCounter}`;
  }
  const [backups, setBackups] = useState<LocalBackupFile[]>([]);
  const [listError, setListError] = useState<string | null>(null);
  const [config, setConfig] = useState<AutomaticBackupConfig>(() =>
    getAutomaticBackupConfig(),
  );
  const [automaticStatus, setAutomaticStatus] = useState<AutomaticBackupStatus>(
    () => getAutomaticBackupStatus(),
  );
  const configRef = useRef<AutomaticBackupConfig>(config);
  const mountedRef = useRef(true);
  const isFocusedRef = useRef(false);
  const dirtyWhileBlurredRef = useRef(false);
  const pendingRefreshCancelRef = useRef<(() => void) | null>(null);
  const scheduleBackupRunIdRef = useRef(0);
  const activeMutationTokenRef = useRef<number | null>(null);
  const nextMutationTokenRef = useRef(0);
  const refreshRequestIdRef = useRef(0);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [mutationOperation, setMutationOperation] =
    useState<LocalBackupMutationOperation | null>(null);
  const operation: LocalBackupOperation =
    mutationOperation ?? (isLoadingList ? "loading" : "idle");
  const [notice, setNotice] = useState<BackupNotice | null>(() =>
    consumeLocalRestoreNotice(),
  );
  const [recordsOnlyPrompt, setRecordsOnlyPrompt] =
    useState<LocalBackupRecordsOnlyPrompt | null>(null);

  const cancelPendingScheduledRefresh = useCallback(() => {
    if (pendingRefreshCancelRef.current) {
      pendingRefreshCancelRef.current();
      pendingRefreshCancelRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      isFocusedRef.current = false;
      cancelPendingScheduledRefresh();
      refreshRequestIdRef.current += 1;
      activeMutationTokenRef.current = null;
    };
  }, [cancelPendingScheduledRefresh]);

  const beginMutation = useCallback(
    (nextOperation: LocalBackupMutationOperation): number | null => {
      if (activeMutationTokenRef.current !== null) return null;
      const token = ++nextMutationTokenRef.current;
      activeMutationTokenRef.current = token;
      setMutationOperation(nextOperation);
      return token;
    },
    [],
  );

  const endMutation = useCallback((token: number): void => {
    if (activeMutationTokenRef.current !== token) return;
    activeMutationTokenRef.current = null;
    if (mountedRef.current) {
      setMutationOperation(null);
    }
  }, []);

  const refresh = useCallback(async (): Promise<boolean> => {
    cancelPendingScheduledRefresh();
    const requestId = ++refreshRequestIdRef.current;
    setIsLoadingList(true);
    try {
      const listed = await listLocalBackupFiles();
      if (!mountedRef.current || requestId !== refreshRequestIdRef.current) {
        return false;
      }
      setBackups(listed);
      setListError(null);
      const nextConfig = getAutomaticBackupConfig();
      configRef.current = nextConfig;
      setConfig(nextConfig);
      return true;
    } catch (error) {
      if (!mountedRef.current || requestId !== refreshRequestIdRef.current) {
        return false;
      }
      setListError(getErrorMessage(error));
      return false;
    } finally {
      if (mountedRef.current && requestId === refreshRequestIdRef.current) {
        setIsLoadingList(false);
      }
    }
  }, [cancelPendingScheduledRefresh]);

  const scheduleCoalescedRefresh = useCallback(() => {
    cancelPendingScheduledRefresh();
    pendingRefreshCancelRef.current = scheduleAfterPaint(() => {
      pendingRefreshCancelRef.current = null;
      if (!mountedRef.current || !isFocusedRef.current) {
        return;
      }
      void refresh();
    });
  }, [cancelPendingScheduledRefresh, refresh]);

  useFocusEffect(
    useCallback(() => {
      isFocusedRef.current = true;
      dirtyWhileBlurredRef.current = false;
      setAutomaticStatus(getAutomaticBackupStatus());
      scheduleCoalescedRefresh();

      return () => {
        isFocusedRef.current = false;
        cancelPendingScheduledRefresh();
        refreshRequestIdRef.current += 1;
        if (mountedRef.current) {
          setIsLoadingList(false);
        }
      };
    }, [cancelPendingScheduledRefresh, scheduleCoalescedRefresh]),
  );

  useEffect(() => {
    const unsubscribeStatus = subscribeToAutomaticBackupStatus((nextStatus) => {
      if (mountedRef.current) {
        setAutomaticStatus(nextStatus);
      }
    });
    const unsubscribeChanges = subscribeToLocalBackupChanges((event) => {
      if (!mountedRef.current) return;
      if (event.sourceId && event.sourceId === sourceIdRef.current) {
        return;
      }
      if (isFocusedRef.current) {
        scheduleCoalescedRefresh();
      } else {
        dirtyWhileBlurredRef.current = true;
      }
    });
    const unsubscribeReplacement = subscribeToDatabaseReplacement(() => {
      if (!mountedRef.current) return;
      clearAutomaticBackupStatus();
      setAutomaticStatus(getAutomaticBackupStatus());
      if (isFocusedRef.current) {
        scheduleCoalescedRefresh();
      } else {
        dirtyWhileBlurredRef.current = true;
      }
    });

    return () => {
      unsubscribeStatus();
      unsubscribeChanges();
      unsubscribeReplacement();
    };
  }, [scheduleCoalescedRefresh]);

  const dismissAutomaticStatus = useCallback(() => {
    clearAutomaticBackupStatus();
    if (mountedRef.current) {
      setAutomaticStatus(getAutomaticBackupStatus());
    }
  }, []);

  const createBackup = useCallback(
    async (
      passphrase: string | null,
      options?: { allowRecordsOnly?: boolean },
    ): Promise<boolean> => {
      const token = beginMutation("creating");
      if (token === null) return false;
      setNotice(null);
      setRecordsOnlyPrompt(null);
      try {
        const created = await createLocalBackup(passphrase, "manual", {
          attachmentPolicy: options?.allowRecordsOnly ? "records-only" : "strict",
          sourceId: sourceIdRef.current ?? undefined,
        });
        if (!mountedRef.current || activeMutationTokenRef.current !== token) {
          return false;
        }
        const refreshed = await refresh();
        if (!mountedRef.current || activeMutationTokenRef.current !== token) {
          return false;
        }
        const isRecordsOnly = created.attachmentCoverage === "legacy-records-only";
        const protectionLabel = passphrase ? "Password-protected" : "Unprotected";
        if (!refreshed) {
          setNotice({
            variant: "warning",
            message: isRecordsOnly
              ? `${protectionLabel} records-only backup was saved in this app (${formatFileSize(created.size)}), but the backup list could not be refreshed. Use Retry to reload the list.`
              : `${protectionLabel} backup was saved in this app (${formatFileSize(created.size)}), but the backup list could not be refreshed. Use Retry to reload the list.`,
          });
          return true;
        }
        setNotice({
          variant: isRecordsOnly ? "warning" : "success",
          message: isRecordsOnly
            ? `${protectionLabel} records-only backup saved in this app (${formatFileSize(created.size)}). Receipt and note attachment files were not bundled in this copy.`
            : `${protectionLabel} backup saved in this app (${formatFileSize(created.size)}). Export a copy if you want it to survive an uninstall.`,
        });
        return true;
      } catch (error) {
        if (!mountedRef.current || activeMutationTokenRef.current !== token) {
          return false;
        }
        if (!options?.allowRecordsOnly && isRecoverableAttachmentBackupError(error)) {
          setRecordsOnlyPrompt({
            action: "create",
            reason: error.code,
            passphrase,
          });
          return false;
        }
        setNotice({ variant: "error", message: getErrorMessage(error) });
        return false;
      } finally {
        endMutation(token);
      }
    },
    [beginMutation, endMutation, refresh],
  );

  const pickBackup = useCallback(async (): Promise<LocalRestoreCandidate | null> => {
    const token = beginMutation("importing");
    if (token === null) return null;
    setNotice(null);
    try {
      const candidate = await pickLocalBackupForRestore();
      if (!mountedRef.current || activeMutationTokenRef.current !== token) {
        return null;
      }
      return candidate;
    } catch (error) {
      if (!mountedRef.current || activeMutationTokenRef.current !== token) {
        return null;
      }
      setNotice({ variant: "error", message: getErrorMessage(error) });
      return null;
    } finally {
      endMutation(token);
    }
  }, [beginMutation, endMutation]);

  const restoreBackup = useCallback(
    async (
      candidate: LocalRestoreCandidate,
      passphrase: string | null,
      options?: { allowRecordsOnlySafetyBackup?: boolean },
    ): Promise<boolean> => {
      const token = beginMutation("restoring");
      if (token === null) return false;
      setNotice(null);
      setRecordsOnlyPrompt(null);
      try {
        await restoreLocalBackup(candidate.uri, passphrase, {
          allowRecordsOnlySafetyBackup: options?.allowRecordsOnlySafetyBackup,
        });
        return mountedRef.current && activeMutationTokenRef.current === token;
      } catch (error) {
        if (!mountedRef.current || activeMutationTokenRef.current !== token) {
          return false;
        }
        if (
          !options?.allowRecordsOnlySafetyBackup &&
          isRecoverableAttachmentBackupError(error)
        ) {
          setRecordsOnlyPrompt({
            action: "restore",
            reason: error.code,
            passphrase,
            candidate,
          });
          return false;
        }
        setNotice({ variant: "error", message: getErrorMessage(error) });
        return false;
      } finally {
        endMutation(token);
      }
    },
    [beginMutation, endMutation],
  );

  const exportBackup = useCallback(async (file: LocalBackupFile): Promise<void> => {
    const token = beginMutation("exporting");
    if (token === null) return;
    setNotice(null);
    try {
      await shareLocalBackup(file.uri, file.name);
    } catch (error) {
      if (!mountedRef.current || activeMutationTokenRef.current !== token) {
        return;
      }
      setNotice({ variant: "error", message: getErrorMessage(error) });
    } finally {
      endMutation(token);
    }
  }, [beginMutation, endMutation]);

  const removeBackup = useCallback(
    async (file: LocalBackupFile): Promise<boolean> => {
      const token = beginMutation("deleting");
      if (token === null) return false;
      setNotice(null);
      try {
        deleteLocalBackup(file.uri, {
          sourceId: sourceIdRef.current ?? undefined,
        });
        const refreshed = await refresh();
        if (!mountedRef.current || activeMutationTokenRef.current !== token) {
          return false;
        }
        if (!refreshed) {
          setNotice({
            variant: "warning",
            message:
              "Backup deleted, but the backup list could not be refreshed. Use Retry to reload the list.",
          });
        }
        return true;
      } catch (error) {
        if (!mountedRef.current || activeMutationTokenRef.current !== token) {
          return false;
        }
        setNotice({ variant: "error", message: getErrorMessage(error) });
        return false;
      } finally {
        endMutation(token);
      }
    },
    [beginMutation, endMutation, refresh],
  );

  const updateAutomaticConfig = useCallback(
    (patch: Partial<AutomaticBackupConfig>): AutomaticConfigUpdateResult => {
      const nextInput: AutomaticBackupConfig = {
        ...configRef.current,
        ...patch,
      };
      try {
        const result = configureAutomaticLocalBackup(nextInput, {
          sourceId: sourceIdRef.current ?? undefined,
        });
        configRef.current = result.config;
        setConfig(result.config);

        const runId = ++scheduleBackupRunIdRef.current;
        if (result.initialBackupPromise) {
          void result.initialBackupPromise
            .then((createdBackup) => {
              if (
                !mountedRef.current ||
                runId !== scheduleBackupRunIdRef.current ||
                !createdBackup
              ) {
                return;
              }
              if (isFocusedRef.current) {
                scheduleCoalescedRefresh();
              } else {
                dirtyWhileBlurredRef.current = true;
              }
            })
            .catch((error: unknown) => {
              if (
                !mountedRef.current ||
                runId !== scheduleBackupRunIdRef.current
              ) {
                return;
              }
              setNotice({
                variant: "warning",
                message: `Your automatic backup schedule was saved, but the initial backup could not be completed. ${getErrorMessage(error)}`,
              });
            });
        }

        return { ok: true, config: result.config };
      } catch (error) {
        return {
          ok: false,
          config: configRef.current,
          error: getErrorMessage(error),
        };
      }
    },
    [scheduleCoalescedRefresh],
  );

  return {
    automaticStatus,
    backups,
    config,
    listError,
    notice,
    operation,
    recordsOnlyPrompt,
    clearNotice: () => setNotice(null),
    clearRecordsOnlyPrompt: () => setRecordsOnlyPrompt(null),
    createBackup,
    dismissAutomaticStatus,
    exportBackup,
    pickBackup,
    refresh,
    removeBackup,
    restoreBackup,
    updateAutomaticConfig,
  };
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error && error.message
    ? error.message
    : "The local backup operation failed.";
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
