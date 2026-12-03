import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const currency = {
  defaultCurrency: "Moneda predeterminada",
  displayCurrency: "Mostrar moneda",
  displayCurrencyDescription: "Mostrar la moneda en los importes",
  colorAmounts: "Colorear importes",
  colorAmountsDescription: "Colorear importes positivos y negativos",
  negativeNumber: "Número negativo",
  catalogTitle: "Monedas",
  catalogRowLabel: "Monedas y decimales",
  catalogRowValue: "%{count} monedas",
  catalogDescription: "Añade monedas personalizadas o ajusta los decimales.",
  catalogHelpTitle: "Acerca de las monedas",
  catalogHelpMessage:
    "Añade monedas personalizadas o ajusta los decimales antes de usarlas en cuentas, metas, tipos de cambio o como moneda predeterminada. Las monedas integradas conservan código y nombre; los decimales solo pueden cambiarse antes del uso.",
  catalogHelpAccessibility: "Ayuda de monedas",
  catalogHelpHint: "Muestra ayuda para gestionar monedas",
  decimalPlacesLabel: "%{count} decimales",
  sampleAmount: "Ejemplo",
  addCurrency: "Añadir moneda",
  usedChip: "En uso",
  usageClickToView: "Pulsa para ver",
  usedLockedMessage:
    "Esta moneda ya está en uso. No se pueden cambiar los decimales ni los detalles.",
  usageChipAccessibility: "En uso, mostrar dónde se usa esta moneda",
  usageModalLink: "Ver dónde se usa",
  usageModalTitle: "Dónde se usa %{code}",
  usageModalIntro: "%{code} aparece en los siguientes lugares:",
  usageModalEmpty: "No se encontraron referencias activas para %{code}.",
  usageModalLoading: "Comprobando dónde se usa %{code}...",
  usageModalError:
    "No se pudieron cargar los detalles de uso de %{code}. Inténtalo de nuevo.",
  usageReasonAccounts: "%{count} cuenta(s)",
  usageReasonGoals: "%{count} meta(s)",
  usageReasonTransactions: "%{count} transacción(es)",
  usageReasonBudgets: "%{count} presupuesto(s)",
  usageReasonSubscriptions: "%{count} suscripción(es)",
  usageReasonTransactionPresets: "%{count} ajuste(s) rápido(s)",
  usageReasonScheduledTransactions: "%{count} transacción(es) programada(s)",
  usageReasonExchangeRates: "Ajustes de tipos de cambio (%{count})",
  usageReasonDefault:
    "Tu moneda predeterminada para totales y cuentas nuevas",
  fieldCode: "Código de moneda",
  codeAlreadyInUse: "Este código de moneda ya está en uso.",
  fieldName: "Nombre",
  fieldNamePlaceholder: "Dólar canadiense",
  fieldSymbol: "Símbolo",
  fieldDecimalPlaces: "Decimales",
  fieldDecimalPlacesHint:
    "Número entero de 0 a 3 (p. ej., 2 para céntimos, 0 para yen, 3 para dinar).",
  builtinEditHint:
    "Las monedas integradas no se pueden renombrar ni eliminar. Solo puedes cambiar los decimales antes de usarlas.",
  deleteTitle: "Eliminar moneda",
  deleteAction: "Eliminar",
  deleteCurrency: "Eliminar moneda",
  deleteConfirm:
    "¿Eliminar %{code}? Se quitarán los ajustes de tipo de cambio de esta moneda. No se puede deshacer.",
  errorTitle: "No se pudo guardar",
  loadError: "No se pudieron cargar las monedas. Inténtalo de nuevo.",
  refreshError:
    "No se pudo actualizar la lista de monedas. Pulsa Reintentar.",
  refreshAfterSaveError:
    "Guardado, pero no se pudo actualizar la lista. Pulsa Reintentar.",
  savePreferenceError:
    "No se pudo guardar tu preferencia de moneda. Inténtalo de nuevo.",
  pickerTitle: "Seleccionar moneda",
  loadingCurrencies: "Cargando monedas",
  selectedBadge: "Seleccionada",
  noMatchingOptions: "No hay opciones coincidentes",
  optionHelpAccessibility: "Ayuda de %{title}",
  accountPickerTitle: "Moneda de la cuenta",
  accountPickerSubtitle:
    "Los saldos y límites usan esta moneda para la cuenta.",
  transactionPickerTitle: "Moneda de la transacción",
  transactionPickerSubtitle:
    "Los importes se ingresan en esta moneda. El saldo de tu cuenta usa la moneda de la cuenta al tipo de cambio actual cuando difieren.",
  errors: {
    invalidCode:
      "El código de moneda debe tener entre 3 y 8 letras o números (p. ej., CAD, AUD, KWD).",
    nameRequired: "El nombre de la moneda es obligatorio.",
    symbolRequired: "El símbolo de la moneda es obligatorio.",
    invalidExponent: "Los decimales deben ser un número entero del 0 al 3.",
    alreadyExists: "La moneda %{code} ya existe.",
    notFound: "No se encontró la moneda %{code}.",
    builtinRenameForbidden: "Las monedas integradas no se pueden renombrar.",
    builtinDeleteForbidden: "Las monedas integradas no se pueden eliminar.",
    inUseUpdateForbidden:
      "Esta moneda se usa en registros financieros existentes o como tu moneda predeterminada y no se puede cambiar.",
    inUseDeleteForbidden:
      "Esta moneda se usa en registros financieros existentes o como tu moneda predeterminada y no se puede eliminar.",
    unsupportedDefaultCurrency: "Elige una moneda compatible.",
    unsupportedNegativeFormat: "Elige un formato de números negativos compatible.",
    unsupportedDecimalFormat: "Elige un formato decimal compatible.",
    unknown: "Algo salió mal. Inténtalo de nuevo.",
  },
  decimalFormat: "Formato decimal",
  automaticFormat: "Automático · Según la región del dispositivo",
  chooseCurrency: "Moneda predeterminada",
  chooseCurrencyDescription:
    "Elige la moneda para los totales combinados y las cuentas nuevas.",
  searchCurrencies: "Buscar por nombre o código de moneda",
  noCurrenciesFound: "No hay monedas que coincidan con la búsqueda.",
  negativeNumberDescription: "Elige cómo se muestran los importes negativos.",
  decimalFormatDescription:
    "Elige el formato de los separadores de miles y decimales.",
  helpTitle: "Acerca de la configuración de moneda",
  helpMessage:
    "La moneda predeterminada se usa en totales combinados y cuentas nuevas. Las cuentas existentes conservan su moneda. Las opciones de visualización no modifican los valores guardados.",
} satisfies TranslationCatalogShape<TranslationCatalog["currency"]>;
