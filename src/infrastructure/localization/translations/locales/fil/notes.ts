import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const notesScreen = {
  loadFailed: "Hindi ma-load ang mga tala.",
  deleteFailed: "Hindi matanggal ang talang ito. Subukang muli.",
} satisfies TranslationCatalogShape<TranslationCatalog["notesScreen"]>;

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
