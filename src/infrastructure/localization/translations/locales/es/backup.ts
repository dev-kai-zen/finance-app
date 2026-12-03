import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const localBackup = {
  helpAccessibility: "Información de almacenamiento",
  helpTitle: "Acerca del almacenamiento y copias locales",
  helpMessage:
    "Las copias locales siguen disponibles tras actualizaciones normales de la app, pero desinstalar la app o borrar sus datos puede eliminarlas. Las copias automáticas conservan las 7 más recientes. Exporta una copia para guardar un respaldo independiente en Archivos, Drive o almacenamiento en la nube.",
  summaryReadyTitle: "Tu copia más reciente está lista",
  summaryErrorTitle: "No se pudieron cargar las copias locales",
  summaryCheckingTitle: "Comprobando copias locales...",
  summaryCheckingDescription: "Leyendo tu copia local más reciente",
  summaryEmptyTitle: "Aún no hay copia local",
  summaryEmptyDescription: "Aún no se ha creado ninguna copia",
  retry: "Reintentar",
  retryLoadingAccessibility: "Reintentar cargar las copias locales",
  retrySavedAccessibility: "Reintentar cargar las copias guardadas",
  dismiss: "Cerrar",
  dismissStatusAccessibility: "Cerrar estado de copia automática",
  sampleTitle: "Espacio de ejemplo",
  sampleBody:
    "La creación y programación de copias está en pausa para los datos de ejemplo. Aún puedes importar o restaurar una copia personal.",
  sectionActions: "ACCIONES DE COPIA",
  sectionAutomatic: "COPIAS AUTOMÁTICAS",
  backUpNow: "Crear copia ahora",
  importBackup: "Importar copia",
  restoreFromLocal: "Restaurar desde copia local",
  backUpAutomatically: "Crear copias automáticamente",
  automaticSwitchAccessibility: "Copias automáticas",
  proChip: "PRO",
  automaticFailedTitle: "Falló la última copia automática",
  automaticWarningTitle: "La copia automática requiere atención",
  unknownDate: "Fecha desconocida",
  listModal: {
    title: "Restaurar desde copia local",
    description: "Elige una copia guardada dentro de esta app.",
    closeAccessibility: "Cerrar",
    closeBackdropAccessibility: "Cerrar lista de copias locales",
    countSingular: "1 copia",
    countPlural: "%{count} copias",
    loadingAccessibility: "Cargando copias de seguridad...",
    errorTitle: "No se pudieron cargar las copias guardadas",
    refreshErrorTitle: "No se pudo actualizar la lista de copias",
    emptyTitle: "No hay copias guardadas",
    emptyDescription:
      "Crea una copia primero o usa Importar copia para elegir un archivo exportado.",
  },
  row: {
    kindManual: "Copia manual",
    kindAutomatic: "Copia automática",
    kindSafety: "Copia de seguridad",
    protected: "Protegida",
    unprotected: "Sin contraseña",
    invalidDamaged: "%{name} · Inválida o dañada",
    exportAccessibility: "Exportar copia del %{date}",
    restoreAccessibility: "Restaurar copia del %{date}",
    deleteAccessibility: "Eliminar copia del %{date}",
  },
  operations: {
    creating: "Creando copia local...",
    importing: "Comprobando archivo de copia...",
    exporting: "Preparando exportación de copia...",
    restoring: "Restaurando copia local...",
    deleting: "Eliminando copia...",
    configuring: "Actualizando programación automática...",
  },
  confirmRestore: {
    title: "¿Reemplazar los datos locales?",
    confirm: "Restaurar",
    message:
      "¿Restaurar %{date}? Esto reemplaza todos los datos financieros locales actuales. Primero se guardará una copia de seguridad previa.",
  },
  confirmDelete: {
    title: "¿Eliminar copia de seguridad?",
    confirm: "Eliminar",
    message:
      "Esto elimina la copia seleccionada de esta app. Las copias exportadas no se ven afectadas.",
  },
  recordsOnly: {
    title: "¿Continuar sin archivos adjuntos?",
    confirmCreate: "Guardar copia solo de registros",
    confirmRestore: "Restaurar con copia de seguridad solo de registros",
    messageSizeLimit:
      "Tu base de datos y los archivos adjuntos superan el límite de 32 MiB para copias portátiles. Puedes continuar con una copia solo de registros: se guardarán tus registros financieros, pero los archivos de recibos y notas no se incluirán.",
    messageAttachmentLimit:
      "Tu espacio de trabajo tiene demasiados archivos adjuntos de recibos o notas para una sola copia portátil. Puedes continuar con una copia solo de registros: se guardarán tus registros financieros y los archivos del dispositivo no se modificarán, pero los adjuntos no se incluirán.",
    messageMissingOrChanged:
      "Faltan o cambiaron uno o más archivos adjuntos de recibos o notas en este dispositivo. Puedes continuar con una copia solo de registros: se guardarán tus registros financieros y los archivos intactos no se modificarán, pero los adjuntos no se incluirán.",
  },
  noticeTitle: {
    success: "Copia local actualizada",
    warning: "La copia requiere atención",
    error: "Error en la copia de seguridad",
  },
  toast: {
    frequencyUpdated: "Frecuencia de copia actualizada",
    frequencyUpdatedDesc: "Copias automáticas %{frequency} programadas.",
    automaticEnabled: "Copias automáticas activadas",
    automaticEnabledDesc: "Configuradas como copias %{frequency}.",
    automaticDisabled: "Copias automáticas desactivadas",
    scheduleUpdated: "Programación de copia actualizada",
    scheduleWeeklyDesc: "Programada cada semana el %{weekday}.",
    scheduleMonthlyDesc: "Programada cada mes el día %{day}.",
    scheduleTimeDesc: "Programada para las %{time}.",
    scheduleUpdateFailed: "No se pudo actualizar la programación",
  },
  frequencyWord: {
    daily: "diarias",
    weekly: "semanales",
    monthly: "mensuales",
  },
  protectionWord: {
    protected: "Copia protegida con contraseña",
    unprotected: "Copia sin contraseña",
  },
  notices: {
    saved:
      "%{protection} guardada en esta app (%{size}). Exporta una copia si quieres conservarla al desinstalar.",
    savedRecordsOnly:
      "%{protection} solo de registros guardada en esta app (%{size}). Los archivos adjuntos de recibos y notas no se incluyeron en esta copia.",
    savedRefreshFailed:
      "%{protection} guardada en esta app (%{size}), pero no se pudo actualizar la lista de copias. Usa Reintentar para recargarla.",
    savedRecordsOnlyRefreshFailed:
      "%{protection} solo de registros guardada en esta app (%{size}), pero no se pudo actualizar la lista de copias. Usa Reintentar para recargarla.",
    deletedRefreshFailed:
      "Copia eliminada, pero no se pudo actualizar la lista de copias. Usa Reintentar para recargarla.",
    scheduleInitialBackupFailed:
      "Tu programación automática se guardó, pero no se pudo completar la copia inicial. %{reason}",
    automaticPruneWarning:
      "Tu copia automática más reciente se guardó, pero no se pudieron limpiar las copias anteriores.",
    restoredSuccess: "Copia del %{date} restaurada correctamente.",
    restoredActive: "Copia del %{date} restaurada y ahora está activa.",
    safetySavedNote: "Se guardó una copia de seguridad previa.",
    safetyRecordsOnlyNote:
      "Se guardó una copia de seguridad previa solo de registros (sin archivos de recibos ni notas).",
    legacyAttachmentNote:
      "Esta copia antigua solo contiene registros de adjuntos. Los archivos de recibos o documentos perdidos no se pueden recuperar desde ella.",
    postRestoreCleanupWarning:
      "La limpieza posterior a la restauración informó un problema. Reinicia la app si algo parece desactualizado.",
    postRestoreSyncPaused:
      "Quick Sync se pausó porque ocurrió otro cambio durante la restauración.",
  },
  errors: {
    generic: "Error en la operación de copia local.",
    incorrectPassphrase:
      "Contraseña incorrecta o el archivo de copia está dañado.",
    invalidBackup: "Este archivo no es una copia válida de Kaizen Finance.",
    storageFull:
      "No hay suficiente espacio en el dispositivo para guardar esta copia.",
    restoreStorageFull:
      "No hay suficiente espacio en el dispositivo para restaurar esta copia.",
    fileUnavailable: "Ese archivo de copia ya no está disponible.",
    webUnavailable:
      "Las copias locales están disponibles en las apps de iOS y Android.",
    tooManyAttachments:
      "Hay demasiados archivos adjuntos para una sola copia portátil.",
    tooLarge:
      "Esta copia supera el tamaño máximo permitido de 32 MiB para copias portátiles.",
    attachmentMissingOrChanged:
      "Falta o cambió un archivo adjunto. Descarga los adjuntos faltantes antes de crear la copia.",
    rollbackFailed:
      "Falló la restauración y no se pudo recuperar la base de datos original. Recupera tus datos desde la copia de seguridad previa.",
  },
  passphrase: {
    createTitle: "Protección de la copia",
    restoreTitle: "Desbloquear copia",
    createSubtitle:
      "Elige si esta copia necesitará una contraseña para restaurarse.",
    restoreSubtitle:
      "Ingresa la contraseña usada cuando se creó esta copia.",
    dismissAccessibility: "Cerrar formulario de contraseña",
    closeAccessibility: "Cerrar",
    noPasswordLabel: "Sin contraseña",
    noPasswordDescription:
      "Restaura sin contraseña. Cualquiera con el archivo podrá leerlo.",
    usePasswordLabel: "Usar una contraseña",
    usePasswordDescription:
      "Cifra la copia. Necesitarás esta contraseña para restaurarla.",
    passwordAccessibility: "Contraseña de la copia",
    passwordPlaceholder: "Al menos 12 caracteres",
    confirmAccessibility: "Confirmar contraseña de la copia",
    confirmPlaceholder: "Confirmar contraseña",
    warningUnencrypted:
      "Esta copia no estará cifrada. Mantén seguros el archivo y tu dispositivo.",
    warningPassword:
      "Kaizen Finance no puede recuperar una contraseña olvidada.",
    cancel: "Cancelar",
    createAction: "Crear copia",
    restoreAction: "Restaurar",
    checkTitle: "Revisa la protección de la copia",
    errorTooShort: "Usa al menos 12 caracteres.",
    errorTooLong: "Usa como máximo 128 caracteres.",
    errorMismatch: "Las contraseñas no coinciden.",
  },
} satisfies TranslationCatalogShape<TranslationCatalog["localBackup"]>;

