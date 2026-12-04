import { db, type DbContext } from "@/infrastructure/database/client";
import {
  clearAccountWorkspace,
  countWorkspaceAccounts,
  createInitialAccount,
  createRecommendedAccounts,
  createSampleAccounts,
  getFirstActiveAccountId,
  hasAccountWorkspaceData,
  RECOMMENDED_ACCOUNT_IDS,
  type InitialAccountInput,
} from "@/modules/accounts";
import {
  CURRENCY_PREFERENCE_KEYS,
  getCurrencyPreferences,
  publishCurrencyPreferences,
  saveDefaultCurrencyCode,
  SUPPORTED_CURRENCY_CODES,
} from "@/modules/currencies";
import type { CurrencyPreferences } from "@/utils/currency";
import {
  applyGuidedWorkspaceSimpleDefaults,
  invalidateExperiencePreferencesCache,
  setDefaultExpenseAccount,
  setDefaultIncomeAccount,
  setUserNickname,
} from "@/modules/settings";
import { logTelemetryEvent } from "@/infrastructure/telemetry";
import {
  clearCustomWorkspaceCategories,
  prepareWorkspaceCategories,
} from "@/modules/categories";
import {
  clearTransactionWorkspace,
  createSampleTransactions,
  deleteTransactionAttachmentLocalFiles,
} from "@/modules/transactions";
import { clearScheduledTransactionWorkspace } from "@/modules/scheduled-transactions";
import {
  clearKaiKnowledgeForSampleWorkspace,
  resetChatSessionAfterSampleWorkspaceExit,
} from "@/modules/chat-with-kai";
import { clearGoalWorkspace } from "@/modules/goals";
import { clearBudgetWorkspace } from "@/modules/budgets";
import { clearLabelWorkspace } from "@/modules/labels";
import {
  clearNoteWorkspace,
  deleteNoteAttachmentLocalFiles,
} from "@/modules/notes";
import {
  clearSubscriptionWorkspace,
  invalidateSubscriptionWorkspaceReminders,
} from "@/modules/subscriptions";
import {
  ONBOARDING_SETTING_KEYS,
  SAMPLE_DATA_VERSION,
} from "@/modules/onboarding/constants/onboarding.constants";
import {
  getOnboardingSettings,
  saveOnboardingSettings,
} from "@/modules/onboarding/repositories/onboarding.repository";
import type {
  PendingOnboardingResumeState,
  WorkspaceMode,
  WorkspaceSetupStrategy,
  WorkspaceState,
} from "@/modules/onboarding/types/onboarding.types";

const EMPTY_PENDING_RESUME: PendingOnboardingResumeState = {
  explicitCurrency: null,
  importedAccountCount: 0,
  hasRetainedImport: false,
};

export function initializeWorkspaceState(): WorkspaceState {
  return readWorkspaceStateFromDatabase();
}

export function initializeWorkspaceSnapshot(context: DbContext = db): {
  state: WorkspaceState;
  pendingResume: PendingOnboardingResumeState;
} {
  const values = getOnboardingSettings(context);
  const state = readWorkspaceStateFromSettings(values, context);
  const pendingResume =
    state.status === "pending"
      ? readPendingResumeFromSettings(values, context)
      : EMPTY_PENDING_RESUME;
  return { state, pendingResume };
}

export function getPendingOnboardingResumeState(
  context: DbContext = db,
): PendingOnboardingResumeState {
  const values = getOnboardingSettings(context);
  return readPendingResumeFromSettings(values, context);
}

/**
 * After a backup restore replaces the local database, align onboarding workspace
 * state with the restored data so the app exits Get Started when appropriate.
 */
export function finalizeRestoredWorkspace(context: DbContext = db): WorkspaceState {
  const state = readWorkspaceStateFromDatabase(context);
  if (state.status === "completed") {
    return state;
  }

  if (hasAccountWorkspaceData(context)) {
    const currency = getCurrencyPreferences(context).defaultCurrency ?? "PHP";
    saveCompletedSettings("personal", null, context, new Date(), currency);
    return completedState("personal", null, currency);
  }

  return state;
}

