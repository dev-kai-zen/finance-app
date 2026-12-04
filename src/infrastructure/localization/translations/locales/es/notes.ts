import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const notesScreen = {
  loadFailed: "No se pudieron cargar las notas.",
  deleteFailed: "No se pudo eliminar esta nota. Inténtalo de nuevo.",
} satisfies TranslationCatalogShape<TranslationCatalog["notesScreen"]>;

export const notesWalkthrough = {
  introTitle: "¡Te damos la bienvenida a Notas!",
  introSubtitle: "Listas y notas financieras",
  introMessage:
    "Guarda listas de verificación, recibos, recordatorios e ideas financieras en un lugar organizado. ¿Te gustaría hacer un recorrido rápido?",
  stepEmptyCreateTitle: "Crea tu primera nota",
  stepEmptyCreateDesc:
    "Toca aquí para comenzar a capturar tus pensamientos, listas de verificación financieras, notas y fotos de recibos.",
  stepSearchTitle: "Buscar notas",
  stepSearchDesc:
    "Encuentra rápidamente cualquier nota buscando en títulos, listas de verificación o notas.",
  stepViewModeTitle: "Modo de visualización",
  stepViewModeDesc:
    "Alterna entre mosaicos cuadrados para una galería visual o una vista de lista compacta.",
  stepSortFilterTitle: "Filtro de modificación y orden",
  stepSortFilterDesc:
    "Ordena tus notas por fecha de última modificación (más reciente o más antigua) o alfabéticamente por título.",
  stepFirstItemTitle: "Vista previa y gestos de notas",
  stepFirstItemDesc:
    "Toca cualquier nota para ver o editar detalles. Cuando el modo de visualización sea lista, puedes deslizar hacia la izquierda para mostrar el botón de eliminar.",
  stepFabTitle: "Agregar nueva nota",
  stepFabDesc:
    "Toca el botón (+) en cualquier momento para crear una nueva nota con archivos adjuntos, etiquetas de color y opciones para fijar.",
} satisfies TranslationCatalogShape<TranslationCatalog["notesWalkthrough"]>;

export const noteEditorWalkthrough = {
  stepTitleTitle: "Título de la nota",
  stepTitleDesc:
    "Añade un título breve para organizar tus notas financieras o recordatorios.",
  stepContentTitle: "Contenido de la nota",
  stepContentDesc:
    "Escribe notas detalladas, planes financieros o listas de verificación.",
  stepColorTitle: "Código de color",
  stepColorDesc:
    "Elige un color para organizar visualmente notas relacionadas.",
  stepPinTitle: "Fijar al principio",
  stepPinDesc:
    "Mantén tus notas más importantes fijadas en la parte superior.",
  stepAttachmentsTitle: "Archivos adjuntos",
  stepAttachmentsDesc:
    "Adjunta fotos de recibos, facturas o garantías directamente a esta nota.",
  stepSaveTitle: "Guardar nota",
  stepSaveDesc:
    "Toca la marca de verificación para guardar tu nota de forma segura.",
} satisfies TranslationCatalogShape<TranslationCatalog["noteEditorWalkthrough"]>;
