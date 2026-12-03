export { OnboardingGate } from "./components/onboarding-gate";
export { SampleWorkspaceBanner } from "./components/sample-workspace-banner";
export { ManualSetupChecklist } from "./components/manual-setup-checklist";
export {
  WorkspaceProvider,
  useWorkspace,
} from "./providers/workspace-provider";
export {
  clearSampleWorkspaceIfNeeded,
  finalizeRestoredWorkspace,
  finalizeSampleWorkspaceCleanup,
  getPendingOnboardingResumeState,
  markOnboardingPendingInContext,
  type SampleWorkspaceCleanupPlan,
} from "./services/workspace.service";
export type {
  PendingOnboardingResumeState,
  WorkspaceMode,
  WorkspaceSetupStrategy,
  WorkspaceState,
} from "./types/onboarding.types";

export {
  isPersonalWorkspace,
  isSampleWorkspace,
  canImportWorkspaceData,
} from "./services/is-personal-workspace.service";
