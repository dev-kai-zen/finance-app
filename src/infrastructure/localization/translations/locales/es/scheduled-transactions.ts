import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const scheduledTransactions = {
  loadMoreOccurrences: "Cargar m?s ocurrencias",
  helpTitle: "Acerca de las transacciones programadas",
  helpMessage:
    "Configura ingresos, gastos o transferencias recurrentes. Elige si cada ocurrencia se registra automáticamente o espera tu confirmación. Los elementos vencidos o fallidos aparecen en Necesita atención; puedes pausar, finalizar o archivar programaciones sin eliminar las transacciones ya registradas.",
  advancePost: "Publicar por adelantado",
  advancePostTitle: "Publicar calendario por adelantado",
  advancePostDesc:
    "Registra esta transacción programada antes de tiempo. La próxima fecha avanzará al siguiente ciclo recurrente.",
  advancePostDateLabel: "Fecha de transacción",
  advancePostCurrentDate: "Fecha programada actual",
  advancePostNextDate: "Fecha del siguiente ciclo",
  advancePostCompletes: "Última ocurrencia (el calendario se completará)",
  advancePostConfirm: "Publicar por adelantado",
  advancePostToastTitle: "Transacción programada registrada por adelantado",
  advancePostToastNext: "La próxima fecha programada se trasladó al %{date}.",
  advancePostToastCompleted: "Esta programación ha finalizado.",
  today: "Hoy",
  subscriptionBadge: "Suscripción",
  manageInSubscriptions: "Gestionar en Suscripciones",
  managedBySubscriptionTitle: "Gestionado por Suscripciones",
  managedBySubscriptionDesc:
    "Esta transacción programada se sincroniza automáticamente con tu suscripción. Para ajustar importes, ciclo, pausar o eliminar, gestiónala directamente en Suscripciones.",
  goToSubscriptions: "Ir a Suscripciones",
  emptyTitle: "No hay transacciones programadas",
  emptyDesc:
    "Crea ingresos, gastos o transferencias recurrentes y decide si cada ocurrencia se publica automáticamente. Usa el botón + para agregar tu primer calendario.",
  noSubscriptionSchedulesTitle: "No hay calendarios de suscripción",
  noSubscriptionSchedulesDesc:
    "No tienes ningún calendario creado por suscripciones. Las suscripciones activas aparecerán aquí.",
  noMatchingTitle: "No hay calendarios coincidentes",
  noMatchingDesc:
    "Ningún calendario coincide con los filtros seleccionados. Selecciona otro filtro para verlos.",
  filters: {
    all: "Todos",
    regularSchedules: "Calendarios Regulares",
    subscriptions: "Suscripciones",
  },
  needsAttention: "Necesita atención",
  schedulesHeading: "Calendarios",
  searchPlaceholder: "Buscar nombre, cuenta, categoría...",
  searchAccessibility: "Buscar transacciones programadas",
  statusFilterAccessibility: "Filtros de estado del calendario",
  loading: "Cargando calendarios...",
  noSearchMatchDesc:
    "Ningún calendario coincide con tu búsqueda. Prueba otro nombre, cuenta o categoría.",
  statusFilter: {
    active: "Activos",
    completed: "Completados",
    archived: "Archivados",
  },
  status: {
    active: "Activo",
    paused: "En pausa",
    completed: "Completado",
    archived: "Archivado",
  },
  postingMode: {
    autoPost: "Publicación automática",
    confirmEach: "Confirmar cada una",
  },
  nextDate: "Próxima: %{date}",
  noFutureOccurrences: "Sin ocurrencias futuras",
  defaultScheduleName: "Calendario",
  fallback: {
    unknownAccount: "Desconocido",
    noCategory: "Sin categoría",
    scheduledTransfer: "Transferencia programada",
    scheduledIncome: "Ingreso programado",
    scheduledExpense: "Gasto programado",
  },
  restoreToastTitle: "Calendario restaurado",
  restoreToastActive: '"%{name}" se restauró en los calendarios activos.',
  restoreToastCompleted:
    '"%{name}" no tiene ocurrencias futuras y se marcó como completado.',
  occurrence: {
    due: "Pendiente",
    failed: "Fallido",
    dueOn: "Vence: %{date}",
    edit: "Editar",
    editAccessibility: "Editar calendario",
    skip: "Omitir",
    skipAccessibility: "Omitir ocurrencia",
    postAction: "Publicar",
    retryAction: "Reintentar",
    postAccessibility: "Publicar transacción",
    retryAccessibility: "Reintentar acción",
  },
  recurrence: {
    once: "Una vez",
    daily: "Diario",
    weekly: "Semanal",
    monthly: "Mensual",
    yearly: "Anual",
    everyDays: "Cada %{count} días",
    everyWeeks: "Cada %{count} semanas",
    everyMonths: "Cada %{count} meses",
    everyYears: "Cada %{count} años",
    afterCount: "%{summary} · %{count} ocurrencias",
    throughDate: "%{summary} · hasta %{date}",
  },
} satisfies TranslationCatalogShape<TranslationCatalog["scheduledTransactions"]>;