function readWorkspaceStateFromDatabase(context: DbContext = db): WorkspaceState {
  const values = getOnboardingSettings(context);
  return readWorkspaceStateFromSettings(values, context);
}

function readWorkspaceStateFromSettings(
  values: ReturnType<typeof getOnboardingSettings>,
  context: DbContext = db,
): WorkspaceState {
  const status = values[ONBOARDING_SETTING_KEYS.status];
  const mode = values[ONBOARDING_SETTING_KEYS.workspaceMode];

  if (status === "completed" && isWorkspaceMode(mode)) {
    return completedState(
      mode,
      parseSetupStrategy(values[ONBOARDING_SETTING_KEYS.setupStrategy]),
      values[ONBOARDING_SETTING_KEYS.primaryCurrency],
    );
  }

  // Databases created before onboarding existed (where status was never written)
  // must remain immediately usable, whereas an explicit "pending" status means
  // onboarding is still in progress (e.g. accounts were just imported on the
  // Guided Setup import step, but Finish Setup has not run yet).
  if (status !== "pending" && hasAccountWorkspaceData(context)) {
    saveCompletedSettings("personal", null, context);
    return completedState("personal", null);
  }

  const pendingCurrency = values[ONBOARDING_SETTING_KEYS.primaryCurrency];
  return {
    status: "pending",
    mode: null,
    primaryCurrency:
      pendingCurrency && pendingCurrency.length === 3 ? pendingCurrency : "PHP",
    setupStrategy: null,
  };
}

function readPendingResumeFromSettings(
  values: ReturnType<typeof getOnboardingSettings>,
  context: DbContext = db,
): PendingOnboardingResumeState {
  if (values[ONBOARDING_SETTING_KEYS.status] !== "pending") {
    return EMPTY_PENDING_RESUME;
  }

  const rawCurrency = values[ONBOARDING_SETTING_KEYS.primaryCurrency]
    ?.trim()
    .toUpperCase();
  const explicitCurrency =
    rawCurrency && SUPPORTED_CURRENCY_CODES.includes(rawCurrency)
      ? rawCurrency
      : null;
  const importedAccountCount = countWorkspaceAccounts(context);

  return {
    explicitCurrency,
    importedAccountCount,
    hasRetainedImport: importedAccountCount > 0,
  };
}

export interface SampleWorkspaceCleanupPlan {
  cleared: boolean;
  noteAttachmentStorageKeys: string[];
  transactionAttachmentStorageKeys: string[];
}

const EMPTY_SAMPLE_CLEANUP_PLAN: SampleWorkspaceCleanupPlan = {
  cleared: false,
  noteAttachmentStorageKeys: [],
  transactionAttachmentStorageKeys: [],
};

export async function completeManualSetup(): Promise<WorkspaceState> {
  const now = new Date();
  let resultState: WorkspaceState | null = null;
  let didCommitNewSetup = false;
  let sampleCleanupPlan: SampleWorkspaceCleanupPlan = EMPTY_SAMPLE_CLEANUP_PLAN;

  await db.transaction((tx) => {
    const existingSettings = getOnboardingSettings(tx);
    const existingPersonal =
      readCompletedPersonalStateFromSettings(existingSettings);
    if (existingPersonal) {
      resultState = existingPersonal;
      return;
    }

    if (existingSettings[ONBOARDING_SETTING_KEYS.workspaceMode] === "sample") {
      sampleCleanupPlan = clearSampleWorkspaceRecords(tx);
    }
    prepareWorkspaceCategories("manual", tx, now);
    saveCompletedSettingsRecord("personal", "manual", tx, now);
    resultState = completedState("personal", "manual");
    didCommitNewSetup = true;
  });

  if (didCommitNewSetup) {
    finalizeSampleWorkspaceCleanup(sampleCleanupPlan);
    notifyCompletedWorkspaceEffects("personal", "manual");
  }

  return resultState ?? completedState("personal", "manual");
}

