import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const notesScreen = {
  loadFailed: "No se pudieron cargar las notas.",
  deleteFailed: "No se pudo eliminar esta nota. Inténtalo de nuevo.",
  loading: "Cargando notas...",
  emptyTitle: "Aún no hay notas",
  emptyDescription:
    "Guarda tus metas financieras, listas, notas y fotos de recibos.",
  emptyAction: "+ Crear la primera nota",
  noMatchTitle: "No hay notas coincidentes",
  noMatchDescription: 'No se encontraron notas que coincidan con "{{query}}".',
  noMatchClear: "Borrar búsqueda",
  fabAddA11y: "Agregar nota nueva",
  deleteTitle: "Eliminar nota",
  deleteMessage:
    '¿Seguro que quieres eliminar permanentemente "{{title}}"? Esta acción no se puede deshacer.',
  deleteFallbackTitle: "esta nota",
} satisfies TranslationCatalogShape<TranslationCatalog["notesScreen"]>;

export const notesSort = {
  searchA11y: "Buscar notas",
  searchPlaceholder: "Buscar notas...",
  clearSearchA11y: "Borrar búsqueda",
  tilesViewA11y: "Vista de mosaicos",
  tilesViewSelectedA11y: "Vista de mosaicos, seleccionada",
  tableViewA11y: "Vista de tabla",
  tableViewSelectedA11y: "Vista de tabla, seleccionada",
  sortOptionsA11y: "Opciones de orden",
  sortSheetTitle: "Ordenar notas por",
  sortModifiedNewest: "Última modificación (más reciente primero)",
  sortModifiedOldest: "Última modificación (más antigua primero)",
  sortTitleAsc: "Título (A → Z)",
  sortTitleDesc: "Título (Z → A)",
  chipModified: "Modificada",
  chipTitle: "Título",
} satisfies TranslationCatalogShape<TranslationCatalog["notesSort"]>;

export const notesRow = {
  noteA11y: "Nota: {{title}}",
  deleteA11y: "Eliminar {{title}}",
  deleteSwipeLabel: "Eliminar",
} satisfies TranslationCatalogShape<TranslationCatalog["notesRow"]>;

export const notesDates = {
  justNow: "Justo ahora",
  minutesAgo: "Hace {{count}} min",
  hoursAgo: "Hace {{count}} h",
  yesterday: "Ayer",
  daysAgo: "Hace {{count}} d",
} satisfies TranslationCatalogShape<TranslationCatalog["notesDates"]>;

export const notesEditor = {
  newTitle: "Nota nueva",
  editTitle: "Editar nota",
  goBackA11y: "Volver",
  pinNoteA11y: "Fijar nota",
  pinNoteSelectedA11y: "Fijar nota, fijada",
  deleteNoteA11y: "Eliminar nota",
  saveNoteA11y: "Guardar nota",
  saveButton: "Guardar",
  defaultColorA11y: "Color predeterminado (sin acento)",
  defaultColorSelectedA11y: "Color predeterminado (sin acento), seleccionado",
  customColorA11y: "Agregar color personalizado",
  accentColorSelectedA11y: "Color de acento, seleccionado",
  colorOptionA11y: "Color {{name}} ({{hex}})",
  legacyColorSelectedA11y: "Color de nota {{color}}, seleccionado",
  titleA11y: "Título de la nota",
  titlePlaceholder: "Título",
  contentA11y: "Contenido de la nota",
  contentPlaceholder:
    "Escribe tus ideas, metas financieras, listas o notas de recibos aquí...",
  titleRequired: "Introduce un título para la nota.",
  attachmentsRequirePro:
    "Los archivos adjuntos de fotos requieren Pro. Actualiza para guardar fotos nuevas o quítalas y guarda solo el texto.",
  saveFailed: "No se pudo guardar la nota.",
  deleteFailed: "No se pudo eliminar la nota.",
  deleteConfirmTitle: "Eliminar nota",
  deleteConfirmMessage:
    "¿Seguro que quieres eliminar permanentemente esta nota y sus archivos adjuntos? Esta acción no se puede deshacer.",
  noticeTitle: "Aviso",
} satisfies TranslationCatalogShape<TranslationCatalog["notesEditor"]>;

export const notesAttachments = {
  sectionTitle: "Fotos y archivos adjuntos",
  proBadge: "PRO",
  addPhotosA11y: "Agregar fotos",
  addPhotoButton: "Agregar foto",
  addEmptyA11y: "Agregar foto adjunta",
  emptyHint: "Adjunta fotos, recibos o documentos a esta nota",
  viewPhotoA11y: "Ver {{name}}",
  removePhotoA11y: "Quitar foto",
  sheetTitle: "Adjuntar foto",
  takePhoto: "Tomar foto",
  chooseFromLibrary: "Elegir de Fotos",
} satisfies TranslationCatalogShape<TranslationCatalog["notesAttachments"]>;

export const notesViewer = {
  fallbackTitle: "Adjunto",
  deleteImageA11y: "Eliminar imagen",
  closeA11y: "Cerrar visor de imágenes",
} satisfies TranslationCatalogShape<TranslationCatalog["notesViewer"]>;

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
    "Agrega un título breve para organizar tus pensamientos financieros, recibos o recordatorios.",
  stepContentTitle: "Contenido de la nota",
  stepContentDesc:
    "Escribe notas detalladas, planes financieros, listas o resúmenes de transacciones.",
  stepColorTitle: "Codificación por color",
  stepColorDesc:
    "Elige un color de acento para agrupar visualmente notas relacionadas en tu cuaderno.",
  stepPinTitle: "Fijar arriba",
  stepPinDesc:
    "Mantén tus notas más importantes fijadas en la parte superior.",
  stepAttachmentsTitle: "Archivos adjuntos",
  stepAttachmentsDesc:
    "Adjunta fotos de recibos, facturas o garantías directamente a esta nota.",
  stepSaveTitle: "Guardar nota",
  stepSaveDesc:
    "Toca la marca de verificación para guardar tu nota de forma segura.",
} satisfies TranslationCatalogShape<TranslationCatalog["noteEditorWalkthrough"]>;