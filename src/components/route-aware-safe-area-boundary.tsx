import { createContext, useContext, type PropsWithChildren } from "react";
import { StyleSheet } from "react-native";
import { usePathname } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

const TopSafeAreaAppliedContext = createContext(false);

export function useIsTopSafeAreaApplied(): boolean {
  return useContext(TopSafeAreaAppliedContext);
}

const FULL_SCREEN_MODAL_PREFIXES = [
  "/language",
  "/currency-setup",
  "/data-import",
  "/local-backup",
  "/google-drive-backup",
  "/reminder-settings",
  "/support",
  "/widgets",
  "/kai-knowledge",
  "/transactions/scheduled",
] as const;

function usesModalScreenHeader(pathname: string): boolean {
  return FULL_SCREEN_MODAL_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

/**
 * Isolates pathname subscription so route changes do not re-render the root provider tree.
 */
export function RouteAwareSafeAreaBoundary({
  backgroundColor,
  children,
}: PropsWithChildren<{ backgroundColor: string }>) {
  const pathname = usePathname();
  const modalHeaderRoute = usesModalScreenHeader(pathname);
  const topSafeAreaApplied = !modalHeaderRoute;

  return (
    <TopSafeAreaAppliedContext.Provider value={topSafeAreaApplied}>
      <SafeAreaView
        edges={topSafeAreaApplied ? ["top"] : []}
        style={[styles.boundary, { backgroundColor }]}
      >
        {children}
      </SafeAreaView>
    </TopSafeAreaAppliedContext.Provider>
  );
}

const styles = StyleSheet.create({
  boundary: {
    flex: 1,
  },
});
