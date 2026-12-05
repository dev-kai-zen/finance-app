import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const settings = {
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
  adPrivacyChoices: "Mga pagpipilian sa privacy ng ad",
  adPrivacyChoicesDescription:
    "Suriin o baguhin kung paano ginagamit ng mga ad ang data sa device na ito.",
  adPrivacyChoicesAccessibility: "Buksan ang mga pagpipilian sa privacy ng ad",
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
  sqliteMonitorUnavailableTitle: "Hindi available ang SQLite Monitor",
  sqliteMonitorUnavailableMessage:
    "Magagamit lamang ang developer tool na ito kapag naka-on ang Developer mode.",
  sqliteMonitorReturnHome: "Pumunta sa Dashboard",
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
} satisfies TranslationCatalogShape<TranslationCatalog["settings"]>;

export const settingsWalkthrough = {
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
} satisfies TranslationCatalogShape<TranslationCatalog["settingsWalkthrough"]>;

export const themePicker = {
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
} satisfies TranslationCatalogShape<TranslationCatalog["themePicker"]>;

export const resetData = {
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
} satisfies TranslationCatalogShape<TranslationCatalog["resetData"]>;
