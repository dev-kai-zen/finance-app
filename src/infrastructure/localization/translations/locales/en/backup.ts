export const localBackup = {
  helpAccessibility: "Storage info",
  helpTitle: "About Local Storage & Backups",
  helpMessage:
    "Local backups remain available across normal app updates, but uninstalling the app or clearing its data can remove them. Automatic backups keep the 7 most recent copies. Export a backup to save an independent copy in your device Files, Drive, or cloud storage.",
  summaryReadyTitle: "Your latest backup is ready",
  summaryErrorTitle: "Could not load local backups",
  summaryCheckingTitle: "Checking local backups...",
  summaryCheckingDescription: "Reading your latest local backup",
  summaryEmptyTitle: "No local backup yet",
  summaryEmptyDescription: "No backup created yet",
  retry: "Retry",
  retryLoadingAccessibility: "Retry loading local backups",
  retrySavedAccessibility: "Retry loading saved backups",
  dismiss: "Dismiss",
  dismissStatusAccessibility: "Dismiss automatic backup status",
  sampleTitle: "Sample workspace",
  sampleBody:
    "Creating and scheduling backups is paused for sample data. You can still import or restore a personal backup.",
  sectionActions: "BACKUP ACTIONS",
  sectionAutomatic: "AUTOMATIC BACKUPS",
  backUpNow: "Back up now",
  importBackup: "Import backup",
  restoreFromLocal: "Restore from local backup",
  backUpAutomatically: "Back up automatically",
  automaticSwitchAccessibility: "Automatic backups",
  proChip: "PRO",
  automaticFailedTitle: "Last automatic backup failed",
  automaticWarningTitle: "Automatic backup needs attention",
  unknownDate: "Unknown date",
  listModal: {
    title: "Restore from local backup",
    description: "Choose a backup saved inside this app.",
    closeAccessibility: "Close",
    closeBackdropAccessibility: "Close local backup list",
    countSingular: "1 backup",
    countPlural: "%{count} backups",
    loadingAccessibility: "Loading backups...",
    errorTitle: "Could not load saved backups",
    refreshErrorTitle: "Could not refresh backup list",
    emptyTitle: "No saved backups",
    emptyDescription:
      "Create a backup first, or use Import backup to choose an exported file.",
  },
  row: {
    kindManual: "Manual backup",
    kindAutomatic: "Automatic backup",
    kindSafety: "Safety backup",
    protected: "Protected",
    unprotected: "Unprotected",
    invalidDamaged: "%{name} · Invalid or damaged",
    exportAccessibility: "Export backup from %{date}",
    restoreAccessibility: "Restore backup from %{date}",
    deleteAccessibility: "Delete backup from %{date}",
  },
  operations: {
    creating: "Creating local backup...",
    importing: "Checking backup file...",
    exporting: "Preparing backup export...",
    restoring: "Restoring local backup...",
    deleting: "Deleting backup...",
    configuring: "Updating automatic backup schedule...",
  },
  confirmRestore: {
    title: "Replace local data?",
    confirm: "Restore",
    message:
      "Restore %{date}? This replaces all current local financial data. A pre-restore safety backup will be created first.",
  },
  confirmDelete: {
    title: "Delete backup?",
    confirm: "Delete",
    message:
      "This removes the selected backup from this app. An exported copy is not affected.",
  },
  recordsOnly: {
    title: "Continue without attachment files?",
    confirmCreate: "Save records-only backup",
    confirmRestore: "Restore with records-only safety copy",
    messageSizeLimit:
      "Your database and attachment files exceed the 32 MiB portable backup limit. You can continue with a records-only copy—your financial records will be saved, but receipt and note files will not be bundled in that backup.",
    messageAttachmentLimit:
      "Your workspace has too many receipt or note attachments for one portable backup. You can continue with a records-only copy—your financial records will be saved, and existing files on this device remain untouched, but attachment files will not be bundled in that backup.",
    messageMissingOrChanged:
      "One or more receipt or note attachment files are missing or changed on this device. You can continue with a records-only copy—your financial records will be saved, and existing healthy files on this device remain untouched, but attachment files will not be bundled in that backup.",
  },
  noticeTitle: {
    success: "Local backup updated",
    warning: "Backup needs attention",
    error: "Backup failed",
  },
  toast: {
    frequencyUpdated: "Backup frequency updated",
    frequencyUpdatedDesc: "Automatic %{frequency} backups scheduled.",
    automaticEnabled: "Automatic backups enabled",
    automaticEnabledDesc: "Set to %{frequency} backups.",
    automaticDisabled: "Automatic backups turned off",
    scheduleUpdated: "Backup schedule updated",
    scheduleWeeklyDesc: "Scheduled weekly on %{weekday}.",
    scheduleMonthlyDesc: "Scheduled monthly on day %{day}.",
    scheduleTimeDesc: "Scheduled for %{time}.",
    scheduleUpdateFailed: "Backup schedule update failed",
  },
  frequencyWord: {
    daily: "daily",
    weekly: "weekly",
    monthly: "monthly",
  },
  protectionWord: {
    protected: "Password-protected",
    unprotected: "Unprotected",
  },
  notices: {
    saved:
      "%{protection} backup saved in this app (%{size}). Export a copy if you want it to survive an uninstall.",
    savedRecordsOnly:
      "%{protection} records-only backup saved in this app (%{size}). Receipt and note attachment files were not bundled in this copy.",
    savedRefreshFailed:
      "%{protection} backup was saved in this app (%{size}), but the backup list could not be refreshed. Use Retry to reload the list.",
    savedRecordsOnlyRefreshFailed:
      "%{protection} records-only backup was saved in this app (%{size}), but the backup list could not be refreshed. Use Retry to reload the list.",
    deletedRefreshFailed:
      "Backup deleted, but the backup list could not be refreshed. Use Retry to reload the list.",
    scheduleInitialBackupFailed:
      "Your automatic backup schedule was saved, but the initial backup could not be completed. %{reason}",
    automaticPruneWarning:
      "Your latest automatic backup was saved, but older automatic copies could not be cleaned up.",
    restoredSuccess: "Backup from %{date} restored successfully.",
    restoredActive: "Backup from %{date} was restored and is now active.",
    safetySavedNote: "A pre-restore safety copy was saved.",
    safetyRecordsOnlyNote:
      "A records-only pre-restore safety copy was saved (without receipt or note files).",
    legacyAttachmentNote:
      "This older backup contains attachment records only. Missing receipt or document files cannot be recovered from it.",
    postRestoreCleanupWarning:
      "Post-restore cleanup reported an issue. Restart the app if anything looks out of date.",
    postRestoreSyncPaused:
      "Quick Sync was paused because another change happened during restore.",
  },
  errors: {
    generic: "The local backup operation failed.",
    incorrectPassphrase:
      "Incorrect backup password, or the backup file is damaged.",
    invalidBackup: "This file is not a valid Kaizen Finance backup.",
    storageFull: "There is not enough device storage to save this backup.",
    restoreStorageFull:
      "There is not enough device storage to restore this backup.",
    fileUnavailable: "That backup file is no longer available.",
    webUnavailable:
      "Local backups are available in the iOS and Android apps.",
    tooManyAttachments:
      "There are too many attachments for one portable backup.",
    tooLarge: "This backup exceeds the supported 32 MiB portable backup size.",
    attachmentMissingOrChanged:
      "An attachment is missing or changed. Download missing attachments before backing up.",
    rollbackFailed:
      "Restore failed and the original database could not be restored. Recover from the pre-restore safety backup.",
  },
  passphrase: {
    createTitle: "Backup protection",
    restoreTitle: "Unlock backup",
    createSubtitle: "Choose whether this backup needs a password to restore.",
    restoreSubtitle: "Enter the password used when this backup was created.",
    dismissAccessibility: "Dismiss passphrase form",
    closeAccessibility: "Close",
    noPasswordLabel: "No password",
    noPasswordDescription:
      "Restore without a password. Anyone with the file can read it.",
    usePasswordLabel: "Use a password",
    usePasswordDescription:
      "Encrypt the backup. You will need this password to restore it.",
    passwordAccessibility: "Backup password",
    passwordPlaceholder: "At least 12 characters",
    confirmAccessibility: "Confirm backup passphrase",
    confirmPlaceholder: "Confirm passphrase",
    warningUnencrypted:
      "This backup will not be encrypted. Keep the file and your device secure.",
    warningPassword: "Kaizen Finance cannot recover a forgotten password.",
    cancel: "Cancel",
    createAction: "Create backup",
    restoreAction: "Restore",
    checkTitle: "Check backup protection",
    errorTooShort: "Use at least 12 characters.",
    errorTooLong: "Use no more than 128 characters.",
    errorMismatch: "The passphrases do not match.",
  },
} as const;

