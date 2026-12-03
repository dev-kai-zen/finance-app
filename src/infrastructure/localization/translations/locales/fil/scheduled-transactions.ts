import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const scheduledTransactions = {
  loadMoreOccurrences: "Magpakita pa ng mga iskedyul",
  helpTitle: "Tungkol sa Naka-iskedyul na mga Transaksyon",
  helpMessage:
    "Mag-set up ng umuulit na kita, gastos, o transfer. Piliin kung awtomatikong i-po-post ang bawat occurrence o hihintayin ang iyong kumpirmasyon. Ang due o failed na item ay lalabas sa Needs attention; maaari mong i-pause, tapusin, o i-archive ang mga iskedyul nang hindi tinatanggal ang mga transaksyong na-post na.",
  advancePost: "I-post nang Pauna",
  advancePostTitle: "Paunang I-post ang Iskedyul",
  advancePostDesc:
    "Itala ang nakaiskedyul na transaksyong ito bago ang takdang petsa. Ang susunod na petsa ay uusad sa susunod na siklo.",
  advancePostDateLabel: "Petsa ng Transaksyon",
  advancePostCurrentDate: "Kasalukuyang nakatakdang petsa",
  advancePostNextDate: "Petsa ng susunod na siklo",
  advancePostCompletes: "Huling transaksyon (makukumpleto ang iskedyul)",
  advancePostConfirm: "I-post nang Pauna",
  advancePostToastTitle: "Nai-post nang mas maaga ang transaksyon",
  advancePostToastNext: "Inilipat ang susunod na iskedyul sa %{date}.",
  advancePostToastCompleted: "Kumpleto na ang iskedyul na ito.",
  today: "Ngayon",
  subscriptionBadge: "Subscription",
  manageInSubscriptions: "Pamahalaan sa Mga Subscription",
  managedBySubscriptionTitle: "Pinamamahalaan ng Mga Subscription",
  managedBySubscriptionDesc:
    "Ang nakaiskedyul na transaksyong ito ay awtomatikong naka-synchronize sa iyong subscription. Upang baguhin ang halaga, siklo, i-pause, o burahin, pamahalaan ito nang direkta sa Mga Subscription.",
  goToSubscriptions: "Pumunta sa Mga Subscription",
  emptyTitle: "Walang nakaiskedyul na transaksyon",
  emptyDesc:
    "Gumawa ng umuulit na kita, gastos, o transfer at magdesisyon kung awtomatikong ipo-post ang bawat occurrence. Gamitin ang + button upang idagdag ang iyong unang iskedyul.",
  noSubscriptionSchedulesTitle: "Walang iskedyul ng subscription",
  noSubscriptionSchedulesDesc:
    "Wala kang anumang iskedyul na ginawa mula sa mga subscription. Ang mga aktibong subscription ay lalabas dito.",
  noMatchingTitle: "Walang tumutugmang iskedyul",
  noMatchingDesc:
    "Walang iskedyul na tumutugma sa mga napiling filter. Pumili ng ibang filter upang matingnan ang mga ito.",
  filters: {
    all: "Lahat",
    regularSchedules: "Karaniwang Iskedyul",
    subscriptions: "Mga Subscription",
  },
  needsAttention: "Kailangan ng pansin",
  schedulesHeading: "Mga iskedyul",
  searchPlaceholder: "Maghanap ng pangalan, account, kategorya...",
  searchAccessibility: "Maghanap ng nakaiskedyul na transaksyon",
  statusFilterAccessibility: "Mga filter ng status ng iskedyul",
  loading: "Nilo-load ang mga iskedyul...",
  noSearchMatchDesc:
    "Walang iskedyul na tumutugma sa hinanap mo. Subukan ang ibang pangalan, account, o kategorya.",
  statusFilter: {
    active: "Aktibo",
    completed: "Natapos",
    archived: "Naka-archive",
  },
  status: {
    active: "Aktibo",
    paused: "Naka-pause",
    completed: "Natapos",
    archived: "Naka-archive",
  },
  postingMode: {
    autoPost: "Awtomatikong i-post",
    confirmEach: "Kumpirmahin bawat isa",
  },
  nextDate: "Susunod: %{date}",
  noFutureOccurrences: "Walang susunod na occurrence",
  defaultScheduleName: "Iskedyul",
  fallback: {
    unknownAccount: "Hindi alam",
    noCategory: "Walang kategorya",
    scheduledTransfer: "Nakaiskedyul na transfer",
    scheduledIncome: "Nakaiskedyul na kita",
    scheduledExpense: "Nakaiskedyul na gastos",
  },
  restoreToastTitle: "Naibalik ang iskedyul",
  restoreToastActive: 'Naibalik ang "%{name}" sa aktibong mga iskedyul.',
  restoreToastCompleted:
    'Walang natitirang occurrence ang "%{name}" at minarkahan itong natapos.',
  occurrence: {
    due: "Nakatakdang bayaran",
    failed: "Nabigo",
    dueOn: "Due: %{date}",
    edit: "I-edit",
    editAccessibility: "I-edit ang iskedyul",
    skip: "Laktawan",
    skipAccessibility: "Laktawan ang occurrence",
    postAction: "I-post",
    retryAction: "Subukan muli",
    postAccessibility: "I-post ang transaksyon",
    retryAccessibility: "Subukang muli ang aksyon",
  },
  recurrence: {
    once: "Isang beses",
    daily: "Araw-araw",
    weekly: "Lingguhan",
    monthly: "Buwan-buwan",
    yearly: "Taun-taon",
    everyDays: "Tuwing %{count} araw",
    everyWeeks: "Tuwing %{count} linggo",
    everyMonths: "Tuwing %{count} buwan",
    everyYears: "Tuwing %{count} taon",
    afterCount: "%{summary} · %{count} na occurrence",
    throughDate: "%{summary} · hanggang %{date}",
  },
} satisfies TranslationCatalogShape<TranslationCatalog["scheduledTransactions"]>;

