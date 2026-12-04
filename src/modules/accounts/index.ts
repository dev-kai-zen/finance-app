import { deferComponent, deferFunction } from "@/utils/deferred-module";

export const AccountsScreen = deferComponent(
  () => require("./screens/accounts-screen").AccountsScreen,
  "AccountsScreen",
) as typeof import("./screens/accounts-screen").AccountsScreen;

export const AccountPickerModal = deferComponent(
  () => require("./components/account-picker-modal").AccountPickerModal,
  "AccountPickerModal",
) as typeof import("./components/account-picker-modal").AccountPickerModal;

export const MaintainingBalanceWarningModal = deferComponent(
  () =>
    require("./components/maintaining-balance-warning-modal")
      .MaintainingBalanceWarningModal,
  "MaintainingBalanceWarningModal",
) as typeof import("./components/maintaining-balance-warning-modal").MaintainingBalanceWarningModal;

export const checkMaintainingBalance = deferFunction(
  () =>
    require("./services/check-maintaining-balance.service")
      .checkMaintainingBalance,
) as typeof import("./services/check-maintaining-balance.service").checkMaintainingBalance;

export const findAccountById = deferFunction(
  () => require("./repositories/accounts.repository").findAccountById,
) as typeof import("./repositories/accounts.repository").findAccountById;

export const resolveAccountLocation = deferFunction(
  () =>
    require("./services/resolve-account-location.service").resolveAccountLocation,
) as typeof import("./services/resolve-account-location.service").resolveAccountLocation;

export const useAccounts = deferFunction(
  () => require("./hooks/use-accounts").useAccounts,
) as typeof import("./hooks/use-accounts").useAccounts;

export const useFundGroups = deferFunction(
  () => require("./hooks/use-fund-groups").useFundGroups,
) as typeof import("./hooks/use-fund-groups").useFundGroups;

export const getAccountsWithBalances = deferFunction(
  () =>
    require("./services/get-accounts-with-balances.service")
      .getAccountsWithBalances,
) as typeof import("./services/get-accounts-with-balances.service").getAccountsWithBalances;

export const getBalanceSheet = deferFunction(
  () => require("./services/get-balance-sheet.service").getBalanceSheet,
) as typeof import("./services/get-balance-sheet.service").getBalanceSheet;

export const getCreditCardDetails = deferFunction(
  () =>
    require("./services/get-credit-card-details.service").getCreditCardDetails,
) as typeof import("./services/get-credit-card-details.service").getCreditCardDetails;

export const getAvailablePocketBalance = deferFunction(
  () =>
    require("./services/get-pockets-with-balances.service")
      .getAvailablePocketBalance,
) as typeof import("./services/get-pockets-with-balances.service").getAvailablePocketBalance;

export const getPocketsWithBalances = deferFunction(
  () =>
    require("./services/get-pockets-with-balances.service")
      .getPocketsWithBalances,
) as typeof import("./services/get-pockets-with-balances.service").getPocketsWithBalances;

export const requirePocketForAccount = deferFunction(
  () => require("./services/pocket-rules").requirePocketForAccount,
) as typeof import("./services/pocket-rules").requirePocketForAccount;

export const requireAccount = deferFunction(
  () => require("./services/account-rules").requireAccount,
) as typeof import("./services/account-rules").requireAccount;

export const savePocket = deferFunction(
  () => require("./services/save-pocket.service").savePocket,
) as typeof import("./services/save-pocket.service").savePocket;

export const clearAccountWorkspace = deferFunction(
  () =>
    require("./services/workspace-accounts.service").clearAccountWorkspace,
) as typeof import("./services/workspace-accounts.service").clearAccountWorkspace;

export const createInitialAccount = deferFunction(
  () =>
    require("./services/workspace-accounts.service").createInitialAccount,
) as typeof import("./services/workspace-accounts.service").createInitialAccount;

export const createRecommendedAccounts = deferFunction(
  () =>
    require("./services/workspace-accounts.service").createRecommendedAccounts,
) as typeof import("./services/workspace-accounts.service").createRecommendedAccounts;

export const createSampleAccounts = deferFunction(
  () =>
    require("./services/workspace-accounts.service").createSampleAccounts,
) as typeof import("./services/workspace-accounts.service").createSampleAccounts;

export const hasAccountWorkspaceData = deferFunction(
  () =>
    require("./services/workspace-accounts.service").hasAccountWorkspaceData,
) as typeof import("./services/workspace-accounts.service").hasAccountWorkspaceData;

export const countWorkspaceAccounts = deferFunction(
  () =>
    require("./services/workspace-accounts.service").countWorkspaceAccounts,
) as typeof import("./services/workspace-accounts.service").countWorkspaceAccounts;

export const getFirstActiveAccountId = deferFunction(
  () =>
    require("./services/workspace-accounts.service").getFirstActiveAccountId,
) as typeof import("./services/workspace-accounts.service").getFirstActiveAccountId;

