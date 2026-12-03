import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const budgets = {
  loading: "Cargando presupuestos...",
  errorTitle: "Error",
  emptyTitle: "Sin Presupuestos Configurados",
  emptyDescription:
    "Controla tus gastos con límites diarios, semanales o mensuales por categoría con rollover inteligente.",
  emptyAction: "+ Configurar Tu Primer Presupuesto por Categoría",
  noFilterResults: "No hay presupuestos de tipo %{filter} configurados.",
  summary: {
    totalActiveBudget: "Presupuesto Activo Total",
    activeCount: "%{count} categorías activas presupuestadas",
    overBudgetBadge: "%{count} Excedido de Presupuesto",
    nearLimitBadge: "%{count} Cerca del Límite",
  },
  metrics: {
    spent: "Gastado",
    budget: "Presupuesto",
    budgeted: "Presupuestado",
    remaining: "Restante",
    overBy: "Excedido por",
  },
  frequencies: {
    all: "Todos",
    daily: "Diario",
    weekly: "Semanal",
    biweekly: "Quincenal (14 días)",
    semi_monthly: "Quincenal (1–15 y 16–Fin)",
    monthly: "Mensual",
    quarterly: "Trimestral",
    custom_monthly: "Personalizado (12 Meses)",
    yearly: "Anual",
  },
  frequencyDescriptions: {
    daily: "Se reinicia todos los días a medianoche",
    weekly: "Se reinicia de lunes a domingo",
    biweekly: "Se reinicia cada 14 días (cada 2 semanas)",
    semi_monthly: "Se reinicia dos veces al mes: 1–15 y 16–Fin de Mes",
    monthly: "Se reinicia el día 1 de cada mes",
    quarterly: "Se reinicia cada 3 meses (T1–T4)",
    custom_monthly: "Límite de presupuesto personalizado por mes calendario (Ene–Dic)",
    yearly: "Se reinicia el 1 de enero de cada año",
  },
  card: {
    viewTransactions: "Ver transacciones",
    budgetExceededBy: "Presupuesto excedido por %{amount}%{percentage}",
    rolloverSurplus: "+%{amount} transferido del período anterior",
    rolloverDeficit: "%{amount} déficit acumulado",
    accessibilityCard: "Presupuesto de %{category}",
    accessibilityToggle: "Alternar presupuesto de %{category}",
  },
  form: {
    newTitle: "Nuevo Presupuesto por Categoría",
    editTitle: "Editar Presupuesto por Categoría",
    save: "Guardar presupuesto",
    remove: "Eliminar presupuesto",
    tour: "Recorrido por el formulario de presupuesto",
    categoryLabel: "CATEGORÍA",
    categoryPlaceholder: "Selecciona una categoría",
    enableBudget: "Habilitar Presupuesto",
    budgetAmount: "MONTO DEL PRESUPUESTO",
    defaultMonthlyAmount: "MONTO MENSUAL PREDETERMINADO",
    frequencyLabel: "FRECUENCIA",
    rolloverSection: "ROLLOVER DE EXCEDENTES",
    rolloverOptions: "Opciones de Rollover",
    rolloverMode: "Modo de Rollover",
    rolloverCumulative: "ACUMULATIVO",
    rolloverPreviousOnly: "SOLO MES ANTERIOR",
    notifySection: "NOTIFICAR AL EXCEDER",
    overBudgetAlerts: "Alertas de Exceso de Presupuesto",
    customMonthlyLimits: "Límites mensuales personalizados",
    customizeMonthlyLimits: "Personalizar Límites Mensuales (12 Meses)",
    fabAccessibility: "Establecer nuevo presupuesto de categoría",
  },
  customMonthly: {
    title: "Presupuestos Mensuales de %{year}",
    subtitle:
      "Establece diferentes límites por mes (ej. más alto en diciembre o verano). Toca un mes para editar su monto.",
    applyAll: "Aplicar a Todos los Meses Restantes",
    annualTotal: "Total Anual:",
    accessibilityEditMonth: "Editar presupuesto para %{month}",
    modalTitle: "Presupuesto de %{month} de %{year}",
  },
  live: {
    exceeds: "¡Excede el presupuesto de %{period} por %{amount}!",
    nearLimit: "Cerca del límite de %{period} (%{percentage}% usado)",
    within: "Dentro del presupuesto de %{period} (%{percentage}% usado)",
    withinNoPercent: "Dentro del presupuesto de %{period}",
    spentOf: "%{spent} de %{budget} (%{status})",
    over: "%{amount} excedido",
    left: "%{amount} restante",
  },
  deleteConfirm: {
    title: "Eliminar Presupuesto",
    message:
      "¿Estás seguro de que deseas eliminar este presupuesto por categoría? Las transacciones pasadas permanecerán intactas.",
    confirm: "Eliminar Presupuesto",
  },
  help: {
    rolloverTitle: "Acerca del Rollover de Presupuesto",
    rolloverBody:
      "Cuando está habilitado, el presupuesto no utilizado del período anterior se transfiere a tu período actual, aumentando efectivamente tu límite de gasto. Si gastas de más, el déficit se acumula hacia adelante.",
    customTitle: "Acerca de Presupuestos Mensuales Personalizados",
    customBody:
      "Establece límites de gasto únicos para cada uno de los 12 meses calendario. Útil para categorías estacionales con gastos variables.",
    frequencyTitle: "Acerca de la Frecuencia del Presupuesto",
    frequencyBody:
      "Elige con qué frecuencia se reinicia tu presupuesto. Los presupuestos diarios y semanales son ideales para alimentos o salidas, mientras que los mensuales y anuales se adaptan a gastos fijos.",
    alertsTitle: "Acerca de las Alertas de Exceso",
    alertsBody:
      "Recibe una notificación instantánea en el momento en que una transacción haga que superes el límite de tu presupuesto.",
  },
  periods: {
    today: "Hoy",
    quarter: "T%{quarter} %{year}",
  },
  months: {
    january: "Enero",
    february: "Febrero",
    march: "Marzo",
    april: "Abril",
    may: "Mayo",
    june: "Junio",
    july: "Julio",
    august: "Agosto",
    september: "Septiembre",
    october: "Octubre",
    november: "Noviembre",
    december: "Diciembre",
  },
} satisfies TranslationCatalogShape<TranslationCatalog["budgets"]>;

