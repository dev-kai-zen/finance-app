import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const language = {
  helpTitle: "Acerca del idioma",
  helpMessage:
    "Elige el idioma para la navegación y la configuración. El predeterminado del sistema sigue el idioma del dispositivo cuando hay una traducción compatible.",
  searchPlaceholder: "Buscar idiomas",
  searchAccessibility: "Buscar idiomas",
  systemDefault: "Predeterminado del sistema",
  systemDefaultDescription: "Actualmente %{language}",
  selectedAccessibility: "%{language}, seleccionado",
  optionAccessibility: "Usar %{language}",
  moreComingSoon: "Próximamente habrá más idiomas.",
  noResultsTitle: "No se encontraron idiomas",
  noResultsDescription: "Prueba otro nombre de idioma o código regional.",
  saveErrorMessage: "No se pudo guardar tu elección de idioma. Inténtalo de nuevo.",
} satisfies TranslationCatalogShape<TranslationCatalog["language"]>;
