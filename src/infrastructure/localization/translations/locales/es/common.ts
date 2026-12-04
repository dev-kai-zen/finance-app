import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const common = {
  enabled: "Activado",
  disabled: "Desactivado",
  cancel: "Cancelar",
  clear: "Borrar",
  close: "Cerrar",
  delete: "Eliminar",
  goBack: "Volver",
  keep: "Conservar",
  ok: "Aceptar",
  search: "Buscar",
  skipForNow: "Omitir por ahora",
  today: "Hoy",
  unsavedChangesTitle: "Cambios sin guardar",
  unsavedChangesMessage:
    "Tienes cambios sin guardar. ¿Qué deseas hacer antes de salir?",
  saveChanges: "Guardar cambios",
  dontSave: "No guardar",
  keepEditing: "Seguir editando",
  account: "Cuenta",
  uncategorized: "Sin categoría",
  retry: "Reintentar",
  sponsoredAdLabel: "Patrocinado",
} satisfies TranslationCatalogShape<TranslationCatalog["common"]>;