export const scheduledTransactionsWalkthrough = {
  introTitle: "¡Te damos la bienvenida a Programados!",
  introSubtitle: "Automatiza ingresos y facturas recurrentes",
  introMessage:
    "Administra suscripciones, facturas recurrentes e ingresos periódicos con registro automático. ¿Te gustaría hacer un recorrido rápido?",
  stepSearchTitle: "Buscar programaciones",
  stepSearchDesc:
    "Encuentra transacciones programadas por título, categoría o cuenta asociada.",
  stepFilterTitle: "Filtrar por estado",
  stepFilterDesc:
    "Filtra entre programaciones Activas, Completadas y Archivadas.",
  stepFabTitle: "Nueva programación",
  stepFabDesc:
    "Toca el botón + para crear un nuevo ingreso, gasto o transferencia recurrente.",
  stepFirstItemTitle: "Transacción programada",
  stepFirstItemDesc:
    "Revisa la frecuencia, las cuentas involucradas y la próxima fecha de ejecución.",
  stepDueCardTitle: "Programación vencida",
  stepDueCardDesc:
    "Las transacciones que han alcanzado su fecha de vencimiento aparecen aquí para tu confirmación.",
  stepDueSkipTitle: "Omitir ocurrencia",
  stepDueSkipDesc:
    "Omite esta única ocurrencia sin registrar una transacción y avanza al siguiente ciclo.",
  stepDuePostTitle: "Acción de publicar",
  stepDuePostDesc:
    "Confirma y publica esta ocurrencia programada en tus transacciones de inmediato.",
} satisfies TranslationCatalogShape<TranslationCatalog["scheduledTransactionsWalkthrough"]>;

export const scheduleFormWalkthrough = {
  stepTypeTitle: "Tipo de transacción",
  stepTypeDesc:
    "Elige si este movimiento recurrente es un Gasto, Ingreso o Transferencia.",
  stepNameTitle: "Nombre de transacción",
  stepNameDesc:
    "Asigna un nombre descriptivo, como Alquiler mensual, Sueldo o Suscripción de internet.",
  stepAmountTitle: "Monto",
  stepAmountDesc:
    "Ingresa el monto recurrente de cada ocurrencia mediante la calculadora.",
  stepAccountTitle: "Ubicación de cuenta",
  stepAccountDesc:
    "Elige la cuenta y el bolsillo de donde se deducirán o depositarán los fondos.",
  stepCategoryTitle: "Categoría",
  stepCategoryDesc:
    "Asigna una categoría para supervisar tus presupuestos recurrentes.",
  stepNoteTitle: "Nota y memo",
  stepNoteDesc:
    "Nota o memo opcional adjunto a cada transacción recurrente generada.",
  stepRecurrenceTitle: "Recurrencia",
  stepRecurrenceDesc:
    "Configura con qué frecuencia se repetirá esta transacción.",
  stepStartingOnTitle: "Comenzando el",
  stepStartingOnDesc:
    "Selecciona la fecha y hora en la que debe activarse la primera ocurrencia.",
  stepFrequencyTitle: "Frecuencia",
  stepFrequencyDesc:
    "Elige el intervalo: Una vez, Diario, Semanal, Mensual o Anual.",
  stepRepeatTitle: "Intervalo de repetición",
  stepRepeatDesc:
    "Define la cadencia del intervalo (p. ej. cada 2 semanas o cada 3 meses).",
  stepEndsTitle: "Condición de finalización",
  stepEndsDesc:
    "Especifica cuándo termina: Nunca, tras una cantidad de ocurrencias o en una fecha fija.",
  stepWeekendTitle: "Ajuste en fines de semana",
  stepWeekendDesc:
    "Ajusta automáticamente si la fecha cae en fin de semana (al siguiente día hábil, al anterior o saltar).",
  stepAutoEnterTitle: "Registrar transacción automáticamente",
  stepAutoEnterDesc:
    "Si está activo, las transacciones se registrarán automáticamente en segundo plano en su fecha de vencimiento.",
  stepSaveTitle: "Guardar programación",
  stepSaveDesc:
    "Toca para guardar y activar tu transacción programada recurrente.",
} satisfies TranslationCatalogShape<TranslationCatalog["scheduleFormWalkthrough"]>;

export const scheduleCongratulations = {
  title: "¡Primera programación creada! 🎉",
  subtitle: "Automatiza tus finanzas recurrentes",
  message:
    "Tu transacción recurrente está configurada. Kaizen te alertará cuando venza o la publicará automáticamente.",
  button: "Explorar recorrido de programadas",
} satisfies TranslationCatalogShape<TranslationCatalog["scheduleCongratulations"]>;
