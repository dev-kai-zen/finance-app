import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const accounts = {
  expand: "Expandir",
  collapse: "Colapsar",
  expandAll: "Expandir todo",
  collapseAll: "Colapsar todo",
  exportCsv: "Exportar CSV",
  exportSavedTitle: "Guardado en el dispositivo",
  exportSavedMessage: "%{fileName} se guardó en la carpeta seleccionada.",
  exportEmptyTitle: "Nada que exportar",
  exportEmptyMessage: "Crea una cuenta primero antes de exportar.",
  exportFailedTitle: "Error al exportar",
  exportFailedMessage: "No se pudieron exportar las cuentas.",
  saveToDevice: "Guardar en el dispositivo",
  saveToDeviceDesc: "Elige una carpeta en Archivos o Descargas",
  share: "Compartir",
  shareDesc: "Enviar a otra aplicación o almacenamiento en la nube",
  addNewAccountType: "Agregar nuevo tipo de cuenta",
  accountTypeSetupTitle: "Configuración de tipos de cuenta",
  newAccountType: "Nuevo tipo de cuenta",
  editAccountType: "Editar tipo de cuenta",
  typeDetails: "Detalles del tipo",
  selectTypeIcon: "Seleccionar icono del tipo",
  reorderTypesTitle: "Reordenar %{group}",
  assetTypes: "Tipos de activos",
  liabilityTypes: "Tipos de pasivos",
  deleteTypeTitle: '¿Eliminar "%{name}"?',
  cannotDeleteTypeTitle: "No se puede eliminar el tipo de cuenta",
  unableToDeleteType: "No se pudo eliminar el tipo de cuenta",
  unableToUpdateTypes: "No se pudieron actualizar los tipos de cuenta",
  emptyTypes: "No hay tipos de cuenta en este grupo.",
} satisfies TranslationCatalogShape<TranslationCatalog["accounts"]>;

export const accountsWalkthrough = {
  introTitle: "¡Te damos la bienvenida a Cuentas!",
  introSubtitle: "Tu portafolio financiero completo",
  introMessage:
    "Organiza tus billeteras de efectivo, cuentas bancarias, inversiones y tarjetas en un solo lugar. ¿Te gustaría hacer un recorrido rápido?",
  stepArchivedTitle: "Cuentas archivadas",
  stepArchivedDesc:
    "Accede a todas tus cuentas y bolsillos archivados guardados de forma segura. Puedes ver su historial o restaurarlos en cualquier momento.",
  stepFundGroupsTitle: "Grupos de fondos",
  stepFundGroupsDesc:
    "Organiza múltiples cuentas en grupos personalizados (como Fondo de emergencia, Ahorros u Operaciones) para monitorear totales combinados.",
  stepSearchTitle: "Buscar cuentas",
  stepSearchDesc:
    "Filtra rápidamente tus cuentas por nombre en activos y pasivos.",
  stepExportTitle: "Exportar cuentas",
  stepExportDesc:
    "Exporta los saldos de tus cuentas y bolsillos en un archivo CSV para guardarlo en tu dispositivo o compartirlo.",
  stepCollapseExpandTitle: "Colapsar y expandir grupos",
  stepCollapseExpandDesc:
    "Expande o colapsa rápidamente todos los grupos de cuentas a la vez para tener una vista más organizada y compacta.",
  stepAssetsTitle: "Resumen de activos",
  stepAssetsDesc:
    "Consulta tus cuentas positivas (bancos, efectivo, inversiones y bolsillos) junto con su saldo total.",
  stepLiabilitiesTitle: "Resumen de pasivos",
  stepLiabilitiesDesc:
    "Lleva el control de tarjetas de crédito, préstamos y deudas pendientes para conocer tus obligaciones.",
  stepFabTitle: "Menú de cuentas",
  stepFabDesc:
    "Toca el botón (+) para abrir el menú de cuentas donde puedes crear nuevas cuentas o configurar tipos y grupos.",
  stepSheetTitle: "Acciones de cuentas",
  stepSheetDesc:
    "Elige si deseas crear una nueva cuenta o configurar tus grupos y categorías de cuentas. ¡Toca Finalizar para completar la guía!",
  actionAddAccount: "Agregar nueva cuenta",
  actionAddAccountDesc:
    "Crea cuentas de banco, efectivo, billetera o inversiones con saldo inicial.",
  actionManageTypes: "Configuración de tipos de cuenta",
  actionManageTypesDesc:
    "Define y administra tipos personalizados de cuentas en activos y pasivos.",
} satisfies TranslationCatalogShape<TranslationCatalog["accountsWalkthrough"]>;

