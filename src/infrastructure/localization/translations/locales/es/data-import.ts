import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const dataImport = {
  ui: {
    asset: "Activo",
    liability: "Pasivo",
    transferCounts: "Salidas: %{outgoing} | Entradas: %{incoming}",
    transferMismatch:
      "No hay un par de salida y entrada. Revisa la opci\u00f3n de transferencia.",
    amountHelp:
      "Usa una columna si todos los importes aparecen juntos. Usa columnas separadas si gastos e ingresos aparecen en columnas distintas, como D\u00e9bito y Cr\u00e9dito.",
    required: "Obligatorio",
    optional: "Opcional",
    ready: "Listo para importar",
    attention: "Necesita atenci\u00f3n",
    excluded: "Se excluir\u00e1",
    previouslyImported: "Importado anteriormente",
    details: "Detalles",
    showDetails: "Mostrar detalles",
    hideDetails: "Ocultar detalles",
    archived: "Archivada",
    repeatHelp:
      "Este registro se guard\u00f3 en una importaci\u00f3n anterior completada. Se excluir\u00e1 para evitar duplicados, incluso si eliminaste la transacci\u00f3n original.",
    draftOnly:
      "Solo vista previa. Los registros se guardan al pulsar Importar registros.",
    applyCorrections: "Aplicar correcciones",
    searchOptions: "Buscar opciones",
    searchEntries: "Buscar registros",
    noResults: "No hay registros. Prueba otro filtro o b\u00fasqueda.",
    fileName: "Archivo: %{name}",
    rowCount: "N.\u00ba de filas: %{count}",
    interpretedDate: "Fecha interpretada: %{date}",
    validFormat: "Formato v\u00e1lido",
    invalidFormat: "Formato no v\u00e1lido",
    invalidDates: "%{count} fechas necesitan atenci\u00f3n.",
    viewBalances: "Ver saldos y totales",
    status: "Estado",
    importCount: "Importar %{count} registros",
    mapUnknownTypes:
      "Elige c\u00f3mo tratar %{count} tipos de transacci\u00f3n desconocidos.",
    typeMappingTitle: "Asigna tus tipos de transacci\u00f3n",
    treatAs: "Usar en Kaizen como",
    preserveBalance: "El saldo inicial existente se conservar\u00e1.",
    otherExpense: "Otros gastos",
    otherIncome: "Otros ingresos",
    noCategory: "Sin categor\u00eda en el archivo",
    accountsHelp:
      "Elige una cuenta de activo o pasivo, incluidas tarjetas de cr\u00e9dito. Revisa el saldo inicial y los datos obligatorios de tarjeta de cr\u00e9dito de las cuentas nuevas.",
    categoriesHelp:
      "Las categor\u00edas coincidentes ya est\u00e1n seleccionadas. Los registros sin coincidencia usan Otros gastos u Otros ingresos. Puedes cambiarlo en el selector.",
    reviewHelp:
      "Puedes importar cuando todos los registros incluidos est\u00e9n listos. Los excluidos o ya importados no se a\u00f1adir\u00e1n. Dos filas pueden combinarse en una transferencia.",
  },

  wizard: {
    columnDateFormat: "Formato: %{format}",
    formatExpectedDate: "Formato: Fecha (%{format})",
    formatExpectedNumber: "Formato: Número",
    formatExpectedBillingDay: "Formato: Día del mes (1–31)",
    formatExpectedTime: "Formato: Hora de 24 h (HH:mm)",
    formatExpectedCurrency: "Formato: Código de moneda activo",
    dateFormatMismatch:
      "El formato no coincide. Lo identificamos usando la primera fila de datos. Revisa las fechas antes de importar.",
    formatMismatchDate:
      'El formato no coincide: Fecha esperada (%{format}). Valor de fila 1: "%{value}"',
    formatMismatchAmount:
      'El formato no coincide: Se esperaba un número sin símbolos de moneda y con los decimales de la moneda. Valor de fila 1: "%{value}"',
    formatMismatchCreditLimit:
      'El formato no coincide: Se esperaba un límite de crédito numérico no negativo sin símbolos de moneda. Valor de fila 1: "%{value}"',
    formatMismatchBillingDay:
      'El formato no coincide: Se esperaba un día del 1 al 31. Valor de fila 1: "%{value}"',
    formatMismatchDecimal:
      'Discrepancia en decimal: La fila 1 parece usar "%{char}" como separador decimal.',
    formatMismatchDebitCredit:
      'El débito/crédito debe ser un número no negativo. Valor de fila 1: "%{value}"',
    formatMismatchTime:
      'El formato no coincide: Se esperaba hora de 24 h (HH:mm o HH:mm:ss, ej. 14:30). Valor de fila 1: "%{value}"',
    formatMismatchCurrency:
      'El formato no coincide: Código de divisa de 3 letras esperado (ej. USD, PHP). Valor de fila 1: "%{value}"',
    formatMismatchCurrencyInactive:
      'La moneda "%{value}" no está activa en tu configuración de monedas. Actívala en Ajustes o elige otra columna.',
    formatMismatchType:
      'El formato no coincide: Tipo de transacción esperado. Valor de fila 1: "%{value}"',
    formatMismatchAccount:
      'Advertencia: El valor de la fila 1 ("%{value}") parece una cantidad o fecha, no un nombre de cuenta.',
    formatMismatchCategory:
      'Advertencia: El valor de la fila 1 ("%{value}") parece una cantidad o fecha, no un nombre de categoría.',
    alreadyUsedIn: "Ya se usa en %{field}",
    switchTo: "Cambiar a",
    newAccountTitle: "Crear nueva cuenta",
    newAccountSubtitle:
      "Kaizen creará esta cuenta antes de importar tus transacciones.",
    creditCardDetailsTitle: "Detalles de la tarjeta de crédito",
    creditCardDetailsSubtitle:
      "Obligatorio para nuevas tarjetas de crédito. Ingrésalos abajo o complétalos desde una columna de tu archivo.",
    creditCardFillFromColumn: "Completar desde una columna del archivo",
    creditCardHideColumnMap: "Ocultar selector de columna",
    creditCardRequiredError: "Obligatorio",
    creditCardLimitInvalid:
      "Introduce un límite de crédito no negativo válido para el formato de moneda seleccionado.",
    creditCardDayInvalid: "Introduce un número entero del 1 al 31.",
    creditCardIncompleteWarning:
      "%{count} tarjeta de crédito aún necesita datos obligatorios (Límite de crédito, Día de corte o Día de pago). Complétalos arriba o excluye el registro en Revisión.",
    freeAccountLimitBannerTitle: "Límite del plan gratuito: %{limit} cuentas activas",
    freeAccountLimitBannerMessage:
      "Actualmente tienes %{existing} cuenta(s) activa(s) y vas a importar %{incoming} cuenta(s) nueva(s). Excluye cuentas adicionales en Revisión o desbloquea Kaizen Pro para cuentas ilimitadas.",
    unlockPro: "Desbloquear Pro",
    fromYourFile: "De tu archivo",
    matchKaizenCategory: "Coincidir con esta categoría de Kaizen",
    matchedViaKai: "Coincidencia mediante conocimiento de Kai",
    categoryTypeMismatchNotice:
      '"%{name}" suele ser una categoría de gastos en Kaizen, pero esta fila está clasificada como ingreso. Puedes asignarla a una categoría de ingresos o crear una nueva.',
    resume: "Continuar preparando este archivo",
    accountChoiceHelp:
      "Esta cuenta se usar\u00e1 para todos los registros de la misma cuenta del archivo.",
    categoryChoiceHelp:
      "Esta categor\u00eda se usar\u00e1 para los registros con la misma categor\u00eda del archivo.",
    fileRows: "%{count} registros del archivo",
    step: "Paso %{current} de %{total}",
    columnsTitle: "Prepara tu archivo",
    columnsDescription:
      "En este paso, revisa el formato de fechas e importes y asigna las columnas de tu archivo.",
    accountsTitle: "Asigna tus cuentas",
    accountsDescription:
      "Elige a qu\u00e9 cuenta de Kaizen pertenece cada cuenta del archivo. Usa una existente o crea una nueva.",
    categoriesTitle: "Asigna tus categor\u00edas",
    categoriesDescription:
      "Elige c\u00f3mo agrupar ingresos y gastos. Conserva las categor\u00edas del archivo o usa las de Kaizen.",
    reviewTitle: "Revisa antes de importar",
    reviewDescription:
      "Revisa los resultados y saldos. Puedes editar o excluir registros antes de guardar. Todav\u00eda no se ha importado nada.",
    fromFile: "En tu archivo: %{name}",
    saveToAccount: "Guardar estos registros en",
    saveToCategory: "Usar esta categor\u00eda de Kaizen",
    example: "Ejemplo de tu archivo: %{value}",
    dateExample: "La primera fecha se interpretar\u00e1 como %{value}.",
    startHelp:
      "Elige un archivo exportado de tu aplicaci\u00f3n anterior o banco. Te guiaremos por cada paso antes de guardar.",
    needTemplate: "\u00bfNecesitas un archivo de ejemplo?",
    formatsTitle: "Revisa fechas y n\u00fameros",
    amountInterpretation: "¿Cómo se deben interpretar los importes?",
    amountInterpretationHint: "Los importes con signo conservan reembolsos y reversiones de ingresos. Las columnas separadas de salida/entrada deben tener valores no negativos; su dirección determina el signo.",
    signedAmounts: "Conservar signos: gastos negativos, reembolsos positivos",
    unsignedAmounts: "Usar el tipo: gastos salen, ingresos entran",
    amountLayout: "\u00bfD\u00f3nde est\u00e1n los importes en tu archivo?",
    oneAmount: "Una columna de importes",
    oneAmountHelp:
      "Por ejemplo: Amount contiene -150 para gastos y 2000 para ingresos. Una columna de tipo tambi\u00e9n puede distinguirlos.",
    twoAmounts: "Columnas separadas para salidas y entradas",
    twoAmountsHelp:
      "Por ejemplo: Debit contiene 150 para gastos y Credit contiene 2000 para ingresos. Asigna una o ambas columnas abajo.",
    mappingTitle: "Asigna las columnas del archivo",
    mappingHelp:
      "Para cada dato de la izquierda, elige la columna del archivo que lo contiene. Hemos sugerido las coincidencias posibles.",
    appColumn: "Lo que necesita Kaizen",
    fileColumn: "Columna de tu archivo",
    fallbackAccount: "Nombre de cuenta para este archivo",
    accountExample: "Por ejemplo: Efectivo o Ahorros",
    fallbackAccountHelp:
      "No hay una columna de cuenta seleccionada. Escribe un nombre para estos registros; elegir\u00e1s la cuenta de Kaizen en el siguiente paso.",
    transfersTitle: "Dinero movido entre tus cuentas",
    transferDetected:
      "El archivo contiene %{count} registros de transferencias. Elige el ejemplo que se parezca a tu archivo.",
    transferOnce: "Cada transferencia aparece una vez",
    transferOnceHelp:
      "Ejemplo: Ahorros a Efectivo, 300.00. Asigna las columnas de cuenta y cuenta de destino arriba.",
    transferTwice: "Cada transferencia aparece dos veces",
    transferTwiceHelp:
      "Ejemplo: Ahorros muestra -300.00 y Efectivo +300.00. Combinamos la salida y la entrada en una transferencia.",
    transferMismatch:
      "Faltan importes negativos de salida o positivos de entrada. Prueba la primera opci\u00f3n o corrige los registros durante la revisi\u00f3n.",
    transferCounts:
      "Hay %{outgoing} salidas y %{incoming} entradas. Solo se combinan coincidencias \u00fanicas con la misma fecha e importe.",
    transferHelp:
      "Una transferencia mueve dinero entre tus propias cuentas, como Ahorros a Efectivo. No cuenta como ingreso ni gasto.\n\nElige una vez si hay un registro con ambas cuentas. Elige dos veces si hay un registro negativo en una cuenta y uno positivo en la otra. Deben coincidir fecha, importe y moneda. Las coincidencias dudosas aparecer\u00e1n para revisarlas.",
    showOptional: "M\u00e1s detalles (opcional)",
    hideOptional: "Ocultar detalles opcionales",
    optionalHelp:
      "Estos datos son opcionales. Puedes dejarlos como est\u00e1n si tu archivo no contiene m\u00e1s informaci\u00f3n.",
    sourceLabel: "Nombre de la aplicaci\u00f3n anterior o banco (opcional)",
    sourceExample: "Por ejemplo: Wallet o tu banco",
    sourceHelp:
      "Es solo una etiqueta para recordar de d\u00f3nde vino el archivo. Escribe Wallet si lo exportaste de Wallet, o el nombre de tu banco. No nos conectamos a esa aplicaci\u00f3n ni al banco.\n\nCSV es el formato del archivo, no el nombre del banco. D\u00e9jalo vac\u00edo si no lo sabes. Si escribes un nombre, usa el mismo la pr\u00f3xima vez para reconocer registros ya importados.",
    noAccounts:
      "Vuelve y selecciona una columna de cuenta o escribe un nombre de cuenta para el archivo.",
    noCategories:
      "No hay categor\u00edas de ingresos o gastos para asignar. Puedes continuar con la revisi\u00f3n.",
    findings: "Lo que encontramos",
    readyCount: "%{count} registros listos para importar.",
    excludedCount: "Se excluir\u00e1n %{count} registros del archivo.",
    fixCount: "%{count} registros del archivo necesitan atenci\u00f3n.",
    fixHelp:
      "Los registros con problemas aparecen primero. Elige Editar este registro para corregirlos, o Excluir.",
    projectedBalances: "Tus saldos despu\u00e9s de importar",
    before: "Saldo actual o inicial: %{amount}",
    after: "Despu\u00e9s de importar: %{amount}",
    nextAccounts: "Continuar con las cuentas",
    nextCategories: "Continuar con las categor\u00edas",
    nextReview: "Continuar con la revisi\u00f3n",
    previous: "Paso anterior",
    missingColumns:
      "Selecciona una columna o introduce un valor para: %{fields}.",
    cannotImport:
      "Corrige o excluye los registros con problemas para habilitar la importaci\u00f3n.",
    nothingToImport: "No hay registros nuevos listos para importar.",
    editEntry: "Editar este registro",
    editHelp:
      "Los cambios solo afectan a esta importaci\u00f3n. El archivo original se conserva. Revisa tambi\u00e9n la cuenta y categor\u00eda elegidas.",
    applyChanges: "Aplicar cambios y revisar de nuevo",
    transferTo: "Transferir a: %{account}",
    issueActions: {
      type: "Elige un tipo abajo o excluye el registro.",
      columns:
        "Vuelve a la preparaci\u00f3n y revisa la columna elegida para cada dato.",
      date: "Edita la fecha u hora abajo, o vuelve para cambiar el formato.",
      amount: "Edita el importe. Revisa si los decimales usan coma o punto.",
      account:
        "Elige una cuenta abajo. Si es nueva, selecciona el tipo y revisa el saldo inicial.",
      category: "Elige una categor\u00eda de ingreso o gasto abajo.",
      currency:
        "Revisa la moneda del registro y la cuenta. Deben usar la misma.",
      unsupported:
        "Excluye este registro y a\u00f1\u00e1delo manualmente despu\u00e9s de importar.",
      transfer:
        "Revisa ambas cuentas, importes y fechas. Tambi\u00e9n puedes volver y cambiar la opci\u00f3n de transferencia.",
      balance:
        "Cambia la fecha del saldo inicial de la cuenta nueva, elige otra cuenta o excluye el registro.",
      name: "Acorta el nombre, descripci\u00f3n, nota o etiqueta afectada abajo.",
      duplicate:
        "Excluye el registro o confirma que es una compra distinta que debe importarse.",
      creditCardDetails:
        "Introduce el límite de crédito, el día de corte (1–31) y el día de pago (1–31) abajo, o excluye este registro.",
      freeAccountLimit:
        "Excluye este registro para mantenerte dentro del límite gratuito, vincúlalo a una cuenta existente o desbloquea Kaizen Pro.",
    },
  },

  help: "Acerca de la importaci\u00f3n de datos",
  closeHelp: "Entendido",
  downloadTemplate: "Descargar plantilla CSV",
  templateSaved: "Se guard\u00f3 %{fileName} en la carpeta seleccionada.",
  personalOnly:
    "Cambia a tu espacio personal antes de importar tus registros.",
  title: "Importar datos",
  onboardingBannerTitle: "¿Importas desde otra aplicación?",
  onboardingBannerMessage:
    "Si tienes una hoja de cálculo de cuentas exportada de tu aplicación anterior o banco, selecciónala a continuación. ¿No tienes un archivo listo ahora? No te preocupes: puedes elegir otra opción de configuración e importar tus cuentas o tu historial completo de transacciones en cualquier momento más tarde en Ajustes.",
  chooseAnotherSetup: "Elegir otra opción de configuración",
  settingsDescription:
    "Trae cuentas e historial de transacciones desde un archivo CSV",
  intro:
    "Trae tus cuentas y transacciones a Kaizen. Asigna las columnas, revisa los registros y confirma los saldos antes de guardar.",
  limits:
    "CSV, TSV o texto UTF-8: hasta 2 MB y 1.000 registros. Divisas distintas, divisiones, bolsillos, comisiones, cuotas y programaciones requieren configuración aparte.",
  kind: "¿Qué quieres importar?",
  transactions: "Historial de transacciones",
  accounts: "Solo cuentas",
  pickFile: "Elegir archivo CSV",
  template: "Compartir plantilla CSV",
  history: "Historial de importaciones",
  nativeOnly:
    "Importa desde la aplicación Android o iOS. Se requiere una copia de seguridad local.",
  columnsHelp:
    "Asigna cada campo a una columna. Los nombres incluyen ejemplos. Deja Importe sin asignar al usar Débito y Crédito. Los tipos deben ser income, expense o transfer; sin tipo, se usa el signo del importe o las columnas de débito/crédito.",
  source:
    "Aplicación o banco de origen (usa el mismo nombre en futuras importaciones)",
  dateFormat: "Formato de fecha del archivo",
  decimal: "Formato numérico",
  defaultCurrency: "Moneda si falta en el archivo",
  defaultAccount: "Nombre de cuenta si falta en el archivo",
  transferMode: "¿Cómo se registran las transferencias?",
  singleTransfer: "Una fila positiva: cuenta de origen → destino",
  pairedTransfer: "Dos filas: salida negativa + entrada positiva",
  unmapped: "Sin asignar",
  choose: "Elegir…",
  next: "Asignar cuentas y categorías",
  matchingHelp:
    "Elige cuentas y categorías existentes o crea nuevas. Revisa el saldo inicial de cada cuenta nueva. Las etiquetas se asignan por nombre o se crean automáticamente.",
  matchAccount: "Cuenta de destino",
  createAccount: "Crear una cuenta nueva",
  matchCategory: "Categoría de destino",
  createCategory: "Crear esta categoría",
  missingCategory: "Falta categoría",
  existingBalance:
    "Cuenta existente: el saldo inicial se conserva. La importación de solo cuentas no actualiza cuentas existentes.",
  balanceDateInput: "Fecha de apertura (AAAA-MM-DD)",
  openingHelp:
    "Para el historial, introduce el saldo anterior a la primera transacción. Para solo cuentas, usa el saldo de esta fecha. Cero es una sugerencia; compruébalo con tus registros anteriores.",
  preview: "Revisar importación",
  editColumns: "Editar columnas y formatos",
  review: "Revisar registros y saldos",
  reviewCounts:
    "%{accepted} listos · %{skipped} excluidos · %{errors} requieren atención",
  reviewHelp:
    "Los saldos previstos incluyen solo registros aceptados. Corrige o excluye cada problema. Las transferencias se cuentan una vez y no afectan ingresos ni gastos.",
  confirm: "Importar registros",
  confirmHelp:
    "¿Guardar los registros revisados y las nuevas cuentas, categorías y etiquetas? Primero se creará una copia de seguridad local. Los datos se añadirán al espacio actual.",
  editMatches: "Editar cuentas y categorías asignadas",
  row: "Fila %{number}",
  repeated: "Ya importado — excluido",
  excluded: "Excluido por ti",
  accepted: "Listo para importar",
  duplicateAccepted: "Registro similar — elegiste importarlo",
  include: "Incluir este registro",
  exclude: "Excluir",
  keepDuplicate: "Importar el registro similar de todos modos",
  counts: "%{imported} importados · %{skipped} excluidos",
  excludedRows: "Filas excluidas: %{rows}",
  complete: "Importación completada",
  goToDashboard: "Ir a la Página Principal",
  recovery:
    "Se guardó una copia de seguridad antes de importar. Puedes restaurarla desde Copia local. Restaurar sustituye los datos, incluidos los cambios posteriores a la copia.",
  recoveryRecordsOnly:
    "Se guardó una copia de seguridad solo de registros antes de importar. Conserva tus registros financieros, pero los archivos adjuntos de recibos y notas no se incluyeron en esta copia. Puedes restaurarla desde Copia local si lo necesitas.",
  backupRecovery: {
    title: "¿Continuar con una copia de seguridad solo de registros?",
    messageAttachments:
      "Faltan o cambiaron uno o más archivos adjuntos de recibos o notas en este dispositivo. Puedes continuar guardando una copia solo de registros: tus registros financieros quedarán protegidos y los archivos intactos del dispositivo no se modificarán, pero los archivos adjuntos no se incluirán en esta copia.",
    messageSizeLimit:
      "Tu base de datos y los archivos adjuntos superan el límite de 32 MiB para copias portátiles. Puedes continuar guardando una copia solo de registros: tus registros financieros quedarán protegidos y los archivos del dispositivo no se modificarán, pero los archivos adjuntos no se incluirán en esta copia.",
    messageAttachmentLimit:
      "Tu espacio de trabajo tiene demasiados archivos adjuntos de recibos o notas para una sola copia portátil. Puedes continuar guardando una copia solo de registros: tus registros financieros quedarán protegidos y los archivos del dispositivo no se modificarán, pero los archivos adjuntos no se incluirán en esta copia.",
    proceedRecordsOnly: "Importar con copia solo de registros",
  },
  another: "Iniciar otra importación",
  emptyHistory:
    "Aún no hay importaciones completadas. Aquí aparecen las 30 más recientes.",
  working: "Procesando… Mantén esta pantalla abierta.",
  reload: "Recargar datos",
  cancel: "Cancelar",
  back: "Volver",
  leave: "Salir de la importación",
  leaveHelp:
    "¿Descartar el borrador? Los registros solo se guardan al confirmar la importación.",
  formats: {
    ymd: "YYYY-MM-DD",
    dmy: "DD/MM/YYYY",
    mdy: "MM/DD/YYYY",
  },
  types: {
    income: "Ingreso",
    expense: "Gasto",
    transfer: "Transferencia",
  },
  fields: {
    date: "Fecha",
    time: "Hora",
    amount: "Importe",
    debit: "Salida de dinero (d\u00e9bito)",
    credit: "Entrada de dinero (cr\u00e9dito)",
    type: "Tipo de registro",
    account: "Nombre de cuenta",
    toAccount: "Cuenta de destino de transferencia",
    currency: "Código de moneda",
    category: "Categoría",
    subcategory: "Subcategoría",
    name: "Descripción",
    note: "Nota",
    labels: "Etiquetas (separadas por punto y coma)",
    sourceId: "ID del registro original",
    accountType: "Tipo de cuenta",
    openingBalance: "Saldo inicial",
    balanceDate: "Fecha de apertura",
    openingDate: "Fecha de apertura",
    creditLimit: "Límite de crédito",
    statementDay: "Día de corte del estado de cuenta",
    paymentDueDay: "Día límite de pago",
    status: "Estado (Activo / Archivado)",
  },
  errors: {
    type: "Elige Ingreso, Gasto o Transferencia para este registro.",
    workspace: "Cambia a tu espacio personal antes de importar.",
    fileSize: "Elige un archivo de hasta 2 MB.",
    rowLimit: "Importa como máximo 1.000 registros a la vez.",
    encoding: "Guarda el archivo como texto UTF-8 e inténtalo de nuevo.",
    csv: "Las comillas del CSV no son válidas. Revisa el archivo.",
    headers:
      "Usa encabezados únicos y no vacíos y al menos una fila de datos.",
    fileType: "Elige un archivo CSV, TSV o de texto.",
    sharing: "No se pueden compartir archivos en este dispositivo.",
    columns:
      "Revisa las columnas elegidas y el n\u00famero de valores de este registro.",
    date: "Revisa fecha, hora y formato. El año debe estar entre 1900 y 2200.",
    amount:
      "Revisa el importe y el formato. Usa un valor distinto de cero y los decimales correctos.",
    account:
      "Elige una cuenta y tipo válidos. Asigna las cuentas existentes según nombre y moneda.",
    category:
      "Elige una categoría de ingreso o gasto, o un nombre de hasta 50 caracteres.",
    currency:
      "La moneda debe coincidir con ambas cuentas y estar activa en la configuración.",
    unsupported:
      "Este registro necesita una función aún no compatible con la importación CSV. Exclúyelo o prepáralo de nuevo.",
    transfer:
      "Esta transferencia a\u00fan no coincide. Revisa las cuentas, importes, fechas y opci\u00f3n de transferencia.",
    balance:
      "La transacción es anterior al saldo inicial. Revisa el período y el saldo de apertura.",
    name: "Revisa la longitud: cuenta 100, descripción 200, nota 1.000, etiqueta 100 caracteres.",
    duplicate:
      "Revisa el registro similar o ID repetido. Exclúyelo o confirma una compra similar legítima.",
    creditCardDetails:
      "Las cuentas de tarjeta de crédito requieren un límite de crédito válido, día de corte (1–31) y día de pago (1–31).",
    freeAccountLimit:
      "Supera el límite del plan gratuito de 5 cuentas activas. Excluye cuentas adicionales o desbloquea Kaizen Pro.",
    busy: "Ya hay una importación en curso.",
    changed:
      "Los datos cambiaron desde la vista previa. Recarga y revisa los saldos antes de importar.",
    backup:
      "No se pudo guardar la copia de seguridad. Revisa el almacenamiento. No se importaron registros.",
    backupAttachments:
      "No se pudo crear una copia de seguridad completa porque faltan o cambiaron uno o más archivos de recibos o notas. Descarga los archivos faltantes o continúa con una copia solo de registros. No se importaron registros.",
    backupSizeLimit:
      "La copia de seguridad completa supera el límite de 32 MiB debido a los archivos adjuntos. Reduce el tamaño de los adjuntos o continúa con una copia solo de registros. No se importaron registros.",
    backupAttachmentLimit:
      "No se pudo crear una copia de seguridad completa porque tu espacio de trabajo tiene demasiados archivos adjuntos de recibos o notas para una sola copia portátil. Continúa con una copia solo de registros para proteger tus datos financieros. No se importaron registros.",
    backupStorage:
      "No hay suficiente almacenamiento en el dispositivo para guardar la copia de seguridad. Libera espacio o elimina copias antiguas en Copia local e inténtalo de nuevo. No se importaron registros.",
    load: "No se pudieron cargar los datos. Intenta recargarlos.",
    failed:
      "No se pudo completar la acción. Se conserva el borrador para revisarlo e intentarlo de nuevo.",
  },
} satisfies TranslationCatalogShape<TranslationCatalog["dataImport"]>;

export const dataImportWalkthrough = {
  stepFileTitle: "Seleccionar archivo",
  stepFileDesc:
    "Elige un archivo de extracto bancario CSV, OFX o QFX de tu dispositivo.",
  stepMappingTitle: "Mapeo de columnas",
  stepMappingDesc:
    "Haz coincidir las columnas de tu archivo con los campos correspondientes.",
  stepAccountTitle: "Cuenta de destino",
  stepAccountDesc:
    "Selecciona a qué cuenta pertenecen estas transacciones importadas.",
  stepReviewTitle: "Revisar e importar",
  stepReviewDesc:
    "Revisa las transacciones, ajusta categorías o etiquetas e impórtalas con seguridad.",
} satisfies TranslationCatalogShape<TranslationCatalog["dataImportWalkthrough"]>;