export const googleDriveBackup = {
  attachmentsIncluded: "Incluye los archivos adjuntos",
  attachmentRecordsOnly: "Solo registros; no incluye archivos adjuntos",
  attachmentCoverage: "Las copias nuevas incluyen los archivos adjuntos. Las antiguas solo contienen registros y no recuperan archivos perdidos.",
  helpTitle: "Acerca de la copia en Google Drive",
  helpMessage:
    "Guarda una copia exportada de tu base de datos financiera en Google Drive y restáurala en otro dispositivo. Conecta tu cuenta, crea copias cuando quieras y elige un archivo guardado al restaurar.",
  loading: "Cargando copia de Google Drive...",
  loadingBackups: "Cargando copias de seguridad...",
  onboardingQuickSyncPromptTitle: "Copia Quick Sync encontrada",
  onboardingQuickSyncPromptMessage:
    "Encontramos un archivo Quick Sync automático en Google Drive. Restáuralo para obtener los datos más recientes, o elige una copia cifrada completa.",
  restoreQuickSyncTitle: "Restaurar Quick Sync",
  restoreQuickSyncDescription: "Última sincronización automática del %{date}",
  restoreQuickSyncAction: "Restaurar Quick Sync",
  restoreQuickSyncUseFullBackup: "Elegir copia completa",
  restoreQuickSyncConfirmTitle: "¿Restaurar Quick Sync?",
  restoreQuickSyncConfirmMessage:
    "Esto reemplaza todos los datos locales con tu archivo Quick Sync y vuelve a activar Quick Sync en este dispositivo.",
  disconnectAction: "Desconectar",
} satisfies TranslationCatalogShape<TranslationCatalog["googleDriveBackup"]>;

