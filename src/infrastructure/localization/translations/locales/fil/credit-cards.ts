import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const creditCardMonitoring = {
  loading: "Inihahanda ang credit-card billing...",
  errors: {
    loadFailed: "Hindi ma-load ang credit-card monitoring.",
  },
  empty: {
    title: "Walang credit card na susubaybayan",
    description:
      "Gumawa ng Credit Card account para subaybayan ang billing cycles, installments, at utilization.",
    action: "+ Magdagdag ng Credit Card Account",
  },
  summary: {
    dueThisMonth: "DUE NGAYONG BUWAN",
    dueByMonthEnd: "DUE BAGO MATAPOS ANG BUWAN",
    dueByMonthEndHint:
      "Kabuuang hindi pa nabayaran na due on o bago ang %{monthEnd}, kasama ang mga naunang statement.",
    dueInCalendarMonth: "Due sa kalendaryong buwang ito",
    pastDue: "LAMPAS NA SA DUE",
  },
  card: {
    limitSuffix: "limit",
    availableSuffix: "available",
  },
  metrics: {
    billed: "Na-bill",
    unbilled: "Hindi pa na-bill",
    outstanding: "Outstanding",
  },
  details: {
    nextDue: "Susunod na due",
    activeInstallments: "Aktibong installments",
  },
  dates: {
    noPaymentDue: "Walang due na bayad",
    noDate: "Walang petsa",
  },
  sections: {
    billedStatements: "Mga na-bill na statement",
    unbilledActivity: "Hindi pa na-bill na aktibidad",
    statementHistory: "Kasaysayan ng statement",
  },
  itemCount: "%{count} item",
  itemCount_other: "%{count} na item",
  pills: {
    latest: "Pinakabago",
    paid: "Bayad na",
  },
  bill: {
    opening: "Opening Bill",
    dated: "Bill · %{date}",
  },
  statement: {
    openingBilledBalance: "Opening billed balance",
    cutoff: "Cutoff: %{date}",
    duePrefix: "Due %{date}",
    openingBalanceStatement: "Opening Balance Statement",
    billedStatementTitle: "Na-bill na Statement · %{date}",
    paymentDue: "Due na bayad: %{date}",
    noPaymentDueDate: "Walang due na petsa ng bayad",
    totalBilled: "Kabuuang Na-bill",
    remainingBalance: "Natitirang Balanse",
    historyTitle: "Statement · %{date}",
  },
  status: {
    paidInFull: "Bayad nang buo",
    partiallyPaid: "Bahagyang nabayaran",
    pastDue: "Lampas na sa due",
    pastDuePartial: "Lampas na sa due · bahagyang nabayaran",
    remainingBalance: "Natitirang balanse",
  },
  activity: {
    unbilledTitle: "Hindi Pa Na-bill na Aktibidad",
    unbilledSubtitle: "Mga singil sa kasalukuyang billing cycle",
    noBilledItems: "Walang na-bill na item sa statement na ito.",
    noStatementsYet:
      "Wala pang billing statement. Lalabas ang mga pagbili sa Unbilled activity hanggang sa cutoff.",
    viewAllBilled: "Tingnan ang lahat ng %{count} na-bill na item",
    viewAllUnbilled: "Tingnan ang lahat ng %{count} hindi pa na-bill na item",
    viewAllBilledAccessibility: "Tingnan ang lahat ng %{count} na-bill na item",
    viewAllUnbilledAccessibility:
      "Tingnan ang lahat ng %{count} hindi pa na-bill na item",
    billedItem: "Na-bill na item",
    cardPurchase: "Pagbili sa card",
    installmentPurchase: "Pagbili sa installment",
    dueOnDetail: "Due %{date}",
  },
  unbilled: {
    oneTimePurchase: "One-time na pagbili",
    installmentRemaining:
      "%{months}-buwang installment · natitirang principal",
    installmentBnpl:
      "%{months}-buwang installment · BNPL: Unang bill sa %{date}",
  },
  entry: {
    installment: "Installment",
    openingBalance: "Opening balance",
    payment: "Bayad",
    refund: "Refund",
    adjustment: "Adjustment",
    cardPurchase: "Pagbili sa card",
    cardPayment: "Bayad sa card",
    cardCharge: "Singil sa card",
  },
  modal: {
    closeAccessibility: "Isara ang aktibidad",
    searchAccessibility: "Maghanap ng transaksyon",
    searchPlaceholder:
      "Maghanap ayon sa paglalarawan o petsa...",
    clearSearch: "Burahin ang paghahanap",
    showingCount: "Ipinapakita ang %{shown} sa %{total} na item",
    itemsCount: "%{count} item",
    itemsCount_other: "%{count} na item",
    emptyNoMatch: "Walang tumutugmang item",
    emptyNoActivity: "Walang ipapakitang aktibidad",
    emptyNoMatchHint: "Subukan ang ibang keyword o petsa.",
    emptyNoActivityHint: "Walang transaksyon sa panahong ito.",
  },
  limitWarning: {
    dismissAccessibility: "Isara ang babala sa credit limit",
    title: "Lampas sa Credit Limit",
    description:
      "Lalampas ang gastos na ito sa credit limit ng %{accountName}.",
    creditLimit: "Credit Limit",
    currentOutstanding: "Kasalukuyang Outstanding",
    thisExpense: "Gastos na Ito",
    newTotalDebt: "Bagong Kabuuang Utang",
    exceededBy: "Lampas ng",
    exceededByAmount: "%{amount} (%{percent}%)",
    proceed: "Magpatuloy Pa Rin",
    cancelEdit: "Kanselahin at I-edit",
  },
  installment: {
    tooSmallOneTime:
      "Masyadong maliit ang halaga para sa installments. Maglagay ng mas malaking halaga o i-save bilang one-time charge.",
    tooSmallTerm:
      "Masyadong maliit ang halaga para sa %{termMonths}-buwang plano. Gamitin ang hanggang %{maxTerm} buwan o dagdagan ang halaga.",
    zeroPrincipalRow:
      "Masyadong maliit ang halaga para sa %{termMonths}-buwang plano. Paikliin ang termino o dagdagan ang halaga.",
    unsupported: "Hindi suportado ang installment schedule.",
  },
} satisfies TranslationCatalogShape<TranslationCatalog["creditCardMonitoring"]>;

