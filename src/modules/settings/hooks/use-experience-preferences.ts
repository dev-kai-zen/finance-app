import { useCallback, useEffect, useRef, useState } from "react";

import {
  applyDashboardLayoutPreset,
  applyGuidedWorkspaceSimpleDefaults,
  DEFAULT_DASHBOARD_LAYOUT,
  getDeveloperModeEnabled,
  getExperiencePreferencesSnapshot,
  isDevModeAllowed,
  isPromptDismissed,
  isTransactionFormFieldEnabled,
  setDashboardLayoutPreferences,
  setDeveloperModeEnabled,
  setGuideHelperEnabled,
  setGeneralSearchEnabled,
  setHomeExperienceMode,
  setNavItemVisible,
  setInAppReviewLastPromptedTimestamp,
  setPromptDismissed,
  setTransactionFormFieldEnabled,
  setTransactionFormFieldPreferences,
  subscribeToExperiencePreferences,
  type DashboardLayoutPreferences,
  type DashboardLayoutPresetId,
  type DashboardWidgetId,
  type ExperiencePreferencesSnapshot,
  type FormFieldPreferenceKey,
  type HomeExperienceMode,
  type TransactionFormFieldPreferences,
} from "../services/experience-preferences.service";
import {
  NAV_HREF_BY_VISIBILITY_KEY,
  type NavVisibilityKey,
} from "../constants/settings.constants";
import { scheduleDeferredPreferenceWrite } from "../utils/deferred-preference-write";

const DEVELOPER_TAP_TARGET = 10;
const DEVELOPER_TAP_RESET_MS = 2000;

function patchSnapshot(
  prev: ExperiencePreferencesSnapshot,
  patch: Partial<ExperiencePreferencesSnapshot>,
): ExperiencePreferencesSnapshot {
  return { ...prev, ...patch };
}

