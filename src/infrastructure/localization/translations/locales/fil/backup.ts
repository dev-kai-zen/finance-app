import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const localBackup = {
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
} satisfies TranslationCatalogShape<TranslationCatalog["localBackup"]>;

export const googleDriveBackup = {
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
} satisfies TranslationCatalogShape<TranslationCatalog["googleDriveBackup"]>;

export const backupSchedule = {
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
} satisfies TranslationCatalogShape<TranslationCatalog["backupSchedule"]>;

export const scheduledBackup = {
  title: "Naka-iskedyul na backup",
  description:
    "Mag-upload ng buong backup na walang password araw-araw, linggu-linggo, o buwan-buwan kapag binuksan mo ang app.",
  lastRun: "Huling naka-iskedyul na backup: %{time}",
  neverRun: "Hindi pa",
  proTitle: "Naka-iskedyul na Google Drive Backup",
  proDescription:
    "Awtomatikong mag-upload ng buong backup sa Google Drive ayon sa iyong iskedyul gamit ang Kaizen Pro.",
} satisfies TranslationCatalogShape<TranslationCatalog["scheduledBackup"]>;

export const sync = {
  localOnly: "Lokal lamang",
  syncing: "Nagsi-sync...",
  synced: "Na-sync na",
  waitingNetwork: "Naghihintay ng Wi-Fi",
  failed: "Nabigo ang pag-sync",
  notSynced: "Hindi pa na-sync",
  updateAvailable: "May bagong update",
  accessibility:
    "Status ng pag-sync: %{label}. I-tap para buksan ang mga setting.",
} satisfies TranslationCatalogShape<TranslationCatalog["sync"]>;

export const quickSync = {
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
} satisfies TranslationCatalogShape<TranslationCatalog["quickSync"]>;
