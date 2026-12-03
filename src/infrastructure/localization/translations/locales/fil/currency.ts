import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const currency = {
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
} satisfies TranslationCatalogShape<TranslationCatalog["currency"]>;
