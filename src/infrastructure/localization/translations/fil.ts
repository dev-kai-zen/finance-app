import type {
  TranslationCatalog,
  TranslationCatalogShape,
} from "@/infrastructure/localization/translations/en";

export const fil = {
  categories: {
    "expense": "Gastos",
    "expenses": "Mga Gastos",
    "income": "Kita",
    "incomeType": "Kita",
    "expenseGroupCount": "%{count} Grupo ng Gastos",
    "incomeGroupCount": "%{count} Grupo ng Kita",
    "managePresets": "Pamahalaan ang mga paunang kategorya",
    "reorderGroups": "Ayusin ang Pagkakasunod ng mga Grupo",
    "reorder": "Ayusin ang Pagkakasunod",
    "newExpense": "Bagong kategorya ng gastos",
    "newIncome": "Bagong kategorya ng kita",
    "newCategory": "Bagong Kategorya",
    "editCategory": "I-edit ang Kategorya",
    "newSubcategory": "Bagong Subkategorya",
    "editSubcategory": "I-edit ang Subkategorya",
    "loading": "Kinukuha ang mga kategorya...",
    "addFirstExpense": "+ Idagdag ang Unang Grupo ng Gastos",
    "addFirstIncome": "+ Idagdag ang Unang Grupo ng Kita",
    "emptyDescription": "Gumawa ng sarili mong mga grupo at subkategorya upang maayos ang iyong mga transaksyon.",
    "emptyExpense": "Walang Nahanap na Grupo ng Gastos",
    "emptyIncome": "Walang Nahanap na Grupo ng Kita",
    "reorderExpense": "Ayusin ang mga Grupo ng Gastos",
    "reorderIncome": "Ayusin ang mga Grupo ng Kita",
    "reorderSubcategories": "Ayusin ang mga Subkategorya ng %{name}",
    "loadPresets": "Idagdag ang mga paunang kategorya",
    "deletePresets": "Burahin ang mga paunang kategorya",
    "loadPresetsAction": "Idagdag ang mga Pauna",
    "deletePresetsAction": "Burahin ang mga Pauna",
    "loadPresetsTitle": "Idagdag ang mga Paunang Kategorya?",
    "deletePresetsTitle": "Burahin ang mga Paunang Kategorya?",
    "loadPresetsMessage": "Idagdag ang mga paunang grupo at subkategorya? Hindi mababago ang mga kasalukuyang kategorya.",
    "deletePresetsMessage": "Burahin ang lahat ng paunang grupo at subkategorya? Ligtas na ililipat ang iyong mga transaksyon.",
    "protectedTitle": "Protektadong Kategorya",
    "protectedMessage": "Hindi maaaring burahin ang mga paunang kategorya ng system.",
    "blockedDeleteTitle": "Hindi Mabura ang Grupo ng Kategorya",
    "blockedDeleteOne": "May %{count} subkategorya ang grupong ito. Burahin muna ito bago burahin ang grupo.",
    "blockedDeleteMany": "May %{count} subkategorya ang grupong ito. Burahin muna ang mga ito bago burahin ang grupo.",
    "blockedDeleteMessage": "Burahin muna ang mga subkategorya bago burahin ang grupo.",
    "deleteGroupTitle": "Burahin ang Grupo ng Kategorya?",
    "deleteSubcategoryTitle": "Burahin ang Subkategorya?",
    "deleteGroupMessage": "Sigurado ka bang buburahin ang \"%{name}\"? Ligtas na ililipat sa \"Iba pa\" ang mga kaugnay na transaksyon.",
    "deleteSubcategoryMessage": "Sigurado ka bang buburahin ang subkategoryang \"%{name}\"? Ililipat ang mga kaugnay na transaksyon sa magulang na grupo o \"Iba pa\".",
    "updateFailedTitle": "Hindi ma-update ang mga kategorya",
    "collapse": "Itago ang mga subkategorya ng %{name}",
    "expand": "Ipakita ang mga subkategorya ng %{name}",
    "oneSubcategory": "%{count} subkategorya",
    "manySubcategories": "%{count} subkategorya",
    "noSubcategories": "Walang subkategorya",
    "reorderInGroup": "Ayusin ang mga subkategorya sa %{name}",
    "addToGroup": "Magdagdag ng subkategorya sa %{name}",
    "editNamed": "I-edit ang %{name}",
    "deleteNamed": "Burahin ang %{name}",
    "editNamedSubcategory": "I-edit ang subkategoryang %{name}",
    "deleteNamedSubcategory": "Burahin ang subkategoryang %{name}",
    "dismissGroup": "Isara ang form ng grupo ng kategorya",
    "closeGroup": "Isara ang grupo ng kategorya",
    "dismissSubcategory": "Isara ang form ng subkategorya",
    "closeSubcategory": "Isara ang subkategorya",
    "dismissForm": "Isara ang form ng kategorya",
    "closeForm": "Isara ang kategorya",
    "tourForm": "Gabay sa form ng kategorya",
    "groupType": "URI NG GRUPO",
    "categoryName": "PANGALAN NG KATEGORYA",
    "subcategoryName": "PANGALAN NG SUBKATEGORYA",
    "parentCategory": "MAGULANG NA KATEGORYA",
    "icon": "ICON",
    "categoryIcon": "ICON NG KATEGORYA",
    "themeColor": "KULAY NG TEMA",
    "expenseGroup": "Grupo ng kategorya ng gastos",
    "incomeGroup": "Grupo ng kategorya ng kita",
    "expenseCategory": "Kategorya ng gastos",
    "incomeCategory": "Kategorya ng kita",
    "expensePlaceholder": "hal. Pagkain, Paglalakbay",
    "incomePlaceholder": "hal. Sahod, Pamumuhunan",
    "subcategoryPlaceholder": "hal. Pamimili, Pagkain sa Labas",
    "namePlaceholder": "hal. Mga Subscription, Pamimili",
    "selectedIcon": "Napiling icon: %{icon}. I-tap para palitan.",
    "chooseIcon": "Pumili ng icon ng kategorya",
    "selectIcon": "Pumili ng Icon ng Kategorya",
    "nameAccessibility": "Pangalan ng kategorya",
    "colorHelp": "Pumili ng kulay sa palette o gumawa ng sarili mong kulay.",
    "color": "Kulay %{name} (%{hex})",
    "addColor": "Magdagdag ng sariling kulay",
    "selectColor": "Piliin ang kulay %{name}",
    "selectCustomColor": "Piliin ang sariling kulay %{hex}",
    "updateCategory": "I-update ang Kategorya",
    "createCategory": "Gumawa ng Kategorya",
    "updateSubcategory": "I-update ang Subkategorya",
    "createSubcategory": "Gumawa ng Subkategorya",
    "saving": "Sine-save...",
    "checkGroup": "Suriin ang mga detalye ng grupo",
    "saveGroupFailed": "Hindi ma-save ang grupo ng kategorya",
    "checkSubcategory": "Suriin ang mga detalye ng subkategorya",
    "saveSubcategoryFailed": "Hindi ma-save ang subkategorya",
    "checkCategory": "Suriin ang mga detalye ng kategorya",
    "saveCategoryFailed": "Hindi ma-save ang kategorya",
    "selectCategory": "Pumili ng Kategorya",
    "chooseParent": "Pumili ng magulang na kategorya para sa bagong subkategorya",
    "selectHint": "Pumili ng kategorya o subkategorya",
    "backToSelection": "Bumalik sa pagpili ng kategorya",
    "closePicker": "Isara ang pagpili ng kategorya",
    "searchPlaceholder": "Maghanap ng kategorya o subkategorya...",
    "noResults": "Walang nahanap na kategorya",
    "noMatching": "Walang kategoryang tumutugma sa \"%{query}\"",
    "noAvailable": "Walang available na kategorya",
    "selectNamed": "Kategoryang %{name}",
    "selectNamedSubcategory": "Subkategoryang %{name}",
    "select": "Piliin",
    "addCategory": "Magdagdag ng kategorya",
    "addSubcategory": "Magdagdag ng subkategorya",
    "errors": {
      "nameRequired": "Kailangan ang pangalan ng kategorya.",
      "groupNameRequired": "Ilagay ang pangalan ng grupo ng kategorya.",
      "subcategoryNameRequired": "Ilagay ang pangalan ng subkategorya.",
      "nameTooLong": "Hindi dapat lumampas sa 50 character ang pangalan ng kategorya.",
      "parentRequired": "Kailangan ang magulang na kategorya.",
      "invalidDetails": "Suriin ang mga detalye ng kategorya at subukang muli.",
      "duplicateName": "May kategorya nang \"%{name}\" sa grupong ito.",
      "notFound": "Wala na ang kategoryang ito. I-refresh at subukang muli.",
      "systemType": "Hindi mababago ang uri ng mga kategorya ng system.",
      "selfParent": "Hindi maaaring maging magulang ng sarili nito ang isang kategorya.",
      "parentNotFound": "Wala na ang magulang na kategorya. Pumili ng ibang grupo.",
      "parentNotGroup": "Dapat kabilang ang mga subkategorya sa isang pangunahing grupo.",
      "parentType": "Dapat pareho ang uri ng subkategorya at ng magulang nitong grupo.",
      "groupHasChildren": "Alisin o ilipat muna ang mga subkategorya bago gawing subkategorya ang grupong ito.",
      "groupTypeHasChildren": "Alisin o ilipat muna ang mga subkategorya bago baguhin ang uri ng grupo.",
      "systemParent": "Dapat manatiling pangunahing grupo ang mga kategorya ng system.",
      "protectedDelete": "Hindi maaaring burahin ang mga paunang kategorya ng system.",
      "deleteHasChildren": "Burahin muna ang mga subkategorya bago burahin ang grupo.",
      "loadFailed": "Hindi makuha ang mga kategorya.",
      "saveFailed": "Hindi ma-save ang kategorya.",
      "deleteFailed": "Hindi mabura ang kategorya.",
      "reorderFailed": "Hindi maayos ang pagkakasunod ng mga kategorya.",
      "loadPresetsFailed": "Hindi maidagdag ang mga paunang kategorya.",
      "deletePresetsFailed": "Hindi mabura ang mga paunang kategorya."
    },
    "colors": {
      "green": "berde",
      "teal": "berdeng asul",
      "blue": "asul",
      "indigo": "indigo",
      "purple": "lila",
      "pink": "rosas",
      "orange": "kahel",
      "amber": "ambar",
      "slate": "abuhing asul"
    }
  },
  dataImport: {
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
  },
  privacy: {
    hideBalances: "Itago ang mga balanse",
    showBalances: "Ipakita ang mga balanse",
    stealthMode: "Privacy mode",
    stealthModeDescription: "Itago ang mga balanse at halaga sa buong app",
  },
  common: {
    enabled: "Naka-on",
    disabled: "Naka-off",
    cancel: "Kanselahin",
    clear: "Burahin",
    close: "Isara",
    delete: "Burahin",
    goBack: "Bumalik",
    keep: "Panatilihin",
    ok: "OK",
    search: "Maghanap",
    skipForNow: "Laktawan muna",
    today: "Ngayon",
    unsavedChangesTitle: "Hindi Nai-save na Pagbabago",
    unsavedChangesMessage:
      "May mga pagbabago kang hindi pa nai-save. Ano ang nais mong gawin bago umalis?",
    saveChanges: "I-save ang Pagbabago",
    dontSave: "Huwag I-save",
    keepEditing: "Ipagpatuloy ang Pag-edit",
    account: "Account",
    uncategorized: "Walang kategorya",
    retry: "Subukan Muli",
  },
  accounts: {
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
  },
  search: {
    openSearch: "Buksan ang paghahanap",
    searchPlaceholder: "Maghanap...",
    noResultsTitle: "Walang tumugmang resulta",
    noResultsSubtitle:
      "Subukang maghanap gamit ang ibang mga keyword tulad ng 'password', 'gastos', o 'currency'.",
    errorTitle: "Hindi makumpleto ang paghahanap",
    errorSubtitle:
      "Hindi na-load ang ilang data sa paghahanap. Subukan muli.",
    partialErrorTitle: "Hindi na-load ang ilang resulta",
    partialErrorSections: "Hindi available: %{sections}",
    hiddenAmount: "Nakatagong halaga",
    fallbackTransaction: "Transaksyon",
    fallbackNote: "Tala",
    fallbackSchedule: "Naka-iskedyul na Transaksyon",
    sectionActions: "MGA MABILISANG AKSYON",
    sectionScreens: "MGA SCREEN AT FEATURE",
    sectionSettings: "MGA SETTING AT SEGURIDAD",
    sectionAccounts: "MGA ACCOUNT",
    sectionCategories: "MGA KATEGORYA",
    sectionTransactions: "MGA TRANSAKSYON",
    sectionBudgets: "MGA BADYET",
    sectionGoals: "MGA LAYUNIN SA PAG-IIPON",
    sectionNotes: "MGA TALA",
    sectionSchedules: "MGA NAKATAKDANG TRANSAKSYON",
    sectionLabels: "MGA LABEL AT TAG",
    sectionPockets: "MGA POCKET",
    sectionSubscriptions: "MGA SUBSCRIPTION",
    settingStealthMode: "Privacy / Stealth Mode",
    settingStealthModeDesc: "Itago o takpan ang mga balanse ng account",
    settingSoundHaptics: "Mga Setting ng Tunog at Haptics",
    settingSoundHapticsDesc: "I-configure ang vibration at tunog sa app",
    settingSupportDev: "Suportahan ang Pagbuo",
    settingSupportDevDesc: "Suportahan ang app gamit ang tip o review",
    actionLocalBackup: "Lokal na Backup at Restore",
    actionLocalBackupDesc:
      "I-save o i-restore ang backup ng database sa device",
    actionGoogleDriveSync: "Google Drive Cloud Backup",
    actionGoogleDriveSyncDesc:
      "Ligtas na cloud backup at restore gamit ang Google Drive",
    actionManagePresets: "Pamamahala ng Quick Presets",
    actionManagePresetsDesc:
      "Pamahalaan ang 1-tap preset templates para sa transaksyon",
    suggestedTitle: "MGA IPINAPAYONG SHORTCUT",
    clearSearch: "Burahin",
    itemSettingsBadge: "Setting",
    itemActionBadge: "Aksyon",
    itemScreenBadge: "Screen",
    actionRecordExpense: "Magtala ng Gastos",
    actionRecordExpenseDesc: "Buksan ang form ng transaksyon para sa gastos",
    actionRecordIncome: "Magtala ng Kita",
    actionRecordIncomeDesc: "Buksan ang form ng transaksyon para sa kita",
    actionTransfer: "Maglipat ng Pera",
    actionTransferDesc: "Maglipat ng pondo sa pagitan ng iyong mga account",
    actionAddAccount: "Magdagdag ng Bagong Account",
    actionAddAccountDesc: "Gumawa ng bangko, cash, o e-wallet account",
    actionAddBudget: "Gumawa ng Badyet sa Kategorya",
    actionAddBudgetDesc: "Magtakda ng limitasyon sa paggastos",
    actionAddGoal: "Bagong Layunin sa Pag-iipon",
    actionAddGoalDesc: "Magtakda ng bagong target o milestone sa pag-iipon",
    actionAddNote: "Gumawa ng Tala",
    actionAddNoteDesc: "Magdagdag ng memo, checklist, o resibo",
    actionAddScheduled: "Magdagdag ng Naka-iskedyul",
    actionAddScheduledDesc:
      "Gumawa ng paulit-ulit na bayarin, sahod, o paglipat",
    actionAddCategory: "Magdagdag ng Kategorya",
    actionAddCategoryDesc: "Gumawa ng custom na grupo ng kategorya",
    actionAddCreditCard: "Magdagdag ng Credit Card",
    actionAddCreditCardDesc: "Gumawa ng credit card account para sa monitoring",
    actionTransactionsTrash: "Basurahan ng mga Transaksyon",
    actionTransactionsTrashDesc:
      "Tingnan, ibalik, o permanenteng burahin ang mga naburang transaksyon",
    actionExportTransactionsCsv: "I-export ang mga Transaksyon (CSV)",
    actionExportTransactionsCsvDesc:
      "I-save o ibahagi ang mga talaan ng transaksyon bilang CSV spreadsheet",
    actionArchivedAccounts: "Naka-archive na mga Account at Pocket",
    actionArchivedAccountsDesc:
      "Tingnan at ibalik ang mga nakatagong o naka-archive na account at pocket",
    actionChatWithKai: "Makipag-chat kay Kai",
    actionChatWithKaiDesc:
      "Gamitin ang AI chat para mabilisang magtala ng transaksyon sa natural na wika",
    actionManageAccountTypes: "Pamahalaan ang mga Uri ng Account",
    actionManageAccountTypesDesc:
      "I-customize ang mga uri ng account tulad ng bangko, cash, wallet, at credit card",
    screenTransactionsExpense: "Mga Transaksyon (Gastos)",
    screenTransactionsExpenseDesc:
      "Tingnan ang kasaysayan ng lahat ng naitalang gastos",
    screenTransactionsIncome: "Mga Transaksyon (Kita)",
    screenTransactionsIncomeDesc:
      "Tingnan ang kasaysayan ng lahat ng naitalang kita",
    screenTransactionsTransfer: "Mga Transaksyon (Paglipat)",
    screenTransactionsTransferDesc:
      "Tingnan ang kasaysayan ng lahat ng paglilipat ng account",
    screenCategoriesExpense: "Mga Kategorya ng Gastos",
    screenCategoriesExpenseDesc:
      "Pamahalaan at ayusin ang mga kategorya ng gastos",
    screenCategoriesIncome: "Mga Kategorya ng Kita",
    screenCategoriesIncomeDesc:
      "Pamahalaan at ayusin ang mga kategorya ng kita",
    screenReportIncomeExpense: "Ulat ng Kita at Gastos",
    screenReportIncomeExpenseDesc:
      "Suriin ang pagkakaiba ng kita laban sa gastos at kabuuang kinita",
    screenReportCashFlow: "Ulat ng Daloy ng Pera (Cash Flow)",
    screenReportCashFlowDesc:
      "Suriin ang kabuuang perang pumapasok at lumalabas",
    screenReportBalanceSheet: "Paghahambing ng Talaan ng Balanse",
    screenReportBalanceSheetDesc:
      "Ihambing ang mga asset at pananagutan sa paglipas ng panahon",
    screenReportNetWorth: "Paglago ng Net Worth",
    screenReportNetWorthDesc:
      "Subaybayan ang kalusugan ng pananalapi at kabuuang yaman",
    screenReportLabelsSummary: "Buod ng mga Label",
    screenReportLabelsSummaryDesc:
      "Tingnan ang breakdown ng mga transaksyon ayon sa label",
    settingNicknameDesc: "Itakda ang iyong palayaw at bati sa profile",
    settingDeveloperMessageDesc:
      "Basahin ang personal na mensahe mula sa gumawa ng app",
    settingPrivacyPolicyDesc:
      "Suriin ang aming patakaran sa privacy at seguridad",
    settingTermsDesc: "Basahin ang mga tuntunin sa paggamit ng Kaizen Finance",
    settingRestorePurchasesDesc:
      "Ibalik ang iyong aktibong lisensya ng Kaizen Pro",
    settingQuickSearchDesc:
      "I-configure ang button ng paghahanap sa header at sidebar",
    settingSqliteMonitorDesc:
      "Suriin ang mga talahanayan at diagnostics ng SQLite",
    guidesToSetting: "Gigabayan sa setting",
    actionAddSubscription: "Magdagdag ng Subscription",
    actionAddSubscriptionDesc:
      "Subaybayan ang paulit-ulit na bayarin o serbisyo",
    actionSubscriptionsArchived: "Naka-archive na Subscriptions",
    actionSubscriptionsArchivedDesc:
      "Tingnan at ibalik ang mga nakaraang subscription",
    actionImportDataCsv: "Mag-import ng Data (CSV)",
    actionImportDataCsvDesc:
      "Magpasok ng mga account at transaksyon mula sa spreadsheet",
    screenSubscriptionsDesc:
      "Subaybayan ang mga gastusin, burn rate, at paalala sa renewal",
  },
  navigation: {
    dashboard: "Dashboard",
    accounts: "Mga Account",
    transactions: "Mga Transaksyon",
    scheduledTransactions: "Naka-iskedyul na mga Transaksyon",
    calendar: "Kalendaryo",
    creditCards: "Mga Credit Card",
    creditCardMonitoring: "Pagsubaybay sa Credit Card",
    categories: "Mga Kategorya",
    budgets: "Mga Badyet",
    goals: "Mga Layunin",
    reports: "Mga Ulat",
    notes: "Mga Tala",
    subscriptions: "Mga Subscription",
    sqliteMonitor: "SQLite Monitor",
    settings: "Mga Setting",
    sendFeedback: "Magpadala ng Feedback",
    supportDevelopment: "Suporta at Feedback",
    localBackup: "Lokal na Backup",
    googleDriveBackup: "Google Drive Backup",
    language: "Wika",
    currencySetup: "Setup ng Currency",
    menu: "MENU",
    openMenu: "Buksan ang navigation menu",
    closeMenu: "Isara ang navigation menu",
    moreFeatures: "Higit pang features",
    moreFeaturesDescription:
      "Ipakita o itago ang opsyonal na menu items. Puwede mong baguhin ang mga ito anumang oras.",
    resetSimpleMenu: "Ibalik sa simpleng menu",
    scrollDown: "Mag-scroll pababa para sa higit pang mga item",
    scrollLeft: "Mag-scroll pakaliwa para sa higit pang mga item",
    scrollRight: "Mag-scroll pakanan para sa higit pang mga item",
  },
  brand: {
    tagline: "Patuloy na pagpapabuti ng pananalapi",
    logoAccessibility: "Logo ng %{name}",
  },
  sync: {
    localOnly: "Lokal lamang",
    syncing: "Nagsi-sync...",
    synced: "Na-sync na",
    waitingNetwork: "Naghihintay ng Wi-Fi",
    failed: "Nabigo ang pag-sync",
    notSynced: "Hindi pa na-sync",
    updateAvailable: "May bagong update",
    accessibility:
      "Status ng pag-sync: %{label}. I-tap para buksan ang mga setting.",
  },
  scheduledBackup: {
    title: "Naka-iskedyul na backup",
    description:
      "Mag-upload ng buong backup na walang password araw-araw, linggu-linggo, o buwan-buwan kapag binuksan mo ang app.",
    lastRun: "Huling naka-iskedyul na backup: %{time}",
    neverRun: "Hindi pa",
    proTitle: "Naka-iskedyul na Google Drive Backup",
    proDescription:
      "Awtomatikong mag-upload ng buong backup sa Google Drive ayon sa iyong iskedyul gamit ang Kaizen Pro.",
  },
  quickSync: {
    title: "Quick Sync",
    description:
      "I-sync ang mga pagbabago sa Google Drive kapag nagbago ang data mo",
    networkLabel: "I-sync sa pamamagitan ng",
    wifiOnly: "Wi-Fi lamang",
    wifiOnlyDescription: "I-sync lamang kapag nakakonekta sa Wi-Fi",
    anyNetwork: "Wi-Fi at Mobile data",
    anyNetworkDescription: "I-sync sa Wi-Fi o mobile data",
    syncAttachmentsTitle: "I-sync ang mga larawan at file ng resibo",
    syncAttachmentsDescription:
      "Awtomatikong i-upload ang mga larawan at file ng resibo sa Google Drive",
    statusLabel: "Status",
    lastSynced: "Huling na-sync: %{time}",
    neverSynced: "Hindi pa na-sync",
    syncNow: "I-sync ngayon",
    syncingNow: "Nagsi-sync...",
    restore: "I-restore",
    restoring: "Nire-restore...",
    restoreFailed: "Hindi ma-restore ang Quick Sync backup.",
    restoreConfirmTitle: "I-restore ang Quick Sync?",
    restoreConfirmMessage:
      "Pinapalitan nito ang lahat ng lokal na data ng pinakabagong Quick Sync file mula sa Google Drive. May safety copy sa memory at awtomatikong ibabalik kung mabigo ang validation.",
    restoreConfirmAction: "I-restore",
    deviceLabelTitle: "Pangalan ng device (opsyonal)",
    deviceLabelSave: "I-save",
    deviceLabelSaved: "Na-save na ang pangalan ng device.",
    deviceLabelReset: "Naibalik sa default ang pangalan ng device.",
    deviceLabelShownAs: "Makikita sa ibang device bilang: %{label}",
    conflictTitle: "May mas bagong Quick Sync data",
    conflictSubtitle:
      "May ibang device na nag-upload ng mas bagong Quick Sync file sa Google Drive. Piliin kung paano magpapatuloy bago mag-sync.",
    conflictUpdatedByLabel: "In-update ng",
    conflictUnknownDevice: "Ibang device",
    conflictDriveUpdatedLabel: "Huling update sa Google Drive",
    conflictLocalSyncedLabel: "Huling sync ng device na ito",
    conflictHasLocalChanges: "May mga pagbabagong hindi pa na-sync sa device na ito",
    conflictNoLocalChanges: "Walang natukoy na hindi pa na-sync na pagbabago",
    conflictRestoreAction: "I-restore ang Quick Sync Data",
    conflictRestoreWarning:
      "Kung may mga pagbabago ka sa device na ito na hindi pa na-sync, hindi ito maitatala at kakailanganing i-encode muli.",
    conflictOverwriteAction: "I-overwrite ang Data",
    conflictOverwriting: "Ino-overwrite...",
    conflictOverwriteWarning:
      "Papalitan nito ang anumang mas bagong pagbabago na naka-save ngayon sa Quick Sync file sa Google Drive.",
    conflictOverwriteFailed: "Hindi ma-overwrite ang Quick Sync file.",
    conflictDecideLater: "Mamaya na magpasya",
    conflictReviewAction: "Suriin ang update",
    conflictBannerCopy:
      "In-update ng %{device} noong %{time}. Naka-pause ang auto-sync hanggang pumili ka kung magre-restore o mag-o-overwrite.",
  },
  settings: {
    soundAndHapticsSection: "Tunog at Haptics",
    hapticsMaster: "Haptic Feedback",
    hapticsMasterSubtitle: "Vibration kapag may aksyon sa app",
    hapticsTransactions: "Magtala at Mag-edit ng Transaksyon",
    hapticsCalculator: "Calculator at Keypad Taps",
    hapticsAlerts: "Budget at Goal Alerts",
    hapticsDestructive: "Pagbura at Trash Actions",
    hapticsDisabledHint:
      "Paalala: Kung naka-off ang vibration sa system settings ng iyong telepono, hindi mararamdaman ang haptics.",
    testHaptics: "Subukan ang Haptics",
    testSound: "Subukan ang Tunog",
    soundMaster: "Mga Epekto ng Tunog",
    soundMasterSubtitle: "Tunog para sa mga aksyon sa app",
    soundTransactions: "Magtala at Magbago ng Transaksyon",
    soundCalculator: "Mga Pindot sa Calculator at Keypad",
    soundAlerts: "Mga Alerto sa Badyet at Layunin",
    soundDestructive: "Mga Aksyon sa Pagbura at Pagtanggal",
    soundOnSave: "Magpatunog Kapag Nag-save",
    soundOnSaveSubtitle: "Maikling tunog kapag naitala ang transaksyon",
    backupDataSection: "BACKUP AT DATOS",
    appearanceProfileSection: "ITSURA AT PROFILE",
    interactionsSection: "MGA INTERAKSYON AT FEEDBACK",
    defaultsSection: "MGA DEFAULT AT PREPERENSYA",
    notificationsSection: "MGA NOTIPIKASYON AT WIDGET",
    aboutSupportSection: "TUNGKOL AT SUPORTA",
    stealthModeTitle: "Stealth Mode (Itago ang Balanse)",
    stealthModeDescription:
      "Itago ang mga balanse ng account at halaga sa buong app",
    generalSection: "PANGKALAHATAN",
    profileSection: "PROFILE",
    nicknameTitle: "Palayaw (Nickname)",
    nicknameDescription: "Personal na pangalan na ipapakita sa iyong dashboard",
    nicknameNotSet: "Hindi nakatakda",
    editNicknameTitle: "I-edit ang Palayaw",
    editNicknamePrompt:
      "Ilagay ang pangalang nais mong itawag sa iyo sa dashboard.",
    nicknameSave: "I-save",
    nicknameCancel: "Kanselahin",
    nicknameDismissAccessibility: "Isara ang dialog ng palayaw",
    nicknameSaveError: "Hindi mai-save ang iyong palayaw. Pakisubukang muli.",
    preferenceSaveError: "Hindi mai-save ang setting na iyon. Pakisubukang muli.",
    localizationSection: "LOKALISASYON",
    themeTitle: "Tema",
    defaultAccountExpenseLabel: "Default na Account (Gastos)",
    defaultAccountIncomeLabel: "Default na Account (Kita)",
    defaultAccountGroupsViewLabel: "Default na View ng Account Groups",
    defaultAccountGroupsViewDescription:
      "Piliin kung magsisimulang naka-expand o naka-collapse ang account groups",
    accountsGroupViewExpanded: "Naka-expand",
    accountsGroupViewCollapsed: "Naka-collapse",
    resetDataAccessibility:
      "I-reset ang lahat ng app data. I-tap para magpatuloy.",
    languageSection: "WIKA",
    languageTitle: "Wika",
    languageSystemValue: "Default ng system · %{language}",
    languageAccessibility:
      "Kasalukuyang wika: %{language}. I-tap para palitan.",
    currencySection: "CURRENCY AT MGA NUMERO",
    currencySetup: "Setup ng Currency",
    currencySetupDescription: "Currency, sign, decimal, at kulay ng halaga",
    currencySetupAccessibility: "I-configure ang currency at format ng numero",
    remindersTitle: "Mga Paalala",
    remindersDescription: "Araw-araw na pag-record at mga paalala sa bayarin",
    remindersAccessibility: "I-configure ang mga paalala",
    remindersSyncFailedTitle: "Hindi Na-update ang Ilang Paalala",
    remindersSyncFailedSubtitle:
      "Na-save na nang lokal ang iyong mga setting, ngunit hindi ganap na naiskedyul ang mga notipikasyon sa device. I-tap ang Subukan muli.",
    remindersLoadFailedTitle: "Hindi Ma-load ang Mga Setting ng Paalala",
    remindersLoadFailedSubtitle:
      "Hindi mabasa ang iyong mga naka-save na setting ng paalala mula sa lokal na storage. I-tap ang Subukan muli.",
    remindersSaveFailedTitle: "Hindi Ma-save ang Setting",
    remindersSaveFailedSubtitle:
      "Pinanatili ang nakaraang setting dahil hindi na-update ang lokal na storage. Pakisubukan muli.",
    widgetsTitle: "Mga Widget sa Home Screen",
    widgetsDescription:
      "Magdagdag ng mabilis na aksyon at buod ng pera sa iyong home screen",
    widgetsAccessibility: "Buksan ang gallery ng mga widget",
    guideHelperTitle: "Guide helper",
    guideHelperDescription:
      "Ipakita ang draggable na Guide button sa mga screen para ulitin ang walkthrough",
    quickSearchTitle: "Mabilisang Paghahanap",
    quickSearchDescription:
      "Ipakita ang button ng paghahanap sa header at navigation para mabilisang pumunta sa mga feature",
    kaiKnowledgeTitle: "Pamahalaan ang Kaalaman ni Kai",
    kaiKnowledgeDescription:
      "Turuan si Kai ng mga keyword para sa aksyon, kategorya, at account",
    kaiChatModeTitle: "Paraan ng Kai Chat",
    kaiChatModeSubtitle: "Suriin muna o awtomatikong i-save",
    gesturesTitle: "Mga Galaw",
    gesturesAccessibility: "Mga Galaw: %{action}. I-tap upang i-configure.",
    gesturesSubtitle: "Mga shortcut sa pag-alog at mabilisang aksyon",
    shakeGestureTitle: "I-alog ang Device",
    shakeGestureDescription:
      "Mabilisang i-alog ang iyong telepono mula sa anumang screen upang buksan ang iyong napiling aksyon.",
    shakeActionChatWithKai: "Makipag-usap kay Kai",
    shakeActionChatWithKaiDescription:
      "Buksan ang AI assistant upang magtala ng mga transaksyon gamit ang natural na salita",
    shakeActionManualEntry: "Mano-manong Pag-enter",
    shakeActionManualEntryDescription:
      "Direktang buksan ang karaniwang form ng transaksyon",
    shakeActionDisabled: "Naka-off",
    shakeActionDisabledDescription:
      "Huwag mag-trigger ng anumang aksyon kapag inalog ang device",
    testShakeGesture: "Subukan ang Napiling Aksyon",
    testShakeGestureDev: "Gayahin ang Pag-alog ng Device (Dev)",
    testShakeGestureDevDescription:
      "I-trigger ang naka-configure na aksyon sa pag-alog upang subukan nang hindi pisikal na inaalog",
    shakeDisabledAlert:
      "Kasalukuyang naka-off ang Shake Gesture. Pumili ng Makipag-usap kay Kai o Mano-manong Pag-enter upang subukan.",
    defaultAccountsSection: "MGA DEFAULT NA ACCOUNT",
    expense: "Gastos",
    income: "Kita",
    defaultAccountNone: "Wala (Unang available)",
    defaultAccountPickerNone: "Wala (Unang available na account)",
    defaultExpenseAccessibility:
      "Default na account para sa gastos: %{account}. I-tap para palitan.",
    defaultIncomeAccessibility:
      "Default na account para sa kita: %{account}. I-tap para palitan.",
    defaultExpenseTitle: "Default na Account para sa Gastos",
    defaultIncomeTitle: "Default na Account para sa Kita",
    availablePocket: "Available",
    backupSection: "BACKUP AT SYNC",
    localBackupAccessibility: "Pamahalaan ang mga lokal na backup",
    localBackupDescription:
      "Gumawa, mag-export, o mag-restore ng backup sa device",
    googleDriveAccessibility: "Pamahalaan ang mga backup sa Google Drive",
    googleDrive: "Google Drive",
    googleDriveDescription: "Kumonekta, gumawa, o mag-restore ng cloud backup",
    backupPaused: "Naka-pause ang backup",
    backupPausedDescription:
      "Pansamantala ang mga sample record at hindi ina-upload sa Google Drive. Magsimula ng personal na workspace para paganahin ang backup.",
    appearanceSection: "TEMA AT MGA PRESET NG KULAY",
    themeAccessibility: "Kasalukuyang tema: %{theme}. I-tap para palitan.",
    followingAppearance: "Sinusunod ang hitsura ng device",
    paletteSaved: "%{mode} na Tema",
    light: "Maliwanag",
    dark: "Madilim",
    sourceManagementSection: "PAMAMAHALA NG SOURCE",
    hexColors: "Mga Hex Color",
    hexColorsAccessibility:
      "Pamahalaan ang mga hex color. %{count} kulay ang available.",
    securitySection: "SEGURIDAD AT PRIVACY",
    securityMenuTitle: "Password at Fingerprint",
    securityMenuSubtitleConfigured: "Protektado · Aktibo ang password",
    securityMenuSubtitleNotConfigured:
      "Hindi pa naka-set · I-tap para i-set up",
    securityMenuAccessibility:
      "Buksan ang mga setting ng seguridad. I-configure ang password at biometric unlock.",
    usageAnalytics: "Ibahagi ang Hindi Kilalang Analytics sa Paggamit",
    usageAnalyticsDescription:
      "Ibahagi ang mga pattern sa paggamit ng feature para mapaganda ang Kaizen. Hindi kailanman kinokolekta ang halaga, tala, o balanse.",
    crashReports: "Mga Ulat sa Pag-crash at Diagnostic",
    crashReportsDescription:
      "Awtomatikong iulat ang mga pag-crash at isyu sa bilis para mabilis nating maayos ang mga bug.",
    privacyDataGuarantee:
      "100% Offline-First: Ang mga halaga sa pananalapi, numero ng account, transaksyon, at tala ay nananatiling pribado sa iyong device at hindi ipinapadala.",
    dangerZone: "DELIKADONG ZONE",
    resetData: "I-reset ang Data",
    resetDataDescription:
      "Permanenteng burahin ang lahat ng lokal na app data at magsimulang muli.",
    aboutSection: "TUNGKOL SA APP",
    versionHistory: "Kasaysayan ng Bersyon",
    versionHistoryDescription:
      "Tingnan ang mga pagbabago sa bawat bersyon ng app",
    versionHistoryAccessibility: "Buksan ang kasaysayan ng bersyon",
    developerMessage: "Mensahe at Layunin ng Developer",
    developerMessageSubtitle:
      "Liham mula kay John Paul Arellano tungkol sa aming misyon at financial literacy",
    developerMessageAccessibility:
      "Basahin ang mensahe at layunin mula sa developer",
    supportDevelopment: "Suportahan ang Pagpapaunlad",
    supportDevelopmentSubtitle:
      "I-rate ang Kaizen sa Google Play, ibahagi sa mga kaibigan, o magpadala ng feedback",
    supportDevelopmentAccessibility:
      "Buksan ang mga opsyon sa pagsuporta sa developer",
    privacy: "Privacy",
    privacySubtitle: "Basahin ang aming patakaran sa privacy online",
    privacyAccessibility: "Buksan ang website ng patakaran sa privacy",
    privacyOpenError: "Hindi mabuksan ang website ng patakaran sa privacy.",
    terms: "Mga Tuntunin",
    termsSubtitle: "Basahin ang mga tuntunin sa paggamit ng Kaizen Finance",
    termsAccessibility: "Buksan ang website ng mga tuntunin",
    termsOpenError: "Hindi mabuksan ang website ng mga tuntunin.",
    appVersion: "Bersyon ng App",
    buildReleased: "Released",
    buildDevelopment: "Development",
    tierPro: "Pro",
    tierFree: "Free",
    developerModeEnabledTitle: "Naka-on ang developer mode",
    developerModeEnabledMessage: "Available na ang SQLite Monitor sa menu.",
    developerSection: "DEVELOPER",
    developerMode: "Developer mode",
    developerModeDescription: "Ipakita ang SQLite Monitor sa navigation menu",
    sqliteMonitor: "SQLite Monitor",
    sqliteMonitorDescription:
      "Tingnan ang mga table at mag-SQL sa device na ito",
    moreToolsSection: "MGA KARAGDAGANG TOOL",
    moreToolsDescription: "Ipakita ang extra screen sa menu kapag kailangan mo",
    navCalendar: "Calendar",
    navCreditCards: "Credit Cards",
    navCategories: "Mga Kategorya",
    navBudgets: "Mga Budget",
    navGoals: "Mga Goal",
    navReports: "Mga Report",
    navNotes: "Mga Note",
    navSubscriptions: "Mga Subscription",
  },
  currency: {
    defaultCurrency: "Default na currency",
    displayCurrency: "Ipakita ang currency",
    displayCurrencyDescription: "Ipakita ang currency sa mga halaga",
    colorAmounts: "Kulayan ang mga halaga",
    colorAmountsDescription: "Kulayan ang positibo at negatibong halaga",
    negativeNumber: "Negatibong Numero",
    catalogTitle: "Mga Currency",
    catalogRowLabel: "Mga currency at decimal place",
    catalogRowValue: "%{count} na currency",
    catalogDescription:
      "Magdagdag ng custom currency o ayusin ang decimal places.",
    catalogHelpTitle: "Tungkol sa mga currency",
    catalogHelpMessage:
      "Magdagdag ng custom currency o baguhin ang decimal places bago gamitin sa account, goal, rate, o bilang default currency. Pananatilihin ng built-in currencies ang code at pangalan; maaaring baguhin ang decimal places bago pa gamitin.",
    catalogHelpAccessibility: "Tulong sa mga currency",
    catalogHelpHint: "Ipinapakita ang tulong sa pamamahala ng currency",
    decimalPlacesLabel: "%{count} decimal place",
    sampleAmount: "Halimbawa",
    addCurrency: "Magdagdag ng currency",
    usedChip: "Ginagamit",
    usageClickToView: "I-click para tingnan",
    usedLockedMessage:
      "Ginagamit na ang currency na ito. Hindi na maaaring baguhin ang decimal places o detalye.",
    usageChipAccessibility:
      "Ginagamit, ipakita kung saan ginagamit ang currency",
    usageModalLink: "Tingnan kung saan ginagamit",
    usageModalTitle: "Saan ginagamit ang %{code}",
    usageModalIntro: "Ang %{code} ay nakaugnay sa mga sumusunod:",
    usageModalEmpty: "Walang nakitang aktibong reference para sa %{code}.",
    usageModalLoading: "Sinusuri kung saan ginagamit ang %{code}...",
    usageModalError:
      "Hindi ma-load ang mga detalye ng paggamit para sa %{code}. Pakisubukan muli.",
    usageReasonAccounts: "%{count} account",
    usageReasonGoals: "%{count} goal",
    usageReasonTransactions: "%{count} transaction",
    usageReasonBudgets: "%{count} budget",
    usageReasonSubscriptions: "%{count} subscription",
    usageReasonTransactionPresets: "%{count} quick preset",
    usageReasonScheduledTransactions: "%{count} scheduled transaction",
    usageReasonExchangeRates: "Mga setting ng conversion rate (%{count})",
    usageReasonDefault: "Default currency mo para sa total at bagong account",
    fieldCode: "Currency code",
    codeAlreadyInUse: "Ginagamit na ang currency code na ito.",
    fieldName: "Pangalan",
    fieldNamePlaceholder: "Canadian Dollar",
    fieldSymbol: "Simbolo",
    fieldDecimalPlaces: "Decimal places",
    fieldDecimalPlacesHint:
      "Buong numero mula 0 hanggang 3 (hal. 2 para sa cents, 0 para sa yen, 3 para sa dinar).",
    builtinEditHint:
      "Hindi maaaring palitan ang pangalan o burahin ang mga built-in currency. Puwede lang baguhin ang decimal places bago gamitin.",
    deleteTitle: "Burahin ang currency",
    deleteAction: "Burahin",
    deleteCurrency: "Burahin ang currency",
    deleteConfirm:
      "Burahin ang %{code}? Aalisin ang mga conversion rate para sa currency na ito. Hindi na ito maibabalik.",
    errorTitle: "Hindi ma-save",
    loadError: "Hindi ma-load ang mga currency. Pakisubukan muli.",
    refreshError:
      "Hindi ma-refresh ang listahan ng currency. Pindutin ang Subukan Muli.",
    refreshAfterSaveError:
      "Nai-save na, ngunit hindi ma-refresh ang listahan. Pindutin ang Subukan Muli.",
    savePreferenceError:
      "Hindi ma-save ang setting ng currency. Pakisubukan muli.",
    pickerTitle: "Pumili ng currency",
    loadingCurrencies: "Nilo-load ang mga currency",
    selectedBadge: "Napili",
    noMatchingOptions: "Walang tugmang opsyon",
    optionHelpAccessibility: "Tulong para sa %{title}",
    accountPickerTitle: "Currency ng account",
    accountPickerSubtitle:
      "Ang mga balanse at limitasyon ay gumagamit ng currency na ito para sa account.",
    transactionPickerTitle: "Currency ng transaction",
    transactionPickerSubtitle:
      "Ilalagay ang halaga sa currency na ito. Gagamitin ng balanse ng account ang currency ng account sa kasalukuyang rate kapag magkaiba sila.",
    errors: {
      invalidCode:
        "Ang currency code ay dapat 3–8 letra o numero (hal. CAD, AUD, KWD).",
      nameRequired: "Kinakailangan ang pangalan ng currency.",
      symbolRequired: "Kinakailangan ang simbolo ng currency.",
      invalidExponent: "Ang decimal places ay dapat buong numero mula 0 hanggang 3.",
      alreadyExists: "Mayroon nang currency na %{code}.",
      notFound: "Hindi mahanap ang currency na %{code}.",
      builtinRenameForbidden:
        "Hindi maaaring palitan ang pangalan ng mga built-in currency.",
      builtinDeleteForbidden: "Hindi maaaring burahin ang mga built-in currency.",
      inUseUpdateForbidden:
        "Ginagamit ang currency na ito sa mga kasalukuyang rekord o bilang default currency at hindi maaaring baguhin.",
      inUseDeleteForbidden:
        "Ginagamit ang currency na ito sa mga kasalukuyang rekord o bilang default currency at hindi maaaring burahin.",
      unsupportedDefaultCurrency: "Pumili ng sinusuportahang currency.",
      unsupportedNegativeFormat:
        "Pumili ng sinusuportahang format ng negatibong numero.",
      unsupportedDecimalFormat: "Pumili ng sinusuportahang format ng decimal.",
      unknown: "May nangyaring mali. Pakisubukan muli.",
    },
    decimalFormat: "Format ng Decimal",
    automaticFormat: "Awtomatiko · Batay sa rehiyon ng device",
    chooseCurrency: "Default na Currency",
    chooseCurrencyDescription:
      "Piliin ang currency para sa pinagsamang total at mga bagong account.",
    searchCurrencies: "Maghanap ayon sa pangalan o code ng currency",
    noCurrenciesFound: "Walang currency na tumutugma sa iyong paghahanap.",
    negativeNumberDescription:
      "Piliin kung paano ipapakita ang mga negatibong halaga.",
    decimalFormatDescription:
      "Piliin ang format ng thousands at decimal separator.",
    helpTitle: "Tungkol sa Setup ng Currency",
    helpMessage:
      "Ginagamit ang default na currency para sa pinagsamang total at mga bagong account. Mananatili ang currency ng mga kasalukuyang account. Hindi binabago ng mga display option ang naka-save na halaga.",
  },
  backupSchedule: {
    frequencyLabel: "Dalas",
    daily: "Araw-araw",
    weekly: "Lingguhan",
    monthly: "Buwanan",
    timeLabel: "Oras",
    timeDescription: "Tatakbo pagkatapos ng oras na ito kapag binuksan mo ang app",
    timeAccessibility: "Oras ng backup: %{time}",
    dayOfWeekLabel: "Araw ng linggo",
    dayOfMonthLabel: "Araw ng buwan",
    dayOfMonthDescription: "Gumagamit ng araw 1–28 bawat buwan",
    earlierDayAccessibility: "Mas maagang araw ng buwan",
    laterDayAccessibility: "Mas huling araw ng buwan",
    weekdays: {
      sun: "Lin",
      mon: "Lun",
      tue: "Mar",
      wed: "Miy",
      thu: "Huw",
      fri: "Biy",
      sat: "Sab",
    },
  },
  localBackup: {
    helpAccessibility: "Impormasyon sa storage",
    helpTitle: "Tungkol sa Local Storage at Mga Backup",
    helpMessage:
      "Mananatiling available ang mga local backup sa karaniwang pag-update ng app, ngunit maaari itong mabura kapag in-uninstall ang app o binura ang data nito. Pinapanatili ng automatic backup ang pinakabagong 7 kopya. Mag-export ng backup upang magtabi ng sariling kopya sa Files, Drive, o cloud storage ng iyong device.",
    summaryReadyTitle: "Handa na ang pinakabago mong backup",
    summaryErrorTitle: "Hindi ma-load ang mga local backup",
    summaryCheckingTitle: "Sinusuri ang mga local backup...",
    summaryCheckingDescription: "Binabasa ang pinakabago mong local backup",
    summaryEmptyTitle: "Wala pang local backup",
    summaryEmptyDescription: "Wala pang nagawang backup",
    retry: "Subukan muli",
    retryLoadingAccessibility: "Subukang i-load muli ang mga local backup",
    retrySavedAccessibility: "Subukang i-load muli ang mga naka-save na backup",
    dismiss: "Isara",
    dismissStatusAccessibility: "Isara ang status ng automatic backup",
    sampleTitle: "Sample workspace",
    sampleBody:
      "Naka-pause ang paggawa at pag-iskedyul ng backup para sa sample data. Maaari ka pa ring mag-import o mag-restore ng personal na backup.",
    sectionActions: "MGA AKSYON SA BACKUP",
    sectionAutomatic: "MGA AUTOMATIC BACKUP",
    backUpNow: "Mag-backup ngayon",
    importBackup: "Mag-import ng backup",
    restoreFromLocal: "I-restore mula sa local backup",
    backUpAutomatically: "Awtomatikong mag-backup",
    automaticSwitchAccessibility: "Mga automatic backup",
    proChip: "PRO",
    automaticFailedTitle: "Nabigo ang huling automatic backup",
    automaticWarningTitle: "Kailangan ng pansin ng automatic backup",
    unknownDate: "Hindi kilalang petsa",
    listModal: {
      title: "I-restore mula sa local backup",
      description: "Pumili ng backup na naka-save sa app na ito.",
      closeAccessibility: "Isara",
      closeBackdropAccessibility: "Isara ang listahan ng local backup",
      countSingular: "1 backup",
      countPlural: "%{count} na backup",
      loadingAccessibility: "Nilo-load ang mga backup...",
      errorTitle: "Hindi ma-load ang mga naka-save na backup",
      refreshErrorTitle: "Hindi ma-refresh ang listahan ng backup",
      emptyTitle: "Walang naka-save na backup",
      emptyDescription:
        "Gumawa muna ng backup, o gamitin ang Mag-import ng backup upang pumili ng na-export na file.",
    },
    row: {
      kindManual: "Manual na backup",
      kindAutomatic: "Automatic na backup",
      kindSafety: "Safety backup",
      protected: "May password",
      unprotected: "Walang password",
      invalidDamaged: "%{name} · Hindi wasto o sira",
      exportAccessibility: "I-export ang backup mula %{date}",
      restoreAccessibility: "I-restore ang backup mula %{date}",
      deleteAccessibility: "Burahin ang backup mula %{date}",
    },
    operations: {
      creating: "Gumagawa ng local backup...",
      importing: "Sinusuri ang backup file...",
      exporting: "Inihahanda ang pag-export ng backup...",
      restoring: "Nire-restore ang local backup...",
      deleting: "Binubura ang backup...",
      configuring: "Ina-update ang iskedyul ng automatic backup...",
    },
    confirmRestore: {
      title: "Palitan ang local data?",
      confirm: "I-restore",
      message:
        "I-restore ang %{date}? Papalitan nito ang lahat ng kasalukuyang local na data sa pananalapi. Gagawa muna ng pre-restore safety backup.",
    },
    confirmDelete: {
      title: "Burahin ang backup?",
      confirm: "Burahin",
      message:
        "Aalisin nito ang napiling backup sa app na ito. Hindi maaapektuhan ang na-export na kopya.",
    },
    recordsOnly: {
      title: "Magpatuloy nang walang attachment file?",
      confirmCreate: "I-save ang records-only backup",
      confirmRestore: "I-restore gamit ang records-only safety copy",
      messageSizeLimit:
        "Lumampas sa 32 MiB portable backup limit ang iyong database at mga attachment file. Maaari kang magpatuloy gamit ang records-only na kopya—mase-save ang iyong mga talang pinansyal, ngunit hindi isasama ang mga file ng resibo at tala sa backup na ito.",
      messageAttachmentLimit:
        "Masyadong maraming attachment ng resibo o tala ang iyong workspace para sa isang portable backup. Maaari kang magpatuloy gamit ang records-only na kopya—mase-save ang iyong mga talang pinansyal at hindi gagalawin ang mga file sa device, ngunit hindi isasama ang mga attachment file sa backup na ito.",
      messageMissingOrChanged:
        "May isa o higit pang file ng resibo o tala na nawawala o nabago sa device na ito. Maaari kang magpatuloy gamit ang records-only na kopya—mase-save ang iyong mga talang pinansyal at hindi gagalawin ang mga buong file sa device, ngunit hindi isasama ang mga attachment file sa backup na ito.",
    },
    noticeTitle: {
      success: "Na-update ang local backup",
      warning: "Kailangan ng pansin ng backup",
      error: "Nabigo ang backup",
    },
    toast: {
      frequencyUpdated: "Na-update ang dalas ng backup",
      frequencyUpdatedDesc: "Naka-iskedyul ang %{frequency} na automatic backup.",
      automaticEnabled: "Naka-on ang mga automatic backup",
      automaticEnabledDesc: "Nakaset sa %{frequency} na backup.",
      automaticDisabled: "Naka-off ang mga automatic backup",
      scheduleUpdated: "Na-update ang iskedyul ng backup",
      scheduleWeeklyDesc: "Naka-iskedyul lingguhan tuwing %{weekday}.",
      scheduleMonthlyDesc: "Naka-iskedyul buwanan sa araw %{day}.",
      scheduleTimeDesc: "Naka-iskedyul sa %{time}.",
      scheduleUpdateFailed: "Nabigo ang pag-update ng iskedyul ng backup",
    },
    frequencyWord: {
      daily: "araw-araw",
      weekly: "lingguhan",
      monthly: "buwanan",
    },
    protectionWord: {
      protected: "May password na",
      unprotected: "Walang password na",
    },
    notices: {
      saved:
        "Nai-save ang %{protection} backup sa app na ito (%{size}). Mag-export ng kopya kung gusto mong manatili ito kahit i-uninstall ang app.",
      savedRecordsOnly:
        "Nai-save ang %{protection} records-only backup sa app na ito (%{size}). Hindi naisama ang mga attachment file ng resibo at tala sa kopyang ito.",
      savedRefreshFailed:
        "Nai-save ang %{protection} backup sa app na ito (%{size}), ngunit hindi ma-refresh ang listahan ng backup. Pindutin ang Subukan muli upang i-reload.",
      savedRecordsOnlyRefreshFailed:
        "Nai-save ang %{protection} records-only backup sa app na ito (%{size}), ngunit hindi ma-refresh ang listahan ng backup. Pindutin ang Subukan muli upang i-reload.",
      deletedRefreshFailed:
        "Nabura ang backup, ngunit hindi ma-refresh ang listahan ng backup. Pindutin ang Subukan muli upang i-reload.",
      scheduleInitialBackupFailed:
        "Nai-save ang iyong iskedyul ng automatic backup, ngunit hindi natapos ang unang backup. %{reason}",
      automaticPruneWarning:
        "Nai-save ang pinakabago mong automatic backup, ngunit hindi nabura ang mga mas lumang kopya.",
      restoredSuccess: "Matagumpay na na-restore ang backup mula %{date}.",
      restoredActive: "Na-restore ang backup mula %{date} at aktibo na ito ngayon.",
      safetySavedNote: "Nai-save ang isang pre-restore safety copy.",
      safetyRecordsOnlyNote:
        "Nai-save ang isang records-only pre-restore safety copy (walang file ng resibo o tala).",
      legacyAttachmentNote:
        "Mga tala lang ng attachment ang nasa lumang backup na ito. Hindi maibabalik ang mga nawawalang file ng resibo o dokumento mula rito.",
      postRestoreCleanupWarning:
        "Nagkaroon ng isyu sa post-restore cleanup. I-restart ang app kung may mukhang hindi napapanahon.",
      postRestoreSyncPaused:
        "Na-pause ang Quick Sync dahil may ibang pagbabago habang nagre-restore.",
    },
    errors: {
      generic: "Nabigo ang operasyon sa local backup.",
      incorrectPassphrase:
        "Mali ang password ng backup, o sira ang backup file.",
      invalidBackup: "Hindi ito wastong Kaizen Finance backup file.",
      storageFull:
        "Kulang ang storage ng device upang mai-save ang backup na ito.",
      restoreStorageFull:
        "Kulang ang storage ng device upang mai-restore ang backup na ito.",
      fileUnavailable: "Hindi na available ang backup file na iyon.",
      webUnavailable:
        "Available ang mga local backup sa mga iOS at Android app.",
      tooManyAttachments:
        "Masyadong maraming attachment para sa isang portable backup.",
      tooLarge:
        "Lumampas ang backup na ito sa sinusuportahang 32 MiB portable backup size.",
      attachmentMissingOrChanged:
        "May attachment na nawawala o nabago. I-download ang mga nawawalang attachment bago mag-backup.",
      rollbackFailed:
        "Nabigo ang pag-restore at hindi maibalik ang orihinal na database. Mag-recover mula sa pre-restore safety backup.",
    },
    passphrase: {
      createTitle: "Proteksyon ng backup",
      restoreTitle: "I-unlock ang backup",
      createSubtitle:
        "Piliin kung kailangan ng password ng backup na ito kapag ire-restore.",
      restoreSubtitle:
        "Ilagay ang password na ginamit noong ginawa ang backup na ito.",
      dismissAccessibility: "Isara ang form ng passphrase",
      closeAccessibility: "Isara",
      noPasswordLabel: "Walang password",
      noPasswordDescription:
        "I-restore nang walang password. Mababasa ito ng sinumang may hawak ng file.",
      usePasswordLabel: "Gumamit ng password",
      usePasswordDescription:
        "I-encrypt ang backup. Kakailanganin mo ang password na ito upang ma-restore ito.",
      passwordAccessibility: "Password ng backup",
      passwordPlaceholder: "Hindi bababa sa 12 karakter",
      confirmAccessibility: "Kumpirmahin ang passphrase ng backup",
      confirmPlaceholder: "Kumpirmahin ang passphrase",
      warningUnencrypted:
        "Hindi mai-encrypt ang backup na ito. Panatilihing ligtas ang file at ang iyong device.",
      warningPassword:
        "Hindi mababawi ng Kaizen Finance ang nakalimutang password.",
      cancel: "Kanselahin",
      createAction: "Gumawa ng backup",
      restoreAction: "I-restore",
      checkTitle: "Suriin ang proteksyon ng backup",
      errorTooShort: "Gumamit ng hindi bababa sa 12 karakter.",
      errorTooLong: "Huwag lumampas sa 128 karakter.",
      errorMismatch: "Hindi magkatugma ang mga passphrase.",
    },
  },
  googleDriveBackup: {
    attachmentsIncluded: "Kasama ang mga attachment file",
    attachmentRecordsOnly: "Mga tala lang; walang attachment file",
    attachmentCoverage: "Kasama sa mga bagong backup ang mga attachment file. Mga tala lang ang nasa lumang backup; hindi nito maibabalik ang nawawalang file.",
    helpTitle: "Tungkol sa Google Drive Backup",
    helpMessage:
      "Magtabi ng exported copy ng financial database sa Google Drive account mo at i-restore ito sa ibang device. Ikonekta ang account, gumawa ng backup kapag kailangan, at pumili ng naka-save na archive kapag magre-restore.",
    loading: "Nilo-load ang Google Drive backup...",
    loadingBackups: "Nilo-load ang mga backup...",
    onboardingQuickSyncPromptTitle: "May Quick Sync backup",
    onboardingQuickSyncPromptMessage:
      "May awtomatikong Quick Sync file sa Google Drive. I-restore ito para sa pinakabagong data, o pumili ng full encrypted backup.",
    restoreQuickSyncTitle: "I-restore ang Quick Sync",
    restoreQuickSyncDescription: "Pinakabagong auto-sync noong %{date}",
    restoreQuickSyncAction: "I-restore ang Quick Sync",
    restoreQuickSyncUseFullBackup: "Pumili ng full backup",
    restoreQuickSyncConfirmTitle: "I-restore ang Quick Sync?",
    restoreQuickSyncConfirmMessage:
      "Pinapalitan nito ang lahat ng lokal na data ng Quick Sync file at ibinabalik ang Quick Sync sa device na ito.",
    disconnectAction: "I-disconnect",
  },
  language: {
    helpTitle: "Tungkol sa Wika",
    helpMessage:
      "Piliin ang wikang gagamitin sa navigation at mga setting. Ang default ng system ay sumusunod sa wika ng device kapag may suportadong translation.",
    searchPlaceholder: "Maghanap ng wika",
    searchAccessibility: "Maghanap ng wika",
    systemDefault: "Default ng system",
    systemDefaultDescription: "Kasalukuyang %{language}",
    selectedAccessibility: "%{language}, napili",
    optionAccessibility: "Gamitin ang %{language}",
    moreComingSoon: "Mas marami pang wika ang paparating.",
    noResultsTitle: "Walang nahanap na wika",
    noResultsDescription: "Subukan ang ibang pangalan ng wika o locale code.",
    saveErrorMessage: "Hindi ma-save ang napili mong wika. Pakisubukan muli.",
  },
  scheduledTransactions: {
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
  },
  themePicker: {
    closeAccessibility: "Isara ang tagapili ng tema",
    title: "Pumili ng hitsura",
    subtitle:
      "I-preview ang buong palette ng app bago umalis sa screen na ito.",
    followDevice: "Sundin ang hitsura ng device",
    followDeviceDescription: "Paper sa light mode at Ink sa dark mode.",
    palettes: "MGA PALETTE",
    choices: "%{count} pagpipilian",
    tabPresets: "Mga Preset",
    tabCustomStudio: "Custom Studio",
    customBannerTitle: "Custom Theme Studio",
    customBannerSubtitle:
      "Gumawa ng sarili mong kombinasyon ng kulay at surface tint.",
    customBannerActive:
      "Kasalukuyang ginagamit ang iyong custom na kulay ng tema.",
    customizeAction: "I-customize",
    filterAll: "Lahat",
    livePreview: "LIVE NA PREVIEW",
    activeBadge: "Aktibo",
    baseModeLabel: "Base Mode",
    modeLight: "Maliwanag",
    modeDark: "Madilim",
    modeOled: "OLED Itim",
    presetCardAccessibility: "%{name}, %{mode} na tema",
    surfaceTintLabel: "Tint ng Surface at Card",
    surfaceTintHint:
      "Ihalo ang iyong pangunahing kulay sa background at mga card.",
    tintNeutral: "Neutral",
    tintSubtle: "Banayad",
    tintRich: "Matingkad",
    primaryColorLabel: "Pangunahing Kulay",
    primaryColorHint: "Mga button, aktibong tab, at pangunahing highlight.",
    primaryUsedFor:
      "Ginagamit sa: Action buttons (Save/Add), aktibong tabs, floating action button (+), napiling chips, at progress bars ng badyet at layunin.",
    accentColorLabel: "Accent na Kulay",
    accentColorHint: "Pangalawang highlight, mga badge, at chart.",
    accentUsedFor:
      "Ginagamit sa: Kai AI assistant badges & sparkles, pangalawang sukatan sa ulat (savings rate), at mga notification icon.",
    applyCustomTheme: "Gamitin ang Custom Theme",
    applyingTheme: "Inilalapat ang Tema...",
    unlockCustomThemePro: "I-unlock ang Pro para Gamitin ang Custom Theme",
    customShadeLabel: "I-adjust ang Tingkad at Liwanag",
  },
  subscriptions: {
    title: "Mga Subscription",
    monthlyBurnRate: "Buwanang Gastos",
    perMonth: "/ buwan",
    yearlyProjected: "Taunang Proyekto",
    activeCount: "%{count} Aktibo",
    dueIn7Days: "%{count} dapat bayaran ngayong linggo",
    trialsActive: "%{count} naka-Trial",
    filterAll: "Lahat",
    filterActive: "Aktibo",
    filterTrial: "Libreng Trial",
    filterPaused: "Naka-pause",
    filterCancelled: "Kinansela",
    filterArchived: "Naka-archive",
    cycleWeekly: "Lingguhan",
    cycleMonthly: "Buwanan",
    cycleQuarterly: "Kada 3 Buwan",
    cycleSemiAnnual: "Kada 6 Buwan",
    cycleYearly: "Taunan",
    cycle_weekly: "/ linggo",
    cycle_monthly: "/ buwan",
    cycle_quarterly: "/ 3buwan",
    cycle_semi_annual: "/ 6buwan",
    cycle_yearly: "/ taon",
    statusPaused: "Naka-pause",
    statusCancelled: "Kinansela",
    trialEndsToday: "Magtatapos ang trial ngayon",
    trialEndsTomorrow: "Magtatapos ang trial bukas",
    trialEndsInDays: "Magtatapos ang trial sa loob ng %{count}d",
    dueToday: "Dapat bayaran ngayon",
    dueTomorrow: "Bukas",
    inDays: "Sa loob ng %{count} araw",
    overdueDays: "%{count}d lampas na sa takdang araw",
    markPaid: "Markahang Bayad",
    recordPaymentTitle: "Itala ang Pagbabayad",
    paymentDate: "Petsa ng Transaksyon",
    selectPaymentAccount: "Account na Pambayad",
    rollForwardNotice:
      "Magtatala ito ng gastos sa iyong ledger at isusulong ang countdown ng susunod na pag-renew.",
    confirmPayment: "Kumpirmahin ang Bayad",
    newSubscription: "Bagong Subscription",
    editSubscription: "I-edit ang Subscription",
    quickPresets: "Mga Sikat na Serbisyo",
    nameLabel: "Pangalan ng Subscription",
    namePlaceholder: "hal. Netflix, Spotify, Gym",
    amountLabel: "Halaga / Gastos",
    amountPositive: "Maglagay ng halagang higit sa zero, kasama ang bayad sa pag-renew pagkatapos ng trial.",
    checkDetails: "Suriin ang detalye ng suskripsyon",
    billingCycle: "Siklo ng Paniningil",
    paymentAccount: "Binabayaran Mula sa Account",
    selectAccount: "Pumili ng Account",
    category: "Kategorya",
    selectCategory: "Pumili ng Kategorya",
    activeStatusTitle: "Aktibong Subskripsyon",
    activeStatusHelp: "Tulong sa Katayuan ng Subskripsyon",
    activeStatusDesc:
      "Kapag aktibo, normal na sinusubaybayan ang mga renewal at paalala. Ang pag-pause ay nagpapatigil sa mga darating na paalala at nakaiskedyul na pagbabayad.",
    freeTrialTitle: "Libreng Trial Mode",
    freeTrialDesc:
      "Minamarkahan ito bilang trial na may maagang alerto upang makapagkansela bago masingil.",
    autoPostTitle: "Awtomatikong I-post sa Ledger",
    autoPostDesc:
      "Awtomatikong gagawa ng transaksyon sa iyong ledger sa nakatakdang araw ng pag-renew.",
    cancellationUrlLabel: "Web Link para sa Pamamahala / Pagkansela",
    firstBillingDate: "Unang Singil / Susunod na Petsa ng Pag-renew",
    firstBillingDateDesc:
      "Ang batayang petsa na ginagamit upang kalkulahin ang siklo ng paniningil at countdown sa pag-renew.",
    selectBillingDate: "Pumili ng Petsa",
    exactDay: "Eksaktong araw",
    cycleDescWeekly: "Sisingilin tuwing %{day} ng linggo",
    cycleDescMonthly: "Sisingilin tuwing ika-%{day} ng bawat buwan",
    cycleDescQuarterly: "Sisingilin kada 3 buwan sa ika-%{day} (susunod: %{date})",
    cycleDescSemiAnnual: "Sisingilin kada 6 buwan sa ika-%{day} (susunod: %{date})",
    cycleDescYearly: "Sisingilin taon-taon tuwing %{date}",
    trialDuration: "Tagal ng Trial",
    customDate: "Pasadyang Petsa",
    trialEndsAtTitle: "Petsa ng Pagkawalang-bisa ng Trial",
    trialSummaryCaption: "Magtatapos ang trial sa %{date} (%{daysLeft})",
    reminderLeadDays: "Ipaalala Bago Mag-renew",
    reminderSummary: "Mag-aalerto %{days} araw bago ang petsa.",
    noReminders: "Walang nakatakdang paalala.",
    contractEndsOn: "Pagtatapos ng Kontrata / Ends On",
    contractEndsOnDesc:
      "Opsyonal na petsa ng pagtatapos ng kontrata o promo kung kailan awtomatikong hihinto ang paniningil.",
    noExpiration: "Walang petsa ng pagtatapos (tuloy-tuloy)",
    freeTrialHelp: "Tulong para sa Libreng Trial",
    freeTrialHelpTitle: "Tungkol sa Libreng Trial Mode",
    freeTrialHelpMessage:
      "Minamarkahan ito bilang aktibong trial. Makakatanggap ka ng maagang paalala upang makapagkansela bago masingil ang iyong card.",
    autoPostHelp: "Tulong para sa Auto-Post",
    autoPostHelpTitle: "Tungkol sa Awtomatikong Pag-post sa Ledger",
    autoPostHelpMessage:
      "Kapag naka-on, awtomatikong magtatala ng transaksyon sa iyong ledger sa bawat petsa ng renewal nang hindi kailangan ng manu-manong kumpirmasyon.",
    notesPlaceholder: "Tier ng plano, paalala sa account, atbp.",
    searchPlaceholder: "Maghanap ng subscription, utility, serbisyo...",
    emptyTitle: "Wala Pang Naka-track na Subscription",
    emptyDescription:
      "Subaybayan ang iyong mga recurring membership, streaming apps, gym, at bayarin sa isang lugar na may countdown sa renewal.",
    addFirstAction: "Magdagdag ng Subscription",
    addSubscription: "Magdagdag ng Subscription",
    noMatchTitle: "Walang nahanap na tugmang subscription",
    noMatchDescription: "Subukang baguhin ang iyong paghahanap o lumipat ng tab.",
    createdToast: "Naidagdag ang subscription",
    updatedToast: "Na-update ang subscription",
    deletedToast: "Nabura ang subscription",
    archivedToast: "Nai-archive ang subscription",
    restoredToast: "Naibalik ang subscription",
    pausedToast: "Naka-pause ang subscription",
    resumedToast: "Naipagpatuloy ang subscription",
    paymentRecordedToast: "Naitala ang bayad para sa %{name}",
    manageOnline: "Pamahalaan",
    resume: "Ipagpatuloy",
    pause: "I-pause",
    restore: "Ibalik",
    deletePermanently: "Permanenteng Burahin",
    deleteConfirmTitle: "Burahin ang Subscription",
    deleteConfirmMessage:
      'Sigurado ka bang nais mong permanenteng burahin ang "%{name}"? Hindi mabubura ang mga nakaraang transaksyon ng gastos sa iyong mga account.',
    archiveConfirmTitle: "I-archive ang Subscription",
    archiveConfirmMessage:
      'May mga naitalang bayad na ang "%{name}" sa iyong ledger. Ililipat ito sa Naka-archive upang mapanatili ang iyong kasaysayan ng transaksyon at ihinto ang mga paalala. Maaari mo itong ibalik anumang oras.',
    restoreConfirmTitle: "Ibalik ang Subscription",
    restoreConfirmMessage:
      'Nais mo bang ibalik ang "%{name}"? Muling ia-activate ang countdown sa renewal at ang recurring schedule nito.',
  },
  versionHistory: {
    heading: "Kasaysayan ng Bersyon",
    continue: "Magpatuloy",
    dismissAccessibility: "Isara ang kasaysayan ng bersyon",
    versionLabel: "Bersyon %{version}",
    empty: "Wala pang release notes para sa bersyong ito.",
    categories: {
      new: "Bago:",
      improve: "Pinaunlad:",
      fix: "Inayos:",
      feature: "Bagong Feature",
      update: "Update",
      accounts: "Mga Account",
      transactions: "Mga Transaksyon",
      calendar: "Kalendaryo",
      budgets: "Mga Badyet",
      scheduledTransactions: "Naka-iskedyul na Transaksyon",
      creditCards: "Mga Credit Card",
      goals: "Mga Layunin",
      reports: "Mga Ulat at Analytics",
      security: "Privacy at Seguridad",
      backup: "Backup at Pag-sync",
      general: "Pangkalahatan",
    },
    v180: {
      date: "Nobyembre 18, 2026",
      newItem1:
        "I-export ang lahat ng account, kasalukuyang balanse, at buod ng pocket sa isang malinis na CSV spreadsheet.",
      newItem2:
        "Mag-import ng mga account mula sa spreadsheet sa unang pag-setup ng app.",
      newItem3:
        "Gumawa agad ng bagong uri ng account habang nagtutugma ng accounts sa data import.",
      newItem4:
        "Pumili mula sa mahigit 150 opisyal na pera sa buong mundo na may angkop na simbolo.",
      newItem5:
        "Mag-import ng mga credit card account at transaksyon kasama ang credit limit at petsa ng singil.",
      newItem6:
        "Magbigay ng babala bago i-overwrite ang mas bagong Quick Sync data mula sa ibang device, na may opsyonal na pangalan ng device.",
      improveItem1:
        "Maghanap at magsala ng pera nang mabilis habang nag-o-onboarding.",
      improveItem2:
        "Linawin ang mga label ng uri ng account upang maging mas madali ang pag-aayos.",
      improveItem3:
        "Itampok ang pag-export ng mga CSV file at pag-collapse ng mga grupo sa walkthrough.",
      improveItem4:
        "Pabilisin ang pagbukas ng app at pag-load ng Home, Accounts, Transactions, Calendar, at Search.",
      improveItem5:
        "Pahusayin ang bilis ng pag-scroll, pagsasala, at pag-type sa malalaking listahan ng transaksyon at budget.",
      improveItem6:
        "Iangkop ang mga mungkahi sa Chat with Kai gamit ang sarili mong mga account para sa gastos, kita, at paglipat.",
      improveItem7:
        "Ipakita nang malinaw ang limitasyon ng libreng plano na may opsyong mag-Unlock ng Pro habang nag-i-import.",
      improveItem8:
        "Itampok ang hilera ng transaksyon sa walkthrough upang ipakita ang mabilisang pag-swipe pakaliwa para sa Duplicate at Delete.",
      fixItem1:
        "Inayos ang pag-navigate sa pag-import sa onboarding para makabalik sa mga opsyon nang hindi naiipit.",
      fixItem2:
        "Pinanatiling nakapirmi ang kahon ng paghahanap ng currency sa itaas na may gabay pababa.",
      fixItem3:
        "Inalis ang pagkaantala sa pagbukas ng form ng transaksyon gamit ang mabilis na skeleton loader at mas madaling pinduting buton ng pagsasara.",
      fixItem4:
        "Ayusin ang hindi kailangang background update ng widget at pagbagal pagbalik sa app para mabilis ang pindot.",
      fixItem5:
        "Ayusin ang hindi agarang pag-refresh ng listahan ng transaksyon kapag nagdagdag gamit ang quick entry.",
      fixItem6:
        "Panatilihing buo ang usapan at mga draft na transaksyon sa Chat with Kai kapag nag-edit o muling nagbukas nito.",
      fixItem7:
        "Palitan ang Balance date sa Petsa ng pagbukas at ayusin ang pagitan ng mga card sa Hakbang 1 ng import.",
      fixItem8:
        "Pahusayin ang katatagan ng memorya at pigilan ang biglaang pagsara ng app kapag nag-reset ng data matapos ang maraming transaksyon.",
      fixItem9:
        "Ayusin ang pagtalon ng mga buton kapag lumilipat ng screen at itago ang mga ad habang bukas ang keyboard.",
      fixItem10:
        "Ayusin ang lumang target sa Monthly Budget widget matapos baguhin ang target para sa isang buwan.",
      fixItem11:
        "Pabilisin ang Dashboard, pag-refresh ng mga subscription, at CSV export, at ayusin ang kabuuan ng maraming kategorya.",
      fixItem12:
        "Ayusin ang naka-iskedyul na bayad sa subscription na nagdaragdag sa balanse sa halip na magbawas.",
    },
    v170: {
      date: "Nobyembre 18, 2026",
      newItem1:
        "Subaybayan ang mga suskripsyon at bayarin gamit ang renewal countdown, trial dates, at kabuuang buwanang gastos.",
      newItem2:
        "I-link ang mga suskripsyon sa naka-iskedyul na transaksyon at pockets para sa awtomatikong pagsubaybay.",
      newItem3:
        "Matutunan kung paano pamahalaan ang mga suskripsyon gamit ang interactive na sunod-sunod na gabay.",
      improveItem1:
        "Tingnan ang pinakabagong balanse at listahan ng transaksyon sa itaas ng mga detalye ng account.",
      improveItem2:
        "Ipakita ang kumpletong halaga at kabuuang pinansyal sa loob ng mga ulat ng Net Worth.",
      improveItem3:
        "Magdagdag ng mabilisang gabay at help popups para sa backup at sync cards ng Google Drive.",
      improveItem4:
        "Ihiwalay ang mga suskripsyon sa limitasyon ng libreng bilang ng mga naka-iskedyul na transaksyon.",
      improveItem5:
        "Ipakita lamang ang mensahe ng developer pagkatapos magtala ng mga regular na transaksyon.",
      improveItem6:
        "Gawing mas maayos ang mga walkthrough tour gamit ang pare-parehong disenyo sa lahat ng screen.",
      improveItem7:
        "I-explore ang mga screen at form sa sariling oras gamit ang mga tour button sa halip na mga biglaang popup.",
      fixItem1:
        "Ayusin ang mga error sa Google Drive sync at database kapag nagpapalit ng nakakonektang account.",
      fixItem2:
        "Ipakita ang tumpak na status ng sync na direktang na-verify sa mga file sa Google Drive.",
      fixItem3:
        "Ayusin ang pag-render ng mga nakatagong modal upang mapanatiling mabilis at maayos ang pag-navigate.",
      fixItem4:
        "I-adjust ang pwesto ng notification toast upang hindi matakpan ang mga pindutan sa screen.",
    },
    v162: {
      date: "Nobyembre 16, 2026",
      improveItem1:
        "Gawing mas maayos ang privacy settings sa pamamagitan ng pag-alis ng paulit-ulit na paglalarawan.",
      improveItem2:
        "Magdagdag ng daan-daang nakaka-inspire na kasabihan tungkol sa cash flow, liquidity, at motibasyon sa pananalapi.",
      fixItem1:
        "Ayusin ang isyu kung saan maaaring mabigo ang pag-reset ng lahat ng data sa mga account na may dating tala.",
      fixItem2:
        "Ayusin ang mga pindutan ng duplicate at delete na sumisilip sa likod ng mga card ng transaksyon.",
    },
    v161: {
      date: "Nobyembre 15, 2026",
      fixItem1:
        "Ayusin ang isyu kung saan maaaring biglang magsara ang app pagkabukas matapos ang bagong install.",
    },
    v160: {
      date: "Nobyembre 15, 2026",
      newItem1:
        "Magdagdag ng mga kontrol sa anonymous analytics at crash reporting upang mapanatiling mabilis at maaasahan ang Kaizen.",
      improveItem1:
        "Pagandahin ang katatagan ng app gamit ang awtomatikong pagtuklas ng error at bilis ng pagtugon.",
    },
    v151: {
      date: "Nobyembre 15, 2026",
      improveItem1:
        "Pakinisin ang mga layout ng screen at pagbutihin ang scrolling sa Mga Badyet, Kategorya, Kalendaryo, at Layunin.",
    },
    v150: {
      date: "Nobyembre 10, 2026",
      newItem1:
        "Mag-import ng mga account at kasaysayan ng transaksyon mula sa mga CSV file na may gabay sa pagtutugma.",
      newItem2:
        "Suriin ang mga balanse, maghanap ng magkakaparehong tala, at gumawa ng safety backup bago mag-import.",
      newItem3:
        "I-download ang mga halimbawang CSV template nang direkta sa iyong device para sa madaling pag-format.",
      newItem4:
        "Magdagdag ng paunang pag-post upang maitala nang maaga ang mga nakaiskedyul na transaksyon patungo sa susunod na siklo.",
      newItem5:
        "Magdagdag ng mga interactive na walkthrough tour para sa Credit Cards at Reports upang galugarin ang mga feature at chart.",
      improveItem1:
        "Palawakin ang Net Worth gamit ang full-screen inspector, 7-araw at taunang view, mga tooltip, at filter ng taon.",
      improveItem2:
        "Pabutihin ang mga walkthrough tour gamit ang matingkad na buttons, malinaw na Skip option, at maayos na hakbang.",
      improveItem3:
        "Gawing mas simple ang pagtala ng transaksyon gamit ang pinag-isang petsa at oras, at pinadaling transfer options.",
      improveItem4:
        "Pahusayin ang mga filter ng transaksyon gamit ang multi-select label dropdown at madaling ma-access na Clear All button.",
      improveItem5:
        "Magdagdag ng tap-to-reverse sorting na may skeleton loading, return-to-top button, at bilugang swipe action cards.",
      improveItem6:
        "Pahusayin ang Credit Cards gamit ang mga filter ng cutoff date, review ng aktibidad, at maayos na mga setting.",
      improveItem7:
        "Buksan ang mga detalye ng account mula sa dashboard at panatilihing nakikita ang balanse habang nag-e-edit.",
      improveItem8:
        "Magpakita ng toast notification at panatilihing nakikita ang halaga kapag nag-e-edit ng mga iskedyul.",
      improveItem9:
        "Gawing mas maayos ang privacy button sa itaas na may interactive na loading indicator.",
      improveItem10:
        "Gawing mas simple ang Settings, i-standardize ang mga kumpirmasyon, at kumpirmahin ang pag-reset sa pag-type ng RESET.",
      improveItem11:
        "I-toggle ang expanded o collapsed view ng account groups at itakda ang iyong default na nais sa Settings.",
      improveItem12:
        "Gumawa ng mga custom hex color sa Theme Studio na may maayos at magkatugmang swatches sa bawat screen.",
      improveItem13:
        "Gawing mas maayos ang Google Drive connection gamit ang disconnect chip, skeleton loader, at backup toast feedback.",
      improveItem14:
        "Magdagdag ng mga arrow button, floating scroll indicator, at makikinis na animation sa mga switch.",
      improveItem15:
        "Gawing simpleng flat line ang divider sa sidebar search na may indicator para sa aktibong screen.",
      improveItem16:
        "I-standardize ang mga help at info icon sa lahat ng screen at magpakita ng count badges sa mga budget chip.",
      improveItem17:
        "Ilagay ang field ng tala sa ilalim ng pamagat ng goal at magpakita ng kumpirmasyon sa unsaved category changes.",
      improveItem18:
        "Ayusin ang ayos ng SQLite Monitor at magpakita ng progress modal habang isinasagawa ang database vacuuming.",
      fixItem1:
        "Siguraduhing ganap na itinatago ng privacy mode ang mga balanse, paggamit ng credit card, at mga numero ng ulat.",
      fixItem2:
        "Panatilihing nakikita ang mga halaga kapag sinusuri ang mga statement ng credit card kahit naka-on ang privacy mode.",
      fixItem3:
        "Ayusin ang mga gabay sa walkthrough upang hindi magpatong-patong ang mga button o mag-trigger ng maling tour.",
      fixItem4:
        "Pigilan ang app lock habang pumipili ng larawan o nagbabahagi ng file, at panatilihing naka-lock ang version history.",
      fixItem5:
        "Pabilisin ang paglipat ng screen at alisin ang pagka-freeze kapag nagpapalit ng tab, petsa, wika, o tema.",
      fixItem6:
        "Ayusin ang biglaang pagsasara ng app kapag binubuksan ang Reports at tiyaking mabilis bumukas ang mga form.",
      fixItem7:
        "Pigilan ang error sa pagpapalit ng uri ng transfer sa mga transaksyon at ayusin ang shortcut sa Top Spending.",
      fixItem8:
        "Panatilihing nakikita ang mga input field ng kulay at hex code sa ibabaw ng virtual keyboard.",
      fixItem9:
        "Ayusin ang pagpili ng buwan sa net worth chart at kulayan ang growth chart ayon sa pagtaas o pagbaba.",
      fixItem10:
        "Ayusin ang pagpapalit ng Google Drive account para awtomatikong mag-relink at linawin ang gabay sa backup.",
      fixItem11:
        "Ayusin ang animation ng mga toggle switch at ihanay ang mga switch sa dashboard at mga setting.",
      fixItem12:
        "Ayusin ang layout spacing, border overlap, at padding sa mga chart card, developer note, at form ng pera.",
    },
    v140: {
      date: "Nobyembre 5, 2026",
      newItem1:
        "Alugin ang iyong telepono para mabilisang buksan ang Chat kay Kai o pagtatala, may setting sa Gestures.",
      newItem2:
        "I-toggle ang positibo o negatibong halaga sa mga schedule upang madaling maitala ang mga refund at adjustment sa kita.",
      newItem3:
        "Iwasan ang aksidenteng pagkawala ng datos sa mga form gamit ang paalala kapag may hindi pa nai-save na pagbabago.",
      newItem4:
        "Mabilis na itago ang mga balanse at halaga sa buong app sa isang pindot lang sa stealth eye toggle.",
      newItem5:
        "I-customize ang vibration feedback at tunog kapag nagtatala ng transaksyon o gumagamit ng calculator.",
      newItem6:
        "Mabilis na kopyahin o burahin ang transaksyon sa pamamagitan ng pag-swipe pakaliwa sa talaan upang makita ang mga aksyon.",
      improveItem1:
        "I-customize ang background at kulay ng text ng daily quote sa dashboard o i-reset sa default.",
      improveItem2:
        "Ilagay ang mga kulay ng tala sa itaas ng pamagat para madaling makita at mapalitan.",
      improveItem3:
        "Panatilihing laging aktibo ang Pagbati at Petsa sa dashboard habang malayang inaayos ang ibang card.",
      improveItem4:
        "Gawing mas simple ang paggawa ng pockets sa pamamagitan ng pag-alis ng hindi ginagamit na target amount.",
      improveItem5:
        "Paganahin ang Quick Date pills (Ngayon, Kahapon, Kalendaryo) o klasikong petsa sa pagtala ng transaksyon.",
      improveItem6:
        "Isaayos ang Settings sa malinaw at madaling puntahang mga grupo para sa mas mabilis na pag-navigate.",
      improveItem7:
        "Magpakita ng malilinaw na empty states na may aksyong pindutan sa mga layunin at talaan.",
      improveItem8:
        "Direktang pumunta sa mga tumutugmang tala at prefilled filter kapag pumipindot sa mga resulta ng paghahanap.",
      fixItem1:
        "Ayusin ang mga icon at teksto sa dashboard na nagiging mahirap basahin kapag gumagamit ng sariling kulay.",
      fixItem2:
        "Ayusin ang mga pindutan sa ibaba ng tablet sidebar na natatakpan kapag naka-enable ang three-button navigation.",
      fixItem3:
        "Ayusin ang nawawalang salin sa Filipino at Espanyol sa mga kamakailang transaksyon ng dashboard.",
      fixItem4:
        "Siguraduhing ganap na naitatago ng stealth mode ang mga kabuuang bilang sa ledger, balance sheet, at tsart.",
      fixItem5:
        "Ayusin ang pull-to-refresh na hindi gumagana sa talaan ng mga transaksyon.",
    },
    v130: {
      date: "Nobyembre 2, 2026",
      newItem1:
        "Gumawa ng sarili mong kombinasyon ng kulay sa bagong Custom Theme Studio.",
      newItem2:
        "I-customize ang ayos ng Home screen gamit ang bagong Cashflow, Accounts, at Top Spending card.",
      newItem3:
        "Magdagdag ng Quick Actions card sa iyong Home screen at timplahin ang custom na kulay gamit ang visual shade picker.",
      newItem4:
        "Makatanggap ng abiso sa loob ng app upang madaling ma-download at mailapat ang mga bagong update mula sa Google Play.",
      improveItem1:
        "Magdagdag ng mga bagong tinted light at dark theme preset at i-sync ang napiling tema sa iyong mga device.",
      improveItem2:
        "Ipakita ang arawang net total at aktibong filter chips sa screen ng Mga Transaksyon.",
      improveItem3:
        "Direktang buksan ang mga kaugnay na transaksyon mula sa mga card sa Dashboard, Badyet, at Layunin.",
      improveItem4:
        "Ipakita kung saan ginagamit ang mga kulay ng tema at pumili mula sa iyong mga naka-save na kulay.",
      improveItem5:
        "Pag-isahin ang mga swatch ng kulay sa Custom Theme Studio at mga setting gamit ang iisang palette.",
      improveItem6:
        "Gawing mas malinaw ang mga kulay ng icon sa settings para sa pangunahing aksyon at espesyal na tampok.",
      improveItem7:
        "Isaayos ang mga screen ng format ng pera gamit ang on-demand na tulong at mas malinis na mga opsyon.",
      fixItem1:
        "Ayusin ang nagkakapatong na mga badge at napuputol na teksto sa navigation menu at mga card.",
      fixItem2:
        "Ayusin ang bilis at katatagan sa pagbukas ng app at mga screen.",
      fixItem3:
        "Inayos ang Quick Actions sa Home na nagbubukas ng Gastos sa halip na Kita o Paglilipat.",
      fixItem4:
        "Pigilan ang pag-scroll ng screen habang inihahanda o ipinapakita ang gabay sa unang paggamit.",
      fixItem5:
        "Ayusin ang isyu kung saan hindi makagawa o makapag-save ng Grupo ng Pondo ang mga datihang user.",
      fixItem6:
        "Ayusin ang paglabas ng pulang kulay kapag pumipili ng puti o neutral na kulay sa Custom Theme Studio.",
      fixItem7:
        "Ayusin ang mga pindutan at listahan ng pagpipilian na natatakpan ng navigation bar ng telepono.",
    },
    v121: {
      date: "Oktubre 28, 2026",
      newItem1:
        "Pumili sa pagitan ng Suriin Muna o Awtomatikong Pag-save sa Chat with Kai.",
      improveItem1:
        "Tingnan ang bersyon ng app at status ng plano sa seksyon ng Tungkol sa App sa settings.",
      improveItem2:
        "Pinasimple ang mga form ng account at transaksyon gamit ang mas malinis at minimalist na disenyo.",
      improveItem3:
        "Gawing mas simple ang mga setting, kategorya, at dashboard card para sa mas malinis na layout.",
      improveItem4:
        "Pinasimple ang Quick Search, mga form, at mga screen ng backup at seguridad para sa mas malinis na karanasan.",
      fixItem1:
        "Panatilihin ang piniling positibo o negatibong senyales kapag nagtatala ng mga refund o bawas sa kita.",
      fixItem2:
        "Agad na i-update ang draft card sa chat pagkatapos i-edit at i-save sa form.",
      fixItem3:
        "Gawing negatibo ang senyales para sa mga pananagutan at positibo para sa mga ari-arian kapag zero ang panimulang balanse.",
    },
    v120: {
      date: "Oktubre 27, 2026",
      newItem1:
        "Makisabay kay Kai para mabilis na magtala ng mga gastos, transaksyon, at magtanong tungkol sa pananalapi.",
      newItem2:
        "Tingnan ang iyong mga balanse at pananalapi mula mismo sa home screen ng iyong telepono.",
      newItem3:
        "Ayusin at pamahalaan ang iyong mga madalas na tindahan at binabayaran sa isang lugar.",
      improveItem1:
        "Turuan si Kai ng iyong mga paboritong keyword at pumili ng mga kategorya sa mismong usapan.",
      improveItem2:
        "Dumiretso sa mga paglilipat, ulat, at AI chat mula sa Quick Search.",
      improveItem3:
        'Pindutin ang "Laktawan muna" sa mga pagdiriwang ng layunin at badyet upang makabalik agad sa dashboard.',
      fixItem1:
        "Masiyahan sa mas mabilis at maayos na pag-scroll habang tinitingnan ang kasaysayan ng transaksyon.",
      fixItem2:
        "Inayos ang teksto ng pindutan at mga mensahe ng pagbati sa Ingles, Espanyol, at Filipino.",
      fixItem3:
        "Gamitin ang iyong default na account para sa gastos o kita sa Chat kapag walang binanggit na account.",
      fixItem4:
        "Tamang halaga sa Chat para sa Japanese Yen, Korean Won, at zero-decimal currencies.",
      fixItem5:
        "Maaari nang palitan ang currency ng savings goal at itugma sa mga konektadong account.",
    },
    v111: {
      date: "Oktubre 26, 2026",
      quickActionsItem1:
        "Ipakita ang mga limitasyon ng libreng plano kapag ginagamit ang mga quick action button sa dashboard.",
    },
    v110: {
      date: "Oktubre 25, 2026",
      searchItem1:
        "Magdagdag ng Mabilisang Paghahanap upang madaling mahanap at mapuntahan ang mga screen, setting, at aksyon.",
      updateItem1:
        "Pinalitan ang Ano ang Bago ng Kasaysayan ng Bersyon at ipinapakita na ang lahat ng nakaraang update sa isang listahan.",
    },
    v100: {
      date: "Oktubre 24, 2026",
      title: "Maligayang pagdating sa Kaizen Finance",
      accountsItem1:
        "Subaybayan ang pera, bank account, credit card, at ipon gamit ang running balance.",
      accountsItem2:
        "Maglipat ng pera sa pagitan ng iyong mga account nang may awtomatikong update sa balanse.",
      transactionsItem1:
        "Mabilis na magtala ng kita at gastos gamit ang mga kategorya, tala, at custom fields.",
      transactionsItem2:
        "Mag-attach ng mga larawan ng resibo at mag-filter ng mga transaksyon ayon sa petsa o account.",
      calendarItem1:
        "Tingnan ang kabuuang gastos bawat araw at mga darating na bayarin sa kalendaryo.",
      calendarItem2: "Inayos ang mga bug kapag pumipili ng petsa.",
      budgetsItem1:
        "Magtakda ng buwanang limitasyon sa gastos bawat kategorya upang maiwasan ang labis na paggastos.",
      budgetsItem2:
        "Kumuha ng visual na progress bar at mga babala bago ka lumampas sa badyet.",
      scheduledItem1:
        "Mag-set up ng mga paulit-ulit na bayarin, subscription, at sahod na may paalala sa takdang petsa.",
      creditCardsItem1:
        "Subaybayan ang billing cycle, takdang petsa ng bayad, credit limit, at paggamit ng credit card.",
      goalsItem1:
        "Magtakda ng mga layunin sa pag-iipon at subaybayan ang iyong pag-usad habang nag-iipon.",
      reportsItem1:
        "Tingnan ang malinaw na mga tsart at visual na ulat ng iyong mga gawi sa paggastos at net worth.",
      securityItem1:
        "100% offline-first — mananatiling pribado sa iyong device ang lahat ng datos sa pananalapi.",
      securityItem2:
        "I-lock ang app gamit ang iyong fingerprint, Face ID, o PIN.",
      backupItem1:
        "Ligtas na mag-export at mag-import ng mga backup file o mag-sync sa Google Drive.",
    },
  },
  developerMessage: {
    badge: "MENSAHE AT MISYON NG DEVELOPER",
    title: "Mensahe mula sa Developer",
    subtitle: "Ang layunin at puso sa likod ng application na ito",
    missionTitle: "Ang Misyon: Financial Literacy para sa Lahat",
    missionBody:
      "Nang binuo ko ang app na ito, iisa lang ang aking mithiin: tulungan ang bawat isa na maging maalam sa pananalapi (financially literate). Ang kalayaan sa pera ay hindi nagsisimula sa kumplikadong pamumuhunan; nagsisimula ito sa pagkatutong magmonitor ng sariling cashflow. Kapag alam mo kung saan nanggagaling at saan napupunta ang iyong pera, nagkakaroon ka ng kapayapaan at kontrol.",
    kaizenTitle: "Ang Bunga ng Unti-unting Pag-unlad",
    kaizenBody:
      "Sa wikang Hapon, ang 'Kaizen' (改善) ay nangangahulugang tuluy-tuloy na pagpapabuti. Hindi mo kailangang baguhin ang lahat sa isang iglap. Ang pagtatala ng kahit isang gastos bawat araw ay lumilikha ng pangmatagalang gawi tungo sa tagumpay.",
    logoTitle: "Ang Kwento sa Likod ng Aming Kulay",
    logoBody:
      "Ang bawat kulay sa aming logo ay sumasalamin sa landas patungo sa kapayapaan sa pananalapi:\n\n• Pula (Pagsisimula sa Wala): Ang panimulang linya. May hinaharap mang utang, kakarampot na ipon, o nagsisimula sa wala, ang pula ang sumisimbolo sa tapat na pinagmumulan ng bawat paglalakbay.\n\n• Puti (Linaw at Pag-unawa): Ang tulay ng kamalayan. Ang pagsubaybay sa cashflow ay nagbibigay-liwanag sa dilim—pinapalitan ang kaba ng malinaw na pag-unawa sa iyong mga gawi sa pera.\n\n• Berde (Financial Literacy at Kalayaan): Pamumukadkad sa berde. Pag-angat mula sa simpleng pagtitiis tungo sa ganap na kaalaman sa pananalapi, tiwala sa sarili, at kontrol sa sariling kinabukasan.",
    supportTitle: "Independiyenteng Gawa para sa Iyo",
    supportBody:
      "Binuo ko ang Kaizen Finance nang mag-isa bilang isang ligtas, offline-first na kasama—walang pagbenta ng datos at walang abala. Kung nakatutulong ito sa iyong buhay, ang pagbili ng Kaizen Pro ay direktang sumusuporta sa akin upang patuloy na mapaganda ang app.",
    feedbackTitle: "Mahalaga ang Iyong Boses",
    feedbackBody:
      "Ang app na ito ay para sa iyo. Huwag mag-atubiling magpadala ng feedback, mga mungkahi, o karanasan. Sabik akong marinig ang iyong kwento.",
    signaturePre: "Kasama mo sa iyong pag-unlad,",
    signatureName: "John Paul C. Arellano",
    actionBegin: "Simulan Natin",
    actionFeedback: "Magpadala ng Feedback",
    actionSupport: "Suportahan gamit ang Pro",
  },
  supportDevelopment: {
    title: "Suportahan ang Pagpapaunlad",
    subtitle:
      "Tulungang lumago ang Kaizen Finance at maabot ang mas maraming tao",
    badge: "SUPORTAHAN ANG KAIZEN",
    spreadSectionTitle: "IBAHAGI SA IBA",
    directSectionTitle: "DIREKTONG SUPORTA",
    feedbackSectionTitle: "MAKIPAG-UGNAYAN",
    heroDescription:
      "Ang Kaizen Finance ay independiyenteng binuo bilang isang pribado at offline-first na app. Ang iyong suporta ay nagpapanatili sa mga update at tumutulong sa aming manatiling walang ad at walang tracking.",
    proActiveBadge: "AKTIBONG PRO SUPPORTER",
    proActiveSubtitle:
      "Salamat sa pagsuporta sa Kaizen! Naka-unlock ang lahat ng Pro features.",
    rateTitle: "I-rate sa Google Play",
    rateSubtitle:
      "Mag-iwan ng 5-star review para suportahan ang isang independent developer",
    rateAction: "I-rate ang Kaizen",
    shareTitle: "Ibahagi sa mga Kaibigan",
    shareSubtitle:
      "Tulungan ang iba na subaybayan ang kanilang pera nang offline at pribado",
    shareAction: "Ibahagi ang App",
    shareMessage:
      "Ginagamit ko ang Kaizen Finance para subaybayan ang aking kita, gastusin, at pockets nang offline at pribado! Subukan ito:",
    feedbackTitle: "Magpadala ng Feedback at Suhestiyon",
    feedbackSubtitle:
      "Sabihin sa amin ang gusto mong makita o mag-ulat ng isyu",
    feedbackAction: "Magpadala ng Feedback",
    proTitle: "Mag-upgrade sa Kaizen Pro",
    proSubtitle:
      "I-unlock ang walang limitasyong pockets, cloud backup, at lahat ng tampok",
    proAction: "Tingnan ang Pro",
  },
  inAppReview: {
    badge: "NAABOT NA MILESTONE",
    title: "10 Transaksyon na ang Naitala! 🎉",
    description:
      "Bumubuo ka ng magandang gawi sa pananalapi! Kung nakatutulong ang Kaizen sa pagsubaybay ng iyong pera, ang mabilis na rating sa Google Play ay napakalaking tulong para sa isang independent developer.",
    rateAction: "I-rate ang Kaizen ⭐",
    maybeLaterAction: "Mamaya Na",
    dontAskAgain: "Huwag nang itanong muli",
  },
  onboarding: {
    welcomeTitle: "Maligayang pagdating sa Kaizen Finance",
    welcomeDescription:
      "Isang payapang lugar para subaybayan ang pera na pumasok, lumabas, at natitira.",
    welcomePoint1: "I-record ang gastos at kita sa ilang tap lang",
    welcomePoint2:
      "Tingnan kung magkano ang meron ka at ginastos ngayong buwan",
    welcomePoint3: "Nasa device mo ang data at gumagana offline",
    getStarted: "Magsimula",
    restoreBackup: "I-restore ang backup",
    seeExample: "Tingnan ang halimbawang workspace",
    setupMyself: "Ako na ang mag-setup",
    allSetupOptions: "Tingnan ang lahat ng onboarding options",
    backToSample: "Bumalik sa sample",
    backToSetupChoices: "Bumalik sa setup choices",
    nicknameTitle: "Ano ang itatawag namin sa iyo?",
    nicknameDescription:
      "Gagawin naming personal ang iyong workspace at araw-araw na dashboard.",
    nicknameLabel: "IYONG PALAYAW",
    nicknamePlaceholder: "hal. Alex, Sam, Jordan",
    nicknameHint:
      "Maaari mong baguhin ang iyong palayaw anumang oras sa Settings.",
    languageTitle: "Piliin ang wika",
    languageDescription: "Maaari mong palitan ito anumang oras sa Settings.",
    languageTitleAssisted: "Ikinagagalak kitang makilala, %{name}!",
    languageDescriptionAssisted: "Anong wika ang mas komportable mong gamitin?",
    currencyTitle: "Anong pera ang ginagamit mo?",
    currencyDescription: "Gagamitin ito sa unang account at mga halaga.",
    currencyTitleAssisted: "Anong pera ang ginagamit mo, %{name}?",
    currencyDescriptionAssisted:
      "Gagamitin natin ito upang ipakita ang iyong mga balanse at ulat.",
    currencyHint:
      "Hindi mahanap ang iyong pera? Maaari mo itong idagdag mamaya sa Settings.",
    accountTitle: "Unang account mo",
    accountDescription: "Saan mo karaniwang iniingatan ang pera na ginagastos?",
    accountTitleAssisted: "I-set up natin ang iyong unang account, %{name}",
    accountDescriptionAssisted:
      "Saan mo karaniwang itinatabi ang perang ginagastos o iniipon?",
    accountTypeLabel: "URI NG ACCOUNT",
    accountTemplateCash: "Cash",
    accountTemplateBank: "Bank",
    accountTemplateEwallet: "E-Wallet",
    accountTemplateSavings: "Savings",
    accountNameLabel: "PANGALAN NG ACCOUNT",
    accountNamePlaceholder: "hal. Wallet, BDO, GCash",
    openingBalanceLabel: "MAGKANO ANG LAMAN NGAYON?",
    openingBalanceHint: "Opsyonal. Maaari mong baguhin ito mamaya.",
    notificationsTitle: "Manatiling organisado",
    notificationsTitleAssisted: "Maging konsistent, %{name}!",
    notificationsDescription:
      "I-on ang araw-araw na paalala upang manatiling kontrolado ang iyong mga gastusin.",
    notificationsDescriptionAssisted:
      "I-on ang araw-araw na paalala upang bumuo ng magandang gawi sa pagtatala ng gastos.",
    notificationsPermissionTitle: "Push Notifications",
    notificationsPermissionDesc:
      "Makatanggap ng mga paalala, alerto, at mahahalagang update.",
    dailyReminderTitle: "Araw-araw na Paalala",
    dailyReminderDesc:
      "Makatanggap ng magiliw na paalala sa gabi para itala ang mga nagastos (8:00 PM).",
    notificationsTip:
      "Maaari mong baguhin ang oras ng paalala o kagustuhan sa notifications anumang oras sa Settings.",
    readyTitle: "Handa ka na",
    readyDescription: "I-tap ang + sa Home para i-record ang unang gastos.",
    readyTitleAssisted: "Handa ka na, %{name}!",
    readyDescriptionAssisted:
      "Handa na ang iyong workspace. Simulan natin ang iyong pinansyal na paglalakbay.",
    readyNickname: "Palayaw: %{name}",
    readyCurrency: "Currency: %{currency}",
    readyAccount: "Account: %{name}",
    readyAccountRecommended:
      "Mga Account: Inirekumendang starter pack (Cash, Bangko, Ipon, E-Wallet)",
    readyAccountManual:
      "Mga Account: Magsimula mula sa simula (walang panimulang account)",
    readyAccountImport: "Mga Account: Mag-import ng mga account mula sa CSV",
    readyAccountImported:
      "Mga account: %{count} na account ang na-import mula sa CSV",
    moreItemsBelow: "May iba pa sa ibaba",
    readyDailyReminder: "Araw-araw na Paalala: Naka-on (8:00 PM)",
    readyTourTipTitle: "Interactive Tours Anumang Oras",
    readyTourTipMessage:
      "Kahit kailan mo gusto ng mabilisang gabay sa anumang screen o form, pindutin lamang ang Sparkles (✨) button sa itaas.",
    finishSetup: "Pumunta sa Home",
    continue: "Magpatuloy",
    currencySearchPlaceholder: "Maghanap ng currency",
    currencyNoResults: 'Walang tumutugmang currency sa "%{query}"',
    accountSetupChoiceTitle: "Paano mo gustong i-setup ang iyong mga account?",
    accountSetupChoiceTitleAssisted:
      "Paano mo gustong i-setup ang iyong mga account, %{name}?",
    accountSetupChoiceDescription:
      "Piliin kung gagawa ng iyong unang account, gagamit ng inirekumendang starter presets, o magsisimula mula sa simula.",
    accountSetupChoiceDescriptionAssisted:
      "Piliin kung gagawa ng iyong unang account, gagamit ng inirekumendang starter presets, o magsisimula mula sa simula.",
    accountChoiceSingleTitle: "Gawin ang aking unang account",
    accountChoiceSingleDesc:
      "I-setup ang iyong pangunahing account gamit ang sariling pangalan, uri, at panimulang balanse.",
    accountChoiceRecommendedTitle: "Gamitin ang inirekumendang mga account",
    accountChoiceRecommendedDesc:
      "Handang gamiting mga account (Cash, Bangko, Ipon, E-Wallet) at kumpletong kategorya.",
    accountChoiceRecommendedBadge: "Inirerekomenda",
    accountChoiceManualTitle: "Magsimula mula sa simula",
    accountChoiceManualDesc:
      "Magsimula nang walang laman. Ikaw ang magdadagdag ng mga account at kategorya mamaya.",
    accountChoiceImportTitle: "Mag-import mula sa spreadsheet",
    accountChoiceImportDesc:
      "Para sa mga gumagamit na lumilipat mula sa ibang app na may kasalukuyang account CSV. Maaari ka ring mag-import anumang oras mamaya sa Mga Setting.",
    fullSetupTitle: "I-setup ang workspace",
    fullSetupDescription:
      "Piliin kung gaano karaming istruktura ang gusto mo sa unang araw.",
    manualSetupTitle: "Magsimula from scratch",
    manualSetupDescription:
      "Gumawa ng account types, accounts, at categories nang sarili mo.",
    recommendedSetupTitle: "Gamitin ang recommended setup",
    recommendedSetupDescription:
      "Handang accounts at categories para mabilis makapag-record.",
    recommendedBadge: "Inirerekomenda",
  },
  transactionForm: {
    customizeFieldsTitle: "I-customize ang mga field",
    customizeFieldsSubtitle:
      "Laging nandiyan ang amount, account, category, at date sa form.",
    alwaysOn: "Laging naka-on",
    fields: {
      amount: "Halaga",
      account: "Account",
      category: "Kategorya",
      date: "Petsa",
      transactionName: "Pangalan ng transaksyon",
      attachments: "Mga attachment",
      split: "Split transaction",
      installments: "Mga installment",
      labels: "Mga label",
      note: "Note",
      quickPresets: "Quick Presets",
      exactTime: "Eksaktong oras",
    },
  },
  dashboard: {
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
  },
  calendar: {
    firstOfMonth: "Ika-1 ng Buwan",
    endOfMonth: "Katapusan ng Buwan",
    selectToday: "Piliin ang araw na ito",
    selectFirstDay: "Piliin ang unang araw ng buwan",
    selectEndDay: "Piliin ang katapusan ng buwan",
    prevMonth: "Nakaraang buwan",
    nextMonth: "Susunod na buwan",
    today: "Ngayon",
    yesterday: "Kahapon",
    jumpToToday: "Pumunta sa araw na ito",
    tabs: {
      transactions: "Mga Transaksyon",
      schedules: "Mga Nakaiskedyul",
      net: "Netong Kita",
      balanceSheet: "Balance Sheet",
      transactionsAccessibility: "Tab ng mga transaksyon",
      schedulesAccessibility: "Tab ng mga iskedyul",
      netAccessibility: "Tab ng netong kita",
      balanceSheetAccessibility: "Tab ng balance sheet",
    },
    scope: {
      wholeMonth: "%{month} (Buong Buwan)",
      viewMonth: "Tingnan ang Buwan",
      viewEntireMonth: "Tingnan ang buong buwan",
      tapToInspect: "Pindutin ang araw para suriin",
      recordsCountTapToInspect: "%{count} %{unit} · Pindutin ang araw para suriin",
      onThisDay: "%{count} %{unit} sa araw na ito",
      balancesAsOfThisDay: "Mga balanse simula sa araw na ito (%{count} %{unit})",
      balancesAsOfEndOfMonth: "Mga balanse sa katapusan ng buwan · Pindutin ang araw para suriin",
      units: {
        transaction: "transaksyon",
        transactions: "mga transaksyon",
        schedule: "iskedyul",
        schedules: "mga iskedyul",
        account: "account",
        accounts: "mga account",
        record: "tala",
        records: "mga tala",
        item: "aytem",
        items: "mga aytem",
        occurrence: "paglitaw",
        occurrences: "mga paglitaw",
        category: "kategorya",
        categories: "mga kategorya",
        pocket: "bulsa",
        pockets: "mga bulsa",
      },
    },
    metrics: {
      inflow: "Papasok",
      outflow: "Palabas",
      net: "Neto",
      assets: "Mga Ari-arian",
      liabilities: "Mga Pananagutan",
      netWorth: "Kabuuang Halaga",
      totalDue: "Kabuuang Babayaran",
      upcoming: "Paparating",
      posted: "Naitala",
      netResult: "Netong Resulta",
      savingsRate: "Antas ng Pag-iimpok",
      monthForecast: "Pagtataya sa Buwan",
      itemCount: "%{count} %{unit}",
    },
    schedules: {
      upcoming: "Paparating",
      dueNow: "Dapat Bayaran Na",
      failed: "Nabigo",
      posted: "Naitala",
      skipped: "Nilaktawan",
      autoPosts: "Awtomatikong naitatala",
      post: "Itala",
      retry: "Subukang muli",
      skip: "Laktawan",
      postAccessibility: "Itala ang iskedyul ngayon",
      retryAccessibility: "Subukang itala muli ang iskedyul",
      skipAccessibility: "Laktawan ang iskedyul",
      manageRecurring: "Pamahalaan ang mga Umuulit na Iskedyul",
    },
    net: {
      netCashflow: "Netong Daloy ng Pera",
      surplus: "Sobra",
      deficit: "Kakulangan",
      inflowLegend: "Papasok: %{percent}%",
      outflowLegend: "Palabas: %{percent}%",
      topCategories: "Pangunahing Kategorya ng Gastos",
      monthEndProjection: "Pagtataya sa Katapusan ng Buwan",
      projectedSurplus: "Tinatayang Sobra",
      projectedDeficit: "Tinatayang Kakulangan",
      forecastDescription: "Tinatayang netong posisyon sa pera sa katapusan ng buwan na pinagsasama ang mga naitalang transaksyon sa mga natitirang babayarin at inaasahang kita.",
    },
    balanceSheet: {
      selectedDay: "Piling Araw",
      monthEnd: "Katapusan ng Buwan",
      positive: "Positibo",
      deficit: "Kakulangan",
      totalAssets: "Kabuuang Ari-arian",
      totalLiabilities: "Kabuuang Pananagutan",
      assets: "Mga Ari-arian",
      liabilities: "Mga Pananagutan",
      availableUnallocated: "Magagamit (Hindi Nakalaan)",
      balanceAccessibility: "%{name}, balanse %{balance}",
    },
    empty: {
      noTransactionsTitle: "Walang Nahanap na Transaksyon",
      noTransactionsMonth: "Walang transaksyong naitala para sa buwang ito.",
      noTransactionsDay: "Walang transaksyong naitala noong %{date}.",
      noSchedulesTitle: "Walang Nahanap na Iskedyul",
      noSchedulesMonth: "Walang umuulit na transaksyong nakaiskedyul sa buwang ito.",
      noSchedulesDay: "Walang nakaiskedyul na bayarin sa %{date}.",
      noExpensesPeriod: "Walang naitalang gastos para sa panahong ito.",
      noAssetAccounts: "Walang naitalang mga account ng ari-arian.",
      noLiabilities: "Walang naitalang mga pananagutan.",
    },
    loading: {
      calendar: "Ikinakarga ang kalendaryo...",
      transactions: "Ikinakarga ang mga transaksyon...",
      schedules: "Ikinakarga ang mga iskedyul...",
      netEarnings: "Kinakalkula ang netong kita...",
      balanceSheet: "Ikinakarga ang balance sheet...",
    },
    confirm: {
      deleteTransactionTitle: "Burahin ang Transaksyon",
      deleteTransactionMessage: "Sigurado ka bang nais mong burahin ang transaksyong ito?",
      postScheduleTitle: "Itala ang Nakaiskedyul na Transaksyon",
      postScheduleMessage: "Nais mo bang itala ang nakaiskedyul na transaksyong ito ngayon?",
      postNow: "Itala Na",
      skipScheduleTitle: "Laktawan ang Nakaiskedyul na Araw",
      skipScheduleMessage: "Mamarkahan ang araw na ito bilang nilaktawan at hindi magtatala ng transaksyon.",
      skipOccurrence: "Laktawan",
    },
    dayAccessibility: "Araw %{day}, %{date}",
    loadMore: "Ipinapakita ang %{visible} sa %{total} na tala",
    loadNext50: "I-load ang susunod na 50",
  },
  accountsWalkthrough: {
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
  },
  accountFormWalkthrough: {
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
  },
  accountGroupSetupWalkthrough: {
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
  },
  accountTypeFormWalkthrough: {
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
  },
  transactionFormWalkthrough: {
    introTitle: "Magtala ng Transaksyon",
    introSubtitle: "Subaybayan ang kita, gastos, o paglipat",
    introMessage:
      "Magtala ng halaga, kategorya, account, resibo, tag, at tala nang madali. Nais mo ba ng mabilisang walkthrough sa form na ito?",
    stepPresetsTitle: "Quick Presets",
    stepPresetsDesc:
      "Isang tapik na template para sa mga madalas na transaksyon. Agad na pupunan ang pangalan, account, halaga, at kategorya.",
    stepCustomizeTitle: "I-customize ang mga Field",
    stepCustomizeDesc:
      "Pumili kung aling mga field ang ipapakita o itatago sa form upang mapabilis ang iyong pagtatala.",
    stepTypePickerTitle: "Uri ng Transaksyon",
    stepTypePickerDesc:
      "Pumili sa pagitan ng Gastos, Kita, o Paglipat (Transfer) depende sa daloy ng pera.",
    stepNameTitle: "Pangalan ng Transaksyon",
    stepNameDesc:
      "Ilagay ang tindahan, pinagbayaran, o pamagat (hal. Supermarket, Sahod, Kape).",
    stepAttachmentTitle: "Resibo at Kalakip",
    stepAttachmentDesc:
      "Maglakip ng larawan ng resibo, resibo sa pagbili, o garantiya nang direkta sa transaksyong ito.",
    stepDateTitle: "Petsa ng Transaksyon",
    stepDateDesc:
      "Itakda ang petsa sa kalendaryo kung kailan naganap ang transaksyon.",
    stepTimeTitle: "Eksaktong Oras",
    stepTimeDesc:
      "Itala ang eksaktong oras at minuto para sa tumpak na pagkakasunod-sunod ng mga tala.",
    stepAmountTitle: "Halaga",
    stepAmountDesc:
      "I-tap upang buksan ang calculator keypad at kuwentahin o ilagay ang halaga ng transaksyon.",
    stepCurrencyTitle: "Tagapili ng Currency",
    stepCurrencyDesc:
      "Magpalit ng currency kapag gumagastos ng banyagang salapi sa paglalakbay o pamimili.",
    stepAccountTitle: "Account at Pocket",
    stepAccountDesc:
      "Piliin ang pinanggalingan o patutunguhang account at opsyonal na virtual pocket.",
    stepCategoryTitle: "Kategorya",
    stepCategoryDesc:
      "Ikategorya ang iyong transaksyon upang masubaybayan kung saan napupunta ang iyong pera.",
    stepSplitTitle: "Hatiin ayon sa Kategorya",
    stepSplitDesc:
      "Paghahati-hatiin ang isang resibo o bayarin sa iba't ibang kategorya na may sariling halaga.",
    stepLabelsTitle: "Mga Label at Tag",
    stepLabelsDesc:
      "Magdagdag ng mga tag (#bakasyon, #tax-deductible, #proyekto) para sa pagsubaybay.",
    stepNoteTitle: "Tala at Memo",
    stepNoteDesc:
      "Magdagdag ng opsyonal na tala, paalala, o konteksto para sa hinaharap na sanggunian.",
    stepCancelTitle: "Kanselahin",
    stepCancelDesc:
      "Ibasura ang kasalukuyang mga pagbabago at isara ang form nang hindi nagse-save.",
    stepSaveTitle: "I-save ang Tala",
    stepSaveDesc: "I-save agad ang iyong transaksyon sa iyong lokal na talaan.",
    stepCloseTitle: "Isara ang Form",
    stepCloseDesc:
      "Isara ang modal na ito kapag tapos ka na o nais mong lumabas.",
  },
  scheduledTransactionsWalkthrough: {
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
  },
  scheduleCongratulations: {
    title: "Unang Iskedyul ay Nalikha! 🎉",
    subtitle: "Gawing kusa ang iyong paulit-ulit na pananalapi",
    message:
      "Naka-setup na ang iyong paulit-ulit na transaksyon. Maaari kang paalalahanan ng Kaizen kapag dapat nang bayaran o awtomatikong itala ito.",
    button: "Galugarin ang Tour ng Iskedyul",
  },
  scheduleFormWalkthrough: {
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
  },
  categoryFormWalkthrough: {
    stepGroupTypeTitle: "Uri ng Grupo",
    stepGroupTypeDesc:
      "Pumili kung ang kategoryang ito ay para sa Gastusin o sa Kita.",
    stepNameTitle: "Pangalan ng Kategorya",
    stepNameDesc:
      "Maglagay ng malinaw na pangalan tulad ng Pagkain o Transportasyon.",
    stepIconTitle: "Icon ng Kategorya",
    stepIconDesc:
      "Pumili ng angkop na icon na kakatawan sa kategoryang ito sa mga transaksyon at ulat.",
    stepColorTitle: "Kulay ng Tema",
    stepColorDesc:
      "Pumili ng natatanging kulay para sa mga tsart at mabilis na pagkilala.",
    stepCustomColorTitle: "Magdagdag ng Custom na Kulay",
    stepCustomColorDesc:
      "Maglagay ng sariling hex color code upang personal na iayon ang iyong mga kategorya.",
    stepCancelTitle: "Kanselahin",
    stepCancelDesc:
      "Ibasura ang mga pagbabago at bumalik nang hindi gumagawa ng kategorya.",
    stepSaveTitle: "Gumawa ng Kategorya",
    stepSaveDesc:
      "I-save at simulan ang paggamit sa bagong kategorya para sa mga transaksyon at badyet.",
  },
  pocketFormWalkthrough: {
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
  },
  presetFormWalkthrough: {
    stepNameTitle: "Pangalan ng Preset",
    stepNameDesc:
      "Maglagay ng pangalan para sa preset, tulad ng Pang-araw-araw na Kape o Pamasahe.",
    stepTypeTitle: "Uri ng Transaksyon",
    stepTypeDesc: "Pumili kung ito ay para sa gastusin o kita.",
    stepAmountTitle: "Halaga ng Preset",
    stepAmountDesc:
      "Maaari kang maglagay ng nakapirming halaga na kusa nang mapupuno.",
    stepDetailsTitle: "Kategorya at Account",
    stepDetailsDesc:
      "Ikabit ang kategorya at account para sa napakabilis na pagtatala.",
    stepSaveTitle: "I-save ang Preset",
    stepSaveDesc: "I-save upang magamit agad ang shortcut sa transaction form.",
  },
  noteEditorWalkthrough: {
    stepTitleTitle: "Pamagat ng Tala",
    stepTitleDesc:
      "Maglagay ng maikling pamagat para sa iyong pinansyal na tala o paalala.",
    stepContentTitle: "Nilalaman ng Tala",
    stepContentDesc: "Isulat ang mga detalye, plano sa pera, o listahan.",
    stepColorTitle: "Kulay ng Tala",
    stepColorDesc:
      "Pumili ng kulay upang pangkatin ang iyong mga kaugnay na tala.",
    stepPinTitle: "I-pin sa Itaas",
    stepPinDesc:
      "Panatilihin ang mahahalagang tala sa pinakatuktok para mabilis makita.",
    stepAttachmentsTitle: "Mga Kalakip na Larawan",
    stepAttachmentsDesc:
      "Maglakip ng litrato ng resibo, invoice, o warranty sa talang ito.",
    stepSaveTitle: "I-save ang Tala",
    stepSaveDesc: "I-tap ang checkmark upang i-save ang tala sa iyong device.",
  },
  customizeDashboardWalkthrough: {
    stepPreviewTitle: "Preview ng Dashboard",
    stepPreviewDesc:
      "Tingnan ang mga pagbabago habang inaayos mo ang iyong mga card.",
    stepCardsTitle: "Mga Card at Widget",
    stepCardsDesc:
      "I-on o i-off at i-drag upang baguhin ang pagkakasunod-sunod ng mga widget.",
    stepDoneTitle: "Tapos Na",
    stepDoneDesc:
      "I-save ang iyong mga pagbabago at bumalik sa iyong dashboard.",
  },
  txFilterWalkthrough: {
    stepDateTitle: "Saklaw ng Petsa",
    stepDateDesc:
      "Salain ang mga transaksyon ayon sa araw, linggo, buwan, o sariling saklaw ng petsa.",
    stepTypeTitle: "Mga Uri ng Transaksyon",
    stepTypeDesc: "Piliin kung gastusin, kita, o transfer ang nais makita.",
    stepAccountsTitle: "Mga Account at Kategorya",
    stepAccountsDesc:
      "Pumili ng isa o maraming account at kategorya upang paliitin ang listahan.",
    stepAmountTitle: "Saklaw ng Halaga",
    stepAmountDesc:
      "Maglagay ng pinakamababa at pinakamataas na halaga upang mahanap ang transaksyon.",
    stepApplyTitle: "Ilapat ang Salain",
    stepApplyDesc:
      "Ilapat ang mga filter upang makita agad ang mga napiling transaksyon.",
  },
  dataImportWalkthrough: {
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
  },
  budgetFormWalkthrough: {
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
  },
  goalFormWalkthrough: {
    introTitle: "Bagong Layunin sa Pag-iipon",
    introSubtitle: "Planuhin at subaybayan ang iyong mga target",
    introMessage:
      "Magtakda ng target na halaga, i-link ang mga account o pocket, at itakda ang target na petsa. Nais mo ba ng mabilisang walkthrough sa form na ito?",
    stepTitleTitle: "Pamagat ng Tunguhin",
    stepTitleDesc:
      "Pangalanan ang iyong layunin sa pag-iipon, tulad ng Emergency Fund, Bakasyon, o Bagong Kotse.",
    stepTargetAmountTitle: "Target na Halaga",
    stepTargetAmountDesc:
      "Itakda ang kabuuang halaga na nais mong maipon para sa mahalagang layuning ito.",
    stepLinkedAccountsTitle: "Mga Nakakabit na Account at Pocket",
    stepLinkedAccountsDesc:
      "Piliin kung aling mga account at virtual pocket ang mag-aambag ng pondo para sa layuning ito.",
    stepTargetDateTitle: "Target na Petsa",
    stepTargetDateDesc:
      "Magtakda ng opsyonal na takdang araw upang masukat ang kailangang ipunin bawat buwan.",
    stepIconTitle: "Icon ng Tunguhin",
    stepIconDesc:
      "Pumili ng nakakapukaw na icon na kakatawan sa iyong pangarap.",
    stepAccentColorTitle: "Kulay ng Accent",
    stepAccentColorDesc:
      "Pumili ng kulay ng tema para sa progress bar at card ng layunin.",
    stepNotesTitle: "Mga Tala at Motibasyon",
    stepNotesDesc:
      "Magdagdag ng paalala kung bakit mahalaga sa iyo ang layuning ito.",
    stepSaveTitle: "I-save ang Tunguhin",
    stepSaveDesc:
      "I-tap ang checkmark upang i-save ang iyong layunin at simulan ang pagsubaybay sa pag-unlad.",
  },
  transactionsWalkthrough: {
    introTitle: "Maligayang pagdating sa Mga Transaksyon!",
    introSubtitle: "Ang iyong detalyadong talaan sa pananalapi",
    introMessage:
      "Maghanap, mag-filter, at subaybayan ang lahat ng iyong kita, gastusin, at transfer nang madali. Nais mo ba ng mabilisang walkthrough?",
    stepSearchTitle: "Maghanap ng Transaksyon",
    stepSearchDesc:
      "Mabilis na maghanap ng transaksyon gamit ang tala, tatanggap, kategorya, account, o halaga.",
    stepFilterTitle: "I-filter ang mga Transaksyon",
    stepFilterDesc:
      "Buksan ang mga advanced filter para limitahan ayon sa petsa, account, kategorya, uri, o tags.",
    stepSortDateTitle: "I-sort ayon sa Petsa",
    stepSortDateDesc:
      "I-sort ayon sa petsa mula pinakabago hanggang pinakaluma, at pindutin muli para unahin ang pinakaluma.",
    stepSortAmountTitle: "I-sort ayon sa Halaga",
    stepSortAmountDesc:
      "I-sort ayon sa halaga mula pinakamalaki hanggang pinakamaliit, at pindutin muli para unahin ang pinakamaliit.",
    stepSortOrderTitle: "Direksyon ng Pag-sort",
    stepSortOrderDesc:
      "Magpalit sa pagitan ng pababa (pinakabago/pinakamalaki muna) at pataas (pinakaluma/pinakamaliit muna).",
    stepViewModeTitle: "Detalyado at Simpleng View",
    stepViewModeDesc:
      "Magpalit sa pagitan ng Compact mode para sa siksik na listahan at Detalyadong mode para sa buong detalye.",
    stepScheduledTitle: "Naka-iskedyul na Transaksyon",
    stepScheduledDesc:
      "Tingnan ang paparating at paulit-ulit na mga transaksyon para manatiling updated sa mga bayarin.",
    stepTrashTitle: "Basurahan ng Transaksyon",
    stepTrashDesc:
      "Ligtas na suriin ang mga tinanggal na transaksyon. Maaari mong ibalik ang mga aksidenteng nabura o tuluyang linisin ang basurahan.",
    stepExportTitle: "I-export sa CSV",
    stepExportDesc:
      "I-export ang iyong kasaysayan bilang malinis na CSV spreadsheet para maibahagi o mai-save sa iyong device.",
    stepFirstItemTitle: "Item ng Transaksyon",
    stepFirstItemDesc:
      "I-tap ang anumang transaksyon para tingnan ang buong detalye o i-edit ito. Mag-swipe pakaliwa para sa mabilisang aksyon tulad ng Duplicate o Delete.",
    stepFabTitle: "Magtala ng Transaksyon",
    stepFabDesc:
      "I-tap ang (+) button anumang oras para magtala ng bagong gastos, kita, o transfer. Handa ka na!",
  },
  calendarWalkthrough: {
    introTitle: "Maligayang pagdating sa Kalendaryo!",
    introSubtitle: "Timeline ng iyong pananalapi",
    introMessage:
      "Tingnan ang pang-araw-araw na cash flow, mga paparating na bayarin, at mga inaasahang balanse sa kalendaryo. Nais mo ba ng mabilisang walkthrough?",
    stepArrowsTitle: "Paglipat ng Buwan sa Kalendaryo",
    stepArrowsDesc:
      "Gamitin ang mga arrow upang magpalipat-lipat sa mga nakaraan at darating na buwan, o bumalik agad sa araw na ito.",
    stepTransactionsTitle: "Tab ng mga Transaksyon",
    stepTransactionsDesc:
      "Suriin ang lahat ng naitalang kita, gastos, at paglilipat para sa napiling araw o sa buong buwan.",
    stepSchedulesTitle: "Tab ng mga Naka-iskedyul",
    stepSchedulesDesc:
      "Tingnan at pamahalaan ang mga naka-iskedyul na bayarin, paulit-ulit na paglilipat, at darating na gastusin sa kalendaryo.",
    stepNetTitle: "Tab ng Netong Kita",
    stepNetDesc:
      "Suriin ang pagkakaiba ng kita at gastos, direksyon ng cash flow, at kabuuang tubo sa bawat araw.",
    stepBalanceSheetTitle: "Tab ng Balance Sheet",
    stepBalanceSheetDesc:
      "Subaybayan ang iyong mga ari-arian, utang, at kabuuang equity sa timeline ng kalendaryo.",
  },
  categoriesWalkthrough: {
    introTitle: "Maligayang pagdating sa Mga Kategorya!",
    introSubtitle: "Ayusin ang iyong kita at gastusin",
    introMessage:
      "I-customize ang mga category groups, icon, at subcategories upang maiuri ang bawat transaksyon. Nais mo ba ng mabilisang walkthrough?",
    stepTypeToggleTitle: "Mga Gastos at Kita",
    stepTypeToggleDesc:
      "Magpalipat-lipat sa mga kategorya ng gastos at kita upang maisaayos at ma-customize ang iyong cash flow.",
    stepReorderGroupsTitle: "Ayusin ang Pagkakasunod-sunod",
    stepReorderGroupsDesc:
      "Muling ayusin ang mga grupo ng kategorya sa iyong nais na pagkakasunod-sunod sa buong app.",
    stepPresetsIconTitle: "Mga Preset ng Kategorya",
    stepPresetsIconDesc:
      "Mabilis na mag-load ng mga handang bundle ng kategorya o pamahalaan ang mga built-in na preset.",
    stepNewCategoryTitle: "Bagong Kategorya",
    stepNewCategoryDesc:
      "Gumawa ng sariling grupo ng kategorya na may napiling kulay, icon, at uri.",
    stepReorderSubTitle: "Ayusin ang mga Subcategory",
    stepReorderSubDesc:
      "Isaayos ang pagkakasunod-sunod ng mga subcategory sa grupong ito para sa mas mabilis na pagtatala.",
    stepAddSubTitle: "Magdagdag ng Subcategory",
    stepAddSubDesc:
      "Magdagdag ng detalyadong subcategory sa ilalim ng grupong ito para sa mas masusing pagsubaybay.",
  },
  budgets: {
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
  },
  budgetCongratulations: {
    title: "Unang Badyet Nilikha Na!",
    subtitle: "Matalinong Pamamahala ng Gastos",
    message:
      "Matagumpay mong naitakda ang iyong unang badyet sa kategorya! Subaybayan ang mga limitasyon, iwasan ang labis na paggastos, at subaybayan ang mga balanse nang may kumpiyansa.",
    button: "I-explore ang mga Badyet",
  },
  budgetsWalkthrough: {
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
  },
  goalCongratulations: {
    title: "Unang Layunin Nalikha!",
    subtitle: "Target Patungo sa Tagumpay",
    message:
      "Binabati kita sa paglikha ng iyong unang layunin sa pag-iipon! Subaybayan ang iyong progreso, ikonekta ang mga account, at magpatuloy para sa iyong magandang kinabukasan.",
    button: "Galugarin ang Tour ng mga Layunin",
  },
  goals: {
    filters: {
      all: "Lahat ng Layunin",
      inProgress: "Kasalukuyan",
      completed: "Nakumpleto",
    },
    summary: {
      totalTarget: "KABUUANG TARGET",
      savedSoFar: "Naipon sa ngayon",
      remainingShortfall: "Natitirang kulang",
      inProgress: "Kasalukuyan",
      completed: "Nakumpleto",
      totalGoals: "Kabuuang Layunin",
    },
    card: {
      currentBalance: "Kasalukuyang Balanse",
      target: "Target",
      percentCompleted: "%{percent}% nakumpleto",
      toGo: "%{amount} ang kulang",
      reached: "Naabot Na!",
      statusActive: "Aktibo",
      statusCompleted: "Nakumpleto",
      statusPaused: "Naka-pause",
      pastDeadline: "Lumagpas sa petsa ng target: %{date}",
      targetWithDays: "Target: %{date} (%{days} araw ang natitira)",
      paceGuidance: "💡 Mag-ipon ng %{pace}/buwan para maabot sa oras",
      noLinkedFunds: "Walang nakakonektang pondo",
      accountsCountSingle: "%{name}",
      accountsCountMultiple: "%{count} account: %{names}",
      pocketsCountSingle: "%{name}",
      pocketsCountSingleWithAccount: "%{name} (%{accountName})",
      pocketsCountMultiple: "%{count} pocket: %{names}",
      linkedSummary: "%{accountsCount} %{accountsLabel}, %{pocketsCount} %{pocketsLabel}",
      accountLabelOne: "account",
      accountLabelMany: "mga account",
      pocketLabelOne: "pocket",
      pocketLabelMany: "mga pocket",
      addFunds: "Magdagdag ng Pondo",
      markAsCompleted: "Markahan bilang Nakumpleto",
      markAsInProgress: "Markahan bilang Kasalukuyan",
      increaseTarget: "Dagdagan ang Target",
      editGoal: "I-edit ang layunin",
      deleteGoal: "Burahin ang layunin",
      accessibilityGoal: "Layunin %{name}",
      accessibilityMarkCompleted: "Markahan ang %{name} bilang nakumpleto",
      accessibilityMarkInProgress: "Markahan ang %{name} bilang kasalukuyan",
      accessibilityIncreaseTarget: "Dagdagan ang target para sa %{name}",
    },
    empty: {
      titleAll: "Walang nalikhang layunin sa pag-iipon",
      titleInProgress: "Walang aktibong layunin sa pag-iipon",
      titleCompleted: "Wala pang nakumpletong layunin",
      subtitleAll: "Gumawa ng iyong unang layunin, ikonekta sa isang account, at subaybayan ang iyong ipon gamit ang live na balanse at mga deadline gamit ang + button.",
      subtitleFiltered: "Isaayos ang iyong filter o gumawa ng bagong layunin upang masubaybayan ang progreso.",
      createFirst: "+ Gumawa ng Unang Layunin",
    },
    delete: {
      title: "Burahin ang Layunin sa Pag-iipon",
      message: "Sigurado ka bang buburahin ang \"%{name}\"? Hindi na ito maibabalik.",
      confirm: "Burahin ang Layunin",
      cancel: "Panatilihin ang Layunin",
    },
    form: {
      titleCreate: "Gumawa ng Layunin",
      titleEdit: "I-edit ang Layunin",
      nameLabel: "Pangalan ng Layunin",
      namePlaceholder: "hal., Emergency Fund, Bakasyon",
      targetAmountLabel: "Target na Halaga",
      currencyLabel: "Pera (Currency)",
      targetDateLabel: "Petsa ng Target (Opsyonal)",
      selectDate: "Pumili ng Petsa ng Target",
      clearDate: "Alisin ang Petsa",
      linkedFundsLabel: "Nakakonektang mga Account / Pocket",
      linkFundsButton: "Ikonekta ang Pondo",
      appearanceLabel: "Icon at Kulay",
      notesLabel: "Mga Tala (Opsyonal)",
      notesPlaceholder: "Magdagdag ng tala o motibasyon para sa layuning ito...",
      save: "I-save ang Layunin",
      saving: "Sine-save...",
      cancel: "Kanselahin",
      currencyMismatchWarning: "Ang mga nakakonektang account o pocket na may ibang currency ay hindi makadaragdag sa balanse ng layuning ito.",
      currencyMismatchItem: "Hindi tugmang currency (%{currency})",
      notCounted: "hindi binibilang",
      includedInParentShort: "kasama sa magulang na account",
      changeIcon: "Palitan ang Icon",
      accentColor: "Kulay ng Accent",
      choosePaletteColor: "Pumili ng kulay sa palette o magdagdag ng sarili mo.",
      addCustomColor: "Magdagdag ng sariling kulay",
      helpLinkedTitle: "Mga Nakakonektang Account at Pocket",
      helpLinkedMessage: "Magkonekta ng mga account at/o pocket. Ang pinagsamang live na balanse ay sumusubaybay sa progreso patungo sa layuning ito.",
      helpDeadlineTitle: "Petsa ng Target (Deadline)",
      helpDeadlineMessage: "Ginagamit upang kalkulahin ang kinakailangang buwanang bilis ng pag-iipon.",
      targetDateModalTitle: "Petsa ng Pagkumpleto ng Target",
      enterGoalTitle: "Mangyaring maglagay ng pamagat ng layunin.",
    },
    picker: {
      title: "Ikonekta ang mga Account at Pocket",
      subtitle: "Pumili ng mga account o partikular na pocket na ikokonekta sa layuning ito",
      searchPlaceholder: "Maghanap ng account, pocket, o uri...",
      selectedCount: "Napiling mga Pondo (%{count})",
      linkSelected: "Kumpirmahin ang Nakakonektang Pondo",
      accountsSection: "Mga Account",
      pocketsSection: "Mga Pocket",
      noResults: "Walang nahanap na account o pocket",
      noResultsMatching: "Walang account na tumutugma sa \"%{query}\"",
      noAvailableAccounts: "Walang available na account na mapagpipilian",
      selectAll: "Piliin lahat ng tumutugmang pondo",
      clearAll: "Alisin lahat ng napili",
      currencyFilterNotice: "Ipinapakita lamang ang mga %{currency} account. Ang mga account sa ibang currency ay hindi maaaring ikonekta sa layuning ito.",
      doubleCountRule: "Hindi maaaring piliin nang sabay ang isang account at ang sarili nitong mga pocket upang maiwasan ang dobleng pagbilang.",
      includedInParent: "Kasama sa %{name}",
      combinedBalance: "Pinagsamang Balanse:",
      selectedPocketsActive: "Aktibo ang napiling mga pocket",
      asset: "Ari-arian",
      liability: "Pananagutan",
      defaultAccountType: "Account",
      summaryAccountsPockets: "%{accCount} %{accLabel}, %{pockCount} %{pockLabel}",
      summarySingleType: "%{count} %{label}",
      zeroFunds: "0 pondo",
      selectedCountSummary: "%{summary} ang napili",
      close: "Isara",
    },
    destination: {
      title: "Pumili ng Destinasyon na Lalagyan ng Pondo",
      subtitle: "Piliin kung saang account o pocket magdaragdag ng pondo para sa \"%{name}\".",
      accountType: "Account",
      pocketType: "Pocket",
      cancel: "Kanselahin",
      methodTitle: "Magdagdag ng Pondo",
      methodSubtitle: "Piliin kung paano popondohan ang \"%{name}\".",
      recordIncome: "Magtala ng Kita",
      recordIncomeDesc: "Magdagdag ng bagong perang idineposito sa layuning ito",
      transferFunds: "Maglipat mula sa Account",
      transferFundsDesc: "Maglipat ng umiiral na pondo mula sa ibang account papunta dito",
      selectDestinationTitle: "Pumili ng Lokasyon ng Destinasyon",
    },
    state: {
      loading: "Kinukuha ang mga layunin...",
      updating: "Ina-update ang mga layunin...",
      dismiss: "I-dismiss",
      retry: "Subukan Muli",
      loadingFunds: "Kinukuha ang mga account at pocket...",
      deleteFailed: "Nabigong burahin ang layunin.",
      updateFailed: "Nabigong i-update ang estado ng layunin.",
      addGoalFab: "Magdagdag ng Bagong Layunin",
    },
    validation: {
      titleRequired: "Kailangan ang pangalan ng layunin.",
      titleTooLong: "Hindi maaaring lumagpas sa 80 character ang pangalan ng layunin.",
      notesTooLong: "Hindi maaaring lumagpas sa 500 character ang mga tala.",
      amountPositive: "Dapat mas malaki sa zero ang target na halaga.",
      currencyMismatch: "Dapat tumugma ang currency ng nakakonektang account/pocket sa currency ng layunin.",
      parentChildConflict: "Hindi maaaring ikonekta pareho ang isang account at ang sub-pocket nito.",
      unexpectedError: "May hindi inaasahang error habang sine-save ang layunin.",
      saveFailed: "Nabigong i-save ang layunin.",
    },
  },
  goalsWalkthrough: {
    introTitle: "Maligayang pagdating sa Mga Layunin!",
    introSubtitle: "Tuparin ang iyong mga pangarap sa pananalapi",
    introMessage:
      "Subaybayan ang iyong ipon, mag-link ng mga account, at bantayan ang iyong pag-unlad. Nais mo ba ng mabilisang walkthrough?",
    stepTotalTargetTitle: "Kabuuang Target at Progreso",
    stepTotalTargetDesc:
      "Subaybayan ang iyong kabuuang target sa pag-iipon, naipong pondo, porsyento ng progreso, at natitirang kulang sa lahat ng aktibong layunin.",
    stepStatusFiltersTitle: "Mga Filter ng Katayuan",
    stepStatusFiltersDesc:
      "Madaling mag-filter sa pagitan ng Lahat ng Layunin, Kasalukuyang Isinasagawa, at Nakumpleto gamit ang mga live counter badge.",
    stepFirstItemMarkCompleteTitle: "Magdagdag ng Pondo at Kumpletuhin",
    stepFirstItemMarkCompleteDesc:
      "I-tap ang Add Funds para mabilis na magtala ng ipon sa naka-link na account, o markahan bilang nakumpleto kapag naabot na ang target.",
    stepFabTitle: "Magdagdag ng Bagong Layunin",
    stepFabDesc:
      "I-tap ang (+) button anumang oras upang magtakda ng bagong target, i-link ang mga bank account o pocket, maglagay ng deadline, at kalkulahin ang kinakailangang buwanang ipon.",
  },
  subscriptionCongratulations: {
    title: "Unang Suskripsyon Naisama!",
    subtitle: "Pamahalaan ang mga paulit-ulit na bayarin",
    message:
      "Binabati kita sa pagsubaybay sa iyong unang suskripsyon! Bantayan ang countdown sa pag-renew, kabuuang buwanang gastos, at huwag palampasin ang mga paparating na bayarin.",
    button: "Galugarin ang Tour ng Suskripsyon",
  },
  subscriptionsWalkthrough: {
    introTitle: "Maligayang pagdating sa Mga Suskripsyon!",
    introSubtitle: "Pamahalaan ang mga paulit-ulit na bayarin at membership",
    introMessage:
      "Subaybayan ang iyong mga serbisyo, countdown sa pag-renew, at buwanang kabuuang gastos sa iisang lugar. Nais mo ba ng mabilisang walkthrough?",
    stepEmptyCreateTitle: "Subaybayan ang Iyong Unang Suskripsyon",
    stepEmptyCreateDesc:
      "Pindutin dito upang magdagdag ng streaming services, kuryente/tubig, gym membership, o software licenses.",
    stepBurnRateSummaryTitle: "Buwanan at Taunang Kabuuang Gastos",
    stepBurnRateSummaryDesc:
      "Bantayan ang kabuuang buwanan at taunang gastos sa suskripsyon, mga aktibong serbisyo, at countdown patungo sa susunod na pag-renew.",
    stepFilterTabsTitle: "Mga Filter ng Katayuan",
    stepFilterTabsDesc:
      "Mabilis na mag-filter sa pagitan ng Lahat, Aktibo, Libreng Trial, Naka-pause, Kinansela, at Naka-archive na mga suskripsyon.",
    stepFirstItemTitle: "Countdown sa Pag-renew at Aksyon",
    stepFirstItemDesc:
      "Tingnan ang petsa ng paniningil, halaga ng cycle, at i-tap ang 'Mark Paid' o ang toggle upang magtala ng bayad o i-pause ang serbisyo.",
    stepFabTitle: "Magdagdag ng Bagong Suskripsyon",
    stepFabDesc:
      "I-tap ang (+) button anumang oras upang magtala ng bagong suskripsyon, pumili ng mga kilalang preset, magtakda ng custom cycle, at maglagay ng mga paalala.",
  },
  notesWalkthrough: {
    introTitle: "Maligayang pagdating sa Mga Tala!",
    introSubtitle: "Checklists at mga paalala sa pananalapi",
    introMessage:
      "Itala ang mga checklist, resibo, paalala, at mga ideya sa pananalapi sa isang organisadong lugar. Nais mo ba ng mabilisang walkthrough?",
    stepEmptyCreateTitle: "Gumawa ng Unang Tala",
    stepEmptyCreateDesc:
      "Pindutin dito upang simulan ang pagtatala ng iyong mga saloobin, financial checklist, memo, at mga larawan ng resibo.",
    stepSearchTitle: "Maghanap ng mga Tala",
    stepSearchDesc:
      "Mabilis na maghanap ng anumang tala sa pamamagitan ng paghahanap sa mga pamagat, checklist, o nilalaman.",
    stepViewModeTitle: "Mode ng Display",
    stepViewModeDesc:
      "Lumipat sa pagitan ng square tiles para sa visual na gallery o isang compact na listahan.",
    stepSortFilterTitle: "Filter sa Pagbabago at Pag-ayos",
    stepSortFilterDesc:
      "Isaayos ang iyong mga tala ayon sa huling petsa ng pagbabago (pinakabago o pinakaluma) o ayon sa alpabeto ayon sa pamagat.",
    stepFirstItemTitle: "Preview ng Tala at mga Galaw",
    stepFirstItemDesc:
      "Pindutin ang anumang tala upang tingnan o i-edit ang mga detalye. Kapag ang display mode ay listahan, maaari mo itong i-swipe pakaliwa upang lumabas ang delete button.",
    stepFabTitle: "Magdagdag ng Bagong Tala",
    stepFabDesc:
      "Pindutin ang (+) button anumang oras upang gumawa ng bagong tala na may mga attachment, kulay, at pin.",
  },
  creditCardsWalkthrough: {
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
  },
  creditCardMonitoring: {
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
  },
  reportsWalkthrough: {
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
  },
  settingsWalkthrough: {
    introTitle: "Maligayang pagdating sa Mga Setting!",
    introSubtitle: "I-personalize ang iyong karanasan sa Kaizen",
    introMessage:
      "I-configure ang mga currency, tema, paalala, seguridad, at default accounts. Nais mo ba ng mabilisang walkthrough?",
    stepLanguageTitle: "Kagustuhan sa Wika",
    stepLanguageDesc:
      "Lumipat sa pagitan ng Ingles, Espanyol, at Filipino, o awtomatikong itugma sa default ng iyong device.",
    stepCurrencyTitle: "Setup ng Salapi",
    stepCurrencyDesc:
      "I-configure ang iyong pangunahing pera, pangalawang pera, at sariling exchange rates.",
    stepNicknameTitle: "Palayaw ng Gumagamit",
    stepNicknameDesc:
      "I-personalize ang pagbati sa dashboard gamit ang iyong sariling pangalan o palayaw.",
    stepThemeTitle: "Tema at Palette",
    stepThemeDesc:
      "Pumili mula sa mga light, dark, at OLED themes, o itugma sa hitsura ng iyong system.",
    stepRemindersTitle: "Mga Paalala at Notipikasyon",
    stepRemindersDesc:
      "Magtakda ng pang-araw-araw na paalala sa pagtatala ng gastos at bayarin sa takdang petsa.",
    stepWidgetsTitle: "Mga Widget sa Home Screen",
    stepWidgetsDesc:
      "I-pin ang mga pindutan ng mabilisang transaksyon at buod ng pananalapi sa iyong home screen.",
    stepGuideHelperTitle: "Guide Helper",
    stepGuideHelperDesc:
      "Ipakita o itago ang lumulutang na chip ng gabay sa mga screen at form upang masimulan muli ang mga walkthrough anumang oras.",
    stepKaiKnowledgeTitle: "Pamahalaan ang Kaalaman ni Kai",
    stepKaiKnowledgeDesc:
      "Turuan si Kai ng mga keyword para sa iyong mga account at kategorya upang mas maging matalino ang pag-chat.",
    stepGesturesTitle: "Mga Galaw",
    stepGesturesDesc:
      "I-configure ang mga galaw tulad ng pag-alog ng iyong telepono upang mabilisang buksan ang Chat kay Kai o Mano-manong Pag-enter mula sa anumang screen.",
    stepDefaultExpenseTitle: "Default na Account para sa Gastos",
    stepDefaultExpenseDesc:
      "Itakda ang account at bulsa na awtomatikong gagamitin kapag nagtatala ng bagong gastos.",
    stepDefaultIncomeTitle: "Default na Account para sa Kita",
    stepDefaultIncomeDesc:
      "Piliin ang default na patutunguhang account para sa suweldo o iba pang kita.",
    stepHexColorsTitle: "Hex Color Palette",
    stepHexColorsDesc:
      "Pamahalaan at gumawa ng sariling hex colors para sa iyong mga kategorya, account, at tag.",
    stepResetDataTitle: "I-reset ang Lahat ng Data",
    stepResetDataDesc:
      "Permanenteng burahin ang lahat ng lokal na transaksyon, account, at setting para magsimula muli.",
    stepLocalBackupTitle: "Lokal na Backup ng Device",
    stepLocalBackupDesc:
      "Mag-export at mag-import ng naka-encrypt na kumpletong backup ng data direkta sa storage ng iyong device.",
    stepGoogleDriveTitle: "Google Drive Cloud Backup",
    stepGoogleDriveDesc:
      "Ligtas na i-sync ang iyong data sa Google Drive para sa awtomatikong cloud backup.",
    stepSecurityTitle: "Password at Fingerprint",
    stepSecurityDesc:
      "Protektahan ang iyong data sa pananalapi gamit ang biometric fingerprint o secure na PIN.",
    stepProTitle: "Finance Pro - Habambuhay",
    stepProDesc:
      "I-unlock ang walang limitasyong mga account, cloud backup, attachment, at advanced na budget.",
    stepRestorePurchasesTitle: "Ibalik ang mga Binili",
    stepRestorePurchasesDesc:
      "Ibalik ang iyong Pro license kapag nag-reinstall o naglipat ng workspace sa bagong device.",
    stepVersionHistoryTitle: "Kasaysayan ng Bersyon",
    stepVersionHistoryDesc:
      "Tingnan ang mga pagbabago sa bawat bersyon ng app, kasama ang mga bagong tampok, pag-aayos, at pagpapabuti.",
    stepDataImportTitle: "Mag-import ng Data",
    stepDataImportDesc:
      "Mag-import ng mga panlabas na transaksyon at file sa pananalapi sa iyong lokal na ledger.",
    stepQuickSearchTitle: "Mabilis na Paghahanap",
    stepQuickSearchDesc:
      "I-enable ang shortcut sa pangkalahatang paghahanap upang mabilis na mahanap ang mga account, kategorya, at talaan.",
    stepHapticsTitle: "Haptic Feedback",
    stepHapticsDesc:
      "I-configure ang vibration feedback sa bawat pagpindot ng button at paglalagay sa keypad.",
    stepSoundTitle: "Sound Effects",
    stepSoundDesc:
      "I-toggle ang mga kaaya-ayang tunog kapag nagtatala ng transaksyon o gumagawa ng aksyon.",
    stepKaiChatModeTitle: "Mode ng Chat kay Kai",
    stepKaiChatModeDesc:
      "Pumili sa pagitan ng Auto Mode para agad itala o Review Mode para suriin muna bago i-save.",
    stepDeveloperMessageTitle: "Mensahe ng Developer at Layunin",
    stepDeveloperMessageDesc:
      "Basahin ang personal na kwento, pananaw, at pangunahing layunin sa likod ng Kaizen Finance.",
    stepSupportDevelopmentTitle: "Suportahan ang Pag-develop",
    stepSupportDevelopmentDesc:
      "Suportahan ang patuloy na pag-develop at mga darating na update para sa Kaizen Finance.",
    stepPrivacyTitle: "Patakaran sa Privacy",
    stepPrivacyDesc:
      "Suriin ang aming pangako sa privacy at pagpapanatili ng iyong data sa iyong device lamang.",
    stepTermsTitle: "Mga Tuntunin ng Serbisyo",
    stepTermsDesc:
      "Tingnan ang mga tuntunin at kundisyon na namamahala sa paggamit at mga serbisyo ng app.",
    stepAppVersionTitle: "Bersyon ng App",
    stepAppVersionDesc:
      "Tingnan ang kasalukuyang naka-install na bersyon ng app at impormasyon ng release.",
  },
  resetData: {
    dismissAccessibility: "Isara ang kumpirmasyon sa pag-reset ng data",
    title: "I-reset ang lahat ng data?",
    message:
      "Permanenteng buburahin nito ang iyong mga account, transaksyon, badyet, layunin, tala, setting, attachment, at mga lokal na backup na pinamamahalaan ng app mula sa device na ito.",
    externalNote:
      "Hindi mabubura ang mga file sa Google Drive. Idi-disconnect ng device na ito ang Google Drive at i-clear ang Quick Sync settings.",
    confirmationInstruction: "I-type ang RESET para kumpirmahin",
    confirmationAccessibility:
      "I-type ang RESET para kumpirmahin ang pag-reset ng lahat ng data",
    deleteAll: "Burahin ang lahat ng data",
    resetFailed: "Hindi ma-reset ang data ng app. Pakisubukang muli.",
  },
  security: {
    menuTitle: "Password at Fingerprint",
    appLockedTitle: "Kaizen Finance",
    enterPasswordToUnlock: "Ilagay ang iyong password para i-unlock ang app",
    enterPasswordOrBiometrics:
      "Gamitin ang %{biometric} o ilagay ang iyong password para i-unlock",
    unlockWithBiometric: "I-unlock gamit ang %{biometric}",
    tapToScan: "I-tap para i-scan ang %{biometric}",
    passwordPlaceholder: "Ilagay ang password",
    hidePassword: "Itago ang password",
    showPassword: "Ipakita ang password",
    unlockButton: "I-unlock",
    enterPassword: "Mangyaring ilagay ang iyong password.",
    incorrectPassword: "Maling password. Pakisubukang muli.",
    passwordSection: "PASSWORD",
    appPassword: "Password ng App",
    passwordIsConfigured: "Naka-configure · Pinoprotektahan ang app",
    passwordNotConfigured: "Hindi naka-set · Naka-unlock ang app",
    badgeActive: "NAKA-SET",
    badgeOff: "WALA",
    setPasswordButton: "Mag-set ng Password",
    changePasswordButton: "Palitan",
    removePasswordButton: "Alisin",
    biometricSection: "BIOMETRIC UNLOCK",
    biometricTitle: "%{biometric} Unlock",
    defaultBiometricLabel: "Biometrics",
    setupPasswordToActivate: "Mag-set ng Password para i-activate",
    biometricRequiresPassword:
      "Kailangan munang mag-set ng password para sa biometric unlock.",
    biometricNoHardware: "Walang biometric sensor sa device na ito",
    biometricNotEnrolled:
      "Walang nakarehistrong fingerprint. Magrehistro sa settings ng device",
    biometricDescription:
      "Mas mabilis na mag-unlock gamit ang iyong %{biometric}",
    biometricCancelledFallback:
      "Kinansela ang biometric scan. Mangyaring ilagay ang iyong password para i-unlock.",
    biometricLockoutFallback:
      "Masyadong maraming biometric attempt. Mangyaring ilagay ang iyong password para i-unlock.",
    biometricFailedFallback:
      "Nabigo ang biometric verification. Pakisubukang muli o ilagay ang iyong password.",
    securityNote:
      "Naka-encrypt ang iyong mga kredensyal sa device na ito. Kapag naka-on, awtomatikong magla-lock ang app kapag na-minimize.",
    setPasswordTitle: "Mag-set ng Password ng App",
    changePasswordTitle: "Palitan ang Password ng App",
    removePasswordTitle: "Alisin ang Password ng App",
    savePasswordButton: "I-save ang Password",
    updatePasswordButton: "I-update ang Password",
    removePasswordWarning:
      "Ang pag-alis ng password ay magdi-disable din ng fingerprint unlock. Hindi na magla-lock ang app sa pagsisimula.",
    currentPasswordLabel: "Kasalukuyang Password",
    currentPasswordPlaceholder: "Ilagay ang kasalukuyang password",
    newPasswordLabel: "Bagong Password",
    newPasswordPlaceholder: "Ilagay ang bagong password (min. 4 na character)",
    confirmPasswordLabel: "Kumpirmahin ang Password",
    confirmPasswordPlaceholder: "Ilagay muli ang bagong password",
    enterCurrentPassword: "Mangyaring ilagay ang iyong kasalukuyang password.",
    passwordMinLength: "Dapat hindi bababa sa 4 na character ang password.",
    passwordsDoNotMatch: "Hindi tugma ang mga password.",
    forgotPassword: "Nakalimutan ang password?",
    forgotPasswordTitle: "Nakalimutan ang Password?",
    forgotPasswordSubtitle:
      "Pumili kung paano mo gustong ma-recover ang access sa Kaizen Finance.",
    biometricResetTitle: "I-reset gamit ang %{biometric}",
    biometricResetDesc:
      "I-scan ang iyong %{biometric} para magtakda ng bagong password nang hindi inilalagay ang kasalukuyan.",
    verifyBiometricToReset: "I-verify ang %{biometric} para Mag-reset",
    biometricVerifiedBadge: "Na-verify ang %{biometric}",
    verifyWithBiometricToChange:
      "Nakalimutan ang kasalukuyan? I-verify gamit ang %{biometric}",
    verifyWithBiometricToRemove:
      "Nakalimutan ang password? Alisin gamit ang %{biometric}",
    emergencyResetSectionTitle: "EMERGENCY RECOVERY",
    emergencyResetTitle: "Emergency Reset ng App Data",
    emergencyResetDesc:
      "Ang Kaizen Finance ay 100% offline-first. Ligtas na nakaimbak ang credentials sa device na ito nang walang cloud recovery o email reset.",
    emergencyResetWarning:
      "Permanenteng buburahin nito ang lahat ng account, transaksyon, budget, tala, at local settings, at aalisin ang lock.",
    emergencyResetButton: "I-reset ang App Data...",
    emergencyResetConfirmTitle: "I-reset ang Lahat ng Data?",
    emergencyResetConfirmDesc:
      "Permanenteng buburahin nito ang lahat ng iyong financial data at aalisin ang lock ng app. Hindi na ito maibabalik.",
    emergencyResetInstruction:
      "I-type ang RESET para kumpirmahin ang pag-reset",
    emergencyResetAction: "Burahin Lahat at I-unlock",
    resetSuccessfulUnlocking:
      "Matagumpay na na-update ang password. Nag-a-unlock...",
    setNewPasswordTitle: "Magtakda ng Bagong Password",
    setNewPasswordDesc:
      "Ilagay at kumpirmahin ang iyong bagong password ng app.",
    saveAndUnlockButton: "I-save at I-unlock",
  },
  pro: {
    badge: "PRO",
    lifetime: "Panghabambuhay",
    oneTimeOffer: "Minsang Alok",
    unlockPro: "I-unlock ang Pro",
    proActive: "Aktibo ang Pro (Lifetime)",
    allFeaturesUnlocked: "Lahat ng features bukas · Walang ads",
    sidebarTitle: "Finance Pro · Lifetime",
    sidebarSubtitle: "Walang Ads · Advanced Reports",
    sidebarUnlockBtn: "Mag-upgrade sa Pro",
    paywallTitle: "Mag-upgrade sa Kaizen Pro",
    paywallSubtitle:
      "Hawakan nang buo ang iyong pananalapi gamit ang panghabambuhay na access sa advanced analytics at ad-free na karanasan.",
    paywallLifetimeBadge: "ISANG BESES NA BAYAD · HABAMBUHAY NA ACCESS",
    paywallUpgradeBtn: "I-unlock ang Pro (%{price})",
    paywallProcessing: "Pinoproseso...",
    featuresLeadIn: "Narito ang makukuha mo kapag nag-upgrade ka sa Pro:",
    launchSpecialBadge: "PROMO SA PAGLUNSAD",
    launchSpecialSubtitle: "Limitadong alok · Makatipid ng 60%",
    launchRegularPrice: "₱499",
    launchPromoPrice: "₱199",
    launchDiscountBadge: "60% OFF",
    launchSavingsText: "TIPID ₱300",
    launchSubtext: "Isang bayad · Habambuhay na access · Libreng updates",
    launchUpgradeBtn: "Kunin ang Promo Offer (%{price})",
    featureModalUpgradeBtn: "Kunin ang Promo Offer (%{price}) · 60% OFF",
    exploreAllFeatures: "Tingnan ang Lahat ng Pro Features →",
    swipeCardsHint: "I-swipe pakaliwa o pakanan para sa mga feature",
    guaranteeText: "Isang beses na bayad · 100% Pribado · Ibalik anumang oras",
    limits: {
      accountsTitle: "Lumalago ang iyong portfolio!",
      accountsDesc:
        "Nagamit mo na ang iyong unang %{count} accounts — magaling ang pag-oorganisa! Mag-level up sa Kaizen Pro para sa walang limitasyong accounts, sub-pockets, at buong wealth tracking.",
      pocketsDesc:
        "Inaayos mo ang iyong pera tulad ng isang pro! Mag-upgrade sa Kaizen Pro para sa walang limitasyong sub-pockets para sa mas malinaw na paghihiwalay ng ipon at gastos.",
      budgetsTitle: "Hawak mo ang iyong paggastos!",
      budgetsDesc:
        "Aktibo mong sinusubaybayan ang %{count} category budgets! Mag-upgrade sa Kaizen Pro para sa walang limitasyong badyet na may awtomatikong surplus rollover at threshold alerts.",
      goalsTitle: "Malalaking pangarap ang sumusulong!",
      goalsDesc:
        "Naitakda mo na ang iyong unang %{count} savings milestones! Pabilisin ang iyong pag-unlad gamit ang Kaizen Pro para sa walang limitasyong targets, target dates, at multi-pocket tracking.",
      schedulesTitle: "Awtomasyon sa iyong pananalapi!",
      schedulesDesc:
        "Nananatili kang maagap sa iyong mga bayarin! Mag-upgrade sa Kaizen Pro para sa walang limitasyong recurring transactions, background auto-posting, at recurrence analytics.",
      notesTitle: "Mahusay na pagtatala ng talaan!",
      notesDesc:
        "Napuno mo na ang iyong unang %{count} tala sa pananalapi! Buksan ang Kaizen Pro para sa walang limitasyong notes, photo at receipt attachments, at custom color tagging.",
      subscriptionsTitle: "Pamahalaan ang iyong mga suskripsyon!",
      subscriptionsDesc:
        "Nasubaybayan mo na ang iyong unang %{count} suskripsyon! Mag-upgrade sa Kaizen Pro para sa walang limitasyong suskripsyon, analytics sa paulit-ulit na bayarin, at awtomatikong tracking.",
      restoreAccountDesc:
        "Ang pag-restore sa account na ito ay lalampas sa iyong %{count} aktibong accounts. Mag-upgrade sa Kaizen Pro para sa walang limitasyong accounts at ganap na kalayaan.",
      restorePocketDesc:
        "Ang pag-restore sa pocket na ito ay lalampas sa iyong %{count} pockets para sa account na ito. Mag-upgrade sa Kaizen Pro para sa walang limitasyong sub-pockets.",
      restoreScheduleDesc:
        "Ang pag-restore sa iskedyul na ito ay lalampas sa iyong %{count} recurring transactions. Mag-upgrade sa Kaizen Pro para sa walang limitasyong schedules.",
      restoreSubscriptionDesc:
        "Ang pag-restore sa suskripsyon na ito ay lalampas sa iyong %{count} aktibong suskripsyon. Mag-upgrade sa Kaizen Pro para sa walang limitasyong suskripsyon.",
    },
    restorePurchases: "Ibalik ang mga Binili (Restore)",
    restoring: "Ibinabalik...",
    restoreSuccessTitle: "Naibalik ang mga Binili",
    restoreSuccessMsg: "Matagumpay na naibalik ang iyong Lifetime Pro status!",
    restoreNotFoundTitle: "Walang Nakitang Pagbili",
    restoreNotFoundMsg:
      "Walang nakitang aktibong Lifetime Pro purchase para sa account na kasalukuyang aktibo sa iyong Google Play Store.\n\nTip: Ang mga binili ay nakatali sa iyong Google Play Store account. Kung ibang account ang ginamit mo sa pagbili, buksan ang Google Play Store app, magpalit ng account sa profile icon sa itaas, at subukan muli.",
    restoreErrorTitle: "Nabigo ang Pag-restore",
    restoreErrorMsg:
      "Hindi maibalik ang mga binili ngayon. Pakisubukan muli mamaya.",
    purchaseSuccessTitle: "Maligayang Pagdating sa Pro!",
    purchaseSuccessMsg:
      "Salamat sa pagsuporta sa Kaizen Finance! Lahat ng Pro features ay bukas na.",
    disclaimer:
      "Ang bayad ay sisingilin sa iyong Google Play account sa pagkumpirma ng pagbili. Ito ay isang beses na pagbili na walang paulit-ulit na bayarin.",
    reportsLockedTitle: "Handa na para sa Ganap na Kalinawan sa Pera?",
    reportsLockedSubtitle:
      "Hawak mo na ang iyong araw-araw na paggastos — ngayon tingnan ang kabuuang larawan! I-angat ang iyong pananalapi gamit ang Cash Flow charts, Balance Sheets, at Net Worth trajectory.",
    reportsLockedCta: "I-unlock ang Habambuhay na Access",
    widgetsLockedTitle: "Ang Iyong Pera sa Isang Sulyap",
    widgetsLockedSubtitle:
      "Maging maalam sa iyong badyet kahit hindi binubuksan ang app. I-pin ang mga interactive chart ng buwanang gastos at net worth sa iyong home screen.",
    widgetsLockedCta: "I-unlock ang Pro Widgets",
    locked: {
      cloudSyncTitle: "Ganap na Kapayapaan ng Isip para sa Iyong Pera",
      cloudSyncDesc:
        "Walang katumbas ang iyong talaan sa pananalapi. Panatilihing ligtas na naka-backup ang bawat transaksyon sa iyong personal na Google Drive at i-restore sa isang tap lamang.",
      securityTitle: "Bank-Grade na Proteksyon para sa Iyong Paningin Lamang",
      securityDesc:
        "Personal ang iyong pananalapi. Magdagdag ng Fingerprint o Face ID lock upang ang iyong pribadong net worth at mga tala ay manatiling protektado.",
      creditCardsTitle: "Umiwas sa Interes at Bayarin sa Credit Card",
      creditCardsDesc:
        "Pamahalaan ang mga billing cycle, statement cutoffs, 0% installment payoffs, at credit limit alerts upang mapanatiling malinis ang iyong credit record.",
      budgetRolloverTitle: "Gawing Kapaki-pakinabang ang Natirang Badyet",
      budgetRolloverDesc:
        "Gantimpala para sa magandang gawi! Awtomatikong dalhin ang natirang pondo sa susunod na buwan upang ang bawat pisong naipon ay manatiling bilang.",
      receiptsTitle: "Panatilihing Maayos ang mga Resibo at Tala",
      receiptsDesc:
        "Huwag nang mawalan ng resibo o invoice. Mag-attach ng mga larawan sa iyong notes at transaksyon para sa maayos na bookkeeping.",
      autoPostTitle: "Makatipid ng Oras nang Awtomatiko",
      autoPostDesc:
        "Awtomatikong iproseso ang mga recurring income at bayarin sa takdang petsa sa background upang hindi makaligtaan ang anumang bayarin.",
      fieldReceiptsTitle: "Maayos at Handa sa Buwis na Talaan",
      fieldReceiptsDesc:
        "Panatilihing organisado ang mga resibo sa pamamagitan ng pag-attach ng malilinaw na larawan direkta sa iyong tala.",
      fieldSplitTitle: "Eksaktong Paghati-hati ng Gastos",
      fieldSplitDesc:
        "Isang resibo, maraming kategorya! Madaling hatiin ang mga pinamili sa supermarket o mall sa mga tamang account.",
      fieldInstallmentsTitle: "Subaybayan ang mga Hulugan",
      fieldInstallmentsDesc:
        "Maging kontrolado ang mga installment ng gadget, bayarin sa card, at plano ng pagbabayad nang walang kalituhan.",
      fieldLabelsTitle: "Mas Malalim na Pag-uuri ng Pera",
      fieldLabelsDesc:
        "Lagyan ng sariling tag o label ang bawat gastos para sa proyekto, biyahe, o okasyon para sa madaling pagsusuri.",
      fieldQuickPresetsTitle: "Mabilisang 1-Tap na Pagtatala",
      fieldQuickPresetsDesc:
        "Makatipid ng oras araw-araw sa pamamagitan ng pagtatala ng madalas na kape, pamasahe, at groseri sa isang tap lamang.",
      remindersMonthlyTitle: "Simulan ang Buwan nang may Malinaw na Isip",
      remindersMonthlyDesc:
        "Ipagdiwang ang iyong pag-unlad gamit ang buwanang ulat ng cash flow, naipon, at net worth tuwing ika-1 ng buwan.",
      remindersCreditCardsTitle: "Protektahan ang Iyong Credit Score",
      remindersCreditCardsDesc:
        "Maging handa bago ang due date gamit ang mga paalalang akma sa billing cycle ng bawat credit card.",
      remindersCreditLimitTitle: "Babala Bago Lumampas sa Limitasyon",
      remindersCreditLimitDesc:
        "Umiwas sa dagdag na singil gamit ang maagang abiso kapag ang balanse ay umabot na sa 80% ng card limit.",
      remindersScheduledTitle: "Huwag Makaligtaan ang mga Bayarin",
      remindersScheduledDesc:
        "Manatiling una sa mga paparating na bayarin, subscription, at nakatakdang transfer gamit ang maagang paalala.",
      remindersBudgetTitle: "Manatili sa Tamang Hangganan ng Badyet",
      remindersBudgetDesc:
        "Panatilihing nasa ayos ang paggasta gamit ang mga abiso kapag umabot na sa 80% o 100% ang nagastos sa isang kategorya.",
      remindersGoalsTitle: "Ipagdiwang ang Bawat Naabot na Ipon",
      remindersGoalsDesc:
        "Manatiling inspirado gamit ang mga paalala sa deadline at pagbati kapag naabot ang 50%, 75%, at 100% ng iyong ipon.",
      accountHideSelectionTitle: "Malinis na Pang-araw-araw na Pagtatala",
      accountHideSelectionDesc:
        "Panatilihing maayos ang picker ng account sa pamamagitan ng pagtago ng mga emergency fund o lihim na naipon.",
      accountHideReportsTitle: "Tunay na Personal na Net Worth",
      accountHideReportsDesc:
        "Ihiwalay ang escrow, deposito, o panlabas na pondo upang 100% tunay na sariling kayamanan ang makita sa ulat.",
      fundGroupsTitle: "Ganap na Pamamahala sa mga Portfolio",
      fundGroupsDesc:
        "Madaling paghiwalayin ang personal na ipon, pondo sa negosyo, at mga sideline sa organisadong fund groups.",
      localBackupTitle: "Awtomatikong Lokal na Backup",
      localBackupDesc:
        "Panatilihin ang buong kontrol sa iyong talaan gamit ang awtomatiko at ligtas na backup direkta sa memorya ng iyong device.",
      quickSyncTitle: "Real-Time Cloud na Proteksyon",
      quickSyncDesc:
        "Ligtas na naka-sync sa iyong Google Drive ang bawat binagong transaksyon at badyet sa mismong oras na itala ito.",
      hexColorsTitle: "Pansariling Disenyo at Kulay",
      hexColorsDesc:
        "Gumawa ng sariling hex color palette para sa mga account, kategorya, at tag sa iyong dashboard.",
      iconLibraryTitle: "Mahigit 200 Dagdag na Lucide Icon",
      iconLibraryDesc:
        "I-personalize ang bawat account, badyet, at layunin gamit ang pinalawak na koleksyon ng mahigit 200 icon.",
    },
  },
  transactions: {
    saveRecord: "I-save ang Rekord",
    savingRecord: "Nagsi-save...",
    budgetWarningCheckFailed: "Hindi masuri ang mga badyet. Pakisubukang i-save muli.",
    budgetWarningTitle: "Lumampas sa Badyet",
    budgetWarningMultiple: "Lalampas sa limitasyon ang %{count} badyet.",
    budgetWarningDescription: "Lalampas ang %{category} sa badyet nito para sa %{period} dahil sa gastos na ito.",
    budgetWarningLimit: "Limitasyon ng Badyet",
    budgetWarningCurrent: "Kasalukuyang Gastos",
    budgetWarningExpense: "Gastos na Ito",
    budgetWarningNewTotal: "Bagong Kabuuan",
    budgetWarningOverBy: "Sobra ng",
    budgetWarningProceed: "Magpatuloy Pa Rin",
    budgetWarningCancel: "Kanselahin at Baguhin",
    budgetWarningDismiss: "Isara ang babala sa badyet",
    categoryShare: "Bahagi ng kategorya: %{amount}",
    categoryScopeHint: "Mga bahagi ng kategorya ang batayan ng kabuuan bawat araw. Buong transaksyon ang halaga sa bawat hanay.",
    scrollToTop: "Mag-scroll sa itaas",
    swipeDelete: "Tanggalin",
    swipeDuplicate: "Kopyahin",
    speedDialForm: "Manwal na Entry",
    speedDialChat: "Makipag-chat kay Kai",
    exportSavedTitle: "Nai-save sa device",
    exportSavedMessage: "Nai-save ang %{fileName} sa napili mong folder.",
    exportEmptyTitle: "Walang mai-export",
    exportEmptyMessage:
      "Baguhin ang iyong mga filter o magtala muna ng mga transaksyon.",
    exportFailedTitle: "Nabigo ang pag-export",
    exportFailedMessage: "Hindi ma-export ang mga transaksyon.",
    transferFeeTitle: "Bayad sa Paglilipat",
    transferFeeHelpMessage:
      "Magbawas ng agarang bayad sa transaksyon (hal. InstaPay, GCash, bank charges).",
    transferTypeLockedHint: "Hindi maaaring baguhin ang uri ng transfer.",
    feeTypeLockedHint: "Hindi maaaring baguhin ang uri ng bayad sa transfer.",
    cannotConvertToTransfer:
      "Hindi maaaring i-convert ang kasalukuyang transaksyon sa isang transfer.",
    cannotConvertFromTransfer:
      "Hindi maaaring i-convert ang kasalukuyang transfer sa kita o gastos.",
    transferReceivedTitle: "Halagang Matatanggap",
    transferReceivedCustomHint: "Custom na halaga ng palitan • Pindutin para i-edit",
    transferReceivedEstimatedHint: "Tantiya ayon sa market rate • Pindutin para i-edit",
    transferReceivedEditButton: "I-edit",
    transferReceivedResetRate: "I-reset",
    quickPresetNoSplits:
      "Hindi sinusuportahan ng Quick Presets ang mga split na transaksyon.",
    quickPresetNoCrossCurrency:
      "Hindi sinusuportahan ng Quick Presets ang transfer na magkaiba ang currency.",
    quickPresetAccountCurrencyNote:
      "Maitatala ang halaga ng preset sa currency ng account (%{currency}).",
  },
  chatWithKai: {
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
  },
  widgetGallery: {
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
  },
  appUpdates: {
    updateDownloadedTitle: "Handa nang i-install ang update",
    updateDownloadedDescription:
      "Matagumpay na na-download ang bagong bersyon ng Kaizen. I-restart ngayon upang makumpleto ang update.",
    restartToApply: "I-restart",
    later: "Mamaya",
  },
  netWorthInspect: {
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
  },
  reports: {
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
  },
  reminders: {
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
  },
  widgets: {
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
  },
} satisfies TranslationCatalogShape<TranslationCatalog>;
