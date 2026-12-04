import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const reports = {
  tabs: {
    incomeExpense: "Ingresos y Gastos",
    balanceSheet: "Balance General",
    cashFlow: "Flujo de Caja",
    netWorth: "Crecimiento de Patrimonio",
    labelsSummary: "Resumen de Etiquetas",
  },
  presets: {
    prevVsToday: "Fin del Mes Anterior vs Hoy",
    prevVsTodayDesc:
      "Compara el último día del mes anterior con el saldo en vivo de hoy",
    mom: "Mes a Mes (MoM)",
    momDesc:
      "Compara el final del mes anterior con el final del mes seleccionado",
    ytd: "Año a la Fecha (YTD)",
    ytdDesc:
      "Compara el final del año anterior (31 dic) con el saldo en vivo de hoy",
    custom: "Fechas de Corte Personalizadas",
    customDesc: "Elige Fecha A y Fecha B personalizadas para comparar",
    last6m: "Últimos 6 Meses",
    last12m: "Últimos 12 Meses",
    thisMonth: "Este Mes",
    lastMonth: "Mes Pasado",
    last3m: "Últimos 3 Meses",
    last2y: "Últimos 2 Años (24M)",
  },
  dates: {
    today: "Hoy",
    lastMonth: "Mes Pasado",
    dec31: "31 dic",
    dateA: "Fecha A",
    dateB: "Fecha B",
    from: "Desde",
    to: "Hasta",
  },
  empty: {
    noCashFlow: "No hay datos de flujo de caja para este rango.",
    noTransactions: "No se encontraron transacciones para este período.",
    noExpensesIncome: "No se encontraron gastos ni ingresos para este período.",
    noHistoricalData: "No hay datos históricos disponibles.",
    noAccountsFound: "No se encontraron cuentas activas en esta categoría.",
  },
  loading: "Cargando informe...",
  loadingReports: "Cargando informes...",
  common: {
    comparisonPreset: "Preajuste de Comparación",
    selectComparisonPreset: "Selecciona un preajuste de comparación",
    selectPeriod: "Selecciona un período",
    period: "Período",
    changePeriod: "Toca para cambiar período",
    changeComparison: "Cambiar comparación",
    changeExpandCollapse: "Cambiar jerarquía de expandir/contraer",
    expandCollapseTitle: "Expandir / Contraer",
    expandAll: "Expandir Todo",
    collapseAll: "Contraer Todo",
    close: "Cerrar",
    previousMonth: "Mes anterior",
    nextMonth: "Mes siguiente",
    tapToExpand: "Toca para expandir",
    tapToCollapse: "Toca para contraer",
    tapMonthToInspect: "Toca un mes para inspeccionar",
    scrollHorizontallyHint: "⇄ Desliza horizontalmente para ver todas las columnas",
    accountHierarchy: "CUENTA / JERARQUÍA",
    difference: "DIFERENCIA",
    netWorth: "PATRIMONIO NETO",
    inflow: "Entrada",
    outflow: "Salida",
    net: "Neto",
    category: "CATEGORÍA",
    total: "TOTAL",
    percentSpend: "% DE GASTO",
    txCount: "CANT. TX",
    label: "ETIQUETA",
  },
  labelsSummary: {
    percentOfNetSpending: "{{percentage}}% del gasto neto",
    percentOfNetIncome: "{{percentage}}% del ingreso neto",
    netRefund: "Reembolso neto",
    overlappingSharesHint:
      "Las participaciones usan el gasto o ingreso neto del período. Las entradas con varias etiquetas pueden sumar más de 100%.",
  },
} satisfies TranslationCatalogShape<TranslationCatalog["reports"]>;

export const reportsWalkthrough = {
  introTitle: "¡Te damos la bienvenida a Informes!",
  introSubtitle: "Perspectivas y análisis financiero",
  introMessage:
    "Explora tus ingresos, gastos, flujo de caja y crecimiento del patrimonio con gráficos interactivos y tablas detalladas. ¿Deseas un recorrido rápido?",
  stepTabBarTitle: "Categorías de informes",
  stepTabBarDesc:
    "Alterna fácilmente entre Ingresos y gastos, Balance general, Flujo de caja, Patrimonio neto y Resumen de etiquetas.",
  stepFilterBarTitle: "Rango de fechas y filtros",
  stepFilterBarDesc:
    "Filtra informes por Mes, Trimestre, Año a la fecha o elige fechas personalizadas para examinar tus finanzas.",
  stepChartTitle: "Gráficos visuales interactivos",
  stepChartDesc:
    "Toca las barras o secciones para inspeccionar montos detallados, balances netos coloreados y tendencias de crecimiento.",
  stepBreakdownTableTitle: "Desglose detallado",
  stepBreakdownTableDesc:
    "Revisa totales por categoría y datos históricos mensuales en tablas detalladas con desplazamiento.",
} satisfies TranslationCatalogShape<TranslationCatalog["reportsWalkthrough"]>;
