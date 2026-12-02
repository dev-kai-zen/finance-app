import {
  getDatabaseReplacementGeneration,
  subscribeToDatabaseReplacement,
} from "@/infrastructure/database/database-replacement";
import { scheduleAfterPaint } from "@/utils/schedule-after-paint";

export interface DeferredPreferenceWriteOptions {
  key: string;
  write: () => void;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
  onSettled?: () => void;
}

interface PendingDeferredWrite {
  cancel: () => void;
  settle: () => void;
}

const pendingWrites = new Map<string, PendingDeferredWrite>();

function settleCallback(callback?: () => void): void {
  if (!callback) return;
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(() => {
      callback();
    });
  } else {
    callback();
  }
}

export function cancelAllPendingPreferenceWrites(): void {
  const entries = Array.from(pendingWrites.values());
  pendingWrites.clear();
  for (const entry of entries) {
    entry.cancel();
    entry.settle();
  }
}

subscribeToDatabaseReplacement(cancelAllPendingPreferenceWrites);

export function scheduleDeferredPreferenceWrite(
  options: DeferredPreferenceWriteOptions,
): () => void {
  const { key, write, onSuccess, onError, onSettled } = options;

  const existing = pendingWrites.get(key);
  if (existing) {
    pendingWrites.delete(key);
    existing.cancel();
    existing.settle();
  }

  const originGeneration = getDatabaseReplacementGeneration();
  let finished = false;
  let settled = false;

  const settleOnce = () => {
    if (settled) return;
    settled = true;
    settleCallback(onSettled);
  };

  let entry: PendingDeferredWrite;
  const cancelFrame = scheduleAfterPaint(() => {
    if (pendingWrites.get(key) === entry) {
      pendingWrites.delete(key);
    }
    if (finished) {
      return;
    }
    finished = true;

    if (getDatabaseReplacementGeneration() !== originGeneration) {
      settleOnce();
      return;
    }

    try {
      write();
      onSuccess?.();
    } catch (cause) {
      onError?.(cause instanceof Error ? cause : new Error(String(cause)));
    } finally {
      settleOnce();
    }
  });

  entry = {
    cancel: () => {
      finished = true;
      cancelFrame();
    },
    settle: settleOnce,
  };

  pendingWrites.set(key, entry);

  return () => {
    if (pendingWrites.get(key) === entry) {
      pendingWrites.delete(key);
    }
    entry.cancel();
  };
}
