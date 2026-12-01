export type AutomaticBackupStatusState =
  | "idle"
  | "succeeded"
  | "warning"
  | "failed";

export interface AutomaticBackupStatus {
  status: AutomaticBackupStatusState;
  message: string | null;
  updatedAt: Date | null;
}

export type LocalBackupChangeReason =
  | "created"
  | "deleted"
  | "cleared"
  | "config-changed"
  | "automatic-completed";

export interface LocalBackupChangeEvent {
  reason: LocalBackupChangeReason;
  sourceId?: string;
}

const IDLE_AUTOMATIC_STATUS: AutomaticBackupStatus = {
  status: "idle",
  message: null,
  updatedAt: null,
};

let currentAutomaticBackupStatus: AutomaticBackupStatus = IDLE_AUTOMATIC_STATUS;

const automaticStatusListeners = new Set<
  (status: AutomaticBackupStatus) => void
>();
const localBackupChangeListeners = new Set<
  (event: LocalBackupChangeEvent) => void
>();

export function getAutomaticBackupStatus(): AutomaticBackupStatus {
  return currentAutomaticBackupStatus;
}

export function recordAutomaticBackupStatus(next: AutomaticBackupStatus): void {
  const prev = currentAutomaticBackupStatus;
  if (
    prev.status === next.status &&
    prev.message === next.message &&
    prev.updatedAt?.getTime() === next.updatedAt?.getTime()
  ) {
    return;
  }
  currentAutomaticBackupStatus = next;
  for (const listener of automaticStatusListeners) {
    listener(next);
  }
}

export function clearAutomaticBackupStatus(): void {
  recordAutomaticBackupStatus(IDLE_AUTOMATIC_STATUS);
}

export function subscribeToAutomaticBackupStatus(
  listener: (status: AutomaticBackupStatus) => void,
): () => void {
  automaticStatusListeners.add(listener);
  return () => {
    automaticStatusListeners.delete(listener);
  };
}

export function emitLocalBackupChanged(event: LocalBackupChangeEvent): void {
  for (const listener of localBackupChangeListeners) {
    listener(event);
  }
}

export function subscribeToLocalBackupChanges(
  listener: (event: LocalBackupChangeEvent) => void,
): () => void {
  localBackupChangeListeners.add(listener);
  return () => {
    localBackupChangeListeners.delete(listener);
  };
}
