import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const reminders = {
  settings: {
    screenTitle: "Mga Setting ng Paalala",
    notificationsDisabledTitle: "Naka-disable ang Mga Abiso",
    notificationsDisabledSubtitle:
      "Naka-off ang mga paalala sa antas ng sistema. I-on ang mga ito sa mga setting ng iyong device para makatanggap ng mga alerto sa oras.",
    enableNotifications: "I-enable ang Mga Abiso",
    sectionPeriodic: "Mga Regular na Paalala",
    dailyTitle: "Araw-araw na Paalala sa Gastos",
    dailySubtitle:
      "Makatanggap ng araw-araw na paalala para magtala ng mga transaksyon at suriin ang iyong gastos",
    dailySwitchA11y: "I-enable ang araw-araw na paalala sa gastos",
    dailyTimeTitle: "Oras ng Araw-araw na Paalala",
    dailyTimeSubtitle: "Kung kailan ipapadala ang araw-araw na abiso",
    dailyTimeA11y: "Oras ng paalala: %{time}",
    monthlyTitle: "Buwanang Buod ng Pananalapi",
    monthlySubtitle:
      "Buod ng ipon at gastos tuwing unang araw ng bawat buwan",
    monthlySwitchA11y: "I-enable ang paalala ng buwanang buod ng pananalapi",
    monthlyTimeTitle: "Oras ng Buwanang Pagsusuri",
    monthlyTimeSubtitle: "Ipinapadala tuwing ika-1 ng bawat buwan",
    monthlyTimeA11y: "Oras ng buwanang buod: %{time}",
    sectionCreditCards: "Mga Bill at Limit ng Credit Card",
    ccBillsTitle: "Mga Paparating na Bill ng Credit Card",
    ccBillsSubtitle:
      "Mga paalala bago ang takdang petsa ng bayad sa statement",
    ccBillsSwitchA11y: "I-enable ang paalala sa bill ng credit card",
    alertTimeTitle: "Oras ng Alerto",
    ccAlertTimeSubtitle:
      "Oras ng araw para makatanggap ng mga abiso sa bill",
    alertTimeA11y: "Oras ng alerto: %{time}",
    ccLimitTitle: "Mga Babala sa Credit Limit",
    ccLimitSubtitle:
      "Alerto kapag lumampas sa 80% o malapit na sa limit ang gamit ng card",
    ccLimitSwitchA11y: "I-enable ang mga babala sa credit limit",
    sectionRecurring: "Mga Umuulit na Transaksyon",
    scheduledTxTitle: "Mga Takdang Nakaiskedyul na Transaksyon",
    scheduledTxSubtitle:
      "Mga paalala bago dumating ang takdang petsa ng mga umuulit na bayad at transfer",
    scheduledTxSwitchA11y:
      "I-enable ang paalala sa mga nakaiskedyul na transaksyon",
    scheduledTxAlertTimeSubtitle:
      "Oras ng araw para makatanggap ng mga alerto sa nakaiskedyul na bayad",
    sectionBudgetsGoals: "Mga Alerto sa Badyet at Layunin",
    budgetThresholdTitle: "Mga Babala sa Limit ng Badyet",
    budgetThresholdSubtitle:
      "Agarang alerto kapag umabot sa 80% o 100% ang gastos sa buwanang badyet ng kategorya",
    budgetThresholdSwitchA11y: "I-enable ang mga babala sa limit ng badyet",
    goalsTitle: "Mga Layunin sa Ipon at Deadline",
    goalsSubtitle:
      "Mga alerto 7 araw bago ang target na deadline at abiso kapag naabot ang milestone (50%, 75%, 100%)",
    goalsSwitchA11y: "I-enable ang mga alerto sa layunin ng ipon",
    sectionDiagnostics: "Diagnostics at Pagsusuri",
    testTitle: "Magpadala ng Test Notification",
    testSubtitle:
      "Suriin kung gumagana nang maayos ang mga banner, tunog, at pahintulot sa iyong device",
    sendingTest: "Nagpapadala ng Abiso...",
    selectReminderTime: "Pumili ng Oras ng Paalala",
    proBadge: "PRO",
    webNoticeTitle: "Paunawa",
    webNoticeMessage:
      "Sinusuportahan lamang ang mga abiso sa mga pisikal na device at mobile simulator.",
    testSentTitle: "Naipadala ang Test",
    testSentMessage:
      "Naiskedyul na ang test na paalala! Dapat mo itong matanggap sa loob ng ilang segundo.",
    permissionRequiredTitle: "Kailangan ng Pahintulot",
    permissionRequiredMessage:
      "Naka-disable ang mga abiso. Mangyaring i-on ang mga abiso sa mga setting ng iyong device para makatanggap ng mga paalala.",
    testFailedTitle: "Hindi Naipadala ang Test",
    testFailedMessage:
      "Hindi maiskedyul ang test na abiso sa ngayon. Pakisubukan muli.",
  },
  leadDays: {
    notifyMe: "Abisuhan ako",
    exactDay: "Sa mismong araw",
    oneDayBefore: "1 araw bago",
    daysBefore: "%{count} araw bago",
    notifyA11y: "Abisuhan %{label}",
  },
  channels: {
    remindersName: "Mga Paalala at Buod",
    remindersDesc:
      "Araw-araw na paalala sa gastos at buwanang buod ng pananalapi",
    dueDatesName: "Mga Bill at Alerto",
    dueDatesDesc:
      "Mahahalagang alerto para sa mga bill ng credit card, limit, at badyet",
  },
  notifications: {
    dailyTitle: "Araw-araw na Paalala sa Gastos",
    dailyBody:
      "Maglaan ng sandali para itala ang iyong mga transaksyon at panatilihing updated ang iyong pananalapi.",
    monthlySummaryTitle: "Buwanang Buod ng Pananalapi",
    monthlySummaryBody:
      "Handa na ang iyong Buod ng Pananalapi para sa %{month}. Tingnan ang iyong ipon at nangungunang kategorya ng gastos!",
    creditCardBillTitle: "Paalala sa Bill ng Credit Card",
    creditCardBillBody: "Ang bayad sa %{cardName} ay %{dueText}.",
    billDueToday: "dapat bayaran ngayong araw",
    billDueTomorrow: "dapat bayaran bukas",
    billDueInDays: "dapat bayaran sa loob ng %{count} araw",
    scheduledTxTitle: "Paalala sa Nakaiskedyul na Transaksyon",
    scheduledTxBody: "Naka-iskedyul ang %{scheduleName} %{dueText}.",
    txDueToday: "ngayong araw",
    txDueTomorrow: "bukas",
    txDueInDays: "sa loob ng %{count} araw",
    goalDeadlineTitle: "Malapit na ang Deadline ng Layunin sa Ipon",
    goalDeadlineBody:
      "7 araw na lang bago ang target na deadline ng %{goalName}! Umabot ka na sa %{percent}% sa ngayon.",
    budgetExceededTitle: "Lumampas sa Badyet",
    budgetExceededLimitTitle: "Lumampas sa Badyet (100% Limit)",
    budgetExceededZeroBody:
      "Lumampas ka ng %{amount} sa zero-limit na badyet ng %{categoryName} para sa %{period}.",
    budgetExceededLimitBody:
      "Naabot mo na ang 100% ng iyong badyet sa %{categoryName} para sa %{period}.",
    budgetWarningTitle: "Babala sa Badyet (80% Limit)",
    budgetWarningBody:
      "Umabot ka na sa %{percent}% ng iyong badyet sa %{categoryName} para sa %{period}.",
    thisMonthFallback: "buwang ito",
    creditLimitReachedTitle: "Naabot ang Credit Limit",
    creditLimitReachedBody:
      "Nasa %{percent}% na paggamit na ang %{cardName}, na umabot na sa credit limit nito.",
    creditUtilizationWarningTitle: "Babala sa Mataas na Paggamit ng Credit",
    creditUtilizationWarningBody:
      "Nasa %{percent}% paggamit ng credit na ang %{cardName}. Pag-isipang magbayad nang maaga.",
    goalAchievedTitle: "🎉 Naabot ang Layunin!",
    goalAchievedBody:
      "Binabati kita! Naabot mo na ang 100% ng iyong layunin sa ipon: %{goalName}!",
    goal75Title: "🎯 Layunin sa Ipon: 75% Naabot!",
    goal75Body:
      "Ang galing! Naipon mo na ang 75% ng iyong layuning %{goalName}!",
    goal50Title: "🎯 Layunin sa Ipon: 50% Naabot!",
    goal50Body:
      "Nangangalahati ka na! Naabot mo na ang 50% ng iyong layuning %{goalName}!",
    testTitle: "Test na Abiso ng Paalala",
    testBody:
      "Gumagana nang maayos ang mga paalala at abiso sa iyong device!",
  },
} satisfies TranslationCatalogShape<TranslationCatalog["reminders"]>;
