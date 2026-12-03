import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const transactions = {
  saveRecord: "I-save ang Rekord",
  savingRecord: "Nagsi-save...",
  budgetWarningCheckFailed: "Hindi masuri ang mga badyet. Pakisubukang i-save muli.",
  budgetWarningTitle: "Lumampas sa Badyet",
  budgetWarningMultiple: "Lalampas sa limitasyon ang %{count} badyet.",
  budgetWarningDescription: "Lalampas ang %{category} sa badyet nito para sa %{period} dahil sa gastos na ito.",
  budgetWarningLimit: "Limitasyon ng Badyet",
  budgetWarningCurrent: "Kasalukuyang Gastos",
  budgetWarningExpense: "Gastos na Ito",
  budgetWarningNewTotal: "Bagong Kabuuan",
  budgetWarningOverBy: "Sobra ng",
  budgetWarningProceed: "Magpatuloy Pa Rin",
  budgetWarningCancel: "Kanselahin at Baguhin",
  budgetWarningDismiss: "Isara ang babala sa badyet",
  categoryShare: "Bahagi ng kategorya: %{amount}",
  categoryScopeHint: "Mga bahagi ng kategorya ang batayan ng kabuuan bawat araw. Buong transaksyon ang halaga sa bawat hanay.",
  scrollToTop: "Mag-scroll sa itaas",
  swipeDelete: "Tanggalin",
  swipeDuplicate: "Kopyahin",
  speedDialForm: "Manwal na Entry",
  speedDialChat: "Makipag-chat kay Kai",
  exportSavedTitle: "Nai-save sa device",
  exportSavedMessage: "Nai-save ang %{fileName} sa napili mong folder.",
  exportEmptyTitle: "Walang mai-export",
  exportEmptyMessage:
    "Baguhin ang iyong mga filter o magtala muna ng mga transaksyon.",
  exportFailedTitle: "Nabigo ang pag-export",
  exportFailedMessage: "Hindi ma-export ang mga transaksyon.",
  transferFeeTitle: "Bayad sa Paglilipat",
  transferFeeHelpMessage:
    "Magbawas ng agarang bayad sa transaksyon (hal. InstaPay, GCash, bank charges).",
  transferTypeLockedHint: "Hindi maaaring baguhin ang uri ng transfer.",
  feeTypeLockedHint: "Hindi maaaring baguhin ang uri ng bayad sa transfer.",
  cannotConvertToTransfer:
    "Hindi maaaring i-convert ang kasalukuyang transaksyon sa isang transfer.",
  cannotConvertFromTransfer:
    "Hindi maaaring i-convert ang kasalukuyang transfer sa kita o gastos.",
  transferReceivedTitle: "Halagang Matatanggap",
  transferReceivedCustomHint: "Custom na halaga ng palitan • Pindutin para i-edit",
  transferReceivedEstimatedHint: "Tantiya ayon sa market rate • Pindutin para i-edit",
  transferReceivedEditButton: "I-edit",
  transferReceivedResetRate: "I-reset",
  quickPresetNoSplits:
    "Hindi sinusuportahan ng Quick Presets ang mga split na transaksyon.",
  quickPresetNoCrossCurrency:
    "Hindi sinusuportahan ng Quick Presets ang transfer na magkaiba ang currency.",
  quickPresetAccountCurrencyNote:
    "Maitatala ang halaga ng preset sa currency ng account (%{currency}).",
} satisfies TranslationCatalogShape<TranslationCatalog["transactions"]>;

export const transactionForm = {
  customizeFieldsTitle: "I-customize ang mga field",
  customizeFieldsSubtitle:
    "Laging nandiyan ang amount, account, category, at date sa form.",
  alwaysOn: "Laging naka-on",
  fields: {
    amount: "Halaga",
    account: "Account",
    category: "Kategorya",
    date: "Petsa",
    transactionName: "Pangalan ng transaksyon",
    attachments: "Mga attachment",
    split: "Split transaction",
    installments: "Mga installment",
    labels: "Mga label",
    note: "Note",
    quickPresets: "Quick Presets",
    exactTime: "Eksaktong oras",
  },
} satisfies TranslationCatalogShape<TranslationCatalog["transactionForm"]>;

