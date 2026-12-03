import * as React from "react";

import { subscribeToDatabaseReplacement } from "@/infrastructure/database";
import type { TranslationKey } from "@/infrastructure/localization";
import { scheduleAfterPaint } from "@/utils/schedule-after-paint";
import {
  completeGuidedSetup as completeGuidedSetupService,
  completeManualSetup as completeManualSetupService,
  completeRecommendedSetup as completeRecommendedSetupService,
  finalizeRestoredWorkspace,
  getPendingOnboardingResumeState,
  initializeWorkspaceSnapshot,
  loadSampleWorkspace as loadSampleWorkspaceService,
  type GuidedWorkspaceInput,
} from "@/modules/onboarding/services/workspace.service";
import type {
  PendingOnboardingResumeState,
  WorkspaceState,
} from "@/modules/onboarding/types/onboarding.types";

const EMPTY_PENDING_RESUME: PendingOnboardingResumeState = {
  explicitCurrency: null,
  importedAccountCount: 0,
  hasRetainedImport: false,
};

function resolveWorkspaceErrorKey(cause: unknown): TranslationKey | null {
  if (!(cause instanceof Error) || !cause.message.trim()) {
    return "onboarding.workspacePrepareError";
  }
  if (
    cause.message ===
    "Sample data can only be loaded before a personal workspace is created."
  ) {
    return "onboarding.sampleOnlyBeforePersonalError";
  }
  if (cause.message === "Enter a name for your first account.") {
    return "onboarding.accountNameRequiredError";
  }
  if (cause.message === "Use at most 100 characters for the account name.") {
    return "onboarding.accountNameTooLongError";
  }
  return null;
}

interface WorkspaceContextValue {
  state: WorkspaceState;
  pendingResume: PendingOnboardingResumeState;
  busy: boolean;
  error: string | null;
  errorKey: TranslationKey | null;
  personalSetupRequested: boolean;
  cancelPersonalSetup: () => void;
  clearError: () => void;
  completeManualSetup: () => Promise<boolean>;
  completeRecommendedSetup: () => Promise<boolean>;
  completeGuidedSetup: (input: GuidedWorkspaceInput) => Promise<boolean>;
  loadSampleWorkspace: () => Promise<boolean>;
  requestPersonalSetup: () => void;
}

function waitForPaintFrame(
  registerCancel: (cancel: (() => void) | null) => void,
): Promise<boolean> {
  if (typeof requestAnimationFrame !== "function") {
    return Promise.resolve(true);
  }
  return new Promise<boolean>((resolve) => {
    let settled = false;
    const cancelPaint = scheduleAfterPaint(() => {
      if (settled) return;
      settled = true;
      registerCancel(null);
      resolve(true);
    });
    registerCancel(() => {
      if (settled) return;
      settled = true;
      cancelPaint();
      registerCancel(null);
      resolve(false);
    });
  });
}

const WorkspaceContext = React.createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: React.PropsWithChildren) {
  const [initialSnapshot] = React.useState(() => initializeWorkspaceSnapshot());
  const [state, setState] = React.useState<WorkspaceState>(initialSnapshot.state);
  const [pendingResume, setPendingResume] =
    React.useState<PendingOnboardingResumeState>(initialSnapshot.pendingResume);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [errorKey, setErrorKey] = React.useState<TranslationKey | null>(null);
  const [personalSetupRequested, setPersonalSetupRequested] =
    React.useState(false);
  const operationInFlightRef = React.useRef(false);
  const isMountedRef = React.useRef(true);
  const cancelPendingPaintRef = React.useRef<(() => void) | null>(null);
  const generationRef = React.useRef(0);

  React.useEffect(() => {
    isMountedRef.current = true;
    const unsubscribe = subscribeToDatabaseReplacement(() => {
      generationRef.current += 1;
      cancelPendingPaintRef.current?.();
      cancelPendingPaintRef.current = null;
      const nextState = finalizeRestoredWorkspace();
      setState(nextState);
      setPendingResume(
        nextState.status === "pending"
          ? getPendingOnboardingResumeState()
          : EMPTY_PENDING_RESUME,
      );
      setPersonalSetupRequested(false);
      setError(null);
      setErrorKey(null);
    });
    return () => {
      isMountedRef.current = false;
      generationRef.current += 1;
      cancelPendingPaintRef.current?.();
      cancelPendingPaintRef.current = null;
      unsubscribe();
    };
  }, []);

  const run = React.useCallback(
    async (operation: () => Promise<WorkspaceState>): Promise<boolean> => {
      if (operationInFlightRef.current) {
        return false;
      }
      operationInFlightRef.current = true;
      const startedGeneration = generationRef.current;
      setBusy(true);
      setError(null);
      setErrorKey(null);
      try {
        const shouldProceed = await waitForPaintFrame((cancel) => {
          cancelPendingPaintRef.current = cancel;
        });
        if (
          !shouldProceed ||
          !isMountedRef.current ||
          generationRef.current !== startedGeneration
        ) {
          return false;
        }
        const nextState = await operation();
        if (
          !isMountedRef.current ||
          generationRef.current !== startedGeneration
        ) {
          return false;
        }
        setState(nextState);
        setPendingResume(
          nextState.status === "pending"
            ? getPendingOnboardingResumeState()
            : EMPTY_PENDING_RESUME,
        );
        setPersonalSetupRequested(false);
        return true;
      } catch (cause) {
        if (
          !isMountedRef.current ||
          generationRef.current !== startedGeneration
        ) {
          return false;
        }
        setError(
          cause instanceof Error && cause.message.trim()
            ? cause.message
            : "The workspace could not be prepared.",
        );
        setErrorKey(resolveWorkspaceErrorKey(cause));
        return false;
      } finally {
        operationInFlightRef.current = false;
        if (isMountedRef.current) {
          setBusy(false);
        }
      }
    },
    [],
  );

  const value = React.useMemo<WorkspaceContextValue>(
    () => ({
      state,
      pendingResume,
      busy,
      error,
      errorKey,
      personalSetupRequested,
      cancelPersonalSetup: () => {
        setError(null);
        setErrorKey(null);
        setPersonalSetupRequested(false);
      },
      clearError: () => {
        setError(null);
        setErrorKey(null);
      },
      completeManualSetup: () => run(completeManualSetupService),
      completeRecommendedSetup: () => run(completeRecommendedSetupService),
      completeGuidedSetup: (input) =>
        run(() => completeGuidedSetupService(input)),
      loadSampleWorkspace: () => run(loadSampleWorkspaceService),
      requestPersonalSetup: () => {
        setError(null);
        setErrorKey(null);
        setPersonalSetupRequested(true);
      },
    }),
    [busy, error, errorKey, pendingResume, personalSetupRequested, run, state],
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const value = React.useContext(WorkspaceContext);
  if (!value) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider.");
  }
  return value;
}