export const setPocketArchived = deferFunction(
  () => require("./services/archive-pocket.service").setPocketArchived,
) as typeof import("./services/archive-pocket.service").setPocketArchived;

export const deleteAccountType = deferFunction(
  () => require("./services/delete-account-type.service").deleteAccountType,
) as typeof import("./services/delete-account-type.service").deleteAccountType;

export const deleteAccount = deferFunction(
  () => require("./services/delete-account.service").deleteAccount,
) as typeof import("./services/delete-account.service").deleteAccount;

export const canDeleteAccount = deferFunction(
  () => require("./services/can-delete-account.service").canDeleteAccount,
) as typeof import("./services/can-delete-account.service").canDeleteAccount;

export const isAccountInUse = deferFunction(
  () => require("./services/can-delete-account.service").isAccountInUse,
) as typeof import("./services/can-delete-account.service").isAccountInUse;

export type {
  InitialAccountInput,
  InitialAccountTemplate,
  SampleAccountIds,
} from "./services/workspace-accounts.service";
export { RECOMMENDED_ACCOUNT_IDS } from "./services/workspace-accounts.service";
export {
  SYSTEM_ACCOUNT_TYPE_IDS,
  FALLBACK_ACCOUNT_TYPE_BY_GROUP,
  isSystemOthersAccountTypeId,
} from "./constants/account-types.constants";
export { accountColor } from "./constants/account-appearance.constants";
export {
  openingAmountInput,
  parseOpeningAmount,
} from "./utils/account-input";
export type {
  Account,
  AccountType,
  AccountGroup,
  AccountListItem,
  CreditCardDetails,
  DeleteAccountTypeResult,
  Pocket,
  PocketInput,
  PocketListItem,
} from "./types/account.types";
export type { AccountPickerModalProps } from "./components/account-picker-modal";
export type { ResolvedAccountLocation } from "./services/resolve-account-location.service";
export type {
  FundGroup,
  FundGroupInput,
  FundGroupListItem,
  FundGroupMemberItem,
  FundGroupsWorkspace,
} from "./types/fund-group.types";
export type {
  BalanceSheetData,
  BalanceSheetGroupData,
  BalanceSheetAccountTypeGroup,
  BalanceSheetAccountItem,
  BalanceSheetPocketItem,
} from "./services/get-balance-sheet.service";
export type {
  CheckMaintainingBalanceInput,
  MaintainingBalanceCheckResult,
} from "./services/check-maintaining-balance.service";

export const getAccountImportCatalog = deferFunction(
  () => require("./services/import-accounts.service").getAccountImportCatalog,
) as typeof import("./services/import-accounts.service").getAccountImportCatalog;

export const createImportedAccount = deferFunction(
  () => require("./services/import-accounts.service").createImportedAccount,
) as typeof import("./services/import-accounts.service").createImportedAccount;

export const AccountTypePickerModal = deferComponent(
  () => require("./components/account-type-picker-modal").AccountTypePickerModal,
  "AccountTypePickerModal",
) as typeof import("./components/account-type-picker-modal").AccountTypePickerModal;

export const AccountTypeFormModal = deferComponent(
  () => require("./components/account-type-form-modal").AccountTypeFormModal,
  "AccountTypeFormModal",
) as typeof import("./components/account-type-form-modal").AccountTypeFormModal;

export const useAccountMutations = deferFunction(
  () => require("./hooks/use-account-mutations").useAccountMutations,
) as typeof import("./hooks/use-account-mutations").useAccountMutations;

export const saveAccountsCsvToDevice = deferFunction(
  () => require("./services/export-accounts-csv.service").saveAccountsCsvToDevice,
) as typeof import("./services/export-accounts-csv.service").saveAccountsCsvToDevice;

export const shareAccountsCsv = deferFunction(
  () => require("./services/export-accounts-csv.service").shareAccountsCsv,
) as typeof import("./services/export-accounts-csv.service").shareAccountsCsv;

export { AccountCsvExportCancelledError } from "./services/export-accounts-csv.service";

export const AccountSearchBox = deferComponent(
  () => require("./components/account-search-box").AccountSearchBox,
  "AccountSearchBox",
) as typeof import("./components/account-search-box").AccountSearchBox;

export const searchAccounts = deferFunction(
  () => require("./services/search-accounts.service").searchAccounts,
) as typeof import("./services/search-accounts.service").searchAccounts;

export const searchPockets = deferFunction(
  () => require("./services/search-accounts.service").searchPockets,
) as typeof import("./services/search-accounts.service").searchPockets;

export type {
  AccountSearchResult,
  PocketSearchResult,
} from "./services/search-accounts.service";

export const countAccountsByCurrencyCode = deferFunction(
  () =>
    require("./services/currency-usage.service").countAccountsByCurrencyCode,
) as typeof import("./services/currency-usage.service").countAccountsByCurrencyCode;

export const getAccountCurrencyCodes = deferFunction(
  () => require("./services/currency-usage.service").getAccountCurrencyCodes,
) as typeof import("./services/currency-usage.service").getAccountCurrencyCodes;
