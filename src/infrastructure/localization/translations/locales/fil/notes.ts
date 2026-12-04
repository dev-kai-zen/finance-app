import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const notesScreen = {
  loadFailed: "Hindi ma-load ang mga tala.",
  deleteFailed: "Hindi matanggal ang talang ito. Subukang muli.",
  loading: "Nilo-load ang mga tala...",
  emptyTitle: "Wala Pang Tala",
  emptyDescription:
    "Itala ang iyong mga layunin sa pananalapi, checklist, memo, at larawan ng resibo.",
  emptyAction: "+ Gumawa ng Unang Tala",
  noMatchTitle: "Walang Tumugmang Tala",
  noMatchDescription: 'Walang tala na tumutugma sa "{{query}}".',
  noMatchClear: "I-clear ang Paghahanap",
  fabAddA11y: "Magdagdag ng bagong tala",
  deleteTitle: "Burahin ang Tala",
  deleteMessage:
    'Sigurado ka bang permanenteng buburahin ang "{{title}}"? Hindi na ito maibabalik.',
  deleteFallbackTitle: "talang ito",
} satisfies TranslationCatalogShape<TranslationCatalog["notesScreen"]>;

export const notesSort = {
  searchA11y: "Maghanap ng mga tala",
  searchPlaceholder: "Maghanap ng mga tala...",
  clearSearchA11y: "I-clear ang paghahanap",
  tilesViewA11y: "Tiles na view",
  tilesViewSelectedA11y: "Tiles na view, napili",
  tableViewA11y: "Table na view",
  tableViewSelectedA11y: "Table na view, napili",
  sortOptionsA11y: "Mga opsyon sa pag-sort",
  sortSheetTitle: "Ayusin ang mga Tala Ayon sa",
  sortModifiedNewest: "Huling Binago (Pinakabago Muna)",
  sortModifiedOldest: "Huling Binago (Pinakaluma Muna)",
  sortTitleAsc: "Pamagat (A → Z)",
  sortTitleDesc: "Pamagat (Z → A)",
  chipModified: "Binago",
  chipTitle: "Pamagat",
} satisfies TranslationCatalogShape<TranslationCatalog["notesSort"]>;

export const notesRow = {
  noteA11y: "Tala: {{title}}",
  deleteA11y: "Burahin ang {{title}}",
  deleteSwipeLabel: "Burahin",
} satisfies TranslationCatalogShape<TranslationCatalog["notesRow"]>;

export const notesDates = {
  justNow: "Ngayon lang",
  minutesAgo: "{{count}}m ang nakalipas",
  hoursAgo: "{{count}}h ang nakalipas",
  yesterday: "Kahapon",
  daysAgo: "{{count}}d ang nakalipas",
} satisfies TranslationCatalogShape<TranslationCatalog["notesDates"]>;

export const notesEditor = {
  newTitle: "Bagong Tala",
  editTitle: "I-edit ang Tala",
  goBackA11y: "Bumalik",
  pinNoteA11y: "I-pin ang tala",
  pinNoteSelectedA11y: "I-pin ang tala, naka-pin",
  deleteNoteA11y: "Burahin ang tala",
  saveNoteA11y: "I-save ang tala",
  saveButton: "I-save",
  defaultColorA11y: "Default na kulay (walang accent)",
  defaultColorSelectedA11y: "Default na kulay (walang accent), napili",
  customColorA11y: "Magdagdag ng custom na kulay",
  accentColorSelectedA11y: "Accent na kulay, napili",
  colorOptionA11y: "Kulay {{name}} ({{hex}})",
  legacyColorSelectedA11y: "Kulay ng tala {{color}}, napili",
  titleA11y: "Pamagat ng tala",
  titlePlaceholder: "Pamagat",
  contentA11y: "Nilalaman ng tala",
  contentPlaceholder:
    "Isulat ang iyong mga saloobin, layunin sa pera, checklist, o tala sa resibo dito...",
  titleRequired: "Maglagay ng pamagat ng tala.",
  attachmentsRequirePro:
    "Kailangan ng Pro para sa mga larawan. Mag-upgrade para ma-save ang mga bagong larawan, o alisin muna ang mga ito at i-save ang teksto.",
  saveFailed: "Hindi ma-save ang tala.",
  deleteFailed: "Hindi mabura ang tala.",
  deleteConfirmTitle: "Burahin ang Tala",
  deleteConfirmMessage:
    "Sigurado ka bang permanenteng buburahin ang talang ito at mga kalakip? Hindi na ito maibabalik.",
  noticeTitle: "Paunawa",
} satisfies TranslationCatalogShape<TranslationCatalog["notesEditor"]>;

