import { en } from "./locales/en";
import { es } from "./locales/es";
import { fil } from "./locales/fil";
import type { TranslationCatalog, TranslationCatalogShape } from "./types";
import type { SupportedLocale } from "../types/localization.types";

export const translations = { en, es, fil } satisfies Record<
  SupportedLocale,
  TranslationCatalogShape<TranslationCatalog>
>;

export type { TranslationCatalog, TranslationCatalogShape, TranslationKey } from "./types";
