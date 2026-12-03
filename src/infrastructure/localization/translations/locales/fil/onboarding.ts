import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const onboarding = {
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
  accountChoiceResumeImportTitle: "Magpatuloy gamit ang na-import na mga account",
  accountChoiceResumeImportDesc:
    "Panatilihin ang iyong %{count} na-import nang account at tapusin ang setup nang hindi na muling nag-i-import.",
  accountChoiceResumeImportBadge: "Naka-save",
  resumedImportNotice:
    "Naka-save na ang iyong %{count} na-import na account (%{currency}). Tapusin ang setup para mabuksan ang iyong workspace.",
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
} satisfies TranslationCatalogShape<TranslationCatalog["onboarding"]>;