export type GuidedAccountStrategy = "custom" | "recommended" | "manual" | "import";

export interface GuidedWorkspaceInput {
  currencyCode: string;
  account?: InitialAccountInput;
  accountStrategy?: GuidedAccountStrategy;
  nickname?: string;
}

export async function completeGuidedSetup(
  input: GuidedWorkspaceInput,
): Promise<WorkspaceState> {
  const now = new Date();
  const strategy =
    input.accountStrategy ?? (input.account ? "custom" : "recommended");
  const resolvedStrategy: WorkspaceSetupStrategy =
    strategy === "custom" ? "guided" : strategy;
  let accountId = "";
  let resultState: WorkspaceState | null = null;
  let committedCurrencyPreferences: CurrencyPreferences | null = null;
  let didCommitNewSetup = false;
  let sampleCleanupPlan: SampleWorkspaceCleanupPlan = EMPTY_SAMPLE_CLEANUP_PLAN;

  await db.transaction((tx) => {
    const existingSettings = getOnboardingSettings(tx);
    const existingPersonal =
      readCompletedPersonalStateFromSettings(existingSettings);
    if (existingPersonal) {
      resultState = existingPersonal;
      committedCurrencyPreferences = getCurrencyPreferences(tx);
      return;
    }

    if (existingSettings[ONBOARDING_SETTING_KEYS.workspaceMode] === "sample") {
      sampleCleanupPlan = clearSampleWorkspaceRecords(tx);
    }

    if (strategy === "recommended") {
      prepareWorkspaceCategories("recommended", tx, now);
      createRecommendedAccounts(tx, now, input.currencyCode);
      setDefaultExpenseAccount(RECOMMENDED_ACCOUNT_IDS.cash, null, tx);
      setDefaultIncomeAccount(RECOMMENDED_ACCOUNT_IDS.bank, null, tx);
    } else if (strategy === "manual") {
      prepareWorkspaceCategories("manual", tx, now);
    } else if (strategy === "import") {
      prepareWorkspaceCategories("recommended", tx, now);
      const defaultId = getFirstActiveAccountId(tx);
      if (defaultId) {
        setDefaultExpenseAccount(defaultId, null, tx);
        setDefaultIncomeAccount(defaultId, null, tx);
      }
    } else {
      prepareWorkspaceCategories("recommended", tx, now);
      if (input.account) {
        accountId = createInitialAccount(
          input.account,
          tx,
          now,
          input.currencyCode,
        );
        setDefaultExpenseAccount(accountId, null, tx);
        setDefaultIncomeAccount(accountId, null, tx);
      }
    }

    saveDefaultCurrencyCode(input.currencyCode, tx, now, { queueSync: false });
    applyGuidedWorkspaceSimpleDefaults(tx);
    if (input.nickname && input.nickname.trim()) {
      setUserNickname(input.nickname.trim(), tx, now);
    }
    saveCompletedSettingsRecord(
      "personal",
      resolvedStrategy,
      tx,
      now,
      input.currencyCode,
    );
    committedCurrencyPreferences = getCurrencyPreferences(tx);
    resultState = completedState(
      "personal",
      resolvedStrategy,
      input.currencyCode,
    );
    didCommitNewSetup = true;
  });

  if (didCommitNewSetup) {
    finalizeSampleWorkspaceCleanup(sampleCleanupPlan);
    notifyCompletedWorkspaceEffects("personal", resolvedStrategy);
  }
  if (committedCurrencyPreferences) {
    publishCurrencyPreferences(
      committedCurrencyPreferences,
      didCommitNewSetup
        ? { queueSyncKeys: [CURRENCY_PREFERENCE_KEYS.defaultCurrency] }
        : undefined,
    );
  }

  return (
    resultState ??
    completedState("personal", resolvedStrategy, input.currencyCode)
  );
}

