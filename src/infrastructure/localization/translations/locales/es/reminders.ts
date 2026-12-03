import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const reminders = {
  settings: {
    screenTitle: "Configuración de Recordatorios",
    notificationsDisabledTitle: "Notificaciones Desactivadas",
    notificationsDisabledSubtitle:
      "Los recordatorios están desactivados en el sistema. Actívalos en los ajustes de tu dispositivo para recibir alertas a tiempo.",
    enableNotifications: "Activar Notificaciones",
    sectionPeriodic: "Recordatorios Periódicos",
    dailyTitle: "Recordatorio Diario de Gastos",
    dailySubtitle:
      "Recibe un aviso diario para registrar transacciones y revisar tus gastos",
    dailySwitchA11y: "Activar recordatorio diario de gastos",
    dailyTimeTitle: "Hora del Recordatorio Diario",
    dailyTimeSubtitle: "Cuándo enviar la notificación diaria",
    dailyTimeA11y: "Hora del recordatorio: %{time}",
    monthlyTitle: "Resumen Financiero Mensual",
    monthlySubtitle:
      "Resumen de ahorros y gastos el día 1 de cada mes",
    monthlySwitchA11y: "Activar recordatorio de resumen financiero mensual",
    monthlyTimeTitle: "Hora de Revisión Mensual",
    monthlyTimeSubtitle: "Se entrega el día 1 de cada mes",
    monthlyTimeA11y: "Hora del resumen mensual: %{time}",
    sectionCreditCards: "Facturas y Límites de Tarjetas",
    ccBillsTitle: "Facturas de Tarjeta por Vencer",
    ccBillsSubtitle:
      "Recordatorios antes de las fechas de vencimiento de tus estados de cuenta",
    ccBillsSwitchA11y: "Activar recordatorio de facturas de tarjeta",
    alertTimeTitle: "Hora de Alerta",
    ccAlertTimeSubtitle: "Hora del día para recibir avisos de facturas",
    alertTimeA11y: "Hora de alerta: %{time}",
    ccLimitTitle: "Avisos de Límite de Crédito",
    ccLimitSubtitle:
      "Alerta cuando el uso de la tarjeta supere el 80% o se acerque al límite",
    ccLimitSwitchA11y: "Activar avisos de límite de crédito",
    sectionRecurring: "Transacciones Recurrentes",
    scheduledTxTitle: "Transacciones Programadas Pendientes",
    scheduledTxSubtitle:
      "Recordatorios antes de que venzan pagos y transferencias recurrentes",
    scheduledTxSwitchA11y:
      "Activar recordatorio de transacciones programadas",
    scheduledTxAlertTimeSubtitle:
      "Hora del día para recibir alertas de pagos programados",
    sectionBudgetsGoals: "Alertas de Presupuestos y Metas",
    budgetThresholdTitle: "Avisos de Límite de Presupuesto",
    budgetThresholdSubtitle:
      "Alertas instantáneas cuando el gasto alcance el 80% o el 100% del presupuesto mensual",
    budgetThresholdSwitchA11y: "Activar avisos de límite de presupuesto",
    goalsTitle: "Metas de Ahorro y Fechas Límite",
    goalsSubtitle:
      "Alertas 7 días antes de la fecha límite y notificaciones al alcanzar hitos (50%, 75%, 100%)",
    goalsSwitchA11y: "Activar alertas de metas de ahorro",
    sectionDiagnostics: "Diagnóstico y Pruebas",
    testTitle: "Enviar Notificación de Prueba",
    testSubtitle:
      "Verifica que los avisos, sonidos y permisos estén bien configurados en tu dispositivo",
    sendingTest: "Enviando Notificación...",
    selectReminderTime: "Seleccionar Hora del Recordatorio",
    proBadge: "PRO",
    webNoticeTitle: "Aviso",
    webNoticeMessage:
      "Las notificaciones solo son compatibles con dispositivos físicos y simuladores móviles.",
    testSentTitle: "Prueba Enviada",
    testSentMessage:
      "Se programó una notificación de prueba. Deberías recibirla en unos segundos.",
    permissionRequiredTitle: "Permiso Requerido",
    permissionRequiredMessage:
      "Las notificaciones están desactivadas. Actívalas en los ajustes de tu dispositivo para recibir recordatorios.",
    testFailedTitle: "No se Pudo Enviar la Prueba",
    testFailedMessage:
      "No se pudo programar la notificación de prueba en este momento. Inténtalo de nuevo.",
  },
  leadDays: {
    notifyMe: "Avisarme",
    exactDay: "El mismo día",
    oneDayBefore: "1 día antes",
    daysBefore: "%{count} días antes",
    notifyA11y: "Avisar %{label}",
  },
  channels: {
    remindersName: "Recordatorios y Resúmenes",
    remindersDesc:
      "Recordatorios diarios de gastos y resúmenes financieros mensuales",
    dueDatesName: "Facturas y Alertas",
    dueDatesDesc:
      "Alertas urgentes de facturas de tarjetas, límites y presupuestos",
  },
  notifications: {
    dailyTitle: "Recordatorio Diario de Gastos",
    dailyBody:
      "Tómate un momento para registrar tus transacciones y mantener tus finanzas al día.",
    monthlySummaryTitle: "Resumen Financiero Mensual",
    monthlySummaryBody:
      "Tu Resumen Financiero de %{month} está listo. ¡Consulta tus ahorros y principales categorías de gasto!",
    creditCardBillTitle: "Recordatorio de Factura de Tarjeta",
    creditCardBillBody: "El pago de %{cardName} %{dueText}.",
    billDueToday: "vence hoy",
    billDueTomorrow: "vence mañana",
    billDueInDays: "vence en %{count} días",
    scheduledTxTitle: "Recordatorio de Transacción Programada",
    scheduledTxBody: "%{scheduleName} está programada para %{dueText}.",
    txDueToday: "hoy",
    txDueTomorrow: "mañana",
    txDueInDays: "en %{count} días",
    goalDeadlineTitle: "Fecha Límite de Meta de Ahorro Próxima",
    goalDeadlineBody:
      "¡La fecha límite de %{goalName} es en 7 días! Has alcanzado el %{percent}% hasta ahora.",
    budgetExceededTitle: "Presupuesto Superado",
    budgetExceededLimitTitle: "Presupuesto Superado (Límite del 100%)",
    budgetExceededZeroBody:
      "Superaste por %{amount} tu presupuesto sin límite cero de %{categoryName} para %{period}.",
    budgetExceededLimitBody:
      "Has alcanzado el 100% de tu presupuesto de %{categoryName} para %{period}.",
    budgetWarningTitle: "Aviso de Presupuesto (Límite del 80%)",
    budgetWarningBody:
      "Has alcanzado el %{percent}% de tu presupuesto de %{categoryName} para %{period}.",
    thisMonthFallback: "este mes",
    creditLimitReachedTitle: "Límite de Crédito Alcanzado",
    creditLimitReachedBody:
      "%{cardName} está al %{percent}% de uso y alcanzó su límite de crédito.",
    creditUtilizationWarningTitle: "Aviso de Alto Uso de Crédito",
    creditUtilizationWarningBody:
      "%{cardName} está al %{percent}% de uso de crédito. Considera realizar un pago.",
    goalAchievedTitle: "🎉 ¡Meta Alcanzada!",
    goalAchievedBody:
      "¡Felicidades! Alcanzaste el 100% de tu meta de ahorro: %{goalName}.",
    goal75Title: "🎯 Meta de Ahorro: ¡75% Alcanzado!",
    goal75Body:
      "¡Buen trabajo! Has ahorrado el 75% de tu meta %{goalName}.",
    goal50Title: "🎯 Meta de Ahorro: ¡50% Alcanzado!",
    goal50Body:
      "¡A mitad de camino! Alcanzaste el 50% de tu meta %{goalName}.",
    testTitle: "Notificación de Prueba",
    testBody:
      "¡Los recordatorios y notificaciones funcionan correctamente en tu dispositivo!",
  },
} satisfies TranslationCatalogShape<TranslationCatalog["reminders"]>;