export function useExperiencePreferences() {
  const [snapshot, setSnapshot] = useState<ExperiencePreferencesSnapshot>(() =>
    getExperiencePreferencesSnapshot(),
  );
  const [developerUnlockNotice, setDeveloperUnlockNotice] = useState(false);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState<Error | null>(null);

  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;
  const isMountedRef = useRef(true);
  const tapCountRef = useRef(0);
  const lastTapAtRef = useRef(0);

  const refresh = useCallback(() => {
    if (!isMountedRef.current) return;
    const next = getExperiencePreferencesSnapshot();
    snapshotRef.current = next;
    setSnapshot((prev) => (prev === next ? prev : next));
    setRevision((prev) => prev + 1);
    setError(null);
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    const unsubscribe = subscribeToExperiencePreferences(refresh);
    return () => {
      isMountedRef.current = false;
      unsubscribe();
    };
  }, [refresh]);

  const scheduleWrite = useCallback(
    (
      key: string,
      write: () => void,
      options?: {
        optimisticSnapshot?: ExperiencePreferencesSnapshot;
        onSuccess?: () => void;
      },
    ) => {
      const previous = snapshotRef.current;
      if (options?.optimisticSnapshot) {
        snapshotRef.current = options.optimisticSnapshot;
        setSnapshot(options.optimisticSnapshot);
      }
      setError(null);
      scheduleDeferredPreferenceWrite({
        key,
        write,
        onSuccess: () => {
          if (!isMountedRef.current) return;
          setError(null);
          options?.onSuccess?.();
        },
        onError: (cause) => {
          if (!isMountedRef.current) return;
          let fallback = previous;
          try {
            fallback = getExperiencePreferencesSnapshot();
          } catch {
            // Keep previous local snapshot if storage cannot be read
          }
          snapshotRef.current = fallback;
          setSnapshot(fallback);
          setError(cause);
        },
      });
    },
    [],
  );

  const setDeveloperMode = useCallback(
    (enabled: boolean) => {
      scheduleWrite(
        "experience.developerMode",
        () => setDeveloperModeEnabled(enabled),
        {
          optimisticSnapshot: patchSnapshot(snapshotRef.current, {
            developerMode: enabled,
          }),
        },
      );
    },
    [scheduleWrite],
  );

  const setGuideHelper = useCallback(
    (enabled: boolean) => {
      scheduleWrite(
        "experience.guideHelper",
        () => setGuideHelperEnabled(enabled),
        {
          optimisticSnapshot: patchSnapshot(snapshotRef.current, {
            guideHelperEnabled: enabled,
          }),
        },
      );
    },
    [scheduleWrite],
  );

  const setGeneralSearch = useCallback(
    (enabled: boolean) => {
      scheduleWrite(
        "experience.generalSearch",
        () => setGeneralSearchEnabled(enabled),
        {
          optimisticSnapshot: patchSnapshot(snapshotRef.current, {
            generalSearchEnabled: enabled,
          }),
        },
      );
    },
    [scheduleWrite],
  );

  const registerSettingsTitleTap = useCallback(() => {
    if (!isDevModeAllowed()) {
      return;
    }
    const now = Date.now();
    if (now - lastTapAtRef.current > DEVELOPER_TAP_RESET_MS) {
      tapCountRef.current = 0;
    }
    lastTapAtRef.current = now;
    tapCountRef.current += 1;

    if (tapCountRef.current >= DEVELOPER_TAP_TARGET) {
      tapCountRef.current = 0;
      if (!getDeveloperModeEnabled()) {
        scheduleWrite(
          "experience.developerMode",
          () => setDeveloperModeEnabled(true),
          {
            optimisticSnapshot: patchSnapshot(snapshotRef.current, {
              developerMode: true,
            }),
            onSuccess: () => {
              setDeveloperUnlockNotice(true);
            },
          },
        );
      }
    }
  }, [scheduleWrite]);

  const dismissDeveloperUnlockNotice = useCallback(() => {
    setDeveloperUnlockNotice(false);
  }, []);

  const setFormField = useCallback(
    (field: FormFieldPreferenceKey, enabled: boolean) => {
      scheduleWrite(`experience.formField.${field}`, () =>
        setTransactionFormFieldEnabled(field, enabled),
      );
    },
    [scheduleWrite],
  );

  const setFormFields = useCallback(
    (partial: Partial<TransactionFormFieldPreferences>) => {
      scheduleWrite("experience.formFields", () =>
        setTransactionFormFieldPreferences(partial),
      );
    },
    [scheduleWrite],
  );

  const setNavVisible = useCallback(
    (navKey: NavVisibilityKey, visible: boolean) => {
      const prev = snapshotRef.current;
      const nextNav = { ...prev.navVisibility, [navKey]: visible };
      const nextHidden = (
        Object.keys(NAV_HREF_BY_VISIBILITY_KEY) as NavVisibilityKey[]
      )
        .filter((k) => (k === navKey ? !visible : !prev.navVisibility[k]))
        .map((k) => NAV_HREF_BY_VISIBILITY_KEY[k]);
      scheduleWrite(
        `experience.navVisible.${navKey}`,
        () => setNavItemVisible(navKey, visible),
        {
          optimisticSnapshot: patchSnapshot(prev, {
            navVisibility: nextNav,
            hiddenNavHrefs: nextHidden,
          }),
        },
      );
    },
    [scheduleWrite],
  );

  const setHomeMode = useCallback(
    (mode: HomeExperienceMode) => {
      scheduleWrite(
        "experience.homeMode",
        () => setHomeExperienceMode(mode),
        {
          optimisticSnapshot: patchSnapshot(snapshotRef.current, {
            homeMode: mode,
          }),
        },
      );
    },
    [scheduleWrite],
  );

  const updateDashboardLayout = useCallback(
    (next: DashboardLayoutPreferences) => {
      scheduleWrite(
        "experience.dashboardLayout",
        () => setDashboardLayoutPreferences(next),
        {
          optimisticSnapshot: patchSnapshot(snapshotRef.current, {
            dashboardLayout: next,
          }),
        },
      );
    },
    [scheduleWrite],
  );

  const toggleDashboardWidget = useCallback(
    (widgetId: DashboardWidgetId, visible: boolean) => {
      if (widgetId === "greeting") {
        return;
      }
      const prev = snapshotRef.current;
      const current = prev.dashboardLayout;
      const hiddenSet = new Set(current.hidden.filter((id) => id !== "greeting"));
      if (visible) {
        hiddenSet.delete(widgetId);
      } else {
        hiddenSet.add(widgetId);
      }
      const nextLayout: DashboardLayoutPreferences = {
        ...current,
        hidden: Array.from(hiddenSet),
      };
      scheduleWrite(
        "experience.dashboardLayout",
        () => setDashboardLayoutPreferences(nextLayout),
        {
          optimisticSnapshot: patchSnapshot(prev, {
            dashboardLayout: nextLayout,
          }),
        },
      );
    },
    [scheduleWrite],
  );

  const moveDashboardWidget = useCallback(
    (widgetId: DashboardWidgetId, direction: "up" | "down") => {
      const prev = snapshotRef.current;
      const current = prev.dashboardLayout;
      const index = current.order.indexOf(widgetId);
      if (index === -1) return;
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= current.order.length) return;
      const nextOrder = [...current.order];
      const [item] = nextOrder.splice(index, 1);
      nextOrder.splice(targetIndex, 0, item);
      const nextLayout: DashboardLayoutPreferences = {
        ...current,
        order: nextOrder,
      };
      scheduleWrite(
        "experience.dashboardLayout",
        () => setDashboardLayoutPreferences(nextLayout),
        {
          optimisticSnapshot: patchSnapshot(prev, {
            dashboardLayout: nextLayout,
          }),
        },
      );
    },
    [scheduleWrite],
  );

  const reorderDashboardWidgets = useCallback(
    (orderedIds: DashboardWidgetId[]) => {
      const prev = snapshotRef.current;
      const nextLayout: DashboardLayoutPreferences = {
        ...prev.dashboardLayout,
        order: orderedIds,
      };
      scheduleWrite(
        "experience.dashboardLayout",
        () => setDashboardLayoutPreferences(nextLayout),
        {
          optimisticSnapshot: patchSnapshot(prev, {
            dashboardLayout: nextLayout,
          }),
        },
      );
    },
    [scheduleWrite],
  );

  const setShowGreetingQuote = useCallback(
    (showGreetingQuote: boolean) => {
      const prev = snapshotRef.current;
      const nextLayout: DashboardLayoutPreferences = {
        ...prev.dashboardLayout,
        showGreetingQuote,
      };
      scheduleWrite(
        "experience.dashboardLayout",
        () => setDashboardLayoutPreferences(nextLayout),
        {
          optimisticSnapshot: patchSnapshot(prev, {
            dashboardLayout: nextLayout,
          }),
        },
      );
    },
    [scheduleWrite],
  );

  const setQuoteColors = useCallback(
    (quoteBackgroundColor: string | null, quoteTextColor: string | null) => {
      const prev = snapshotRef.current;
      const nextLayout: DashboardLayoutPreferences = {
        ...prev.dashboardLayout,
        quoteBackgroundColor,
        quoteTextColor,
      };
      scheduleWrite(
        "experience.dashboardLayout",
        () => setDashboardLayoutPreferences(nextLayout),
        {
          optimisticSnapshot: patchSnapshot(prev, {
            dashboardLayout: nextLayout,
          }),
        },
      );
    },
    [scheduleWrite],
  );

  const selectDashboardPreset = useCallback(
    (presetId: DashboardLayoutPresetId) => {
      scheduleWrite("experience.dashboardLayout", () => {
        applyDashboardLayoutPreset(presetId);
      });
    },
    [scheduleWrite],
  );

  const resetDashboardLayout = useCallback(() => {
    scheduleWrite(
      "experience.dashboardLayout",
      () => setDashboardLayoutPreferences(DEFAULT_DASHBOARD_LAYOUT),
      {
        optimisticSnapshot: patchSnapshot(snapshotRef.current, {
          dashboardLayout: DEFAULT_DASHBOARD_LAYOUT,
        }),
      },
    );
  }, [scheduleWrite]);

  const dismissPrompt = useCallback(
    (promptKey: Parameters<typeof setPromptDismissed>[0]) => {
      scheduleWrite(`experience.prompt.${promptKey}`, () => {
        setPromptDismissed(promptKey, true);
      });
    },
    [scheduleWrite],
  );

  const postponeInAppReviewMilestone = useCallback(() => {
    scheduleWrite("experience.prompt.inAppReviewLastPromptedTimestamp", () => {
      setInAppReviewLastPromptedTimestamp(Date.now());
    });
  }, [scheduleWrite]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const isFormFieldEnabled = useCallback(
    (field: FormFieldPreferenceKey) => isTransactionFormFieldEnabled(field),
    [],
  );

  const isPromptDismissedState = useCallback(
    (promptKey: Parameters<typeof isPromptDismissed>[0]) =>
      isPromptDismissed(promptKey),
    [revision],
  );

  return {
    isDevModeAllowed: isDevModeAllowed(),
    developerMode: snapshot.developerMode,
    guideHelperEnabled: snapshot.guideHelperEnabled,
    setGuideHelper,
    generalSearchEnabled: snapshot.generalSearchEnabled,
    setGeneralSearch,
    developerUnlockNotice,
    dismissDeveloperUnlockNotice,
    registerSettingsTitleTap,
    setDeveloperMode,
    homeMode: snapshot.homeMode,
    setHomeMode,
    dashboardLayout: snapshot.dashboardLayout,
    updateDashboardLayout,
    toggleDashboardWidget,
    moveDashboardWidget,
    reorderDashboardWidgets,
    setShowGreetingQuote,
    setQuoteColors,
    selectDashboardPreset,
    resetDashboardLayout,
    formFields: snapshot.formFields,
    setFormField,
    setFormFields,
    isFormFieldEnabled,
    navVisibility: snapshot.navVisibility,
    setNavVisible,
    hiddenNavHrefs: snapshot.hiddenNavHrefs,
    dismissPrompt,
    postponeInAppReviewMilestone,
    isPromptDismissed: isPromptDismissedState,
    applyGuidedDefaults: applyGuidedWorkspaceSimpleDefaults,
    error,
    clearError,
    refresh,
  };
}