export const notesAttachments = {
  sectionTitle: "Mga Larawan at Kalakip",
  proBadge: "PRO",
  addPhotosA11y: "Magdagdag ng mga larawan",
  addPhotoButton: "Magdagdag ng Larawan",
  addEmptyA11y: "Magdagdag ng larawan na kalakip",
  emptyHint: "Maglakip ng mga larawan, resibo, o dokumento sa talang ito",
  viewPhotoA11y: "Tingnan ang {{name}}",
  removePhotoA11y: "Alisin ang larawan",
  sheetTitle: "Maglakip ng Larawan",
  takePhoto: "Kumuha ng Larawan",
  chooseFromLibrary: "Pumili mula sa Mga Larawan",
} satisfies TranslationCatalogShape<TranslationCatalog["notesAttachments"]>;

export const notesViewer = {
  fallbackTitle: "Kalakip",
  deleteImageA11y: "Burahin ang larawan",
  closeA11y: "Isara ang image viewer",
} satisfies TranslationCatalogShape<TranslationCatalog["notesViewer"]>;

export const notesWalkthrough = {
  introTitle: "Maligayang pagdating sa Mga Tala!",
  introSubtitle: "Checklists at mga paalala sa pananalapi",
  introMessage:
    "Itala ang mga checklist, resibo, paalala, at mga ideya sa pananalapi sa isang organisadong lugar. Nais mo ba ng mabilisang walkthrough?",
  stepEmptyCreateTitle: "Gumawa ng Unang Tala",
  stepEmptyCreateDesc:
    "Pindutin dito upang simulan ang pagtatala ng iyong mga saloobin, financial checklist, memo, at mga larawan ng resibo.",
  stepSearchTitle: "Maghanap ng mga Tala",
  stepSearchDesc:
    "Mabilis na maghanap ng anumang tala sa pamamagitan ng paghahanap sa mga pamagat, checklist, o nilalaman.",
  stepViewModeTitle: "Mode ng Display",
  stepViewModeDesc:
    "Lumipat sa pagitan ng square tiles para sa visual na gallery o isang compact na listahan.",
  stepSortFilterTitle: "Filter sa Pagbabago at Pag-ayos",
  stepSortFilterDesc:
    "Isaayos ang iyong mga tala ayon sa huling petsa ng pagbabago (pinakabago o pinakaluma) o ayon sa alpabeto ayon sa pamagat.",
  stepFirstItemTitle: "Preview ng Tala at mga Galaw",
  stepFirstItemDesc:
    "Pindutin ang anumang tala upang tingnan o i-edit ang mga detalye. Kapag ang display mode ay listahan, maaari mo itong i-swipe pakaliwa upang lumabas ang delete button.",
  stepFabTitle: "Magdagdag ng Bagong Tala",
  stepFabDesc:
    "Pindutin ang (+) button anumang oras upang gumawa ng bagong tala na may mga attachment, kulay, at pin.",
} satisfies TranslationCatalogShape<TranslationCatalog["notesWalkthrough"]>;

export const noteEditorWalkthrough = {
  stepTitleTitle: "Pamagat ng Tala",
  stepTitleDesc:
    "Maglagay ng maikling pamagat para sa iyong pinansyal na tala o paalala.",
  stepContentTitle: "Nilalaman ng Tala",
  stepContentDesc: "Isulat ang mga detalye, plano sa pera, o listahan.",
  stepColorTitle: "Kulay ng Tala",
  stepColorDesc:
    "Pumili ng kulay upang pangkatin ang iyong mga kaugnay na tala.",
  stepPinTitle: "I-pin sa Itaas",
  stepPinDesc:
    "Panatilihin ang mahahalagang tala sa pinakatuktok para mabilis makita.",
  stepAttachmentsTitle: "Mga Kalakip na Larawan",
  stepAttachmentsDesc:
    "Maglakip ng litrato ng resibo, invoice, o warranty sa talang ito.",
  stepSaveTitle: "I-save ang Tala",
  stepSaveDesc: "I-tap ang checkmark upang i-save ang tala sa iyong device.",
} satisfies TranslationCatalogShape<TranslationCatalog["noteEditorWalkthrough"]>;