export const scheduledTransactionsWalkthrough = {
  introTitle: "Maligayang pagdating sa Naka-iskedyul na Transaksyon!",
  introSubtitle: "I-automate ang mga paulit-ulit na bayarin at kita",
  introMessage:
    "Pamahalaan ang mga subscription, paulit-ulit na gastusin, at kita gamit ang automatic posting. Nais mo ba ng mabilisang walkthrough?",
  stepSearchTitle: "Maghanap ng Iskedyul",
  stepSearchDesc:
    "Maghanap ng mga naka-iskedyul na transaksyon gamit ang pangalan, kategorya, o account.",
  stepFilterTitle: "I-filter ayon sa Katayuan",
  stepFilterDesc:
    "Pumili sa pagitan ng Aktibo, Nakumpleto, at Naka-archive na mga iskedyul.",
  stepFabTitle: "Bagong Iskedyul",
  stepFabDesc:
    "I-tap ang (+) button upang gumawa ng bagong paulit-ulit na gastos, kita, o transfer.",
  stepFirstItemTitle: "Naka-iskedyul na Transaksyon",
  stepFirstItemDesc:
    "Tingnan ang dalas ng pag-ulit, mga sangkot na account, at susunod na petsa ng transaksyon.",
  stepDueCardTitle: "Iskedyul na Dapat Bayaran",
  stepDueCardDesc:
    "Ang mga transaksyong sumapit na sa takdang araw ay lalabas dito para sa iyong kumpirmasyon.",
  stepDueSkipTitle: "Laktawan ang Siklo",
  stepDueSkipDesc:
    "Laktawan ang nag-iisang pagkakataong ito nang hindi nagtatala at pumunta sa susunod na petsa.",
  stepDuePostTitle: "Aksyon na I-post",
  stepDuePostDesc:
    "Kumpirmahin at itala agad ang iskedyul na ito sa iyong mga transaksyon.",
} satisfies TranslationCatalogShape<TranslationCatalog["scheduledTransactionsWalkthrough"]>;

export const scheduleFormWalkthrough = {
  stepTypeTitle: "Uri ng Transaksyon",
  stepTypeDesc:
    "Pumili kung ito ay paulit-ulit na Gastos, Kita, o Paglipat (Transfer).",
  stepNameTitle: "Pangalan ng Transaksyon",
  stepNameDesc:
    "Magbigay ng makabuluhang pangalan, tulad ng Buwanang Renta, Sahod, o Internet Subscription.",
  stepAmountTitle: "Halaga",
  stepAmountDesc:
    "Ilagay ang halaga para sa bawat pag-ulit gamit ang calculator.",
  stepAccountTitle: "Lokasyon ng Account",
  stepAccountDesc:
    "Piliin ang account at pocket kung saan ibabawas o ilalagay ang pera.",
  stepCategoryTitle: "Kategorya",
  stepCategoryDesc:
    "Magtalaga ng kategorya upang masubaybayan ang iyong paulit-ulit na badyet.",
  stepNoteTitle: "Tala at Memo",
  stepNoteDesc:
    "Opsyonal na tala o paalala na nakakabit sa bawat malilikhang transaksyon.",
  stepRecurrenceTitle: "Pag-ulit (Recurrence)",
  stepRecurrenceDesc:
    "Itakda kung gaano kadalas uulitin ang transaksyong ito.",
  stepStartingOnTitle: "Magsisimula sa",
  stepStartingOnDesc:
    "Piliin ang petsa at oras kung kailan dapat magsimula ang unang pagkakataon.",
  stepFrequencyTitle: "Dalas ng Pag-ulit",
  stepFrequencyDesc:
    "Pumili ng agwat: Isang Beses, Araw-araw, Lingguhan, Buwanan, o Taunan.",
  stepRepeatTitle: "Agwat ng Pag-ulit",
  stepRepeatDesc:
    "Tukuyin ang agwat (hal. tuwing 2 linggo o tuwing 3 buwan).",
  stepEndsTitle: "Kailan Matatapos",
  stepEndsDesc:
    "Tukuyin kung kailan titigil: Huwag Matapos, pagkatapos ng itinakdang beses, o sa tiyak na petsa.",
  stepWeekendTitle: "Pagsasaayos sa Weekend",
  stepWeekendDesc:
    "Awtomatikong iakma kung ang petsa ay tumapat sa Sabado o Linggo (ilipat sa susunod na araw ng trabaho, nakaraan, o laktawan).",
  stepAutoEnterTitle: "Awtomatikong Ipasok ang Transaksyon",
  stepAutoEnterDesc:
    "Kapag naka-on, awtomatikong maipopost ang transaksyon sa takdang araw nang hindi humihingi ng manwal na kumpirmasyon.",
  stepSaveTitle: "I-save ang Iskedyul",
  stepSaveDesc:
    "I-tap upang i-save at simulan ang iyong paulit-ulit na iskedyul.",
} satisfies TranslationCatalogShape<TranslationCatalog["scheduleFormWalkthrough"]>;

export const scheduleCongratulations = {
  title: "Unang Iskedyul ay Nalikha! 🎉",
  subtitle: "Gawing kusa ang iyong paulit-ulit na pananalapi",
  message:
    "Naka-setup na ang iyong paulit-ulit na transaksyon. Maaari kang paalalahanan ng Kaizen kapag dapat nang bayaran o awtomatikong itala ito.",
  button: "Galugarin ang Tour ng Iskedyul",
} satisfies TranslationCatalogShape<TranslationCatalog["scheduleCongratulations"]>;