export const transactionsWalkthrough = {
  introTitle: "Maligayang pagdating sa Mga Transaksyon!",
  introSubtitle: "Ang iyong detalyadong talaan sa pananalapi",
  introMessage:
    "Maghanap, mag-filter, at subaybayan ang lahat ng iyong kita, gastusin, at transfer nang madali. Nais mo ba ng mabilisang walkthrough?",
  stepSearchTitle: "Maghanap ng Transaksyon",
  stepSearchDesc:
    "Mabilis na maghanap ng transaksyon gamit ang tala, tatanggap, kategorya, account, o halaga.",
  stepFilterTitle: "I-filter ang mga Transaksyon",
  stepFilterDesc:
    "Buksan ang mga advanced filter para limitahan ayon sa petsa, account, kategorya, uri, o tags.",
  stepSortDateTitle: "I-sort ayon sa Petsa",
  stepSortDateDesc:
    "I-sort ayon sa petsa mula pinakabago hanggang pinakaluma, at pindutin muli para unahin ang pinakaluma.",
  stepSortAmountTitle: "I-sort ayon sa Halaga",
  stepSortAmountDesc:
    "I-sort ayon sa halaga mula pinakamalaki hanggang pinakamaliit, at pindutin muli para unahin ang pinakamaliit.",
  stepSortOrderTitle: "Direksyon ng Pag-sort",
  stepSortOrderDesc:
    "Magpalit sa pagitan ng pababa (pinakabago/pinakamalaki muna) at pataas (pinakaluma/pinakamaliit muna).",
  stepViewModeTitle: "Detalyado at Simpleng View",
  stepViewModeDesc:
    "Magpalit sa pagitan ng Compact mode para sa siksik na listahan at Detalyadong mode para sa buong detalye.",
  stepScheduledTitle: "Naka-iskedyul na Transaksyon",
  stepScheduledDesc:
    "Tingnan ang paparating at paulit-ulit na mga transaksyon para manatiling updated sa mga bayarin.",
  stepTrashTitle: "Basurahan ng Transaksyon",
  stepTrashDesc:
    "Ligtas na suriin ang mga tinanggal na transaksyon. Maaari mong ibalik ang mga aksidenteng nabura o tuluyang linisin ang basurahan.",
  stepExportTitle: "I-export sa CSV",
  stepExportDesc:
    "I-export ang iyong kasaysayan bilang malinis na CSV spreadsheet para maibahagi o mai-save sa iyong device.",
  stepFirstItemTitle: "Item ng Transaksyon",
  stepFirstItemDesc:
    "I-tap ang anumang transaksyon para tingnan ang buong detalye o i-edit ito. Mag-swipe pakaliwa para sa mabilisang aksyon tulad ng Duplicate o Delete.",
  stepFabTitle: "Magtala ng Transaksyon",
  stepFabDesc:
    "I-tap ang (+) button anumang oras para magtala ng bagong gastos, kita, o transfer. Handa ka na!",
} satisfies TranslationCatalogShape<TranslationCatalog["transactionsWalkthrough"]>;

