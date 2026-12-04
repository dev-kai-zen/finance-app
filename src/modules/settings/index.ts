import React from "react";
import { deferComponent } from "@/utils/deferred-module";

export function SettingsScreen() {
  const { SettingsScreen: Screen } =
    require("./screens/settings-screen") as typeof import("./screens/settings-screen");
  return React.createElement(Screen);
}
export const KaiChatSettingsModal = deferComponent(
  () => require("./components/kai-chat-settings-modal").KaiChatSettingsModal,
  "KaiChatSettingsModal",
) as typeof import("./components/kai-chat-settings-modal").KaiChatSettingsModal;
export const HapticFeedbackSettingsModal = deferComponent(
  () =>
    require("./components/haptic-feedback-settings-modal")
      .HapticFeedbackSettingsModal,
  "HapticFeedbackSettingsModal",
) as typeof import("./components/haptic-feedback-settings-modal").HapticFeedbackSettingsModal;
export const SoundEffectsSettingsModal = deferComponent(
  () =>
    require("./components/sound-effects-settings-modal")
      .SoundEffectsSettingsModal,
  "SoundEffectsSettingsModal",
) as typeof import("./components/sound-effects-settings-modal").SoundEffectsSettingsModal;
export {
  getDefaultAccounts,
  setDefaultExpenseAccount,
  setDefaultIncomeAccount,
} from "./services/default-accounts.service";
export type { DefaultAccountsConfig } from "./services/default-accounts.service";
export {
  getTransactionViewMode,
  setTransactionViewMode,
} from "./services/transaction-view-mode.service";
export type { TransactionViewMode } from "./services/transaction-view-mode.service";
export {
  getAccountsGroupViewMode,
  setAccountsGroupViewMode,
} from "./services/accounts-group-view-mode.service";
export type { AccountsGroupViewMode } from "./services/accounts-group-view-mode.service";
export {
  getChatTransactionMode,
  setChatTransactionMode,
  subscribeToChatTransactionMode,
} from "./services/chat-transaction-mode.service";
export type { ChatTransactionMode } from "./services/chat-transaction-mode.service";
export { useDefaultAccounts } from "./hooks/use-default-accounts";
export { useChatTransactionMode } from "./hooks/use-chat-transaction-mode";
export { useShakeActionSetting } from "./hooks/use-shake-action-setting";
export { usePrivacyMode } from "./hooks/use-privacy-mode";
export { useTelemetryPrivacy } from "./hooks/use-telemetry-privacy";
export { TelemetryProcessor } from "./components/telemetry-processor";
export {
  getTelemetryPrivacySettings,
  initializeTelemetrySettings,
  setUsageAnalyticsSetting,
  setCrashReportsSetting,
} from "./services/telemetry-settings.service";
export { useSoundAndHaptics } from "./hooks/use-sound-and-haptics";
export {
  getSoundAndHapticsPreferences,
  setSoundAndHapticsPreferences,
  DEFAULT_SOUND_AND_HAPTICS_PREFERENCES,
  triggerHaptic,
  triggerSound,
  playTransactionSavedSound,
  testHapticFeedback,
  testSoundPlayback,
} from "./services/sound-and-haptics.service";
export type {
  SoundAndHapticsPreferences,
  SoundSubToggles,
  HapticCategory,
  HapticType,
} from "./services/sound-and-haptics.service";
export {
  getPrivacyModeSetting,
  setPrivacyModeSetting,
  subscribeToPrivacyModeSetting,
  formatPrivacyAmount,
} from "./services/privacy-mode.service";
export {
  getShakeActionSetting,
  setShakeActionSetting,
  subscribeToShakeActionSetting,
} from "./services/gesture-settings.service";
export type { ShakeAction } from "./services/gesture-settings.service";
export {
  DEFAULT_ACCOUNT_SETTINGS_KEYS,
  TRANSACTION_VIEW_MODE_SETTING_KEY,
  ACCOUNTS_GROUP_VIEW_MODE_SETTING_KEY,
  CHAT_TRANSACTION_MODE_SETTING_KEY,
  GESTURE_SHAKE_ACTION_SETTING_KEY,
  DASHBOARD_LAYOUT_SETTING_KEY,
  FORM_FIELD_SETTING_KEYS,
  NAV_VISIBILITY_SETTING_KEYS,
  NAV_HREF_BY_VISIBILITY_KEY,
  PROMPT_SETTING_KEYS,
  DEVELOPER_MODE_SETTING_KEY,
  PRIVACY_MODE_SETTING_KEY,
  SOUND_AND_HAPTICS_SETTING_KEY,
  USER_NICKNAME_SETTING_KEY,
  PRIVACY_POLICY_URL,
  TERMS_URL,
} from "./constants/settings.constants";
export type {
  NavVisibilityKey,
  PromptSettingKey,
} from "./constants/settings.constants";
export {
  getUserNickname,
  setUserNickname,
  subscribeToUserNickname,
} from "./services/user-profile.service";
export { useUserNickname } from "./hooks/use-user-nickname";
export { useExperiencePreferences } from "./hooks/use-experience-preferences";
export {
  ALL_DASHBOARD_WIDGET_IDS,
  DEFAULT_DASHBOARD_LAYOUT,
  applyDashboardLayoutPreset,
  resolveDashboardLayoutPreset,
  applyGuidedWorkspaceSimpleDefaults,
  invalidateExperiencePreferencesCache,
  getDashboardLayoutPreferences,
  getDeveloperModeEnabled,
  getGeneralSearchEnabled,
  getHiddenNavHrefs,
  getHomeExperienceMode,
  getNavVisibilityPreferences,
  getTransactionFormFieldPreferences,
  isDevModeAllowed,
  isGuidedWorkspace,
  getInAppReviewLastPromptedTimestamp,
  isPromptDismissed,
  isTransactionFormFieldEnabled,
  isNavItemVisible,
  setDashboardLayoutPreferences,
  setDeveloperModeEnabled,
  setGeneralSearchEnabled,
  setHomeExperienceMode,
  setNavItemVisible,
  setInAppReviewLastPromptedTimestamp,
  setPromptDismissed,
  setTransactionFormFieldEnabled,
  setTransactionFormFieldPreferences,
  subscribeToExperiencePreferences,
} from "./services/experience-preferences.service";
export type {
  DashboardLayoutPreferences,
  DashboardLayoutPresetId,
  DashboardWidgetId,
  FormFieldPreferenceKey,
  HomeExperienceMode,
  NavVisibilityPreferences,
  TransactionFormFieldPreferences,
} from "./services/experience-preferences.service";
export { resetAppData } from "./services/reset-app-data.service";
export type { ResetAppDataOptions } from "./services/reset-app-data.service";
