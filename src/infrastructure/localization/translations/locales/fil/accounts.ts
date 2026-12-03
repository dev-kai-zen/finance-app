import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const accounts = {
  expand: "I-expand",
  collapse: "I-collapse",
  expandAll: "I-expand Lahat",
  collapseAll: "I-collapse Lahat",
  exportCsv: "I-export ang CSV",
  exportSavedTitle: "Nai-save sa device",
  exportSavedMessage: "Ang %{fileName} ay na-save sa napiling folder.",
  exportEmptyTitle: "Walang mai-export",
  exportEmptyMessage: "Gumawa muna ng account bago mag-export.",
  exportFailedTitle: "Bigo ang pag-export",
  exportFailedMessage: "Hindi ma-export ang mga account.",
  saveToDevice: "I-save sa device",
  saveToDeviceDesc: "Pumili ng folder sa Files o Downloads",
  share: "Ibahagi",
  shareDesc: "Ipadala sa ibang app o cloud storage",
  addNewAccountType: "Magdagdag ng bagong uri ng account",
  accountTypeSetupTitle: "Setup ng Uri ng Account",
  newAccountType: "Bagong Uri ng Account",
  editAccountType: "I-edit ang Uri ng Account",
  typeDetails: "Mga Detalye ng Uri",
  selectTypeIcon: "Pumili ng Icon ng Uri",
  reorderTypesTitle: "Ayusin ang %{group}",
  assetTypes: "Mga Uri ng Asset",
  liabilityTypes: "Mga Uri ng Liability",
  deleteTypeTitle: 'Burahin ang "%{name}"?',
  cannotDeleteTypeTitle: "Hindi Mabura ang Uri ng Account",
  unableToDeleteType: "Hindi mabura ang uri ng account",
  unableToUpdateTypes: "Hindi ma-update ang mga uri ng account",
  emptyTypes: "Walang uri ng account sa grupong ito.",
} satisfies TranslationCatalogShape<TranslationCatalog["accounts"]>;

export const accountsWalkthrough = {
  introTitle: "Maligayang pagdating sa Mga Account!",
  introSubtitle: "Ang iyong buong portfolio sa pananalapi",
  introMessage:
    "Ayusin ang iyong mga cash wallet, bank account, investments, at credit cards sa iisang lugar. Nais mo ba ng mabilisang walkthrough?",
  stepArchivedTitle: "Mga Naka-archive na Account",
  stepArchivedDesc:
    "Tingnan ang lahat ng naka-archive na account at pockets. Ligtas itong nakatago at maaaring ibalik anumang oras.",
  stepFundGroupsTitle: "Mga Grupo ng Pondo",
  stepFundGroupsDesc:
    "Pagsama-samahin ang mga account sa custom na grupo (gaya ng Emergency Fund, Negosyo, o Ipon) para masubaybayan ang kabuuang balanse.",
  stepSearchTitle: "Maghanap ng Account",
  stepSearchDesc:
    "Mabilis na maghanap at mag-filter ng account gamit ang pangalan.",
  stepExportTitle: "I-export ang mga Account",
  stepExportDesc:
    "I-export ang iyong mga balanse sa account at pockets sa isang CSV spreadsheet file para i-save sa iyong device o ibahagi.",
  stepCollapseExpandTitle: "I-collapse at I-expand ang mga Grupo",
  stepCollapseExpandDesc:
    "Mabilis na i-expand o i-collapse ang lahat ng grupo ng account nang sabay-sabay para sa mas malinis at buod na pagtingin sa iyong mga balanse.",
  stepAssetsTitle: "Pangkalahatang-ideya ng Assets",
  stepAssetsDesc:
    "Tingnan ang iyong mga positibong account—tulad ng bangko, cash, e-wallets, at pockets—kasama ang kabuuang halaga.",
  stepLiabilitiesTitle: "Pangkalahatang-ideya ng Liabilities",
  stepLiabilitiesDesc:
    "Subaybayan ang mga utang, credit card, at bayarin para malinaw ang iyong mga obligasyon.",
  stepFabTitle: "Menu ng mga Account",
  stepFabDesc:
    "I-tap ang (+) action button para magbukas ng menu kung saan makakapagdagdag ng bagong account o makakapag-ayos ng mga uri nito.",
  stepSheetTitle: "Aksyon para sa Account",
  stepSheetDesc:
    "Pumili kung magdadagdag ng bagong account o mag-aayos ng mga grupo at kategorya. I-tap ang Tapos para matapos ang tour!",
  actionAddAccount: "Magdagdag ng Bagong Account",
  actionAddAccountDesc:
    "Gumawa ng bagong account sa bangko, cash, wallet, o puhunan na may panimulang balanse.",
  actionManageTypes: "Pag-setup ng Uri ng Account",
  actionManageTypesDesc:
    "I-configure ang mga custom na uri ng account sa assets at liabilities.",
} satisfies TranslationCatalogShape<TranslationCatalog["accountsWalkthrough"]>;

