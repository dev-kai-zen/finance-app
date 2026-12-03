import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const widgets = {
  proBadge: "PRO",
  cachedBadge: "En caché",
  cachedA11ySuffix: " (Datos en caché)",
  thisMonth: "Este Mes",
  expense: "Gasto",
  income: "Ingreso",
  transfer: "Transferir",
  assets: "Activos",
  liabilities: "Pasivos",
  budget: "Presup.",
  spent: "Gastado",
  quickExpenseA11y:
    "Kaizen Gasto Rápido: Toca para registrar un nuevo gasto",
  quickIncomeA11y:
    "Kaizen Ingreso Rápido: Toca para registrar un nuevo ingreso",
  quickTransferA11y:
    "Kaizen Transferencia Rápida: Toca para registrar una nueva transferencia",
  dualActionA11y: "Acciones Rápidas de Gasto e Ingreso de Kaizen",
  tripleActionA11y:
    "Acciones Rápidas de Gasto, Ingreso y Transferencia de Kaizen",
  recordExpenseA11y: "Registrar nuevo Gasto",
  recordIncomeA11y: "Registrar nuevo Ingreso",
  recordTransferA11y: "Registrar nueva Transferencia",
  netWorthTitle: "Patrimonio Neto",
  netWorthLockedSubtitle:
    "Sigue tus activos, pasivos y crecimiento patrimonial en el tiempo.",
  netWorthOverall: "Total",
  netWorthA11y:
    "Patrimonio Neto: %{netWorth}. Activos: %{assets}, Pasivos: %{liabilities}%{cachedSuffix}",
  cashflowTitle: "Flujo de Caja",
  cashflowLockedSubtitle:
    "Sigue ingresos, gastos mensuales y tu tasa de ahorro en tiempo real.",
  cashflowSaved: "%{rate}% Ahorrado",
  cashflowA11y:
    "Flujo de Caja: Neto %{net}. Ingreso: %{inflow}, Gasto: %{outflow}%{cachedSuffix}",
  monthlyBudgetTitle: "Presupuesto Mensual",
  monthlyBudgetLockedSubtitle:
    "Controla el gasto por categoría y alertas de límite en tiempo real.",
  budgetSet: "Definir",
  budgetNoSet: "Sin Presupuesto",
  budgetOverPercent: "%{percent}% (Exceso)",
  budgetUsedPercent: "%{percent}% Usado",
  budgetOverAmount: "%{amount} Exceso",
  budgetLeftAmount: "%{amount} Restante",
  monthlyBudgetA11y:
    "Presupuesto Mensual: %{primaryValue}. Presupuesto: %{totalBudget}, Gastado: %{totalSpent}%{cachedSuffix}",
  lockedHeadline: "✨ Tus Finanzas de un Vistazo",
  lockedDefaultSubtitle:
    "Mantén el control de tu presupuesto y patrimonio desde tu pantalla de inicio con Kaizen Pro.",
  lockedCta: "Ver Oferta • 60% DTO →",
  lockedA11y:
    "%{title}: Función de Kaizen Pro. Toca para desbloquear en tu pantalla de inicio.",
  unavailableBadge: "No disponible",
  unavailableTitle: "Datos temporalmente no disponibles",
  unavailableSubtitle:
    "Toca para abrir la app y actualizar tus saldos recientes.",
  unavailableCta: "Toca para actualizar",
  unavailableA11y:
    "%{title}: Datos temporalmente no disponibles. Toca para abrir la app y actualizar.",
  privacyMaskedA11y:
    "%{title}: Importes ocultos mientras el Modo Sigilo está activado.%{cachedSuffix}",
} satisfies TranslationCatalogShape<TranslationCatalog["widgets"]>;

export const widgetGallery = {
  title: "Widgets de Pantalla de Inicio",
  introTitle: "Agrega Kaizen a tu pantalla de inicio",
  introSubtitle:
    "Toca Agregar en cualquier widget y confirma. Después puedes moverlo o cambiar su tamaño.",
  unsupportedPlatform:
    "Los widgets de pantalla de inicio solo están disponibles en Android por ahora.",
  quickActionsSection: "Acciones Rápidas",
  insightsSection: "Resumen de Dinero",
  addButton: "Agregar",
  addAgainButton: "Agregar Otro",
  unlockButton: "Desbloquear",
  addedBadge: "En pantalla de inicio",
  addAccessibility: "Agregar el widget %{widget} a la pantalla de inicio",
  proFeatureDescription:
    "Mejora a Pro para ver tu flujo de caja, patrimonio neto y presupuesto en tu pantalla de inicio.",
  manualHelpLink: "¿No se puede agregar? Agrégalo manualmente",
  manualStepsTitle: "Agregar un widget manualmente",
  manualStepsMessage:
    "1. Ve a tu pantalla de inicio y mantén presionado un espacio vacío.\n2. Toca Widgets.\n3. Busca Kaizen Finance.\n4. Mantén presionado un widget y arrástralo a su lugar.",
  manualStepsClose: "Entendido",
  quickExpenseTitle: "Gasto Rápido",
  quickExpenseDescription: "Registra un gasto con un toque.",
  quickIncomeTitle: "Ingreso Rápido",
  quickIncomeDescription: "Registra un ingreso con un toque.",
  quickTransferTitle: "Transferencia Rápida",
  quickTransferDescription: "Mueve dinero entre cuentas con un toque.",
  dualActionTitle: "Gasto e Ingreso",
  dualActionDescription: "Dos botones para registrar gastos e ingresos.",
  tripleActionTitle: "Gasto, Ingreso y Transferencia",
  tripleActionDescription: "Una barra para los tres tipos de transacción.",
  monthlyCashflowTitle: "Flujo de Caja Mensual",
  monthlyCashflowDescription:
    "Ve los ingresos, gastos y ahorros del mes de un vistazo.",
  netWorthTitle: "Vistazo al Patrimonio",
  netWorthDescription: "Sigue tu patrimonio neto total, activos y deudas.",
  monthlyBudgetTitle: "Progreso del Presupuesto Mensual",
  monthlyBudgetDescription: "Mira cuánto queda de tu presupuesto este mes.",
} satisfies TranslationCatalogShape<TranslationCatalog["widgetGallery"]>;
