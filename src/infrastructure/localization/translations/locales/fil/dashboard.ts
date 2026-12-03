import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const dashboard = {
  greetingMorning: "Magandang umaga, %{name}",
  greetingAfternoon: "Magandang hapon, %{name}",
  greetingEvening: "Magandang gabi, %{name}",
  greetingNight: "Magandang gabi, %{name}",
  greetingMorningGeneric: "Magandang umaga",
  greetingAfternoonGeneric: "Magandang hapon",
  greetingEveningGeneric: "Magandang gabi",
  greetingNightGeneric: "Magandang gabi",
  quoteShuffle: "Bagong quote",
  dailyInspiration: "Pang-araw-araw na Inspirasyon",
  displayModeAccessibility: "Pumili ng istilo ng dashboard",
  displayModeTitle: "Dashboard display",
  displayModeSimple: "Simple",
  displayModeSimpleDescription:
    "Friendly na label tulad ng “Perang meron ka” at “Ginastos ngayong buwan.” Pareho pa rin ang net worth at monthly spending sa numbers.",
  displayModeDetailed: "Detalyado",
  displayModeDetailedDescription:
    "Karaniwang finance label na may net worth, total assets, at liabilities.",
  moneyYouHave: "Perang meron ka",
  spentThisMonth: "Ginastos ngayong buwan",
  firstExpenseHint: "I-tap ang + para i-record ang unang gastos.",
  dismissHint: "Isara",
  promptQuickPresetsTitle: "Gusto mong ulit-ulitin ang mga gastos?",
  promptQuickPresetsMessage:
    "I-on ang pangalan ng transaksyon at Quick Presets para mas mabilis mag-fill ng form.",
  promptQuickPresetsAction: "I-on",
  promptTransfersTitle: "Naglilipat ng pera sa pagitan ng accounts?",
  promptTransfersMessage:
    "Maaari kang mag-record ng transfer sa pagitan ng accounts mula sa transaction form.",
  promptCreditCardsTitle: "Gumagamit ng credit card?",
  promptCreditCardsMessage:
    "I-on ang credit cards at installments para sa mga card purchase.",
  promptCreditCardsAction: "I-on",
  promptDismiss: "Hindi muna",
  walkthroughIntroBadge: "Unang beses mo ba rito?",
  walkthroughIntroTitle: "Maligayang pagdating sa iyong Dashboard!",
  walkthroughIntroSubtitle: "Ang iyong command center sa pananalapi",
  walkthroughIntroMessage:
    "Dito mo makikita ang iyong kabuuang net worth, mababantayan ang buwanang gastusin, at mapapamahalaan ang mga transaksyon. Maaari mo ring pindutin ang Sparkles (✨) button sa itaas anumang oras para sa guided tour.",
  walkthroughIntroStart: "Mag-tour",
  walkthroughIntroSkip: "I-explore mag-isa",
  walkthroughChip: "Guide",
  walkthroughSkip: "Laktawan",
  walkthroughNext: "Susunod",
  walkthroughBack: "Bumalik",
  walkthroughStartTx: "I-tap ang + sa ibaba para magsimula",
  walkthroughStepCount: "Hakbang %{current} ng %{total}",
  stepGreetingTitle: "Pagbati at Kasabihan",
  stepGreetingDesc:
    "Simulan ang araw na may personal na pagbati at gabay pinansyal. I-tap ang shuffle icon anumang oras para sa bagong kasabihan.",
  stepNetWorthTitle: "Kabuuang Net Worth",
  stepNetWorthDesc:
    "Ipinapakita rito ang iyong kabuuang financial snapshot—kinakalkula ang net worth (assets bawas liabilities) at ang history ng balance.",
  stepCollapseTitle: "I-collapse ang Chart",
  stepCollapseDesc:
    "I-tap ang chevron na ito anumang oras para itago o ilabas ang chart at makatipid sa espasyo.",
  stepSettingsTitle: "Display Settings",
  stepSettingsDesc:
    "I-customize ang itsura ng dashboard. I-tap ang Susunod para makita kung paano lumipat sa Simple at Detalyadong mode.",
  stepSettingsModalTitle: "Mga Opsyon sa Display",
  stepSettingsModalDesc:
    "Sa Simple mode, madaling basahin ang pera at gastusin. Sa Detalyado, buo ang assets at liabilities. Malilipat mo ito anumang oras!",
  stepQuickActionsTitle: "Mabilisang Aksyon",
  stepQuickActionsDesc:
    "Magtala ng gastos, kita, paglipat sa pagitan ng mga account, o makipag-usap kay Kai sa isang pindot lang.",
  stepCashflowTitle: "Buwanang Daloy ng Pera",
  stepCashflowDesc:
    "Subaybayan ang iyong buwanang kita laban sa gastos at makita ang iyong antas ng naipon sa isang sulyap.",
  stepAccountsTitle: "Pangkalahatang-ideya ng mga Account",
  stepAccountsDesc:
    "Tingnan ang iyong mga aktibong account at kasalukuyang balanse. I-tap ang Tingnan Lahat para pamahalaan ang iyong mga account.",
  stepTopCategoriesTitle: "Nangungunang Kategorya ng Gastos",
  stepTopCategoriesDesc:
    "Alamin kung saan napupunta ang iyong pera gamit ang visual progress bar. I-tap ang anumang kategorya upang makita ang mga transaksyon.",
  stepRecentTxTitle: "Kamakailang Transaksyon",
  stepRecentTxDesc:
    "Lalabas dito ang iyong mga bagong gastos, kita, at transfers. I-tap ang alinman para tingnan ang detalye o i-edit.",
  stepFabTitle: "I-record ang Unang Transaksyon",
  stepFabDesc:
    "I-tap ang (+) button dito para ilagay ang iyong pinakaunang transaksyon at simulan ang pagsubaybay!",
  congratulationsTitle: "🎉 Maligayang Bati!",
  congratulationsSubtitle: "Naitala ang Unang Transaksyon!",
  congratulationsMessage:
    "Nagawa mo ang unang hakbang sa pamamahala ng iyong pera. Bawat transaksyon ay maglalapit sa iyo sa iyong mga financial goals.",
  congratulationsButton: "Tingnan ang Dashboard",
  deleteTransactionTitle: "Burahin ang transaksyon?",
  deleteTransactionMessage:
    "Ililipat ang rekord na ito sa Basurahan. Maaari mo itong ibalik mamaya.",
  deleteTransactionError: "Hindi maalis ang transaksyon. Pakisubukan muli.",
  customizeHome: "I-customize ang Home",
  customizeModalTitle: "I-customize ang Home Screen",
  customizeModalSubtitle:
    "Piliin kung aling mga card ang lalabas sa iyong dashboard at ayusin ang pagkakasunod-sunod.",
  quickPresetsLabel: "1-Tap Layout Presets",
  sectionsOrderLabel: "Mga Card at Pagkakasunod-sunod",
  resetLayout: "Ibalik sa dati",
  presetCashflowFocus: "Tutok sa Cashflow",
  presetCashflowFocusDesc:
    "Inuuna ang buwanang kita, gastos, at mga pangunahing kategorya.",
  presetWealthOverview: "Yaman at Balanse",
  presetWealthOverviewDesc:
    "Itinatampok ang net worth, balanse ng account, at cashflow.",
  presetCompleteView: "Kumpletong Tanaw",
  presetCompleteViewDesc:
    "Ipinapakita ang lahat ng 6 na card sa iyong home screen.",
  presetMinimalist: "Minimalist",
  presetMinimalistDesc:
    "Maikling pagbati, buwanang cashflow, at kamakailang transaksyon.",
  widgetGreetingTitle: "Pagbati at Petsa",
  alwaysActive: "Palaging aktibo",
  widgetGreetingDesc:
    "Personal na pagbati at opsyonal na pang-araw-araw na quote.",
  widgetNetWorthTitle: "Net Worth at Balanse",
  widgetNetWorthDesc: "Chart ng balanse, kabuuang assets, at liabilities.",
  widgetCashflowTitle: "Buwanang Cashflow",
  widgetCashflowDesc:
    "Bar ng kita laban sa gastos ngayong buwan at savings rate.",
  widgetAccountsTitle: "Listahan ng Accounts",
  widgetAccountsDesc:
    "Mabilisang pahalang na card ng iyong mga aktibong account.",
  widgetTopCategoriesTitle: "Pinakamalaking Gastos",
  widgetTopCategoriesDesc: "Kung saan napunta ang pera mo ngayong buwan.",
  widgetRecentTxTitle: "Kamakailang Transaksyon",
  widgetRecentTxDesc:
    "Ang iyong pinakahuling naitalang kita, gastos, at transfer.",
  showDailyQuoteTitle: "Ipakita ang Daily Inspiration Quote",
  showDailyQuoteDesc:
    "Magpakita ng financial quote sa loob ng greeting card.",
  quoteColorsTitle: "Itsura ng Quote",
  quoteBgColor: "Kulay ng Background",
  quoteTextColor: "Kulay ng Text",
  themeDefault: "Default",
  resetToDefault: "I-reset ang Kulay",
  cashflowCardTitle: "Buwanang Cashflow",
  netCashflowLabel: "Net Cashflow",
  cashflowIncome: "Kita",
  cashflowExpenses: "Gastos",
  savingsRateBadge: "%{rate}% naipon",
  accountsCardTitle: "Mga Account",
  noAccountsYet: "Wala pang aktibong account.",
  topCategoriesCardTitle: "Pinakamalaking Gastos Ngayong Buwan",
  noSpendingThisMonth: "Wala pang naitalang gastos ngayong buwan.",
  viewAll: "Tingnan lahat",
  stepCustomizeHomeTitle: "I-customize ang Home Screen",
  stepCustomizeHomeDesc:
    "I-tap ito anumang oras para ipakita, itago, o ayusin ang pagkakasunod-sunod ng mga dashboard card at pumili ng layout preset.",
  customizeHelpTitle: "Tungkol sa I-customize ang Home Screen",
  customizeHelpMessage:
    "I-personalize ang iyong dashboard ayon sa gusto mong paraan ng pagsubaybay sa pera:\n\n• 1-Tap Layout Presets: Mabilis na lumipat sa Tutok sa Cashflow, Yaman at Balanse, Kumpletong Tanaw, o Minimalist.\n• Ipakita o Itago ang Card: Gamitin ang switch sa bawat card.\n• Ayusin ang Pagkakasunod-sunod: I-tap ang Ayusin para i-drag and drop o gamitin ang mga arrow.",
  reorderCards: "Ayusin",
  reorderCardsTitle: "Ayusin ang mga Card sa Dashboard",
  widgetQuickActionsTitle: "Mabilisang Aksyon",
  quickActionExpense: "Gastos",
  quickActionIncome: "Kita",
  quickActionTransfer: "Lipat",
  quickActionAi: "Tanungin si Kai",
  recentTransactionsTitle: "Mga Kamakailang Transaksyon",
  viewAllTransactionsAccessibility: "Tingnan ang lahat ng transaksyon",
  noRecentTransactions: "Wala pang naitalang transaksyon.",
  noRecentTransactionsHint:
    "Gamitin ang + button upang itala ang iyong unang transaksyon.",
  transferToAccount: "Paglipat sa %{account}",
  transactionFallback: "Transaksyon",
  viewTransactionAccessibility: "Tingnan ang transaksyon, %{title}",
  netWorth: "Net Worth",
  assets: "Ari-arian",
  liabilities: "Mga Utang",
  allYears: "Lahat ng Taon",
  hidden: "Nakatago",
  noPriorMonth: "Walang nakaraang buwan",
  hideNetWorthChart: "Itago ang tsart ng net worth",
  showNetWorthChart: "Ipakita ang tsart ng net worth",
  showPeriodHistory: "Ipakita ang kasaysayan ng net worth sa %{period}",
  selectPoint: "Piliin ang %{label}",
  netWorthChartAccessibility:
    "Tsart ng kasaysayan ng net worth na nagpapakita ng net worth, ari-arian, at mga utang",
  netWorthChartHint: "Binubuksan ang buong screen na view ng inspeksyon",
  inspectNetWorthChart: "Suriin ang tsart ng net worth",
  colorWhite: "Puti",
  colorDarkSlate: "Madilim na Slate",
  addCustomColor: "Magdagdag ng sariling kulay",
  recordNewTransaction: "Magtala ng bagong transaksyon",
} satisfies TranslationCatalogShape<TranslationCatalog["dashboard"]>;

