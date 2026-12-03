import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const budgets = {
  loading: "Naglo-load ng mga badyet...",
  errorTitle: "Error",
  emptyTitle: "Walang Badyet na Naka-configure",
  emptyDescription:
    "Kontrolin ang iyong paggastos gamit ang mga limitasyon sa bawat kategorya (araw-araw, lingguhan, o buwanan) na may matalinong rollover.",
  emptyAction: "+ Itakda ang Iyong Unang Badyet sa Kategorya",
  noFilterResults: "Walang naka-configure na badyet para sa %{filter}.",
  summary: {
    totalActiveBudget: "Kabuuang Aktibong Badyet",
    activeCount: "%{count} aktibong kategorya ang may badyet",
    overBudgetBadge: "%{count} Lumampas sa Badyet",
    nearLimitBadge: "%{count} Malapit na sa Limit",
  },
  metrics: {
    spent: "Nagastos",
    budget: "Badyet",
    budgeted: "Inilaang Badyet",
    remaining: "Natitira",
    overBy: "Lumampas ng",
  },
  frequencies: {
    all: "Lahat",
    daily: "Araw-araw",
    weekly: "Lingguhan",
    biweekly: "Kada Dalawang Linggo",
    semi_monthly: "Kalahating Buwan",
    monthly: "Buwanan",
    quarterly: "Kada Tatlong Buwan",
    custom_monthly: "Custom (12 Buwan)",
    yearly: "Taunan",
  },
  frequencyDescriptions: {
    daily: "Nagre-reset araw-araw sa hatinggabi",
    weekly: "Nagre-reset tuwing Lunes hanggang Linggo",
    biweekly: "Nagre-reset tuwing 14 na araw (kada 2 linggo)",
    semi_monthly: "Nagre-reset dalawang beses sa isang buwan: ika-1–15 at ika-16–Katapusan ng Buwan",
    monthly: "Nagre-reset sa unang araw ng bawat buwan",
    quarterly: "Nagre-reset bawat 3 buwan (Q1–Q4)",
    custom_monthly: "Custom na limitasyon bawat buwan ng taon (Ene–Dis)",
    yearly: "Nagre-reset tuwing Enero 1 bawat taon",
  },
  card: {
    viewTransactions: "Tingnan ang mga transaksyon",
    budgetExceededBy: "Lumampas ang badyet ng %{amount}%{percentage}",
    rolloverSurplus: "+%{amount} inilipat mula sa nakaraang panahon",
    rolloverDeficit: "%{amount} kakulangan na dinala",
    accessibilityCard: "Badyet sa %{category}",
    accessibilityToggle: "I-toggle ang badyet sa %{category}",
  },
  form: {
    newTitle: "Bagong Badyet sa Kategorya",
    editTitle: "I-edit ang Badyet sa Kategorya",
    save: "I-save ang badyet",
    remove: "Alisin ang badyet",
    tour: "Libutin ang form ng badyet",
    categoryLabel: "KATEGORYA",
    categoryPlaceholder: "Pumili ng kategorya",
    enableBudget: "Paganahin ang Badyet",
    budgetAmount: "HALAGA NG BADYET",
    defaultMonthlyAmount: "DEFAULT NA BUWANANG HALAGA",
    frequencyLabel: "DALAS",
    rolloverSection: "ROLLOVER NG SOBRA",
    rolloverOptions: "Mga Opsyon sa Rollover",
    rolloverMode: "Paraan ng Rollover",
    rolloverCumulative: "KUMULATIBO",
    rolloverPreviousOnly: "NAKARAANG BUWAN LAMANG",
    notifySection: "ABISO KAPAG LUMAMPAS",
    overBudgetAlerts: "Mga Alerto sa Paglampas ng Badyet",
    customMonthlyLimits: "Custom na buwanang mga limitasyon",
    customizeMonthlyLimits: "I-customize ang Buwanang Limitasyon (12 Buwan)",
    fabAccessibility: "Magtakda ng bagong badyet sa kategorya",
  },
  customMonthly: {
    title: "%{year} Buwanang mga Badyet",
    subtitle:
      "Magtakda ng iba't ibang limitasyon bawat buwan (hal. mas mataas sa Disyembre o tag-araw). I-tap ang buwan para i-edit ang halaga.",
    applyAll: "Ilapat sa Lahat ng Natitirang Buwan",
    annualTotal: "Kabuuang Taon:",
    accessibilityEditMonth: "I-edit ang badyet para sa %{month}",
    modalTitle: "Badyet sa %{month} %{year}",
  },
  live: {
    exceeds: "Lumampas sa badyet ng %{period} nang %{amount}!",
    nearLimit: "Malapit na sa limitasyon ng %{period} (%{percentage}% ang nagamit)",
    within: "Nasa loob ng badyet ng %{period} (%{percentage}% ang nagamit)",
    withinNoPercent: "Nasa loob ng badyet ng %{period}",
    spentOf: "%{spent} sa %{budget} (%{status})",
    over: "%{amount} lampas",
    left: "%{amount} natitira",
  },
  deleteConfirm: {
    title: "Alisin ang Badyet",
    message:
      "Sigurado ka bang nais mong alisin ang badyet sa kategoryang ito? Mananatili ang mga nakaraang transaksyon.",
    confirm: "Alisin ang Badyet",
  },
  help: {
    rolloverTitle: "Tungkol sa Budget Rollover",
    rolloverBody:
      "Kapag pinagana, ang hindi nagamit na badyet mula sa nakaraang panahon ay ililipat sa kasalukuyang panahon, na nagpapataas sa iyong limitasyon sa paggastos. Kung lumampas ka sa paggastos, ang kakulangan ay idadala pasulong.",
    customTitle: "Tungkol sa Custom na Buwanang Badyet",
    customBody:
      "Magtakda ng natatanging limitasyon sa paggastos para sa bawat isa sa 12 buwan ng kalendaryo. Kapaki-pakinabang para sa mga pana-panahong kategorya na may pabago-bagong gastusin.",
    frequencyTitle: "Tungkol sa Dalas ng Badyet",
    frequencyBody:
      "Pumili kung gaano kadalas magre-reset ang iyong badyet. Ang araw-araw at lingguhang badyet ay mahusay para sa mga gastusin sa pagkain, habang ang buwanan at taunan ay angkop sa mga paulit-ulit na bayarin.",
    alertsTitle: "Tungkol sa mga Alerto sa Paglampas",
    alertsBody:
      "Makatanggap ng agarang abiso sa sandaling ang isang transaksyon ay maging sanhi ng paglampas mo sa iyong limitasyon sa badyet.",
  },
  periods: {
    today: "Ngayong araw",
    quarter: "Q%{quarter} %{year}",
  },
  months: {
    january: "Enero",
    february: "Pebrero",
    march: "Marso",
    april: "Abril",
    may: "Mayo",
    june: "Hunyo",
    july: "Hulyo",
    august: "Agosto",
    september: "Setyembre",
    october: "Oktubre",
    november: "Nobyembre",
    december: "Disyembre",
  },
} satisfies TranslationCatalogShape<TranslationCatalog["budgets"]>;

