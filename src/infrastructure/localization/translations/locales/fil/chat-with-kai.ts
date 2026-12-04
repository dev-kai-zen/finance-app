import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const chatWithKai = {
  modalTitle: "Makipag-chat kay Kai",
  modalSubtitle: "Ang iyong matalinong kasama sa personal na pananalapi",
  settingsTitle: "Mga Setting ng Kai Chat",
  settingsSubtitle: "Isaayos kung paano itatala ang mga transaksyon",
  modeSectionTitle: "PARAAN NG PAGTALA NG TRANSAKSYON",
  modeReviewTitle: "Suriin Muna",
  modeReviewDesc:
    "Ihahanda ni Kai ang draft para suriin at kumpirmahin bago i-save.",
  modeReviewPill: "I-edit · I-save",
  modeAutoTitle: "Awtomatikong I-save",
  modeAutoDesc:
    "Agad na itatala ni Kai ang transaksyon habang nakikipag-chat. Maaaring i-edit o burahin anumang oras.",
  modeAutoPill: "I-edit · Burahin",
  recordedBadge: "Naitala",
  tapToEdit: "I-tap para I-edit",
  deleteButton: "Burahin",
  deleteConfirmTitle: "Burahin ang Transaksyon?",
  deleteConfirmMessage:
    "Sigurado ka bang nais mong burahin ang naitalang transaksyong ito?",
  deletedBadge: "Nabura",
  deletedNotice: "Nabura na ang transaksyon",
  transactionNotFound:
    "Hindi na available ang transaksyong ito upang i-edit.",
  manageKnowledgeLink: "Pamahalaan ang mga Keyword",
  inputPlaceholder:
    "hal. Nagastos ng 500 sa tanghalian sa McDonald's mula wallet",
  sectionTitle: "Mga Keyword (Kaalaman ng Kai Assistant)",
  bannerCategory:
    "Ang mga keyword na inilagay dito ay nagtuturo kay Kai na awtomatikong matukoy ang kategoryang ito kapag nagtala ka ng transaksyon sa chat.",
  bannerAccount:
    "Ang mga keyword na inilagay dito ay nagtuturo kay Kai na awtomatikong matukoy ang account na ito kapag nagtala ka ng transaksyon sa chat.",
  manageKeywords: "Mga Keyword sa Pagkilala",
  manageKeywordsSubtitle:
    "Magtakda ng mga keyword sa mga kategorya para sa wastong pagkilala",
  manageKeywordsAction: "Pamahalaan ang mga Keyword",
  addKeywordPlaceholder:
    "Magdagdag ng keyword (hal., boba, grab, netflix)...",
  addKeywordPlaceholderCategory:
    "Magdagdag ng keyword (hal. groceries, kape, grab)...",
  addKeywordPlaceholderAccount:
    "Magdagdag ng keyword (hal. payroll, pitaka, bpi)...",
  addKeywordButton: "Idagdag",
  keywordAdded: "Matagumpay na naidagdag ang keyword",
  keywordDeleted: "Natanggal ang keyword",
  keywordDuplicateInList: "Ang keyword na '%{keyword}' ay nasa listahan na",
  keywordAlreadyExists:
    "Ang keyword na '%{keyword}' ay nakatakda na sa '%{entity}'",
  resetDefaults: "Ibalik ang Default",
  resetDefaultsConfirm:
    "Sigurado ka bang nais mong ibalik ang mga default na keyword?",
  noKeywordsYet: "Wala pang naidagdag na mga keyword.",
  filterCategory: "Pumili ng Kategorya",
  knowledgeHubTitle: "Pamahalaan ang Kaalaman ni Kai",
  knowledgeHubSubtitle:
    "Turuan si Kai na matukoy ang mga aksyon, kategorya, at mga account",
  knowledgeLoadFailed:
    "Hindi ma-load ang bokabularyo ni Kai. Suriin ang iyong data at subukang muli.",
  selectorTitle: "Mga Keyword (Kaalaman ni Kai)",
  selectorSubtitle: "%{count} mga keyword",
  selectorSubtitleSingle: "1 keyword",
  selectorSaveFirstCategory:
    "I-save muna ang kategorya bago magdagdag ng mga keyword",
  selectorSaveFirstAccount:
    "I-save muna ang account bago magdagdag ng mga keyword",
  tabActions: "Mga Aksyon",
  tabCategories: "Mga Kategorya",
  tabAccounts: "Mga Account",
  tabMerchants: "Mga Merchant",
  subTabMerchants: "Mga Merchant",
  subTabMerchantKeywords: "Mga Keyword",
  actionExpense: "Gastos",
  actionIncome: "Kita",
  actionTransfer: "Paglipat",
  actionExpenseDescription:
    "Mga salitang nagpapahiwatig ng paggastos o paglabas ng pera",
  actionIncomeDescription:
    "Mga salitang nagpapahiwatig ng pagtanggap ng pera o kita",
  actionTransferDescription:
    "Mga salitang nagpapahiwatig ng paglilipat ng pera sa pagitan ng mga account",
  searchPlaceholder: "Maghanap...",
  addActionPlaceholder:
    "Magdagdag ng salitang aksyon (hal. bumili, bayad, pinadala)...",
  tableHeaderKeyword: "Keyword",
  tableHeaderLanguage: "Wika",
  tableHeaderActions: "Mga Aksyon",
  tableHeaderMerchant: "Merchant",
  tableHeaderCategory: "Kategorya",
  tableHeaderAccount: "Account",
  tableHeaderAliases: "Mga Alias",
  searchKeywordsPlaceholder: "Maghanap ng keyword o wika...",
  editKeywordTitle: "I-edit ang Keyword",
  saveChanges: "I-save ang mga Pagbabago",
  cancel: "Kanselahin",
  selectLanguage: "Wika",
  langAny: "Lahat",
  langEn: "Ingles",
  langFil: "Filipino",
  langEs: "Espanyol",
  changeCategory: "Palitan ang Kategorya",
  changeAccount: "Palitan ang Account",
  changeMerchant: "Palitan ang Merchant",
  selectCategoryPrompt:
    "Pumili ng kategorya upang makita at mapamahalaan ang mga keyword nito.",
  selectAccountPrompt:
    "Pumili ng account upang makita at mapamahalaan ang mga keyword nito.",
  selectMerchantPrompt:
    "Pumili ng merchant upang makita at mapamahalaan ang mga recognition keyword nito.",
  addKeywordPlaceholderMerchant:
    "Magdagdag ng alias (hal. mcdo, sbux, 711)...",
  addMerchantPlaceholder: "Pangalan ng merchant (hal. Starbucks, Shell)...",
  defaultCategory: "Default na Kategorya",
  defaultAccount: "Default na Account",
  noDefaultCategory: "Wala (Opsyonal)",
  noDefaultAccount: "Wala (Opsyonal)",
  optionalBadge: "Opsyonal",
  aliasesCount: "%{count} mga alias",
  aliasesCountSingle: "1 alias",
  editMerchantTitle: "I-edit ang Merchant",
  addMerchantTitle: "Magdagdag ng Merchant",
  deleteMerchantTitle: "Burahin ang Merchant",
  deleteMerchantConfirm:
    "Sigurado ka bang nais mong burahin ang '%{name}' at lahat ng mga recognition keyword nito?",
  deleteMerchantKeywordTitle: "Burahin ang Keyword",
  deleteMerchantKeywordConfirm:
    "Sigurado ka bang nais mong burahin ang keyword na ito?",
  deleteKeywordTitle: "Burahin ang Keyword",
  deleteKeywordConfirm:
    "Sigurado ka bang nais mong burahin ang '%{keyword}'?",
  deleteBtn: "Burahin",
  noKeywordsMatching: 'Walang nahanap na keyword para sa "%{query}"',
  helpModalTitle: "Tungkol sa Kaalaman ni Kai",
  helpModalSubtitle: "Kung paano kinikilala ni Kai ang iyong mga mensahe",
  helpActionsTitle: "Mga Keyword ng Aksyon",
  helpActionsDesc:
    "Ituro kay Kai kung anong mga salita ang gastusin (Expense), kita (Income), o paglipat ng pera sa pagitan ng mga account (Transfer).",
  helpCategoriesTitle: "Pagkilala sa Kategorya",
  helpCategoriesDesc:
    "Magdagdag ng mga keyword para sa mga app, tindahan, serbisyo, o brand (hal. Netflix, Grab, Starbucks). Kapag binanggit mo ang mga ito sa chat, awtomatikong pipiliin ni Kai ang tamang kategorya.",
  helpAccountsTitle: "Pagkilala sa Account",
  helpAccountsDesc:
    "Awtomatikong tinutukoy ni Kai ang Pangalan ng iyong Account bilang default (hal. 'gamit ang BDO' o 'mula GCash'). Kailangan lamang magdagdag ng mga keyword para sa mga palayaw o shortcut (hal. 'wallet' para sa 'Cash Wallet', o 'payroll' para sa 'BPI Savings').",
  helpMerchantsTitle: "Pagkilala sa Merchant at mga Default",
  helpMerchantsDesc:
    "Magdagdag ng mga tindahan, restaurant, o bayarin. Kinikilala ni Kai ang kanilang pangalan at mga alias, at awtomatikong pupunan ang default na kategorya at account kung hindi mo ito tinukoy sa chat.",
  helpLanguagesTitle: "Suporta sa Iba't Ibang Wika",
  helpLanguagesDesc:
    "Naiintindihan ni Kai ang natural na pakikipag-chat sa Ingles, Filipino, at Espanyol. Mag-chat nang natural tulad ng 'nagastos ng 200 sa tanghalian mula bdo' o 'nagbayad ng 500 gamit gcash'.",
  helpClose: "Naintindihan",
  unknownAccountError:
    "Hindi ko mahanap ang account na tumutugma sa '%{account}'. Pakitingnan ang pangalan ng iyong account o idagdag ito sa Kaalaman ni Kai.",
  pickerSelectCategory: "Pumili ng Kategorya",
  pickerSelectAccount: "Pumili ng Account",
  pickerSelectMerchant: "Pumili ng Merchant",
  pickerSearchCategory: "Maghanap ng kategorya...",
  pickerSearchAccount: "Maghanap ng account...",
  pickerSearchMerchant: "Maghanap ng merchant...",
  noCategoriesFound: "Walang nahanap na kategorya",
  noAccountsFound: "Walang nahanap na account",
  noMerchantsFound: "Walang nahanap na merchant",
  allCategories: "Lahat",
  selectCategory: "Pumili ng Kategorya:",
  browseAll: "I-browse Lahat",
  chooseCorrectAmount: "Piliin ang tamang halaga:",
  alwaysCategorizeAs:
    "Palagiang i-tag ang '%{keyword}' bilang '%{category}'?",
  yesAlways: "Oo, Palagi",
  justThisTime: "Ngayon lang",
  saveButton: "I-save",
  readyToRecord: "Handa nang itala",
  accountGroupAsset: "Asset",
  accountGroupLiability: "Pananagutan",
  a11yResetConversation: "I-reset ang usapan",
  a11yClose: "Isara",
  a11yDismissError: "I-dismiss ang error",
  a11ySendMessage: "Magpadala ng mensahe",
  a11yMessageInput: "I-type ang mensahe ng transaksyon",
  a11ySaveTransaction: "I-save ang transaksyon",
  a11yRetryMessage: "I-edit o subukang muli ang mensahe",
  a11yRetryMessageHint:
    "Ilalagay ang mensahe sa input field para sa pag-edit",
  a11yTrySuggestion: "Subukang mungkahi: %{prompt}",
  a11yTabActions: "Tab na Mga Aksyon",
  a11yTabCategories: "Tab na Mga Kategorya",
  a11yTabAccounts: "Tab na Mga Account",
  a11yTabMerchants: "Tab na Mga Merchant",
  a11yAddMerchant: "Magdagdag ng merchant",
  a11yAddKeyword: "Magdagdag ng keyword",
  a11yRestoreDefaults: "Ibalik ang default na keywords",
  a11yEditKeyword: "I-edit ang keyword",
  a11yDeleteKeyword: "Burahin ang keyword",
  a11yEditMerchant: "I-edit ang merchant",
  a11yDeleteMerchant: "Burahin ang merchant",
  a11yMerchantAliasesView: "%{count} alias, tingnan ang keywords",
  autoSaveSkippedDuplicate:
    "May katulad na transaksyon na naitala kamakailan. Suriin muna ang card bago muling mag-save.",
  autoSaveFailed:
    "Hindi ma-auto-save. Gamitin ang Save sa card o i-tap ang Edit para suriin.",
} satisfies TranslationCatalogShape<TranslationCatalog["chatWithKai"]>;