export const backupSchedule = {
  frequencyLabel: "Frecuencia",
  daily: "Diaria",
  weekly: "Semanal",
  monthly: "Mensual",
  timeLabel: "Hora",
  timeDescription: "Se ejecuta después de esta hora cuando abres la app",
  timeAccessibility: "Hora de copia de seguridad: %{time}",
  dayOfWeekLabel: "Día de la semana",
  dayOfMonthLabel: "Día del mes",
  dayOfMonthDescription: "Usa los días 1–28 de cada mes",
  earlierDayAccessibility: "Día anterior del mes",
  laterDayAccessibility: "Día siguiente del mes",
  weekdays: {
    sun: "Dom",
    mon: "Lun",
    tue: "Mar",
    wed: "Mié",
    thu: "Jue",
    fri: "Vie",
    sat: "Sáb",
  },
} satisfies TranslationCatalogShape<TranslationCatalog["backupSchedule"]>;

export const scheduledBackup = {
  title: "Copia programada",
  description:
    "Sube una copia completa sin contraseña a diario, semanal o mensualmente al abrir la app.",
  lastRun: "Última copia programada: %{time}",
  neverRun: "Nunca",
  proTitle: "Copias programadas en Google Drive",
  proDescription:
    "Sube automáticamente copias completas a Google Drive según tu horario con Kaizen Pro.",
} satisfies TranslationCatalogShape<TranslationCatalog["scheduledBackup"]>;

