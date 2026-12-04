import { deferComponent, deferFunction } from "@/utils/deferred-module";

// Components
export const LabelBadge = deferComponent(
  () => require("./components/label-badge").LabelBadge,
  "LabelBadge",
) as typeof import("./components/label-badge").LabelBadge;
export const LabelPickerModal = deferComponent(
  () => require("./components/label-picker-modal").LabelPickerModal,
  "LabelPickerModal",
) as typeof import("./components/label-picker-modal").LabelPickerModal;
export const LabelsManagerModal = deferComponent(
  () => require("./components/labels-manager-modal").LabelsManagerModal,
  "LabelsManagerModal",
) as typeof import("./components/labels-manager-modal").LabelsManagerModal;
export const LabelFormModal = deferComponent(
  () => require("./components/label-form-modal").LabelFormModal,
  "LabelFormModal",
) as typeof import("./components/label-form-modal").LabelFormModal;

// Hooks
export const useLabels = deferFunction(
  () => require("./hooks/use-labels").useLabels,
) as typeof import("./hooks/use-labels").useLabels;
export const useLabelMutations = deferFunction(
  () => require("./hooks/use-label-mutations").useLabelMutations,
) as typeof import("./hooks/use-label-mutations").useLabelMutations;

// Services (Public cross-module interface)
export const createLabel = deferFunction(
  () => require("./services/create-label.service").createLabel,
) as typeof import("./services/create-label.service").createLabel;
export const updateLabel = deferFunction(
  () => require("./services/update-label.service").updateLabel,
) as typeof import("./services/update-label.service").updateLabel;
export const deleteLabel = deferFunction(
  () => require("./services/delete-label.service").deleteLabel,
) as typeof import("./services/delete-label.service").deleteLabel;
export const clearLabelWorkspace = deferFunction(
  () => require("./services/delete-label.service").clearLabelWorkspace,
) as typeof import("./services/delete-label.service").clearLabelWorkspace;
export const reorderLabels = deferFunction(
  () => require("./services/reorder-labels.service").reorderLabels,
) as typeof import("./services/reorder-labels.service").reorderLabels;
export const assignTransactionLabels = deferFunction(
  () =>
    require("./services/assign-transaction-labels.service")
      .assignTransactionLabels,
) as typeof import("./services/assign-transaction-labels.service").assignTransactionLabels;
export const getLabelsByTransactionIds = deferFunction(
  () =>
    require("./services/get-transaction-labels.service")
      .getLabelsByTransactionIds,
) as typeof import("./services/get-transaction-labels.service").getLabelsByTransactionIds;
export const getLabelsForTransaction = deferFunction(
  () =>
    require("./services/get-transaction-labels.service")
      .getLabelsForTransaction,
) as typeof import("./services/get-transaction-labels.service").getLabelsForTransaction;

// Repositories
export {
  listLabels,
  findLabelById,
  findLabelsByIds,
  findLabelByName,
} from "./repositories/labels.repository";

// Types
export type {
  Label,
  NewLabel,
  CreateLabelInput,
  UpdateLabelInput,
  LabelBadgeItem,
} from "./types/label.types";

export const createImportLabelCatalog = deferFunction(
  () =>
    require("./services/resolve-import-labels.service").createImportLabelCatalog,
) as typeof import("./services/resolve-import-labels.service").createImportLabelCatalog;
export const resolveImportLabels = deferFunction(
  () =>
    require("./services/resolve-import-labels.service").resolveImportLabels,
) as typeof import("./services/resolve-import-labels.service").resolveImportLabels;
export type { ImportLabelCatalog } from "./services/resolve-import-labels.service";
export const searchLabels = deferFunction(
  () => require("./services/search-labels.service").searchLabels,
) as typeof import("./services/search-labels.service").searchLabels;
export type { LabelSearchResult } from "./services/search-labels.service";
