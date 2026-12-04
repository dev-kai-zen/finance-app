import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const reports = {
  tabs: {
    incomeExpense: "Kita at Gastos",
    balanceSheet: "Balance Sheet",
    cashFlow: "Daloy ng Pera",
    netWorth: "Paglago ng Net Worth",
    labelsSummary: "Buod ng mga Label",
  },
  presets: {
    prevVsToday: "Dulo ng Nakaraang Buwan vs Kasalukuyan",
    prevVsTodayDesc:
      "Ikumpara ang huling araw ng nakaraang buwan sa kasalukuyang balanse ngayon",
    mom: "Buwan-sa-Buwan (MoM)",
    momDesc:
      "Ikumpara ang katapusan ng nakaraang buwan sa katapusan ng napiling buwan",
    ytd: "Mula Simula ng Taon (YTD)",
    ytdDesc:
      "Ikumpara ang dulo ng nakaraang taon (Dis 31) sa kasalukuyang balanse ngayon",
    custom: "Pansadyang mga Petsa ng Cutoff",
    customDesc: "Pumili ng sariling Petsa A at Petsa B para sa paghahambing",
    last6m: "Huling 6 na Buwan",
    last12m: "Huling 12 Buwan",
    thisMonth: "Ngayong Buwan",
    lastMonth: "Nakaraang Buwan",
    last3m: "Huling 3 Buwan",
    last2y: "Huling 2 Taon (24M)",
  },
  dates: {
    today: "Ngayong Araw",
    lastMonth: "Nakaraang Buwan",
    dec31: "Dis 31",
    dateA: "Petsa A",
    dateB: "Petsa B",
    from: "Mula",
    to: "Hanggang",
  },
  empty: {
    noCashFlow: "Walang datos ng daloy ng pera para sa panahong ito.",
    noTransactions: "Walang nahanap na transaksyon para sa panahong ito.",
    noExpensesIncome: "Walang gastos o kita para sa panahong ito.",
    noHistoricalData: "Walang available na kasaysayan.",
    noAccountsFound: "Walang aktibong account sa kategoryang ito.",
  },
  loading: "Ikinakarga ang ulat...",
  loadingReports: "Ikinakarga ang mga ulat...",
  common: {
    comparisonPreset: "Paghahambing na Preset",
    selectComparisonPreset: "Pumili ng paghahambing na preset",
    selectPeriod: "Pumili ng panahon",
    period: "Panahon",
    changePeriod: "Pindutin para palitan ang panahon",
    changeComparison: "Palitan ang paghahambing",
    changeExpandCollapse: "Baguhin ang expand/collapse hierarchy",
    expandCollapseTitle: "I-expand / I-collapse",
    expandAll: "I-expand Lahat",
    collapseAll: "I-collapse Lahat",
    close: "Isara",
    previousMonth: "Nakaraang buwan",
    nextMonth: "Susunod na buwan",
    tapToExpand: "Pindutin para i-expand",
    tapToCollapse: "Pindutin para i-collapse",
    tapMonthToInspect: "Pindutin ang buwan para suriin",
    scrollHorizontallyHint: "⇄ Mag-scroll pakanan para makita ang lahat ng column",
    accountHierarchy: "ACCOUNT / HIERARCHY",
    difference: "PAGKAKAIBA",
    netWorth: "KABUUANG NET WORTH",
    inflow: "Papasok",
    outflow: "Palabas",
    net: "Net",
    category: "KATEGORYA",
    total: "KABUUAN",
    percentSpend: "% NG GASTOS",
    txCount: "BILANG NG TX",
    label: "LABEL",
  },
  labelsSummary: {
    percentOfNetSpending: "{{percentage}}% ng netong gastos",
    percentOfNetIncome: "{{percentage}}% ng netong kita",
    netRefund: "Netong refund",
    overlappingSharesHint:
      "Ang mga bahagi ay batay sa netong gastos o kita sa panahon. Maaaring lumampas sa 100% ang multi-tag na entry.",
  },
} satisfies TranslationCatalogShape<TranslationCatalog["reports"]>;

export const reportsWalkthrough = {
  introTitle: "Maligayang pagdating sa Reports!",
  introSubtitle: "Mga pananaw at pagsusuri sa pananalapi",
  introMessage:
    "Tuklasin ang iyong kita, gastusin, cash flow, at paglago ng net worth gamit ang mga interactive na chart at detalyadong talaan. Nais mo ba ng mabilisang gabay?",
  stepTabBarTitle: "Mga Kategorya ng Report",
  stepTabBarDesc:
    "Madaling lumipat sa pagitan ng Income & Expense, Balance Sheet, Cash Flow, Net Worth Growth, at Labels Summary.",
  stepFilterBarTitle: "Saklaw ng Petsa at Filter",
  stepFilterBarDesc:
    "I-filter ang mga report ayon sa Buwan, Quarter, Year-to-Date, o magtakda ng sariling petsa para suriin ang iyong pananalapi.",
  stepChartTitle: "Interactive na Visual Chart",
  stepChartDesc:
    "Pindutin ang mga slice o bar upang suriin ang mga detalyadong halaga, may kulay na balanse ng net, at direksyon ng paglago.",
  stepBreakdownTableTitle: "Detalyadong Talaan",
  stepBreakdownTableDesc:
    "Suriin ang mga detalyadong kabuuan ng bawat kategorya at buwanang kasaysayan sa mga talaan.",
} satisfies TranslationCatalogShape<TranslationCatalog["reportsWalkthrough"]>;