export async function completeRecommendedSetup(): Promise<WorkspaceState> {
  const now = new Date();
  let resultState: WorkspaceState | null = null;
  let didCommitNewSetup = false;
  let sampleCleanupPlan: SampleWorkspaceCleanupPlan = EMPTY_SAMPLE_CLEANUP_PLAN;

  await db.transaction((tx) => {
    const existingSettings = getOnboardingSettings(tx);
    const existingPersonal =
      readCompletedPersonalStateFromSettings(existingSettings);
    if (existingPersonal) {
      resultState = existingPersonal;
      return;
    }

    if (existingSettings[ONBOARDING_SETTING_KEYS.workspaceMode] === "sample") {
      sampleCleanupPlan = clearSampleWorkspaceRecords(tx);
    }
    prepareWorkspaceCategories("recommended", tx, now);
    createRecommendedAccounts(tx, now);
    setDefaultExpenseAccount(RECOMMENDED_ACCOUNT_IDS.cash, null, tx);
    setDefaultIncomeAccount(RECOMMENDED_ACCOUNT_IDS.bank, null, tx);
    saveCompletedSettingsRecord("personal", "recommended", tx, now);
    resultState = completedState("personal", "recommended");
    didCommitNewSetup = true;
  });

  if (didCommitNewSetup) {
    finalizeSampleWorkspaceCleanup(sampleCleanupPlan);
    notifyCompletedWorkspaceEffects("personal", "recommended");
  }

  return resultState ?? completedState("personal", "recommended");
}

export async function loadSampleWorkspace(): Promise<WorkspaceState> {
  const current = initializeWorkspaceState();
  if (current.status === "completed" && current.mode === "sample") {
    return current;
  }
  if (current.status === "completed") {
    throw new Error(
      "Sample data can only be loaded before a personal workspace is created.",
    );
  }

  const now = new Date();
  await db.transaction((tx) => {
    prepareWorkspaceCategories("recommended", tx, now);
    const accountIds = createSampleAccounts(tx, now);
    createSampleTransactions(accountIds, tx, now);
    saveCompletedSettingsRecord("sample", null, tx, now);
  });

  notifyCompletedWorkspaceEffects("sample", null);
  return completedState("sample", null);
}

function clearSampleWorkspaceRecords(
  context: DbContext,
  options?: { preserveAccountTypes?: boolean },
): SampleWorkspaceCleanupPlan {
  clearSubscriptionWorkspace(context);
  clearScheduledTransactionWorkspace(context);
  const transactionAttachmentStorageKeys = clearTransactionWorkspace(context);
  clearGoalWorkspace(context);
  clearBudgetWorkspace(context);
  clearAccountWorkspace(context, options);
  clearCustomWorkspaceCategories(context);
  clearLabelWorkspace(context);
  const noteAttachmentStorageKeys = clearNoteWorkspace(context);
  clearKaiKnowledgeForSampleWorkspace(context);
  setDefaultExpenseAccount(null, null, context);
  setDefaultIncomeAccount(null, null, context);
  saveOnboardingSettings(
    {
      [ONBOARDING_SETTING_KEYS.status]: "pending",
      [ONBOARDING_SETTING_KEYS.workspaceMode]: "",
      [ONBOARDING_SETTING_KEYS.sampleVersion]: "0",
    },
    context,
  );
  return {
    cleared: true,
    noteAttachmentStorageKeys,
    transactionAttachmentStorageKeys,
  };
}

export function clearSampleWorkspaceIfNeeded(
  context: DbContext,
  options?: { preserveAccountTypes?: boolean },
): SampleWorkspaceCleanupPlan {
  const values = getOnboardingSettings(context);
  if (values[ONBOARDING_SETTING_KEYS.workspaceMode] !== "sample") {
    return EMPTY_SAMPLE_CLEANUP_PLAN;
  }
  return clearSampleWorkspaceRecords(context, options);
}

export function finalizeSampleWorkspaceCleanup(
  plan: SampleWorkspaceCleanupPlan | null | undefined,
): void {
  if (!plan?.cleared) return;
  if (plan.noteAttachmentStorageKeys.length > 0) {
    deleteNoteAttachmentLocalFiles(plan.noteAttachmentStorageKeys);
  }
  if (plan.transactionAttachmentStorageKeys.length > 0) {
    deleteTransactionAttachmentLocalFiles(plan.transactionAttachmentStorageKeys);
  }
  resetChatSessionAfterSampleWorkspaceExit();
  invalidateSubscriptionWorkspaceReminders();
}

