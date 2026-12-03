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
  back: "Bumalik",
  backToPreviousStep: "Bumalik sa nakaraang hakbang",
  backToWelcome: "Bumalik sa welcome",
  backToPersonalSetupChoices: "Bumalik sa mga pagpipilian ng personal na setup",
  returnToSampleWorkspace: "Bumalik sa halimbawang workspace",
  logoAccessibilityLabel: "Logo ng %{name}",
  clearSearch: "Burahin ang hinahanap",
  stepProgressLabel: "Hakbang %{current} ng %{total}",
  workspaceErrorTitle: "Hindi maihanda ang workspace",
  workspacePrepareError: "Hindi maihanda ang workspace.",
  sampleOnlyBeforePersonalError:
    "Maaari lamang i-load ang sample data bago gumawa ng personal na workspace.",
  accountNameRequiredError: "Maglagay ng pangalan para sa iyong unang account.",
  accountNameTooLongError:
    "Gumamit ng hanggang 100 character para sa pangalan ng account.",
  sampleBannerTitle: "Halimbawang workspace",
  sampleBannerDescription:
    "Kathang-isip na data—pansamantala lang ang mga pagbabago rito.",
  sampleBannerAction: "Simulan ang setup",
  sampleBannerActionA11y: "Simulan ang pag-setup ng sarili kong pananalapi",
  sampleExitTitle: "Simulan ang iyong personal na workspace",
  sampleExitDescription:
    "Piliin kung paano mo gustong palitan ang halimbawang workspace.",
  welcomeChoicesTitle: "Paano mo gustong magsimula?",
  welcomeChoicesDescription:
    "Gumawa ng sariling istruktura, gumamit ng handang setup, subukan ang sample data, o mag-restore ng backup.",
  welcomeRecommendedDesc:
    "Mga handang account, uri ng utang (Loans, Credits), at kumpletong kategorya — lahat ay nasa zero balance.",
  welcomeManualDesc:
    "Tukuyin ang sarili mong account types, accounts, category groups, at subcategories gamit ang checklist.",
  welcomeSampleTitle: "Subukan ang halimbawang workspace",
  welcomeSampleDesc:
    "Pag-aralan ang dashboard, pockets, at bawat uri ng transaksyon gamit ang sample data.",
  welcomeRestoreDesc:
    "Ibalik ang mga account at history ng transaksyon mula sa Google Drive.",
  privacyOfflineNote:
    "Nakaimbak muna nang lokal ang iyong data at magagamit kahit offline.",
  manualConfirmDescription:
    "Magsimula sa mga protektadong fallback record lang, at ikaw na ang magtakda ng buong istruktura.",
  manualSampleReplaceWarning:
    "Permanenteng papalitan ng pagsisimula mula sa simula ang mga halimbawang account, transaksyon, at kategorya.",
  manualBullet1: "Gumawa ng sariling mga uri ng account",
  manualBullet2: "Idagdag ang iyong totoong mga account at panimulang balanse",
  manualBullet3: "Bumuo ng mga grupo ng kategorya ng kita at gastos",
  manualBullet4: "Magdagdag ng mga subcategory na akma sa iyong buhay",
  manualHelperText:
    'Gagabayan ka ng checklist sa dashboard sa mga hakbang na ito. Mananatili ang protektadong "Others" fallbacks para sa kaligtasan ng data.',
  manualConfirmCta: "Gumawa ng bakanteng workspace",
  recommendedConfirmDescription:
    "Ihahanda namin ang mga handang gamiting account at kumpletong preset ng kategorya para sa iyo.",
  recommendedSampleReplaceWarning:
    "Papalitan ng pagtatapos ng setup ang lahat ng halimbawang record ng mga handang account at inirekumendang istruktura.",
  recommendedBullet1:
    "Wallet, payroll bank (may Bills at Savings pockets), at GCash",
  recommendedBullet2: "Mga utang na naka-grupo na may halimbawang loan (BDO)",
  recommendedBullet3:
    "Kumpletong mga grupo ng kategorya ng kita at gastos na may subcategories",
  recommendedBullet4:
    "Lahat ng account ay nagsisimula sa zero — idagdag ang panimulang balanse kapag handa ka na",
  recommendedConfirmCta: "Gumawa ng aking workspace",
  samplePreviewDescription:
    "Subukan ang bawat mahalagang feature gamit ang makatotohanang halimbawang history.",
  samplePreviewWhatsIncluded: "Mga kasama",
  samplePreviewDatesNote:
    "Iniaayon ang mga petsa sa kasalukuyan at nakaraang buwan para maging kapaki-pakinabang agad ang dashboard.",
  samplePreviewBullet1:
    "8 account: mga asset, dalawang dagdag na utang, credit card, at isang naka-archive na account",
  samplePreviewBullet2: "Mga savings pocket para sa emergency fund at travel",
  samplePreviewBullet3:
    "Kita, gastos, account transfers, pocket transfers, at bayad sa card",
  samplePreviewBullet4: "31 record ng transaksyon, kasama ang isang item sa Trash",
  samplePreviewPrivacyNote:
    "Nananatiling lokal ang sample records, malinaw na may label, at papalitan kapag sinimulan mo ang personal na setup. Naka-pause ang cloud backup sa sample mode.",
  samplePreviewCta: "Buksan ang halimbawang workspace",
  restoreTitle: "I-restore ang iyong data",
  restoreDescription:
    "Ikonekta ang Google Drive at mag-restore ng naka-encrypt na backup ng Kaizen Finance.",
  restoreFootnote:
    "Pagkatapos ng matagumpay na restore, muling magbubukas ang app gamit ang na-restore na mga account at transaksyon.",
  checklistTitle: "Tapusin ang pag-setup ng iyong workspace",
  checklistDescription:
    "Pinili mong magsimula mula sa simula. Kumpletuhin ang mga hakbang na ito bago magtala ng mga transaksyon.",
  checklistStepAccountTypeTitle: "Gumawa ng uri ng account",
  checklistStepAccountTypeDesc:
    "Itakda kung paano igugrupo ang iyong unang account.",
  checklistStepAccountTypeAction: "Pamahalaan ang mga uri ng account",
  checklistStepAccountTitle: "Gawin ang iyong unang account",
  checklistStepAccountDesc:
    "Ilagay ang pangalan, kasalukuyang balanse, at uri ng account.",
  checklistStepAccountAction: "Magdagdag ng account",
  checklistStepCategoryTitle: "Gumawa ng mga grupo ng kategorya",
  checklistStepCategoryDesc:
    "Idagdag ang mga grupo ng kita at gastos na gusto mong subaybayan.",
  checklistStepCategoryAction: "Magdagdag ng grupo ng kategorya",
  checklistStepSubcategoryTitle: "Magdagdag ng subcategory",
  checklistStepSubcategoryDesc:
    "Hatiin ang isang grupo ng kategorya sa mas detalyadong bahagi.",
  checklistStepSubcategoryAction: "Buksan ang mga kategorya",
} satisfies TranslationCatalogShape<TranslationCatalog["onboarding"]>;
