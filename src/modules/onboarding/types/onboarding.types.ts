export type WorkspaceMode = "personal" | "sample";
export type WorkspaceSetupStrategy = "manual" | "recommended" | "guided" | "import";

export type WorkspaceState =
  | {
      status: "pending";
      mode: null;
      primaryCurrency: string;
      setupStrategy: null;
    }
  | {
      status: "completed";
      mode: WorkspaceMode;
      primaryCurrency: string;
      setupStrategy: WorkspaceSetupStrategy | null;
    };

export interface PendingOnboardingResumeState {
  explicitCurrency: string | null;
  importedAccountCount: number;
  hasRetainedImport: boolean;
}