function readCompletedPersonalStateFromSettings(
  values: ReturnType<typeof getOnboardingSettings>,
): WorkspaceState | null {
  if (
    values[ONBOARDING_SETTING_KEYS.status] === "completed" &&
    values[ONBOARDING_SETTING_KEYS.workspaceMode] === "personal"
  ) {
    return completedState(
      "personal",
      parseSetupStrategy(values[ONBOARDING_SETTING_KEYS.setupStrategy]),
      values[ONBOARDING_SETTING_KEYS.primaryCurrency],
    );
  }
  return null;
}

function saveCompletedSettingsRecord(
  mode: WorkspaceMode,
  setupStrategy: WorkspaceSetupStrategy | null,
  context: DbContext = db,
  now = new Date(),
  primaryCurrency = "PHP",
): void {
  saveOnboardingSettings(
    {
      [ONBOARDING_SETTING_KEYS.status]: "completed",
      [ONBOARDING_SETTING_KEYS.workspaceMode]: mode,
      [ONBOARDING_SETTING_KEYS.setupStrategy]: setupStrategy ?? "",
      [ONBOARDING_SETTING_KEYS.primaryCurrency]: primaryCurrency,
      [ONBOARDING_SETTING_KEYS.sampleVersion]:
        mode === "sample" ? String(SAMPLE_DATA_VERSION) : "0",
    },
    context,
    now,
  );
}

function notifyCompletedWorkspaceEffects(
  mode: WorkspaceMode,
  setupStrategy: WorkspaceSetupStrategy | null,
): void {
  try {
    invalidateExperiencePreferencesCache();
  } catch {
    // Non-fatal: local workspace transition already committed.
  }
  if (mode === "personal") {
    try {
      logTelemetryEvent("onboarding_completed", {
        setup_strategy: setupStrategy ?? "personal",
      });
    } catch {
      // Non-fatal: analytics failure must never reject completed setup.
    }
  }
}

function saveCompletedSettings(
  mode: WorkspaceMode,
  setupStrategy: WorkspaceSetupStrategy | null,
  context: DbContext = db,
  now = new Date(),
  primaryCurrency = "PHP",
): void {
  saveCompletedSettingsRecord(mode, setupStrategy, context, now, primaryCurrency);
  notifyCompletedWorkspaceEffects(mode, setupStrategy);
}

function completedState(
  mode: WorkspaceMode,
  setupStrategy: WorkspaceSetupStrategy | null,
  primaryCurrency = "PHP",
): WorkspaceState {
  const currency =
    primaryCurrency && primaryCurrency.length === 3 ? primaryCurrency : "PHP";
  return {
    status: "completed",
    mode,
    primaryCurrency: currency,
    setupStrategy,
  };
}

function isWorkspaceMode(value: string | undefined): value is WorkspaceMode {
  return value === "personal" || value === "sample";
}

export function markOnboardingPendingInContext(
  context: DbContext,
  primaryCurrency?: string,
): void {
  const patch: Record<string, string> = {
    [ONBOARDING_SETTING_KEYS.status]: "pending",
    [ONBOARDING_SETTING_KEYS.workspaceMode]: "",
    [ONBOARDING_SETTING_KEYS.sampleVersion]: "0",
  };
  if (primaryCurrency && primaryCurrency.length === 3) {
    patch[ONBOARDING_SETTING_KEYS.primaryCurrency] = primaryCurrency.toUpperCase();
  }
  saveOnboardingSettings(patch, context);
}

function parseSetupStrategy(
  value: string | undefined,
): WorkspaceSetupStrategy | null {
  return value === "manual" ||
    value === "recommended" ||
    value === "guided" ||
    value === "import"
    ? value
    : null;
}
