import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const dashboard = {
  greetingMorning: "Buenos días, %{name}",
  greetingAfternoon: "Buenas tardes, %{name}",
  greetingEvening: "Buenas noches, %{name}",
  greetingNight: "Buenas noches, %{name}",
  greetingMorningGeneric: "Buenos días",
  greetingAfternoonGeneric: "Buenas tardes",
  greetingEveningGeneric: "Buenas noches",
  greetingNightGeneric: "Buenas noches",
  quoteShuffle: "Nueva frase",
  dailyInspiration: "Inspiración Diaria",
  displayModeAccessibility: "Elegir estilo del panel",
  displayModeTitle: "Vista del panel",
  displayModeSimple: "Simple",
  displayModeSimpleDescription:
    "Etiquetas amigables como “Dinero que tienes” y “Gastado este mes.” Los importes siguen siendo patrimonio neto y gasto mensual.",
  displayModeDetailed: "Detallada",
  displayModeDetailedDescription:
    "Etiquetas financieras estándar con patrimonio neto, activos totales y pasivos.",
  moneyYouHave: "Dinero que tienes",
  spentThisMonth: "Gastado este mes",
  firstExpenseHint: "Toca + para registrar tu primer gasto.",
  dismissHint: "Cerrar",
  promptQuickPresetsTitle: "¿Reutilizar gastos habituales?",
  promptQuickPresetsMessage:
    "Activa el nombre y los ajustes rápidos para rellenar el formulario más rápido.",
  promptQuickPresetsAction: "Activar",
  promptTransfersTitle: "¿Mover dinero entre cuentas?",
  promptTransfersMessage:
    "Puedes registrar transferencias entre cuentas desde el formulario.",
  promptCreditCardsTitle: "¿Usas tarjeta de crédito?",
  promptCreditCardsMessage:
    "Activa tarjetas y plazos para compras con tarjeta.",
  promptCreditCardsAction: "Activar",
  promptDismiss: "Ahora no",
  walkthroughIntroBadge: "¿Primera vez aquí?",
  walkthroughIntroTitle: "¡Te damos la bienvenida a tu Panel!",
  walkthroughIntroSubtitle: "Tu centro de control financiero",
  walkthroughIntroMessage:
    "Aquí puedes ver tu patrimonio neto total, monitorear gastos mensuales y gestionar transacciones. También puedes tocar el botón de destellos (✨) en la parte superior en cualquier momento para un recorrido guiado.",
  walkthroughIntroStart: "Iniciar recorrido",
  walkthroughIntroSkip: "Explorar por mi cuenta",
  walkthroughChip: "Guía",
  walkthroughSkip: "Omitir",
  walkthroughNext: "Siguiente",
  walkthroughBack: "Atrás",
  walkthroughStartTx: "Toca + para empezar",
  walkthroughStepCount: "Paso %{current} de %{total}",
  stepGreetingTitle: "Saludo e Inspiración Diaria",
  stepGreetingDesc:
    "Comienza tu día con un saludo personalizado y consejos financieros. Toca el icono de aleatorio para ver una nueva frase.",
  stepNetWorthTitle: "Patrimonio neto",
  stepNetWorthDesc:
    "Esta tarjeta te muestra un resumen financiero completo: calcula tu patrimonio neto total (activos menos pasivos) y el historial de balance.",
  stepCollapseTitle: "Plegar gráfico",
  stepCollapseDesc:
    "Toca este icono para plegar o desplegar el gráfico de patrimonio neto y ahorrar espacio.",
  stepSettingsTitle: "Configuración de vista",
  stepSettingsDesc:
    "Personaliza el estilo de tu panel. Toca Siguiente para ver cómo cambiar entre las vistas Simple y Detallada.",
  stepSettingsModalTitle: "Opciones de visualización",
  stepSettingsModalDesc:
    "En el modo Simple, verás etiquetas claras sobre dinero y gasto. En el modo Detallado, activos y pasivos completos. ¡Cambia cuando quieras!",
  stepQuickActionsTitle: "Acciones Rápidas",
  stepQuickActionsDesc:
    "Registra un gasto, ingreso, transferencia entre cuentas o consulta con Kai en un solo toque.",
  stepCashflowTitle: "Flujo Mensual",
  stepCashflowDesc:
    "Monitorea tus ingresos frente a gastos del mes y revisa tu porcentaje de ahorro de un vistazo.",
  stepAccountsTitle: "Resumen de Cuentas",
  stepAccountsDesc:
    "Revisa tus cuentas activas y saldos en tiempo real. Toca Ver todas para gestionar tus cuentas.",
  stepTopCategoriesTitle: "Categorías Principales de Gasto",
  stepTopCategoriesDesc:
    "Observa en qué gastas tu dinero con barras de progreso por categoría. Toca cualquier categoría para ver sus transacciones.",
  stepRecentTxTitle: "Transacciones recientes",
  stepRecentTxDesc:
    "Tus gastos, ingresos y transferencias más recientes aparecen aquí. Toca cualquiera para ver detalles o editar.",
  stepFabTitle: "Registra tu primera transacción",
  stepFabDesc:
    "¡Toca el botón (+) aquí para añadir tu primera transacción y empezar a controlar tu dinero!",
  congratulationsTitle: "🎉 ¡Felicitaciones!",
  congratulationsSubtitle: "¡Primera transacción registrada!",
  congratulationsMessage:
    "Has dado el primer paso para dominar tus finanzas. Cada registro te acerca más a tus objetivos.",
  congratulationsButton: "Explorar panel",
  deleteTransactionTitle: "¿Eliminar transacción?",
  deleteTransactionMessage:
    "Este registro se moverá a la Papelera. Puedes restaurarlo más tarde.",
  deleteTransactionError: "Error al eliminar la transacción. Por favor, inténtalo de nuevo.",
  customizeHome: "Personalizar Inicio",
  customizeModalTitle: "Personalizar Pantalla de Inicio",
  customizeModalSubtitle:
    "Elige qué tarjetas aparecen en tu panel y ordénalas a tu gusto.",
  quickPresetsLabel: "Diseños Rápidos en 1 Toque",
  sectionsOrderLabel: "Tarjetas y Orden del Panel",
  resetLayout: "Restablecer",
  presetCashflowFocus: "Enfoque en Flujo de Caja",
  presetCashflowFocusDesc:
    "Prioriza ingresos mensuales, gastos y categorías principales.",
  presetWealthOverview: "Patrimonio y Saldos",
  presetWealthOverviewDesc:
    "Destaca patrimonio neto, saldos de cuentas y flujo de caja.",
  presetCompleteView: "Vista Completa",
  presetCompleteViewDesc:
    "Muestra las 6 tarjetas financieras en tu pantalla de inicio.",
  presetMinimalist: "Minimalista",
  presetMinimalistDesc:
    "Saludo compacto, flujo de caja mensual y transacciones recientes.",
  widgetGreetingTitle: "Saludo y Fecha",
  alwaysActive: "Siempre activo",
  widgetGreetingDesc:
    "Encabezado de bienvenida y frase de inspiración diaria opcional.",
  widgetNetWorthTitle: "Patrimonio Neto y Saldo",
  widgetNetWorthDesc: "Gráfico de tendencia de saldo, activos y pasivos.",
  widgetCashflowTitle: "Flujo de Caja Mensual",
  widgetCashflowDesc:
    "Barra de ingresos vs. gastos de este mes y tasa de ahorro.",
  widgetAccountsTitle: "Franja de Cuentas",
  widgetAccountsDesc:
    "Tarjetas horizontales rápidas con los saldos de tus cuentas activas.",
  widgetTopCategoriesTitle: "Principales Categorías de Gasto",
  widgetTopCategoriesDesc:
    "Adónde fue tu dinero este mes con barras de progreso.",
  widgetRecentTxTitle: "Transacciones Recientes",
  widgetRecentTxDesc:
    "Tus últimos ingresos, gastos y transferencias registrados.",
  showDailyQuoteTitle: "Mostrar Frase de Inspiración Diaria",
  showDailyQuoteDesc:
    "Muestra una cita financiera dentro de la tarjeta de saludo.",
  quoteColorsTitle: "Apariencia de la Frase",
  quoteBgColor: "Color de Fondo",
  quoteTextColor: "Color de Texto",
  themeDefault: "Predeterminado",
  resetToDefault: "Restablecer Colores",
  cashflowCardTitle: "Flujo de Caja Mensual",
  netCashflowLabel: "Flujo Neto",
  cashflowIncome: "Ingresos",
  cashflowExpenses: "Gastos",
  savingsRateBadge: "%{rate}% ahorrado",
  accountsCardTitle: "Cuentas",
  noAccountsYet: "Aún no hay cuentas activas.",
  topCategoriesCardTitle: "Mayores Gastos de Este Mes",
  noSpendingThisMonth: "Aún no hay gastos registrados este mes.",
  viewAll: "Ver todo",
  stepCustomizeHomeTitle: "Personalizar Pantalla de Inicio",
  stepCustomizeHomeDesc:
    "Toca aquí en cualquier momento para mostrar, ocultar o reordenar las tarjetas del panel y cambiar entre diseños rápidos.",
  customizeHelpTitle: "Acerca de Personalizar Inicio",
  customizeHelpMessage:
    "Personaliza tu panel según cómo administras tu dinero:\n\n• Diseños Rápidos en 1 Toque: Cambia rápidamente entre Enfoque en Flujo de Caja, Patrimonio y Saldos, Vista Completa o Minimalista.\n• Mostrar u Ocultar Tarjetas: Activa o desactiva cada tarjeta con el interruptor.\n• Reordenar Tarjetas: Toca Reordenar para arrastrar y soltar o usar las flechas.",
  reorderCards: "Reordenar",
  reorderCardsTitle: "Reordenar Tarjetas del Panel",
  widgetQuickActionsTitle: "Acciones rápidas",
  quickActionExpense: "Gasto",
  quickActionIncome: "Ingreso",
  quickActionTransfer: "Transferir",
  quickActionAi: "Preguntar a Kai",
  recentTransactionsTitle: "Transacciones recientes",
  viewAllTransactionsAccessibility: "Ver todas las transacciones",
  noRecentTransactions: "Aún no hay transacciones registradas.",
  noRecentTransactionsHint:
    "Usa el botón + para registrar tu primera transacción.",
  transferToAccount: "Transferencia a %{account}",
  transactionFallback: "Transacción",
  viewTransactionAccessibility: "Ver transacción, %{title}",
  netWorth: "Patrimonio neto",
  assets: "Activos",
  liabilities: "Pasivos",
  allYears: "Todos los años",
  hidden: "Oculto",
  noPriorMonth: "Sin mes anterior",
  hideNetWorthChart: "Ocultar gráfico de patrimonio neto",
  showNetWorthChart: "Mostrar gráfico de patrimonio neto",
  showPeriodHistory: "Mostrar historial de patrimonio neto de %{period}",
  selectPoint: "Seleccionar %{label}",
  netWorthChartAccessibility:
    "Gráfico de historial de patrimonio neto que muestra patrimonio neto, activos y pasivos",
  netWorthChartHint: "Abre la vista de inspección en pantalla completa",
  inspectNetWorthChart: "Inspeccionar gráfico de patrimonio neto",
  colorWhite: "Blanco",
  colorDarkSlate: "Pizarra oscura",
  addCustomColor: "Agregar color personalizado",
  recordNewTransaction: "Registrar nueva transacción",
} satisfies TranslationCatalogShape<TranslationCatalog["dashboard"]>;