export const creditCardsWalkthrough = {
  introTitle: "Maligayang pagdating sa Credit Cards!",
  introSubtitle: "Matalinong pagsubaybay sa credit card",
  introMessage:
    "Subaybayan ang billing cycles, statement cutoffs, credit limits, at active installments sa iisang lugar. Nais mo ba ng mabilisang walkthrough?",
  stepEmptyAddTitle: "Magdagdag ng Credit Card",
  stepEmptyAddDesc:
    "Pindutin ito upang gumawa ng credit card account para masubaybayan ang billing cycles, hulugan, at credit limits.",
  stepDueSummaryTitle: "Buod ng Babayarin",
  stepDueSummaryDesc:
    "Tingnan ang kabuuang bayarin sa lahat ng credit cards ngayong buwan, kasama ang anumang past due na balanse.",
  stepAccountChipsTitle: "Pagpili ng Card",
  stepAccountChipsDesc:
    "Pindutin ang alinmang card upang makita ang indibidwal na balanse, detalye ng statement, at credit utilization.",
  stepLimitUtilizationTitle: "Credit Limit at Paggamit",
  stepLimitUtilizationDesc:
    "Bantayan ang iyong credit limit at real-time utilization ring upang mapanatiling malusog ang credit standing.",
  stepMetricsTitle: "Billed vs Unbilled Activity",
  stepMetricsDesc:
    "Subaybayan ang na-bill na statement balance, mga kasalukuyang bayarin, at ang kabuuang natitirang utang.",
  stepDueInstallmentsTitle: "Petsa ng Bayaran at Hulugan",
  stepDueInstallmentsDesc:
    "Alamin ang darating na takdang petsa ng bayaran, babayarang halaga, at bilang ng aktibong installment plans.",
  stepStatementsTitle: "Billed Statements at Kasaysayan",
  stepStatementsDesc:
    "Tingnan ang bawat billing statement, suriin kung bayad na o overdue, at basahin ang bawat transaksyon.",
  stepUnbilledTitle: "Unbilled na mga Gastos",
  stepUnbilledDesc:
    "Suriin ang mga pagbili sa kasalukuyang billing cycle bago dumating ang iyong susunod na cutoff date.",
} satisfies TranslationCatalogShape<TranslationCatalog["creditCardsWalkthrough"]>;
