import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const common = {
  enabled: "Naka-on",
  disabled: "Naka-off",
  cancel: "Kanselahin",
  clear: "Burahin",
  close: "Isara",
  delete: "Burahin",
  goBack: "Bumalik",
  keep: "Panatilihin",
  ok: "OK",
  search: "Maghanap",
  skipForNow: "Laktawan muna",
  today: "Ngayon",
  unsavedChangesTitle: "Hindi Nai-save na Pagbabago",
  unsavedChangesMessage:
    "May mga pagbabago kang hindi pa nai-save. Ano ang nais mong gawin bago umalis?",
  saveChanges: "I-save ang Pagbabago",
  dontSave: "Huwag I-save",
  keepEditing: "Ipagpatuloy ang Pag-edit",
  account: "Account",
  uncategorized: "Walang kategorya",
  retry: "Subukan Muli",
  sponsoredAdLabel: "May Sponsor",
} satisfies TranslationCatalogShape<TranslationCatalog["common"]>;
