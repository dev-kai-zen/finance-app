import { useCallback, useEffect, useRef, useState } from "react";

import { scheduleAfterPaint } from "@/utils/schedule-after-paint";
import { resetAppData } from "../services/reset-app-data.service";

function waitForNextPaint(): Promise<void> {
  return new Promise<void>((resolve) => {
    try {
      scheduleAfterPaint(resolve);
    } catch {
      resolve();
    }
  });
}

export function useResetData() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlightPromiseRef = useRef<Promise<boolean> | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const resetData = useCallback((): Promise<boolean> => {
    if (inFlightPromiseRef.current) {
      return inFlightPromiseRef.current;
    }

    if (isMountedRef.current) {
      setPending(true);
      setError(null);
    }

    const run = (async (): Promise<boolean> => {
      try {
        await waitForNextPaint();
        await resetAppData();
        return true;
      } catch (cause) {
        if (isMountedRef.current) {
          setError(
            cause instanceof Error
              ? cause.message
              : "The app data could not be reset.",
          );
        }
        return false;
      } finally {
        inFlightPromiseRef.current = null;
        if (isMountedRef.current) {
          setPending(false);
        }
      }
    })();

    inFlightPromiseRef.current = run;
    return run;
  }, []);

  const clearError = useCallback(() => {
    if (inFlightPromiseRef.current) return;
    setError(null);
  }, []);

  return {
    error,
    pending,
    clearError,
    resetData,
  };
}