export const accountFormWalkthrough = {
  introTitle: "Setup ng Bagong Account",
  introSubtitle: "Lumikha at i-configure ang iyong account",
  introMessage:
    "I-set up ang pangalan, uri, panimulang balanse, pera, at virtual pockets. Nais mo ba ng mabilisang walkthrough sa form na ito?",
  stepNameTitle: "Pangalan ng Account",
  stepNameDesc:
    "Magbigay ng malinaw na pangalan tulad ng Checking, Pangunahing Ipon, o Cash Wallet.",
  stepNoteTitle: "Tala at Karagdagang Detalye",
  stepNoteDesc:
    "Magdagdag ng opsyonal na konteksto, account number, o paalala para sa account na ito.",
  stepTypeTitle: "Uri at Grupo ng Account",
  stepTypeDesc:
    "Pumili kung ito ay Asset (bangko, pera, puhunan) o Liability (credit card, utang).",
  stepIconTitle: "Icon ng Account",
  stepIconDesc:
    "Pumili ng custom icon o gamitin ang default icon ng napiling uri ng account.",
  stepStartingBalanceTitle: "Panimulang Balanse",
  stepStartingBalanceDesc:
    "Itakda ang simulaing balanse sa araw ng pagbukas. I-tap upang buksan ang calculator.",
  stepCurrencyTitle: "Tagapili ng Currency",
  stepCurrencyDesc:
    "Pumili ng currency para sa account bago magsimulang magtala ng mga transaksyon.",
  stepMaintainingBalanceTitle: "Maintaining Balance",
  stepMaintainingBalanceDesc:
    "Subaybayan ang minimum na balanse upang makaiwas sa bayarin sa bangko.",
  stepEnablePocketsTitle: "Paganahin ang mga Pocket",
  stepEnablePocketsDesc:
    "Tamang-tama kung mayroon kang isang bank account na pinaghahatian! Halimbawa, kung ang iyong checking account ay may nakalaan para sa Gastusin, Emergency Fund, at Ipon, pinapahintulutan ka ng pockets na ihiwalay at subaybayan ang mga balanseng ito sa loob lamang ng isang account.",
  stepHideSelectionTitle: "Itago sa Pagpipilian",
  stepHideSelectionDesc:
    "Itago ang mga pansamantalang account sa araw-araw na listahan ng pagpipilian ng transaksyon.",
  stepHideReportsTitle: "Itago sa mga Ulat",
  stepHideReportsDesc:
    "Ihiwalay ang mga panlabas na pondo o deposito mula sa kabuuang net worth at mga ulat.",
  stepOpeningDateTitle: "Petsa ng Pagbukas",
  stepOpeningDateDesc:
    "Tukuyin kung kailan nagsimula ang account para sa tamang pagsubaybay sa kasaysayan.",
} satisfies TranslationCatalogShape<TranslationCatalog["accountFormWalkthrough"]>;

export const accountGroupSetupWalkthrough = {
  introTitle: "Setup ng Uri ng Account",
  introSubtitle: "Ayusin ang mga uri ng account",
  introMessage:
    "Pamahalaan ang mga pasadyang uri ng account sa assets at liabilities, at baguhin ang pagkakasunod-sunod. Nais mo ba ng mabilisang walkthrough?",
  stepClassificationPickerTitle: "Piliin ang Assets o Liabilities",
  stepClassificationPickerDesc:
    "Lumipat sa pagitan ng Assets (mga pag-aari) at Liabilities (mga utang).",
  stepReorderTitle: "Ayusin ang mga Uri",
  stepReorderDesc:
    "Baguhin ang ayos ng mga uri ng account ayon sa madalas mong tinitingnan.",
  stepNewGroupTitle: "Bagong Uri ng Account",
  stepNewGroupDesc:
    "Gumawa ng sariling uri ng account tulad ng E-Wallets o mga Raket/Negosyo.",
} satisfies TranslationCatalogShape<TranslationCatalog["accountGroupSetupWalkthrough"]>;

export const accountTypeFormWalkthrough = {
  introTitle: "Bagong Uri ng Account",
  introSubtitle: "Lumikha ng pasadyang uri ng account",
  introMessage:
    "Magtakda ng pasadyang uri ng account kasama ang klasipikasyon, icon, at kulay ng tema. Nais mo ba ng mabilisang walkthrough?",
  stepNameTitle: "Pangalan ng Uri",
  stepNameDesc:
    "Pangalanan ang uri na ito, tulad ng High-Yield Savings o Negosyo.",
  stepClassificationTitle: "Klasipikasyon",
  stepClassificationDesc:
    "Itakda bilang Asset (positibong yaman) o Liability (utang o bayarin).",
  stepIconTitle: "Icon ng Uri",
  stepIconDesc:
    "Pumili ng icon na kumakatawan sa uring ito sa iyong mga account at ulat.",
  stepColorTitle: "Kulay ng Tema",
  stepColorDesc:
    "Pumili ng natatanging kulay para madaling makilala ang uring ito.",
  stepCustomColorTitle: "Magdagdag ng Custom na Kulay",
  stepCustomColorDesc: "Gumawa at mag-save ng sarili mong hex color palette.",
  stepSaveTitle: "I-save ang Uri ng Account",
  stepSaveDesc:
    "I-tap ang checkmark upang i-save ang bagong uri ng account.",
} satisfies TranslationCatalogShape<TranslationCatalog["accountTypeFormWalkthrough"]>;

export const pocketFormWalkthrough = {
  stepNameTitle: "Pangalan ng Pocket",
  stepNameDesc:
    "Magbigay ng malinaw na pangalan para sa pocket, tulad ng Emergency Fund o Bakasyon.",
  stepDefaultExpenseTitle: "Default para sa Gastusin",
  stepDefaultExpenseDesc:
    "Kapag pinagana, ang mga bagong gastusin sa account na ito ay awtomatikong gagamit sa pocket na ito.",
  stepDefaultIncomeTitle: "Default para sa Kita",
  stepDefaultIncomeDesc:
    "Kapag pinagana, ang mga kita sa account na ito ay awtomatikong mapupunta sa pocket na ito.",
  stepSaveTitle: "I-save ang Pocket",
  stepSaveDesc:
    "I-save at simulan ang paggamit ng pocket na ito sa iyong account.",
} satisfies TranslationCatalogShape<TranslationCatalog["pocketFormWalkthrough"]>;
