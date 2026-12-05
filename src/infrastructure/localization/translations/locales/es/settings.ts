import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const settings = {
  soundAndHapticsSection: "Sonido y Vibración",
  hapticsMaster: "Vibración Háptica",
  hapticsMasterSubtitle: "Vibraciones táctiles durante acciones",
  hapticsTransactions: "Registrar y Editar Transacciones",
  hapticsCalculator: "Toques de Calculadora y Teclado",
  hapticsAlerts: "Alertas de Presupuesto y Metas",
  hapticsDestructive: "Acciones de Eliminar y Papelera",
  hapticsDisabledHint:
    "Nota: Si la vibración táctil está desactivada en los ajustes del sistema de tu teléfono, no se sentirá la háptica.",
  testHaptics: "Probar háptica",
  testSound: "Probar sonido",
  soundMaster: "Efectos de sonido",
  soundMasterSubtitle: "Campana de audio para acciones en la app",
  soundTransactions: "Registrar y editar transacciones",
  soundCalculator: "Toques de calculadora y teclado",
  soundAlerts: "Alertas de presupuesto y metas",
  soundDestructive: "Acciones de eliminación",
  soundOnSave: "Reproducir Sonido al Guardar",
  soundOnSaveSubtitle: "Breve campanilla al registrar una transacción",
  backupDataSection: "COPIA DE SEGURIDAD Y DATOS",
  appearanceProfileSection: "APARIENCIA Y PERFIL",
  interactionsSection: "INTERACCIONES Y RESPUESTA",
  defaultsSection: "VALORES PREDETERMINADOS",
  notificationsSection: "NOTIFICACIONES Y WIDGETS",
  aboutSupportSection: "ACERCA DE Y SOPORTE",
  stealthModeTitle: "Modo Privacidad (Ocultar Saldos)",
  stealthModeDescription:
    "Ocultar saldos de cuenta y cifras financieras en toda la app",
  generalSection: "GENERAL",
  profileSection: "PERFIL",
  nicknameTitle: "Apodo (Nickname)",
  nicknameDescription: "Nombre personalizado mostrado en tu panel",
  nicknameNotSet: "No configurado",
  editNicknameTitle: "Editar apodo",
  editNicknamePrompt:
    "Introduce el nombre con el que te gustaría que te llamemos en el panel.",
  nicknameSave: "Guardar",
  nicknameCancel: "Cancelar",
  nicknameDismissAccessibility: "Cerrar diálogo de apodo",
  nicknameSaveError: "No se pudo guardar tu apodo. Inténtalo de nuevo.",
  preferenceSaveError: "No se pudo guardar ese ajuste. Inténtalo de nuevo.",
  localizationSection: "LOCALIZACIÓN",
  themeTitle: "Tema",
  defaultAccountExpenseLabel: "Cuenta predeterminada (Gastos)",
  defaultAccountIncomeLabel: "Cuenta predeterminada (Ingresos)",
  defaultAccountGroupsViewLabel: "Vista predeterminada de grupos de cuentas",
  defaultAccountGroupsViewDescription:
    "Elige si los grupos de cuentas inician expandidos o colapsados",
  accountsGroupViewExpanded: "Expandido",
  accountsGroupViewCollapsed: "Colapsado",
  resetDataAccessibility:
    "Restablecer todos los datos de la app. Toca para continuar.",
  languageSection: "IDIOMA",
  languageTitle: "Idioma",
  languageSystemValue: "Predeterminado del sistema · %{language}",
  languageAccessibility: "Idioma actual: %{language}. Toca para cambiarlo.",
  currencySection: "MONEDA Y NÚMEROS",
  currencySetup: "Configuración de moneda",
  currencySetupDescription: "Moneda, signos, decimales y colores de importes",
  currencySetupAccessibility: "Configurar la moneda y el formato numérico",
  remindersTitle: "Recordatorios",
  remindersDescription: "Registro diario y alertas de facturas por vencer",
  remindersAccessibility: "Configurar recordatorios",
  remindersSyncFailedTitle: "No se pudieron actualizar algunos recordatorios",
  remindersSyncFailedSubtitle:
    "Tus preferencias se guardaron localmente, pero no se pudieron programar todas las notificaciones del dispositivo. Toca Reintentar.",
  remindersLoadFailedTitle: "No se pudieron cargar los recordatorios",
  remindersLoadFailedSubtitle:
    "No se pudieron leer tus preferencias de recordatorios desde el almacenamiento local. Toca Reintentar.",
  remindersSaveFailedTitle: "No se pudo guardar la preferencia",
  remindersSaveFailedSubtitle:
    "Se mantuvo tu configuración anterior porque no se pudo actualizar el almacenamiento local. Inténtalo de nuevo.",
  widgetsTitle: "Widgets de Pantalla de Inicio",
  widgetsDescription:
    "Agrega acciones rápidas y resúmenes de dinero a tu pantalla de inicio",
  widgetsAccessibility: "Abrir galería de widgets",
  guideHelperTitle: "Asistente de guía",
  guideHelperDescription:
    "Muestra un botón Guía arrastrable en las pantallas para repetir los recorridos",
  quickSearchTitle: "Búsqueda Rápida",
  quickSearchDescription:
    "Mostrar botón de búsqueda en cabecera y navegación para ir rápido a funciones",
  kaiKnowledgeTitle: "Administrar Conocimiento de Kai",
  kaiKnowledgeDescription:
    "Enseña a Kai palabras clave para acciones, categorías y cuentas",
  kaiChatModeTitle: "Modo de Chat con Kai",
  kaiChatModeSubtitle: "Revisar primero o autoguardar",
  gesturesTitle: "Gestos",
  gesturesAccessibility: "Gestos: %{action}. Toca para configurar.",
  gesturesSubtitle: "Atajos de agitación y acciones rápidas",
  shakeGestureTitle: "Agitar el Dispositivo",
  shakeGestureDescription:
    "Agita rápidamente tu teléfono desde cualquier pantalla para abrir tu acción rápida seleccionada.",
  shakeActionChatWithKai: "Chatear con Kai",
  shakeActionChatWithKaiDescription:
    "Abre el asistente de IA para registrar transacciones con lenguaje natural",
  shakeActionManualEntry: "Entrada Manual",
  shakeActionManualEntryDescription:
    "Abre directamente el formulario estándar de transacciones",
  shakeActionDisabled: "Desactivado",
  shakeActionDisabledDescription:
    "No activar ninguna acción cuando se agite el dispositivo",
  testShakeGesture: "Probar Acción Seleccionada",
  testShakeGestureDev: "Simular Gesto de Agitación (Dev)",
  testShakeGestureDevDescription:
    "Activa la acción de agitación configurada para probar sin agitar físicamente",
  shakeDisabledAlert:
    "El gesto de agitación está actualmente desactivado. Selecciona Chatear con Kai o Entrada Manual para probar.",
  defaultAccountsSection: "CUENTAS PREDETERMINADAS",
  expense: "Gastos",
  income: "Ingresos",
  defaultAccountNone: "Ninguna (Primera disponible)",
  defaultAccountPickerNone: "Ninguna (Primera cuenta disponible)",
  defaultExpenseAccessibility:
    "Cuenta de gastos predeterminada: %{account}. Toca para cambiarla.",
  defaultIncomeAccessibility:
    "Cuenta de ingresos predeterminada: %{account}. Toca para cambiarla.",
  defaultExpenseTitle: "Cuenta de gastos predeterminada",
  defaultIncomeTitle: "Cuenta de ingresos predeterminada",
  availablePocket: "Disponible",
  backupSection: "COPIA DE SEGURIDAD Y SINCRONIZACIÓN",
  localBackupAccessibility: "Administrar copias de seguridad locales",
  localBackupDescription:
    "Crear, exportar o restaurar una copia en el dispositivo",
  googleDriveAccessibility: "Administrar copias de seguridad de Google Drive",
  googleDrive: "Google Drive",
  googleDriveDescription: "Conectar, crear o restaurar una copia en la nube",
  backupPaused: "Copia de seguridad en pausa",
  backupPausedDescription:
    "Los registros de ejemplo son temporales y no se suben a Google Drive. Inicia un espacio de trabajo personal para activar la copia de seguridad.",
  appearanceSection: "TEMAS Y COLORES PREDEFINIDOS",
  themeAccessibility: "Tema actual: %{theme}. Toca para cambiarlo.",
  followingAppearance: "Siguiendo la apariencia del dispositivo",
  paletteSaved: "Tema %{mode}",
  light: "claro",
  dark: "oscuro",
  sourceManagementSection: "ADMINISTRACIÓN DE RECURSOS",
  hexColors: "Colores hexadecimales",
  hexColorsAccessibility:
    "Administrar colores hexadecimales. Hay %{count} colores disponibles.",
  securitySection: "SEGURIDAD Y PRIVACIDAD",
  securityMenuTitle: "Contraseña y huella digital",
  securityMenuSubtitleConfigured: "Protegida · Contraseña activa",
  securityMenuSubtitleNotConfigured: "No configurada · Toca para configurar",
  securityMenuAccessibility:
    "Abrir ajustes de seguridad. Configurar contraseña y desbloqueo biométrico.",
  usageAnalytics: "Compartir análisis de uso anónimos",
  usageAnalyticsDescription:
    "Comparte patrones de uso de funciones para ayudar a mejorar Kaizen. Nunca recopila montos, notas ni saldos.",
  crashReports: "Informes de fallos y diagnóstico",
  crashReportsDescription:
    "Informa automáticamente de bloqueos y problemas de velocidad para ayudarnos a corregir errores rápidamente.",
  privacyDataGuarantee:
    "100% Offline-First: Las cifras financieras, números de cuenta, transacciones y notas permanecen privados en tu dispositivo y nunca se transmiten.",
  dangerZone: "ZONA DE PELIGRO",
  resetData: "Restablecer datos",
  resetDataDescription:
    "Borra permanentemente todos los datos locales y comienza de nuevo.",
  aboutSection: "ACERCA DE",
  versionHistory: "Historial de versiones",
  versionHistoryDescription: "Consulta qué cambió en cada versión de la app",
  versionHistoryAccessibility: "Abrir el historial de versiones",
  developerMessage: "Mensaje y meta del desarrollador",
  developerMessageSubtitle:
    "Una carta de John Paul Arellano sobre nuestra misión y educación financiera",
  developerMessageAccessibility: "Leer mensaje y meta del desarrollador",
  supportDevelopment: "Apoyar el Desarrollo",
  supportDevelopmentSubtitle:
    "Valora Kaizen en Google Play, comparte con amigos o envía comentarios",
  supportDevelopmentAccessibility: "Abrir opciones de apoyo al desarrollo",
  privacy: "Privacidad",
  privacySubtitle: "Lee nuestra política de privacidad en línea",
  privacyAccessibility: "Abrir el sitio web de la política de privacidad",
  privacyOpenError:
    "No se pudo abrir el sitio web de la política de privacidad.",
  adPrivacyChoices: "Opciones de privacidad de anuncios",
  adPrivacyChoicesDescription:
    "Revisa o cambia cómo los anuncios usan datos en este dispositivo.",
  adPrivacyChoicesAccessibility: "Abrir opciones de privacidad de anuncios",
  terms: "Términos",
  termsSubtitle: "Lee los términos de uso de Kaizen Finance",
  termsAccessibility: "Abrir el sitio web de los términos",
  termsOpenError: "No se pudo abrir el sitio web de los términos.",
  appVersion: "Versión de la app",
  buildReleased: "Lanzamiento",
  buildDevelopment: "Desarrollo",
  tierPro: "Pro",
  tierFree: "Gratis",
  developerModeEnabledTitle: "Modo desarrollador activado",
  developerModeEnabledMessage: "SQLite Monitor ya está en el menú.",
  developerSection: "DESARROLLADOR",
  developerMode: "Modo desarrollador",
  developerModeDescription: "Mostrar SQLite Monitor en el menú de navegación",
  sqliteMonitor: "SQLite Monitor",
  sqliteMonitorDescription:
    "Explorar tablas y ejecutar SQL en este dispositivo",
  sqliteMonitorUnavailableTitle: "Monitor de SQLite no disponible",
  sqliteMonitorUnavailableMessage:
    "Esta herramienta de desarrollo solo está disponible cuando el modo desarrollador está activado.",
  sqliteMonitorReturnHome: "Ir al Panel",
  moreToolsSection: "MÁS HERRAMIENTAS",
  moreToolsDescription:
    "Mostrar pantallas extra en el menú cuando las necesites",
  navCalendar: "Calendario",
  navCreditCards: "Tarjetas de crédito",
  navCategories: "Categorías",
  navBudgets: "Presupuestos",
  navGoals: "Metas",
  navReports: "Informes",
  navNotes: "Notas",
  navSubscriptions: "Suscripciones",
} satisfies TranslationCatalogShape<TranslationCatalog["settings"]>;