export const googleDriveBackup = {
  attachmentsIncluded: "Attachment files included",
  attachmentRecordsOnly: "Records only; attachment files not included",
  attachmentCoverage: "New backups include attachment files. Older backups contain records only and cannot recover missing files.",
  helpTitle: "About Google Drive Backup",
  helpMessage:
    "Keep an exported copy of your financial database in your Google Drive account and restore it on another device. Connect your account, create backups on demand, and choose a saved archive when restoring.",
  loading: "Loading Google Drive backup...",
  loadingBackups: "Loading backups...",
  onboardingQuickSyncPromptTitle: "Quick Sync backup found",
  onboardingQuickSyncPromptMessage:
    "We found an automatic Quick Sync file on your Google Drive. Restore it for the latest data, or choose a full encrypted backup instead.",
  restoreQuickSyncTitle: "Restore Quick Sync",
  restoreQuickSyncDescription: "Latest auto-sync from %{date}",
  restoreQuickSyncAction: "Restore Quick Sync",
  restoreQuickSyncUseFullBackup: "Choose full backup",
  restoreQuickSyncConfirmTitle: "Restore Quick Sync?",
  restoreQuickSyncConfirmMessage:
    "This replaces all local data with your Quick Sync file and turns Quick Sync back on for this device.",
  disconnectAction: "Disconnect",
} as const;