export const customizeDashboardWalkthrough = {
  stepPreviewTitle: "Vista previa del panel",
  stepPreviewDesc:
    "Mira los cambios en vivo mientras ajustas y reordenas tus tarjetas.",
  stepCardsTitle: "Tarjetas y widgets",
  stepCardsDesc:
    "Activa, desactiva y arrastra para cambiar el orden de las tarjetas en tu pantalla de inicio.",
  stepDoneTitle: "Listo",
  stepDoneDesc:
    "Guarda tus preferencias de diseño y regresa a tu panel personalizado.",
} satisfies TranslationCatalogShape<TranslationCatalog["customizeDashboardWalkthrough"]>;

export const netWorthInspect = {
  title: "Historial de patrimonio neto",
  growthTitle: "Crecimiento del patrimonio neto",
  tapToInspect: "Toca el gráfico para inspeccionar",
  inspectHint: "Toca o desliza por los meses para ver los detalles",
  latestRecord: "Registro más reciente",
  vsPrevious: "vs mes anterior",
  noPriorData: "Registro inicial",
  netWorth: "Patrimonio neto",
  assets: "Activos totales",
  liabilities: "Pasivos totales",
  noData: "No hay datos históricos disponibles",
} satisfies TranslationCatalogShape<TranslationCatalog["netWorthInspect"]>;