export const sync = {
  localOnly: "Solo local",
  syncing: "Sincronizando...",
  synced: "Sincronizado",
  waitingNetwork: "Esperando Wi-Fi",
  failed: "Error al sincronizar",
  notSynced: "Aún no sincronizado",
  updateAvailable: "Actualización disponible",
  accessibility:
    "Estado de sincronización: %{label}. Toca para abrir la configuración.",
} satisfies TranslationCatalogShape<TranslationCatalog["sync"]>;

export const quickSync = {
  title: "Sincronización Rápida",
  description: "Sincroniza cambios con Google Drive cuando cambian tus datos",
  networkLabel: "Sincronizar mediante",
  wifiOnly: "Solo Wi-Fi",
  wifiOnlyDescription: "Solo sincronizar al conectarse a Wi-Fi",
  anyNetwork: "Wi-Fi y Datos móviles",
  anyNetworkDescription: "Sincronizar por Wi-Fi o datos móviles",
  syncAttachmentsTitle: "Sincronizar fotos y archivos de recibos",
  syncAttachmentsDescription:
    "Subir automáticamente fotos y archivos de recibos a Google Drive",
  statusLabel: "Estado",
  lastSynced: "Última sincronización: %{time}",
  neverSynced: "Nunca sincronizado",
  syncNow: "Sincronizar ahora",
  syncingNow: "Sincronizando...",
  restore: "Restaurar",
  restoring: "Restaurando...",
  restoreFailed: "No se pudo restaurar la copia de Quick Sync.",
  restoreConfirmTitle: "¿Restaurar Quick Sync?",
  restoreConfirmMessage:
    "Esto reemplaza todos los datos locales con el archivo Quick Sync más reciente de Google Drive. Se guarda una copia de seguridad en memoria y se restaura automáticamente si falla la validación.",
  restoreConfirmAction: "Restaurar",
  deviceLabelTitle: "Etiqueta del dispositivo (opcional)",
  deviceLabelSave: "Guardar",
  deviceLabelSaved: "Etiqueta del dispositivo guardada.",
  deviceLabelReset: "Etiqueta del dispositivo restablecida.",
  deviceLabelShownAs: "Visible para otros dispositivos como: %{label}",
  conflictTitle: "Se encontraron datos más recientes de Quick Sync",
  conflictSubtitle:
    "Otro dispositivo subió un archivo de Quick Sync más reciente a Google Drive. Elige cómo continuar antes de sincronizar.",
  conflictUpdatedByLabel: "Actualizado por",
  conflictUnknownDevice: "Otro dispositivo",
  conflictDriveUpdatedLabel: "Actualizado en Google Drive",
  conflictLocalSyncedLabel: "Última sincronización local",
  conflictHasLocalChanges: "Este dispositivo tiene cambios locales sin sincronizar",
  conflictNoLocalChanges: "No se detectaron cambios locales sin sincronizar",
  conflictRestoreAction: "Restaurar datos de Quick Sync",
  conflictRestoreWarning:
    "Si tienes cambios sin sincronizar en este dispositivo, no se guardarán y deberás volver a ingresarlos.",
  conflictOverwriteAction: "Sobrescribir datos",
  conflictOverwriting: "Sobrescribiendo...",
  conflictOverwriteWarning:
    "Esto sobrescribirá cualquier cambio más reciente guardado en el archivo Quick Sync de Google Drive.",
  conflictOverwriteFailed: "No se pudo sobrescribir el archivo de Quick Sync.",
  conflictDecideLater: "Decidir más tarde",
  conflictReviewAction: "Revisar actualización",
  conflictBannerCopy:
    "Actualizado por %{device} el %{time}. La sincronización automática está en pausa hasta que elijas restaurar o sobrescribir.",
} satisfies TranslationCatalogShape<TranslationCatalog["quickSync"]>;