export const transactionFormWalkthrough = {
  introTitle: "Magtala ng Transaksyon",
  introSubtitle: "Subaybayan ang kita, gastos, o paglipat",
  introMessage:
    "Magtala ng halaga, kategorya, account, resibo, tag, at tala nang madali. Nais mo ba ng mabilisang walkthrough sa form na ito?",
  stepPresetsTitle: "Quick Presets",
  stepPresetsDesc:
    "Isang tapik na template para sa mga madalas na transaksyon. Agad na pupunan ang pangalan, account, halaga, at kategorya.",
  stepCustomizeTitle: "I-customize ang mga Field",
  stepCustomizeDesc:
    "Pumili kung aling mga field ang ipapakita o itatago sa form upang mapabilis ang iyong pagtatala.",
  stepTypePickerTitle: "Uri ng Transaksyon",
  stepTypePickerDesc:
    "Pumili sa pagitan ng Gastos, Kita, o Paglipat (Transfer) depende sa daloy ng pera.",
  stepNameTitle: "Pangalan ng Transaksyon",
  stepNameDesc:
    "Ilagay ang tindahan, pinagbayaran, o pamagat (hal. Supermarket, Sahod, Kape).",
  stepAttachmentTitle: "Resibo at Kalakip",
  stepAttachmentDesc:
    "Maglakip ng larawan ng resibo, resibo sa pagbili, o garantiya nang direkta sa transaksyong ito.",
  stepDateTitle: "Petsa ng Transaksyon",
  stepDateDesc:
    "Itakda ang petsa sa kalendaryo kung kailan naganap ang transaksyon.",
  stepTimeTitle: "Eksaktong Oras",
  stepTimeDesc:
    "Itala ang eksaktong oras at minuto para sa tumpak na pagkakasunod-sunod ng mga tala.",
  stepAmountTitle: "Halaga",
  stepAmountDesc:
    "I-tap upang buksan ang calculator keypad at kuwentahin o ilagay ang halaga ng transaksyon.",
  stepCurrencyTitle: "Tagapili ng Currency",
  stepCurrencyDesc:
    "Magpalit ng currency kapag gumagastos ng banyagang salapi sa paglalakbay o pamimili.",
  stepAccountTitle: "Account at Pocket",
  stepAccountDesc:
    "Piliin ang pinanggalingan o patutunguhang account at opsyonal na virtual pocket.",
  stepCategoryTitle: "Kategorya",
  stepCategoryDesc:
    "Ikategorya ang iyong transaksyon upang masubaybayan kung saan napupunta ang iyong pera.",
  stepSplitTitle: "Hatiin ayon sa Kategorya",
  stepSplitDesc:
    "Paghahati-hatiin ang isang resibo o bayarin sa iba't ibang kategorya na may sariling halaga.",
  stepLabelsTitle: "Mga Label at Tag",
  stepLabelsDesc:
    "Magdagdag ng mga tag (#bakasyon, #tax-deductible, #proyekto) para sa pagsubaybay.",
  stepNoteTitle: "Tala at Memo",
  stepNoteDesc:
    "Magdagdag ng opsyonal na tala, paalala, o konteksto para sa hinaharap na sanggunian.",
  stepCancelTitle: "Kanselahin",
  stepCancelDesc:
    "Ibasura ang kasalukuyang mga pagbabago at isara ang form nang hindi nagse-save.",
  stepSaveTitle: "I-save ang Tala",
  stepSaveDesc: "I-save agad ang iyong transaksyon sa iyong lokal na talaan.",
  stepCloseTitle: "Isara ang Form",
  stepCloseDesc:
    "Isara ang modal na ito kapag tapos ka na o nais mong lumabas.",
} satisfies TranslationCatalogShape<TranslationCatalog["transactionFormWalkthrough"]>;

export const presetFormWalkthrough = {
  stepNameTitle: "Pangalan ng Preset",
  stepNameDesc:
    "Maglagay ng pangalan para sa preset, tulad ng Pang-araw-araw na Kape o Pamasahe.",
  stepTypeTitle: "Uri ng Transaksyon",
  stepTypeDesc: "Pumili kung ito ay para sa gastusin o kita.",
  stepAmountTitle: "Halaga ng Preset",
  stepAmountDesc:
    "Maaari kang maglagay ng nakapirming halaga na kusa nang mapupuno.",
  stepDetailsTitle: "Kategorya at Account",
  stepDetailsDesc:
    "Ikabit ang kategorya at account para sa napakabilis na pagtatala.",
  stepSaveTitle: "I-save ang Preset",
  stepSaveDesc: "I-save upang magamit agad ang shortcut sa transaction form.",
} satisfies TranslationCatalogShape<TranslationCatalog["presetFormWalkthrough"]>;

export const txFilterWalkthrough = {
  stepDateTitle: "Saklaw ng Petsa",
  stepDateDesc:
    "Salain ang mga transaksyon ayon sa araw, linggo, buwan, o sariling saklaw ng petsa.",
  stepTypeTitle: "Mga Uri ng Transaksyon",
  stepTypeDesc: "Piliin kung gastusin, kita, o transfer ang nais makita.",
  stepAccountsTitle: "Mga Account at Kategorya",
  stepAccountsDesc:
    "Pumili ng isa o maraming account at kategorya upang paliitin ang listahan.",
  stepAmountTitle: "Saklaw ng Halaga",
  stepAmountDesc:
    "Maglagay ng pinakamababa at pinakamataas na halaga upang mahanap ang transaksyon.",
  stepApplyTitle: "Ilapat ang Salain",
  stepApplyDesc:
    "Ilapat ang mga filter upang makita agad ang mga napiling transaksyon.",
} satisfies TranslationCatalogShape<TranslationCatalog["txFilterWalkthrough"]>;
