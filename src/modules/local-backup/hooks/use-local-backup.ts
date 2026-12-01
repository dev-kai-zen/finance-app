import { useCallback, useEffect, useRef, useState } from "react";

import {
  getAutomaticBackupConfig,
} from "@/modules/local-backup/repositories/local-backup-settings.repository";
import { listLocalBackupFiles } from "@/modules/local-backup/repositories/local-backup-files.repository";
import { configureAutomaticLocalBackup } from "@/modules/local-backup/services/configure-automatic-local-backup.service";
import { createLocalBackup } from "@/modules/local-backup/services/create-local-backup.service";
import { deleteLocalBackup } from "@/modules/local-backup/services/delete-local-backup.service";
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

export function useLocalBackup() {
  const [backups, setBackups] = useState<LocalBackupFile[]>([]);
  const [config, setConfig] = useState<AutomaticBackupConfig>(() =>
    getAutomaticBackupConfig(),
  );
  const configRef = useRef<AutomaticBackupConfig>(config);
  const mountedRef = useRef(true);
  const scheduleBackupRunIdRef = useRef(0);
  const [operation, setOperation] =
    useState<LocalBackupOperation>("loading");
  const [notice, setNotice] = useState<BackupNotice | null>(() =>
    consumeLocalRestoreNotice(),
  );
  const [recordsOnlyPrompt, setRecordsOnlyPrompt] =
    useState<LocalBackupRecordsOnlyPrompt | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refresh = useCallback(async (): Promise<void> => {
    try {
      setBackups(await listLocalBackupFiles());
      const nextConfig = getAutomaticBackupConfig();
      configRef.current = nextConfig;
      setConfig(nextConfig);
    } catch (error) {
      setNotice({ variant: "error", message: getErrorMessage(error) });
    } finally {
      setOperation("idle");
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const createBackup = useCallback(
    async (
      passphrase: string | null,
      options?: { allowRecordsOnly?: boolean },
    ): Promise<boolean> => {
      setOperation("creating");
      setNotice(null);
      setRecordsOnlyPrompt(null);
      try {
        const created = await createLocalBackup(passphrase, "manual", {
          attachmentPolicy: options?.allowRecordsOnly ? "records-only" : "strict",
        });
        await refresh();
        const isRecordsOnly = created.attachmentCoverage === "legacy-records-only";
        setNotice({
          variant: isRecordsOnly ? "warning" : "success",
          message: isRecordsOnly
            ? `${passphrase ? "Password-protected" : "Unprotected"} records-only backup saved in this app (${formatFileSize(created.size)}). Receipt and note attachment files were not bundled in this copy.`
            : `${passphrase ? "Password-protected" : "Unprotected"} backup saved in this app (${formatFileSize(created.size)}). Export a copy if you want it to survive an uninstall.`,
        });
        return true;
      } catch (error) {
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
        setOperation("idle");
      }
    },
    [refresh],
  );

  const pickBackup = useCallback(async (): Promise<LocalRestoreCandidate | null> => {
    setOperation("importing");
    setNotice(null);
    try {
      return await pickLocalBackupForRestore();
    } catch (error) {
      setNotice({ variant: "error", message: getErrorMessage(error) });
      return null;
    } finally {
      setOperation("idle");
    }
  }, []);

  const restoreBackup = useCallback(
    async (
      candidate: LocalRestoreCandidate,
      passphrase: string | null,
      options?: { allowRecordsOnlySafetyBackup?: boolean },
    ): Promise<boolean> => {
      setOperation("restoring");
      setNotice(null);
      setRecordsOnlyPrompt(null);
      try {
        await restoreLocalBackup(candidate.uri, passphrase, {
          allowRecordsOnlySafetyBackup: options?.allowRecordsOnlySafetyBackup,
        });
        return true;
      } catch (error) {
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
        setOperation("idle");
      }
    },
    [],
  );

  const exportBackup = useCallback(async (file: LocalBackupFile): Promise<void> => {
    setOperation("exporting");
    setNotice(null);
    try {
      await shareLocalBackup(file.uri, file.name);
    } catch (error) {
      setNotice({ variant: "error", message: getErrorMessage(error) });
    } finally {
      setOperation("idle");
    }
  }, []);

  const removeBackup = useCallback(
    async (file: LocalBackupFile): Promise<boolean> => {
      setOperation("deleting");
      setNotice(null);
      try {
        deleteLocalBackup(file.uri);
        await refresh();
        return true;
      } catch (error) {
        setNotice({ variant: "error", message: getErrorMessage(error) });
        return false;
      } finally {
        setOperation("idle");
      }
    },
    [refresh],
  );

  const updateAutomaticConfig = useCallback(
    (patch: Partial<AutomaticBackupConfig>): AutomaticConfigUpdateResult => {
      const nextInput: AutomaticBackupConfig = {
        ...configRef.current,
        ...patch,
      };
      try {
        const result = configureAutomaticLocalBackup(nextInput);
        configRef.current = result.config;
        setConfig(result.config);

        const runId = ++scheduleBackupRunIdRef.current;
        if (result.initialBackupPromise) {
          void result.initialBackupPromise
            .then(async (createdBackup) => {
              if (
                !mountedRef.current ||
                runId !== scheduleBackupRunIdRef.current ||
                !createdBackup
              ) {
                return;
              }
              try {
                const listed = await listLocalBackupFiles();
                if (mountedRef.current) {
                  setBackups(listed);
                }
              } catch {
                // Keep saved schedule state intact if background list refresh fails.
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
    [],
  );

  return {
    backups,
    config,
    notice,
    operation,
    recordsOnlyPrompt,
    clearNotice: () => setNotice(null),
    clearRecordsOnlyPrompt: () => setRecordsOnlyPrompt(null),
    createBackup,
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