export const customizeDashboardWalkthrough = {
  stepPreviewTitle: "Preview ng Dashboard",
  stepPreviewDesc:
    "Tingnan ang mga pagbabago habang inaayos mo ang iyong mga card.",
  stepCardsTitle: "Mga Card at Widget",
  stepCardsDesc:
    "I-on o i-off at i-drag upang baguhin ang pagkakasunod-sunod ng mga widget.",
  stepDoneTitle: "Tapos Na",
  stepDoneDesc:
    "I-save ang iyong mga pagbabago at bumalik sa iyong dashboard.",
} satisfies TranslationCatalogShape<TranslationCatalog["customizeDashboardWalkthrough"]>;

export const netWorthInspect = {
  title: "Kasaysayan ng Net Worth",
  growthTitle: "Paglago ng Net Worth",
  tapToInspect: "Pindutin ang tsart para suriin",
  inspectHint: "Pindutin o i-drag sa mga buwan para makita ang mga detalye",
  latestRecord: "Pinakabagong Tala",
  vsPrevious: "kumpara sa nakaraang buwan",
  noPriorData: "Unang tala",
  netWorth: "Kabuuang Net Worth",
  assets: "Kabuuang Ari-arian",
  liabilities: "Kabuuang Utang",
  noData: "Walang available na kasaysayan",
} satisfies TranslationCatalogShape<TranslationCatalog["netWorthInspect"]>;