export const settingsWalkthrough = {
  introTitle: "¡Te damos la bienvenida a Ajustes!",
  introSubtitle: "Personaliza tu experiencia Kaizen",
  introMessage:
    "Configura monedas, temas, recordatorios, seguridad y cuentas predeterminadas. ¿Te gustaría hacer un recorrido rápido?",
  stepLanguageTitle: "Preferencia de idioma",
  stepLanguageDesc:
    "Cambia entre inglés, español y filipino, o usa automáticamente el idioma predeterminado del sistema.",
  stepCurrencyTitle: "Configuración de moneda",
  stepCurrencyDesc:
    "Configura tu moneda principal de informes, monedas secundarias y tipos de cambio personalizados.",
  stepNicknameTitle: "Apodo de usuario",
  stepNicknameDesc:
    "Personaliza el saludo de tu panel con un nombre o apodo personalizado.",
  stepThemeTitle: "Tema y paleta",
  stepThemeDesc:
    "Elige entre temas modernos claros, oscuros y OLED vibrantes, o sigue el aspecto del sistema.",
  stepRemindersTitle: "Recordatorios y notificaciones",
  stepRemindersDesc:
    "Configura alarmas diarias de gastos y avisos de facturas para no olvidar ningún pago.",
  stepWidgetsTitle: "Widgets de pantalla de inicio",
  stepWidgetsDesc:
    "Fija accesos rápidos a transacciones y resúmenes financieros directamente en tu pantalla de inicio.",
  stepGuideHelperTitle: "Asistente de guía",
  stepGuideHelperDesc:
    "Muestra u oculta el botón flotante del tour en pantallas y formularios para reiniciar los recorridos guiados en cualquier momento.",
  stepKaiKnowledgeTitle: "Administrar conocimiento de Kai",
  stepKaiKnowledgeDesc:
    "Enséñale a Kai palabras clave para tus cuentas y categorías para que el registro por chat sea aún más inteligente.",
  stepGesturesTitle: "Gestos",
  stepGesturesDesc:
    "Configura gestos físicos como agitar tu teléfono para abrir rápidamente el chat con Kai o la entrada manual desde cualquier pantalla.",
  stepDefaultExpenseTitle: "Cuenta de gastos predeterminada",
  stepDefaultExpenseDesc:
    "Establece la cuenta y bolsillo preseleccionados automáticamente al registrar nuevos gastos.",
  stepDefaultIncomeTitle: "Cuenta de ingresos predeterminada",
  stepDefaultIncomeDesc:
    "Elige la cuenta de destino predeterminada para nuevos ingresos o nóminas.",
  stepHexColorsTitle: "Paleta de colores hexadecimales",
  stepHexColorsDesc:
    "Administra y crea colores hexadecimales para personalizar categorías, cuentas y etiquetas.",
  stepResetDataTitle: "Restablecer todos los datos",
  stepResetDataDesc:
    "Borra permanentemente todas las transacciones, cuentas y configuraciones para reiniciar.",
  stepLocalBackupTitle: "Copia de seguridad local",
  stepLocalBackupDesc:
    "Exporta e importa copias de seguridad encriptadas directamente en el almacenamiento de tu dispositivo.",
  stepGoogleDriveTitle: "Copia en Google Drive",
  stepGoogleDriveDesc:
    "Sincroniza tus datos de forma segura en Google Drive para copias automáticas en la nube.",
  stepSecurityTitle: "Contraseña y huella dactilar",
  stepSecurityDesc:
    "Protege tus registros financieros con desbloqueo por huella biométrica o PIN seguro.",
  stepProTitle: "Finance Pro - De por vida",
  stepProDesc:
    "Desbloquea cuentas ilimitadas, copia en la nube, adjuntos, recibos y rollover de presupuestos.",
  stepRestorePurchasesTitle: "Restaurar compras",
  stepRestorePurchasesDesc:
    "Restaura tu licencia Pro activa si reinstalas la app o cambias de dispositivo.",
  stepVersionHistoryTitle: "Historial de versiones",
  stepVersionHistoryDesc:
    "Consulta qué cambió en cada versión de la app, incluidas nuevas funciones, correcciones y mejoras.",
  stepDataImportTitle: "Importar datos",
  stepDataImportDesc:
    "Importa transacciones y archivos financieros externos a tu registro local.",
  stepQuickSearchTitle: "Búsqueda rápida",
  stepQuickSearchDesc:
    "Activa el acceso directo de búsqueda global para encontrar cuentas, categorías y registros rápidamente.",
  stepHapticsTitle: "Respuesta háptica",
  stepHapticsDesc:
    "Configura la vibración táctil al pulsar botones y registrar entradas en el teclado.",
  stepSoundTitle: "Efectos de sonido",
  stepSoundDesc:
    "Activa efectos de sonido agradables al registrar transacciones y completar acciones.",
  stepKaiChatModeTitle: "Modo de chat con Kai",
  stepKaiChatModeDesc:
    "Elige entre Modo Automático para registrar al instante o Modo Revisión para inspeccionar antes de guardar.",
  stepDeveloperMessageTitle: "Mensaje del desarrollador y meta",
  stepDeveloperMessageDesc:
    "Lee la historia personal, la visión y el propósito central detrás de Kaizen Finance.",
  stepSupportDevelopmentTitle: "Apoyar el desarrollo",
  stepSupportDevelopmentDesc:
    "Apoya el desarrollo continuo y las futuras actualizaciones de Kaizen Finance.",
  stepPrivacyTitle: "Política de privacidad",
  stepPrivacyDesc:
    "Revisa nuestro compromiso de privacidad y mantenimiento de tus datos exclusivamente en tu dispositivo.",
  stepTermsTitle: "Términos de servicio",
  stepTermsDesc:
    "Consulta los términos y condiciones que rigen el uso y los servicios de la aplicación.",
  stepAppVersionTitle: "Versión de la app",
  stepAppVersionDesc:
    "Comprueba el número de compilación instalado, la etiqueta de versión y los detalles del entorno.",
} satisfies TranslationCatalogShape<TranslationCatalog["settingsWalkthrough"]>;

