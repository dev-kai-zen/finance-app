import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const widgets = {
  proBadge: "PRO",
  cachedBadge: "Naka-cache",
  cachedA11ySuffix: " (Naka-cache na data)",
  thisMonth: "Ngayong Buwan",
  expense: "Gastos",
  income: "Kita",
  transfer: "Lipat",
  assets: "Ari-arian",
  liabilities: "Utang",
  budget: "Badyet",
  spent: "Nagastos",
  quickExpenseA11y: "Kaizen Mabilis na Gastos: Pindutin para magtala ng gastos",
  quickIncomeA11y: "Kaizen Mabilis na Kita: Pindutin para magtala ng kita",
  quickTransferA11y: "Kaizen Mabilis na Lipat: Pindutin para magtala ng transfer",
  dualActionA11y: "Kaizen Mabilis na Aksyon para sa Gastos at Kita",
  tripleActionA11y: "Kaizen Mabilis na Aksyon para sa Gastos, Kita, at Lipat",
  recordExpenseA11y: "Magtala ng bagong Gastos",
  recordIncomeA11y: "Magtala ng bagong Kita",
  recordTransferA11y: "Magtala ng bagong Lipat",
  netWorthTitle: "Net Worth",
  netWorthLockedSubtitle:
    "Subaybayan ang kabuuang ari-arian, utang, at paglago ng portfolio.",
  netWorthOverall: "Kabuuan",
  netWorthA11y:
    "Net Worth: %{netWorth}. Ari-arian: %{assets}, Utang: %{liabilities}%{cachedSuffix}",
  cashflowTitle: "Daloy ng Pera",
  cashflowLockedSubtitle:
    "Subaybayan ang buwanang kita, gastos, at porsyento ng ipon.",
  cashflowSaved: "%{rate}% Naipon",
  cashflowA11y:
    "Daloy ng Pera: Net %{net}. Kita: %{inflow}, Gastos: %{outflow}%{cachedSuffix}",
  monthlyBudgetTitle: "Buwanang Badyet",
  monthlyBudgetLockedSubtitle:
    "Subaybayan ang progreso ng gastos sa bawat kategorya at alerto sa limit.",
  budgetSet: "Magtakda",
  budgetNoSet: "Walang Badyet",
  budgetOverPercent: "%{percent}% (Lampas)",
  budgetUsedPercent: "%{percent}% Nagamit",
  budgetOverAmount: "%{amount} Lampas",
  budgetLeftAmount: "%{amount} Natitira",
  monthlyBudgetA11y:
    "Buwanang Badyet: %{primaryValue}. Badyet: %{totalBudget}, Nagastos: %{totalSpent}%{cachedSuffix}",
  lockedHeadline: "✨ Tingnan Agad ang Iyong Pananalapi",
  lockedDefaultSubtitle:
    "Madaling subaybayan ang iyong badyet at net worth mula sa home screen gamit ang Kaizen Pro.",
  lockedCta: "Kunin ang Alok • 60% OFF →",
  lockedA11y:
    "%{title}: Feature ng Kaizen Pro. Pindutin para i-unlock sa home screen.",
  unavailableBadge: "Hindi Magamit",
  unavailableTitle: "Pansamantalang hindi magamit ang data",
  unavailableSubtitle:
    "Pindutin para buksan ang app at i-refresh ang mga balanse.",
  unavailableCta: "Pindutin para i-refresh",
  unavailableA11y:
    "%{title}: Pansamantalang hindi magamit ang data. Pindutin para buksan ang app at i-refresh.",
  privacyMaskedA11y:
    "%{title}: Nakatago ang mga halaga habang naka-on ang Stealth Mode.%{cachedSuffix}",
} satisfies TranslationCatalogShape<TranslationCatalog["widgets"]>;

export const widgetGallery = {
  title: "Mga Widget sa Home Screen",
  introTitle: "Idagdag ang Kaizen sa iyong home screen",
  introSubtitle:
    "I-tap ang Idagdag sa kahit anong widget at kumpirmahin. Maaari mo itong ilipat o baguhin ang laki pagkatapos.",
  unsupportedPlatform:
    "Sa ngayon, sa Android lang available ang mga widget sa home screen.",
  quickActionsSection: "Mabilis na Aksyon",
  insightsSection: "Buod ng Pera",
  addButton: "Idagdag",
  addAgainButton: "Idagdag Muli",
  unlockButton: "I-unlock",
  addedBadge: "Nasa home screen",
  addAccessibility: "Idagdag ang %{widget} widget sa home screen",
  proFeatureDescription:
    "Mag-upgrade sa Pro para makita ang iyong cashflow, net worth, at budget mismo sa home screen.",
  manualHelpLink: "Hindi maidagdag? Idagdag nang mano-mano",
  manualStepsTitle: "Magdagdag ng widget nang mano-mano",
  manualStepsMessage:
    "1. Pumunta sa home screen at pindutin nang matagal ang bakanteng bahagi.\n2. I-tap ang Widgets.\n3. Hanapin ang Kaizen Finance.\n4. Pindutin nang matagal ang widget at i-drag sa gusto mong puwesto.",
  manualStepsClose: "Naintindihan",
  quickExpenseTitle: "Mabilis na Gastos",
  quickExpenseDescription: "Magtala ng gastos sa isang tap.",
  quickIncomeTitle: "Mabilis na Kita",
  quickIncomeDescription: "Magtala ng kita sa isang tap.",
  quickTransferTitle: "Mabilis na Paglipat",
  quickTransferDescription:
    "Maglipat ng pera sa pagitan ng mga account sa isang tap.",
  dualActionTitle: "Gastos at Kita",
  dualActionDescription: "Dalawang button para magtala ng gastos at kita.",
  tripleActionTitle: "Gastos, Kita at Paglipat",
  tripleActionDescription: "Isang bar para sa tatlong uri ng transaksyon.",
  monthlyCashflowTitle: "Buwanang Cashflow",
  monthlyCashflowDescription:
    "Tingnan agad ang kita, gastos, at ipon ngayong buwan.",
  netWorthTitle: "Sulyap sa Net Worth",
  netWorthDescription:
    "Subaybayan ang kabuuang net worth, ari-arian, at utang.",
  monthlyBudgetTitle: "Progreso ng Buwanang Budget",
  monthlyBudgetDescription:
    "Alamin kung magkano pa ang natitira sa budget ngayong buwan.",
} satisfies TranslationCatalogShape<TranslationCatalog["widgetGallery"]>;
