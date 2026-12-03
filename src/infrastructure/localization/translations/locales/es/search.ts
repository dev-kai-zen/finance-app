import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const search = {
  openSearch: "Abrir búsqueda",
  searchPlaceholder: "Buscar...",
  noResultsTitle: "Sin resultados coincidentes",
  noResultsSubtitle:
    "Intenta buscar con otras palabras clave como 'contraseña', 'gasto' o 'moneda'.",
  errorTitle: "No se pudo completar la búsqueda",
  errorSubtitle:
    "No se pudieron cargar algunos datos de búsqueda. Inténtalo de nuevo.",
  partialErrorTitle: "No se pudieron cargar algunos resultados",
  partialErrorSections: "No disponible: %{sections}",
  hiddenAmount: "Monto oculto",
  fallbackTransaction: "Transacción",
  fallbackNote: "Nota",
  fallbackSchedule: "Transacción programada",
  sectionActions: "ACCIONES RÁPIDAS",
  sectionScreens: "PANTALLAS Y FUNCIONES",
  sectionSettings: "AJUSTES Y SEGURIDAD",
  sectionAccounts: "CUENTAS",
  sectionCategories: "CATEGORÍAS",
  sectionTransactions: "TRANSACCIONES",
  sectionBudgets: "PRESUPUESTOS",
  sectionGoals: "METAS DE AHORRO",
  sectionNotes: "NOTAS",
  sectionSchedules: "TRANSACCIONES PROGRAMADAS",
  sectionLabels: "ETIQUETAS",
  sectionPockets: "BOLSILLOS",
  sectionSubscriptions: "SUSCRIPCIONES",
  settingStealthMode: "Modo Privacidad / Sigilo",
  settingStealthModeDesc: "Ocultar saldos y montos de cuentas",
  settingSoundHaptics: "Ajustes de Sonido y Háptica",
  settingSoundHapticsDesc: "Configurar vibraciones táctiles y sonidos",
  settingSupportDev: "Apoyar el desarrollo",
  settingSupportDevDesc: "Apoya la aplicación con una propina o reseña",
  actionLocalBackup: "Copia de Seguridad y Restauración",
  actionLocalBackupDesc: "Exportar o restaurar la base de datos localmente",
  actionGoogleDriveSync: "Copia en la Nube con Google Drive",
  actionGoogleDriveSyncDesc: "Copia de seguridad y sincronización en la nube",
  actionManagePresets: "Gestión de Ajustes Rápidos",
  actionManagePresetsDesc:
    "Gestionar plantillas de transacciones de un toque",
  suggestedTitle: "ACCESOS RÁPIDOS SUGERIDOS",
  clearSearch: "Borrar",
  itemSettingsBadge: "Ajuste",
  itemActionBadge: "Acción",
  itemScreenBadge: "Pantalla",
  actionRecordExpense: "Registrar Gasto",
  actionRecordExpenseDesc: "Abrir formulario de transacción para un gasto",
  actionRecordIncome: "Registrar Ingreso",
  actionRecordIncomeDesc: "Abrir formulario de transacción para un ingreso",
  actionTransfer: "Transferir Dinero",
  actionTransferDesc: "Transferir fondos entre tus cuentas",
  actionAddAccount: "Añadir Nueva Cuenta",
  actionAddAccountDesc: "Crear una cuenta bancaria, efectivo o billetera",
  actionAddBudget: "Crear Presupuesto",
  actionAddBudgetDesc: "Establecer límite de gasto para una categoría",
  actionAddGoal: "Nueva Meta de Ahorro",
  actionAddGoalDesc: "Establecer nuevo objetivo o hito de ahorro",
  actionAddNote: "Crear Nota",
  actionAddNoteDesc: "Añadir un memo, lista o recibo",
  actionAddScheduled: "Añadir Transacción Programada",
  actionAddScheduledDesc: "Crear una factura o transferencia recurrente",
  actionAddCategory: "Añadir Nueva Categoría",
  actionAddCategoryDesc: "Crear un grupo de categorías personalizado",
  actionAddCreditCard: "Añadir Tarjeta de Crédito",
  actionAddCreditCardDesc: "Crear una cuenta de tarjeta para seguimiento",
  actionTransactionsTrash: "Papelera de Transacciones",
  actionTransactionsTrashDesc:
    "Ver, restaurar o eliminar permanentemente transacciones borradas",
  actionExportTransactionsCsv: "Exportar Transacciones (CSV)",
  actionExportTransactionsCsvDesc:
    "Guardar o compartir registros de transacciones como hoja de cálculo CSV",
  actionArchivedAccounts: "Cuentas y Bolsillos Archivados",
  actionArchivedAccountsDesc:
    "Ver y restaurar cuentas y bolsillos ocultos o archivados",
  actionChatWithKai: "Chatear con Kai",
  actionChatWithKaiDesc:
    "Usa el chat de IA para registrar transacciones rápidamente en lenguaje natural",
  actionManageAccountTypes: "Administrar Tipos de Cuenta",
  actionManageAccountTypesDesc:
    "Personalizar tipos de cuentas de banco, efectivo, billetera y tarjeta",
  screenTransactionsExpense: "Transacciones (Gastos)",
  screenTransactionsExpenseDesc:
    "Ver historial de todos los gastos registrados",
  screenTransactionsIncome: "Transacciones (Ingresos)",
  screenTransactionsIncomeDesc:
    "Ver historial de todos los ingresos registrados",
  screenTransactionsTransfer: "Transacciones (Transferencias)",
  screenTransactionsTransferDesc:
    "Ver historial de todas las transferencias de cuentas",
  screenCategoriesExpense: "Categorías de Gastos",
  screenCategoriesExpenseDesc: "Gestionar y organizar categorías de gastos",
  screenCategoriesIncome: "Categorías de Ingresos",
  screenCategoriesIncomeDesc: "Gestionar y organizar categorías de ingresos",
  screenReportIncomeExpense: "Informe de Ingresos y Gastos",
  screenReportIncomeExpenseDesc:
    "Analizar la diferencia de ingresos versus gastos y ganancias netas",
  screenReportCashFlow: "Informe de Flujo de Caja",
  screenReportCashFlowDesc: "Analizar entradas y salidas totales de dinero",
  screenReportBalanceSheet: "Comparación de Balance General",
  screenReportBalanceSheetDesc:
    "Comparar activos y pasivos a lo largo del tiempo",
  screenReportNetWorth: "Crecimiento del Patrimonio Neto",
  screenReportNetWorthDesc:
    "Seguir la salud financiera y el patrimonio acumulado",
  screenReportLabelsSummary: "Resumen de Etiquetas",
  screenReportLabelsSummaryDesc:
    "Ver desglose de transacciones agrupadas por etiquetas",
  settingNicknameDesc: "Configura tu apodo y saludo de perfil",
  settingDeveloperMessageDesc:
    "Lee un mensaje personal del creador de la app",
  settingPrivacyPolicyDesc:
    "Revisa nuestra política de privacidad y compromiso offline",
  settingTermsDesc: "Lee los términos de uso de Kaizen Finance",
  settingRestorePurchasesDesc:
    "Restaura tu licencia de por vida de Kaizen Pro",
  settingQuickSearchDesc:
    "Configurar el botón de búsqueda en cabecera y barra lateral",
  settingSqliteMonitorDesc: "Inspeccionar tablas y diagnósticos de SQLite",
  guidesToSetting: "Guía al ajuste",
  actionAddSubscription: "Agregar suscripción",
  actionAddSubscriptionDesc:
    "Controlar una factura recurrente, membresía o servicio",
  actionSubscriptionsArchived: "Suscripciones archivadas",
  actionSubscriptionsArchivedDesc:
    "Ver y restaurar suscripciones pasadas o archivadas",
  actionImportDataCsv: "Importar datos (CSV)",
  actionImportDataCsvDesc:
    "Importar cuentas y transacciones desde una hoja de cálculo",
  screenSubscriptionsDesc:
    "Controlar gastos recurrentes, tasa de consumo y alertas",
} satisfies TranslationCatalogShape<TranslationCatalog["search"]>;