export const budgetsWalkthrough = {
  introTitle: "¡Te damos la bienvenida a Presupuestos!",
  introSubtitle: "Gestión inteligente de gastos",
  introMessage:
    "Establece límites por categoría, controla el remanente y mantén tus finanzas bajo control. ¿Te gustaría hacer un recorrido rápido?",
  stepEmptyCreateTitle: "Configura tu primer presupuesto",
  stepEmptyCreateDesc:
    "Toca aquí para establecer límites de gasto para cualquier categoría con periodos diarios, semanales, mensuales o acumulativos.",
  stepTotalActiveTitle: "Presupuesto activo total",
  stepTotalActiveDesc:
    "Monitorea tus límites totales presupuestados, el avance del gasto en tiempo real, el saldo restante y alertas de exceso de un vistazo.",
  stepFrequencyTabsTitle: "Filtro de frecuencia",
  stepFrequencyTabsDesc:
    "Filtra rápidamente tus presupuestos por periodo: diario, semanal, mensual, trimestral o anual.",
  stepFirstItemToggleTitle: "Activar o desactivar presupuestos",
  stepFirstItemToggleDesc:
    "Activa o desactiva cualquier presupuesto a voluntad, o toca View transactions en la tarjeta para ver los gastos de esa categoría.",
  stepFabTitle: "Crear presupuesto por categoría",
  stepFabDesc:
    "Toca el botón (+) en cualquier momento para fijar nuevos límites por categoría y alcanzar tus metas financieras.",
} satisfies TranslationCatalogShape<TranslationCatalog["budgetsWalkthrough"]>;

export const budgetFormWalkthrough = {
  introTitle: "Nuevo Presupuesto por Categoría",
  introSubtitle: "Establece límites de gasto inteligentes",
  introMessage:
    "Configura límites de gasto por categoría, acumulaciones y alertas de sobregiro. ¿Deseas un recorrido rápido por este formulario?",
  stepCategoryTitle: "Selección de categoría",
  stepCategoryDesc:
    "Elige a qué categoría se aplica este presupuesto (p. ej. Comestibles, Ocio).",
  stepEnableBudgetTitle: "Activar presupuesto",
  stepEnableBudgetDesc:
    "Activa o desactiva este límite presupuestario sin eliminar su configuración.",
  stepAmountTitle: "Monto del presupuesto",
  stepAmountDesc:
    "Establece tu límite de gasto objetivo para el período con la calculadora.",
  stepFrequencyTitle: "Frecuencia del presupuesto",
  stepFrequencyDesc:
    "Elige con qué frecuencia se reinicia: Diario, Semanal, Mensual, Trimestral o Anual.",
  stepRolloverTitle: "Acumular saldo (Rollover)",
  stepRolloverDesc:
    "Transfiere fondos no utilizados o déficits al siguiente período de forma automática.",
  stepOverBudgetAlertTitle: "Alerta de exceso de presupuesto",
  stepOverBudgetAlertDesc:
    "Recibe una advertencia cuando tus gastos alcancen o superen este límite.",
  stepSaveTitle: "Guardar presupuesto",
  stepSaveDesc:
    "Toca para guardar y activar tu límite de gasto por categoría.",
} satisfies TranslationCatalogShape<TranslationCatalog["budgetFormWalkthrough"]>;

export const budgetCongratulations = {
  title: "¡Primer presupuesto creado!",
  subtitle: "Gestión inteligente del gasto",
  message:
    "¡Has creado con éxito tu primer presupuesto por categoría! Controla límites de gasto, evita excesos y supervisa saldos transferibles con confianza.",
  button: "Explorar funciones de presupuesto",
} satisfies TranslationCatalogShape<TranslationCatalog["budgetCongratulations"]>;
