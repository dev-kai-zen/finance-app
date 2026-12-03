import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const language = {
  helpTitle: "Tungkol sa Wika",
  helpMessage:
    "Piliin ang wikang gagamitin sa navigation at mga setting. Ang default ng system ay sumusunod sa wika ng device kapag may suportadong translation.",
  searchPlaceholder: "Maghanap ng wika",
  searchAccessibility: "Maghanap ng wika",
  systemDefault: "Default ng system",
  systemDefaultDescription: "Kasalukuyang %{language}",
  selectedAccessibility: "%{language}, napili",
  optionAccessibility: "Gamitin ang %{language}",
  moreComingSoon: "Mas marami pang wika ang paparating.",
  noResultsTitle: "Walang nahanap na wika",
  noResultsDescription: "Subukan ang ibang pangalan ng wika o locale code.",
  saveErrorMessage: "Hindi ma-save ang napili mong wika. Pakisubukan muli.",
} satisfies TranslationCatalogShape<TranslationCatalog["language"]>;
