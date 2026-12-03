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
} satisfies TranslationCatalogShape<TranslationCatalog["onboarding"]>;
