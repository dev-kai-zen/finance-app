import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const transactions = {
  saveRecord: "Guardar registro",
  savingRecord: "Guardando...",
  budgetWarningCheckFailed: "No se pudieron comprobar los presupuestos. Intenta guardar de nuevo.",
  budgetWarningTitle: "Presupuesto Superado",
  budgetWarningMultiple: "%{count} presupuestos superarían sus límites.",
  budgetWarningDescription: "Este gasto hará que %{category} supere su presupuesto de %{period}.",
  budgetWarningLimit: "Límite del Presupuesto",
  budgetWarningCurrent: "Gasto Actual",
  budgetWarningExpense: "Este Gasto",
  budgetWarningNewTotal: "Nuevo Total",
  budgetWarningOverBy: "Exceso",
  budgetWarningProceed: "Continuar de Todos Modos",
  budgetWarningCancel: "Cancelar y Editar",
  budgetWarningDismiss: "Cerrar advertencia de presupuesto",
  categoryShare: "Parte de la categoría: %{amount}",
  categoryScopeHint: "Los totales diarios usan las partes de las categorías. Las filas muestran los importes completos.",
  scrollToTop: "Desplazar al principio",
  swipeDelete: "Eliminar",
  swipeDuplicate: "Duplicar",
  speedDialForm: "Entrada Manual",
  speedDialChat: "Chatear con Kai",
  exportSavedTitle: "Guardado en el dispositivo",
  exportSavedMessage: "%{fileName} se guardó en la carpeta seleccionada.",
  exportEmptyTitle: "Nada que exportar",
  exportEmptyMessage: "Ajusta tus filtros o registra transacciones primero.",
  exportFailedTitle: "Error al exportar",
  exportFailedMessage: "No se pudieron exportar las transacciones.",
  transferFeeTitle: "Comisión de transferencia",
  transferFeeHelpMessage:
    "Deduce una comisión de transacción instantánea (ej. InstaPay, GCash, cargos bancarios).",
  transferTypeLockedHint: "El tipo de transferencia no se puede cambiar.",
  feeTypeLockedHint: "El tipo de comisión de transferencia no se puede cambiar.",
  cannotConvertToTransfer:
    "No se puede convertir una transacción existente en una transferencia.",
  cannotConvertFromTransfer:
    "No se puede convertir una transferencia existente en un ingreso o gasto.",
  transferReceivedTitle: "Monto recibido",
  transferReceivedCustomHint: "Monto personalizado • Toca para editar",
  transferReceivedEstimatedHint: "Estimado según tasa de mercado • Toca para editar",
  transferReceivedEditButton: "Editar",
  transferReceivedResetRate: "Restablecer",
  quickPresetNoSplits:
    "Las plantillas rápidas no admiten transacciones divididas.",
  quickPresetNoCrossCurrency:
    "Las plantillas rápidas no admiten transferencias entre distintas monedas.",
  quickPresetAccountCurrencyNote:
    "El monto de la plantilla se guardará en la moneda de la cuenta (%{currency}).",
} satisfies TranslationCatalogShape<TranslationCatalog["transactions"]>;

export const transactionForm = {
  customizeFieldsTitle: "Personalizar campos",
  customizeFieldsSubtitle:
    "Importe, cuenta, categoría y fecha siempre permanecen en el formulario.",
  alwaysOn: "Siempre visible",
  fields: {
    amount: "Importe",
    account: "Cuenta",
    category: "Categoría",
    date: "Fecha",
    transactionName: "Nombre de la transacción",
    attachments: "Adjuntos",
    split: "Dividir transacción",
    installments: "Plazos",
    labels: "Etiquetas",
    note: "Nota",
    quickPresets: "Ajustes rápidos",
    exactTime: "Hora exacta",
  },
} satisfies TranslationCatalogShape<TranslationCatalog["transactionForm"]>;

export const transactionsWalkthrough = {
  introTitle: "¡Te damos la bienvenida a Transacciones!",
  introSubtitle: "Tu registro financiero detallado",
  introMessage:
    "Busca, filtra y supervisa todos tus ingresos, gastos y transferencias con facilidad. ¿Te gustaría hacer un recorrido rápido?",
  stepSearchTitle: "Buscar transacciones",
  stepSearchDesc:
    "Encuentra rápidamente transacciones por nota, beneficiario, categoría, cuenta o monto en tiempo real.",
  stepFilterTitle: "Filtrar transacciones",
  stepFilterDesc:
    "Abre los filtros avanzados para acotar por rango de fechas, cuenta, categoría, tipo o etiquetas.",
  stepSortDateTitle: "Ordenar por fecha",
  stepSortDateDesc:
    "Ordena por fecha de más reciente a más antigua por defecto, y toca de nuevo para invertir el orden.",
  stepSortAmountTitle: "Ordenar por monto",
  stepSortAmountDesc:
    "Ordena por monto de mayor a menor, y toca de nuevo para mostrar primero los montos más bajos.",
  stepSortOrderTitle: "Sentido de ordenación",
  stepSortOrderDesc:
    "Alterna entre orden descendente (más recientes/altos primero) y ascendente (más antiguos/bajos primero).",
  stepViewModeTitle: "Modo detallado y simple",
  stepViewModeDesc:
    "Alterna entre el modo Compacto para visualización densa y el modo Detallado con notas, etiquetas y cuentas.",
  stepScheduledTitle: "Transacciones programadas",
  stepScheduledDesc:
    "Accede a transacciones futuras y recurrentes automatizadas para mantener al día tus pagos pendientes.",
  stepTrashTitle: "Papelera de transacciones",
  stepTrashDesc:
    "Revisa de forma segura las transacciones eliminadas. Puedes restaurar registros o vaciar la papelera de forma permanente.",
  stepExportTitle: "Exportar CSV",
  stepExportDesc:
    "Exporta tu historial filtrado a una hoja de cálculo CSV para compartir, respaldar o analizar.",
  stepFirstItemTitle: "Elemento de transacción",
  stepFirstItemDesc:
    "Toca cualquier transacción para ver todos los detalles o editarla. Desliza una fila hacia la izquierda para acciones rápidas como Duplicar o Eliminar.",
  stepFabTitle: "Registrar transacción",
  stepFabDesc:
    "Toca el botón (+) en cualquier momento para registrar un nuevo gasto, ingreso o transferencia. ¡Listo para comenzar!",
} satisfies TranslationCatalogShape<TranslationCatalog["transactionsWalkthrough"]>;