export const themePicker = {
  closeAccessibility: "Cerrar selector de tema",
  title: "Elegir apariencia",
  subtitle:
    "Previsualiza toda la paleta de la aplicación antes de salir de esta pantalla.",
  followDevice: "Seguir la apariencia del dispositivo",
  followDeviceDescription: "Paper en modo claro e Ink en modo oscuro.",
  palettes: "PALETAS",
  choices: "%{count} opciones",
  tabPresets: "Paletas",
  tabCustomStudio: "Estudio Personalizado",
  customBannerTitle: "Estudio de Tema Personalizado",
  customBannerSubtitle:
    "Diseña tu propia combinación de colores y tinte de superficie.",
  customBannerActive: "Tu tema de color personalizado está activo.",
  customizeAction: "Personalizar",
  filterAll: "Todos",
  livePreview: "VISTA PREVIA EN VIVO",
  activeBadge: "Activo",
  baseModeLabel: "Modo Base",
  modeLight: "Claro",
  modeDark: "Oscuro",
  modeOled: "Negro OLED",
  presetCardAccessibility: "%{name}, tema %{mode}",
  surfaceTintLabel: "Tinte de Superficie y Tarjetas",
  surfaceTintHint: "Integra tu color principal en los fondos y tarjetas.",
  tintNeutral: "Neutro",
  tintSubtle: "Sutil",
  tintRich: "Intenso",
  primaryColorLabel: "Color Principal",
  primaryColorHint: "Botones, pestañas activas y resaltados principales.",
  primaryUsedFor:
    "Aplicado a: Botones de acción (Guardar/Agregar), pestañas activas, botón flotante (+), chips seleccionados y barras de progreso.",
  accentColorLabel: "Color de Acento",
  accentColorHint: "Resaltados secundarios, insignias y gráficos.",
  accentUsedFor:
    "Aplicado a: Destacados del asistente Kai AI, métricas secundarias en informes (tasa de ahorro) y alertas de notificación.",
  applyCustomTheme: "Aplicar Tema Personalizado",
  applyingTheme: "Aplicando tema...",
  unlockCustomThemePro: "Desbloquear Pro para Aplicar Tema",
  customShadeLabel: "Ajustar brillo y tonalidad",
} satisfies TranslationCatalogShape<TranslationCatalog["themePicker"]>;

export const resetData = {
  dismissAccessibility: "Cerrar confirmación de restablecimiento de datos",
  title: "¿Restablecer todos los datos?",
  message:
    "Esto elimina permanentemente de este dispositivo tus cuentas, transacciones, presupuestos, objetivos, notas, configuraciones, archivos adjuntos y copias locales administradas por la aplicación.",
  externalNote:
    "Los archivos ya guardados en Google Drive no se eliminan. Este dispositivo se desconecta de Google Drive y borra la configuración de Quick Sync.",
  confirmationInstruction: "Escribe RESET para confirmar",
  confirmationAccessibility:
    "Escribe RESET para confirmar el restablecimiento de todos los datos",
  deleteAll: "Eliminar todos los datos",
  resetFailed: "No se pudieron restablecer los datos de la app. Inténtalo de nuevo.",
} satisfies TranslationCatalogShape<TranslationCatalog["resetData"]>;
