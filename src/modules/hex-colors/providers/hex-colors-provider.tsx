import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { listHexColors } from "../repositories/hex-colors.repository";
import { createHexColor } from "../services/create-hex-color.service";
import { deleteHexColor } from "../services/delete-hex-color.service";
import { updateHexColor } from "../services/update-hex-color.service";
import type { HexColor, HexColorInput } from "../types/hex-color.types";

export const HEX_COLOR_CATALOG_RELOAD_WARNING =
  "Your change was saved, but the palette could not be reloaded. Tap Retry to refresh the list.";

interface HexColorsContextValue {
  colors: HexColor[];
  loading: boolean;
  /** Catalog read failures only (initial load / manual refresh). */
  error: string | null;
  /** Set when a write committed but the follow-up catalog read failed. */
  reloadWarning: string | null;
  clearError: () => void;
  clearReloadWarning: () => void;
  refresh: () => boolean;
  addColor: (input: HexColorInput) => HexColor;
  editColor: (id: string, input: Partial<HexColorInput>) => void;
  removeColor: (id: string) => void;
}

const HexColorsContext = createContext<HexColorsContextValue | null>(null);

export function HexColorsProvider({ children }: { children: ReactNode }) {
  const [colors, setColors] = useState<HexColor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadWarning, setReloadWarning] = useState<string | null>(null);
  const clearError = useCallback(() => setError(null), []);
  const clearReloadWarning = useCallback(() => setReloadWarning(null), []);

  const refresh = useCallback((): boolean => {
    try {
      setLoading(true);
      setError(null);
      setColors(listHexColors());
      setReloadWarning(null);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load colors.");
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshAfterMutation = useCallback(() => {
    if (refresh()) {
      return;
    }
    setReloadWarning(HEX_COLOR_CATALOG_RELOAD_WARNING);
  }, [refresh]);

  useEffect(() => {
    refresh();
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

  const value = useMemo(
    () => ({
      colors,
      loading,
      error,
      reloadWarning,
      clearError,
      clearReloadWarning,
      refresh,
      addColor,
      editColor,
      removeColor,
    }),
    [
      colors,
      loading,
      error,
      reloadWarning,
      clearError,
      clearReloadWarning,
      refresh,
      addColor,
      editColor,
      removeColor,
    ],
  );

  return (
    <HexColorsContext.Provider value={value}>{children}</HexColorsContext.Provider>
  );
}

export function useHexColorsContext(): HexColorsContextValue {
  const context = useContext(HexColorsContext);
  if (!context) {
    throw new Error("useHexColors must be used within HexColorsProvider.");
  }
  return context;
}