export const backupSchedule = {
  frequencyLabel: "Frequency",
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
  timeLabel: "Time",
  timeDescription: "Runs after this time when you open the app",
  timeAccessibility: "Backup time: %{time}",
  dayOfWeekLabel: "Day of week",
  dayOfMonthLabel: "Day of month",
  dayOfMonthDescription: "Uses day 1–28 each month",
  earlierDayAccessibility: "Earlier day of month",
  laterDayAccessibility: "Later day of month",
  weekdays: {
    sun: "Sun",
    mon: "Mon",
    tue: "Tue",
    wed: "Wed",
    thu: "Thu",
    fri: "Fri",
    sat: "Sat",
  },
} as const;

export const scheduledBackup = {
  title: "Scheduled backup",
  description:
    "Upload a full unprotected backup on a daily, weekly, or monthly schedule when you open the app.",
  lastRun: "Last scheduled backup: %{time}",
  neverRun: "Never",
  proTitle: "Scheduled Google Drive Backups",
  proDescription:
    "Automatically upload full backup archives to Google Drive on your chosen schedule with Kaizen Pro.",
} as const;

export const sync = {
  localOnly: "Local only",
  syncing: "Syncing...",
  synced: "Synced",
  waitingNetwork: "Waiting for Wi-Fi",
  failed: "Sync failed",
  notSynced: "Not synced yet",
  updateAvailable: "Update available",
  accessibility: "Sync status: %{label}. Tap to open settings.",
} as const;

export const quickSync = {
  title: "Quick Sync",
  description: "Sync changes to Google Drive when your data changes",
  networkLabel: "Sync over",
  wifiOnly: "Wi-Fi only",
  wifiOnlyDescription: "Only sync when connected to Wi-Fi",
  anyNetwork: "Wi-Fi & Mobile data",
  anyNetworkDescription: "Sync over Wi-Fi or mobile data",
  syncAttachmentsTitle: "Sync receipt photos & files",
  syncAttachmentsDescription:
    "Automatically back up transaction receipt photos to Google Drive",
  statusLabel: "Status",
  lastSynced: "Last synced: %{time}",
  neverSynced: "Never synced",
  syncNow: "Sync now",
  syncingNow: "Syncing...",
  restore: "Restore",
  restoring: "Restoring...",
  restoreFailed: "Could not restore the Quick Sync backup.",
  restoreConfirmTitle: "Restore Quick Sync?",
  restoreConfirmMessage:
    "This replaces all local data with the latest Quick Sync file from Google Drive. A safety copy is kept in memory and restored automatically if validation fails.",
  restoreConfirmAction: "Restore",
  deviceLabelTitle: "Device label (optional)",
  deviceLabelSave: "Save",
  deviceLabelSaved: "Device label saved.",
  deviceLabelReset: "Device label reset to default.",
  deviceLabelShownAs: "Shown to other devices as: %{label}",
  conflictTitle: "Newer Quick Sync data found",
  conflictSubtitle:
    "Another device uploaded a newer Quick Sync file to Google Drive. Choose how to continue before syncing.",
  conflictUpdatedByLabel: "Updated by",
  conflictUnknownDevice: "Another device",
  conflictDriveUpdatedLabel: "Google Drive updated",
  conflictLocalSyncedLabel: "This device last synced",
  conflictHasLocalChanges: "This device has unsynced local changes",
  conflictNoLocalChanges: "No unsynced local changes detected",
  conflictRestoreAction: "Restore Quick Sync Data",
  conflictRestoreWarning:
    "If you have unsynced changes on this device, they will not be recorded and will need to be re-entered.",
  conflictOverwriteAction: "Overwrite Data",
  conflictOverwriting: "Overwriting...",
  conflictOverwriteWarning:
    "This will overwrite any newer changes currently saved in the Google Drive Quick Sync file.",
  conflictOverwriteFailed: "Could not overwrite the Quick Sync file.",
  conflictDecideLater: "Decide later",
  conflictReviewAction: "Review update",
  conflictBannerCopy:
    "Updated by %{device} on %{time}. Auto-sync is paused until you choose to restore or overwrite.",
} as const;
