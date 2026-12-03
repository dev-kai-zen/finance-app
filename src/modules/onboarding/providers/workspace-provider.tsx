import * as React from "react";

import { subscribeToDatabaseReplacement } from "@/infrastructure/database";
import type { TranslationKey } from "@/infrastructure/localization";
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

  React.useEffect(() => {
    return subscribeToDatabaseReplacement(() => {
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
  }, []);

  const run = React.useCallback(
    async (operation: () => Promise<WorkspaceState>): Promise<boolean> => {
      if (operationInFlightRef.current) {
        return false;
      }
      operationInFlightRef.current = true;
      setBusy(true);
      setError(null);
      setErrorKey(null);
      try {
        const nextState = await operation();
        setState(nextState);
        setPendingResume(
          nextState.status === "pending"
            ? getPendingOnboardingResumeState()
            : EMPTY_PENDING_RESUME,
        );
        setPersonalSetupRequested(false);
        return true;
      } catch (cause) {
        setError(
          cause instanceof Error && cause.message.trim()
            ? cause.message
            : "The workspace could not be prepared.",
        );
        setErrorKey(resolveWorkspaceErrorKey(cause));
        return false;
      } finally {
        operationInFlightRef.current = false;
        setBusy(false);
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