export const budgetsWalkthrough = {
  introTitle: "Maligayang pagdating sa Mga Badyet!",
  introSubtitle: "Matalinong pamamahala sa gastusin",
  introMessage:
    "Magtakda ng mga limitasyon sa bawat kategorya at panatilihing nasa ayos ang iyong pananalapi. Nais mo ba ng mabilisang walkthrough?",
  stepEmptyCreateTitle: "Itakda ang Iyong Unang Badyet",
  stepEmptyCreateDesc:
    "I-tap dito upang magtakda ng limitasyon sa paggastos para sa anumang kategorya araw-araw, lingguhan, o buwanan.",
  stepTotalActiveTitle: "Kabuuang Aktibong Badyet",
  stepTotalActiveDesc:
    "Subaybayan ang iyong pinagsama-samang limitasyon, pag-unlad ng paggastos, natitirang pondo, at mga babala sa isang sulyap.",
  stepFrequencyTabsTitle: "Salain ayon sa Dalas",
  stepFrequencyTabsDesc:
    "Mabilis na salain ang iyong mga badyet ayon sa panahon — araw-araw, lingguhan, buwanan, o taunan.",
  stepFirstItemToggleTitle: "I-enable o I-disable ang Badyet",
  stepFirstItemToggleDesc:
    "I-on o i-off ang anumang badyet kailanman, o i-tap ang View transactions sa card para makita ang mga gastusin sa kategoryang iyon.",
  stepFabTitle: "Gumawa ng Badyet sa Kategorya",
  stepFabDesc:
    "I-tap ang (+) button anumang oras upang magtakda ng karagdagang limitasyon at maabot ang iyong mga layunin.",
} satisfies TranslationCatalogShape<TranslationCatalog["budgetsWalkthrough"]>;

export const budgetFormWalkthrough = {
  introTitle: "Bagong Badyet sa Kategorya",
  introSubtitle: "Magtakda ng limitasyon sa paggastos",
  introMessage:
    "Magtakda ng limitasyon sa kategorya, i-configure ang rollover, at mga alerto sa over-budget. Nais mo ba ng mabilisang walkthrough sa form na ito?",
  stepCategoryTitle: "Pagpili ng Kategorya",
  stepCategoryDesc:
    "Piliin kung saang kategorya ilalapat ang badyet na ito (hal. Pamamalengke, Libangan).",
  stepEnableBudgetTitle: "Paganahin ang Badyet",
  stepEnableBudgetDesc:
    "I-on o i-off ang limitasyon sa badyet nang hindi binubura ang iyong tala.",
  stepAmountTitle: "Halaga ng Badyet",
  stepAmountDesc:
    "Ilagay ang iyong target na limitasyon sa gastusin para sa takdang panahon gamit ang calculator.",
  stepFrequencyTitle: "Dalas ng Badyet",
  stepFrequencyDesc:
    "Piliin kung gaano kadalas magre-reset ang badyet: Araw-araw, Lingguhan, Buwanan, Quarterly, o Taunan.",
  stepRolloverTitle: "Rollover ng Badyet",
  stepRolloverDesc:
    "Awtomatikong ilipat ang natirang pondo o kakulangan sa susunod na panahon.",
  stepOverBudgetAlertTitle: "Alerto Kapag Lumagpas sa Badyet",
  stepOverBudgetAlertDesc:
    "Makatanggap ng babala kapag ang paggastos ay umabot o lumagpas sa limitasyon ng badyet.",
  stepSaveTitle: "I-save ang Badyet",
  stepSaveDesc:
    "I-tap upang i-save at simulan ang limitasyon sa paggastos para sa kategoryang ito.",
} satisfies TranslationCatalogShape<TranslationCatalog["budgetFormWalkthrough"]>;

export const budgetCongratulations = {
  title: "Unang Badyet Nilikha Na!",
  subtitle: "Matalinong Pamamahala ng Gastos",
  message:
    "Matagumpay mong naitakda ang iyong unang badyet sa kategorya! Subaybayan ang mga limitasyon, iwasan ang labis na paggastos, at subaybayan ang mga balanse nang may kumpiyansa.",
  button: "I-explore ang mga Badyet",
} satisfies TranslationCatalogShape<TranslationCatalog["budgetCongratulations"]>;