export const transactionFormWalkthrough = {
  introTitle: "Registrar Transacción",
  introSubtitle: "Controla tus ingresos, gastos o transferencias",
  introMessage:
    "Registra montos, categorías, cuentas, recibos, etiquetas y notas fácilmente. ¿Deseas un recorrido rápido por este formulario?",
  stepPresetsTitle: "Plantillas rápidas",
  stepPresetsDesc:
    "Plantillas de un toque para transacciones frecuentes. Autocompleta nombres, cuentas, montos y categorías rápidamente.",
  stepCustomizeTitle: "Personalizar campos",
  stepCustomizeDesc:
    "Elige qué campos mostrar u ocultar en el formulario para agilizar tu registro.",
  stepTypePickerTitle: "Tipo de transacción",
  stepTypePickerDesc:
    "Alterna entre Gasto, Ingreso o Transferencia según el movimiento de tu dinero.",
  stepNameTitle: "Nombre de transacción",
  stepNameDesc:
    "Ingresa el comercio, beneficiario o título (p. ej. Supermercado, Salario, Café).",
  stepAttachmentTitle: "Comprobante y adjuntos",
  stepAttachmentDesc:
    "Adjunta fotos de recibos, facturas o comprobantes directamente al registro.",
  stepDateTitle: "Fecha de transacción",
  stepDateDesc:
    "Establece la fecha del calendario en la que se realizó la operación.",
  stepTimeTitle: "Hora exacta",
  stepTimeDesc:
    "Registra la hora y minuto exactos para un orden cronológico preciso.",
  stepAmountTitle: "Monto",
  stepAmountDesc:
    "Toca para abrir la calculadora y calcular o ingresar el monto de la transacción.",
  stepCurrencyTitle: "Selector de moneda",
  stepCurrencyDesc:
    "Cambia la moneda de entrada para gastos en el extranjero o compras internacionales.",
  stepAccountTitle: "Cuenta y bolsillo",
  stepAccountDesc:
    "Selecciona la cuenta de origen o destino y el bolsillo virtual opcional.",
  stepCategoryTitle: "Categoría",
  stepCategoryDesc:
    "Categoriza la transacción para saber a dónde va tu dinero en informes y presupuestos.",
  stepSplitTitle: "Dividir por categoría",
  stepSplitDesc:
    "Divide un recibo o factura entre múltiples categorías con montos personalizados.",
  stepLabelsTitle: "Etiquetas",
  stepLabelsDesc:
    "Agrega etiquetas (#vacaciones, #deducible, #proyecto) para seguimiento transversal.",
  stepNoteTitle: "Nota y memo",
  stepNoteDesc:
    "Agrega notas opcionales, recordatorios o contexto para futuras consultas.",
  stepCancelTitle: "Cancelar",
  stepCancelDesc:
    "Descarta los cambios actuales y cierra el formulario sin guardar.",
  stepSaveTitle: "Guardar registro",
  stepSaveDesc:
    "Guarda tu transacción de inmediato en tu libro contable local.",
  stepCloseTitle: "Cerrar formulario",
  stepCloseDesc: "Cierra este modal cuando hayas terminado o desees salir.",
} satisfies TranslationCatalogShape<TranslationCatalog["transactionFormWalkthrough"]>;

export const presetFormWalkthrough = {
  stepNameTitle: "Nombre del preajuste",
  stepNameDesc:
    "Ingresa un nombre para este preajuste rápido, como Café diario o Transporte.",
  stepTypeTitle: "Tipo de transacción",
  stepTypeDesc: "Elige si este preajuste es para gastos o ingresos.",
  stepAmountTitle: "Monto predeterminado",
  stepAmountDesc:
    "Establece un monto fijo para completarlo automáticamente con un toque.",
  stepDetailsTitle: "Categoría y cuenta",
  stepDetailsDesc:
    "Vincula una categoría y cuenta predeterminada para registrar al instante.",
  stepSaveTitle: "Guardar preajuste",
  stepSaveDesc:
    "Guarda para mostrar este atajo en el formulario de transacciones.",
} satisfies TranslationCatalogShape<TranslationCatalog["presetFormWalkthrough"]>;

export const txFilterWalkthrough = {
  stepDateTitle: "Rango de fechas",
  stepDateDesc:
    "Filtra transacciones por día, semana, mes o rango personalizado.",
  stepTypeTitle: "Tipos de transacción",
  stepTypeDesc: "Filtra por gastos, ingresos o transferencias.",
  stepAccountsTitle: "Cuentas y categorías",
  stepAccountsDesc:
    "Selecciona cuentas y categorías específicas para filtrar tu lista.",
  stepAmountTitle: "Límites de monto",
  stepAmountDesc:
    "Establece montos mínimos y máximos para encontrar transacciones específicas.",
  stepApplyTitle: "Aplicar filtros",
  stepApplyDesc:
    "Aplica los filtros para ver la lista de transacciones refinada al instante.",
} satisfies TranslationCatalogShape<TranslationCatalog["txFilterWalkthrough"]>;
