import { deferComponent, deferFunction } from "@/utils/deferred-module";

export const CategoriesScreen = deferComponent(
  () => require("./screens/categories-screen").CategoriesScreen,
  "CategoriesScreen",
) as typeof import("./screens/categories-screen").CategoriesScreen;

export const CategoryGroupModal = deferComponent(
  () => require("./components/category-group-modal").CategoryGroupModal,
  "CategoryGroupModal",
) as typeof import("./components/category-group-modal").CategoryGroupModal;

export const SubcategoryModal = deferComponent(
  () => require("./components/subcategory-modal").SubcategoryModal,
  "SubcategoryModal",
) as typeof import("./components/subcategory-modal").SubcategoryModal;

export const CategoryPickerModal = deferComponent(
  () => require("./components/category-picker-modal").CategoryPickerModal,
  "CategoryPickerModal",
) as typeof import("./components/category-picker-modal").CategoryPickerModal;

export const CategoryFormModal = deferComponent(
  () => require("./components/category-form-modal").CategoryFormModal,
  "CategoryFormModal",
) as typeof import("./components/category-form-modal").CategoryFormModal;

export const useCategories = deferFunction(
  () => require("./hooks/use-categories").useCategories,
) as typeof import("./hooks/use-categories").useCategories;

export const reorderCategories = deferFunction(
  () => require("./services/reorder-categories.service").reorderCategories,
) as typeof import("./services/reorder-categories.service").reorderCategories;

export const requireCategory = deferFunction(
  () => require("./services/category-rules").requireCategory,
) as typeof import("./services/category-rules").requireCategory;

export const getCategory = deferFunction(
  () => require("./services/category-rules").getCategory,
) as typeof import("./services/category-rules").getCategory;

export const getDefaultExpenseCategoryId = deferFunction(
  () => require("./services/category-rules").getDefaultExpenseCategoryId,
) as typeof import("./services/category-rules").getDefaultExpenseCategoryId;

export const getCategoriesByIds = deferFunction(
  () => require("./services/category-rules").getCategoriesByIds,
) as typeof import("./services/category-rules").getCategoriesByIds;

export const getCategoryChildren = deferFunction(
  () => require("./services/category-rules").getCategoryChildren,
) as typeof import("./services/category-rules").getCategoryChildren;

export const getCategoryCatalog = deferFunction(
  () => require("./services/category-rules").getCategoryCatalog,
) as typeof import("./services/category-rules").getCategoryCatalog;

export const getCategoryCatalogMap = deferFunction(
  () => require("./services/category-rules").getCategoryCatalogMap,
) as typeof import("./services/category-rules").getCategoryCatalogMap;

export const clearCustomWorkspaceCategories = deferFunction(
  () =>
    require("./services/prepare-workspace-categories.service")
      .clearCustomWorkspaceCategories,
) as typeof import("./services/prepare-workspace-categories.service").clearCustomWorkspaceCategories;

export const prepareWorkspaceCategories = deferFunction(
  () =>
    require("./services/prepare-workspace-categories.service")
      .prepareWorkspaceCategories,
) as typeof import("./services/prepare-workspace-categories.service").prepareWorkspaceCategories;

export { DEFAULT_OTHERS_CATEGORY_IDS } from "./constants/categories.constants";
export { resolveDefaultTransactionCategoryId } from "./utils/resolve-default-transaction-category-id";
export { CategoryError, type CategoryErrorCode } from "./types/category-error";
export type { CategorySetup } from "./services/prepare-workspace-categories.service";
export type {
  Category,
  CategoryInput,
  CategoryType,
  CategoricalColorKey,
} from "./types/category.types";
export type { CategoryPickerModalProps } from "./components/category-picker-modal";

export const getCategoryImportCatalog = deferFunction(
  () => require("./services/import-categories.service").getCategoryImportCatalog,
) as typeof import("./services/import-categories.service").getCategoryImportCatalog;

export const resolveImportedCategory = deferFunction(
  () => require("./services/import-categories.service").resolveImportedCategory,
) as typeof import("./services/import-categories.service").resolveImportedCategory;

export const seedDefaultCategoriesIfEmpty = deferFunction(
  () => require("./services/seed-default-categories.service").seedDefaultCategoriesIfEmpty,
) as typeof import("./services/seed-default-categories.service").seedDefaultCategoriesIfEmpty;

export const searchCategories = deferFunction(
  () => require("./services/search-categories.service").searchCategories,
) as typeof import("./services/search-categories.service").searchCategories;

export type { CategorySearchResult } from "./services/search-categories.service";
