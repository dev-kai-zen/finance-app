import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const onboarding = {
  welcomeTitle: "Bienvenido a Kaizen Finance",
  welcomeDescription:
    "Un lugar tranquilo para registrar entradas, salidas y lo que te queda.",
  welcomePoint1: "Registra gastos e ingresos con unos toques",
  welcomePoint2: "Mira cuánto tienes y cuánto gastaste este mes",
  welcomePoint3:
    "Tus datos están en este dispositivo y funcionan sin conexión",
  getStarted: "Empezar",
  restoreBackup: "Restaurar una copia de seguridad",
  seeExample: "Ver un espacio de ejemplo",
  setupMyself: "Configurarlo yo mismo",
  allSetupOptions: "Ver todas las opciones de onboarding",
  backToSample: "Volver al ejemplo",
  backToSetupChoices: "Volver a las opciones de setup",
  nicknameTitle: "¿Cómo deberíamos llamarte?",
  nicknameDescription:
    "Personalizaremos tu espacio y tu panel financiero diario.",
  nicknameLabel: "TU APODO",
  nicknamePlaceholder: "p. ej. Alex, Sam, Jordan",
  nicknameHint: "Puedes cambiar tu apodo en cualquier momento en Ajustes.",
  languageTitle: "Elige tu idioma",
  languageDescription: "Puedes cambiarlo cuando quieras en Ajustes.",
  languageTitleAssisted: "¡Mucho gusto, %{name}!",
  languageDescriptionAssisted:
    "¿Qué idioma prefieres para tu espacio de trabajo?",
  currencyTitle: "¿Qué moneda usas?",
  currencyDescription: "La usaremos para tu primera cuenta y los importes.",
  currencyTitleAssisted: "¿Qué moneda usas, %{name}?",
  currencyDescriptionAssisted:
    "La usaremos para mostrar tus saldos, informes y cuentas.",
  currencyHint:
    "¿No encuentras tu moneda? Puedes agregarla más tarde en Ajustes.",
  accountTitle: "Tu primera cuenta",
  accountDescription: "¿Dónde sueles guardar el dinero que gastas?",
  accountTitleAssisted: "Configuremos tu primera cuenta, %{name}",
  accountDescriptionAssisted:
    "¿Dónde sueles guardar el dinero que gastas o ahorras?",
  accountTypeLabel: "TIPO DE CUENTA",
  accountTemplateCash: "Efectivo",
  accountTemplateBank: "Banco",
  accountTemplateEwallet: "Monedero digital",
  accountTemplateSavings: "Ahorros",
  accountNameLabel: "NOMBRE DE LA CUENTA",
  accountNamePlaceholder: "p. ej. Cartera, BDO, GCash",
  openingBalanceLabel: "¿CUÁNTO TIENE AHORA?",
  openingBalanceHint: "Opcional. Puedes cambiarlo más tarde.",
  notificationsTitle: "Mantén el ritmo",
  notificationsTitleAssisted: "¡Mantén la constancia, %{name}!",
  notificationsDescription:
    "Activa el recordatorio diario para tener el control de tus gastos.",
  notificationsDescriptionAssisted:
    "Activa el recordatorio diario para crear el hábito de registrar tus gastos.",
  notificationsPermissionTitle: "Notificaciones push",
  notificationsPermissionDesc:
    "Recibe recordatorios, alertas y novedades importantes.",
  dailyReminderTitle: "Recordatorio diario",
  dailyReminderDesc:
    "Recibe un aviso amable cada noche para registrar tus gastos (8:00 PM).",
  notificationsTip:
    "Puedes ajustar la hora del recordatorio o tus preferencias en cualquier momento en Ajustes.",
  readyTitle: "Ya estás listo",
  readyDescription: "Toca + en Inicio para registrar tu primer gasto.",
  readyTitleAssisted: "¡Todo listo, %{name}!",
  readyDescriptionAssisted:
    "Tu espacio de trabajo está preparado. Demos el primer paso hacia la claridad financiera.",
  readyNickname: "Apodo: %{name}",
  readyCurrency: "Moneda: %{currency}",
  readyAccount: "Cuenta: %{name}",
  readyAccountRecommended:
    "Cuentas: Paquete recomendado (Efectivo, Banco, Ahorros, Billetera)",
  readyAccountManual: "Cuentas: Empezar desde cero (sin cuentas iniciales)",
  readyAccountImport: "Cuentas: Importar cuentas desde CSV",
  readyAccountImported: "Cuentas: %{count} cuentas importadas desde CSV",
  moreItemsBelow: "Más elementos abajo",
  readyDailyReminder: "Recordatorio diario: Activado (8:00 PM)",
  readyTourTipTitle: "Recorridos interactivos cuando los necesites",
  readyTourTipMessage:
    "Cuando quieras una guía rápida en cualquier pantalla o formulario, toca el botón de destellos (✨) en la parte superior.",
  finishSetup: "Ir a Inicio",
  continue: "Continuar",
  currencySearchPlaceholder: "Buscar monedas",
  currencyNoResults: 'No se encontraron monedas para "%{query}"',
  accountSetupChoiceTitle: "¿Cómo te gustaría configurar tus cuentas?",
  accountSetupChoiceTitleAssisted:
    "¿Cómo te gustaría configurar tus cuentas, %{name}?",
  accountSetupChoiceDescription:
    "Elige si deseas crear tu primera cuenta, usar ajustes iniciales recomendados o empezar desde cero.",
  accountSetupChoiceDescriptionAssisted:
    "Elige si deseas crear tu cuenta principal, usar ajustes recomendados o empezar desde cero.",
  accountChoiceSingleTitle: "Crear mi primera cuenta",
  accountChoiceSingleDesc:
    "Configura tu cuenta principal con nombre, tipo y saldo inicial personalizados.",
  accountChoiceRecommendedTitle: "Usar cuentas recomendadas",
  accountChoiceRecommendedDesc:
    "Cuentas listas para usar (Efectivo, Banco, Ahorros, Billetera) y categorías completas.",
  accountChoiceRecommendedBadge: "Recomendado",
  accountChoiceManualTitle: "Empezar desde cero",
  accountChoiceManualDesc:
    "Comienza con un espacio vacío. Añadirás tus cuentas y categorías manualmente.",
  accountChoiceImportTitle: "Importar desde hoja de cálculo",
  accountChoiceImportDesc:
    "Para usuarios que se cambian desde otra app con un CSV de cuentas existente. También puedes importar en cualquier momento más tarde en Ajustes.",
  accountChoiceResumeImportTitle: "Continuar con cuentas importadas",
  accountChoiceResumeImportDesc:
    "Conserva tus %{count} cuenta(s) ya importada(s) y termina la configuración sin volver a importar.",
  accountChoiceResumeImportBadge: "Guardado",
  resumedImportNotice:
    "Tus %{count} cuenta(s) importada(s) (%{currency}) ya están guardadas. Termina la configuración para abrir tu espacio.",
  fullSetupTitle: "Configura tu espacio",
  fullSetupDescription: "Elige cuánta estructura quieres el primer día.",
  manualSetupTitle: "Empezar desde cero",
  manualSetupDescription:
    "Crea tipos de cuenta, cuentas y categorías por tu cuenta.",
  recommendedSetupTitle: "Usar configuración recomendada",
  recommendedSetupDescription:
    "Cuentas y categorías listas para registrar rápido.",
  recommendedBadge: "Recomendado",
  back: "Atrás",
  backToPreviousStep: "Volver al paso anterior",
  backToWelcome: "Volver a las opciones de bienvenida",
  backToPersonalSetupChoices: "Volver a las opciones de configuración personal",
  returnToSampleWorkspace: "Volver al espacio de ejemplo",
  logoAccessibilityLabel: "Logotipo de %{name}",
  clearSearch: "Borrar búsqueda",
  stepProgressLabel: "Paso %{current} de %{total}",
  workspaceErrorTitle: "No se pudo preparar el espacio de trabajo",
  workspacePrepareError: "No se pudo preparar el espacio de trabajo.",
  sampleOnlyBeforePersonalError:
    "Los datos de ejemplo solo se pueden cargar antes de crear un espacio personal.",
  accountNameRequiredError: "Ingresa un nombre para tu primera cuenta.",
  accountNameTooLongError:
    "Usa como máximo 100 caracteres para el nombre de la cuenta.",
  sampleBannerTitle: "Espacio de ejemplo",
  sampleBannerDescription:
    "Datos ficticios: los cambios aquí son temporales.",
  sampleBannerAction: "Iniciar mi configuración",
  sampleBannerActionA11y: "Empezar a configurar mis propias finanzas",
  sampleExitTitle: "Inicia tu espacio personal",
  sampleExitDescription:
    "Elige cómo quieres reemplazar el espacio de ejemplo.",
  welcomeChoicesTitle: "¿Cómo te gustaría empezar?",
  welcomeChoicesDescription:
    "Crea tu propia estructura, usa valores iniciales útiles, explora datos de ejemplo o restaura una copia de seguridad.",
  welcomeRecommendedDesc:
    "Cuentas listas para usar, tipos de pasivos (Loans, Credits) y categorías completas, todo con saldo cero.",
  welcomeManualDesc:
    "Define tus propios tipos de cuenta, cuentas, grupos de categorías y subcategorías con una lista guiada.",
  welcomeSampleTitle: "Explorar un espacio de ejemplo",
  welcomeSampleDesc:
    "Conoce el panel, los bolsillos y cada tipo de transacción con datos ficticios.",
  welcomeRestoreDesc:
    "Recupera tus cuentas e historial de transacciones desde Google Drive.",
  privacyOfflineNote:
    "Tus datos financieros se guardan primero de forma local y funcionan sin conexión.",
  manualConfirmDescription:
    "Empieza solo con los registros de respaldo protegidos y define tú mismo toda tu estructura financiera.",
  manualSampleReplaceWarning:
    "Empezar desde cero reemplaza de forma permanente las cuentas, transacciones y categorías de ejemplo.",
  manualBullet1: "Crea tus propios tipos de cuenta",
  manualBullet2: "Agrega tus cuentas reales y saldos iniciales",
  manualBullet3: "Crea grupos de categorías de ingresos y gastos",
  manualBullet4: "Agrega las subcategorías que se adapten a ti",
  manualHelperText:
    'Una lista en el panel te guiará en estos pasos. Los respaldos protegidos de "Others" permanecerán disponibles para cuidar tus datos.',
  manualConfirmCta: "Crear espacio vacío",
  recommendedConfirmDescription:
    "Prepararemos cuentas listas para usar y categorías completas para ti.",
  recommendedSampleReplaceWarning:
    "Al terminar la configuración, se reemplazarán todos los registros de ejemplo por cuentas listas para usar y la estructura recomendada.",
  recommendedBullet1:
    "Wallet, banco de nómina (con bolsillos de Bills y Savings) y GCash",
  recommendedBullet2: "Pasivos agrupados con un préstamo de ejemplo (BDO)",
  recommendedBullet3:
    "Grupos completos de categorías de ingresos y gastos con subcategorías",
  recommendedBullet4:
    "Todas las cuentas empiezan en cero; agrega tus saldos iniciales cuando quieras",
  recommendedConfirmCta: "Crear mi espacio",
  samplePreviewDescription:
    "Prueba cada función importante con un historial financiero ficticio y coherente.",
  samplePreviewWhatsIncluded: "Qué incluye",
  samplePreviewDatesNote:
    "Las fechas se adaptan al mes actual y al anterior para que el panel sea útil sin importar cuándo instales la app.",
  samplePreviewBullet1:
    "8 cuentas: activos, dos pasivos adicionales, tarjeta de crédito y una cuenta archivada",
  samplePreviewBullet2: "Bolsillos de ahorro para fondo de emergencia y viajes",
  samplePreviewBullet3:
    "Ingresos, gastos, transferencias entre cuentas, entre bolsillos y pago de tarjeta",
  samplePreviewBullet4:
    "31 registros de transacciones, incluido un elemento en la papelera",
  samplePreviewPrivacyNote:
    "Los registros de ejemplo se guardan localmente, están bien identificados y se reemplazan al iniciar tu espacio personal. La copia en la nube se pausa en modo ejemplo.",
  samplePreviewCta: "Abrir espacio de ejemplo",
  restoreTitle: "Restaura tus datos",
  restoreDescription:
    "Conecta Google Drive y restaura una copia cifrada de Kaizen Finance.",
  restoreFootnote:
    "Tras completar la restauración, la app se volverá a abrir con tus cuentas e historial restaurados.",
  checklistTitle: "Termina de configurar tu espacio",
  checklistDescription:
    "Elegiste empezar desde cero. Completa estos pasos a tu ritmo antes de registrar transacciones.",
  checklistStepAccountTypeTitle: "Crea un tipo de cuenta",
  checklistStepAccountTypeDesc: "Define cómo se agrupará tu primera cuenta.",
  checklistStepAccountTypeAction: "Administrar tipos de cuenta",
  checklistStepAccountTitle: "Crea tu primera cuenta",
  checklistStepAccountDesc: "Agrega su nombre, saldo actual y tipo de cuenta.",
  checklistStepAccountAction: "Agregar una cuenta",
  checklistStepCategoryTitle: "Crea grupos de categorías",
  checklistStepCategoryDesc:
    "Agrega los grupos de ingresos y gastos que quieras seguir.",
  checklistStepCategoryAction: "Agregar grupo de categorías",
  checklistStepSubcategoryTitle: "Agrega una subcategoría",
  checklistStepSubcategoryDesc:
    "Divide un grupo de categorías en detalles más útiles.",
  checklistStepSubcategoryAction: "Abrir categorías",
} satisfies TranslationCatalogShape<TranslationCatalog["onboarding"]>;