export const accountFormWalkthrough = {
  introTitle: "Configuración de Cuenta",
  introSubtitle: "Crea y configura tu cuenta",
  introMessage:
    "Configura el nombre, tipo, saldo inicial, moneda y subcuentas virtuales. ¿Deseas un recorrido rápido por este formulario?",
  stepNameTitle: "Nombre de la cuenta",
  stepNameDesc:
    "Asigna un nombre claro y reconocible como Cuenta corriente, Ahorros o Efectivo.",
  stepNoteTitle: "Nota y detalles",
  stepNoteDesc:
    "Agrega contexto adicional, números de cuenta o recordatorios opcionales.",
  stepTypeTitle: "Tipo y grupo de cuenta",
  stepTypeDesc:
    "Elige si esta cuenta es un Activo (banco, efectivo, inversión) o Pasivo (tarjeta de crédito, préstamo).",
  stepIconTitle: "Ícono de la cuenta",
  stepIconDesc:
    "Elige un ícono personalizado o utiliza el ícono predeterminado del tipo de cuenta.",
  stepStartingBalanceTitle: "Saldo inicial",
  stepStartingBalanceDesc:
    "Establece el saldo inicial en la fecha de apertura. Toca para abrir la calculadora.",
  stepCurrencyTitle: "Selector de moneda",
  stepCurrencyDesc:
    "Selecciona la moneda de esta cuenta antes de registrar transacciones.",
  stepMaintainingBalanceTitle: "Saldo mínimo de mantenimiento",
  stepMaintainingBalanceDesc:
    "Controla los requisitos de saldo mínimo para evitar cargos bancarios.",
  stepEnablePocketsTitle: "Activar bolsillos virtuales",
  stepEnablePocketsDesc:
    "¡Ideal si usas una sola cuenta bancaria para múltiples fines! Por ejemplo, si tu cuenta corriente guarda dinero para Gastos diarios, Fondo de emergencia y Ahorros, los bolsillos te permiten subdividir y rastrear esos saldos por separado dentro de esta misma cuenta.",
  stepHideSelectionTitle: "Ocultar de la selección",
  stepHideSelectionDesc:
    "Oculta cuentas secundarias o confidenciales en los selectores de transacciones habituales.",
  stepHideReportsTitle: "Ocultar de los informes",
  stepHideReportsDesc:
    "Excluye saldos externos o fondos en custodia del patrimonio neto y estadísticas.",
  stepOpeningDateTitle: "Fecha de apertura",
  stepOpeningDateDesc:
    "Indica cuándo se inició esta cuenta para el seguimiento histórico de saldos.",
} satisfies TranslationCatalogShape<TranslationCatalog["accountFormWalkthrough"]>;

export const accountGroupSetupWalkthrough = {
  introTitle: "Configuración de Tipos de Cuenta",
  introSubtitle: "Organiza tus tipos de cuentas",
  introMessage:
    "Administra tipos personalizados de activos y pasivos, y ajusta su orden. ¿Deseas un recorrido rápido?",
  stepClassificationPickerTitle: "Selector de Activos y Pasivos",
  stepClassificationPickerDesc:
    "Alterna entre Activos (lo que posees) y Pasivos (lo que debes).",
  stepReorderTitle: "Reordenar tipos",
  stepReorderDesc:
    "Personaliza el orden de tus tipos de cuentas según tus preferencias.",
  stepNewGroupTitle: "Nuevo tipo de cuenta",
  stepNewGroupDesc:
    "Crea un tipo personalizado como Billeteras digitales o Emprendimientos.",
} satisfies TranslationCatalogShape<TranslationCatalog["accountGroupSetupWalkthrough"]>;

export const accountTypeFormWalkthrough = {
  introTitle: "Nuevo Tipo de Cuenta",
  introSubtitle: "Crea tipos de cuentas personalizados",
  introMessage:
    "Define un tipo personalizado con tu clasificación, icono y color preferidos. ¿Deseas un recorrido rápido?",
  stepNameTitle: "Nombre del tipo",
  stepNameDesc:
    "Nombra este tipo de cuenta, como Ahorro de alto rendimiento o Negocios.",
  stepClassificationTitle: "Clasificación",
  stepClassificationDesc:
    "Designa este tipo como Activo (riqueza positiva) o Pasivo (deuda u obligación).",
  stepIconTitle: "Ícono del tipo",
  stepIconDesc:
    "Elige un ícono que identifique este tipo en tus cuentas e informes.",
  stepColorTitle: "Color del tema",
  stepColorDesc:
    "Elige un color para diferenciar e identificar este tipo visualmente.",
  stepCustomColorTitle: "Agregar color personalizado",
  stepCustomColorDesc:
    "Crea y guarda tu propia paleta de colores hexadecimales.",
  stepSaveTitle: "Guardar tipo de cuenta",
  stepSaveDesc:
    "Toca la marca de verificación para guardar tu nuevo tipo de cuenta.",
} satisfies TranslationCatalogShape<TranslationCatalog["accountTypeFormWalkthrough"]>;

export const pocketFormWalkthrough = {
  stepNameTitle: "Nombre del bolsillo",
  stepNameDesc:
    "Asigna un nombre claro a este bolsillo o sobre, como Fondo de emergencia o Vacaciones.",
  stepDefaultExpenseTitle: "Predeterminado para gastos",
  stepDefaultExpenseDesc:
    "Cuando esté activo, los gastos de esta cuenta seleccionarán automáticamente este bolsillo.",
  stepDefaultIncomeTitle: "Predeterminado para ingresos",
  stepDefaultIncomeDesc:
    "Cuando esté activo, los ingresos de esta cuenta se dirigirán automáticamente a este bolsillo.",
  stepSaveTitle: "Guardar bolsillo",
  stepSaveDesc:
    "Guarda y activa este bolsillo en tu cuenta para gestionar saldos separados.",
} satisfies TranslationCatalogShape<TranslationCatalog["pocketFormWalkthrough"]>;
