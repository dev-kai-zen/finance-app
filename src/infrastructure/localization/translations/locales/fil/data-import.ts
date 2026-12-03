import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const dataImport = {
  ui: {
    asset: "Ari-arian",
    liability: "Pananagutan",
    transferCounts: "Palabas: %{outgoing} | Papasok: %{incoming}",
    transferMismatch:
      "Walang pares ng palabas at papasok. Suriin ang opsyon ng paglipat.",
    amountHelp:
      "Gumamit ng isang column kung magkakasama ang lahat ng halaga. Piliin ang magkahiwalay kung magkaiba ang column ng gastos at kita, tulad ng Debit at Credit.",
    required: "Kailangan",
    optional: "Opsyonal",
    ready: "Handang i-import",
    attention: "Kailangang suriin",
    excluded: "Hindi isasama",
    previouslyImported: "Na-import na noon",
    details: "Mga detalye",
    showDetails: "Ipakita ang mga detalye",
    hideDetails: "Itago ang mga detalye",
    archived: "Naka-archive",
    repeatHelp:
      "Na-save ang talang ito sa natapos nang import. Hindi ito isasama para hindi madoble, kahit nabura mo na ang orihinal na transaksyon.",
    draftOnly:
      "Preview lamang. Mase-save kapag pinili ang I-import ang mga tala.",
    applyCorrections: "Ilapat ang pagwawasto",
    searchOptions: "Maghanap ng pagpipilian",
    searchEntries: "Maghanap ng tala",
    noResults: "Walang nakitang tala. Subukan ang ibang filter o paghahanap.",
    fileName: "File: %{name}",
    rowCount: "Bilang ng mga hilera: %{count}",
    interpretedDate: "Nabasang petsa: %{date}",
    validFormat: "Tamang format",
    invalidFormat: "Maling format",
    invalidDates: "%{count} petsa ang kailangang suriin.",
    viewBalances: "Tingnan ang mga balanse at kabuuan",
    status: "Katayuan",
    importCount: "I-import ang %{count} tala",
    mapUnknownTypes:
      "Piliin kung paano ituturing ang %{count} hindi kilalang uri.",
    typeMappingTitle: "Itugma ang mga uri ng transaksyon",
    treatAs: "Gamitin sa Kaizen bilang",
    preserveBalance: "Hindi magbabago ang kasalukuyang panimulang balanse.",
    otherExpense: "Iba pang Gastos",
    otherIncome: "Iba pang Kita",
    noCategory: "Walang kategorya sa file",
    accountsHelp:
      "Pumili ng asset o liability account, kasama ang mga credit card. Para sa bagong account, suriin ang panimulang balanse at mga detalye ng credit card bago mag-import.",
    categoriesHelp:
      "Napili na ang mga katugmang kategorya. Gagamit ng Iba pang Gastos o Iba pang Kita kung walang tugma. Baguhin ito sa category picker.",
    reviewHelp:
      "Maaari nang mag-import kapag handa ang lahat ng kasamang tala. Hindi idaragdag ang mga ibinukod o na-import na. Maaaring pagsamahin ang dalawang hilera bilang isang paglipat.",
  },

  wizard: {
    columnDateFormat: "Format: %{format}",
    formatExpectedDate: "Format: Petsa (%{format})",
    formatExpectedNumber: "Format: Numero",
    formatExpectedBillingDay: "Format: Araw ng buwan (1–31)",
    formatExpectedTime: "Format: 24-oras na oras (HH:mm)",
    formatExpectedCurrency: "Format: Aktibong currency code",
    dateFormatMismatch:
      "Hindi tugma ang format. Itinutugma namin ito gamit ang unang hanay ng datos. Suriin ang mga petsa bago mag-import.",
    formatMismatchDate:
      'Hindi tugma ang format: Inaasahang petsa (%{format}). Halaga sa Hilera 1: "%{value}"',
    formatMismatchAmount:
      'Hindi tugma ang format: Inaasahang purong numerong halaga na walang simbolo ng currency at tugma sa decimal ng currency. Halaga sa Hilera 1: "%{value}"',
    formatMismatchCreditLimit:
      'Hindi tugma ang format: Inaasahang hindi negatibong numerong credit limit na walang simbolo ng currency. Halaga sa Hilera 1: "%{value}"',
    formatMismatchBillingDay:
      'Hindi tugma ang format: Inaasahang araw mula 1 hanggang 31. Halaga sa Hilera 1: "%{value}"',
    formatMismatchDecimal:
      'Hindi tugma ang decimal: Mukhang "%{char}" ang ginagamit sa Hilera 1.',
    formatMismatchDebitCredit:
      'Dapat hindi negatibong numero ang Debit/Credit. Halaga sa Hilera 1: "%{value}"',
    formatMismatchTime:
      'Hindi tugma ang format: Inaasahang 24-oras na oras (HH:mm o HH:mm:ss, hal. 14:30). Halaga sa Hilera 1: "%{value}"',
    formatMismatchCurrency:
      'Hindi tugma ang format: Inaasahang 3-titik na code ng currency (hal. USD, PHP). Halaga sa Hilera 1: "%{value}"',
    formatMismatchCurrencyInactive:
      'Hindi aktibo ang currency na "%{value}" sa iyong mga setting ng currency. I-enable ito sa Settings o pumili ng ibang column.',
    formatMismatchType:
      'Hindi tugma ang format: Inaasahang uri ng transaksyon. Halaga sa Hilera 1: "%{value}"',
    formatMismatchAccount:
      'Babala: Ang halaga sa Hilera 1 ("%{value}") ay mukhang numero o petsa, hindi pangalan ng account.',
    formatMismatchCategory:
      'Babala: Ang halaga sa Hilera 1 ("%{value}") ay mukhang halaga o petsa, hindi pangalan ng kategorya.',
    alreadyUsedIn: "Nagamit na sa %{field}",
    switchTo: "Lumipat sa",
    newAccountTitle: "Gumawa ng Bagong Account",
    newAccountSubtitle:
      "Gagawa ang Kaizen ng account na ito bago i-import ang iyong mga transaksyon.",
    creditCardDetailsTitle: "Mga Detalye ng Credit Card",
    creditCardDetailsSubtitle:
      "Kailangan para sa bagong credit card. Ilagay ito sa ibaba o punan mula sa column ng iyong file.",
    creditCardFillFromColumn: "Punan mula sa column ng file",
    creditCardHideColumnMap: "Itago ang pagpili ng column",
    creditCardRequiredError: "Kailangan",
    creditCardLimitInvalid:
      "Maglagay ng tamang hindi negatibong credit limit ayon sa format ng currency.",
    creditCardDayInvalid: "Maglagay ng buong numero mula 1 hanggang 31.",
    creditCardIncompleteWarning:
      "May %{count} credit card pa na kulang sa kailangang detalye (Credit limit, Statement cutoff day, o Payment due day). Ilagay ito sa itaas o ibukod sa Pagsusuri.",
    freeAccountLimitBannerTitle: "Limitasyon ng Libreng plano: %{limit} aktibong account",
    freeAccountLimitBannerMessage:
      "Mayroon kang %{existing} aktibong account ngayon at mag-i-import ng %{incoming} bagong account. Ibukod ang sobrang account sa Pagsusuri o i-unlock ang Kaizen Pro para sa walang limitasyong account.",
    unlockPro: "I-unlock ang Pro",
    fromYourFile: "Mula sa iyong file",
    matchKaizenCategory: "Itugma sa Kaizen Category na ito",
    matchedViaKai: "Itinugma gamit ang Kaalaman ni Kai",
    categoryTypeMismatchNotice:
      'Karaniwang kategorya ng gastos ang "%{name}" sa Kaizen, ngunit kita ang tala na ito. Maaari mo itong itugma sa kategorya ng kita o gumawa ng bago.',
    resume: "Ipagpatuloy ang paghahanda ng file",
    accountChoiceHelp:
      "Para sa lahat ng tala mula sa parehong account sa file ang pagpiling ito.",
    categoryChoiceHelp:
      "Para sa mga talang may parehong kategorya sa file ang pagpiling ito.",
    fileRows: "%{count} tala sa file",
    step: "Hakbang %{current} sa %{total}",
    columnsTitle: "Ihanda ang iyong file",
    columnsDescription:
      "Sa hakbang na ito, suriin ang format ng petsa at halaga, at itugma ang mga column ng iyong file.",
    accountsTitle: "Itugma ang iyong mga account",
    accountsDescription:
      "Piliin kung saang Kaizen account ilalagay ang bawat account sa file. Gumamit ng kasalukuyang account o gumawa ng bago.",
    categoriesTitle: "Itugma ang iyong mga kategorya",
    categoriesDescription:
      "Piliin kung paano igrupo ang kita at gastos. Panatilihin ang mga kategorya sa file o gumamit ng nasa Kaizen.",
    reviewTitle: "Suriin bago mag-import",
    reviewDescription:
      "Suriin ang mga natuklasan at balanse sa ibaba. Maaaring baguhin o ibukod ang mga tala bago i-save. Wala pang na-import.",
    fromFile: "Sa iyong file: %{name}",
    saveToAccount: "Ilagay ang mga talang ito sa",
    saveToCategory: "Gamitin ang kategoryang ito sa Kaizen",
    example: "Halimbawa sa file: %{value}",
    dateExample: "Babasahin ang unang petsa bilang %{value}.",
    startHelp:
      "Pumili ng file mula sa lumang app o bangko. Gagabayan ka sa bawat hakbang bago mag-save.",
    needTemplate: "Kailangan ng halimbawang file?",
    formatsTitle: "Suriin ang petsa at numero",
    amountInterpretation: "Paano babasahin ang mga halaga?",
    amountInterpretationHint: "Pinapanatili ng signed amounts ang mga refund at pagbawi ng kita. Gumamit ng hindi negatibong halaga sa hiwalay na palabas/papasok na column; ang direksiyon ang batayan ng sign.",
    signedAmounts: "Panatilihin ang sign: negatibo ang gastos, positibo ang refund",
    unsignedAmounts: "Gamitin ang uri: palabas ang gastos, papasok ang kita",
    amountLayout: "Saan nakalagay ang mga halaga sa file?",
    oneAmount: "Isang column para sa halaga",
    oneAmountHelp:
      "Halimbawa: -150 para sa gastos at 2000 para sa kita sa Amount. Maaari ring may hiwalay na column para sa uri.",
    twoAmounts: "Hiwalay na column para sa palabas at papasok na pera",
    twoAmountsHelp:
      "Halimbawa: 150 sa Debit para sa gastos at 2000 sa Credit para sa kita. Itugma ang isa o parehong column sa ibaba.",
    mappingTitle: "Itugma ang mga column sa file",
    mappingHelp:
      "Para sa bawat nasa kaliwa, piliin ang column sa file na may impormasyong iyon. May mga iminungkahi na kaming tugma.",
    appColumn: "Kailangan ng Kaizen",
    fileColumn: "Column sa iyong file",
    fallbackAccount: "Pangalan ng account para sa file",
    accountExample: "Halimbawa: Cash o BPI Savings",
    fallbackAccountHelp:
      "Walang napiling account column. Maglagay ng pangalan para sa mga tala; pipiliin mo ang katugmang Kaizen account sa susunod na hakbang.",
    transfersTitle: "Perang inilipat sa sarili mong mga account",
    transferDetected:
      "May %{count} talang paglipat sa file. Piliin ang halimbawang katulad ng iyong file.",
    transferOnce: "Isang beses nakatala ang bawat paglipat",
    transferOnceHelp:
      "Halimbawa: Savings papuntang Cash, 300.00. Itugma ang pinagmulan at patutunguhang account sa itaas.",
    transferTwice: "Dalawang beses nakatala ang bawat paglipat",
    transferTwiceHelp:
      "Halimbawa: -300.00 sa Savings at +300.00 sa Cash. Pagsasamahin ang palabas at papasok na tala bilang isang paglipat.",
    transferMismatch:
      "Walang parehong negatibong palabas at positibong papasok na halaga ng paglipat. Subukan ang unang opsyon o ayusin ang mga tala sa pagsusuri.",
    transferCounts:
      "May %{outgoing} palabas at %{incoming} papasok na tala. Pagsasamahin lamang ang malinaw na tugma sa petsa at halaga.",
    transferHelp:
      "Ang paglipat ay pera sa pagitan ng sarili mong account, tulad ng Savings papuntang Cash. Hindi ito kita o gastos.\n\nPiliin ang isang beses kung isang tala ang may parehong account. Piliin ang dalawa kung may negatibong tala sa isang account at positibo sa kabila. Dapat pareho ang petsa, halaga, at currency. Ipapakita sa pagsusuri ang hindi malinaw na tugma.",
    showOptional: "Iba pang detalye (opsyonal)",
    hideOptional: "Itago ang opsyonal na detalye",
    optionalHelp:
      "Opsyonal ang mga detalyeng ito. Iwanang ganito kung walang dagdag na impormasyon ang file.",
    sourceLabel: "Pangalan ng lumang app o bangko (opsyonal)",
    sourceExample: "Halimbawa: Wallet o BPI",
    sourceHelp:
      "Label lamang ito para maalala ang pinanggalingan ng file. Halimbawa, Wallet kung mula sa Wallet, o BPI kung mula sa bangko. Hindi kami kumokonekta sa app o bangko.\n\nFormat ng file ang CSV, hindi pangalan ng bangko. Iwanang blangko kung hindi sigurado. Kung maglalagay ng pangalan, gamitin din iyon sa susunod para makilala ang mga na-import na tala.",
    noAccounts:
      "Bumalik at pumili ng account column o maglagay ng pangalan ng account para sa file.",
    noCategories:
      "Walang kategorya ng kita o gastos na itutugma. Maaari nang magpatuloy sa pagsusuri.",
    findings: "Mga nakita namin",
    readyCount: "%{count} tala ang handang i-import.",
    excludedCount: "%{count} tala sa file ang hindi isasama.",
    fixCount: "%{count} tala sa file ang kailangang suriin.",
    fixHelp:
      "Mauuna ang mga talang kailangang suriin. Piliin ang Baguhin ang talang ito para itama, o Huwag isama.",
    projectedBalances: "Mga balanse pagkatapos ng import",
    before: "Kasalukuyan o panimulang balanse: %{amount}",
    after: "Pagkatapos ng import: %{amount}",
    nextAccounts: "Magpatuloy sa mga account",
    nextCategories: "Magpatuloy sa mga kategorya",
    nextReview: "Magpatuloy sa pagsusuri",
    previous: "Nakaraang hakbang",
    missingColumns:
      "Pumili ng column o maglagay ng halaga para sa: %{fields}.",
    cannotImport:
      "Ayusin o ibukod ang mga talang may problema para makapag-import.",
    nothingToImport: "Walang bagong talang handang i-import.",
    editEntry: "Baguhin ang talang ito",
    editHelp:
      "Para lamang sa import na ito ang pagbabago. Hindi magbabago ang orihinal na file. Suriin din ang napiling account at kategorya.",
    applyChanges: "Ilapat at suriin muli",
    transferTo: "Ilipat sa: %{account}",
    issueActions: {
      type: "Pumili ng uri sa ibaba o huwag isama ang tala.",
      columns:
        "Bumalik sa paghahanda ng file at suriin ang napiling column ng bawat impormasyon.",
      date: "Baguhin ang petsa o oras sa ibaba, o bumalik para baguhin ang format.",
      amount:
        "Baguhin ang halaga. Suriin kung kuwit o tuldok ang gamit sa decimal.",
      account:
        "Pumili ng account sa ibaba. Kung bago, piliin ang uri at suriin ang panimulang balanse.",
      category: "Pumili ng kategorya ng kita o gastos sa ibaba.",
      currency:
        "Suriin ang currency ng tala at napiling account. Dapat pareho ang mga ito.",
      unsupported:
        "Huwag isama ang talang ito at idagdag nang mano-mano matapos ang import.",
      transfer:
        "Suriin ang parehong account, halaga, at petsa. Maaari ring bumalik para baguhin ang opsyon ng paglipat.",
      balance:
        "Baguhin ang petsa ng panimulang balanse ng bagong account, pumili ng iba, o huwag isama ang tala.",
      name: "Paikliin ang pangalan, paglalarawan, tala, o label sa ibaba.",
      duplicate:
        "Huwag isama, o kumpirmahing hiwalay itong pagbili na dapat i-import.",
      creditCardDetails:
        "Ilagay ang credit limit, statement cutoff day (1–31), at payment due day (1–31) sa ibaba, o huwag isama ang talang ito.",
      freeAccountLimit:
        "Huwag isama ang talang ito upang manatili sa limitasyon ng Libreng plano, itugma sa kasalukuyang account, o i-unlock ang Kaizen Pro.",
    },
  },

  help: "Tungkol sa pag-import ng datos",
  closeHelp: "Naintindihan ko",
  downloadTemplate: "I-download ang CSV template",
  templateSaved: "Na-save ang %{fileName} sa napili mong folder.",
  personalOnly:
    "Lumipat muna sa personal mong workspace bago mag-import ng mga tala.",
  title: "Mag-import ng datos",
  onboardingBannerTitle: "Mag-i-import mula sa ibang app?",
  onboardingBannerMessage:
    "Kung mayroon kang na-export na spreadsheet ng account mula sa iyong lumang app o bangko, piliin ito sa ibaba. Wala ka bang nakahandang file ngayon? Walang problema — maaari kang pumili ng ibang opsyon sa pag-setup at i-import ang iyong mga account o buong kasaysayan ng transaksyon anumang oras mamaya sa Mga Setting.",
  chooseAnotherSetup: "Pumili ng ibang opsyon sa pag-setup",
  settingsDescription:
    "Maglipat ng mga account at kasaysayan ng transaksyon mula sa CSV",
  intro:
    "Ilipat ang iyong mga account at transaksyon sa Kaizen. Itugma ang mga column, suriin ang mga tala, at tiyakin ang mga balanse bago i-save.",
  limits:
    "CSV, TSV, o UTF-8 text: hanggang 2 MB at 1,000 tala. Hiwalay ang pag-set up ng ibang currency, hati-hating transaksyon, pocket, bayarin, installment, at iskedyul.",
  kind: "Ano ang gusto mong i-import?",
  transactions: "Kasaysayan ng transaksyon",
  accounts: "Mga account lamang",
  pickFile: "Pumili ng CSV file",
  template: "Ibahagi ang CSV template",
  history: "Kasaysayan ng pag-import",
  nativeOnly:
    "Gamitin ang Android o iOS app para mag-import. Kailangan ng lokal na safety backup.",
  columnsHelp:
    "Itugma ang bawat field sa isang column. May halimbawa sa tabi ng pangalan. Huwag itugma ang Amount kung Debit at Credit ang gamit. Ang uri ay dapat income, expense, o transfer; kung wala, pagbabatayan ang sign ng halaga o Debit/Credit.",
  source: "Pinanggalingang app o bangko (gamitin muli ang parehong pangalan)",
  dateFormat: "Format ng petsa sa file",
  decimal: "Format ng numero",
  defaultCurrency: "Currency kapag wala sa file",
  defaultAccount: "Pangalan ng account kapag wala sa file",
  transferMode: "Paano nakatala ang mga paglipat?",
  singleTransfer: "Isang positibong tala: pinagmulan → patutunguhan",
  pairedTransfer: "Dalawang tala: negatibong palabas + positibong papasok",
  unmapped: "Hindi nakatugma",
  choose: "Pumili…",
  next: "Itugma ang mga account at kategorya",
  matchingHelp:
    "Pumili ng kasalukuyang account at kategorya, o gumawa ng bago. Suriin ang panimulang balanse ng bagong account. Itutugma o gagawin ang mga label ayon sa pangalan.",
  matchAccount: "Patutunguhang account",
  createAccount: "Gumawa ng bagong account",
  matchCategory: "Patutunguhang kategorya",
  createCategory: "Gawin ang kategoryang ito",
  missingCategory: "Walang kategorya",
  existingBalance:
    "Kasalukuyang account: hindi magbabago ang panimulang balanse. Hindi maaaring baguhin ang kasalukuyang account sa account-only import.",
  balanceDateInput: "Petsa ng pagbukas (YYYY-MM-DD)",
  openingHelp:
    "Para sa kasaysayan, ilagay ang balanse bago ang unang transaksyon. Para sa account lamang, ilagay ang balanse sa petsang ito. Mungkahi lamang ang zero; tiyakin ito sa lumang tala.",
  preview: "Suriin ang import",
  editColumns: "Baguhin ang mga column at format",
  review: "Suriin ang mga tala at balanse",
  reviewCounts:
    "%{accepted} handa · %{skipped} hindi kasama · %{errors} kailangang suriin",
  reviewHelp:
    "Kasama lamang sa inaasahang balanse ang mga tinanggap na tala. Ayusin o ibukod ang bawat may problema. Isang beses lang bibilangin ang paglipat at hindi ito kita o gastos.",
  confirm: "I-import ang mga tala",
  confirmHelp:
    "I-save ang mga nasuring tala at bagong account, kategorya, at label? Gagawa muna ng lokal na safety backup. Idaragdag ang datos sa kasalukuyang workspace.",
  editMatches: "Baguhin ang tugma ng account at kategorya",
  row: "Hilera %{number}",
  repeated: "Na-import na — hindi kasama",
  excluded: "Ibinukod mo",
  accepted: "Handang i-import",
  duplicateAccepted: "Magkatulad na tala — pinili mong i-import",
  include: "Isama ang talang ito",
  exclude: "Huwag isama",
  keepDuplicate: "I-import pa rin ang katulad na tala",
  counts: "%{imported} na-import · %{skipped} hindi kasama",
  excludedRows: "Mga hilerang hindi kasama: %{rows}",
  complete: "Tapos na ang pag-import",
  goToDashboard: "Pumunta sa Homepage",
  recovery:
    "May safety backup bago ang pag-import. Ibalik ito sa Local Backup kung kailangan. Papalitan nito ang datos, pati ang mga pagbabagong ginawa pagkatapos ng backup.",
  recoveryRecordsOnly:
    "May na-save na records-only safety backup bago ang pag-import. Napoprotektahan nito ang mga talang pinansyal, ngunit hindi kasama ang mga file ng resibo at tala sa kopyang ito. Ibalik ito sa Local Backup kung kailangan.",
  backupRecovery: {
    title: "Magpatuloy gamit ang records-only safety backup?",
    messageAttachments:
      "May nawawala o nabagong file ng resibo o tala sa device na ito. Maaari kang magpatuloy gamit ang records-only safety backup—mapoprotektahan ang mga talang pinansyal at hindi gagalawin ang mga buong file sa device, ngunit hindi isasama ang mga attachment sa backup na ito.",
    messageSizeLimit:
      "Lumampas sa 32 MiB portable backup limit ang database at mga attachment file. Maaari kang magpatuloy gamit ang records-only safety backup—mapoprotektahan ang mga talang pinansyal at mananatili ang mga file sa device, ngunit hindi isasama ang mga attachment sa backup na ito.",
    messageAttachmentLimit:
      "Masyadong maraming attachment ng resibo o tala ang iyong workspace para sa isang portable backup. Maaari kang magpatuloy gamit ang records-only safety backup—mapoprotektahan ang mga talang pinansyal at mananatili ang mga file sa device, ngunit hindi isasama ang mga attachment sa backup na ito.",
    proceedRecordsOnly: "Mag-import gamit ang records-only backup",
  },
  another: "Magsimula ng panibagong import",
  emptyHistory:
    "Wala pang natapos na import. Makikita rito ang pinakahuling 30 import.",
  working: "Ginagawa… Panatilihing bukas ang screen.",
  reload: "I-load muli ang datos",
  cancel: "Kanselahin",
  back: "Bumalik",
  leave: "Umalis sa import",
  leaveHelp:
    "Itapon ang draft? Mase-save lamang ang mga tala kapag kinumpirma mo ang import.",
  formats: {
    ymd: "YYYY-MM-DD",
    dmy: "DD/MM/YYYY",
    mdy: "MM/DD/YYYY",
  },
  types: {
    income: "Kita",
    expense: "Gastos",
    transfer: "Paglipat",
  },
  fields: {
    date: "Petsa",
    time: "Oras",
    amount: "Halaga",
    debit: "Perang palabas (debit)",
    credit: "Perang papasok (credit)",
    type: "Uri ng tala",
    account: "Pangalan ng account",
    toAccount: "Patutunguhang account ng paglipat",
    currency: "Currency code",
    category: "Kategorya",
    subcategory: "Subkategorya",
    name: "Paglalarawan",
    note: "Tala",
    labels: "Mga label (paghiwalayin ng semicolon)",
    sourceId: "Orihinal na ID ng tala",
    accountType: "Uri ng account",
    openingBalance: "Panimulang balanse",
    balanceDate: "Petsa ng pagbukas",
    openingDate: "Petsa ng pagbukas",
    creditLimit: "Credit limit",
    statementDay: "Araw ng cutoff ng statement",
    paymentDueDay: "Araw ng takdang bayad",
    status: "Katayuan (Aktibo / Naka-archive)",
  },
  errors: {
    type: "Pumili ng Kita, Gastos, o Paglipat para sa talang ito.",
    workspace: "Lumipat muna sa personal mong workspace bago mag-import.",
    fileSize: "Pumili ng file na hindi lalampas sa 2 MB.",
    rowLimit: "Hanggang 1,000 tala lamang bawat import.",
    encoding: "I-save bilang UTF-8 text at subukang muli.",
    csv: "May maling paggamit ng panipi sa CSV. Suriin ang file.",
    headers:
      "Gumamit ng natatangi at may lamang pangalan ng column, at kahit isang tala.",
    fileType: "Pumili ng CSV, TSV, o text file.",
    sharing: "Hindi magagamit ang pagbabahagi ng file sa device na ito.",
    columns:
      "Suriin ang napiling mga column at dami ng halaga sa talang ito.",
    date: "Suriin ang petsa, oras, at format. Dapat mula 1900 hanggang 2200 ang taon.",
    amount:
      "Suriin ang halaga at format. Gumamit ng hindi zero at tamang decimal para sa currency.",
    account:
      "Pumili ng tamang account at uri. Itugma ang pangalan at currency ng kasalukuyang account.",
    category:
      "Pumili ng kategorya ng kita o gastos, o pangalan na hanggang 50 character.",
    currency:
      "Dapat pareho ang currency ng tala at mga account, at aktibo sa mga setting.",
    unsupported:
      "May bahagi ng talang ito na hindi pa sinusuportahan ng CSV import. Ibukod o ayusin ito.",
    transfer:
      "Hindi pa maitugma ang paglipat. Suriin ang mga account, halaga, petsa, at napiling opsyon.",
    balance:
      "Mas maaga ang transaksyon kaysa petsa ng panimulang balanse. Suriin ang saklaw at balanse.",
    name: "Suriin ang haba: account 100, paglalarawan 200, tala 1,000, label 100 character.",
    duplicate:
      "Suriin ang katulad na tala o naulit na ID. Ibukod o kumpirmahin ang tunay na katulad na pagbili.",
    creditCardDetails:
      "Kailangan ng mga credit card account ng tamang credit limit, statement cutoff day (1–31), at payment due day (1–31).",
    freeAccountLimit:
      "Lumampas sa limitasyon ng Libreng plano na 5 aktibong account. Ibukod ang sobrang account o i-unlock ang Kaizen Pro.",
    busy: "May kasalukuyang pag-import.",
    changed:
      "Nagbago ang datos mula sa preview. I-load muli at suriin ang balanse.",
    backup:
      "Hindi na-save ang safety backup. Suriin ang storage. Walang tala ang na-import.",
    backupAttachments:
      "Hindi nakagawa ng buong safety backup dahil may nawawala o nabagong file ng resibo o tala. I-download ang nawawalang attachment o magpatuloy gamit ang records-only safety backup. Walang tala ang na-import.",
    backupSizeLimit:
      "Lumampas sa 32 MiB portable backup limit ang buong safety backup dahil sa mga nakalakip na file. Bawasan ang laki ng attachment o magpatuloy gamit ang records-only safety backup. Walang tala ang na-import.",
    backupAttachmentLimit:
      "Hindi nakagawa ng buong safety backup dahil masyadong maraming attachment ng resibo o tala ang iyong workspace para sa isang portable backup. Magpatuloy gamit ang records-only safety backup upang maprotektahan ang iyong mga talang pinansyal. Walang tala ang na-import.",
    backupStorage:
      "Kulang ang storage sa device para mai-save ang safety backup. Magbura ng lumang backup sa Local Backup o magbakante ng espasyo, at subukang muli. Walang tala ang na-import.",
    load: "Hindi ma-load ang datos. Subukang i-load muli.",
    failed:
      "Hindi natapos ang gawain. Nananatili ang draft para masuri at masubukang muli.",
  },
} satisfies TranslationCatalogShape<TranslationCatalog["dataImport"]>;

export const dataImportWalkthrough = {
  stepFileTitle: "Pumili ng File",
  stepFileDesc:
    "Pumili ng CSV, OFX, o QFX bank statement file mula sa iyong device.",
  stepMappingTitle: "Pagmamapa ng Kolum",
  stepMappingDesc:
    "Itugma ang mga kolum ng iyong file (petsa, halaga, payee, at tala) sa mga field ng app.",
  stepAccountTitle: "Napiling Account",
  stepAccountDesc:
    "Piliin kung saang account mapupunta ang mga inangkat na transaksyon.",
  stepReviewTitle: "Pagsusuri at Pag-import",
  stepReviewDesc:
    "Suriin ang mga transaksyon, ayusin ang kategorya, at ligtas na i-import ang mga ito.",
} satisfies TranslationCatalogShape<TranslationCatalog["dataImportWalkthrough"]>;
