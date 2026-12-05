import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { scheduleAfterPaint } from "@/utils/schedule-after-paint";
import { listHexColors } from "../repositories/hex-colors.repository";
import { createHexColor } from "../services/create-hex-color.service";
import { deleteHexColor } from "../services/delete-hex-color.service";
import { updateHexColor } from "../services/update-hex-color.service";
import type { HexColor, HexColorInput } from "../types/hex-color.types";
import { areHexColorSnapshotsEqual } from "../utils/hex-color-snapshot-equal";

export const HEX_COLOR_CATALOG_RELOAD_WARNING =
  "Your change was saved, but the palette could not be reloaded. Tap Retry to refresh the list.";

export interface HexColorsRefreshOptions {
  /** When true, toggles catalog loading state (initial load / explicit retry). */
  showLoading?: boolean;
}

export interface HexColorsStateValue {
  colors: HexColor[];
  loading: boolean;
  /** Catalog read failures only (initial load / manual refresh). */
  error: string | null;
  /** Set when a write committed but the follow-up catalog read failed. */
  reloadWarning: string | null;
}

export interface HexColorsDispatchValue {
  clearError: () => void;
  clearReloadWarning: () => void;
  refresh: (options?: HexColorsRefreshOptions) => boolean;
  addColor: (input: HexColorInput) => HexColor;
  editColor: (id: string, input: Partial<HexColorInput>) => void;
  removeColor: (id: string) => void;
}

export type HexColorsContextValue = HexColorsStateValue & HexColorsDispatchValue;

const HexColorsStateContext = createContext<HexColorsStateValue | null>(null);
const HexColorsDispatchContext = createContext<HexColorsDispatchValue | null>(
  null,
);

export function HexColorsProvider({ children }: { children: ReactNode }) {
  const [colors, setColors] = useState<HexColor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadWarning, setReloadWarning] = useState<string | null>(null);
  const colorsRef = useRef(colors);
  colorsRef.current = colors;

  const clearError = useCallback(() => setError(null), []);
  const clearReloadWarning = useCallback(() => setReloadWarning(null), []);

  const refresh = useCallback((options?: HexColorsRefreshOptions): boolean => {
    const showLoading =
      options?.showLoading ?? colorsRef.current.length === 0;
    try {
      if (showLoading) {
        setLoading(true);
      }
      setError(null);
      const next = listHexColors();
      setColors((previous) =>
        areHexColorSnapshotsEqual(previous, next) ? previous : next,
      );
      setReloadWarning(null);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load colors.");
      return false;
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  }, []);

  const refreshAfterMutation = useCallback(() => {
    if (refresh({ showLoading: false })) {
      return;
    }
    setReloadWarning(HEX_COLOR_CATALOG_RELOAD_WARNING);
  }, [refresh]);

  useEffect(() => {
    const cancel = scheduleAfterPaint(() => {
      refresh({ showLoading: true });
    });
    return cancel;
  }, [refresh]);

  const addColor = useCallback(
    (input: HexColorInput) => {
      const created = createHexColor(input);
      refreshAfterMutation();
      return created;
    },
    [refreshAfterMutation],
  );

  const editColor = useCallback(
    (id: string, input: Partial<HexColorInput>) => {
      updateHexColor(id, input);
      refreshAfterMutation();
    },
    [refreshAfterMutation],
  );

  const removeColor = useCallback(
    (id: string) => {
      deleteHexColor(id);
      refreshAfterMutation();
    },
    [refreshAfterMutation],
  );

  const stateValue = useMemo(
    () => ({
      colors,
      loading,
      error,
      reloadWarning,
    }),
    [colors, loading, error, reloadWarning],
  );

  const dispatchValue = useMemo(
    () => ({
      clearError,
      clearReloadWarning,
      refresh,
      addColor,
      editColor,
      removeColor,
    }),
    [
      clearError,
      clearReloadWarning,
      refresh,
      addColor,
      editColor,
      removeColor,
    ],
  );

  return (
    <HexColorsDispatchContext.Provider value={dispatchValue}>
      <HexColorsStateContext.Provider value={stateValue}>
        {children}
      </HexColorsStateContext.Provider>
    </HexColorsDispatchContext.Provider>
  );
}

export function useHexColorsState(): HexColorsStateValue {
  const context = useContext(HexColorsStateContext);
  if (!context) {
    throw new Error("useHexColorsState must be used within HexColorsProvider.");
  }
  return context;
}

export function useHexColorsDispatch(): HexColorsDispatchValue {
  const context = useContext(HexColorsDispatchContext);
  if (!context) {
    throw new Error(
      "useHexColorsDispatch must be used within HexColorsProvider.",
    );
  }
  return context;
}

export function useHexColorsContext(): HexColorsContextValue {
  return { ...useHexColorsState(), ...useHexColorsDispatch() };
}