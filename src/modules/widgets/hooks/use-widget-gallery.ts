import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { WIDGET_CATALOG } from "../constants/widget-catalog.constants";
import {
  getPinnedWidgetNames,
  isWidgetPinningSupported,
  pinWidget,
} from "../services/widget-pin.service";

const CATALOG_WIDGET_NAMES = WIDGET_CATALOG.map((item) => item.widgetName);

export type PinWidgetAttemptResult = "prompted" | "unsupported" | "busy";

export function useWidgetGallery() {
  const [pinnedWidgetNames, setPinnedWidgetNames] = useState<Set<string>>(
    () => new Set(),
  );
  const [pendingWidgetName, setPendingWidgetName] = useState<string | null>(null);
  const isPinningRef = useRef(false);

  const refreshPinned = useCallback(async () => {
    const pinned = await getPinnedWidgetNames(CATALOG_WIDGET_NAMES);
    setPinnedWidgetNames(pinned);
  }, []);

  useEffect(() => {
    void refreshPinned();
    // The launcher prompt runs outside the app; re-check when the user returns.
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void refreshPinned();
      }
    });
    return () => subscription.remove();
  }, [refreshPinned]);

  /**
   * Requests the launcher pin prompt with a synchronous re-entrancy guard.
   * Returns `"busy"` if another pin request is already in flight, or
   * `"unsupported"` when the launcher does not support pinning so the screen
   * can show manual steps.
   */
  const addWidget = useCallback(
    async (widgetName: string): Promise<PinWidgetAttemptResult> => {
      if (isPinningRef.current) {
        return "busy";
      }
      isPinningRef.current = true;
      setPendingWidgetName(widgetName);
      try {
        const prompted = await pinWidget(widgetName);
        return prompted ? "prompted" : "unsupported";
      } finally {
        isPinningRef.current = false;
        setPendingWidgetName(null);
      }
    },
    [],
  );

  return {
    catalog: WIDGET_CATALOG,
    isSupported: isWidgetPinningSupported(),
    pinnedWidgetNames,
    pendingWidgetName,
    addWidget,
    refreshPinned,
  };
}
